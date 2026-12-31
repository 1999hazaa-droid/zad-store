-- التراجع عن 2026-12-31_zc_bank.sql: يعيد الدوال الخمس كما كانت قبلها حرفياً
begin;
drop function public.zc_bank();
drop function public.zc_features();
delete from private.zc_settings where k = 'bank_open';
CREATE OR REPLACE FUNCTION public.zc_open_create(p_title text, p_questions jsonb DEFAULT NULL::jsonb, p_level text DEFAULT NULL::text, p_count integer DEFAULT 10, p_seconds integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare adm boolean := coalesce(public.is_admin(), false); hid uuid := case when coalesce(public.is_admin(), false) then auth.uid() else gen_random_uuid() end; tok text := encode(extensions.gen_random_bytes(24),'hex'); iph bytea; r public.zc_rooms; rm jsonb; q jsonb; c jsonb; ch jsonb; t text; i text; img text; n int := 0; ans int;
  vtitle text := nullif(left(trim(coalesce(p_title,'')), 80), '');
  secs int := case when p_seconds in (0,10,20,30,60) then p_seconds else 20 end;
  ok_img constant text := '^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|rd_[a-z0-9_]{1,30})$';
begin
  if not coalesce((select v from private.zc_settings where k = 'open_create'), false) then return jsonb_build_object('error','closed'); end if;
  -- حدود الإساءة: ١٥ مسابقة في الساعة للعنوان الواحد، و٦٠ كل عشر دقائق للجميع، و١٠٠ غرفة مفتوحة
  iph := extensions.digest(split_part(coalesce(nullif(current_setting('request.headers', true),'')::json->>'x-forwarded-for',''), ',', 1), 'sha256');
  delete from private.zc_create_log where at < now() - interval '1 hour';
  if (select count(*) from private.zc_create_log where ip = iph) >= 15
     or (select count(*) from private.zc_create_log where at > now() - interval '10 minutes') >= 60
     or (select count(*) from public.zc_rooms where owner_hash is not null and status <> 'ended' and expires_at > now() and deadline is null) >= 100 then
    return jsonb_build_object('error','slow_down'); end if;
  -- تنظيف المسابقات المفتوحة الأقدم من يوم (بياناتها فقط)
  delete from public.zc_results where set_id is null and room_id in (select id from public.zc_rooms where owner_hash is not null and created_at < now() - interval '1 day' and (deadline is null or deadline < now() - interval '1 day') and not exists (select 1 from auth.users u where u.id = zc_rooms.host));
  delete from public.zc_rooms where owner_hash is not null and created_at < now() - interval '1 day' and (deadline is null or deadline < now() - interval '1 day') and not exists (select 1 from auth.users u where u.id = zc_rooms.host);

  if p_questions is null then
    if p_count is null or p_count not between 1 and 30 then return jsonb_build_object('error','bad_count'); end if;
    perform set_config('zc.host', hid::text, true);
    begin
      rm := public.zc_create_room(array(select slug from public.qz_quizzes where status = 'published' and split_part(p_level,':',1) = any(levels) and (split_part(p_level,':',2) = '' or difficulty::text = split_part(p_level,':',2))), p_count, secs, true);
    exception when raise_exception then perform set_config('zc.host','',true); return jsonb_build_object('error','no_questions'); end;
    perform set_config('zc.host', '', true);
    select * into r from public.zc_rooms where id = (rm->>'room')::uuid;
  else
    if jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) not between 1 and 30 or octet_length(p_questions::text) > 40000 then
      return jsonb_build_object('error','bad_questions'); end if;
    insert into public.zc_rooms(code, host, seconds, speed, topic)
    values (private.zc_code(), hid, secs, true, encode(extensions.gen_random_bytes(16),'hex')) returning * into r;
    for q in select value from jsonb_array_elements(p_questions) loop
      t := trim(coalesce(q->>'q','')); img := nullif(q->>'img','');
      if (nullif(q->>'vid','') is not null and not private.zc_vid_ok(q->>'vid')) or char_length(t) not between 2 and 300 or (img is not null and img !~ ok_img and not (adm and img ~ '^up_[0-9a-f]{32}$') and not private.zc_img_ok(img))
         or coalesce(jsonb_typeof(q->'choices'),'') <> 'array' or jsonb_array_length(q->'choices') not between 2 and 4 then
        raise exception 'bad_questions'; end if;
      ch := '[]';
      for c in select value from jsonb_array_elements(q->'choices') loop
        i := nullif(c->>'i','');
        if (i is not null and i !~ ok_img and not (adm and i ~ '^up_[0-9a-f]{32}$') and not private.zc_img_ok(i)) or char_length(trim(coalesce(c->>'t',''))) > 60
           or (nullif(trim(coalesce(c->>'t','')),'') is null and i is null) then raise exception 'bad_questions'; end if;
        ch := ch || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('t', nullif(trim(c->>'t'),''), 'i', i)));
      end loop;
      ans := case when q->>'answer' ~ '^[0-3]$' then (q->>'answer')::int end;
      if ans is null or ans >= jsonb_array_length(ch) then raise exception 'bad_questions'; end if;
      insert into public.zc_room_questions(room_id, idx, body, answer, why, seconds)
      values (r.id, n, jsonb_strip_nulls(jsonb_build_object('t','mc','q',t,'img',img,'vid',nullif(q->>'vid',''),'choices',ch)), ans, left(trim(coalesce(q->>'why','')), 200), case when q->>'sec' in ('0','10','20','30','60') then (q->>'sec')::int end);
      n := n + 1;
    end loop;
    update public.zc_rooms set total = n where id = r.id;
  end if;

  update public.zc_rooms set owner_hash = extensions.digest(tok,'sha256'), auto_approve = true, countdown = true, title = vtitle, label = coalesce(vtitle, 'مسابقة') where id = r.id
    returning * into r;
  insert into private.zc_create_log(ip) values (iph);
  return jsonb_build_object('room', r.id, 'code', r.code, 'token', tok, 'total', r.total);
end $function$
;
CREATE OR REPLACE FUNCTION public.zc_set_save(p_key text, p_id uuid, p_title text, p_cover text, p_level text, p_questions jsonb, p_base timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare h bytea := private.zc_set_key(p_key); adm boolean := coalesce(public.is_admin(), false);
  s public.zc_sets; q jsonb; c jsonb; ch jsonb; qs jsonb := '[]'; i text; t text; img text; ans int; filled int; okans boolean; rdy boolean := true; iph bytea; k int;
  vtitle text := left(trim(coalesce(p_title,'')), 80);
  ok_img constant text := '^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|rd_[a-z0-9_]{1,30})$';
begin
  if p_id is null or p_questions is null or jsonb_typeof(p_questions) <> 'array' or jsonb_array_length(p_questions) > 30 or octet_length(p_questions::text) > 40000 then
    return jsonb_build_object('error','bad_data'); end if;
  for q in select value from jsonb_array_elements(p_questions) loop
    if jsonb_typeof(q) <> 'object' or coalesce(jsonb_typeof(q->'c'),'') <> 'array' or jsonb_array_length(q->'c') > 4 then return jsonb_build_object('error','bad_data'); end if;
    img := nullif(q->>'img','');
    if img is not null and img !~ ok_img and not (adm and img ~ '^up_[0-9a-f]{32}$') and not private.zc_img_own(img, h) then return jsonb_build_object('error','bad_image'); end if;
    if nullif(q->>'vid','') is not null and not private.zc_vid_own(q->>'vid', h) then return jsonb_build_object('error','bad_video'); end if;
    ans := case when q->>'answer' ~ '^[0-3]$' then (q->>'answer')::int else 0 end;
    ch := '[]'; filled := 0; okans := false; k := 0;
    for c in select value from jsonb_array_elements(q->'c') loop
      i := nullif(c->>'i',''); t := left(coalesce(c->>'t',''), 60);
      if i is not null and i !~ ok_img and not (adm and i ~ '^up_[0-9a-f]{32}$') and not private.zc_img_own(i, h) then return jsonb_build_object('error','bad_image'); end if;
      if trim(t) <> '' or i is not null then filled := filled + 1; if k = ans then okans := true; end if; end if;
      ch := ch || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('t', t, 'i', i)));
      k := k + 1;
    end loop;
    t := left(coalesce(q->>'q',''), 200);
    if char_length(trim(t)) < 2 or filled < 2 or not okans then rdy := false; end if;
    qs := qs || jsonb_build_array(jsonb_build_object('q', t, 'img', coalesce(img,''), 'c', ch, 'answer', ans,
      'why', left(coalesce(q->>'why',''), 200), 'sec', case when q->>'sec' in ('0','10','20','30','60') then q->>'sec' else '' end) || case when coalesce(q->>'vid','') <> '' then jsonb_build_object('vid', q->>'vid') else '{}'::jsonb end);
  end loop;
  if vtitle = '' or jsonb_array_length(qs) = 0 then rdy := false; end if;
  if p_cover is not null and p_cover !~ ok_img and not private.zc_img_own(p_cover, h) then p_cover := null; end if;
  if coalesce(p_level,'') !~ '^(a[2-6]|g[1-4])?$' then p_level := ''; end if;

  select * into s from public.zc_sets where id = p_id for update;
  if found then
    if s.key_hash <> h then return jsonb_build_object('error','gone'); end if;
    if p_base is null or s.updated_at <> p_base then
      if s.title = vtitle and s.questions = qs and s.cover is not distinct from p_cover and s.level = coalesce(p_level,'') then
        return jsonb_build_object('id', s.id, 'updated_at', s.updated_at, 'ready', s.ready); end if;
      return jsonb_build_object('error','stale');
    end if;
    update public.zc_sets set title = vtitle, cover = p_cover, level = coalesce(p_level,''), questions = qs, ready = rdy, updated_at = clock_timestamp()
      where id = p_id returning * into s;
  else
    if p_base is not null then return jsonb_build_object('error','gone'); end if;
    iph := extensions.digest(split_part(coalesce(nullif(current_setting('request.headers', true),'')::json->>'x-forwarded-for',''), ',', 1), 'sha256');
    delete from private.zc_set_log where at < now() - interval '1 hour';
    if (select count(*) from private.zc_set_log where ip = iph) >= 30 or (select count(*) from private.zc_set_log) >= 200
       or (select count(*) from public.zc_sets) >= 5000 then return jsonb_build_object('error','slow_down'); end if;
    if (select count(*) from public.zc_sets where key_hash = h) >= 50 then return jsonb_build_object('error','too_many'); end if;
    insert into public.zc_sets(id, key_hash, title, cover, level, questions, ready)
      values (p_id, h, vtitle, p_cover, coalesce(p_level,''), qs, rdy) returning * into s;
    insert into private.zc_set_log(ip) values (iph);
  end if;
  return jsonb_build_object('id', s.id, 'updated_at', s.updated_at, 'ready', s.ready);
end $function$
;
CREATE OR REPLACE FUNCTION public.zc_set_run(p_key text, p_id uuid, p_seconds integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.zc_sets; q jsonb; c jsonb; ch jsonb; list jsonb := '[]'; ans int; k int; o jsonb; img text; hidden int := 0;
begin
  select * into s from public.zc_sets where id = p_id and key_hash = private.zc_set_key(p_key);
  if not found then return jsonb_build_object('error','gone'); end if;
  if not s.ready then return jsonb_build_object('error','draft'); end if;
  for q in select value from jsonb_array_elements(s.questions) loop
    ch := '[]'; ans := 0; k := 0;
    for c in select value from jsonb_array_elements(q->'c') loop
      if trim(coalesce(c->>'t','')) <> '' or coalesce(c->>'i','') <> '' then
        if coalesce(c->>'i','') like 'my\_%' and not private.zc_img_ok(c->>'i') then
          hidden := hidden + 1; c := c - 'i';
          if trim(coalesce(c->>'t','')) = '' then return jsonb_build_object('error','pending_images'); end if;
        end if;
        if k = (q->>'answer')::int then ans := jsonb_array_length(ch); end if;
        ch := ch || jsonb_build_array(c);
      end if;
      k := k + 1;
    end loop;
    img := q->>'img';
    if coalesce(img,'') like 'my\_%' and not private.zc_img_ok(img) then img := ''; hidden := hidden + 1; end if;
    list := list || jsonb_build_array(jsonb_build_object('q', q->>'q', 'img', img, 'choices', ch, 'answer', ans, 'why', q->>'why', 'sec', q->>'sec', 'vid', case when private.zc_vid_ok(q->>'vid') then q->>'vid' end));
    if coalesce(q->>'vid','') <> '' and not private.zc_vid_ok(q->>'vid') then hidden := hidden + 1; end if;
  end loop;
  o := public.zc_open_create(s.title, list, null, jsonb_array_length(list), p_seconds);
  if o ? 'room' then update public.zc_rooms set set_id = s.id where id = (o->>'room')::uuid; o := o || jsonb_build_object('hidden', hidden); end if;
  return o;
end $function$
;
CREATE OR REPLACE FUNCTION public.zc_answer(p_token text, p_idx integer, p_choice integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.zc_players; r public.zc_rooms; q public.zc_room_questions; ms int; ok boolean; pts int;
begin
  select * into p from public.zc_players where token_hash = extensions.digest(coalesce(p_token,''),'sha256');
  if not found or p.kicked or not p.approved then return jsonb_build_object('error','not_allowed'); end if;
  select * into r from public.zc_rooms where id = p.room_id for share;
  if r.status <> 'question' or r.expires_at <= now() or p_idx is distinct from r.cur then return jsonb_build_object('error','closed'); end if;
  ms := greatest(0, (extract(epoch from clock_timestamp() - r.q_started)*1000)::int);
  if r.seconds > 0 and ms > r.seconds*1000 + 1500 then return jsonb_build_object('error','late'); end if;
  select * into q from public.zc_room_questions where room_id = r.id and idx = r.cur;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(q.body->'choices') then return jsonb_build_object('error','bad_choice'); end if;
  ok := p_choice = q.answer;
  pts := case when not ok then 0
              when r.speed and r.seconds > 0 then 500 + greatest(0, round(500 * (1 - ms::numeric / (r.seconds*1000))))::int
              else 500 end;
  insert into public.zc_answers(room_id, player_id, idx, choice, correct, points, ms)
  values (r.id, p.id, r.cur, p_choice, ok, pts, ms) on conflict (player_id, idx) do nothing;
  if not found then return jsonb_build_object('error','already'); end if;
  return jsonb_build_object('ok', true);
end $function$
;
CREATE OR REPLACE FUNCTION public.zc_self_answer(p_token text, p_idx integer, p_choice integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.zc_players; r public.zc_rooms; q public.zc_room_questions; ok boolean; pts int;
begin
  select * into p from public.zc_players where token_hash = extensions.digest(coalesce(p_token,''),'sha256') for update;
  if not found or p.kicked or not p.approved then return jsonb_build_object('error','not_allowed'); end if;
  select * into r from public.zc_rooms where id = p.room_id;
  if r.deadline is null or now() >= r.deadline then return jsonb_build_object('error','closed'); end if;
  select * into q from public.zc_room_questions where room_id = r.id and idx = p_idx;
  if not found then return jsonb_build_object('error','closed'); end if;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(q.body->'choices') then return jsonb_build_object('error','bad_choice'); end if;
  ok := p_choice = q.answer; pts := case when ok then 500 else 0 end;
  insert into public.zc_answers(room_id, player_id, idx, choice, correct, points, ms)
  values (r.id, p.id, p_idx, p_choice, ok, pts, 0) on conflict (player_id, idx) do nothing;
  if not found then return jsonb_build_object('error','already'); end if;
  update public.zc_players set score = score + pts where id = p.id;
  return jsonb_build_object('correct', ok, 'answer', q.answer, 'why', q.why, 'points', pts, 'score', p.score + pts);
end $function$
;
alter table public.zc_room_questions drop column mult;
commit;
