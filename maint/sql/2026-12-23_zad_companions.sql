-- رفاق زاد: أسماء الرفاق وصورهم وشروط فتحهم من لوحة التحكم.
-- يضيف جدولًا ودالة فقط؛ لا يغيّر أي جدول قائم ولا يمس تقدّم الأطفال. القراءة عامة، والكتابة للمالك (is_admin).
create table if not exists public.zad_companions (
  id text primary key check (id ~ '^[a-z0-9_]{2,24}$'),
  name text not null check (char_length(name) between 2 and 20 and name !~ '[<>"&]'),
  descr text not null check (char_length(descr) between 2 and 60 and descr !~ '[<>"&]'),
  img text not null check (img ~ '^(zad/[A-Za-z0-9_-]+\.webp|https://zcnwzpevehudhnsuljdy\.supabase\.co/storage/v1/object/public/library/companions/[A-Za-z0-9_-]+\.(png|webp|jpg))$'),
  cond_type text not null check (cond_type in ('games','stars3','levels','mastered','adventures','daily','weekly','real')),
  cond_n int not null check (cond_n between 1 and 200),
  starter boolean not null default false,
  hidden boolean not null default false,
  sort int not null default 1000,
  updated_at timestamptz not null default now()
);
alter table public.zad_companions enable row level security;
drop policy if exists zad_companions_read on public.zad_companions;
create policy zad_companions_read on public.zad_companions for select to anon, authenticated using (true);
revoke all on table public.zad_companions from anon, authenticated;
grant select on table public.zad_companions to anon, authenticated;

create or replace function public.zad_companion_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.zad_companions;
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  insert into zad_companions(id, name, descr, img, cond_type, cond_n, starter, hidden, sort)
  values (p->>'id', btrim(p->>'name'), btrim(p->>'descr'), p->>'img', p->>'cond_type', (p->>'cond_n')::int,
          coalesce((p->>'starter')::boolean, false), coalesce((p->>'hidden')::boolean, false), coalesce((p->>'sort')::int, 1000))
  on conflict (id) do update set name = excluded.name, descr = excluded.descr, img = excluded.img, cond_type = excluded.cond_type,
    cond_n = excluded.cond_n, starter = excluded.starter, hidden = excluded.hidden, sort = excluded.sort, updated_at = now()
  returning * into r;
  return to_jsonb(r);
end $$;
revoke all on function public.zad_companion_save(jsonb) from public, anon;
grant execute on function public.zad_companion_save(jsonb) to authenticated;

-- التراجع:
--   drop function public.zad_companion_save(jsonb);
--   drop table public.zad_companions;
