-- اختبار «رتّب» و«وصّل» على نسخة محلية من بنية القاعدة (ليس على قاعدة المنصة). يشغَّل بدور postgres.
\set ON_ERROR_STOP 1
do $t$
declare kk text := 'ABCDEFGHJKMNPQRS'; sid uuid := gen_random_uuid(); r jsonb; j jsonb; p1 text; p2 text; p3 text; tok text; rid uuid; qs jsonb; a0 int; a1 int; a2 int; b jsonb; x jsonb;
begin
  qs := '[{"q":"رتّب الأعداد","kind":"order","c":[{"t":"١"},{"t":"٢"},{"t":"٣"},{"t":""}],"answer":0},
          {"q":"وصّل","kind":"match","c":[{"t":"قطة","i":"1f431"},{"t":"كلب"},{"t":"بقرة"}],"r":[{"t":"مواء"},{"t":"نباح"},{"t":"خوار"}],"answer":0,"x2":true},
          {"q":"سؤال عادي","c":[{"t":"أ"},{"t":"ب"}],"answer":1}]';
  set local role anon;
  assert (public.zc_features()->>'types')::boolean, 'features';
  r := public.zc_set_save(kk, sid, 'اختبار النوعين', null, 'g1', qs, null); assert r->>'ready' = 'true', 'save '||r;
  j := public.zc_set_get(kk, sid); assert j->'questions'->0->>'kind' = 'order' and j->'questions'->1->'r'->2->>'t' = 'خوار', 'get '||j;
  -- مسودة: زوج ناقص، أو عنصر مكرر
  x := public.zc_set_save(kk, gen_random_uuid(), 'م', null, 'g1', '[{"q":"وصّل","kind":"match","c":[{"t":"أ"},{"t":"ب"},{"t":""}],"r":[{"t":"١"},{"t":"٢"},{"t":""}]}]', null); assert x->>'ready' = 'false', 'draft '||x;
  x := public.zc_set_save(kk, gen_random_uuid(), 'م', null, 'g1', '[{"q":"رتّب","kind":"order","c":[{"t":"أ"},{"t":"أ"},{"t":"ب"}]}]', null); assert x->>'ready' = 'false', 'dup '||x;
  x := public.zc_set_save(kk, gen_random_uuid(), 'م', null, 'g1', '[{"q":"رتّب","kind":"order","c":[{"t":"أ","i":"javascript:x"},{"t":"ج"},{"t":"ب"}]}]', null); assert x->>'error' = 'bad_image', 'img '||x;
  x := public.zc_set_copy(kk, sid); assert x->>'ready' = 'true', 'copy '||x;
  r := public.zc_set_run(kk, sid, 0); tok := r->>'token'; assert tok is not null, 'run '||r;
  p1 := public.zc_join_named(r->>'code', 'سالم')->>'token'; p2 := public.zc_join_named(r->>'code', 'مها')->>'token';
  reset role;
  rid := (r->>'room')::uuid;
  select answer, body into a0, b from public.zc_room_questions where room_id = rid and idx = 0;
  assert b->>'t' = 'order' and jsonb_array_length(b->'choices') = 3, 'room order '||b;
  -- الإجابة المحسوبة تعيد الترتيب الصحيح، وليست هي المعروضة
  assert (select string_agg(b->'choices'->((a0 / (4^k)::int) % 4)->>'t', '' order by k) from generate_series(0,2) k) = '١٢٣', 'order key '||a0||b;
  assert (b->'choices'->0->>'t')||(b->'choices'->1->>'t')||(b->'choices'->2->>'t') <> '١٢٣', 'not shuffled';
  select answer, body into a1, b from public.zc_room_questions where room_id = rid and idx = 1;
  assert (select string_agg(b->'targets'->((a1 / (4^k)::int) % 4)->>'t', ',' order by k) from generate_series(0,2) k) = 'مواء,نباح,خوار', 'match key '||a1||b;
  assert b->'choices'->0->>'t' = 'قطة', 'left order';
  update public.zc_rooms set speed = false where id = rid;
  set local role anon;
  j := public.zc_h(tok, 'zc_host', '{"p_action":"start"}'); assert j->>'status' = 'question', 'start '||j;
  assert public.zc_state2(p1)->'question' ? 'choices' and not (public.zc_state2(p1) ? 'answer'), 'no answer leak';
  assert public.zc_answer(p1,0,0)->>'error' = 'bad_choice', 'repeated digit rejected';
  assert public.zc_answer(p1,0,999)->>'error' = 'bad_choice', 'out of range';
  assert (public.zc_answer(p1,0,a0)->>'ok')::boolean, 'right';
  -- ترتيب صالح لكنه خطأ
  assert (public.zc_answer(p2,0, case when a0 = 36 then 33 else 36 end)->>'ok')::boolean, 'wrong perm';
  assert public.zc_answer(p1,0,a0)->>'error' = 'already', 'no double answer';
  j := public.zc_h(tok, 'zc_host', '{"p_action":"reveal"}');
  assert public.zc_state2(p1)->>'points' = '500' and public.zc_state2(p2)->>'points' = '0', 'points 1';
  j := public.zc_h(tok, 'zc_host', '{"p_action":"next"}');
  assert (public.zc_answer(p1,1,a1)->>'ok')::boolean and (public.zc_answer(p2,1,a1)->>'ok')::boolean, 'match answers';
  j := public.zc_h(tok, 'zc_host', '{"p_action":"reveal"}');
  assert (j->'players'->0->>'score')::int = 1500 and (j->'players'->1->>'score')::int = 1000, 'x2 scores '||(j->'players');
  j := public.zc_h(tok, 'zc_host', '{"p_action":"next"}');
  assert public.zc_answer(p1,2,6)->>'error' = 'bad_choice', 'mc range unchanged';
  perform public.zc_answer(p1,2,1); j := public.zc_h(tok, 'zc_host', '{"p_action":"reveal"}');
  j := public.zc_h(tok, 'zc_host', '{"p_action":"next"}'); assert j->>'status' = 'ended', 'ended';
  assert jsonb_array_length(public.zc_set_history(kk, sid)) = 1, 'history';
  -- التحدي الذاتي، و«أنشئ مسابقة» مباشرة
  r := public.zc_open_create('سريع', '[{"q":"رتّب","kind":"order","choices":[{"t":"أ"},{"t":"ب"},{"t":"ج"},{"t":"د"}],"answer":0}]', null, 1, 20);
  assert r->>'token' is not null, 'open '||r;
  p3 := public.zc_join_named(r->>'code', 'علي')->>'token';
  j := public.zc_self_open(r->>'token', 1); assert not (j ? 'error'), 'self '||j;
  reset role; select answer into a2 from public.zc_room_questions where room_id = (r->>'room')::uuid; set local role anon;
  assert a2 between 0 and 255, 'smallint';
  assert public.zc_self_answer(p3,0,a2)->>'points' = '500', 'self';
  -- رفض المدخلات الخاطئة
  begin perform public.zc_open_create('x', '[{"q":"رتّب","kind":"order","choices":[{"t":"أ"},{"t":"ب"}]}]', null, 1, 20); assert false, 'two items accepted'; exception when raise_exception then null; end;
  begin perform public.zc_open_create('x', '[{"q":"وصّل","kind":"match","choices":[{"t":"أ"},{"t":"ب"},{"t":"ج"}],"targets":[{"t":"١"},{"t":"١"},{"t":"٢"}]}]', null, 1, 20); assert false, 'dup target accepted'; exception when raise_exception then null; end;
  raise notice 'TYPES ALL OK';
end $t$;
