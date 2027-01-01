-- تراجع نموذج الفريقين: يعيد الدالتين كما كانتا في ٣١ ديسمبر ويحذف الدالة والعمود الجديدين.
begin;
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
declare n int; o jsonb;
begin
  select teams into n from public.zc_rooms where id = p_room;
  if coalesce(n,0) = 0 then return '{}'::jsonb; end if;
  o := jsonb_build_object('teams', n, 'my_team', p_mine);
  if p_status in ('reveal','ended') then
    o := o || jsonb_build_object('team_scores', (select coalesce(jsonb_agg(to_jsonb(t) order by t.score desc, t.team), '[]') from
      (select team, round(avg(score))::int as score, count(*) as n from public.zc_players
        where room_id = p_room and approved and not kicked and team is not null group by team) t));
  end if;
  return o;
end $function$;
drop function if exists public.zc_team_names(uuid, text[]);
alter table public.zc_rooms drop column if exists team_names;
commit;
