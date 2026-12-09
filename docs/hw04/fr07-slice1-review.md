# FR-07 — Review Slice 1 (Chromium + Matrix 3 Browsers)

## 1. Kết quả hợp nhất 3 browsers (Chromium/WebKit `e54fdc08` + Firefox rerun `74891c36`)

- **Before-evidence (giữ nguyên):** Lượt 3-browser `2026-12-09T16-45-09-096Z-e54fdc08` ([manifest](../../artifacts/hw04/runs/2026-12-09T16-45-09-096Z-e54fdc08/run.json)) cho kết quả Chromium (`2 passed / 3 failed`), WebKit (`2 passed / 3 failed`), Firefox (`1 passed / 3 failed / 1 timedOut 30s` ở `07-03`).
- **After-evidence (Firefox rerun):** Lượt Firefox `2026-12-09T17-20-05-683Z-74891c36` ([manifest](../../artifacts/hw04/runs/2026-12-09T17-20-05-683Z-74891c36/run.json)) đạt **2 passed (`07-01`, `07-03`) / 3 failed (`07-02`, `07-04`, `07-18`)** trong `55.0s`.
- **Đối chiếu provenance:** So sánh `run.json` giữa `74891c36` và `e54fdc08`: `revMatch: true`, `dirtyMatch: true`, **84/84 input SHA-256 hashes trùng khớp hoàn toàn** (`diff: []`), `locale: vi-VN`.
- **Kiểm tra nền & đối soát:** `typecheck` qua, `check:runner` đạt **33/33**. `report:check` xác nhận **3/3 reports** ở `e54fdc08` và **1/1 report** ở `74891c36` (`Functional tests · FR-07 · firefox · Run by: 23120367 · 2026-12-09T17:20:22.429Z`, `5 caseIds`, `5 attempts`, `9 attachmentLinks`). `results.json` không lộ credentials/token (`NO_CREDENTIAL_LEAK_IN_RESULTS_JSON`). `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`. Đã dọn `node_modules` trong bản sao SUT `74891c36` (còn `724K`).

### Bảng tổng hợp 15 combinations (5 IDs × 3 browsers)

| ID | Chromium (`e54fdc08`) | Firefox (`74891c36` rerun) | WebKit (`e54fdc08`) | Nhận xét & bằng chứng |
| --- | --- | --- | --- | --- |
| `07-01` | **Passed** | **Passed** | **Passed** | Giỏ trống có thông báo rõ nghĩa, `tbody tr` = 0 trên cả 3 browser. |
| `07-02` | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Thiếu hình minh họa/icon hiển thị trong `emptyStateContainer` trên cả 3 browser. |
| `07-03` | **Passed** | **Passed** | **Passed** | `Tiếp tục mua sắm` điều hướng về `/` và thấy danh sách sản phẩm trên cả 3 browser. (Lượt trước `e54fdc08` trên Firefox gặp transient environment issue `newPage`/`context` stall 29.4s). |
| `07-04` | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Cột 2 là `Giá` thay vì `Đơn giá` theo SRS trên cả 3 browser. |
| `07-18` | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Không tìm thấy breadcrumb trong `main` trên `/cart` ở cả 3 browser. |

**Tổng hợp sau rerun:** **6 passed (`07-01`, `07-03` × 3 browsers), 9 failed (SUT) (`07-02`, `07-04`, `07-18` × 3 browsers), 0 blocked, 0 skipped** — đồng nhất 100% trên cả 3 trình duyệt.

## 2. Lượt Chromium ban đầu (`2026-12-09T16-38-07-333Z-fdc60fee`)

- Lượt đầu trên Chromium đạt **2 passed / 3 failed**, `report:check` **1/1**, `PRAGMA quick_check = ok`, `node_modules` đã dọn còn `724K`.

## 3. Phân tích nguyên nhân `07-03/Firefox` & đề xuất

- **Bằng chứng before (`2026-12-09T16-45-09-096Z-e54fdc08`):** `test.trace` và `1-trace.network` xác nhận `/cart` trả HTTP 200, React mount `Cart`, `cartHeading` và link `Tiếp tục mua sắm` đều visible (`0.25s`), nhưng fixture `context` (`11.5s`) + `newPage` (`17.9s`) + `goto` (`8.4s`) đã chiếm gần toàn bộ ngân sách 30s trước khi `link.click()` hoàn tất.
- **Bằng chứng tái lập (`2026-12-09T17-06-18-275Z-repro-0703-ff`):** Chạy riêng `07-03` trên Firefox 3 lần liên tiếp với SUT cô lập đạt **3/3 Passed** (`7585ms`, `6942ms`, `5504ms`), đã dọn `node_modules` bản sao SUT (còn `724K`).
- **Phân loại:** **Transient environment issue** (Firefox headless `newPage`/`context` initialization stall trong phiên `e54fdc08`; không quy kết `CFFIXED_USER_HOME` làm nguyên nhân gốc khi chưa có bằng chứng đối chứng). Không phải lỗi SUT (`Cart.jsx` `<Link to="/">` hoạt động bình thường) và không phải lỗi locator/SPA readiness.
- **Kết quả sau rerun (`2026-12-09T17-20-05-683Z-74891c36`):** Giữ nguyên script `fr07-empty-and-structure.spec.ts`; rerun toàn bộ 5 IDs trên Firefox đạt **2 passed / 3 failed (SUT)**, trùng khớp 84/84 input SHA-256 với `e54fdc08`. Chờ người dùng duyệt **commit Slice 1 (`4/8`)** và cho phép triển khai **Slice 2**.
