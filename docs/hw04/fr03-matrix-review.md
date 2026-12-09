# FR-03 — Matrix review đầy đủ (16 IDs × 3 browsers = 48 combinations)

**Lượt chạy:** `2026-12-09T04-05-16-973Z-5fb75878` (`FR-03` · `chromium`, `firefox`, `webkit` · `Run by: 23120367`) · [Manifest](../../artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/run.json)

## Tổng hợp ma trận (16 IDs × 3 browsers = 48 attempts)

| Browser | Title & ISO Timestamp | Passed | Failed (SUT) | Skipped (Env) | Attempts | HTML report |
| --- | --- | --- | --- | --- | --- | --- |
| Chromium | `Run by: 23120367 · 2026-12-09T04:05:40.833Z` | 8 | 8 | 0 | 16 | [Chromium HTML](../../artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/index.html) |
| Firefox | `Run by: 23120367 · 2026-12-09T04:06:32.936Z` | 8 | 8 | 0 | 16 | [Firefox HTML](../../artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/FR-03/firefox/html/index.html) |
| WebKit | `Run by: 23120367 · 2026-12-09T04-07:46.561Z` | 7 | 8 | 1 | 16 | [WebKit HTML](../../artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/FR-03/webkit/html/index.html) |
| **Tổng** | `report:check`: **3/3 verified** (72 attachment links) | **23** | **24** | **1** | **48** | — |

## Kiểm tra chỉ tiêu FR-03

- **Độ phủ ca:** 16 IDs độc lập × 3 browsers = **48 combinations**. Trong đó **12 ca trực tiếp FR-03** (`03-01`, `03-02`, `03-03`, `03-05`, `03-06`, `03-07`, `03-08`, `03-16`, `03-18`, `03-19`, `03-23`, `03-24`) và **4 ca FR-21/FR-22** (`03-04`, `03-20`, `03-21`, `03-22`).
- **Assertion patterns (≥ 3):**
  1. Điều hướng URL và trạng thái hiển thị/ẩn form (`toHaveURL`, `toBeVisible({ visible: true|false })`).
  2. Thuộc tính, giá trị và nội dung UI (`toHaveAttribute('type', ...)`, `toHaveValue(...)`, `toContainText(...)`, `toMatch(...)`).
  3. Validation HTML5, sự kiện DOM, focus và quan sát network/dialog (`valueMissing`, `typeMismatch`, `invalidEvent`, `isFocused` / `toBeFocused()`, `requestCount`, `dialogs`).
- **Không regression:** Slice 1 (`03-01–03-04`, `03-20`, `03-21`) và Slice 2 (`03-05–03-08`, `03-19`, `03-22`) giữ nguyên kết quả trên cả 3 browsers; Slice 3 (`03-16`, `03-18`, `03-23`, `03-24`) pass 4/4 trên cả 3 browsers (**12/12**).

## Triage theo ID xuyên browser

| Nhóm | IDs | Raw status (Chromium / Firefox / WebKit) | Business verdict & nguyên nhân |
| --- | --- | --- | --- |
| Slice 1 | `03-03` | Passed / Passed / Passed | **Pass (3/3)** — email rỗng chặn submit bằng `valueMissing` + `invalid`, `requestCount=0`. |
| Slice 1 | `03-20` | Passed / Passed / Skipped | **Pass (2/2)** trên Chromium/Firefox; **Environment issue** trên WebKit (Tab trên form đối chứng giữ focus ở `BODY`). |
| Slice 1 | `03-01`, `03-02`, `03-04`, `03-21` | Failed / Failed / Failed | **Fail SUT (12/12)** — thiếu chỉ báo bước `1/2`, thiếu link quay lại đăng nhập trong `main`, input email dùng `type=text`, thiếu dấu `*` bắt buộc. |
| Slice 2 | `03-05`, `03-19` | Passed / Passed / Passed | **Pass (6/6)** — từ chối email `U` giữ bước 1; xin mã với `A` chuyển sang form reset và hiện OTP demo. |
| Slice 2 | `03-06`, `03-07`, `03-08`, `03-22` | Failed / Failed / Failed | **Fail SUT (12/12)** — OTP 4 chữ số thay vì 6, thiếu chỉ báo bước `2/2`, thiếu ô `Xác nhận mật khẩu mới`, thiếu lỗi inline phía trên nút lấy mã. |
| Slice 3 | `03-16`, `03-18`, `03-23`, `03-24` | Passed / Passed / Passed | **Pass (12/12)** — trường bắt buộc bước 2 chặn đúng target field (`invalid`, `valueMissing`, `isFocused`, `requestCount=0`), ô OTP và mật khẩu mới giữ nguyên mẫu nhập trước submit. |

## Cô lập và bảo mật evidence

- SQLite cô lập `quick_check=ok`, bảng `users` chỉ còn `admin@eshop.com` và `test@eshop.com` sau 48 lượt chạy; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`.
- Quét `results.json` và `test-results/` của cả 3 browsers không phát hiện mật khẩu fixture hay header `Bearer`.

## Checkpoint tiếp theo

- Sẵn sàng commit slice 3 (`tests/playwright/specs/FR-03/fr03-reset.spec.ts`, `fr03.json`, `fr03.ts`, review docs) sau khi người dùng duyệt. Chưa commit và chưa triển khai FR-07.
