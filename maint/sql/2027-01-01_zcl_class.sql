-- «فصلي مع زاد»: الفصل الجماعي المباشر. طُبِّق على قاعدة الموقع 2027-01-01 بموافقة المالك (لا يُعاد تشغيله).
-- كائنات جديدة فقط (zcl_*) في مخطط private (لا يقرؤها أحد مباشرة) ودوال تتحقق من الرمز السري لكل مشارك.
-- لا يمس أي جدول أو صلاحية قائمة. التراجع: 2027-01-01_zcl_class_rollback.sql
begin;
create table private.zcl_rooms(
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[0-9]{6}$'),
  host_hash bytea not null unique,
  topic text not null,
  status text not null default 'ready' check (status in ('ready','lesson','ended')),
  locked boolean not null default false,
  seq bigint not null default 0,
  w int not null default 0, h int not null default 0,
  act_id int not null default 0,
  act jsonb,
  act_open boolean not null default false,
  revealed boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 hours'
);
create unique index zcl_rooms_code_live on private.zcl_rooms(code) where status <> 'ended';
create table private.zcl_players(
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references private.zcl_rooms(id) on delete cascade,
  token_hash bytea not null unique,
  num int not null,
  name text not null,
  hand timestamptz,
  allowed boolean not null default false,
  kicked boolean not null default false,
  seen timestamptz not null default now()
);
create index zcl_players_room on private.zcl_players(room_id);
create table private.zcl_items(
  room_id uuid not null references private.zcl_rooms(id) on delete cascade,
  item_id text not null,
  owner uuid,              -- null = المعلم
  seq bigint not null,
  data jsonb,              -- null = محذوف
  primary key (room_id, item_id)
);
create index zcl_items_seq on private.zcl_items(room_id, seq);
create table private.zcl_answers(
  room_id uuid not null references private.zcl_rooms(id) on delete cascade,
  act_id int not null,
  player_id uuid not null references private.zcl_players(id) on delete cascade,
  choice int not null,
  primary key (player_id, act_id)
);
create table private.zcl_events(kind text not null, at timestamptz not null default now());
create index zcl_events_at on private.zcl_events(kind, at);
revoke all on private.zcl_rooms, private.zcl_players, private.zcl_items, private.zcl_answers, private.zcl_events from public, anon, authenticated;

create function private.zcl_hash(p text) returns bytea language sql immutable set search_path = '' as $f$
  select extensions.digest(coalesce(p,''), 'sha256') $f$;
create function private.zcl_token() returns text language sql volatile set search_path = '' as $f$
  select encode(extensions.gen_random_bytes(24), 'hex') $f$;
-- إشارة «حدّث» بلا أي بيانات
create function private.zcl_ping(p_topic text) returns void language plpgsql security definer set search_path = '' as $f$
begin perform realtime.send('{}'::jsonb, 'ping', 'zcl:' || p_topic, false); end $f$;

create function public.zcl_create() returns jsonb language plpgsql security definer set search_path = '' as $f$
declare r private.zcl_rooms; c text; b bytea; t text := private.zcl_token();
begin
  delete from private.zcl_rooms where expires_at < now();
  delete from private.zcl_events where at < now() - interval '1 hour';
  if (select count(*) from private.zcl_events where kind = 'create' and at > now() - interval '10 minutes') >= 60
     or (select count(*) from private.zcl_rooms where status <> 'ended') >= 100 then
    return jsonb_build_object('error', 'busy'); end if;
  loop
    b := extensions.gen_random_bytes(4);
    c := lpad((((get_byte(b,0)::bigint<<24) + (get_byte(b,1)<<16) + (get_byte(b,2)<<8) + get_byte(b,3)) % 1000000)::text, 6, '0');
    exit when not exists (select 1 from private.zcl_rooms where code = c and status <> 'ended');
  end loop;
  insert into private.zcl_rooms(code, host_hash, topic) values (c, private.zcl_hash(t), encode(extensions.gen_random_bytes(16),'hex')) returning * into r;
  insert into private.zcl_events(kind) values ('create');
  return jsonb_build_object('code', r.code, 'token', t, 'topic', r.topic);
end $f$;

create function public.zcl_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare r private.zcl_rooms; t text := private.zcl_token(); n int; nm text;
begin
  -- حدّ عام لمحاولات الرموز الخاطئة يمنع التخمين
  if (select count(*) from private.zcl_events where kind = 'fail' and at > now() - interval '1 minute') >= 60 then
    return jsonb_build_object('error', 'busy'); end if;
  select * into r from private.zcl_rooms where code = p_code and expires_at > now() order by (status <> 'ended') desc, created_at desc limit 1 for update;
  if r.id is null then insert into private.zcl_events(kind) values ('fail'); return jsonb_build_object('error', 'not_found'); end if;
  if r.status = 'ended' then return jsonb_build_object('error', 'ended'); end if;
  if r.locked then return jsonb_build_object('error', 'locked'); end if;
  nm := left(btrim(regexp_replace(coalesce(p_name,''), '[\s<>]+', ' ', 'g')), 20);
  if nm = '' then return jsonb_build_object('error', 'name'); end if;
  if (select count(*) from private.zcl_players where room_id = r.id) >= 40 then return jsonb_build_object('error', 'full'); end if;
  select coalesce(max(num), 0) + 1 into n from private.zcl_players where room_id = r.id;
  if private.zc_has_bad(nm, true) then nm := 'طالب ' || n; end if;
  insert into private.zcl_players(room_id, token_hash, num, name) values (r.id, private.zcl_hash(t), n, nm);
  perform private.zcl_ping(r.topic);
  return jsonb_build_object('token', t, 'topic', r.topic, 'name', nm);
end $f$;

-- الحالة: كل مشارك يرى فصله فقط، وما تغيّر بعد p_since من السبورة
create function public.zcl_state(p_token text, p_since bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare r private.zcl_rooms; p private.zcl_players; tk bytea := private.zcl_hash(p_token); host boolean := false; out jsonb; a jsonb;
begin
  select * into r from private.zcl_rooms where host_hash = tk and expires_at > now();
  if r.id is not null then host := true;
  else
    select * into p from private.zcl_players where token_hash = tk;
    if p.id is null then return jsonb_build_object('error', 'gone'); end if;
    if p.kicked then return jsonb_build_object('error', 'kicked'); end if;
    select * into r from private.zcl_rooms where id = p.room_id and expires_at > now();
    if r.id is null then return jsonb_build_object('error', 'gone'); end if;
    update private.zcl_players set seen = now() where id = p.id;
  end if;
  if r.status = 'ended' then return jsonb_build_object('status', 'ended'); end if;
  a := r.act;
  if a is not null and not host and not r.revealed then a := a - 'answer'; end if;
  out := jsonb_build_object('status', r.status, 'code', r.code, 'locked', r.locked, 'seq', r.seq, 'w', r.w, 'h', r.h,
    'act', a, 'act_id', r.act_id, 'act_open', r.act_open, 'revealed', r.revealed,
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.item_id, 'd', i.data, 'mine', case when host then i.owner is null else i.owner = p.id end) order by i.seq)
        from private.zcl_items i where i.room_id = r.id and i.seq > coalesce(p_since, 0)), '[]'::jsonb));
  if host then
    out := out || jsonb_build_object('players', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'num', q.num,
        'hand', extract(epoch from q.hand), 'allowed', q.allowed, 'online', q.seen > now() - interval '12 seconds',
        'choice', (select x.choice from private.zcl_answers x where x.player_id = q.id and x.act_id = r.act_id)) order by q.num)
      from private.zcl_players q where q.room_id = r.id and not q.kicked), '[]'::jsonb));
  else
    out := out || jsonb_build_object('me', jsonb_build_object('name', p.name, 'hand', p.hand is not null, 'allowed', p.allowed,
        'choice', (select x.choice from private.zcl_answers x where x.player_id = p.id and x.act_id = r.act_id)));
  end if;
  return out;
end $f$;

-- تعديلات السبورة. المعلم: كل شيء. الطالب المسموح له: رسم وأشكال جديدة، وحذف ما رسمه هو فقط.
create function public.zcl_ops(p_token text, p_ops jsonb, p_w int default null, p_h int default null) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare r private.zcl_rooms; p private.zcl_players; tk bytea := private.zcl_hash(p_token); host boolean := false;
  o jsonb; d jsonb; iid text; s bigint; it private.zcl_items; skipped int := 0;
begin
  select * into r from private.zcl_rooms where host_hash = tk and status <> 'ended' and expires_at > now() for update;
  if r.id is not null then host := true;
  else
    select * into p from private.zcl_players where token_hash = tk and not kicked;
    if p.id is null then return jsonb_build_object('error', 'gone'); end if;
    select * into r from private.zcl_rooms where id = p.room_id and status <> 'ended' and expires_at > now() for update;
    if r.id is null then return jsonb_build_object('error', 'ended'); end if;
    if not p.allowed then return jsonb_build_object('error', 'forbidden'); end if;
  end if;
  if jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) > 60 or pg_column_size(p_ops) > 600000 then return jsonb_build_object('error', 'too_big'); end if;
  s := r.seq;
  for o in select * from jsonb_array_elements(p_ops) loop
    iid := o->>'id'; d := o->'d';
    if iid is null or iid !~ '^[a-z0-9]{4,32}$' then skipped := skipped + 1; continue; end if;
    select * into it from private.zcl_items where room_id = r.id and item_id = iid;
    if not host and it.item_id is not null and it.owner is distinct from p.id then skipped := skipped + 1; continue; end if;
    if d is null or jsonb_typeof(d) = 'null' then
      if it.item_id is null then continue; end if;
      d := null;
    else
      if jsonb_typeof(d) <> 'object' or pg_column_size(d) > 120000
         or coalesce(d->>'t','') not in ('path','shape','text','img')
         or (d->>'t' = 'img' and coalesce(d->>'src','') !~ '^\.\./images/zad/[0-9a-z_]+\.webp$')   -- صور زاد فقط، لا صور من الأجهزة
         or (d->>'t' = 'text' and (char_length(coalesce(d->>'str','')) > 300 or private.zc_has_bad(d->>'str', false)))
         or (not host and d->>'t' not in ('path','shape')) then skipped := skipped + 1; continue; end if;
      if it.item_id is null and (select count(*) from private.zcl_items where room_id = r.id) >= 3000 then skipped := skipped + 1; continue; end if;
      if it.item_id is not null and it.data is not distinct from d then continue; end if;   -- إعادة الإرسال لا تكرر
    end if;
    s := s + 1;
    insert into private.zcl_items(room_id, item_id, owner, seq, data) values (r.id, iid, case when host then null else p.id end, s, d)
      on conflict (room_id, item_id) do update set seq = excluded.seq, data = excluded.data;
  end loop;
  update private.zcl_rooms set seq = s,
    w = case when host and p_w between 100 and 8000 then p_w else w end,
    h = case when host and p_h between 100 and 8000 then p_h else h end where id = r.id;
  if s <> r.seq then perform private.zcl_ping(r.topic); end if;
  return jsonb_build_object('ok', true, 'seq', s, 'skipped', skipped);
end $f$;

create function public.zcl_hand(p_token text, p_up boolean) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare p private.zcl_players; tp text;
begin
  select * into p from private.zcl_players where token_hash = private.zcl_hash(p_token) and not kicked;
  if p.id is null then return jsonb_build_object('error', 'gone'); end if;
  select topic into tp from private.zcl_rooms where id = p.room_id and status <> 'ended' and expires_at > now();
  if tp is null then return jsonb_build_object('error', 'ended'); end if;
  update private.zcl_players set hand = case when p_up then coalesce(hand, now()) end where id = p.id;
  perform private.zcl_ping(tp);
  return jsonb_build_object('ok', true);
end $f$;

create function public.zcl_answer(p_token text, p_act int, p_choice int) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare p private.zcl_players; r private.zcl_rooms;
begin
  select * into p from private.zcl_players where token_hash = private.zcl_hash(p_token) and not kicked;
  if p.id is null then return jsonb_build_object('error', 'gone'); end if;
  select * into r from private.zcl_rooms where id = p.room_id and status <> 'ended' and expires_at > now() for share;
  if r.id is null then return jsonb_build_object('error', 'ended'); end if;
  if not r.act_open or p_act is distinct from r.act_id then return jsonb_build_object('error', 'closed'); end if;
  if p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(r.act->'choices') then return jsonb_build_object('error', 'bad'); end if;
  insert into private.zcl_answers(room_id, act_id, player_id, choice) values (r.id, r.act_id, p.id, p_choice) on conflict do nothing;
  perform private.zcl_ping(r.topic);
  return jsonb_build_object('ok', true);
end $f$;

-- أوامر المعلم فقط (الرمز السري للمعلم)
create function public.zcl_host(p_token text, p_action text, p_player uuid default null, p_data jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare r private.zcl_rooms;
begin
  select * into r from private.zcl_rooms where host_hash = private.zcl_hash(p_token) and expires_at > now() for update;
  if r.id is null then return jsonb_build_object('error', 'forbidden'); end if;
  if r.status = 'ended' then return jsonb_build_object('error', 'ended'); end if;
  if p_action = 'start' then update private.zcl_rooms set status = 'lesson' where id = r.id;
  elsif p_action in ('lock','unlock') then update private.zcl_rooms set locked = (p_action = 'lock') where id = r.id;
  elsif p_action = 'allow' then update private.zcl_players set allowed = true, hand = null where id = p_player and room_id = r.id;
  elsif p_action = 'disallow' then update private.zcl_players set allowed = false where id = p_player and room_id = r.id;
  elsif p_action = 'lower' then update private.zcl_players set hand = null where room_id = r.id and (p_player is null or id = p_player);
  elsif p_action = 'kick' then update private.zcl_players set kicked = true, allowed = false, hand = null where id = p_player and room_id = r.id;
  elsif p_action = 'ask' then
    if p_data is null or pg_column_size(p_data) > 4000 or jsonb_typeof(p_data->'choices') <> 'array'
       or jsonb_array_length(p_data->'choices') not between 2 and 4
       or coalesce((p_data->>'answer')::int, -1) not between -1 and jsonb_array_length(p_data->'choices') - 1
       or private.zc_has_bad(p_data::text, false) then return jsonb_build_object('error', 'bad'); end if;
    update private.zcl_rooms set act = p_data, act_id = act_id + 1, act_open = true, revealed = false, status = 'lesson' where id = r.id;
  elsif p_action = 'reveal' then update private.zcl_rooms set act_open = false, revealed = true where id = r.id;
  elsif p_action = 'close' then update private.zcl_rooms set act = null, act_open = false, revealed = false where id = r.id;
  elsif p_action = 'end' then
    -- عند الإنهاء تُمحى الأسماء والإجابات والسبورة، ويبقى رمز الفصل «منتهيًا» حتى انتهاء مدته
    delete from private.zcl_answers where room_id = r.id;
    update private.zcl_players set name = '', hand = null, allowed = false where room_id = r.id;
    delete from private.zcl_items where room_id = r.id;
    update private.zcl_rooms set status = 'ended', act = null, act_open = false where id = r.id;
  else return jsonb_build_object('error', 'bad'); end if;
  perform private.zcl_ping(r.topic);
  return jsonb_build_object('ok', true);
end $f$;

revoke all on function private.zcl_hash(text), private.zcl_token(), private.zcl_ping(text) from public, anon, authenticated;
revoke all on function public.zcl_create(), public.zcl_join(text,text), public.zcl_state(text,bigint), public.zcl_ops(text,jsonb,int,int),
  public.zcl_hand(text,boolean), public.zcl_answer(text,int,int), public.zcl_host(text,text,uuid,jsonb) from public;
grant execute on function public.zcl_create(), public.zcl_join(text,text), public.zcl_state(text,bigint), public.zcl_ops(text,jsonb,int,int),
  public.zcl_hand(text,boolean), public.zcl_answer(text,int,int), public.zcl_host(text,text,uuid,jsonb) to anon, authenticated;
commit;
