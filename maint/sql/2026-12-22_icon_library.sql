-- مكتبة رسومات زاد المعتمدة وربطها بالرموز والأقسام (2026-12-22). القراءة عامة؛ الكتابة للمالك فقط عبر دوال تتحقق من is_admin().
create table if not exists public.icon_lib(
  key text primary key check (key ~ '^[a-z0-9]{1,20}$'),
  path text not null check (path ~ '^images/(ill|zad|owl)/[A-Za-z0-9_-]+\.(svg|webp)$'),
  name text not null check (char_length(name) between 1 and 40),
  grp text not null default 'ui' check (grp in ('ui','fn','owl')),
  approved boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.icon_map(
  slot text primary key check (char_length(slot) between 1 and 24),
  key text not null references public.icon_lib(key),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.icon_lib enable row level security;
alter table public.icon_map enable row level security;
drop policy if exists icon_lib_read on public.icon_lib;
create policy icon_lib_read on public.icon_lib for select to anon, authenticated using (true);
drop policy if exists icon_map_read on public.icon_map;
create policy icon_map_read on public.icon_map for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.icon_lib, public.icon_map from anon, authenticated;

create or replace function public.icon_overrides() returns jsonb
language sql stable security definer set search_path = public as $$
  with x as (select
    coalesce((select jsonb_object_agg(m.slot, m.key) from icon_map m join icon_lib l on l.key = m.key where l.approved), '{}'::jsonb) as m,
    coalesce((select jsonb_agg(key order by key) from icon_lib where not approved), '[]'::jsonb) as off)
  select jsonb_build_object('m', m, 'off', off, 'v', left(md5(m::text || off::text), 8)) from x;
$$;

create or replace function public.icon_map_set(p_slot text, p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  if p_slot is null or char_length(p_slot) not between 1 and 24 then raise exception 'رمز أو قسم غير صالح'; end if;
  if not (p_slot ~ '^sec:tile_(color|acts|kids|grade|teacher|packs)$' or (char_length(p_slot) <= 8 and p_slot !~ '[\u0001-\u007f]')) then
    raise exception 'رمز أو قسم غير معروف';
  end if;
  if not exists (select 1 from icon_lib where key = p_key and approved) then raise exception 'هذه الرسمة غير معتمدة في المكتبة'; end if;
  insert into icon_map(slot, key, updated_at, updated_by) values (p_slot, p_key, now(), auth.uid())
    on conflict (slot) do update set key = excluded.key, updated_at = now(), updated_by = auth.uid();
  return public.icon_overrides();
end $$;

create or replace function public.icon_map_reset(p_slot text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  delete from icon_map where slot = p_slot;
  return public.icon_overrides();
end $$;

create or replace function public.icon_lib_approve(p_key text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  if p_key in ('owl') and not coalesce(p_on, true) then raise exception 'بومة زاد الرسمية لا تُلغى'; end if;
  update icon_lib set approved = coalesce(p_on, true), updated_at = now() where key = p_key;
  if not found then raise exception 'رسمة غير موجودة'; end if;
  return public.icon_overrides();
end $$;

revoke all on function public.icon_overrides(), public.icon_map_set(text,text), public.icon_map_reset(text), public.icon_lib_approve(text,boolean) from public;
grant execute on function public.icon_overrides() to anon, authenticated;
grant execute on function public.icon_map_set(text,text), public.icon_map_reset(text), public.icon_lib_approve(text,boolean) to authenticated;
insert into public.icon_lib(key,path,name,grp,sort) values
('home','images/ill/home.svg','الرئيسية','ui',0),
('blocks','images/ill/blocks.svg','الألعاب','ui',10),
('books','images/ill/books.svg','الكتب','ui',20),
('book','images/ill/book.svg','كتاب','ui',30),
('notebook','images/ill/notebook.svg','دفتر','ui',40),
('target','images/ill/target.svg','الهدف','ui',50),
('star','images/ill/star.svg','نجمة','ui',60),
('star0','images/ill/star0.svg','نجمة فارغة','ui',70),
('bag','images/ill/bag.svg','حقيبة','ui',80),
('balloon','images/ill/balloon.svg','بالون','ui',90),
('bell','images/ill/bell.svg','جرس','ui',100),
('board','images/ill/board.svg','سبورة','ui',110),
('bottle','images/ill/bottle.svg','رضّاعة','ui',120),
('brain','images/ill/brain.svg','تفكير','ui',130),
('brush','images/ill/brush.svg','فرشاة','ui',140),
('bulb','images/ill/bulb.svg','فكرة','ui',150),
('cap','images/ill/cap.svg','قبعة التخرج','ui',160),
('cart','images/ill/cart.svg','السلة','ui',170),
('castle','images/ill/castle.svg','قلعة','ui',180),
('chair','images/ill/chair.svg','كرسي','ui',190),
('chart','images/ill/chart.svg','تقدّم','ui',200),
('clock','images/ill/clock.svg','وقت','ui',210),
('cloud','images/ill/cloud.svg','سحابة','ui',220),
('desk','images/ill/desk.svg','طاولة','ui',230),
('eraser','images/ill/eraser.svg','ممحاة','ui',240),
('globe','images/ill/globe.svg','العالم','ui',250),
('heart','images/ill/heart.svg','قلب','ui',260),
('island','images/ill/island.svg','جزيرة','ui',270),
('lamp','images/ill/lamp.svg','مصباح','ui',280),
('laptop','images/ill/laptop.svg','حاسوب','ui',290),
('lock','images/ill/lock.svg','مقفل','ui',300),
('map','images/ill/map.svg','خريطة','ui',310),
('microscope','images/ill/microscope.svg','علوم','ui',320),
('music','images/ill/music.svg','أناشيد','ui',330),
('n1','images/ill/n1.svg','١','ui',340),
('n2','images/ill/n2.svg','٢','ui',350),
('n3','images/ill/n3.svg','٣','ui',360),
('n4','images/ill/n4.svg','٤','ui',370),
('numbers','images/ill/numbers.svg','أرقام','ui',380),
('ok','images/ill/ok.svg','تم','ui',390),
('palette','images/ill/palette.svg','ألوان','ui',400),
('pen','images/ill/pen.svg','قلم','ui',410),
('pencil','images/ill/pencil.svg','قلم رصاص','ui',420),
('pencils','images/ill/pencils.svg','أقلام تلوين','ui',430),
('puzzle','images/ill/puzzle.svg','أحجية','ui',440),
('rocket','images/ill/rocket.svg','انطلاق','ui',450),
('ruler','images/ill/ruler.svg','مسطرة','ui',460),
('scissors','images/ill/scissors.svg','مقص','ui',470),
('search','images/ill/search.svg','بحث','ui',480),
('smile','images/ill/smile.svg','ابتسامة','ui',490),
('sound','images/ill/sound.svg','صوت','ui',500),
('sparkle','images/ill/sparkle.svg','تألّق','ui',510),
('sprout','images/ill/sprout.svg','نموّ','ui',520),
('tablet','images/ill/tablet.svg','جهاز لوحي','ui',530),
('teddy','images/ill/teddy.svg','دمية','ui',540),
('tools','images/ill/tools.svg','أدوات','ui',550),
('tree','images/ill/tree.svg','شجرة','ui',560),
('trophy','images/ill/trophy.svg','إنجاز','ui',570),
('owl','images/owl/owl-face.webp','بومة زاد','owl',580),
('plus','images/zad/plus.svg','إضافة','fn',590),
('minus','images/zad/minus.svg','طرح','fn',600),
('question','images/zad/question.svg','سؤال','fn',610),
('exclaim','images/zad/exclaim.svg','تنبيه','fn',620),
('info','images/zad/info.svg','معلومة','fn',630),
('link','images/zad/link.svg','رابط','fn',640),
('printer','images/zad/printer.svg','طباعة','fn',650),
('save','images/zad/save.svg','حفظ','fn',660),
('trash','images/zad/trash.svg','حذف','fn',670),
('refresh','images/zad/refresh.svg','تحديث','fn',680),
('repeat','images/zad/repeat.svg','إعادة','fn',690),
('down','images/zad/down.svg','تنزيل','fn',700),
('up','images/zad/up.svg','رفع','fn',710),
('person','images/zad/person.svg','الحساب','fn',720),
('letters','images/zad/letters.svg','حروف','fn',730),
('abc','images/zad/abc.svg','حروف','fn',740),
('abcen','images/zad/u_abc.webp','الحروف الإنجليزية','fn',750),
('check','images/zad/check.svg','صحيح','fn',760),
('cross','images/zad/cross.svg','خطأ','fn',770),
('inbox','images/zad/inbox.svg','الوارد','fn',780),
('glowstar','images/zad/glowstar.svg','مميّز','fn',790),
('times','images/zad/times.svg','ضرب','fn',800),
('divide','images/zad/divide.svg','قسمة','fn',810),
('n10','images/zad/n10.svg','١٠','fn',820)
on conflict (key) do nothing;

-- تشديد: الكتابة لا تُستدعى من الزوار (anon) أصلًا.
revoke execute on function public.icon_map_set(text,text), public.icon_map_reset(text), public.icon_lib_approve(text,boolean) from anon;
