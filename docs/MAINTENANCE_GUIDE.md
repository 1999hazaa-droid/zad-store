# دليل الصيانة (ثماني خطوات)

1. **نسخة احتياطية**: `git tag backup-pre-<وصف>` (محلي) و/أو `git branch backup/<تاريخ>-<وصف>` ثم دفعه إن أمكن. قبل أي تغيير في قاعدة البيانات احتفظ بالتعريف السابق والتراجع في `maint/sql/`.
2. **حدّد الملفات المتأثرة**: `git grep` عن النص أو المعرّف، وتأكد من الصفحات التي تستدعي كل JS/CSS (للـ`?v=`).
3. **أجرِ التغيير** بأصغر نطاق ممكن، دون حذف محتوى ولا تغيير معرّفات.
4. **اختبر**: `python3 maint/check.py` (يجب 0)، `python3 maint/tests/test_game_catalog.py`، ثم فتح الصفحات المتأثرة محليًا (انظر PROJECT_GUIDE §4) وفحص الروابط والميزة نفسها.
5. **راجع على الأجهزة**: 390px (هاتف) و768px (لوحي) و1280px (حاسوب) — `maint/browser_check.py --base http://localhost:8000/zad-store/`.
6. **انشر** إن نجحت الاختبارات المهمة: `git commit` ثم `git push origin main`.
7. **تحقق من الموقع الحي**: انتظر انتهاء «pages build and deployment»، افتح الرابط الحي مع `?cb=رقم`، وتأكد أن الملف المعدّل ظاهر؛ ثم `browser_check.py --base https://1999hazaa-droid.github.io/zad-store/`.
8. **التراجع**: `git revert <commit>` ثم دفع (يُفضَّل على إعادة الكتابة)، أو `git checkout backup-pre-… -- <ملفات>` ثم commit. لتعديلات قاعدة البيانات استخدم سكربت التراجع المسجَّل في `maint/sql/` أو توثيق المرحلة. تذكير: وسوم النسخ الاحتياطي محلية في بيئة العمل التي أُنشئت فيها ولم تُدفع إلى GitHub (لم يكن الدفع ممكنًا)؛ التاريخ الكامل موجود في الفرع `main`.

سجّل كل تحديث منشور في `maint/CHANGELOG.md` وأي مشكلة جديدة في `maint/issues.json` ثم `python3 maint/issues.py`. تفاصيل إضافية: [MAINTENANCE.md](../MAINTENANCE.md).
