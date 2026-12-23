-- أسئلة الألعاب القابلة للتعديل من لوحة التحكم (2026-12-23). يضيف جدولًا ودالة فقط؛ لا يغيّر أي جدول قائم.
-- القراءة عامة (محتوى ظاهر في الموقع)، والكتابة للمالك فقط (is_admin).
create table if not exists public.game_content (
  game_id text primary key check (game_id ~ '^[A-Za-z0-9_:-]{1,24}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 30000),
  updated_at timestamptz not null default now()
);
alter table public.game_content enable row level security;
drop policy if exists game_content_read on public.game_content;
create policy game_content_read on public.game_content for select to anon, authenticated using (true);
revoke all on table public.game_content from anon, authenticated;
grant select on table public.game_content to anon, authenticated;

create or replace function public.game_content_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.game_content;
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  insert into game_content(game_id, data) values (p->>'game_id', p->'data')
  on conflict (game_id) do update set data = excluded.data, updated_at = now()
  returning * into r;
  return to_jsonb(r);
end $$;
revoke all on function public.game_content_save(jsonb) from public, anon;
grant execute on function public.game_content_save(jsonb) to authenticated;

-- التراجع:
--   drop function public.game_content_save(jsonb);
--   drop table public.game_content;
