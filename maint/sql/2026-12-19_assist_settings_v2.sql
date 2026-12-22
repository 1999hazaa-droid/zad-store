-- 2026-12-19 إدارة مساعد بومة زاد (الإصدار 2 من الإعدادات)
-- نفس الجدول public.assist_settings (صف واحد id=1، cfg jsonb). لا وصول مباشر للزوار أو المستخدمين.
-- assist_settings_public() : كما هي (قراءة فقط للجميع؛ لا أسرار في cfg)
-- assist_settings_get()    : للمالك فقط (is_admin) + عدد أخطاء المساعد المسجلة خلال 7 أيام
-- assist_settings_save(p)  : للمالك فقط، ينظّف ويتحقق من كل قيمة ويحدّها في الخادم (القيم المجهولة تُرمى)
-- التراجع: نفّذ ملف 2026-12-19_assist_settings.sql (الإصدار 1) لإرجاع الدالتين، ثم أرجع js/zassist.js وmanage/core.js من الفرع backup/2026-12-19-before-owl-compact

create or replace function public.assist_txt(v jsonb, mx int) returns text
language sql immutable set search_path = public as $$
  select nullif(btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(case when jsonb_typeof(v) = 'string' then v #>> '{}' end, ''), '<[^>]*>', '', 'g'), '[<>]', '', 'g'), '\s+', ' ', 'g')), '')
  where coalesce(char_length(case when jsonb_typeof(v) = 'string' then v #>> '{}' end), 0) <= mx * 2
$$;
revoke all on function public.assist_txt(jsonb, int) from public, anon, authenticated;

create or replace function public.assist_int(v jsonb, lo int, hi int, d int) returns int
language sql immutable set search_path = public as $$
  select case when jsonb_typeof(v) = 'number' then greatest(lo, least(hi, round((v #>> '{}')::numeric)::int)) else d end
$$;
revoke all on function public.assist_int(jsonb, int, int, int) from public, anon, authenticated;

create or replace function public.assist_settings_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  ok_pg constant text[] := array['home','games','free','library','learning-files','tests','quizzes','stories','adventures','grades','grade','subject','learn','paths','dict','find','recommend','about','my'];
  ok_img constant text[] := array['welcome','thinking','explaining','learning','encouraging','success','waiting','apology','face'];
  ok_act constant text[] := array['game','file','learn','word','prac','act','ask','link'];
  ok_ico constant text[] := array['game','file','learn','word','prac','act','search','book','star','puzzle','music','chat'];
  ok_lnk constant text[] := array['library','files','games','find','paths','grades','help','dict','learn','tests'];
  t text; n int; arr jsonb; it jsonb; sc jsonb := '[]'; ids text[] := '{}'; ws jsonb := '[]'; qs jsonb := '[]'; pg text[]; mo jsonb := '{}'; sz jsonb; out jsonb; k text;
  pm text; act text; lnk text; q text; sid text; lab text; ico text;
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'بيانات غير صالحة'; end if;

  -- توافق مع الإصدار 1: hide وwelcome
  if p->'pmode' is null and jsonb_typeof(p->'hide') = 'array' and jsonb_array_length(p->'hide') > 0 then p := p || jsonb_build_object('pmode', 'except', 'pages', p->'hide'); end if;
  if p->'welcomes' is null and jsonb_typeof(p->'welcome') = 'string' then p := p || jsonb_build_object('welcomes', jsonb_build_array(p->'welcome')); end if;

  -- الصفحات
  pm := coalesce(nullif(p->>'pmode', ''), 'all'); if pm not in ('all','except','only') then pm := 'all'; end if;
  select coalesce(array_agg(x order by array_position(ok_pg, x)), '{}') into pg
    from (select distinct x from jsonb_array_elements_text(case when jsonb_typeof(p->'pages') = 'array' then p->'pages' else '[]'::jsonb end) x where x = any(ok_pg)) s;
  if pm = 'only' and cardinality(pg) = 0 then raise exception 'اختر صفحة واحدة على الأقل ليظهر فيها المساعد'; end if;
  if pm = 'all' then pg := '{}'; end if;

  -- الحجم ضمن حدود آمنة
  sz := jsonb_build_object(
    'dw', public.assist_int(p#>'{size,dw}', 300, 420, 360),
    'dh', public.assist_int(p#>'{size,dh}', 400, 600, 520),
    'mw', public.assist_int(p#>'{size,mw}', 85, 96, 92),
    'mh', public.assist_int(p#>'{size,mh}', 55, 75, 68));

  -- التعبيرات
  foreach k in array array['welcome','thinking','waiting','success','error'] loop
    t := p#>>array['moods', k];
    if t = any(ok_img) then mo := mo || jsonb_build_object(k, t); end if;
  end loop;

  -- الاختصارات
  arr := case when jsonb_typeof(p->'shortcuts') = 'array' then p->'shortcuts' else '[]'::jsonb end;
  if jsonb_array_length(arr) > 8 then raise exception 'الحد الأقصى 8 اختصارات'; end if;
  for it in select value from jsonb_array_elements(arr) loop
    -- توافق مع الإصدار 1 (مفاتيح نصية فقط)
    if jsonb_typeof(it) = 'string' then
      it := case it #>> '{}' when 'game' then '{"action":"game","label":"ابحث عن لعبة"}' when 'file' then '{"action":"file","label":"ابحث عن ملف"}'
        when 'learn' then '{"action":"learn","label":"اشرح لي"}' when 'word' then '{"action":"word","label":"معنى كلمة"}'
        when 'prac' then '{"action":"prac","label":"تدرّب معي"}' when 'act' then '{"action":"act","label":"نشاط اليوم"}' else null end::jsonb;
      if it is null then continue; end if;
    end if;
    if jsonb_typeof(it) <> 'object' then continue; end if;
    act := it->>'action'; if act is null or not (act = any(ok_act)) then raise exception 'وظيفة اختصار غير معروفة'; end if;
    lab := public.assist_txt(it->'label', 24); if lab is null or char_length(lab) > 24 then raise exception 'اسم الاختصار مطلوب (24 حرفًا كحد أقصى)'; end if;
    ico := coalesce(it->>'icon', act); if not (ico = any(ok_ico)) then ico := 'chat'; end if;
    sid := lower(regexp_replace(coalesce(it->>'id', ''), '[^a-zA-Z0-9-]', '', 'g')); if sid = '' or char_length(sid) > 20 or sid = any(ids) then sid := act || '-' || (cardinality(ids) + 1); end if;
    ids := ids || sid;
    q := null; lnk := null;
    if act = 'ask' then q := public.assist_txt(it->'q', 80); if q is null or char_length(q) > 80 then raise exception 'اكتب السؤال الذي يرسله اختصار «%» (80 حرفًا كحد أقصى)', lab; end if; end if;
    if act = 'link' then lnk := it->>'link'; if lnk is null or not (lnk = any(ok_lnk)) then raise exception 'اختر الصفحة التي يفتحها اختصار «%»', lab; end if; end if;
    sc := sc || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('id', sid, 'label', lab, 'icon', ico, 'action', act, 'q', q, 'link', lnk, 'on', coalesce((it->>'on')::boolean, true))));
  end loop;
  if not exists (select 1 from jsonb_array_elements(sc) x where (x->>'on')::boolean) then raise exception 'أظهر اختصارًا واحدًا على الأقل'; end if;

  -- رسائل الترحيب الجاهزة
  if jsonb_typeof(p->'welcomes') = 'array' then
    if jsonb_array_length(p->'welcomes') > 5 then raise exception 'الحد الأقصى 5 رسائل ترحيب'; end if;
    for it in select value from jsonb_array_elements(p->'welcomes') loop
      t := public.assist_txt(it, 220); if t is null then continue; end if;
      if char_length(t) > 220 then raise exception 'رسالة الترحيب طويلة (220 حرفًا كحد أقصى)'; end if;
      ws := ws || to_jsonb(t);
    end loop;
  end if;
  if jsonb_array_length(ws) = 0 then ws := '["أهلًا بك! كيف أساعدك اليوم؟"]'; end if;

  -- اقتراحات الأسئلة
  if jsonb_typeof(p->'qs') = 'array' then
    if jsonb_array_length(p->'qs') > 4 then raise exception 'الحد الأقصى 4 أسئلة مقترحة'; end if;
    for it in select value from jsonb_array_elements(p->'qs') loop
      t := public.assist_txt(it, 60); if t is null then continue; end if;
      if char_length(t) > 60 then raise exception 'السؤال المقترح طويل (60 حرفًا كحد أقصى)'; end if;
      qs := qs || to_jsonb(t);
    end loop;
  end if;

  out := jsonb_strip_nulls(jsonb_build_object(
    'v', 2,
    'enabled', coalesce((p->>'enabled')::boolean, true),
    'fab', coalesce((p->>'fab')::boolean, true),
    'pos', case when p->>'pos' = 'right' then 'right' else 'left' end,
    'pmode', pm, 'pages', to_jsonb(pg),
    'hide', case when pm = 'except' then to_jsonb(pg) else '[]'::jsonb end,
    'size', sz,
    'owl', case when p->>'owl' = any(ok_img) then p->>'owl' else 'face' end,
    'owl_px', public.assist_int(p->'owl_px', 28, 48, 40),
    'fab_px', public.assist_int(p->'fab_px', 44, 64, 52),
    'name', coalesce(left(public.assist_txt(p->'name', 30), 30), 'بومة زاد'),
    'tagline', left(public.assist_txt(p->'tagline', 60), 60),
    'welcome', ws->>0, 'welcomes', ws,
    'wrand', coalesce((p->>'wrand')::boolean, false),
    'moods', mo,
    'shortcuts', sc,
    'sc_max', public.assist_int(p->'sc_max', 2, 6, 4),
    'placeholder', coalesce(left(public.assist_txt(p->'placeholder', 40), 40), 'اكتب سؤالك…'),
    'privacy', coalesce(left(public.assist_txt(p->'privacy', 140), 140), 'لا تكتب اسمك أو رقمك. المحادثة لا تُحفظ ولا تُرسل لأي جهة.'),
    'suggest', coalesce((p->>'suggest')::boolean, true),
    'qs', qs,
    'svc_on', coalesce((p->>'svc_on')::boolean, true),
    'rate', public.assist_int(p->'rate', 10, 120, 60),
    'fallback', coalesce(left(public.assist_txt(p->'fallback', 200), 200), 'عذرًا، المساعد غير متاح الآن. جرّب بعد قليل، أو ابحث في المكتبة.')
  ));
  update public.assist_settings set cfg = out, updated_at = now(), updated_by = auth.uid() where assist_settings.id = 1;
  return out;
end $$;
revoke all on function public.assist_settings_save(jsonb) from public, anon;
grant execute on function public.assist_settings_save(jsonb) to authenticated;

create or replace function public.assist_settings_get()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r public.assist_settings; e int; el timestamptz;
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  select * into r from public.assist_settings where id = 1;
  select count(*), max(created_at) into e, el from public.pf_errors
   where created_at > now() - interval '7 days' and (msg ilike '%zassist%' or msg ilike '%zowl%');
  return jsonb_build_object('cfg', coalesce(r.cfg, '{}'::jsonb), 'updated_at', r.updated_at, 'errors_7d', e, 'last_error', el);
end $$;
revoke all on function public.assist_settings_get() from public, anon;
grant execute on function public.assist_settings_get() to authenticated;
