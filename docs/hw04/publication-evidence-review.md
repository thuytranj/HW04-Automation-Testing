# Publication-Safe Evidence Review (`reports/hw04/`)

**MSSV:** `23120367` · **Locale:** `vi-VN` · **Trạng thái:** Đã export & xác minh cục bộ; **chưa commit public reports, chưa push, chưa publish GitHub Issues**.

## 1. Nguồn & Provenance của 9 HTML Reports

Toàn bộ bản gốc trong `artifacts/hw04/runs/` được giữ nguyên không chỉnh sửa. Các bản công khai trong `reports/hw04/` được export từ 3 approved final runs:

| Feature | Approved Run ID | Committed Baseline | Browsers | Passed / Failed / Skipped (per browser) |
| --- | --- | --- | --- | --- |
| `FR-03` | `2026-12-09T04-05-16-973Z-5fb75878` | `c7b0e9d` | `chromium`, `firefox`, `webkit` | `8/8/0`, `8/8/0`, `7/8/1` |
| `FR-07` | `2026-12-10T10-19-43-370Z-7f0a73ff` | `b547b2e` | `chromium`, `firefox`, `webkit` | `4/10/0`, `4/10/0`, `4/10/0` |
| `FR-15` | `2026-12-10T13-44-57-529Z-baf876d0` | `e9b6569` | `chromium`, `firefox`, `webkit` | `8/7/0`, `8/7/0`, `8/7/0` |

Chi tiết từng report, `startedAt` ISO timestamp và SHA-256 của `index.html` được ghi trong [publication-manifest.json](../../reports/hw04/publication-manifest.json).

## 2. Redaction & Omission đã áp dụng

1. **Loại bỏ raw trace archives & trace viewer khỏi bản công khai:**
   - Đã loại toàn bộ **75** tệp `html/data/*.zip` (`24` FR-03 + `30` FR-07 + `21` FR-15) và **9** thư mục `html/trace/`. Raw `trace.zip` vẫn được giữ riêng tư trong `artifacts/hw04/runs/`.
   - Trong dữ liệu nhúng của `html/index.html` và `results.json`, mọi attachment `trace` (`application/zip`) được thay bằng ghi chú `trace (omitted - private)` (`text/plain`) để không để lại liên kết hỏng.
2. **Ẩn đường dẫn máy cục bộ:**
   - Thay thế `/Users/thuytran/Workspace/HW04-Automation-Testing` → `<workspace>` và `/Users/thuytran` → `<home>` trong `run.json`, `results.json` và JSON nhúng của `html/index.html`.
3. **Kiểm tra credential / JWT / dữ liệu riêng tư:**
   - Quét toàn bộ HTML, JSON nhúng, `results.json` và tệp `.md` error-context: **0 JWT** (`eyJ...`), **0 `Bearer` token**, **0 mật khẩu thật** (chỉ có email tổng hợp `@example.test`, tên biến môi trường và tài khoản seed demo `admin@eshop.com`).
   - Giữ nguyên ảnh chụp lỗi `.png` (`6`×3 FR-03 + `8`×3 FR-07 + `7`×3 FR-15 = **63 PNG**) và ngữ cảnh `.md` (**75 MD**).

## 3. Xác minh sau Export

- **`report:check` (3/3 runs · 9/9 reports):** Đạt **100%** — tổng **135 attempts**, **150 attachment links** hợp lệ, đúng `Run by: 23120367` và ISO timestamp từng lượt.
- **Render thực tế trong Chromium headless:** Đạt **9/9** — `0 pageErrors`, hiển thị `Run by: 23120367`, tên feature và ISO timestamp trên cả 9 report.
- **Secret scanning (`gitleaks dir --no-banner reports/hw04`):** Quét 6.45 MB; **0 real leaks**. Có 6 cảnh báo `generic-api-key` là **false positive** trên mã băm SHA-256 hệ 16 của `AuthContext.jsx` và `ForgotPassword.jsx` trong `run.json`.
- **Kiểm tra đường dẫn máy cục bộ & trace `.zip`:** `0` đường dẫn `/Users/thuytran`, `0` tệp `.zip` và `0` thư mục `trace/` trong `reports/hw04/`.

## 4. Bước kế tiếp chờ phê duyệt

- Người dùng rà soát [publication-manifest.json](../../reports/hw04/publication-manifest.json) và tài liệu này trước khi cho phép commit `reports/hw04/`, viết báo cáo tổng hợp/AI Critique/AI Audit export hoặc publish GitHub Issues.
