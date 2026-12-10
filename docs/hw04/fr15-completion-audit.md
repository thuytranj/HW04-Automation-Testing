# FR-15 — Completion Audit theo HW04 Rubric & Tổng hợp 3 Features

**Phạm vi:** `FR-15` (Quản lý sản phẩm — Admin Product CRUD) · **MSSV:** `23120367` · **Baseline:** `e9b6569c29c9731438e3449c4707a6306e2379dc`

## 1. Đối chiếu Script, Coverage, JSON, Assertion Patterns & Commit History (FR-15)

| Hạng mục | Yêu cầu HW04 / Plan | Trạng thái thực tế | Bằng chứng |
| --- | --- | --- | --- |
| Commit history | Chia slice có ý nghĩa, mỗi commit thêm/sửa `.spec.ts` | **3 commit riêng** (`7/8`–`9/8` mốc toàn bài) | `894f86a` (slice 1), `21bf73b` (slice 2), `e9b6569` (slice 3) |
| External JSON | Dữ liệu ngoài, ID duy nhất, không hardcode trong spec | **15 rows** (`15-01`–`15-15`) | [fr15.json](../../tests/playwright/data/fr15.json) · [fr15.ts](../../tests/playwright/fixtures/fr15.ts) |
| Độ phủ yêu cầu | ≥ 12 ca trực tiếp FR-15, 3 browsers | **15 direct FR-15 × 3 = 45 combinations** | [fr15-slice3-review.md](fr15-slice3-review.md) |
| Assertion patterns | ≥ 3 nhóm assertion thực chất | **6 mẫu:** `toHaveCount`, `toHaveText`, `toContainText`, `toHaveValue`, `toHaveLength`, `toBe` | `fr15-list-and-create.spec.ts`, `fr15-validation-and-category.spec.ts`, `fr15-edit-and-delete.spec.ts` |
| Báo cáo & đối soát | HTML + JSON theo browser, có MSSV & ISO timestamp | **3/3 verified**, `Run by: 23120367`, ISO timestamp, 45 attempts, 63 attachment links | `report:check` trên `2026-12-10T13-44-57-529Z-baf876d0` |

## 2. Xác minh Report Provenance (Toàn bộ 91/91 Execution Inputs)

- Lượt final matrix `2026-12-10T13-44-57-529Z-baf876d0` ([run.json](../../artifacts/hw04/runs/2026-12-10T13-44-57-529Z-baf876d0/run.json)) chạy ngay trước commit `e9b6569` nên manifest ghi `source.revision: 21bf73bdacb3d75f190d48c8b19d6b54c0d360c6` (`dirty: true`).
- Đã đối chiếu SHA-256 của **toàn bộ 91/91 execution inputs** trong `run.source.inputs` (gồm `backend/`, `frontend-web/`, `frontend-admin/`, runner scripts, lockfiles, `data/`, `fixtures/` và `specs/`): **0 working tree mismatches** và **0 `HEAD` (`e9b6569c29c9731438e3449c4707a6306e2379dc`) mismatches**. Không cần rerun.
- `RESULTS_JSON_CLEAN` trên cả 3 browser; `PRAGMA quick_check = ok` và bảng `products` chỉ còn đúng 5 sản phẩm seed (`1`–`5`); `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`; đã dọn `node_modules` trong `baf876d0` (còn `724K`). Giữ raw `trace.zip` riêng tư trong `artifacts/hw04/`.

## 3. Đánh giá Target Feasibility cho `15-16` và `15-S01`–`15-S03`

| ID | Nội dung kiểm | Phân loại | Phân biệt Blocked vs Feasible nhưng ngoài scope |
| --- | --- | --- | --- |
| `15-16` | Hủy sửa bản nháp (`Hủy sửa`) | **Feasible · Out of SRS scope** | Nút `Hủy sửa` hoạt động trên `App.jsx` (dòng 548–565), nhưng là chi tiết triển khai UI không được quy định trong SRS FR-15 nên giữ ngoài chỉ tiêu chính. |
| `15-S01` | Không có danh mục hợp lệ khi tạo sản phẩm | **Blocked / Out of UI scope** | Cần fixture xóa hết danh mục seed, xung đột với quy tắc bảo toàn seed snapshot của suite UI chung; giữ ở nhóm bổ trợ. |
| `15-S02` | API contract validation với JWT admin | **Feasible · Out of UI scope** | Kiểm trực tiếp qua API (`category_id` thiếu/không tồn tại, giá không biểu diễn số), giữ ở nhóm bổ trợ ngoài chỉ tiêu UI. |
| `15-S03` | Kiểm tra phân quyền FR-12 trên API ghi sản phẩm | **Feasible · Out of UI scope** | `POST/PUT/DELETE /api/products` (`server.js` dòng 167–196) thiếu middleware `authenticateToken` / `role === 'admin'`; kiểm qua review tĩnh & API bổ trợ theo FR-12. |

## 4. Draft Defect Reports (3 Defects Deduplicated — Chưa publish GitHub Issues)

Bằng chứng chính từ lượt `2026-12-10T13-44-57-529Z-baf876d0` (`artifacts/hw04/runs/2026-12-10T13-44-57-529Z-baf876d0/FR-15/<browser>/test-results/`). Toàn bộ 3 defect tái lập đồng nhất trên Chromium, Firefox và WebKit.

- **DEF-FR15-01** *(Deduplicated `DEF-FR15-NAME-LENGTH`: `15-06` · FR-15 · **Medium**)*: Tên sản phẩm vượt 255 ký tự không bị chặn ở UI và được lưu vào DB.
  - *Repro*: Đăng nhập Admin -> tab **Sản phẩm** -> nhập tên 255 ký tự rồi gõ thêm `'X'` (256 ký tự), điền giá `120000` -> bấm **Lưu sản phẩm**.
  - *Expected vs Observed*: Ngăn nhập quá 255 hoặc từ chối khi lưu; thực tế `App.jsx` (dòng 491–499) thiếu `maxLength={255}` và `POST /api/products` (`server.js` dòng 167–177) lưu thành công tên dài `256` ký tự.
  - *Evidence*: `.../chromium/test-results/FR-15-fr15-list-and-create-69375-input-or-rejected-on-submit-chromium/test-failed-1.png` (+ `trace.zip` private).
- **DEF-FR15-02** *(Deduplicated `DEF-FR15-PRICE-VALIDATION`: `15-07`, `15-08`, `15-09`, `15-14` · FR-15 · **High**)*: Thiếu kiểm tra giá dương bắt buộc khi thêm mới (`""`, `0`, `-1`) và khi sửa (`0`).
  - *Repro*: Ở form **Sản phẩm**, (a) thêm mới với giá rỗng `""`, `0`, hoặc `-1`; (b) sửa sản phẩm `P` từ `120000` về `0` -> bấm **Lưu sản phẩm**.
  - *Expected vs Observed*: Từ chối giá rỗng/0/âm và không ghi vào DB; thực tế `App.jsx` (dòng 500–508) thiếu `required`/`min` và `POST`/`PUT /api/products` (`server.js` dòng 167–189) trả HTTP `200`, ghi giá trị không hợp lệ vào SQLite.
  - *Evidence*: `.../chromium/test-results/FR-15-fr15-validation-and--cab8b-ected-and-creates-no-record-chromium/test-failed-1.png` (`15-07`), `.../FR-15-fr15-validation-and--c8ab4-ected-and-creates-no-record-chromium/test-failed-1.png` (`15-08`), `.../FR-15-fr15-validation-and--eebd2-ected-and-creates-no-record-chromium/test-failed-1.png` (`15-09`), `.../FR-15-fr15-edit-and-delete-0e7cb-nd-preserves-original-price-chromium/test-failed-1.png` (`15-14`).
- **DEF-FR15-03** *(Deduplicated `DEF-FR15-UI-STATE-UPDATE`: `15-12`, `15-13` · FR-15 · **High**)*: Sau khi sửa sản phẩm, state UI giữ giá cũ của sản phẩm đích và ghi đè tên mọi sản phẩm khác (lỗi state UI, không phải hỏng DB).
  - *Repro*: Có `P` (`120000`) và `Q` (`210000`). Sửa `P` thành `P′` (`150000`) -> bấm **Lưu sản phẩm** -> quan sát bảng ngay sau lưu (trước reload), sau đó reload và đọc lại API.
  - *Expected vs Observed*: Ngay sau lưu, chỉ `P` đổi tên và giá mới, `Q` giữ nguyên; thực tế `App.jsx` (dòng 108–115) chạy `fakeMassUpdatedProducts` giữ giá cũ `120000 ₫` ở `P` và đổi tên `Q` thành tên mới của `P` trên UI. Sau reload & API readback (`server.js` dòng 182 `WHERE id = ?`), SQLite lưu đúng `P′` và giữ nguyên `Q`.
  - *Evidence*: `.../chromium/test-results/FR-15-fr15-edit-and-delete-d5dce--reload-and-persists-fields-chromium/test-failed-1.png` (`15-12`) và `.../FR-15-fr15-edit-and-delete-cff24-ged-before-and-after-reload-chromium/test-failed-1.png` (`15-13`).

## 5. Tổng hợp 3 Features (FR-03, FR-07, FR-15) & Đối chiếu Rubric HW04

| Feature (Pool) | Direct / Total IDs | Combinations (3 browsers) | Passed | Failed (SUT) | Env Issue | Deduplicated Defects | Final Run ID |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| **FR-03** (Pool A) | 12 direct + 4 FR-21/22 = **16** | 48 | 23 | 24 | 1 (`03-20`/WebKit) | **8** (`DEF-FR03-01`–`08`) | `2026-12-09T04-05-16-973Z-5fb75878` |
| **FR-07** (Pool B) | 12 direct + 2 FR-23/24 = **14** | 42 | 12 | 30 | 0 | **9** (`DEF-FR07-01`–`09`) | `2026-12-10T10-19-43-370Z-7f0a73ff` |
| **FR-15** (Pool C) | 15 direct = **15** | 45 | 24 | 21 | 0 | **3** (`DEF-FR15-01`–`03`) | `2026-12-10T13-44-57-529Z-baf876d0` |
| **Tổng cộng** | **39 direct / 45 total** | **135** | **59** | **75** | **1** | **20** | **9/9 HTML reports verified** |

- **Thống kê test-script commits (9/8 — vượt mốc tối thiểu 8 commit `.spec.ts`):**
  1. `f7e00c6` `test(fr03): cover recovery entry and email form validation`
  2. `68f1309` `test(fr03): cover OTP issuance and reset form navigation`
  3. `c7b0e9d` `test(fr03): cover reset inputs and required fields`
  4. `366cc9f` `test(fr07): cover empty state, navigation, and table structure`
  5. `0104bb7` `test(fr07): cover cart item addition, merging, and badge`
  6. `b547b2e` `test(fr07): cover quantity controls, total, and delete guard`
  7. `894f86a` `test(fr15): cover product list, creation, and name length`
  8. `21bf73b` `test(fr15): cover product validation, price boundaries, and category`
  9. `e9b6569` `test(fr15): cover product update isolation, edit boundary, and deletion`
- **Còn mở trước khi nộp bài:** Sanitize/chuẩn bị bộ HTML reports (`reports/hw04/`), xuất GitHub Issues (khi được duyệt), viết báo cáo tổng hợp + AI Critique + AI Audit export (`docs/hw04/`), quay video demo unlisted và đóng gói ZIP. Chưa publish hay push.
