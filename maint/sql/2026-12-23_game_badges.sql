-- أوسمة الألعاب (الإصدار الثاني). يضيف جدولين ودالتين فقط، ولا يمسّ أي جدول أو بيانات موجودة.
-- يعتمد على public.is_admin() و public.game_events الموجودين. التراجع في آخر الملف.
begin;

create table if not exists public.game_badges (
  key text primary key check (key ~ '^[a-z0-9_]{2,40}$'),
  title text not null check (char_length(title) between 2 and 40),
  descr text not null check (char_length(descr) between 5 and 160),
  grp text not null check (grp in ('learn','excel','explore','streak','quest')),
  level text not null check (level in ('easy','medium','rare')),
  art text not null check (art ~ '^[A-Za-z0-9_-]{1,40}$'),
  rule jsonb not null check (jsonb_typeof(rule) = 'object' and rule ? 't' and pg_column_size(rule) < 4000),
  legacy text[] not null default '{}',
  status text not null default 'active' check (status in ('active','stopped')),
  sort int not null default 100,
  updated_at timestamptz not null default now()
);
alter table public.game_badges enable row level security;
revoke all on public.game_badges from anon, authenticated;
grant select on public.game_badges to anon, authenticated;
grant insert, update on public.game_badges to authenticated;   -- بلا حذف: الوسام يُوقَف فقط
drop policy if exists game_badges_read on public.game_badges;
create policy game_badges_read on public.game_badges for select using (true);
drop policy if exists game_badges_admin_insert on public.game_badges;
create policy game_badges_admin_insert on public.game_badges for insert to authenticated with check (public.is_admin());
drop policy if exists game_badges_admin_update on public.game_badges;
create policy game_badges_admin_update on public.game_badges for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- سجل المنح: صف واحد لكل (طفل، وسام) فلا يُمنح الوسام مرتين. لا أسماء ولا بيانات شخصية: معرّف جهاز عشوائي وبصمة.
create table if not exists public.game_badge_grants (
  id bigint generated always as identity primary key,
  owner text not null,
  kid text not null,
  badge_key text not null references public.game_badges(key),
  verified boolean not null default false,
  granted_at timestamptz not null default now(),
  unique (owner, kid, badge_key)
);
create index if not exists game_badge_grants_at_idx on public.game_badge_grants(granted_at desc);
alter table public.game_badge_grants enable row level security;
revoke all on public.game_badge_grants from anon, authenticated;   -- لا وصول مباشر؛ عبر الدالتين فقط

-- طلب تسجيل وسام من جهاز الطفل. الخادم لا يصدّق الطلب وحده: «موثّق» فقط إن وجد في سجل اللعب الخادمي
-- (game_events، تكتبه دالة game-log بوقت الخادم وحدود معدل) ما يكفي من إنهاء الألعاب لهذا الجهاز.
create or replace function public.badge_claim(p_sid text, p_kid text, p_keys text[])
returns int language plpgsql security definer set search_path = public as $f$
declare b record; v_owner text; v_games int; v_days int; v_stars int; v_need int; v_ok boolean; v_n int := 0;
begin
  if p_sid is null or p_sid !~ '^[A-Za-z0-9_-]{6,24}$' then return 0; end if;
  if p_kid is null or p_kid !~ '^[0-9a-f]{16}$' then return 0; end if;
  if p_keys is null or cardinality(p_keys) > 60 then return 0; end if;
  perform pg_advisory_xact_lock(7735003);
  -- حدود: ١٠ أطفال لكل جهاز، و ٥٠٠٠ سجل جديد يوميًا للموقع كله
  if (select count(*) from game_badge_grants where granted_at > now() - interval '1 day') >= 5000 then return 0; end if;
  v_owner := coalesce(auth.uid()::text, 'sid:' || p_sid);
  if not exists (select 1 from game_badge_grants where owner = v_owner and kid = p_kid)
     and (select count(distinct kid) from game_badge_grants where owner = v_owner) >= 10 then return 0; end if;
  select count(distinct game), count(distinct (created_at at time zone 'Asia/Muscat')::date)
    into v_games, v_days from game_events where sid = p_sid and ev = 'finish';
  select coalesce(sum(s), 0) into v_stars from (select max(stars) s from game_events where sid = p_sid and ev = 'finish' group by game) x;
  for b in select key, rule from game_badges where key = any(p_keys) and status = 'active' loop
    v_need := case when (b.rule->>'n') ~ '^[0-9]{1,3}$' then (b.rule->>'n')::int else 1 end;
    v_ok := case b.rule->>'t'
      when 'games' then v_games >= v_need
      when 'days' then v_days >= v_need
      when 'streak' then v_days >= v_need
      when 'stars' then v_stars >= v_need
      else v_games >= 1 end;
    insert into game_badge_grants(owner, kid, badge_key, verified) values (v_owner, p_kid, b.key, v_ok)
      on conflict (owner, kid, badge_key) do update set verified = true where excluded.verified and not game_badge_grants.verified;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $f$;
revoke all on function public.badge_claim(text, text, text[]) from public;
grant execute on function public.badge_claim(text, text, text[]) to anon, authenticated;

-- تقرير الإدارة: عدد الأطفال لكل وسام وآخر ١٠٠ منحة
create or replace function public.badge_report()
returns jsonb language plpgsql security definer set search_path = public as $f$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  return jsonb_build_object(
    'counts', coalesce((select jsonb_agg(x) from (select badge_key as key, count(*) filter (where verified) as verified, count(*) as total from game_badge_grants group by badge_key) x), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(y) from (select badge_key as key, left(kid, 6) as kid, verified, granted_at from game_badge_grants order by granted_at desc limit 100) y), '[]'::jsonb));
end $f$;
revoke all on function public.badge_report() from public, anon;
grant execute on function public.badge_report() to authenticated;

insert into public.game_badges(key, title, descr, grp, level, art, rule, legacy, status, sort) values
  ('first', 'البداية', 'أكمل لعبتك الأولى', 'learn', 'easy', '1f331', '{"t":"games","n":1}'::jsonb, array['first']::text[], 'active', 10),
  ('letters', 'صديق الحروف', 'أكمل 3 ألعاب حروف وكلمات', 'learn', 'easy', 'u_letters', '{"t":"games","n":3,"path":"let"}'::jsonb, array['sbl','k5abc','k5wrd']::text[], 'active', 20),
  ('numbers', 'صديق الأرقام', 'أكمل 3 ألعاب أرقام وحساب', 'learn', 'easy', 'i_numbers', '{"t":"games","n":3,"path":"num"}'::jsonb, array['sbn','k5num','k5calc','k6math']::text[], 'active', 30),
  ('memory', 'ذاكرة قوية', 'أكمل 3 ألعاب ذاكرة', 'learn', 'medium', '1f9e0', '{"t":"games","n":3,"re":"(^|_)(mem\\d?|gone|cup|where\\d?|pmatch|simon|sndmem)$","cats":["a5:memory","a6:memory"]}'::jsonb, array['sbm','k6mem']::text[], 'active', 40),
  ('think', 'حلّال الألغاز', 'أكمل 4 ألعاب تفكير وألغاز وتركيز', 'learn', 'medium', '1f9e9', '{"t":"games","n":4,"re":"(^|_)(peek|hidden|diff|simon|watch)$","cats":["a5:think","a6:puzzles"]}'::jsonb, array['sbf','k5thk','k6puz']::text[], 'active', 50),
  ('science', 'العالِم الصغير', 'أكمل 3 ألعاب علوم', 'learn', 'medium', '1f52c', '{"t":"games","n":3,"cats":["a5:science","a6:science"]}'::jsonb, array['k5sci','k6sci']::text[], 'active', 60),
  ('shapes', 'مكتشف الأشكال', 'أكمل لعبتي أشكال', 'learn', 'easy', '1f4cf', '{"t":"games","n":2,"re":"shp|shape|shreal|^k6_(build|sort|tap)$"}'::jsonb, array['sbs']::text[], 'active', 70),
  ('life', 'صديق الأخلاق', 'أكمل 3 ألعاب سلوك ونظافة وحياة يومية', 'learn', 'medium', '1f468-1f469-1f467', '{"t":"games","n":3,"ids":["k6_g1beh","k6_g1coop","k6_g1wash"],"cats":["a5:life"]}'::jsonb, array['k5life','g1life']::text[], 'active', 80),
  ('nature', 'صديق البيئة والحيوان', 'أكمل 4 ألعاب عن البيئة والحيوانات', 'learn', 'medium', '1f333', '{"t":"games","n":4,"cats":["a5:env","a5:animals","a6:animals"]}'::jsonb, array['k5env','k6ani']::text[], 'active', 90),
  ('art', 'فنان زاد', 'أكمل 3 ألعاب تلوين وإبداع', 'learn', 'medium', '1f3a8', '{"t":"games","n":3,"cats":["a5:art","a6:art"]}'::jsonb, array['k5art']::text[], 'active', 100),
  ('tri', 'ثلاث نجوم', 'احصل على 3 نجوم في لعبة', 'excel', 'easy', 'i_star', '{"t":"tri"}'::jsonb, array['tri']::text[], 'active', 110),
  ('improve', 'أتحسّن', 'أعد لعبة وحقّق نجوماً أكثر من قبل', 'excel', 'easy', '1f4aa', '{"t":"improve"}'::jsonb, array[]::text[], 'active', 120),
  ('persist', 'لا أستسلم', 'تدرّب على اللعبة نفسها 3 مرات', 'excel', 'easy', '1f43e', '{"t":"replay","n":3}'::jsonb, array[]::text[], 'active', 130),
  ('stars', 'جامع النجوم', 'اجمع 30 نجمة', 'excel', 'medium', '1f308', '{"t":"stars","n":30}'::jsonb, array['s30','s100']::text[], 'active', 140),
  ('levels', 'مستوى كامل', 'أكمل تعلّم وتدريب وتحدّي في لعبة واحدة', 'excel', 'medium', 'i_blocks', '{"t":"levels"}'::jsonb, array['lvl']::text[], 'active', 150),
  ('chal3', 'بطل التحدّي', 'احصل على 3 نجوم في مستوى «تحدّي»', 'excel', 'rare', '1f3c6', '{"t":"levelstars","l":3,"s":3}'::jsonb, array['k5ch']::text[], 'active', 160),
  ('mastery', 'بطل الإتقان', 'اجتز مستوى «إتقان» بنجمتين', 'excel', 'rare', '1f451', '{"t":"levelstars","l":4,"s":2}'::jsonb, array['g1mast']::text[], 'active', 170),
  ('section', 'متقن القسم', 'احصل على 3 نجوم في كل ألعاب قسم', 'excel', 'rare', 'i_books', '{"t":"section"}'::jsonb, array['cat']::text[], 'active', 180),
  ('active', 'لاعب نشيط', 'أكمل 5 ألعاب مختلفة', 'explore', 'easy', '1f3ae', '{"t":"games","n":5}'::jsonb, array['p5','p10','goal','t5','t15']::text[], 'active', 190),
  ('explorer', 'المستكشف الصغير', 'جرّب 4 أنواع مختلفة من الألعاب', 'explore', 'medium', '1f50d', '{"t":"types","n":4}'::jsonb, array['sbx']::text[], 'active', 200),
  ('zone', 'مستكشف العالم', 'أكمل كل ألعاب منطقة في العالم', 'explore', 'rare', '1f5fa', '{"t":"zone"}'::jsonb, array['zone']::text[], 'active', 210),
  ('real', 'مستكشف الواقع', 'أنجز نشاطاً خارج الشاشة', 'explore', 'easy', '1f9ed', '{"t":"real","n":1}'::jsonb, array['real']::text[], 'active', 220),
  ('move', 'بطل الحركة', 'أكمل 3 ألعاب حركة', 'explore', 'medium', '1f3c3', '{"t":"games","n":3,"cats":["a6:move"]}'::jsonb, array['k6move']::text[], 'stopped', 230),
  ('streak3', 'ثلاثة أيام', 'العب 3 أيام متتالية', 'streak', 'medium', '1f525', '{"t":"streak","n":3}'::jsonb, array['st3']::text[], 'active', 240),
  ('days5', 'متعلّم مواظب', 'تعلّم في 5 أيام مختلفة', 'streak', 'easy', '1f4c5', '{"t":"days","n":5}'::jsonb, array['sba']::text[], 'active', 250),
  ('week', 'نجم الأسبوع', 'أنجز تحدّي الأسبوع', 'streak', 'medium', '1f5d3', '{"t":"week","n":1}'::jsonb, array['wk']::text[], 'active', 260),
  ('daily', 'التحدي اليومي', 'أنجز التحدي اليومي', 'quest', 'easy', '1f3af', '{"t":"daily","n":1}'::jsonb, array['day']::text[], 'active', 270),
  ('weekly', 'متحدٍّ صغير', 'أكمل كل تحدّيات أسبوع (للصفوف)', 'quest', 'medium', '1f3c5', '{"t":"weekly"}'::jsonb, array['sbc']::text[], 'active', 280),
  ('adventure', 'مغامر زاد', 'أنهِ مغامرة تعليمية', 'quest', 'medium', 'i_castle', '{"t":"adventure","n":1}'::jsonb, array['adv']::text[], 'active', 290),
  ('path', 'أكملت مساراً', 'أكمل كل ألعاب مسار تعليمي', 'quest', 'rare', '1f511', '{"t":"path"}'::jsonb, array['sbp']::text[], 'active', 300),
  ('newsets', 'فاتح المغامرات', 'أكمل مجموعة المغامرات الخمس لمرحلتك', 'quest', 'rare', '1f680', '{"t":"old","n":1,"keys":["k6new","g1new","g2new","g4new"]}'::jsonb, array['k6new','g1new','g2new','g4new']::text[], 'active', 310),
  ('genius', 'تاج العباقرة', 'أنجز 3 من تحدّيات الصف الرابع الكبرى', 'quest', 'rare', '1f4a1', '{"t":"old","n":3,"keys":["g4ngenius","g4ndetective","g4nlab","g4ncity","g4ndata"]}'::jsonb, array['g4ngenius','g4ndetective','g4nlab','g4ncity','g4ndata']::text[], 'active', 320),
  ('halfway', 'نصف الطريق', 'أكمل نصف ألعاب مرحلتك', 'quest', 'medium', 'i_target', '{"t":"stage","f":0.5}'::jsonb, array['half']::text[], 'active', 330),
  ('champion', 'بطل المرحلة', 'أكمل كل ألعاب مرحلتك', 'quest', 'rare', '1f981', '{"t":"stage","f":1}'::jsonb, array['all']::text[], 'active', 340)
on conflict (key) do nothing;

commit;

-- التراجع (يحذف سجل المنح الجديد فقط؛ أوسمة الأطفال محفوظة في أجهزتهم وحساب الأسرة):
--   drop function public.badge_report(); drop function public.badge_claim(text,text,text[]);
--   drop table public.game_badge_grants; drop table public.game_badges;
