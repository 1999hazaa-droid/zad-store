-- 2026-12-19 إصلاح قراءة الزوار (401) في: pf_badges (الإنجازات)، qbank (بنك الأسئلة)، reviews، search_synonyms
-- السبب: الزائر (anon) لم يعد يملك تنفيذ is_admin() منذ تشديد 2026-12-03، وسياسات هذه الجداول كانت تستدعيها للزوار.
-- المطبّق (migration fix_anon_reads_is_admin_policies):
alter policy pf_badges_admin on public.pf_badges to authenticated;
alter policy "admin all qbank" on public.qbank to authenticated;
alter policy "visitors read approved reviews" on public.reviews using (status = 'approved');
create policy "admins read all reviews" on public.reviews for select to authenticated using ((select public.is_admin()));
alter policy "ss read" on public.search_synonyms using (status = 'on');
create policy "ss admin read" on public.search_synonyms for select to authenticated using ((select public.is_admin()));
-- التراجع:
-- alter policy pf_badges_admin on public.pf_badges to public;
-- alter policy "admin all qbank" on public.qbank to public;
-- alter policy "visitors read approved reviews" on public.reviews using ((status = 'approved') or (select public.is_admin()));
-- drop policy "admins read all reviews" on public.reviews;
-- alter policy "ss read" on public.search_synonyms using ((status = 'on') or public.is_admin());
-- drop policy "ss admin read" on public.search_synonyms;
