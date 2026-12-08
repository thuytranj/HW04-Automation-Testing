# FR-03 — Review slice 2 trên Chromium

**Lượt chạy:** `2026-12-08T15-06-11-726Z-3a3c5ba2` (`FR-03` · `chromium` · `Run by: 23120367` · `2026-12-08T15:06:30.447Z`) · [Manifest](../../artifacts/hw04/runs/2026-12-08T15-06-11-726Z-3a3c5ba2/run.json) · [HTML report](../../artifacts/hw04/runs/2026-12-08T15-06-11-726Z-3a3c5ba2/FR-03/chromium/html/index.html)

## Tổng hợp kết quả

- **Tổng hợp Chromium (`FR-03`):** 12 ca (6 slice 1 + 6 slice 2). Raw **4 passed, 8 failed, 0 skipped**.
- **Slice 2 (`fr03-otp.spec.ts`):** **2 passed** (`03-05`, `03-19`), **4 failed SUT** (`03-06`, `03-07`, `03-08`, `03-22`). Không có lỗi môi trường hay lỗi automation.
- **Slice 1 (`fr03-request.spec.ts`):** **2 passed** (`03-03`, `03-20`), **4 failed SUT** (`03-01`, `03-02`, `03-04`, `03-21`), khớp hoàn toàn với baseline đã duyệt (không regression).
- **Đối soát và dọn dẹp:** `report:check` xác nhận **1/1** report hợp lệ (12 attempts, 24 liên kết attachment). SQLite cô lập `quick_check=ok`, bảng `users` chỉ còn hai tài khoản seed (`admin@eshop.com`, `test@eshop.com`), không còn tài khoản fixture `hw04-23120367-*`. `backend/database.sqlite` gốc giữ nguyên.

## Triage từng ca slice 2

| ID | Raw | Verdict | Bằng chứng và sai khác quan sát được |
| --- | --- | --- | --- |
| `03-05` | Passed | Pass | Email chưa đăng ký `U` gửi 1 `POST /api/forgot-password` (HTTP `404`), dialog `alert` được ghi nhận và dismiss; form xin mã vẫn hiển thị, form reset và OTP demo vắng mặt. |
| `03-06` | Failed | Fail SUT | Tài khoản sở hữu `A` nhận OTP demo dạng chuỗi `"8889"` (4 chữ số), không khớp oracle `^[0-9]{6}$` theo SRS FR-03. |
| `03-07` | Failed | Fail SUT | Sau khi vào bước 2 bằng `A`, không tìm thấy chỉ báo bước `2/2` trong `main`. |
| `03-08` | Failed | Fail SUT | Ô `Mật khẩu mới` hiển thị và có `type="password"`, nhưng ô `Xác nhận mật khẩu mới` không tồn tại trong DOM. |
| `03-19` | Passed | Pass | Sau khi xin OTP bằng `A`, form xin mã bước 1 được thay thế bởi form đặt lại mật khẩu bước 2 và vùng OTP demo hiển thị giá trị không rỗng. |
| `03-22` | Failed | Fail SUT | Sau khi từ chối `U`, không có thông báo lỗi inline phía trên nút `Lấy mã OTP` (`hasInlineError: false`); SUT chỉ hiển thị native `alert` đơn lẻ. |

## Rà soát script, cô lập và đề xuất sửa

- **Tách oracle và cô lập setup:**
  - Các ca `U` (`03-05`, `03-22`) chỉ dùng fixture `unregisteredUser`, không đăng ký tài khoản `A`.
  - `requestOtpViaUi` chỉ điều hướng tới bước 2 và tách OTP dạng `string`, không nhúng assertion 6 chữ số vào shared setup nên `03-07`, `03-08` và `03-19` chạy độc lập hoàn toàn với lỗi `03-06`.
  - `03-05` tách biệt khỏi `03-22` (từ chối cấp mã vs vị trí lỗi inline); `03-06` tách biệt khỏi `03-19` (định dạng 6 số vs chuyển form và có giá trị OTP).
- **Ownership cleanup & bảo mật:**
  - `createOwnedAccount` bổ sung dọn dẹp best-effort nếu xác minh sau đăng ký thất bại; fixture `ownedAccount` chạy `cleanupOwnedAccount` trong `finally`.
  - Token admin và mật khẩu fixture không được ghi vào `testInfo.attach`, log hay spec.
- **Đề xuất sửa test-only:** Không phát hiện lỗi locator, đồng bộ hay false-pass trên Chromium trong lượt này. Chờ người dùng duyệt chạy ma trận ba browser (`chromium`, `firefox`, `webkit`) cho slice 2 trước khi commit.
