# Sâm Ngọc Linh

Website tiếng Việt giới thiệu cây sâm Ngọc Linh với mô hình 3D tương tác, nội dung khoa học, chatbot tư vấn và hộp thư dành cho chuyên viên.

## Chạy bản thử nghiệm trên Windows

PowerShell tại thư mục dự án:

```powershell
.\scripts\start-dev.ps1
```

Sau đó mở `http://127.0.0.1:3000`.

Lần chạy đầu sẽ tạo PostgreSQL 18 cục bộ trong `C:\Users\<bạn>\AppData\Local\NgocLinhDev`, chạy migration và nạp dữ liệu minh họa. Cổng PostgreSQL dùng riêng là `55432`, API dùng `4000` và Next.js dùng `3000`.

Để dừng hai tiến trình phát triển, dùng `Ctrl+C` trong cửa sổ đang chạy. PostgreSQL có thể dừng bằng:

```powershell
$env:PATH = "$pwd\.runtime\node;$env:PATH"
node scripts/local-db.mjs stop
```

## Tài khoản thử nghiệm

Thông tin đăng nhập được tạo trong `.env` và không đưa vào mã nguồn. Xem giá trị `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADVISOR_EMAIL` và `ADVISOR_PASSWORD` trên máy cục bộ rồi mở `http://127.0.0.1:3000/quan-tri`.

## Các lệnh kiểm tra

```powershell
$env:PATH = "$pwd\.runtime\node;$env:PATH"
npm run typecheck
npm test
npm run test:api
npm run build
```

`npm run test:api` tạo một schema PostgreSQL tạm và tự dọn schema khi hoàn tất. Sao lưu cơ sở dữ liệu cục bộ bằng `node scripts/local-db.mjs backup`.

## OpenAI API

Khi `OPENAI_API_KEY` trống, chatbot dùng câu trả lời dự phòng đã được duyệt trong kho nội dung. Khi điền khóa API vào `.env`, máy chủ sẽ dùng OpenAI Responses API cho câu hỏi phù hợp, vẫn giữ bộ lọc nội dung và giới hạn công dụng theo tài liệu đã duyệt.

## Triển khai công khai

Xem [hướng dẫn Vercel + Render + Neon](DEPLOY.md) để cấu hình phiên bản trực tuyến.

- Dùng Node.js LTS cho API và Next.js.
- Dùng PostgreSQL quản lý tập trung, không dùng tệp SQLite.
- Đặt ảnh và GLB lên S3 hoặc bộ lưu trữ tương thích, phân phối qua CDN.
- Chạy WebSocket trên dịch vụ Node.js có kết nối lâu dài. Khi có nhiều máy chủ, thêm Redis để phát thông báo giữa các tiến trình và vẫn lưu tin nhắn vào PostgreSQL trước khi phát.
- Thiết lập HTTPS, cookie bảo mật, sao lưu PostgreSQL và khóa API ở biến môi trường của máy chủ.
