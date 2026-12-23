-- إدارة الألعاب: الاسم والوصف والصورة والمراحل والصعوبة + إحصاءات اللعب الإجمالية (2026-12-23)
-- يضيف جدولًا ودالتين فقط؛ لا يغيّر أي جدول قائم. القراءة عامة للبيانات الظاهرة في الموقع، والكتابة والإحصاءات للمالك (is_admin).
create table if not exists public.game_meta (
  game_id text primary key check (game_id ~ '^[A-Za-z0-9_:-]{1,24}$'),
  title text check (char_length(title) between 2 and 40 and title !~ '[<>"&]'),
  descr text check (char_length(descr) between 2 and 80 and descr !~ '[<>"&]'),
  img text check (img ~ '^zad/[A-Za-z0-9_-]+\.webp$'),
  stages int check (stages between 1 and 3),
  diff int check (diff between 1 and 3),
  updated_at timestamptz not null default now()
);
-- منع اسمين متطابقين (مع توحيد الهمزات والتاء المربوطة والمسافات)
create unique index if not exists game_meta_title_uq on public.game_meta
  ((translate(regexp_replace(btrim(title), '\s+', ' ', 'g'), 'أإآىة', 'اااية'))) where title is not null;
alter table public.game_meta enable row level security;
drop policy if exists game_meta_read on public.game_meta;
create policy game_meta_read on public.game_meta for select to anon, authenticated using (true);
revoke all on table public.game_meta from anon, authenticated;
grant select on table public.game_meta to anon, authenticated;

create or replace function public.game_meta_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.game_meta;
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  insert into game_meta(game_id, title, descr, img, stages, diff)
  values (p->>'game_id', nullif(btrim(p->>'title'), ''), nullif(btrim(p->>'descr'), ''), nullif(p->>'img', ''),
          (p->>'stages')::int, (p->>'diff')::int)
  on conflict (game_id) do update set title = excluded.title, descr = excluded.descr, img = excluded.img,
    stages = excluded.stages, diff = excluded.diff, updated_at = now()
  returning * into r;
  return to_jsonb(r);
exception when unique_violation then raise exception 'يوجد لعبة بهذا الاسم';
end $$;
revoke all on function public.game_meta_save(jsonb) from public, anon;
grant execute on function public.game_meta_save(jsonb) to authenticated;

-- أرقام إجمالية لكل لعبة من game_events (مرات اللعب، الإكمال، متوسط النجوم) بلا أي بيانات عن الأطفال
create or replace function public.game_report(p_days int default 30)
returns table(game text, plays bigint, finishes bigint, avg_stars numeric)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  return query
    select e.game, count(*) filter (where e.ev = 'start'), count(*) filter (where e.ev = 'finish'),
           round(avg(e.stars) filter (where e.ev = 'finish'), 1)
    from game_events e
    where e.game is not null and e.created_at > now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)))
    group by e.game;
end $$;
revoke all on function public.game_report(int) from public, anon;
grant execute on function public.game_report(int) to authenticated;

-- التراجع:
--   drop function public.game_report(int);
--   drop function public.game_meta_save(jsonb);
--   drop table public.game_meta;
