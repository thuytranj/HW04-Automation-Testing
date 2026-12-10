# FR-07 — Completion Audit theo HW04 Rubric

**Phạm vi:** `FR-07` (Giỏ hàng — Shopping Cart) · **MSSV:** `23120367` · **Baseline:** `b547b2e9b0226adac6500e82d379fd3136d73d14`

## 1. Đối chiếu Script, Coverage, JSON, Assertion Patterns & Commit History

| Hạng mục | Yêu cầu HW04 / Plan | Trạng thái thực tế | Bằng chứng |
| --- | --- | --- | --- |
| Commit history | Chia slice có ý nghĩa, mỗi commit thêm/sửa `.spec.ts` | **3 commit riêng** (`4/8`–`6/8` mốc toàn bài) | `366cc9f` (slice 1), `0104bb7` (slice 2), `b547b2e` (slice 3) |
| External JSON | Dữ liệu ngoài, ID duy nhất, không hardcode trong spec | **14 rows** (`07-01–07-09`, `07-12`, `07-15–07-18`) | [fr07.json](../../tests/playwright/data/fr07.json) · [fr07.ts](../../tests/playwright/fixtures/fr07.ts) |
| Độ phủ yêu cầu | ≥ 12 ca trực tiếp FR-07 + ca UI đi kèm, 3 browsers | **12 direct FR-07** + **2 FR-23/24** = **14 IDs × 3 = 42 combinations** | [fr07-slice3-review.md](fr07-slice3-review.md) |
| Assertion patterns | ≥ 3 nhóm assertion thực chất | **7 mẫu:** `toHaveURL`, `toHaveCount`, `toBeVisible`, `toContainText`, `toHaveText`, `toBeGreaterThanOrEqual`, `toBe` | `fr07-empty-and-structure.spec.ts`, `fr07-add-and-merge.spec.ts`, `fr07-quantity-total-and-delete.spec.ts` |
| Báo cáo & đối soát | HTML + JSON theo browser, có MSSV & ISO timestamp | **3/3 verified**, `Run by: 23120367`, ISO timestamp, 42 attempts, 90 attachment links | `report:check` trên `2026-12-10T10-19-43-370Z-7f0a73ff` |

## 2. Xác minh Report Provenance (Toàn bộ 86/86 Execution Inputs)

- Lượt final matrix `2026-12-10T10-19-43-370Z-7f0a73ff` ([run.json](../../artifacts/hw04/runs/2026-12-10T10-19-43-370Z-7f0a73ff/run.json)) chạy ngay trước commit `b547b2e` nên manifest ghi `source.revision: 0104bb70e7b7a37403ae07a4c1bbf75e43e81dd4` (`dirty: true`).
- Đã đối chiếu SHA-256 của **toàn bộ 86/86 execution inputs** trong `run.source.inputs` (gồm `backend/`, `frontend-web/`, `frontend-admin/`, runner scripts, lockfiles, `data/`, `fixtures/` và `specs/`): **0 working tree mismatches** và **0 `HEAD` (`b547b2e9b0226adac6500e82d379fd3136d73d14`) mismatches**. Không cần rerun.
- `NO_CREDENTIAL_LEAK_IN_RESULTS_JSON` trên cả 3 browser; `PRAGMA quick_check = ok` trên SQLite cô lập; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`. Đã dọn `node_modules` trong `artifacts/hw04/sut/2026-12-10T10-19-43-370Z-7f0a73ff` (còn `724K`).

## 3. Đánh giá Target Feasibility cho 4 ca phụ thuộc & phân biệt lỗi `07-15` / `07-16`

| ID | Target checkpoint | Trạng thái | Gate / Bằng chứng runtime & source |
| --- | --- | --- | --- |
| `07-10` | Giảm số lượng `2` → `1` bằng nút `−` | **Blocked (Prerequisite-limited)** | Thiếu cả hai tiền điều kiện ở target: (1) giỏ thiếu nút `−` (`07-09` xác nhận thiếu cụm `+/-`), và (2) không thiết lập được 1 dòng số lượng `2` từ trang chủ (`07-06` tạo 2 dòng) trong khi `ProductDetail.jsx` bỏ qua lần bấm đầu. |
| `07-11` | Chính sách biên số lượng tối thiểu `1` khi bấm `−` | **Blocked (Prerequisite-limited)** | Thiếu nút `−` trên dòng giỏ hàng để kiểm chứng biên `1` (không tự xóa khi chưa xác nhận và không về `0`/âm). |
| `07-13` | Xác nhận xóa 1 trong 2 dòng giữ dòng còn lại | **Blocked (Prerequisite-limited)** | `07-12` đã xác nhận bấm `Xóa` xóa ngay lập tức mà không có native/DOM dialog xác nhận, nên không có nhánh chấp thuận để kiểm chứng hành vi sau xác nhận. |
| `07-14` | Xác nhận xóa dòng cuối chuyển sang empty state | **Blocked (Prerequisite-limited)** | Tương tự `07-13`: thiếu dialog xác nhận thực sự để đi qua nhánh chấp thuận (trạng thái empty state đã được kiểm trực tiếp ở `07-01` và `07-02`). |

**Phân biệt hai lỗi wording/label ở Slice 3:**
- **`07-15` (Label vs Calculation):** Phép tính tổng `4.000.000 + 6.000.000 = 10.000.000 ₫` của SUT là **chính xác** (vượt kiểm tra giá trị tiền). Lỗi thuộc riêng **nhãn hiển thị**: SUT dùng `"Tổng tạm tính"` thay vì nhãn bắt buộc chính xác `"Tổng cộng"` theo SRS FR-07.
- **`07-16` (Wording vs Navigation):** Liên kết quay về `/` khi giỏ có hàng điều hướng được về trang chủ, nhưng **nhãn hành động** bị sai thành `"← Mua tiếp"` thay vì `"Tiếp tục mua sắm"` theo SRS FR-07.

## 4. Draft Defect Reports (9 Defects Deduplicated — Chưa publish GitHub Issues)

Bằng chứng chính từ lượt `2026-12-10T10-19-43-370Z-7f0a73ff` (`artifacts/hw04/runs/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/<browser>/test-results/`). Toàn bộ 9 defect tái lập đồng nhất trên Chromium, Firefox và WebKit.

- **DEF-FR07-01** (`07-02` · FR-07, FR-24 · **Low**): Giỏ hàng trống thiếu hình minh họa hoặc icon.
  - *Repro*: Mở `/cart` trong guest context mới (giỏ rỗng).
  - *Expected vs Observed*: SRS yêu cầu giỏ trống có hình minh họa/icon đi kèm thông báo; thực tế `emptyStateContainer` chỉ có heading `"Giỏ hàng của bạn đang trống"` và link `"Tiếp tục mua sắm"` (`0` phần tử `img`/`svg`).
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-empty-and-struc-25a66-splays-illustration-or-icon-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-02** (`07-04` · FR-07 · **Low**): Bảng giỏ hàng đặt tên cột 2 là `"Giá"` thay vì `"Đơn giá"`.
  - *Repro*: Thêm `Bàn phím cơ Keychron Q1` từ `/` -> mở `/cart` qua navbar -> đọc `thead th`.
  - *Expected vs Observed*: 5 cột đúng thứ tự `["Sản phẩm", "Đơn giá", "Số lượng", "Thành tiền", "Thao tác"]`; thực tế cột 2 là `"Giá"`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-empty-and-struc-54db8-equired-five-column-headers-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-03** (`07-18` · FR-23 · **Low**): Trang `/cart` thiếu breadcrumb điều hướng trang con.
  - *Repro*: Từ `/`, bấm link `Giỏ hàng` trên navbar để vào `/cart`.
  - *Expected vs Observed*: SRS FR-23 yêu cầu breadcrumb ở các trang con (Giỏ hàng, Thanh toán, Chi tiết sản phẩm); thực tế không có breadcrumb trong `main`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-empty-and-struc-7ca2c-e-breadcrumb-outside-navbar-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-04** *(Deduplicated `DEF-FR07-MERGE`: `07-06`, `07-08` · FR-07 · **High**)*: Thêm cùng sản phẩm tạo dòng mới thay vì gộp và cộng dồn số lượng.
  - *Repro*: (a) Thêm `Keychron Q1` 2 lần liên tiếp rồi mở `/cart`; (b) Thêm lần lượt `Keychron Q1`, `AirPods Pro 2`, `Keychron Q1` rồi mở `/cart`.
  - *Expected vs Observed*: Gộp thành 1 dòng `Keychron Q1` với số lượng `2` và thành tiền `8.000.000 ₫`; thực tế `CartContext.jsx` (`addToCart`) nối phần tử mới vào mảng `cart`, tạo `2` dòng `Keychron Q1` (`qty=1` mỗi dòng) ở `07-06` và `3` dòng ở `07-08`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-add-and-merge-0-4b7d9-nto-one-row-with-quantity-2-chromium/test-failed-1.png` và `.../FR-07-fr07-add-and-merge-0-48244-e-product-into-existing-row-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-05** (`07-17` · FR-23, FR-24 · **Medium**): Link `Giỏ hàng` trên navbar thiếu badge số lượng sau khi thêm sản phẩm.
  - *Repro*: Ở `/` (giỏ rỗng), thêm `Keychron Q1` và `AirPods Pro 2` -> quan sát link `Giỏ hàng` trên navbar.
  - *Expected vs Observed*: Hiển thị badge số lượng `2`; thực tế text vẫn là `"Giỏ hàng"` không có badge.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-add-and-merge-0-514c5-ty-badge-after-adding-items-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-06** (`07-09` · FR-07 · **High**): Dòng sản phẩm trong giỏ thiếu nút `+`/`−` để chỉnh số lượng.
  - *Repro*: Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> kiểm tra ô `Số lượng`.
  - *Expected vs Observed*: Có nút `+`/`−` chỉnh số lượng trực tiếp trong giỏ; thực tế chỉ hiển thị số thuần `"1"`, thiếu nút `+` (và `−`), đồng thời chặn `07-10`/`07-11`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-quantity-total--99a16-ulates-line-and-cart-totals-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-07** (`07-12` · FR-07, FR-24 · **High**): Bấm `Xóa` xóa ngay sản phẩm khỏi giỏ mà không có dialog xác nhận.
  - *Repro*: Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> bấm `Xóa` tại dòng `Keychron Q1`.
  - *Expected vs Observed*: Xuất hiện dialog xác nhận trước khi xóa (hủy phải giữ nguyên 2 dòng và tổng `10.000.000 ₫`); thực tế không có native `dialog` hay DOM modal, dòng bị xóa ngay lập tức và tổng còn `6.000.000 ₫` (đồng thời chặn `07-13`/`07-14`).
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-quantity-total--d5b1a-nd-canceling-preserves-item-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-08** (`07-15` · FR-07 · **Low**): Nhãn tổng tiền hiển thị `"Tổng tạm tính"` thay vì `"Tổng cộng"`.
  - *Repro*: Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> đọc vùng tổng tiền.
  - *Expected vs Observed*: Nhãn chính xác `"Tổng cộng"` (giá trị `10.000.000 ₫` đúng); thực tế hiển thị `"Tổng tạm tính: 10.000.000 ₫"`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-quantity-total--f1bc2--formatted-sum-of-two-items-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR07-09** (`07-16` · FR-07 · **Low**): Giỏ hàng có sản phẩm dùng nhãn `"← Mua tiếp"` thay vì `"Tiếp tục mua sắm"`.
  - *Repro*: Thêm `Keychron Q1` -> mở `/cart` -> tìm link/nút `"Tiếp tục mua sắm"` trong `main`.
  - *Expected vs Observed*: Nhãn `"Tiếp tục mua sắm"` dẫn về `/`; thực tế link về `/` mang nhãn `"← Mua tiếp"`.
  - *Evidence*: `.../chromium/test-results/FR-07-fr07-quantity-total--8ffc8-ping-action-returns-to-home-chromium/test-failed-1.png` (+ `trace.zip`).
