-- لوحة «أبطال زاد». يضيف جداول ودوال جديدة فقط ولا يغيّر أي جدول أو بيانات موجودة. التراجع في آخر الملف.
-- يعتمد على public.is_admin() و public.game_events (سجل اللعب الذي تكتبه دالة game-log بوقت الخادم وحدود معدل).
-- الخصوصية: لا يُخزَّن اسم ولا صورة ولا عمر ولا مدرسة. الطفل = بصمة داخل حساب ولي أمره، والاسم المستعار من قائمة ثابتة.
begin;

create table if not exists public.zad_hero_config (id int primary key check (id = 1), data jsonb not null, updated_at timestamptz not null default now());
insert into public.zad_hero_config(id, data) values (1, '{"on":true,"top":10,"periods":["week","month","all"],"def":"week"}') on conflict (id) do nothing;

create table if not exists public.zad_hero_kids (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kid text not null check (kid ~ '^[0-9a-f]{16}$'),
  w1 int not null check (w1 between 0 and 9),
  w2 int not null check (w2 between 0 and 9),
  num int not null,
  avatar int not null check (avatar between 0 and 9),
  visible boolean not null default true,
  blocked boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, kid), unique (w1, w2, num)
);
create table if not exists public.zad_hero_points (
  id bigint generated always as identity primary key,
  hero bigint not null references public.zad_hero_kids(id) on delete cascade,
  kind text not null check (kind in ('game','master','adv','goal','day')),
  ref text not null,
  pts int not null check (pts between 1 and 100),
  day date not null,
  void boolean not null default false,
  created_at timestamptz not null default now(),
  unique (hero, kind, ref)                      -- الإنجاز نفسه لا يُحتسب مرتين
);
create index if not exists zad_hero_points_hero_day on public.zad_hero_points(hero, day);
-- كل سجل لعب من الخادم يُستهلك لطفل واحد مرة واحدة
create table if not exists public.zad_hero_used (ev_id bigint primary key, hero bigint not null references public.zad_hero_kids(id) on delete cascade, at timestamptz not null default now());
create table if not exists public.zad_hero_refs (kind text not null check (kind in ('game','adv')), ref text not null, primary key (kind, ref));
create table if not exists public.zad_hero_flags (
  id bigint generated always as identity primary key,
  hero bigint not null references public.zad_hero_kids(id) on delete cascade,
  reason text not null, detail text, day date not null, n int not null default 1, resolved boolean not null default false,
  unique (hero, reason, day)
);

do $d$ declare t text; begin
  foreach t in array array['zad_hero_config','zad_hero_kids','zad_hero_points','zad_hero_used','zad_hero_refs','zad_hero_flags'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);   -- لا وصول مباشر؛ عبر الدوال فقط
  end loop;
end $d$;

create or replace function public.hero_today(t timestamptz default now()) returns date language sql stable as $f$ select (t at time zone 'Asia/Muscat')::date $f$;
create or replace function public.hero_week(d date) returns date language sql immutable as $f$ select d - extract(dow from d)::int $f$;   -- يبدأ الأحد

-- الإعدادات العامة (تشغيل/إيقاف وعدد المراكز) يقرؤها الجميع
create or replace function public.hero_config() returns jsonb language sql stable security definer set search_path = public as
$f$ select data from zad_hero_config where id = 1 $f$;

create or replace function public.hero_flag(p_hero bigint, p_reason text, p_detail text) returns void language sql security definer set search_path = public as
$f$ insert into zad_hero_flags(hero, reason, detail, day) values (p_hero, p_reason, left(p_detail, 60), hero_today())
    on conflict (hero, reason, day) do update set n = zad_hero_flags.n + 1, detail = excluded.detail, resolved = false $f$;

-- ولي الأمر: إشراك طفل أو تغيير اسمه المستعار/رمزه
create or replace function public.hero_join(p_kid text, p_w1 int, p_w2 int, p_avatar int)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare u uuid := auth.uid(); h zad_hero_kids; n int; i int := 0;
begin
  if u is null then raise exception 'سجّل الدخول أولًا'; end if;
  if p_kid is null or p_kid !~ '^[0-9a-f]{16}$' or p_w1 is null or p_w2 is null or p_avatar is null
     or p_w1 not between 0 and 9 or p_w2 not between 0 and 9 or p_avatar not between 0 and 9 then raise exception 'بيانات غير صالحة'; end if;
  perform pg_advisory_xact_lock(7735004);
  select * into h from zad_hero_kids where user_id = u and kid = p_kid;
  if h.id is null and (select count(*) from zad_hero_kids where user_id = u) >= 6 then raise exception 'الحد ٦ أطفال لكل حساب'; end if;
  if h.id is not null and h.w1 = p_w1 and h.w2 = p_w2 then n := h.num;
  else
    loop
      n := 10 + floor(random() * 990)::int; i := i + 1;
      exit when not exists (select 1 from zad_hero_kids where w1 = p_w1 and w2 = p_w2 and num = n);
      if i > 200 then raise exception 'اختر اسمًا آخر'; end if;
    end loop;
  end if;
  insert into zad_hero_kids(user_id, kid, w1, w2, num, avatar) values (u, p_kid, p_w1, p_w2, n, p_avatar)
    on conflict (user_id, kid) do update set w1 = excluded.w1, w2 = excluded.w2, num = excluded.num, avatar = excluded.avatar, visible = true;
  return jsonb_build_object('ok', true, 'num', n);
end $f$;

create or replace function public.hero_show(p_kid text, p_on boolean) returns boolean language plpgsql security definer set search_path = public as $f$
begin
  if auth.uid() is null then raise exception 'سجّل الدخول أولًا'; end if;
  update zad_hero_kids set visible = coalesce(p_on, false) where user_id = auth.uid() and kid = p_kid;
  return found;
end $f$;

-- حذف مشاركة طفل (أو كل أطفال الحساب عند p_kid فارغ) ونقاطه
create or replace function public.hero_leave(p_kid text default null) returns int language plpgsql security definer set search_path = public as $f$
declare n int;
begin
  if auth.uid() is null then raise exception 'سجّل الدخول أولًا'; end if;
  delete from zad_hero_kids where user_id = auth.uid() and (p_kid is null or kid = p_kid);
  get diagnostics n = row_count; return n;
end $f$;

create or replace function public.hero_mine() returns jsonb language sql stable security definer set search_path = public as
$f$ select coalesce(jsonb_agg(jsonb_build_object('kid', k.kid, 'w1', k.w1, 'w2', k.w2, 'num', k.num, 'avatar', k.avatar, 'visible', k.visible, 'blocked', k.blocked,
      'pts', (select coalesce(sum(pts), 0) from zad_hero_points p where p.hero = k.id and not p.void)) order by k.id), '[]'::jsonb)
    from zad_hero_kids k where k.user_id = auth.uid() $f$;

-- إضافة نقطة واحدة ضمن الحد؛ القيمة يحددها الخادم فقط
create or replace function public.hero_add(p_hero bigint, p_kind text, p_ref text, p_day date) returns int language plpgsql security definer set search_path = public as $f$
declare v_pts int; v_cap int; v_n int;
begin
  v_pts := case p_kind when 'game' then 10 when 'master' then 5 when 'adv' then 30 when 'goal' then 15 else 5 end;
  v_cap := case p_kind when 'game' then 8 when 'master' then 8 when 'adv' then 2 when 'goal' then 6 else 1 end;
  if exists (select 1 from zad_hero_points where hero = p_hero and kind = p_kind and ref = p_ref) then return 0; end if;
  if p_kind = 'goal' then select count(*) into v_n from zad_hero_points where hero = p_hero and kind = 'goal' and hero_week(day) = hero_week(p_day);
  else select count(*) into v_n from zad_hero_points where hero = p_hero and kind = p_kind and day = p_day; end if;
  if v_n >= v_cap then if p_kind <> 'day' then perform hero_flag(p_hero, 'cap', p_kind); end if; return 0; end if;
  insert into zad_hero_points(hero, kind, ref, pts, day) values (p_hero, p_kind, p_ref, v_pts, p_day) on conflict do nothing;
  return v_pts;
end $f$;
revoke all on function public.hero_add(bigint, text, text, date) from public, anon, authenticated;
revoke all on function public.hero_flag(bigint, text, text) from public, anon, authenticated;

-- جهاز الطفل (بحساب الأسرة) يطلب الاحتساب. الخادم لا يأخذ منه نقاطًا ولا نجومًا: يبحث بنفسه في سجل اللعب.
create or replace function public.hero_claim(p_kid text, p_sid text, p_games text[] default '{}', p_advs text[] default '{}', p_goals text[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $f$
declare h zad_hero_kids; g text; e record; d date; v_add int := 0; v_done text[] := '{}';
begin
  if auth.uid() is null then return jsonb_build_object('ok', false); end if;
  select * into h from zad_hero_kids where user_id = auth.uid() and kid = p_kid;
  if h.id is null or h.blocked or not coalesce((select (data->>'on')::boolean from zad_hero_config where id = 1), false)
     or p_sid is null or p_sid !~ '^[A-Za-z0-9_-]{6,24}$'
     or coalesce(cardinality(p_games), 0) > 30 or coalesce(cardinality(p_advs), 0) > 20 or coalesce(cardinality(p_goals), 0) > 20 then
    return jsonb_build_object('ok', false); end if;
  perform pg_advisory_xact_lock(7735004);

  foreach g in array coalesce(p_games, '{}') loop
    if not exists (select 1 from zad_hero_refs where kind = 'game' and ref = g) then perform hero_flag(h.id, 'unknown_game', g); v_done := v_done || g; continue; end if;
    -- سجل «إنهاء» حقيقي لم يُستهلك، بعد الاشتراك وخلال يومين، وقبله «بدء» بخمس ثوانٍ على الأقل
    select f.id, f.stars, f.created_at into e from game_events f
     where f.sid = p_sid and f.ev = 'finish' and f.game = g and f.created_at >= greatest(h.created_at, now() - interval '48 hours')
       and not exists (select 1 from zad_hero_used u where u.ev_id = f.id)
       and exists (select 1 from game_events s where s.sid = p_sid and s.ev = 'start' and s.game = g
                   and s.created_at between f.created_at - interval '3 hours' and f.created_at - interval '5 seconds')
     order by f.created_at desc limit 1;
    if e.id is null then continue; end if;
    insert into zad_hero_used(ev_id, hero) values (e.id, h.id);
    d := hero_today(e.created_at); v_done := v_done || g;
    v_add := v_add + hero_add(h.id, 'day', d::text, d) + hero_add(h.id, 'game', g, d);
    if coalesce(e.stars, 0) >= 3 then v_add := v_add + hero_add(h.id, 'master', g, d); end if;
  end loop;

  d := hero_today();
  -- المغامرة: معروفة، ومعها ٣ ألعاب مسجلة على الأقل لهذا الطفل خلال يومين
  foreach g in array coalesce(p_advs, '{}') loop
    if exists (select 1 from zad_hero_refs where kind = 'adv' and ref = g)
       and (select count(*) from zad_hero_used where hero = h.id and at > now() - interval '48 hours') >= 3 then
      v_add := v_add + hero_add(h.id, 'adv', g, d); end if;
  end loop;
  -- الهدف الأسبوعي: من أهداف الإعدادات، ومعه لعبة مسجلة هذا الأسبوع
  if exists (select 1 from zad_hero_points where hero = h.id and kind = 'day' and hero_week(day) = hero_week(d)) then
    foreach g in array coalesce(p_goals, '{}') loop
      if g in ('days3','new2','ar2','math2','sci1','real1')
         or exists (select 1 from zad_ach_config c, jsonb_array_elements(case when jsonb_typeof(c.data->'goals') = 'array' then c.data->'goals' else '[]'::jsonb end) x where x->>'id' = g) then
        v_add := v_add + hero_add(h.id, 'goal', hero_week(d)::text || ':' || g, d); end if;
    end loop;
  end if;
  return jsonb_build_object('ok', true, 'added', v_add, 'done', to_jsonb(v_done));
end $f$;

-- اللوحة: ترتيب ورمز واسم مستعار ونقاط فقط. لا معرّفات ولا حسابات. للمسجلين فقط.
create or replace function public.hero_board(p_period text default 'week', p_kid text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $f$
declare c jsonb; v_top int; v_from date; v_rows jsonb; v_me jsonb; h zad_hero_kids;
begin
  if auth.uid() is null then return jsonb_build_object('on', false); end if;
  select data into c from zad_hero_config where id = 1;
  if not coalesce((c->>'on')::boolean, false) then return jsonb_build_object('on', false); end if;
  if p_period is null or not (c->'periods') ? p_period then p_period := c->>'def'; end if;
  v_top := least(20, greatest(3, coalesce((c->>'top')::int, 10)));
  v_from := case p_period when 'week' then hero_week(hero_today()) when 'month' then date_trunc('month', hero_today())::date else date '2000-01-01' end;
  select * into h from zad_hero_kids where user_id = auth.uid() and kid = p_kid;
  with t as (
    select k.id, k.w1, k.w2, k.num, k.avatar, sum(p.pts)::int pts, max(p.id) last
    from zad_hero_kids k join zad_hero_points p on p.hero = k.id and not p.void and p.day >= v_from
    where k.visible and not k.blocked group by k.id
  ), r as (select *, row_number() over (order by pts desc, last asc)::int rank from t)
  select coalesce(jsonb_agg(jsonb_build_object('rank', rank, 'w1', w1, 'w2', w2, 'num', num, 'avatar', avatar, 'pts', pts, 'me', r.id is not distinct from h.id) order by rank) filter (where rank <= v_top), '[]'::jsonb),
         jsonb_agg(jsonb_build_object('rank', rank, 'pts', pts)) filter (where r.id = h.id) -> 0
    into v_rows, v_me from r;
  return jsonb_build_object('on', true, 'period', p_period, 'periods', c->'periods', 'top', v_top, 'rows', v_rows, 'me', v_me);
end $f$;

create or replace function public.hero_admin_report() returns jsonb language plpgsql security definer set search_path = public as $f$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  return jsonb_build_object('cfg', (select data from zad_hero_config where id = 1),
    'kids', coalesce((select jsonb_agg(x) from (select k.id, k.w1, k.w2, k.num, k.visible, k.blocked, coalesce(sum(p.pts) filter (where not p.void), 0) pts,
              (select count(*) from zad_hero_flags f where f.hero = k.id and not f.resolved) flags
              from zad_hero_kids k left join zad_hero_points p on p.hero = k.id group by k.id order by 8 desc, 7 desc limit 200) x), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(y) from (select p.id, p.hero, p.kind, p.ref, p.pts, p.void, p.created_at from zad_hero_points p order by p.id desc limit 200) y), '[]'::jsonb),
    'flags', coalesce((select jsonb_agg(z) from (select id, hero, reason, detail, day, n from zad_hero_flags where not resolved order by day desc, id desc limit 100) z), '[]'::jsonb));
end $f$;

create or replace function public.hero_admin_save(p jsonb) returns boolean language plpgsql security definer set search_path = public as $f$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  if jsonb_typeof(p->'on') <> 'boolean' or (p->>'top') !~ '^[0-9]{1,2}$' or (p->>'top')::int not between 3 and 20
     or jsonb_typeof(p->'periods') <> 'array' or jsonb_array_length(p->'periods') not between 1 and 3
     or exists (select 1 from jsonb_array_elements_text(p->'periods') x where x not in ('week','month','all'))
     or not (p->'periods') ? (p->>'def') then raise exception 'إعدادات غير صالحة'; end if;
  update zad_hero_config set data = jsonb_build_object('on', p->'on', 'top', (p->>'top')::int, 'periods', p->'periods', 'def', p->>'def'), updated_at = now() where id = 1;
  return true;
end $f$;

create or replace function public.hero_admin_act(p_action text, p_id bigint, p_ref text default null) returns boolean language plpgsql security definer set search_path = public as $f$
begin
  if not public.is_admin() then raise exception 'غير مصرّح'; end if;
  case p_action
    when 'block' then update zad_hero_kids set blocked = true where id = p_id;
    when 'unblock' then update zad_hero_kids set blocked = false where id = p_id;
    when 'void' then update zad_hero_points set void = true where id = p_id;
    when 'unvoid' then update zad_hero_points set void = false where id = p_id;
    when 'resolve' then update zad_hero_flags set resolved = true where id = p_id;
    when 'allow_game' then
      if p_ref !~ '^[A-Za-z0-9_:-]{1,24}$' then return false; end if;
      insert into zad_hero_refs(kind, ref) values ('game', p_ref) on conflict do nothing;
      update zad_hero_flags set resolved = true where reason = 'unknown_game' and detail = p_ref;
      return true;
    else return false;
  end case;
  return found;
end $f$;

do $d$ declare f text; begin
  foreach f in array array['hero_config()','hero_join(text,int,int,int)','hero_show(text,boolean)','hero_leave(text)','hero_mine()','hero_claim(text,text,text[],text[],text[])','hero_board(text,text)','hero_admin_report()','hero_admin_save(jsonb)','hero_admin_act(text,bigint,text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $d$;
grant execute on function public.hero_config() to anon;

insert into public.zad_hero_refs(kind, ref) select 'game', unnest(array['add','add2','add3','add4','animal','ayahend','belong','big2','big4','bubbles','build','clock1','clock2','clock3','cmp','color','coloritem','count','daynext','dayorder','div3','div4','duaend','duawhen','even','events','fem','first','focus','frac3','frac4','g2n_bank','g2n_mul','g2n_read','g2n_spell','g2n_time','g3z_edit','g3z_lab','g3z_math','g3z_plan','g3z_world','g4n_city','g4n_data','g4n_detective','g4n_genius','g4n_lab','gregorder','k1_zops','k1_zquest','k1_zread','k1_zsci','k1_zspell','k4_add','k4_body','k4_builder','k4_city','k4_cloth','k4_cnt','k4_detective','k4_diff','k4_dn','k4_draw','k4_first','k4_garden','k4_hunt','k4_job','k4_jobt','k4_kitchen','k4_lpic','k4_lsim','k4_lsnd','k4_miss','k4_nq','k4_num','k4_order','k4_pat','k4_room','k4_season','k4_sense','k4_seq','k4_shadow','k4_spell','k4_trans','k4_treasure','k4_tway','k4_wear','k4_word','k5_bag','k5_char','k5_class','k5_clean','k5_cmp','k5_desc','k5_err','k5_feedn','k5_float','k5_healthy','k5_hidden','k5_last','k5_link','k5_listen','k5_maze','k5_missl','k5_mkpat','k5_next','k5_num20','k5_num50','k5_oddl','k5_plant','k5_recy','k5_rel','k5_rhyme','k5_road','k5_shade','k5_share','k5_shop','k5_shpart','k5_shreal','k5_size','k5_solve','k5_space','k5_spell','k5_story','k5_sub','k5_tenf','k5_trace','k5_water','k5_wordpick','k6_add','k6_amaze','k6_aniclass','k6_balloon','k6_bigger','k6_build','k6_catch','k6_code','k6_collect','k6_cycle','k6_dict','k6_dots','k6_follow','k6_func','k6_g1air','k6_g1alive','k6_g1alpha','k6_g1beh','k6_g1coop','k6_g1form','k6_g1harak','k6_g1madd','k6_g1prev','k6_g1read','k6_g1riddle','k6_g1sent','k6_g1syl','k6_g1wash','k6_g2ant','k6_g2cls','k6_g2cmp','k6_g2dual','k6_g2err','k6_g2evt','k6_g2food','k6_g2logic','k6_g2long','k6_g2mat','k6_g2mental','k6_g2miss','k6_g2mul','k6_g2nord','k6_g2nseq','k6_g2nw','k6_g2okay','k6_g2org','k6_g2pic','k6_g2pl','k6_g2place','k6_g2pred','k6_g2prev','k6_g2punc','k6_g2res','k6_g2rsp','k6_g2rtn','k6_g2ruler','k6_g2saf','k6_g2sent','k6_g2shape','k6_g2solv','k6_g2story','k6_g2syn','k6_g2ta','k6_g2word','k6_g2wtr','k6_g3add','k6_g3big','k6_g3chain','k6_g3dec','k6_g3div','k6_g3dual','k6_g3eat','k6_g3eng','k6_g3est','k6_g3evt','k6_g3exp','k6_g3fcmp','k6_g3fill','k6_g3flw','k6_g3frac','k6_g3gerr','k6_g3grp','k6_g3hab','k6_g3hund','k6_g3hyg','k6_g3inf','k6_g3logic','k6_g3main','k6_g3mat','k6_g3mea','k6_g3miss','k6_g3money','k6_g3msw','k6_g3mul','k6_g3mult','k6_g3nv','k6_g3ord','k6_g3out','k6_g3pat','k6_g3peri','k6_g3read','k6_g3rec','k6_g3rel','k6_g3rel2','k6_g3rsp','k6_g3safe','k6_g3sch','k6_g3sent','k6_g3sit','k6_g3spell','k6_g3steps','k6_g3sub','k6_g3sun','k6_g3syl','k6_g3sys','k6_g3time','k6_g3wc','k6_g3word','k6_g3wt','k6_g4add','k6_g4adp','k6_g4ang','k6_g4ant','k6_g4area','k6_g4bars','k6_g4big','k6_g4bud','k6_g4chart','k6_g4cls','k6_g4cnf','k6_g4conv','k6_g4coo','k6_g4dec','k6_g4dec2','k6_g4decc','k6_g4ded','k6_g4dig','k6_g4div','k6_g4elc','k6_g4end','k6_g4eng','k6_g4equiv','k6_g4err','k6_g4est','k6_g4evt','k6_g4exs','k6_g4fac','k6_g4fc','k6_g4feel','k6_g4fof','k6_g4food','k6_g4ge','k6_g4kinds','k6_g4lgt','k6_g4life','k6_g4logic','k6_g4main','k6_g4mat','k6_g4miss','k6_g4mul','k6_g4multi','k6_g4numw','k6_g4ops','k6_g4ord','k6_g4pat','k6_g4place','k6_g4plan','k6_g4pop','k6_g4prd','k6_g4pun','k6_g4read','k6_g4rel','k6_g4rel2','k6_g4res','k6_g4resp','k6_g4resp2','k6_g4rid','k6_g4saf','k6_g4sent','k6_g4sgp','k6_g4shape','k6_g4sit','k6_g4skm','k6_g4snd','k6_g4spc','k6_g4spell','k6_g4sub','k6_g4tec','k6_g4ten','k6_g4time','k6_g4tmg','k6_g4voc','k6_g4web','k6_g4who','k6_g4word','k6_g4wth','k6_group','k6_jig','k6_jump','k6_lanes','k6_mem','k6_numseq','k6_odd','k6_piece','k6_plantneed','k6_readq','k6_sent','k6_shadow','k6_simon','k6_sit','k6_sndmem','k6_sndsrc','k6_sort','k6_tap','k6_watch','k6_weather','k6_where','k6_x_det','k6_x_dir','k6_x_key','k6_x_sent','k6_x_sol','k_baby','k_bal','k_basket','k_birds','k_bubble','k_build','k_care','k_cfish','k_clean','k_cmatch','k_col','k_count','k_cup','k_farm','k_feed','k_feel','k_fish','k_fly','k_food','k_fruit','k_fv','k_give','k_gone','k_grp','k_home','k_inout','k_live','k_long','k_meet','k_mem','k_more','k_nat','k_odd','k_open','k_paint','k_peek','k_pmatch','k_puz','k_shape','k_shpq','k_size','k_snd','k_sort','k_updown','k_use','k_where','k_wild','k_yum','len','letters','match','memory','missing','missnum','monthnext','monthorder','mul3','mul4','numpat','opp','order','paint','pattern','place2','place3','place4','plural','round3','round4','sentence','seq','shadow','shape','skip','sort','sound','sub','sub2','sub3','sub4','surahorder','whack','whichsurah','z1_bubbles','z1_fruit','z1_peek','z1_shapes','z1_sounds','z3_garden','z3_numbers','z3_pattern','z3_tracks','z3_train']) on conflict do nothing;
insert into public.zad_hero_refs(kind, ref) select 'adv', unnest(array['let','num','ani','col','wrd','tim','rel']) on conflict do nothing;
commit;

-- التراجع (يحذف بيانات اللوحة الجديدة فقط):
--   drop table if exists public.zad_hero_flags, public.zad_hero_refs, public.zad_hero_used, public.zad_hero_points, public.zad_hero_kids, public.zad_hero_config cascade;
--   drop function if exists public.hero_admin_act(text,bigint,text), public.hero_admin_save(jsonb), public.hero_admin_report(), public.hero_board(text,text),
--     public.hero_claim(text,text,text[],text[],text[]), public.hero_add(bigint,text,text,date), public.hero_mine(), public.hero_leave(text),
--     public.hero_show(text,boolean), public.hero_join(text,int,int,int), public.hero_flag(bigint,text,text), public.hero_config(), public.hero_week(date), public.hero_today(timestamptz);
