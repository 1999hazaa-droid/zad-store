# المرحلة 33: ملاحظات الموقع العامة (Supabase)

مطبّق عبر migration باسم `phase33_site_feedback` على المشروع zcnwzpevehudhnsuljdy:
- أعمدة جديدة في `fb_items`: `section`, `page_path` (مع قيود CHECK على القيم المسموحة ومسار `/zad-store/...` فقط).
- قيد `kind` يقبل أيضًا `game_issue` و`broken_link`.
- دالة `fb_submit_site(kind, section, page, body, client, dev)` (SECURITY DEFINER، تُنفَّذ للزائر anon): نفس حمايات `fb_submit` (رفض أرقام الهواتف والبريد، منع التكرار، حد 5 ملاحظات يوميًا للجهاز، 300 في الساعة للموقع).
- `fb_update`: `game_issue` و`broken_link` تُعامَل كمشكلات تقنية (تتطلب تسجيل اختبار الإصلاح قبل «تمت المعالجة»).
- القراءة والتعديل للفريق فقط (سياسات RLS الموجودة، والزائر لا يقرأ الجدول: تم التحقق).

## التراجع
```sql
drop function if exists public.fb_submit_site(text,text,text,text,text,text);
alter table fb_items drop constraint if exists fb_items_section_check, drop constraint if exists fb_items_page_check;
-- (اختياري، بعد حذف أي صفوف تستخدم النوعين الجديدين)
-- alter table fb_items drop constraint fb_items_kind_check, add constraint fb_items_kind_check check (kind = any (array['info_error','answer_error','file_link','print_preview','instructions','age_fit','design','suggestion','new_content','other']));
-- alter table fb_items drop column section, drop column page_path;
```

---
# المرحلة 34: سحب صلاحية الزائر عن دوال إدارية
migration `phase34_revoke_anon_admin_rpcs`. التراجع:
```sql
grant execute on function public.learn_gen_codes(text,integer,integer), public.tax_items(text), public.tax_link_bulk(uuid,jsonb,text), public.tax_link_set(text,text,uuid[]), public.tax_overview(), public.tax_term_delete(uuid), public.tax_term_merge(uuid,uuid), public.tax_term_save(jsonb) to anon;
```
