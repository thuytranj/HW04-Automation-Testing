# FR-03 — Review slice 3 trên Chromium

**Lượt chạy:** `2026-12-09T03-58-01-996Z-ed4fcf44` (`FR-03` · `chromium` · `Run by: 23120367` · `2026-12-09T03:58:10.136Z`) · [Manifest](../../artifacts/hw04/runs/2026-12-09T03-58-01-996Z-ed4fcf44/run.json) · [HTML report](../../artifacts/hw04/runs/2026-12-09T03-58-01-996Z-ed4fcf44/FR-03/chromium/html/index.html)

## Tổng hợp kết quả

- **Tổng hợp Chromium (`FR-03`):** 16 ca (6 slice 1 + 6 slice 2 + 4 slice 3). Raw **8 passed, 8 failed, 0 skipped**.
- **Slice 3 (`fr03-reset.spec.ts`):** **4 passed** (`03-16`, `03-18`, `03-23`, `03-24`), **0 failed**, **0 skipped**.
- **Slice 1 & Slice 2:** Giữ nguyên kết quả baseline trên Chromium (**2/6** ở slice 1, **2/6** ở slice 2, tổng **8 failed SUT**), không regression.
- **Đối soát và dọn dẹp:** `report:check` xác nhận **1/1** report hợp lệ (16 attempts, 24 liên kết attachment). SQLite cô lập `quick_check=ok`, bảng `users` chỉ còn `admin@eshop.com` và `test@eshop.com`, `backend/database.sqlite` gốc giữ nguyên SHA-256. Không phát hiện lộ credentials/token trong evidence.

## Triage từng ca slice 3

| ID | Raw | Verdict | Bằng chứng và ghi nhận |
| --- | --- | --- | --- |
| `03-16` | Passed | Pass | Bỏ trống OTP và điền mật khẩu mạnh; khi bấm **Đặt lại mật khẩu**, ô OTP phát `valueMissing=true`, `invalidEvent=true`, giữ focus (`isFocused=true` + `toBeFocused`), `requestCount=0` cho `POST /api/reset-password`, form reset giữ nguyên. |
| `03-18` | Passed | Pass | Điền OTP vừa cấp và bỏ trống mật khẩu mới; khi bấm **Đặt lại mật khẩu**, ô mật khẩu mới phát `valueMissing=true`, `invalidEvent=true`, giữ focus, `requestCount=0`, form reset giữ nguyên. |
| `03-23` | Passed | Pass | Nhập mẫu `"012345"` vào ô OTP; giá trị hiển thị giữ nguyên đủ 6 chữ số kể cả số `0` đầu. Không submit và không kết luận validation OTP. |
| `03-24` | Passed | Pass | Nhập mẫu `"Ab1!xyZ2"` vào ô mật khẩu mới; giá trị hiển thị giữ nguyên ký tự đặc biệt `!`. Không submit và không kết luận chính sách mật khẩu. |

## Rà soát script và đề xuất tiếp theo

- **Phạm vi và độc lập ca:** Mỗi ca dùng một tài khoản sở hữu `A` riêng qua fixture `ownedAccount` và dọn dẹp trong `finally`. `03-16` và `03-18` dùng chung nhánh quan sát `observeResetSubmission`; `03-23` và `03-24` chỉ kiểm input preservation trước submit.
- **Đề xuất sửa test-only:** Không phát hiện lỗi locator, đồng bộ hay false-pass trên Chromium. Chờ người dùng duyệt chạy ma trận ba browser (`chromium`, `firefox`, `webkit`) cho toàn bộ 16 IDs FR-03 trước khi commit slice 3.
