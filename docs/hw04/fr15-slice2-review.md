# FR-15 — Review Slice 2 (Matrix 3 Browsers · 33 Combinations)

## 1. Kết quả rà soát trước khi chạy Firefox/WebKit

- **`observeProductPostSubmission` synchronization:** Gắn `invalid` listener trên `targetField` và `response`/`dialog` listener trên `page` trước `submitBtn.click()`, sau đó đợi `networkidle` rồi dọn listener trong `finally` — không có race condition hay sleep cố định.
- **Persisted value `15-07`:** `POST /api/products` với `price: ""` lưu bản ghi với `price: ""` trong SQLite; spec kiểm cả `rejectedByClient || rejectedByServer` (`false`) và `owned.length === 0` (`1`) nên bắt chính xác ghi ngoài ý muốn. Giữ nguyên script để bảo toàn SHA-256 execution inputs với Chromium `8f9b7836`.
- **Gộp lỗi trùng root cause (`15-07`, `15-08`, `15-09`):** Cả ba ca đều fail do cùng một nguyên nhân gốc (**`DEF-FR15-PRICE-VALIDATION`**): ô `Giá tiền` trong `frontend-admin/src/App.jsx` thiếu `required` và `min` (> 0), đồng thời `POST /api/products` trong `backend/server.js` không kiểm tra giá dương bắt buộc trước khi `INSERT`.

## 2. Kết quả 33 combinations (11 IDs × 3 browsers)

- **Lượt chạy cùng bộ 90/90 input SHA-256 (`revMatch: true`, `dirtyMatch: true`, `locale: vi-VN`, revision `894f86affbffb1db57ca3f8ba5a1f8e2dccf4f27` dirty):**
  - **Chromium (`2026-12-10T13-04-53-433Z-8f9b7836`):** **7 passed / 4 failed (SUT)** (`16.2s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T13-04-53-433Z-8f9b7836/run.json)
  - **Firefox (`2026-12-10T13-07-45-261Z-5ab84a0d`):** **7 passed / 4 failed (SUT)** (`42.8s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T13-07-45-261Z-5ab84a0d/run.json)
  - **WebKit (`2026-12-10T13-09-15-510Z-74d52236`):** **7 passed / 4 failed (SUT)** (`29.9s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T13-09-15-510Z-74d52236/run.json)
- **Tổng hợp:** **21 passed** (`15-01`–`15-05`, `15-10`, `15-11` × 3 browsers), **12 failed (SUT)** (`15-06`–`15-09` × 3 browsers), 0 timeout, 0 blocked.
- **Đối soát, cô lập & cleanup:** `report:check` đạt **1/1 report** trên từng lượt (`11 caseIds`, `11 attempts`, `12 attachmentLinks`, `Run by: 23120367` và ISO timestamp thực). `PRAGMA quick_check = ok` và bảng `products` chỉ còn đúng 5 seed products `1`–`5`; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`; `RESULTS_JSON_CLEAN`. Đã dọn `node_modules` trong `5ab84a0d` và `74d52236` (mỗi bản sao còn `724K`). Giữ raw `trace.zip` riêng tư trong `artifacts/hw04/`.

## 3. Bước tiếp theo

- **Chờ duyệt:** Commit **FR-15 Slice 2** (`8/8`) với `tests/playwright/data/fr15.json`, `tests/playwright/fixtures/fr15.ts`, `tests/playwright/specs/FR-15/fr15-validation-and-category.spec.ts` và `docs/hw04/fr15-slice2-review.md`, sau đó triển khai **FR-15 Slice 3** (`15-12`–`15-15`). Chưa commit.
