-- شغّل هذا فقط إذا كنت أنشأت جدول ads بالنسخة القديمة (قبل التحديث الأخير)
alter table public.ads alter column title drop not null;
alter table public.ads alter column price drop not null;
alter table public.ads add column if not exists images text[] not null default '{}';
alter table public.ads add column if not exists com text;
-- حوّل صورة الإعلان القديمة إن وُجدت
do $$ begin if exists (select 1 from information_schema.columns where table_name='ads' and column_name='img_url') then
  execute 'update public.ads set images = array[img_url] where img_url is not null and cardinality(images)=0'; end if; end $$;
alter table public.ads drop constraint if exists ads_cat_check, drop constraint if exists ads_price_check, drop constraint if exists ads_title_check;
alter table public.ads add constraint ads_cat_check check (cat in ('sheep','goat','cow','camel','horse','rabbit','poultry','birds','bees','honey','feed','eid','gear','transport'));
update public.ads set nego = true, price = null where price = 0;
-- احذف الإعلانات القديمة من الأقسام الملغاة (الجزارون وغيرها) قبل تطبيق القيد إن ظهر خطأ:
-- delete from public.ads where cat not in ('sheep','goat','cow','camel','horse','rabbit','poultry','birds','bees','honey','feed','eid','gear','transport');
update storage.buckets set file_size_limit = 2097152 where id = 'ad-images';
-- ثم شغّل schema.sql (الأجزاء غير الموجودة فقط ستُنشأ؛ تجاهل أخطاء "already exists") ثم seed_locations.sql
