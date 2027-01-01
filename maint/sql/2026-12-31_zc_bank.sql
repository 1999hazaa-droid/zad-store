-- تحدي زاد، المرحلة ٣: البنك المركزي + نقاط مضاعفة لكل سؤال. طُبِّقت على قاعدة المنصة بموافقة المالك (1 يناير 2027: «طبّق، والمكتبة لكل منشئ»). لا تُشغَّل مرة ثانية.
-- إضافة فقط: لا حذف ولا تعديل لأي بيانات. التراجع: 2026-12-31_zc_bank_rollback.sql
-- من يرى أسئلة المكتبة في البنك: bank_open=false للمدير فقط، true لكل من ينشئ مسابقة.
begin;

insert into private.zc_settings(k, v) values ('bank_open', true) on conflict (k) do nothing;

alter table public.zc_room_questions add column mult smallint not null default 1 check (mult in (1, 2));

-- تعديل الدوال القائمة نصاً نصاً، ويتوقف كل شيء إن لم يطابق النص
create function private.zc_patch(f regprocedure, a text, b text) returns void language plpgsql set search_path = '' as $p$
declare d text := pg_get_functiondef(f);
begin
  if position(a in d) = 0 then raise exception 'patch mismatch % : %', f, a; end if;
  execute replace(d, a, b);
end $p$;

do $do$
declare oc regprocedure := 'public.zc_open_create(text,jsonb,text,integer,integer)'; ss regprocedure := 'public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz)';
begin
  -- رسومات زاد x_ و i_ مقبولة (ملفات ثابتة في الموقع)
  perform private.zc_patch(oc, $a$|rd_[a-z0-9_]{1,30})$$a$, $b$|(rd|x|i)_[a-z0-9_]{1,30})$$b$);
  perform private.zc_patch(ss, $a$|rd_[a-z0-9_]{1,30})$$a$, $b$|(rd|x|i)_[a-z0-9_]{1,30})$$b$);
  -- «نقاط مضاعفة»: تُحفظ مع السؤال وتنتقل إلى الغرفة
  perform private.zc_patch(ss, $a$case when coalesce(q->>'vid','') <> '' then jsonb_build_object('vid', q->>'vid') else '{}'::jsonb end);$a$,
    $b$case when coalesce(q->>'vid','') <> '' then jsonb_build_object('vid', q->>'vid') else '{}'::jsonb end || case when q->>'x2' = 'true' then '{"x2":true}'::jsonb else '{}'::jsonb end);$b$);
  perform private.zc_patch('public.zc_set_run(text,uuid,integer)', $a$'why', q->>'why', 'sec', q->>'sec',$a$, $b$'why', q->>'why', 'sec', q->>'sec', 'x2', q->'x2',$b$);
  perform private.zc_patch(oc, $a$insert into public.zc_room_questions(room_id, idx, body, answer, why, seconds)$a$, $b$insert into public.zc_room_questions(room_id, idx, body, answer, why, seconds, mult)$b$);
  perform private.zc_patch(oc, $a$case when q->>'sec' in ('0','10','20','30','60') then (q->>'sec')::int end);$a$,
    $b$case when q->>'sec' in ('0','10','20','30','60') then (q->>'sec')::int end, case when q->>'x2' = 'true' then 2 else 1 end);$b$);
  -- الحساب نفسه، ثم يُضرب في ١ (الافتراضي) أو ٢
  perform private.zc_patch('public.zc_answer(text,integer,integer)', $a$  insert into public.zc_answers$a$, $b$  pts := pts * q.mult;
  insert into public.zc_answers$b$);
  perform private.zc_patch('public.zc_self_answer(text,integer,integer)', $a$pts := case when ok then 500 else 0 end;$a$, $b$pts := case when ok then 500 * q.mult else 0 end;$b$);
end $do$;

drop function private.zc_patch(regprocedure, text, text);

-- البنك المركزي: أسئلة المكتبة المنشورة (بلا تكرار، وبلا الأسئلة التي تحتاج رسم عدّ أو تسلسل)
create function public.zc_bank() returns jsonb language plpgsql stable security definer set search_path = '' as $f$
begin
  if not (coalesce(public.is_admin(), false) or coalesce((select v from private.zc_settings where k = 'bank_open'), false)) then
    return jsonb_build_object('error', 'closed'); end if;
  return (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('q', x.body->>'q', 'img', x.body->>'img', 'choices', x.body->'choices',
      'answer', x.answer, 'why', nullif(x.why, ''), 'level', x.level, 'subject', x.subject, 'topic', x.topic, 'difficulty', x.difficulty)) order by x.sort, x.id), '[]'::jsonb)
    from (select distinct on (q.body->>'q', q.body->>'img', q.body->'choices') q.id, q.body, q.answer, q.why, g.level, g.subject, g.topic, g.difficulty, g.sort
            from public.zc_game_questions q join public.zc_games g on g.slug = q.game
           where q.active and g.status = 'published' and not (q.body ?| array['cnt','seq','ps','memo','memoTx'])
           order by q.body->>'q', q.body->>'img', q.body->'choices', g.sort, q.id) x);
end $f$;

-- ما الذي تدعمه القاعدة (تقرؤه الواجهة حتى لا تعرض زراً لا يعمل)
create function public.zc_features() returns jsonb language sql stable security definer set search_path = '' as $f$
  select jsonb_build_object('x2', true, 'bank', coalesce(public.is_admin(), false) or coalesce((select v from private.zc_settings where k = 'bank_open'), false));
$f$;

revoke all on function public.zc_bank(), public.zc_features() from public;
grant execute on function public.zc_bank(), public.zc_features() to anon, authenticated;
commit;
