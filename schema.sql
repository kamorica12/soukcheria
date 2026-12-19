-- سوق الشريعة — شغّل هذا الملف كاملاً في Supabase > SQL Editor، ثم شغّل seed_locations.sql
create table if not exists public.wilayas (code int primary key, name text not null unique);
create table if not exists public.communes (id serial primary key, wilaya_code int not null references public.wilayas(code), name text not null, unique (wilaya_code, name));
alter table public.wilayas enable row level security; alter table public.communes enable row level security;
create policy "read wilayas" on public.wilayas for select using (true);
create policy "read communes" on public.communes for select using (true);

create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cat text not null check (cat in ('sheep','goat','cow','camel','horse','rabbit','poultry','birds','bees','honey','feed','eid','gear','transport')),
  title text check (char_length(title) <= 80),
  descr text not null check (char_length(descr) between 5 and 2000),
  price integer check (price between 1 and 100000000),
  nego boolean not null default false,
  wil text not null check (char_length(wil) between 2 and 40),
  com text not null check (char_length(com) between 2 and 60),
  phone text not null check (phone ~ '^(0|\+?213)[5-7][0-9]{8}$'),
  attrs jsonb not null default '{}'::jsonb check (pg_column_size(attrs) < 4000),
  images text[] not null default '{}' check (cardinality(images) <= 8),
  status text not null default 'active' check (status in ('active','hidden')),
  created_at timestamptz not null default now(),
  check ((nego and price is null) or (not nego and price is not null))
);
create index if not exists ads_feed_idx on public.ads (status, created_at desc);
create index if not exists ads_cat_idx on public.ads (cat, created_at desc);

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  fname text not null check (char_length(fname) between 2 and 40),
  lname text not null check (char_length(lname) between 2 and 40),
  phone text not null check (phone ~ '^(0|\+?213)[5-7][0-9]{8}$'),
  wil text not null, com text not null,
  address text not null check (char_length(address) between 3 and 200),
  lat double precision not null check (lat between 18 and 38),
  lng double precision not null check (lng between -9 and 12),
  images text[] not null default '{}' check (cardinality(images) <= 8),
  descr text check (char_length(descr) <= 2000),
  services text[] not null default '{}',
  other_services text check (char_length(other_services) <= 300),
  animals text[] not null default '{}',
  status text not null default 'active' check (status in ('active','hidden')),
  created_at timestamptz not null default now()
);
create index if not exists clinics_feed_idx on public.clinics (status, wil, created_at desc);

alter table public.ads enable row level security; alter table public.clinics enable row level security;
do $$ declare t text; begin foreach t in array array['ads','clinics'] loop
  execute format('create policy "read active %1$s" on public.%1$s for select using (status = ''active'' or owner = auth.uid())', t);
  execute format('create policy "insert own %1$s" on public.%1$s for insert to authenticated with check (owner = auth.uid())', t);
  execute format('create policy "update own %1$s" on public.%1$s for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid())', t);
  execute format('create policy "delete own %1$s" on public.%1$s for delete to authenticated using (owner = auth.uid())', t);
end loop; end $$;

-- حد يومي ضد السبام
create or replace function public.limit_rows() returns trigger language plpgsql as $$
declare n int; begin
  execute format('select count(*) from public.%I where owner = $1 and created_at > now() - interval ''1 day''', tg_table_name) into n using new.owner;
  if n >= 15 then raise exception 'daily limit reached'; end if; return new; end $$;
drop trigger if exists ads_limit on public.ads; create trigger ads_limit before insert on public.ads for each row execute function public.limit_rows();
drop trigger if exists clinics_limit on public.clinics; create trigger clinics_limit before insert on public.clinics for each row execute function public.limit_rows();

-- الصور (حتى 8 لكل إعلان، حجم أقصى 2MB للصورة)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ad-images','ad-images', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = 2097152;
create policy "upload own images" on storage.objects for insert to authenticated with check (bucket_id = 'ad-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own images" on storage.objects for delete to authenticated using (bucket_id = 'ad-images' and (storage.foldername(name))[1] = auth.uid()::text);
