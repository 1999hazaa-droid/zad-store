-- قاعدة محلية للاختبار فقط: تحاكي ما يوفره Supabase وما يعتمد عليه الفصل الجماعي
create schema if not exists extensions; create extension if not exists pgcrypto schema extensions;
create schema if not exists private; create schema if not exists realtime;
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
end $$;
grant usage on schema public, extensions to anon, authenticated;
create table realtime.sent(topic text, payload jsonb);
create function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql as $$ insert into realtime.sent values (topic, payload) $$;
create function private.zc_has_bad(p_text text, p_name boolean) returns boolean language sql stable as $$ select coalesce(p_text,'') ~ '(غبي|stupid)' $$;
