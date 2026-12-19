# سوق الشريعة — دليل النشر (GitHub ثم Netlify)

## 1) قاعدة البيانات (Supabase)
1. أنشئ مشروعاً في supabase.com.
2. SQL Editor: شغّل `schema.sql` ثم `seed_locations.sql` (الولايات والبلديات).
   - إن كنت أنشأت الجدول بالنسخة القديمة شغّل `migration_from_v2.sql` أولاً.
3. Authentication ▸ Sign In / Providers: فعّل **Allow anonymous sign-ins** (وتأكد أن Email مفعّل).
4. Authentication ▸ URL Configuration: ضع رابط موقعك في Site URL (بعد النشر).
5. Project Settings ▸ API: انسخ Project URL ومفتاح `anon public` إلى `config.js`.
   (مفتاح anon عام، أما `service_role` فلا يوضع في الموقع أبداً.)

## 2) GitHub
```
git init && git add . && git commit -m "سوق الشريعة"
git branch -M main
git remote add origin https://github.com/<حسابك>/souk-cheria.git
git push -u origin main
```

## 3) Netlify
Add new site ▸ Import an existing project ▸ GitHub ▸ اختر المستودع.
Build command: اتركه فارغاً — Publish directory: `.`  ثم Deploy.
كل `git push` بعدها ينشر تلقائياً.

## الصور
صور الأسواق في `assets/markets/<المفتاح>.jpg` (مربعة 480×480). بدّل أي ملف بنفس الاسم لتغيير الصورة.
المفاتيح: horse camel cow sheep goat birds poultry rabbit feed vet bees.
