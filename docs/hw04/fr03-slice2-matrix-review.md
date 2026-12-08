# FR-03 — Matrix review slice 1 + slice 2 trên ba browser

**Lượt chạy:** `2026-12-08T16-33-42-697Z-3794886b` (`FR-03` · `chromium`, `firefox`, `webkit` · `Run by: 23120367`) · [Manifest](../../artifacts/hw04/runs/2026-12-08T16-33-42-697Z-3794886b/run.json)

## Tổng hợp ma trận (12 ID × 3 browser = 36 attempts)

| Browser | Passed | Failed (SUT) | Skipped (Env) | Attempts | HTML report |
| --- | --- | --- | --- | --- | --- |
| Chromium | 4 | 8 | 0 | 12 | [Chromium HTML](../../artifacts/hw04/runs/2026-12-08T16-33-42-697Z-3794886b/FR-03/chromium/html/index.html) |
| Firefox | 4 | 8 | 0 | 12 | [Firefox HTML](../../artifacts/hw04/runs/2026-12-08T16-33-42-697Z-3794886b/FR-03/firefox/html/index.html) |
| WebKit | 3 | 8 | 1 | 12 | [WebKit HTML](../../artifacts/hw04/runs/2026-12-08T16-33-42-697Z-3794886b/FR-03/webkit/html/index.html) |
| **Tổng** | **11** | **24** | **1** | **36** | `report:check` đạt **3/3** (72 attachment links) |

## Triage theo ID xuyên browser

- **Slice 1 (`fr03-request.spec.ts`, 6 IDs — không regression):**
  - `03-03` Pass trên cả 3 browser; `03-20` Pass trên Chromium/Firefox, Skipped (environment issue: Tab trên form đối chứng giữ focus ở `BODY`) trên WebKit.
  - `03-01`, `03-02`, `03-04`, `03-21` Fail SUT đồng nhất trên cả 3 browser (thiếu chỉ báo bước 1/2, thiếu link quay lại đăng nhập trong `main`, ô email dùng `type=text`, thiếu dấu `*` bắt buộc).
- **Slice 2 (`fr03-otp.spec.ts`, 6 IDs):**
  - `03-05` Pass trên cả 3 browser (từ chối email `U`, giữ form xin mã, ẩn form reset và OTP).
  - `03-19` Pass trên cả 3 browser (chuyển từ bước 1 sang form đặt lại mật khẩu và hiển thị OTP demo).
  - `03-06` Fail SUT trên cả 3 browser (OTP demo trả về 4 chữ số thay vì `^[0-9]{6}$`).
  - `03-07` Fail SUT trên cả 3 browser (thiếu chỉ báo bước `2/2` ở bước 2).
  - `03-08` Fail SUT trên cả 3 browser (có ô `Mật khẩu mới` `type="password"`, thiếu ô `Xác nhận mật khẩu mới`).
  - `03-22` Fail SUT trên cả 3 browser (chỉ hiển thị native `alert`, thiếu lỗi inline phía trên nút `Lấy mã OTP`).

## Kiểm tra an toàn ownership, cô lập và bảo mật evidence

- **Ownership safety khi setup fail:** Đã bỏ nhánh `api.delete` trực tiếp không qua kiểm tra khớp `id` + `email` trong `createOwnedAccount` ([fixtures/fr03.ts](../../tests/playwright/fixtures/fr03.ts)). Nếu `listAdminUsers` gặp lỗi sau khi đăng ký, fallback gọi `cleanupOwnedAccount` để chỉ xóa khi xác nhận đúng cả `id` lẫn `email`.
- **Cô lập SQLite:** DB test `quick_check=ok`, bảng `users` chỉ còn hai tài khoản seed (`admin@eshop.com`, `test@eshop.com`), không còn record `hw04-23120367-*`. `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`.
- **Credential hygiene:** Quét `results.json` và `test-results/` của cả 3 browser không phát hiện chuỗi mật khẩu hay header `Bearer`.

## Kết luận checkpoint

- Không phát hiện lỗi automation hoặc flaky test trong lượt 3 browser. Giữ nguyên các genuine SUT failures theo SRS. Chưa commit và chưa triển khai slice 3.
