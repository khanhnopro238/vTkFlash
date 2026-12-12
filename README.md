# 📖 Từ Vựng: web học từ vựng tiếng Anh

Web học từ vựng cá nhân, có 2 lộ trình:

- **IELTS (B2 → C1)**: 12 bộ khoảng 240 từ (học thuật, chủ đề IELTS, từ nối, mô tả biểu đồ, từ Listening hay sai chính tả). Có từ đồng nghĩa để luyện paraphrase.
- **Giao tiếp (A1–A2)**: 14 chủ đề tiếng Anh Mỹ hằng ngày, có emoji minh hoạ và mẫu câu hỏi–đáp.

Tính năng: flashcard lặp lại ngắt quãng (SM-2, giống Anki), 4 kiểu kiểm tra (Chọn nghĩa, Việt → Anh, Nghe & viết, Đồng nghĩa), Trình chiếu khi dạy, tự thêm từ (tra phiên âm tự động), nhiều người học, sao lưu ra file.

## Chạy trên máy

Cần cài [Node.js](https://nodejs.org) (máy này đã có sẵn).

```powershell
npm install      # chỉ cần chạy lần đầu
npm run dev      # mở http://localhost:5173
```

## Cấu trúc

```
src/
  data/ielts.ts     ← bộ từ IELTS (mỗi dòng một từ, sửa trực tiếp được)
  data/basic.ts     ← bộ từ giao tiếp A1–A2
  lib/srs.ts        ← thuật toán lặp lại ngắt quãng
  store.tsx         ← lưu tiến độ trong trình duyệt (localStorage)
  pages/            ← các trang: Home, Decks, Study, Quiz, Present, AddWords, Settings
```

**Thêm từ vào bộ có sẵn:** mở `src/data/ielts.ts` hoặc `src/data/basic.ts`, thêm một dòng:

```
từ | phiên âm | loại từ | nghĩa | ví dụ | đồng nghĩa (IELTS) hoặc emoji (giao tiếp)
```

## Dữ liệu được lưu ở đâu?

Trong trình duyệt (localStorage) của từng máy. Khi đăng nhập (Supabase, xem bên dưới), dữ liệu tự đồng bộ giữa các máy.
Không đăng nhập thì vào **Cài đặt → Sao lưu ra file** để tải file `.json` và mở lại ở máy khác.

## Cập nhật web về sau

Code nằm ở GitHub (`khanhnopro238/vTkFlash`), web host trên **Vercel**. Mỗi lần đẩy code mới lên nhánh `main`,
Vercel tự build và cập nhật web sau khoảng 1 phút (xem tiến trình ở trang project trên vercel.com).

| Muốn làm gì | Cách làm |
|---|---|
| Thêm từ cho riêng mình | Trang **Thêm từ** trên web: lưu ngay, không cần sửa code (chỉ nằm trên trình duyệt đó) |
| Thêm từ vào bộ có sẵn cho mọi người | Sửa `src/data/ielts.ts` / `src/data/basic.ts`, rồi đẩy lên GitHub |
| Thêm chủ đề mới | Thêm một khối `makeDeck(...)` trong file dữ liệu tương ứng |
| Chỉnh giao diện, tính năng | Sửa các file trong `src/pages/` và `src/components/` (hoặc nhờ Claude), rồi đẩy lên GitHub |

Đẩy thay đổi lên (web tự cập nhật):

```powershell
git add -A
git commit -m "Mô tả thay đổi"
git push
```

## Đồng bộ bằng Supabase (tài khoản, học trên nhiều máy)

Không bắt buộc: chưa cấu hình thì web vẫn chạy, dữ liệu nằm trong trình duyệt.

1. **Tạo project:** trên Vercel, vào project → tab **Storage** (hoặc Integrations) → **Supabase** → tạo / kết nối project.
   Vercel tự thêm biến `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`, web đọc được luôn.
   (Hoặc tạo project ở [supabase.com](https://supabase.com) rồi tự thêm `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   vào Vercel → Settings → Environment Variables.)
2. **Tạo bảng:** Supabase → **SQL Editor** → dán toàn bộ [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. **Đăng nhập email:** Supabase → Authentication → **URL Configuration** → *Site URL* = link Vercel của bạn.
   Chỉ 2 người dùng thì có thể tắt *Confirm email* (Authentication → Sign In / Providers → Email) để khỏi phải xác nhận qua mail.
4. **Deploy lại** trên Vercel (Deployments → ⋯ → Redeploy) để web nhận biến môi trường.
5. Vào web → **Cài đặt** → *Tạo tài khoản* → đăng nhập. Tiến độ đang có trên máy được giữ lại và tải lên.

Chạy thử đồng bộ trên máy: sao chép `.env.example` thành `.env.local`, điền URL và key, rồi `npm run dev`.

Cách đồng bộ: mỗi tài khoản là một dòng trong bảng `user_data` (được bảo vệ bằng Row Level Security).
Khi gộp giữa các máy, mỗi thẻ lấy lần ôn mới nhất; hồ sơ và từ tự thêm lấy bản sửa sau cùng.
Người học đang chọn là riêng từng máy, nên bạn và học sinh có thể dùng chung một tài khoản.

## Host trên Vercel

1. Vào [vercel.com/new](https://vercel.com/new), đăng nhập bằng GitHub, chọn repo `vTkFlash` rồi bấm **Import**.
2. Vercel tự nhận ra Vite (build `npm run build`, thư mục `dist`), bấm **Deploy**.
3. Nhận link dạng `https://vtkflash.vercel.app`. Muốn dùng tên miền riêng: Project → Settings → Domains.
