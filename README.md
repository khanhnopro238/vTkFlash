# LexiCraft (`vTkFlash` v2) — Web học từ vựng tiếng Anh

Ứng dụng học và dạy từ vựng tiếng Anh miễn phí, chạy trên **React + Vite + Tailwind CSS v4**, host tĩnh trên **Vercel** và đồng bộ đa người dùng trên **Supabase Free**.

## 2 Lộ trình & Kho từ vựng (~4.100+ mục từ A1–C2)

- **IELTS 7.0–8.0 (B2 → C2)**: 12 bộ nền tảng + 5 bộ nâng cao (Collocations Band 8.0, Phrasal Verbs, Idioms Speaking, Sắc thái C1–C2, Hedging Writing Task 2).
- **Giao tiếp Mỹ (A1 → B1)**: 14 chủ đề A1–A2 + 6 chủ đề B1 thực tế (Công việc & Phỏng vấn, Du lịch & Sân bay, Small Talk, Cụm động từ Mỹ, Bày tỏ quan điểm, Xử lý sự cố).
- **Kho Oxford 3000/5000 (A1 → C1, 3.357 từ)**: Tải lười theo cấp độ từ `public/data/oxford/`, kèm nghĩa tiếng Việt và định nghĩa tiếng Anh (nguồn mở MIT từ [`dnizfor/vocabulary-flashcard-dataset`](https://github.com/dnizfor/vocabulary-flashcard-dataset)).

## Tính năng nổi bật

- **Thuật toán trí nhớ FSRS (`ts-fsrs`)**: Dự báo thời điểm vàng trước khi quên, hiển thị % độ bền trí nhớ và tự động chuyển đổi dữ liệu SM-2 cũ sang FSRS không mất tiến độ.
- **Phát âm 3 tầng miễn phí**: Ưu tiên file `.mp3` giọng bản xứ (Anh-Mỹ / Anh-Anh) từ `dictionaryapi.dev`, hỗ trợ nghe chậm `0.65×`, video người bản xứ qua **YouGlish**, và dự phòng giọng trình duyệt cho câu dài.
- **Chấm phát âm & Bảng IPA 44 âm**: Bảng phiên âm chuẩn có mẹo đặt khẩu hình tiếng Việt và kiểm tra đọc qua microphone (`SpeechRecognition`).
- **Đa dạng chế độ luyện tập nối thẳng FSRS**:
  - **Flashcard 3D** lật & vuốt cảm ứng
  - **Luyện tổng hợp (Learn Mode)** qua 3 vòng Nhận diện → Điền ngữ cảnh → Nghe/Nói
  - **Quiz 5 chế độ**: Chọn nghĩa, Việt → Anh, Điền câu (Cloze), Nghe & viết chính tả, Đồng nghĩa
  - **Ghép cặp tốc độ (Speed Match)** tính giờ phá kỷ lục
  - **Đọc & Lưu từ (Mini Reader)**: dán bài đọc bất kỳ, chạm vào từ để nghe/tra và lưu thành thẻ kèm nguyên câu ngữ cảnh
- **Chi tiết từ (Word Drawer) & Tìm kiếm `Ctrl+K`**: Mở nhanh ở mọi nơi để dạy trực tiếp hoặc tự tra sâu (IPA US/UK, Collocations từ Datamuse, gợi ý nghĩa Việt từ MyMemory, ghi chú mẹo nhớ).

## Chạy và kiểm thử trên máy

```powershell
npm.cmd install
npm.cmd test       # Chạy unit test (Vitest)
npm.cmd run dev    # Mở http://localhost:5173
npm.cmd run build  # Kiểm tra TypeScript + build ra thư mục dist/
```

Cập nhật lại dữ liệu Oxford từ nguồn GitHub (nếu cần):
```powershell
node scripts/fetch-oxford.mjs
```

## Thiết lập đa người dùng (Giáo viên & Học sinh) trên Supabase

Nếu bạn đã chạy `schema.sql` bản cũ, hãy chạy lại toàn bộ [`supabase/schema.sql`](supabase/schema.sql) trong **Supabase Dashboard → SQL Editor → Run** (an toàn khi chạy đè lên `user_data` hiện có).

File SQL mới tạo thêm:
- `user_profiles`: phân quyền `teacher` / `student` và tóm tắt tiến độ tuần/từ hay quên.
- `shared_decks`: bộ từ giáo viên giao thẳng xuống tài khoản học sinh.
- Hàm `claim_teacher_if_none()`: tài khoản đăng ký đầu tiên tự động nhận quyền **Giáo viên**, các tài khoản sau mặc định là **Học sinh**.

*(Nếu cần đổi thủ công một tài khoản sang Giáo viên trong SQL Editor: `update public.user_profiles set role = 'teacher' where email = 'email_cua_ban@gmail.com';`)*
