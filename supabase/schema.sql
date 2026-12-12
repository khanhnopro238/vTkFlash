-- Chạy một lần trong Supabase: Dashboard → SQL Editor → New query → dán toàn bộ file này → Run.
-- Tạo bảng lưu dữ liệu học của mỗi tài khoản (một dòng / tài khoản, dữ liệu dạng JSON).

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Bật Row Level Security: mỗi người chỉ đọc / ghi được dòng của chính mình.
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

-- Quyền cho vai trò đã đăng nhập (khách chưa đăng nhập không được đụng vào bảng này).
revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;
