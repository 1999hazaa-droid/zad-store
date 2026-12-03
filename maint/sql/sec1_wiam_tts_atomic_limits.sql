alter table public.wiam_log add column if not exists chars int not null default 0;
create index if not exists wiam_log_created_idx on public.wiam_log(created_at);
create index if not exists wiam_log_ip_created_idx on public.wiam_log(ip, created_at);

-- حجز ذري: يمنع التسابق ويعدّ الأحرف. يُستدعى من الدالة فقط (service_role).
create or replace function public.wiam_tts_reserve(p_ip text, p_chars int)
returns text language plpgsql security definer set search_path = public as $$
declare v_min int; v_hr int; v_day int; v_dchars int; v_mchars int;
begin
  perform pg_advisory_xact_lock(7735001);
  select count(*) filter (where created_at > now() - interval '1 minute'),
         count(*) filter (where created_at > now() - interval '1 hour')
    into v_min, v_hr from wiam_log where ip = p_ip and created_at > now() - interval '1 hour';
  if v_min >= 4 then return 'rate'; end if;
  if v_hr >= 20 then return 'rate'; end if;
  select count(*), coalesce(sum(chars),0) into v_day, v_dchars from wiam_log where created_at > now() - interval '1 day';
  if v_day >= 300 or v_dchars + p_chars > 12000 then return 'cap'; end if;
  select coalesce(sum(chars),0) into v_mchars from wiam_log where created_at > now() - interval '30 days';
  if v_mchars + p_chars > 80000 then return 'cap'; end if;
  insert into wiam_log(ip, chars) values (p_ip, p_chars);
  return 'ok';
end $$;
revoke all on function public.wiam_tts_reserve(text,int) from public, anon, authenticated;
grant execute on function public.wiam_tts_reserve(text,int) to service_role;

-- حذف سجلات أقدم من 40 يومًا (تقليل البيانات)
create or replace function public.wiam_log_purge() returns void language sql security definer set search_path=public as $$
  delete from wiam_log where created_at < now() - interval '40 days' $$;
revoke all on function public.wiam_log_purge() from public, anon, authenticated;
grant execute on function public.wiam_log_purge() to service_role;

-- التراجع: أعد نشر maint/sql/wiam-tts.v7.backup.ts (وصف فقط) أو نسخة v7 من لوحة Supabase، ثم:
-- drop function public.wiam_tts_reserve(text,int); drop function public.wiam_log_purge();
-- (العمود chars والفهارس غير ضارة ويمكن تركها)
