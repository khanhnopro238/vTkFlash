-- Chạy trong Supabase: Dashboard → SQL Editor → New query → dán toàn bộ file này → Run.
-- An toàn khi chạy lại nhiều lần trên database đã có bảng user_data.

-- 1) Bảng lưu dữ liệu học cá nhân (FSRS progress, log, từ tự thêm, ghi chú)
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

drop policy if exists "Đọc dữ liệu của mình" on public.user_data;
create policy "Đọc dữ liệu của mình" on public.user_data
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Tạo dữ liệu của mình" on public.user_data;
create policy "Tạo dữ liệu của mình" on public.user_data
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Sửa dữ liệu của mình" on public.user_data;
create policy "Sửa dữ liệu của mình" on public.user_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Xoá dữ liệu của mình" on public.user_data;
create policy "Xoá dữ liệu của mình" on public.user_data
  for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;

-- 2) Bảng hồ sơ người dùng (phân quyền Giáo viên / Học sinh & tóm tắt tiến độ)
create table if not exists public.user_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  email        text        not null default '',
  display_name text        not null default '',
  role         text        not null default 'student' check (role in ('teacher', 'student')),
  track        text        not null default 'basic' check (track in ('ielts', 'basic')),
  summary      jsonb       not null default '{}'::jsonb,
  updated_at   timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

-- Hàm security definer để tránh đệ quy vô hạn trong RLS khi kiểm tra role
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_profiles
    where user_id = auth.uid() and role = 'teacher'
  );
$$;

create or replace function public.my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.user_profiles where user_id = auth.uid()),
    'student'
  );
$$;

-- Tài khoản đầu tiên đăng ký (khi chưa có giáo viên nào) tự động nhận quyền teacher
create or replace function public.claim_teacher_if_none()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
begin
  if v_uid is null then
    return 'student';
  end if;

  if not exists (select 1 from public.user_profiles where role = 'teacher') then
    update public.user_profiles
    set role = 'teacher', updated_at = now()
    where user_id = v_uid;
  end if;

  select role into v_role from public.user_profiles where user_id = v_uid;
  return coalesce(v_role, 'student');
end;
$$;

-- Mặc định Postgres cho mọi người (kể cả khách chưa đăng nhập) gọi hàm: chỉ để tài khoản đã đăng nhập dùng
revoke execute on function public.is_teacher() from public, anon;
revoke execute on function public.my_role() from public, anon;
revoke execute on function public.claim_teacher_if_none() from public, anon;
grant execute on function public.is_teacher() to authenticated;
grant execute on function public.my_role() to authenticated;
grant execute on function public.claim_teacher_if_none() to authenticated;

drop policy if exists "profile_select_own_or_teacher" on public.user_profiles;
create policy "profile_select_own_or_teacher" on public.user_profiles
  for select to authenticated
  using ((select auth.uid()) = user_id or public.is_teacher());

drop policy if exists "profile_insert_own" on public.user_profiles;
create policy "profile_insert_own" on public.user_profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id and role = 'student');

drop policy if exists "profile_update_own_keep_role" on public.user_profiles;
create policy "profile_update_own_keep_role" on public.user_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and role = public.my_role());

revoke all on public.user_profiles from anon;
grant select, insert, update on public.user_profiles to authenticated;

-- 3) Bảng bộ từ giáo viên giao cho học sinh
create table if not exists public.shared_decks (
  id                text primary key,
  owner_id          uuid        not null references auth.users (id) on delete cascade,
  title             text        not null,
  description       text        not null default '',
  track             text        not null default 'basic' check (track in ('ielts', 'basic')),
  level             text        default 'A2',
  icon              text        not null default 'book-open',
  cards             jsonb       not null default '[]'::jsonb,
  assigned_user_ids uuid[]      not null default '{}'::uuid[],
  updated_at        timestamptz not null default now()
);

alter table public.shared_decks enable row level security;

drop policy if exists "shared_select_teacher_or_assigned" on public.shared_decks;
create policy "shared_select_teacher_or_assigned" on public.shared_decks
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or public.is_teacher()
    or cardinality(assigned_user_ids) = 0
    or (select auth.uid()) = any (assigned_user_ids)
  );

drop policy if exists "shared_insert_teacher" on public.shared_decks;
create policy "shared_insert_teacher" on public.shared_decks
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and public.is_teacher());

drop policy if exists "shared_update_teacher" on public.shared_decks;
create policy "shared_update_teacher" on public.shared_decks
  for update to authenticated
  using (owner_id = (select auth.uid()) and public.is_teacher())
  with check (owner_id = (select auth.uid()) and public.is_teacher());

drop policy if exists "shared_delete_teacher" on public.shared_decks;
create policy "shared_delete_teacher" on public.shared_decks
  for delete to authenticated
  using (owner_id = (select auth.uid()) and public.is_teacher());

revoke all on public.shared_decks from anon;
grant select, insert, update, delete on public.shared_decks to authenticated;
