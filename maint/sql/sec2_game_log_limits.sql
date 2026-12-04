-- الصيانة الأمنية 2 (Z-034): حماية game-log. التراجع في آخر الملف.
alter table public.game_events add column if not exists ip_h text;
create index if not exists game_events_ip_created_idx on public.game_events(ip_h, created_at);
create index if not exists game_events_sid_created_idx on public.game_events(sid, created_at);
create index if not exists game_events_created_idx on public.game_events(created_at);

-- كتابة ذرية: تحقق + حدود + منع التكرار القريب. تُستدعى من الدالة فقط (service_role).
create or replace function public.game_log_write(p_ip text, p_sid text, p_ev text, p_game text, p_stars int)
returns text language plpgsql security definer set search_path = public as $$
declare v_ip_min int; v_ip_hr int; v_sid_min int; v_sid_day int; v_day int;
begin
  if p_ev not in ('open','start','finish','cta') then return 'bad'; end if;
  if p_sid is null or p_sid !~ '^[A-Za-z0-9_-]{1,24}$' then return 'bad'; end if;
  if p_game is not null and p_game !~ '^[A-Za-z0-9_:-]{1,24}$' then return 'bad'; end if;
  if p_ev in ('start','finish') and p_game is null then return 'bad'; end if;
  if p_stars is not null and (p_stars < 0 or p_stars > 3) then return 'bad'; end if;
  perform pg_advisory_xact_lock(7735002);
  -- تكرار خلال 3 ثوانٍ لنفس الجلسة/الحدث/اللعبة: لا قيمة له، يُتجاهل دون خطأ
  if exists (select 1 from game_events where sid = p_sid and ev = p_ev and game is not distinct from p_game
             and created_at > now() - interval '3 seconds') then return 'dup'; end if;
  select count(*) filter (where created_at > now() - interval '1 minute'), count(*)
    into v_ip_min, v_ip_hr from game_events where ip_h = p_ip and created_at > now() - interval '1 hour';
  if v_ip_min >= 60 or v_ip_hr >= 600 then return 'rate'; end if;
  select count(*) filter (where created_at > now() - interval '1 minute'), count(*)
    into v_sid_min, v_sid_day from game_events where sid = p_sid and created_at > now() - interval '1 day';
  if v_sid_min >= 20 or v_sid_day >= 300 then return 'rate'; end if;
  select count(*) into v_day from game_events where created_at > now() - interval '1 day';
  if v_day >= 20000 then return 'cap'; end if;
  insert into game_events(sid, ev, game, stars, ip_h) values (p_sid, p_ev, p_game, p_stars, p_ip);
  return 'ok';
end $$;
revoke all on function public.game_log_write(text,text,text,text,int) from public, anon, authenticated;
grant execute on function public.game_log_write(text,text,text,text,int) to service_role;

-- أقل الامتيازات: لا حاجة لـ anon/authenticated على الجدول (RLS مفعّل بلا سياسات أصلًا؛ stats_report تعمل كمالك)
revoke all on table public.game_events from anon, authenticated;

-- التراجع:
--   drop function public.game_log_write(text,text,text,text,int);
--   grant insert,select,update,delete,truncate,references,trigger on public.game_events to anon, authenticated;  -- الوضع السابق (RLS يبقى حاجزًا)
--   (العمود ip_h والفهارس غير ضارة)
