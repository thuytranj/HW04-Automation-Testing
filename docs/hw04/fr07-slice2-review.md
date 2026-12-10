# FR-07 — Review Slice 2 (Matrix 3 Browsers · 30 Combinations)

## 1. Kết quả kiểm tra human review trước khi chạy

- **Assertion masking (`07-06`/`07-08`):** Không có masking. `07-06` và `07-08` kiểm độc lập tổng số dòng (`ui.cartRows`) và số dòng theo sản phẩm (`cartRowsByProduct`) bằng `expect.soft`; khi `matchingRows(A)` = 2 (chưa gộp), chỉ bỏ qua đọc `cells.nth(2)`/`nth(3)` của chính dòng chưa gộp để tránh strict-mode error, trong khi `07-08` vẫn kiểm đầy đủ dòng `B` và `totalAmount` (`14.000.000 ₫`).
- **Price parsing:** `Number(price).toLocaleString() + " ₫"` dưới `locale: vi-VN` cho chuỗi `"4.000.000 ₫"`, `"6.000.000 ₫"`, `"14.000.000 ₫"` đồng nhất trên cả 3 trình duyệt.
- **Badge locator (`07-17`):** Đã nâng cấp từ `toContainText("2")` lên `toHaveText(/(?:^|\D)2(?:\D|$)/)` để tránh false-pass với `12`/`20`/`21` và xác minh lại trên Chromium (`2026-12-10T10-09-42-092Z-277ef390`: **4 passed / 6 failed SUT**).

## 2. Triage 4 Firefox timeouts ở lượt `f9c9c1b8` (kiểm từng trace riêng)

| ID | Thời gian `newPage` / setup | Trạng thái trong body | Nguyên nhân gốc |
| --- | --- | --- | --- |
| `07-03` | `newPage` `24.1s` + `goto` `6.6s` | `cartHeading` & `link` visible; hết `30s` khi `link.click()` | **Environment issue** (khởi tạo `newPage` chậm chiếm hết ngân sách 30s). |
| `07-04` | `newPage` `13.8s` | Đã vào `expect(cartHeaders).toHaveText(...)` gặp `Giá` vs `Đơn giá`; vòng retry 5s chạm trần `30s` | **SUT defect (`07-04`)** kết hợp `newPage` chậm chạm trần 30s. |
| `07-17` | `browser` `27.3s`, `newPage` `13.9s` | Đã chạy `add A/B` và vào `expect(navCartLink)` (thiếu badge); chạm trần `30s` ở `+59.5s` | **SUT defect (`07-17`)** kết hợp `newPage` chậm chạm trần 30s. |
| `07-18` | `newPage` `30.0s` | Chưa vào test body (`Test timeout of 30000ms exceeded while setting up "page"`, `@MachCheckInListener TimedOut`) | **Environment issue** (Firefox `plugin-container.app` IPC timeout). |

*(Không rerun Firefox liên tục; giữ toàn bộ revalidation Firefox cho lượt final FR-07 matrix).*

## 2. Kết quả 30 combinations (10 IDs × 3 browsers)

- **Lượt chạy cùng bộ input SHA-256 (85/85 inputs trùng khớp hoàn toàn, `revMatch: true`, `dirtyMatch: true`):**
  - **Chromium:** `2026-12-09T17-36-31-627Z-57cfda5f` ([manifest](../../artifacts/hw04/runs/2026-12-09T17-36-31-627Z-57cfda5f/run.json)) — **4 passed / 6 failed (SUT)**.
  - **Firefox:** `2026-12-09T17-47-57-084Z-f9c9c1b8` ([manifest](../../artifacts/hw04/runs/2026-12-09T17-47-57-084Z-f9c9c1b8/run.json)) — **3 passed / 3 failed (SUT) / 4 timedOut 30s** (`07-17`, `07-03`, `07-04`, `07-18`; log `07-18` ghi `@MachCheckInListener TimedOut` khi tạo `newPage`, cùng dạng transient environment issue trên macOS Firefox). *(Lượt Firefox `6ca9b542` trước đó bị chặn ngay ở preflight launch 15s trước khi tạo SUT).*
  - **WebKit:** `2026-12-09T17-58-02-542Z-7f1e4095` ([manifest](../../artifacts/hw04/runs/2026-12-09T17-58-02-542Z-7f1e4095/run.json)) — **4 passed / 6 failed (SUT)**.

| ID | Slice | Chromium (`57cfda5f`) | Firefox (`f9c9c1b8`) | WebKit (`7f1e4095`) | Phân loại & ghi chú |
| --- | --- | --- | --- | --- | --- |
| `07-01` | 1 | **Passed** | **Passed** | **Passed** | Giỏ trống rõ nghĩa, 0 dòng. |
| `07-02` | 1 | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Thiếu minh họa/icon trong `emptyStateContainer`. |
| `07-03` | 1 | **Passed** | **TimedOut (30s)** *(Env)* | **Passed** | Đã xác nhận Pass ở `74891c36`; `f9c9c1b8` gặp transient env timeout. |
| `07-04` | 1 | **Failed (SUT)** | **TimedOut (30s)** *(Env)* | **Failed (SUT)** | Cột 2 là `Giá` thay `Đơn giá` (xác nhận ở `74891c36`/`57cfda5f`/`7f1e4095`). |
| `07-18` | 1 | **Failed (SUT)** | **TimedOut (30s)** *(Env)* | **Failed (SUT)** | Thiếu breadcrumb trong `main` (`f9c9c1b8` timeout ngay ở `newPage` `@MachCheckInListener TimedOut`). |
| `07-05` | 2 | **Passed** | **Passed** | **Passed** | 1 dòng A, qty 1, `4.000.000 ₫`. |
| `07-06` | 2 | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Thêm A 2 lần tạo 2 dòng (xem `DEF-FR07-MERGE`). |
| `07-07` | 2 | **Passed** | **Passed** | **Passed** | A+B tạo 2 dòng đúng giá và số lượng. |
| `07-08` | 2 | **Failed (SUT)** | **Failed (SUT)** | **Failed (SUT)** | Thêm A-B-A tạo 3 dòng thay vì 2 dòng (`DEF-FR07-MERGE`); tổng `14.000.000 ₫` đúng. |
| `07-17` | 2 | **Failed (SUT)** | **TimedOut (30s)** *(Env)* | **Failed (SUT)** | Navbar `Giỏ hàng` thiếu badge `2` trên Chromium/WebKit; Firefox gặp transient timeout. |

## 3. Gộp lỗi trùng root cause (Deduplication)

- **`DEF-FR07-MERGE` (`07-06` & `07-08`):** Cả hai ca đều fail do cùng một nguyên nhân gốc tại `frontend-web/src/context/CartContext.jsx` (hàm `addToCart` nối phần tử mới `setCart([...cart, { ...product, quantity }])` mà không kiểm tra trùng `product.id` để cộng dồn `quantity`). Gộp thành 1 defect duy nhất cho báo cáo lỗi.

## 4. Đối soát, cô lập & vệ sinh

- `report:check` xác nhận **1/1 report** trên từng lượt (`57cfda5f`, `f9c9c1b8`, `7f1e4095`), mỗi report có đủ **10 caseIds**, **10 attempts**, tiêu đề hiển thị `Run by: 23120367` và ISO timestamp thực.
- `NO_CREDENTIAL_LEAK_IN_RESULTS_JSON` trên cả 3 browser; `PRAGMA quick_check = ok` trên SQLite cô lập của cả 3 lượt; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`.
- Đã dọn `node_modules` trong bản sao SUT của `57cfda5f`, `f9c9c1b8` và `7f1e4095` (mỗi bản sao còn `724K`).

## 5. Bước tiếp theo

- **Chờ duyệt:** Commit **FR-07 Slice 2** (`5/8`) với `tests/playwright/data/fr07.json`, `tests/playwright/fixtures/fr07.ts`, `tests/playwright/specs/FR-07/fr07-add-and-merge.spec.ts` và tài liệu review, sau đó triển khai **FR-07 Slice 3** (`07-09`, `07-12`, `07-15`, `07-16`). Chưa commit, chưa push.
