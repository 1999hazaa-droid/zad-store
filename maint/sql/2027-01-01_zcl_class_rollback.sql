-- التراجع عن الفصل الجماعي: يحذف كائنات zcl_* فقط
begin;
drop function if exists public.zcl_create(), public.zcl_join(text,text), public.zcl_state(text,bigint), public.zcl_ops(text,jsonb,int,int),
  public.zcl_hand(text,boolean), public.zcl_answer(text,int,int), public.zcl_host(text,text,uuid,jsonb);
drop table if exists private.zcl_answers, private.zcl_items, private.zcl_players, private.zcl_rooms, private.zcl_events;
drop function if exists private.zcl_hash(text), private.zcl_token(), private.zcl_ping(text);
commit;
