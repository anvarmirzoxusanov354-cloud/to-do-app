-- 1. Mavjud tasks jadvalini kengaytirish (ma'lumotlar o'chmaydi)
alter table tasks
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists tag text default 'shaxsiy',
  add column if not exists remind_at timestamp with time zone,
  add column if not exists reminded boolean default false,
  add column if not exists repeat_rule text default 'none', -- none | daily | weekly | monthly
  add column if not exists completed_at timestamp with time zone;

-- 2. Profil jadvali (tug'ilgan kun, ism, jins, avatar, til, tema)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text default '',
  birth_date date not null,
  gender text default 'male',
  avatar_url text default '',
  language text default 'uz',
  theme text default 'dark',
  created_at timestamp with time zone default now()
);

-- 3. Do'stlar va yaqinlar tug'ilgan kunlari
create table if not exists birthdays (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  full_name text not null,
  birth_date date not null,
  note text default '',
  created_at timestamp with time zone default now()
);

-- 4. Odatlar trekeri (Habit Tracker)
create table if not exists habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  streak int default 0,
  last_completed date,
  created_at timestamp with time zone default now()
);

-- 5. Xavfsizlik: RLS yoqish (har kim faqat o'z ma'lumotini ko'radi)
alter table tasks enable row level security;
alter table profiles enable row level security;
alter table birthdays enable row level security;
alter table habits enable row level security;

-- Siyosatlar (Policies)
drop policy if exists "tasks_own" on tasks;
create policy "tasks_own" on tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "profiles_own" on profiles;
create policy "profiles_own" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "birthdays_own" on birthdays;
create policy "birthdays_own" on birthdays for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "habits_own" on habits;
create policy "habits_own" on habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);