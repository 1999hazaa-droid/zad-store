-- صفحة «إنجازاتي»: إعدادات اللوحة + عدّاد فتح الصفحة + تقرير + تحقق أدق من الأوسمة.
-- يضيف جدولين و٣ دوال، ويحدّث دالة badge_claim فقط. لا يغيّر أي جدول قائم ولا يحذف أي بيانات. التراجع في آخر الملف.
begin;

create table if not exists public.zad_ach_config (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000),
  updated_at timestamptz not null default now()
);
alter table public.zad_ach_config enable row level security;
revoke all on table public.zad_ach_config from anon, authenticated;
grant select on table public.zad_ach_config to anon, authenticated;
drop policy if exists zad_ach_config_read on public.zad_ach_config;
create policy zad_ach_config_read on public.zad_ach_config for select to anon, authenticated using (true);

create or replace function public.zad_ach_save(p jsonb)
returns void language plpgsql security definer set search_path = public as $f$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  if p is null or jsonb_typeof(p) <> 'object' or p::text ~ '[<>]' then raise exception 'بيانات غير صالحة'; end if;
  insert into zad_ach_config(id, data) values (1, p)
    on conflict (id) do update set data = excluded.data, updated_at = now();
end $f$;
revoke all on function public.zad_ach_save(jsonb) from public, anon;
grant execute on function public.zad_ach_save(jsonb) to authenticated;

-- عدّاد فتح الصفحة: تاريخ وعدد فقط، بلا أي معرّف للطفل أو الجهاز
create table if not exists public.zad_ach_views (day date primary key, n int not null default 0);
alter table public.zad_ach_views enable row level security;
revoke all on table public.zad_ach_views from anon, authenticated;

create or replace function public.zad_ach_view()
returns void language sql security definer set search_path = public as $f$
  insert into zad_ach_views(day, n) values ((now() at time zone 'Asia/Muscat')::date, 1)
    on conflict (day) do update set n = least(zad_ach_views.n + 1, 100000);
$f$;
revoke all on function public.zad_ach_view() from public;
grant execute on function public.zad_ach_view() to anon, authenticated;

-- تقرير الإدارة: أعداد مجمّعة فقط. يستثني متصفح التجربة (بصمته أدناه) من الأرقام.
create or replace function public.zad_ach_report()
returns jsonb language plpgsql security definer set search_path = public as $f$
declare t constant text := '2f09b24cc87ba9683a07e9190bfdfa88';
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  return jsonb_build_object(
    'views', coalesce((select jsonb_agg(v order by v.day desc) from (select day, n from zad_ach_views order by day desc limit 14) v), '[]'::jsonb),
    'devices7', (select count(distinct sid) from game_events where created_at > now() - interval '7 days' and md5('sid:' || sid) <> t),
    'devices30', (select count(distinct sid) from game_events where created_at > now() - interval '30 days' and md5('sid:' || sid) <> t),
    'finish7', (select count(*) from game_events where ev = 'finish' and created_at > now() - interval '7 days' and md5('sid:' || sid) <> t),
    'finish30', (select count(*) from game_events where ev = 'finish' and created_at > now() - interval '30 days' and md5('sid:' || sid) <> t),
    'badges', (select count(*) from game_badge_grants where md5(owner) <> t),
    'verified', (select count(*) from game_badge_grants where verified and md5(owner) <> t),
    'children', (select count(distinct (owner, kid)) from game_badge_grants where md5(owner) <> t));
end $f$;
revoke all on function public.zad_ach_report() from public, anon;
grant execute on function public.zad_ach_report() to authenticated;

-- تحقق أدق: «ثلاث نجوم» و«تكرار لعبة» و«أنواع ألعاب» تُطابَق مع سجل اللعب الخادمي بدل قبولها لمجرد وجود لعبة واحدة.
create or replace function public.badge_claim(p_sid text, p_kid text, p_keys text[])
returns int language plpgsql security definer set search_path = public as $f$
declare b record; v_owner text; v_games int; v_days int; v_stars int; v_max int; v_plays int; v_need int; v_ok boolean; v_n int := 0;
begin
  if p_sid is null or p_sid !~ '^[A-Za-z0-9_-]{6,24}$' then return 0; end if;
  if p_kid is null or p_kid !~ '^[0-9a-f]{16}$' then return 0; end if;
  if p_keys is null or cardinality(p_keys) > 60 then return 0; end if;
  perform pg_advisory_xact_lock(7735003);
  if (select count(*) from game_badge_grants where granted_at > now() - interval '1 day') >= 5000 then return 0; end if;
  v_owner := coalesce(auth.uid()::text, 'sid:' || p_sid);
  if not exists (select 1 from game_badge_grants where owner = v_owner and kid = p_kid)
     and (select count(distinct kid) from game_badge_grants where owner = v_owner) >= 10 then return 0; end if;
  select count(distinct game), count(distinct (created_at at time zone 'Asia/Muscat')::date)
    into v_games, v_days from game_events where sid = p_sid and ev = 'finish';
  select coalesce(sum(s), 0), coalesce(max(s), 0), coalesce(max(c), 0) into v_stars, v_max, v_plays
    from (select max(stars) s, count(*) c from game_events where sid = p_sid and ev = 'finish' group by game) x;
  for b in select key, rule from game_badges where key = any(p_keys) and status = 'active' loop
    v_need := case when (b.rule->>'n') ~ '^[0-9]{1,3}$' then (b.rule->>'n')::int else 1 end;
    v_ok := case b.rule->>'t'
      when 'games' then v_games >= v_need
      when 'types' then v_games >= v_need
      when 'days' then v_days >= v_need
      when 'streak' then v_days >= v_need
      when 'stars' then v_stars >= v_need
      when 'tri' then v_max >= 3
      when 'replay' then v_plays >= v_need
      else v_games >= 1 end;
    insert into game_badge_grants(owner, kid, badge_key, verified) values (v_owner, p_kid, b.key, v_ok)
      on conflict (owner, kid, badge_key) do update set verified = true where excluded.verified and not game_badge_grants.verified;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $f$;
revoke all on function public.badge_claim(text, text, text[]) from public;
grant execute on function public.badge_claim(text, text, text[]) to anon, authenticated;

commit;

-- التراجع:
--   drop function public.zad_ach_report(); drop function public.zad_ach_view(); drop function public.zad_ach_save(jsonb);
--   drop table public.zad_ach_views; drop table public.zad_ach_config;
--   ودالة badge_claim السابقة موجودة في maint/sql/2026-12-23_game_badges.sql
