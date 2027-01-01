-- تحدي زاد، المرحلة ٤: نوعا «رتّب» و«وصّل». لا تُطبَّق على قاعدة المنصة دون موافقة المالك.
-- لا جداول ولا أعمدة جديدة، ولا تعديل لأي بيانات. التراجع: 2027-01-01_zc_types_rollback.sql
-- الإجابة رقم: خانة بالأساس ٤ لكل عنصر (حتى ٤ عناصر = أقل من ٢٥٦).
begin;

create function private.zc_choice_ok(b jsonb, c integer) returns boolean language sql immutable set search_path = '' as $f$
  select case
    when c is null or c < 0 then false
    when coalesce(b->>'t','') not in ('order','match') then c < jsonb_array_length(b->'choices')
    else c < (4 ^ jsonb_array_length(b->'choices'))::int
      and (select count(distinct d) = jsonb_array_length(b->'choices') and max(d) < jsonb_array_length(b->'choices')
             from (select (c / (4 ^ k)::int) % 4 as d from generate_series(0, jsonb_array_length(b->'choices') - 1) k) x)
  end;
$f$;

-- عنصر واحد: نص أو صورة مقبولة
create function private.zc_item(c jsonb, adm boolean) returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare t text := nullif(trim(coalesce(c->>'t','')), ''); i text := nullif(c->>'i','');
begin
  if char_length(coalesce(t,'')) > 60 or (t is null and i is null)
     or (i is not null and i !~ '^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|(rd|x|i)_[a-z0-9_]{1,30})$' and not (adm and i ~ '^up_[0-9a-f]{32}$') and not private.zc_img_ok(i))
  then raise exception 'bad_questions'; end if;
  return jsonb_strip_nulls(jsonb_build_object('t', t, 'i', i));
end $f$;

-- سؤال «رتّب»/«وصّل» للغرفة: الخلط والإجابة في الخادم، فلا تصل الإجابة للطلاب
create function private.zc_typed(q jsonb, adm boolean) returns jsonb language plpgsql volatile security definer set search_path = '' as $f$
declare k text := q->>'kind'; t text := trim(coalesce(q->>'q','')); img text := nullif(q->>'img','');
  items jsonb := '[]'; targets jsonb := '[]'; shown jsonb; src jsonb; c jsonb; perm int[]; n int; ans int := 0; p int; b jsonb;
begin
  if (nullif(q->>'vid','') is not null and not private.zc_vid_ok(q->>'vid')) or char_length(t) not between 2 and 300
     or (img is not null and img !~ '^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|(rd|x|i)_[a-z0-9_]{1,30})$' and not (adm and img ~ '^up_[0-9a-f]{32}$') and not private.zc_img_ok(img))
     or coalesce(jsonb_typeof(q->'choices'),'') <> 'array' then raise exception 'bad_questions'; end if;
  n := jsonb_array_length(q->'choices');
  if (k = 'order' and n not between 3 and 4) or (k = 'match' and (n <> 3 or coalesce(jsonb_typeof(q->'targets'),'') <> 'array' or jsonb_array_length(q->'targets') <> 3))
  then raise exception 'bad_questions'; end if;
  for c in select value from jsonb_array_elements(q->'choices') loop items := items || jsonb_build_array(private.zc_item(c, adm)); end loop;
  if (select count(distinct value) from jsonb_array_elements(items)) <> n then raise exception 'bad_questions'; end if;
  if k = 'match' then
    for c in select value from jsonb_array_elements(q->'targets') loop targets := targets || jsonb_build_array(private.zc_item(c, adm)); end loop;
    if (select count(distinct value) from jsonb_array_elements(targets)) <> n then raise exception 'bad_questions'; end if;
    src := targets;
  else src := items;
  end if;
  select array_agg(g order by random()) into perm from generate_series(0, n - 1) g;
  if perm = array(select generate_series(0, n - 1)) then perm := perm[2:n] || perm[1]; end if;
  select jsonb_agg(src -> perm[i] order by i) into shown from generate_subscripts(perm, 1) i;
  for p in 0 .. n - 1 loop ans := ans + (array_position(perm, p) - 1) * (4 ^ p)::int; end loop;
  b := jsonb_build_object('t', k, 'q', t, 'choices', case when k = 'order' then shown else items end)
    || jsonb_strip_nulls(jsonb_build_object('img', img, 'vid', nullif(q->>'vid','')));
  if k = 'match' then b := b || jsonb_build_object('targets', shown); end if;
  return jsonb_build_object('body', b, 'answer', ans);
end $f$;

-- حفظ النوعين في «مسابقاتي»: يُحفظان حتى لو ناقصين (مسودة)، ولا تجهز المسابقة إلا باكتمالهما
create function private.zc_set_typed(q jsonb, h bytea, adm boolean) returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare k text := q->>'kind'; c jsonb; i text; t text; part text; out jsonb := '{}'; l jsonb; n_c int := 0; n_r int := 0; ready boolean := true;
begin
  foreach part in array array['c','r'] loop
    l := '[]';
    if part = 'r' and k <> 'match' then continue; end if;
    if coalesce(jsonb_typeof(q->part),'') <> 'array' or jsonb_array_length(q->part) > 4 then return null; end if;
    for c in select value from jsonb_array_elements(q->part) loop
      i := nullif(c->>'i',''); t := left(coalesce(c->>'t',''), 60);
      if i is not null and i !~ '^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|(rd|x|i)_[a-z0-9_]{1,30})$' and not (adm and i ~ '^up_[0-9a-f]{32}$') and not private.zc_img_own(i, h) then return null; end if;
      if trim(t) <> '' or i is not null then if part = 'c' then n_c := n_c + 1; else n_r := n_r + 1; end if; end if;
      l := l || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('t', t, 'i', i)));
    end loop;
    -- لا يتكرر العنصر نفسه
    if (select count(*) <> count(distinct (trim(coalesce(value->>'t','')), coalesce(value->>'i',''))) from jsonb_array_elements(l)
         where trim(coalesce(value->>'t','')) <> '' or value ? 'i') then ready := false; end if;
    out := out || jsonb_build_object(part, l);
  end loop;
  if (k = 'order' and n_c < 3) or (k = 'match' and (n_c <> 3 or n_r <> 3)) then ready := false; end if;
  return out || jsonb_build_object('ready', ready);
end $f$;

revoke all on function private.zc_choice_ok(jsonb,integer), private.zc_item(jsonb,boolean), private.zc_typed(jsonb,boolean), private.zc_set_typed(jsonb,bytea,boolean) from public;

create function private.zc_patch(f regprocedure, a text, b text) returns void language plpgsql set search_path = '' as $p$
declare d text := pg_get_functiondef(f);
begin
  if position(a in d) = 0 then raise exception 'patch mismatch % : %', f, a; end if;
  execute replace(d, a, b);
end $p$;

do $do$
declare oc regprocedure := 'public.zc_open_create(text,jsonb,text,integer,integer)';
begin
  perform private.zc_patch(oc, $a$t := trim(coalesce(q->>'q','')); img := nullif(q->>'img','');$a$,
    $b$/*types*/if q->>'kind' in ('order','match') then
        ch := private.zc_typed(q, adm);
        insert into public.zc_room_questions(room_id, idx, body, answer, why, seconds, mult)
        values (r.id, n, ch->'body', (ch->>'answer')::int, left(trim(coalesce(q->>'why','')), 200), case when q->>'sec' in ('0','10','20','30','60') then (q->>'sec')::int end, case when q->>'x2' = 'true' then 2 else 1 end);
        n := n + 1; continue;
      end if;/*/types*/
      t := trim(coalesce(q->>'q','')); img := nullif(q->>'img','');$b$);
  perform private.zc_patch('public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz)', $a$ans := case when q->>'answer' ~ '^[0-3]$' then (q->>'answer')::int else 0 end;$a$,
    $b$/*types*/if q->>'kind' in ('order','match') then
      ch := private.zc_set_typed(q, h, adm);
      if ch is null then return jsonb_build_object('error','bad_image'); end if;
      if char_length(trim(left(coalesce(q->>'q',''), 200))) < 2 or not (ch->>'ready')::boolean then rdy := false; end if;
      qs := qs || jsonb_build_array(jsonb_build_object('q', left(coalesce(q->>'q',''), 200), 'img', coalesce(img,''), 'kind', q->>'kind', 'answer', 0,
        'why', left(coalesce(q->>'why',''), 200), 'sec', case when q->>'sec' in ('0','10','20','30','60') then q->>'sec' else '' end) || (ch - 'ready')
        || case when coalesce(q->>'vid','') <> '' then jsonb_build_object('vid', q->>'vid') else '{}'::jsonb end || case when q->>'x2' = 'true' then '{"x2":true}'::jsonb else '{}'::jsonb end);
      continue;
    end if;/*/types*/
    ans := case when q->>'answer' ~ '^[0-3]$' then (q->>'answer')::int else 0 end;$b$);
  perform private.zc_patch('public.zc_set_run(text,uuid,integer)', $a$ch := '[]'; ans := 0; k := 0;$a$,
    $b$/*types*/if q->>'kind' in ('order','match') then
      ch := '{}';
      for img, c in select p.part, e.value from (values ('c'),('r')) p(part), jsonb_array_elements(coalesce(q->p.part, '[]')) with ordinality e(value, ord) order by p.part, e.ord loop
        if trim(coalesce(c->>'t','')) = '' and coalesce(c->>'i','') = '' then continue; end if;
        if coalesce(c->>'i','') like 'my\_%' and not private.zc_img_ok(c->>'i') then
          hidden := hidden + 1; c := c - 'i';
          if trim(coalesce(c->>'t','')) = '' then return jsonb_build_object('error','pending_images'); end if;
        end if;
        ch := jsonb_set(ch, array[img], coalesce(ch->img, '[]') || jsonb_build_array(c));
      end loop;
      img := q->>'img';
      if coalesce(img,'') like 'my\_%' and not private.zc_img_ok(img) then img := ''; hidden := hidden + 1; end if;
      list := list || jsonb_build_array(jsonb_build_object('kind', q->>'kind', 'q', q->>'q', 'img', img, 'choices', ch->'c', 'targets', ch->'r', 'why', q->>'why', 'sec', q->>'sec', 'x2', q->'x2', 'vid', case when private.zc_vid_ok(q->>'vid') then q->>'vid' end));
      if coalesce(q->>'vid','') <> '' and not private.zc_vid_ok(q->>'vid') then hidden := hidden + 1; end if;
      continue;
    end if;/*/types*/
    ch := '[]'; ans := 0; k := 0;$b$);
  perform private.zc_patch('public.zc_answer(text,integer,integer)', $a$p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(q.body->'choices')$a$, $b$not private.zc_choice_ok(q.body, p_choice)$b$);
  perform private.zc_patch('public.zc_self_answer(text,integer,integer)', $a$p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(q.body->'choices')$a$, $b$not private.zc_choice_ok(q.body, p_choice)$b$);
  perform private.zc_patch('public.zc_features()', $a$'x2', true,$a$, $b$'x2', true, 'types', true,$b$);
end $do$;

drop function private.zc_patch(regprocedure, text, text);
commit;
