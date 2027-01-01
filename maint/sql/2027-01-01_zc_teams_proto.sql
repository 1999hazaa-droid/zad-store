-- نموذج الفريقين: أسماء الفرق وأعضاء فريق الطالب. طُبِّق على huroof-store في ١ يناير ٢٠٢٧ بموافقة المالك (لا يُعاد). لا يغيّر صلاحيات الجداول ولا البيانات الحالية.
begin;
alter table public.zc_rooms add column if not exists team_names text[];

create or replace function public.zc_team_names(p_room uuid, p_names text[])
 returns void language plpgsql security definer set search_path to '' as $function$
declare v text[] := '{}'; s text; n int;
begin
  select teams into n from public.zc_rooms where id = p_room and host = private.zc_uid() and status = 'lobby';
  if not private.zc_is_host() or coalesce(n,0) = 0 or coalesce(cardinality(p_names),0) <> n then raise exception 'forbidden' using errcode = '42501'; end if;
  foreach s in array p_names loop
    s := left(trim(regexp_replace(regexp_replace(coalesce(s,''), U&'[\0001-\001F\007F\200B-\200F\202A-\202E\2066-\2069\FEFF]', '', 'g'), '\s+', ' ', 'g')), 20);
    if s <> '' and private.zc_has_bad(s, true) then raise exception 'bad_text'; end if;
    v := v || s;
  end loop;
  update public.zc_rooms set team_names = v where id = p_room;
  perform private.zc_ping(p_room);
end $function$;
revoke all on function public.zc_team_names(uuid, text[]) from public, anon, authenticated;

create or replace function public.zc_h(p_token text, p_op text, p_args jsonb default '{}'::jsonb)
 returns jsonb language plpgsql security definer set search_path to '' as $function$
declare r public.zc_rooms; o jsonb; a jsonb := coalesce(p_args,'{}');
begin
  select * into r from public.zc_rooms where owner_hash = extensions.digest(coalesce(p_token,''),'sha256');
  if not found then return jsonb_build_object('error','gone'); end if;
  perform set_config('zc.host', r.host::text, true);
  case p_op
    when 'zc_host_state' then o := public.zc_host_state(r.id);
    when 'zc_host' then o := public.zc_host(r.id, a->>'p_action', (a->>'p_player')::uuid);
    when 'zc_swap' then o := to_jsonb(public.zc_swap(r.id, (a->>'p_player')::uuid));
    when 'zc_setup' then o := to_jsonb(public.zc_setup(r.id, (a->>'p_teams')::int, coalesce(r.title, 'مسابقة')));
    when 'zc_team_names' then o := to_jsonb(public.zc_team_names(r.id, array(select jsonb_array_elements_text(a->'p_names'))));
    when 'zc_audio_setup' then o := to_jsonb(public.zc_audio_setup(r.id, a->>'p_mode', array(select jsonb_array_elements_text(a->'p_kinds')), (a->>'p_opts')::int));
    when 'zc_audio' then o := to_jsonb(public.zc_audio(r.id));
    when 'speed' then update public.zc_rooms set speed = coalesce((a->>'on')::boolean, true) where id = r.id and status = 'lobby'; o := '{}';
    else perform set_config('zc.host','',true); raise exception 'bad_op';
  end case;
  perform set_config('zc.host', '', true);
  return coalesce(o, '{}'::jsonb);
end $function$;

create or replace function private.zc_team_info(p_room uuid, p_mine smallint, p_status text)
 returns jsonb language plpgsql security definer set search_path to '' as $function$
declare n int; o jsonb; names text[];
begin
  select teams, team_names into n, names from public.zc_rooms where id = p_room;
  if coalesce(n,0) = 0 then return '{}'::jsonb; end if;
  o := jsonb_build_object('teams', n, 'my_team', p_mine);
  o := o || jsonb_build_object('team_names', to_jsonb(names));
  -- الطالب المعتمد يرى أسماء أعضاء فريقه فقط (دون نقاطهم)
  if p_mine is not null and names is not null then
    o := o || jsonb_build_object('mates', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('w1',w1,'w2',w2,'num',num,'nick',nick,'avatar',avatar)) order by num), '[]')
      from public.zc_players where room_id = p_room and team = p_mine and approved and not kicked));
  end if;
  if p_status in ('reveal','ended') then
    o := o || jsonb_build_object('team_scores', (select coalesce(jsonb_agg(to_jsonb(t) order by t.score desc, t.team), '[]') from
      (select team, round(avg(score))::int as score, count(*) as n from public.zc_players
        where room_id = p_room and approved and not kicked and team is not null group by team) t));
  end if;
  return o;
end $function$;
commit;
