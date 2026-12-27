-- «صور الجهاز» المرحلة ٢ (إضافة فقط). مخزن خاص، لا يُقرأ ولا يُكتب إلا من دالة الخادم zc-img
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('zc-uploads', 'zc-uploads', false, 307200, array['image/jpeg']);
create table public.zc_images (
  id text primary key check (id ~ '^[0-9a-f]{32}$'),
  key_hash bytea not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  bytes int not null,
  ip bytea,
  reports int not null default 0,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index zc_images_key on public.zc_images(key_hash);
alter table public.zc_images enable row level security;
revoke all on public.zc_images from anon, authenticated;

create function private.zc_img_ok(p text) returns boolean language sql stable security definer set search_path to '' as $f$
  select coalesce(p ~ '^my_[0-9a-f]{32}$', false) and exists(select 1 from public.zc_images where id = substr(p,4) and status = 'approved')
$f$;
create function private.zc_img_own(p text, h bytea) returns boolean language sql stable security definer set search_path to '' as $f$
  select coalesce(p ~ '^my_[0-9a-f]{32}$', false) and exists(select 1 from public.zc_images where id = substr(p,4) and key_hash = h)
$f$;
revoke all on function private.zc_img_ok(text), private.zc_img_own(text,bytea) from public, anon, authenticated;

-- ما يُحذف: صور هذا المفتاح غير المستعملة في أي مسابقة منذ يوم
create function public.zc_img_orphans(p_key text) returns setof text language sql security definer set search_path to '' as $f$
  select i.id from public.zc_images i where i.key_hash = private.zc_set_key(p_key) and i.created_at < now() - interval '1 day'
    and not exists (select 1 from public.zc_sets s where s.key_hash = i.key_hash and (s.cover = 'my_' || i.id or position('my_' || i.id in s.questions::text) > 0))
$f$;
revoke all on function public.zc_img_orphans(text) from public, anon, authenticated;
grant execute on function public.zc_img_orphans(text) to service_role;

do $do$
declare d text;
  procedure_missing text := 'patch point not found';
begin
  d := pg_get_functiondef('public.zc_open_create(text,jsonb,text,integer,integer)'::regprocedure);
  if position('not (adm and img ~ ''^up_[0-9a-f]{32}$'')' in d) = 0 or position('not (adm and i ~ ''^up_[0-9a-f]{32}$'')' in d) = 0 then raise exception '%', procedure_missing; end if;
  d := replace(d, 'not (adm and img ~ ''^up_[0-9a-f]{32}$'')', 'not (adm and img ~ ''^up_[0-9a-f]{32}$'') and not private.zc_img_ok(img)');
  d := replace(d, 'not (adm and i ~ ''^up_[0-9a-f]{32}$'')', 'not (adm and i ~ ''^up_[0-9a-f]{32}$'') and not private.zc_img_ok(i)');
  execute d;

  d := pg_get_functiondef('public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz)'::regprocedure);
  if position('not (adm and img ~ ''^up_[0-9a-f]{32}$'')' in d) = 0 or position('not (adm and i ~ ''^up_[0-9a-f]{32}$'')' in d) = 0
     or position('if p_cover is not null and p_cover !~ ok_img then' in d) = 0 then raise exception '%', procedure_missing; end if;
  d := replace(d, 'not (adm and img ~ ''^up_[0-9a-f]{32}$'')', 'not (adm and img ~ ''^up_[0-9a-f]{32}$'') and not private.zc_img_own(img, h)');
  d := replace(d, 'not (adm and i ~ ''^up_[0-9a-f]{32}$'')', 'not (adm and i ~ ''^up_[0-9a-f]{32}$'') and not private.zc_img_own(i, h)');
  d := replace(d, 'if p_cover is not null and p_cover !~ ok_img then', 'if p_cover is not null and p_cover !~ ok_img and not private.zc_img_own(p_cover, h) then');
  execute d;
end $do$;

-- التشغيل: الصور غير المعتمدة لا تدخل الغرفة
create or replace function public.zc_set_run(p_key text, p_id uuid, p_seconds integer default 20) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s public.zc_sets; q jsonb; c jsonb; ch jsonb; list jsonb := '[]'; ans int; k int; o jsonb; img text; hidden int := 0;
begin
  select * into s from public.zc_sets where id = p_id and key_hash = private.zc_set_key(p_key);
  if not found then return jsonb_build_object('error','gone'); end if;
  if not s.ready then return jsonb_build_object('error','draft'); end if;
  for q in select value from jsonb_array_elements(s.questions) loop
    ch := '[]'; ans := 0; k := 0;
    for c in select value from jsonb_array_elements(q->'c') loop
      if trim(coalesce(c->>'t','')) <> '' or coalesce(c->>'i','') <> '' then
        if coalesce(c->>'i','') like 'my\_%' and not private.zc_img_ok(c->>'i') then
          hidden := hidden + 1; c := c - 'i';
          if trim(coalesce(c->>'t','')) = '' then return jsonb_build_object('error','pending_images'); end if;
        end if;
        if k = (q->>'answer')::int then ans := jsonb_array_length(ch); end if;
        ch := ch || jsonb_build_array(c);
      end if;
      k := k + 1;
    end loop;
    img := q->>'img';
    if coalesce(img,'') like 'my\_%' and not private.zc_img_ok(img) then img := ''; hidden := hidden + 1; end if;
    list := list || jsonb_build_array(jsonb_build_object('q', q->>'q', 'img', img, 'choices', ch, 'answer', ans, 'why', q->>'why', 'sec', q->>'sec'));
  end loop;
  o := public.zc_open_create(s.title, list, null, jsonb_array_length(list), p_seconds);
  if o ? 'room' then update public.zc_rooms set set_id = s.id where id = (o->>'room')::uuid; o := o || jsonb_build_object('hidden', hidden); end if;
  return o;
end $f$;
