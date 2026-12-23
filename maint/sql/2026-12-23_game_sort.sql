-- ترتيب ظهور الألعاب من لوحة التحكم. يُشغَّل بعد 2026-12-23_game_meta.sql. يضيف عمودًا ودالة فقط.
alter table public.game_meta add column if not exists sort int check (sort between 0 and 9999);

create or replace function public.game_sort_save(p_id text, p_sort int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  insert into game_meta(game_id, sort) values (p_id, p_sort)
  on conflict (game_id) do update set sort = excluded.sort, updated_at = now();
end $$;
revoke all on function public.game_sort_save(text, int) from public, anon;
grant execute on function public.game_sort_save(text, int) to authenticated;

-- التراجع:
--   drop function public.game_sort_save(text, int);
--   alter table public.game_meta drop column sort;
