-- «مسابقاتي»: المرحلة ١ (إضافة فقط)
create table public.zc_sets (
  id uuid primary key,
  key_hash bytea not null,
  title text not null default '',
  cover text,
  level text not null default '',
  questions jsonb not null default '[]',
  ready boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index zc_sets_key on public.zc_sets(key_hash);
alter table public.zc_sets enable row level security;
revoke all on public.zc_sets from anon, authenticated;
create table private.zc_set_log (ip bytea, at timestamptz not null default now());

alter table public.zc_rooms add column set_id uuid references public.zc_sets(id) on delete set null;
alter table public.zc_results add column set_id uuid references public.zc_sets(id) on delete cascade;
create index zc_results_set on public.zc_results(set_id) where set_id is not null;

-- نتائج المسابقات المحفوظة لا تُمسح مع تنظيف الغرف القديمة
do $do$
declare d text := pg_get_functiondef('public.zc_open_create(text,jsonb,text,integer,integer)'::regprocedure);
        a text := 'delete from public.zc_results where room_id in';
begin
  if position(a in d) = 0 then raise exception 'cleanup line not found'; end if;
  execute replace(d, a, 'delete from public.zc_results where set_id is null and room_id in');
end $do$;

create function private.zc_result_set() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  new.set_id := (select set_id from public.zc_rooms where id = new.room_id);
  if new.set_id is not null then
    delete from public.zc_results where set_id = new.set_id and id not in
      (select id from public.zc_results where set_id = new.set_id order by ended_at desc, id desc limit 19);
  end if;
  return new;
end $f$;
create trigger zc_result_set before insert on public.zc_results for each row execute function private.zc_result_set();

create function private.zc_set_key(p_key text) returns bytea language plpgsql immutable set search_path to '' as $f$
begin
  if p_key is null or p_key !~ '^[0-9A-HJKMNP-TV-Z]{16}$' then raise exception 'bad_key'; end if;
  return extensions.digest(p_key, 'sha256');
end $f$;

create function public.zc_set_save(p_key text, p_id uuid, p_title text, p_cover text, p_level text, p_questions jsonb, p_base timestamptz default null)
returns jsonb language plpgsql security definer set search_path to '' as $f$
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
    if img is not null and img !~ ok_img and not (adm and img ~ '^up_[0-9a-f]{32}$') then return jsonb_build_object('error','bad_image'); end if;
    ans := case when q->>'answer' ~ '^[0-3]$' then (q->>'answer')::int else 0 end;
    ch := '[]'; filled := 0; okans := false; k := 0;
    for c in select value from jsonb_array_elements(q->'c') loop
      i := nullif(c->>'i',''); t := left(coalesce(c->>'t',''), 60);
      if i is not null and i !~ ok_img and not (adm and i ~ '^up_[0-9a-f]{32}$') then return jsonb_build_object('error','bad_image'); end if;
      if trim(t) <> '' or i is not null then filled := filled + 1; if k = ans then okans := true; end if; end if;
      ch := ch || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('t', t, 'i', i)));
      k := k + 1;
    end loop;
    t := left(coalesce(q->>'q',''), 200);
    if char_length(trim(t)) < 2 or filled < 2 or not okans then rdy := false; end if;
    qs := qs || jsonb_build_array(jsonb_build_object('q', t, 'img', coalesce(img,''), 'c', ch, 'answer', ans,
      'why', left(coalesce(q->>'why',''), 200), 'sec', case when q->>'sec' in ('0','10','20','30','60') then q->>'sec' else '' end));
  end loop;
  if vtitle = '' or jsonb_array_length(qs) = 0 then rdy := false; end if;
  if p_cover is not null and p_cover !~ ok_img then p_cover := null; end if;
  if coalesce(p_level,'') !~ '^(a[2-6]|g[1-4])?$' then p_level := ''; end if;

  select * into s from public.zc_sets where id = p_id for update;
  if found then
    if s.key_hash <> h then return jsonb_build_object('error','gone'); end if;
    if p_base is null or s.updated_at <> p_base then
      -- نفس المحتوى (إعادة إرسال بعد انقطاع) ليس تعارضاً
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
end $f$;

create function public.zc_set_list(p_key text) returns jsonb language sql security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.updated_at desc), '[]') from (
    select s.id, s.title, s.cover, s.level, s.ready, jsonb_array_length(s.questions) as count, s.created_at, s.updated_at,
      (select count(*) from public.zc_results r where r.set_id = s.id) as rounds
    from public.zc_sets s where s.key_hash = private.zc_set_key(p_key)) t
$f$;

create function public.zc_set_get(p_key text, p_id uuid) returns jsonb language sql security definer set search_path to '' as $f$
  select coalesce((select jsonb_build_object('id', id, 'title', title, 'cover', cover, 'level', level, 'questions', questions, 'ready', ready, 'updated_at', updated_at)
    from public.zc_sets where id = p_id and key_hash = private.zc_set_key(p_key)), jsonb_build_object('error','gone'))
$f$;

create function public.zc_set_copy(p_key text, p_id uuid) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s public.zc_sets; h bytea := private.zc_set_key(p_key);
begin
  select * into s from public.zc_sets where id = p_id and key_hash = h;
  if not found then return jsonb_build_object('error','gone'); end if;
  return public.zc_set_save(p_key, gen_random_uuid(), left('نسخة من ' || s.title, 80), s.cover, s.level, s.questions, null);
end $f$;

create function public.zc_set_delete(p_key text, p_id uuid) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
  delete from public.zc_sets where id = p_id and key_hash = private.zc_set_key(p_key);
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $f$;

create function public.zc_set_history(p_key text, p_id uuid) returns jsonb language sql security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.ended_at desc), '[]') from (
    select r.ended_at, r.teams, r.played, r.players, r.questions from public.zc_results r
    join public.zc_sets s on s.id = r.set_id where s.id = p_id and s.key_hash = private.zc_set_key(p_key)
    order by r.ended_at desc limit 20) t
$f$;

create function public.zc_set_run(p_key text, p_id uuid, p_seconds integer default 20) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s public.zc_sets; q jsonb; c jsonb; ch jsonb; list jsonb := '[]'; ans int; k int; o jsonb;
begin
  select * into s from public.zc_sets where id = p_id and key_hash = private.zc_set_key(p_key);
  if not found then return jsonb_build_object('error','gone'); end if;
  if not s.ready then return jsonb_build_object('error','draft'); end if;
  for q in select value from jsonb_array_elements(s.questions) loop
    ch := '[]'; ans := 0; k := 0;
    for c in select value from jsonb_array_elements(q->'c') loop
      if trim(coalesce(c->>'t','')) <> '' or coalesce(c->>'i','') <> '' then
        if k = (q->>'answer')::int then ans := jsonb_array_length(ch); end if;
        ch := ch || jsonb_build_array(c);
      end if;
      k := k + 1;
    end loop;
    list := list || jsonb_build_array(jsonb_build_object('q', q->>'q', 'img', q->>'img', 'choices', ch, 'answer', ans, 'why', q->>'why', 'sec', q->>'sec'));
  end loop;
  o := public.zc_open_create(s.title, list, null, jsonb_array_length(list), p_seconds);
  if o ? 'room' then update public.zc_rooms set set_id = s.id where id = (o->>'room')::uuid; end if;
  return o;
end $f$;

revoke all on function private.zc_set_key(text), private.zc_result_set() from public, anon, authenticated;
revoke all on function public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz), public.zc_set_list(text), public.zc_set_get(text,uuid),
  public.zc_set_copy(text,uuid), public.zc_set_delete(text,uuid), public.zc_set_history(text,uuid), public.zc_set_run(text,uuid,integer) from public;
grant execute on function public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz), public.zc_set_list(text), public.zc_set_get(text,uuid),
  public.zc_set_copy(text,uuid), public.zc_set_delete(text,uuid), public.zc_set_history(text,uuid), public.zc_set_run(text,uuid,integer) to anon, authenticated;
