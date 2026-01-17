-- Run in Supabase SQL Editor

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamp with time zone default now()
);

create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text,
  caption text,
  video_url text not null,
  thumbnail_url text,
  created_at timestamp with time zone default now()
);

create table if not exists follows (
  follower_id uuid references auth.users(id) on delete cascade,
  following_id uuid references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  primary key (follower_id, following_id)
);

create table if not exists likes (
  user_id uuid references auth.users(id) on delete cascade,
  video_id uuid references videos(id) on delete cascade,
  created_at timestamp with time zone default now(),
  primary key (user_id, video_id)
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  video_id uuid references videos(id) on delete cascade,
  body text not null,
  created_at timestamp with time zone default now()
);

alter table profiles enable row level security;
alter table videos enable row level security;
alter table follows enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;

-- Profiles: public read, user update own
create policy "profiles_read" on profiles for select using (true);
create policy "profiles_upsert_own" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

-- Videos: public read, owner write
create policy "videos_read" on videos for select using (true);
create policy "videos_insert_own" on videos for insert with check (auth.uid() = user_id);
create policy "videos_update_own" on videos for update using (auth.uid() = user_id);
create policy "videos_delete_own" on videos for delete using (auth.uid() = user_id);

-- Follows: read by anyone, manage own
create policy "follows_read" on follows for select using (true);
create policy "follows_insert_own" on follows for insert with check (auth.uid() = follower_id);
create policy "follows_delete_own" on follows for delete using (auth.uid() = follower_id);

-- Likes: read by anyone, manage own
create policy "likes_read" on likes for select using (true);
create policy "likes_insert_own" on likes for insert with check (auth.uid() = user_id);
create policy "likes_delete_own" on likes for delete using (auth.uid() = user_id);

-- Comments: read by anyone, manage own
create policy "comments_read" on comments for select using (true);
create policy "comments_insert_own" on comments for insert with check (auth.uid() = user_id);
create policy "comments_update_own" on comments for update using (auth.uid() = user_id);
create policy "comments_delete_own" on comments for delete using (auth.uid() = user_id);

-- Storage bucket "videos"
-- Create bucket in UI (Storage -> New bucket) named "videos" and set Public.
-- Then run policies below:
create policy "videos_public_read"
on storage.objects for select
using (bucket_id = 'videos');

create policy "videos_upload_own"
on storage.objects for insert
with check (bucket_id = 'videos' and auth.uid() = owner);

-- Storage bucket "avatars"
-- Create bucket in UI (Storage -> New bucket) named "avatars" and set Public.
create policy "avatars_public_read"
on storage.objects for select
using (bucket_id = 'avatars');

create policy "avatars_upload_own"
on storage.objects for insert
with check (bucket_id = 'avatars' and auth.uid() = owner);
