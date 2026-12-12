import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/*
 * Đọc cấu hình Supabase từ biến môi trường lúc build.
 * Nhận cả tên VITE_* (tự đặt) lẫn NEXT_PUBLIC_* (do tích hợp Supabase của Vercel tự tạo).
 * Key ở đây là publishable/anon key: được thiết kế để nằm ở trình duyệt, dữ liệu được bảo vệ bằng RLS.
 * Không bao giờ dùng service_role key ở đây.
 */
const env = import.meta.env as Record<string, string | undefined>

const url = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL
const key =
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
