-- Run this whole file once in Supabase > SQL Editor.
create table admins(user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;

create table site(id int primary key default 1 check(id=1), name text, title text, intro text, bio text, about text, photo_url text, resume_url text, email text, phone text, whatsapp text, linkedin text, github text, site_title text, site_desc text, chatbot_enabled boolean default true);
insert into site(id) values(1);
create table education(id bigint generated always as identity primary key, institution text not null, degree text, start_date text, end_date text, description text, image_url text, sort_order int default 0);
create table skill_categories(id bigint generated always as identity primary key, name text not null, sort_order int default 0);
create table skills(id bigint generated always as identity primary key, category_id bigint references skill_categories on delete cascade, name text not null, level text, description text, sort_order int default 0);
create table projects(id bigint generated always as identity primary key, title text not null, category text, status text, tech text, description text, details text, cover_url text, github_url text, demo_url text, sort_order int default 0);
create table certificates(id bigint generated always as identity primary key, title text not null, issuer text, issue_date text, description text, image_url text, pdf_url text, verify_url text, sort_order int default 0);
create table blogs(id bigint generated always as identity primary key, title text not null, category text, body text, cover_url text, published boolean default true, likes int default 0, published_at date default current_date);
create table comments(id bigint generated always as identity primary key, blog_id bigint references blogs on delete cascade, author text not null check(char_length(author)<=60), body text not null check(char_length(body)<=1000), created_at timestamptz default now());
create table messages(id bigint generated always as identity primary key, name text not null check(char_length(name)<=100), email text not null check(char_length(email)<=200), phone text check(char_length(phone)<=40), subject text check(char_length(subject)<=200), message text not null check(char_length(message)<=3000), is_read boolean default false, created_at timestamptz default now());

-- Row Level Security: public reads content, only the admin writes.
do $$ declare t text; begin
 foreach t in array array['site','education','skill_categories','skills','projects','certificates'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy "public read" on %I for select using (true)',t);
  execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())',t);
 end loop; end $$;
alter table admins enable row level security;
alter table blogs enable row level security;
create policy "read published" on blogs for select using (published or is_admin());
create policy "admin write" on blogs for all using (is_admin()) with check (is_admin());
alter table comments enable row level security;
create policy "public read" on comments for select using (true);
create policy "public add" on comments for insert with check (true);
create policy "admin delete" on comments for delete using (is_admin());
alter table messages enable row level security;
create policy "public send" on messages for insert with check (is_read=false);
create policy "admin read" on messages for select using (is_admin());
create policy "admin update" on messages for update using (is_admin());
create policy "admin delete" on messages for delete using (is_admin());

create function like_blog(p_id bigint) returns int language sql security definer set search_path=public as $$ update blogs set likes=likes+1 where id=p_id and published returning likes $$;
grant execute on function like_blog(bigint), is_admin() to anon, authenticated;

-- File storage (public read, admin upload)
insert into storage.buckets(id,name,public) values('portfolio','portfolio',true) on conflict do nothing;
create policy "files public read" on storage.objects for select using (bucket_id='portfolio');
create policy "files admin write" on storage.objects for all using (bucket_id='portfolio' and is_admin()) with check (bucket_id='portfolio' and is_admin());
