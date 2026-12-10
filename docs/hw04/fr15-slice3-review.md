# FR-15 — Final Matrix Review (15 IDs × 3 Browsers = 45 Combinations)

- **Lượt chạy final matrix:** `2026-12-10T13-44-57-529Z-baf876d0` (Chromium, Firefox, WebKit, `locale: vi-VN`, revision `21bf73bdacb3d75f190d48c8b19d6b54c0d360c6` dirty). [Manifest](../../artifacts/hw04/runs/2026-12-10T13-44-57-529Z-baf876d0/run.json)
- **Kiểm tra nền & đối soát:** `typecheck` qua, `check:runner` đạt **33/33**, discovery **15 tests in 3 files**. `report:check` xác nhận **3/3 reports** (`planned: 3, verified: 3, blocked: [], missing: []`), mỗi browser có **15 caseIds**, **15 attempts**, **21 attachmentLinks**, tiêu đề `Run by: 23120367` và ISO timestamp thực.
- **Toàn vẹn & vệ sinh:** `PRAGMA quick_check = ok`, bảng `products` chỉ còn đúng 5 sản phẩm seed (`1`–`5`), `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`. `RESULTS_JSON_CLEAN` trên cả 3 browser; đã dọn `node_modules` trong `artifacts/hw04/sut/2026-12-10T13-44-57-529Z-baf876d0` (còn `724K`). Giữ raw `trace.zip` riêng tư trong `artifacts/hw04/`, không đưa lên repo công khai.
- **Phạm vi & kỹ thuật:** **15 ca trực tiếp FR-15 độc lập × 3 = 45 combinations**. Dùng **6 mẫu assertion** (`toHaveCount`, `toHaveText`, `toContainText`, `toHaveValue`, `toHaveLength`, `toBe`).

## 1. Bảng tổng hợp 45 combinations (raw status = business verdict)

| ID | Slice | Chromium | Firefox | WebKit | Business verdict & nguyên nhân |
| --- | --- | --- | --- | --- | --- |
| `15-01` | 1 | Passed | Passed | Passed | **Passed** — Bảng hiển thị `P` và `Q` đúng tên, giá. |
| `15-02` | 1 | Passed | Passed | Passed | **Passed** — Bấm `Sửa` prefill đúng trường của `P`. |
| `15-03` | 1 | Passed | Passed | Passed | **Passed** — Thêm mới lưu bền vững sau reload & API readback. |
| `15-05` | 1 | Passed | Passed | Passed | **Passed** — Tên đúng `255` ký tự được chấp nhận & đọc lại đủ `255`. |
| `15-06` | 1 | Failed | Failed | Failed | **Failed (SUT)** — Input không chặn ký tự thứ `256` và `POST` lưu tên `256` ký tự (`DEF-FR15-NAME-LENGTH`). |
| `15-04` | 2 | Passed | Passed | Passed | **Passed** — Tên trống bị `required` chặn, `POST=0`, không ghi DB. |
| `15-07` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Giá rỗng `""` lưu vào DB với HTTP `200` (`DEF-FR15-PRICE-VALIDATION`). |
| `15-08` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Giá `0` lưu vào DB với HTTP `200` (`DEF-FR15-PRICE-VALIDATION`). |
| `15-09` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Giá `-1` lưu vào DB với HTTP `200` (`DEF-FR15-PRICE-VALIDATION`). |
| `15-10` | 2 | Passed | Passed | Passed | **Passed** — Giá dương biên `1` được chấp nhận & đọc lại đúng `1`. |
| `15-11` | 2 | Passed | Passed | Passed | **Passed** — Chọn danh mục `D2` (`Laptop`) lưu bền vững qua reload. |
| `15-12` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Ngay sau `PUT` (trước reload), UI giữ giá cũ `120000 ₫` (`DEF-FR15-UI-STATE-UPDATE`). |
| `15-13` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Ngay sau `PUT` (trước reload), UI ghi đè tên `Q` thành tên mới của `P` (`DEF-FR15-UI-STATE-UPDATE`). |
| `15-14` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Sửa giá `P` về `0` không bị chặn (`PUT 200`), ghi đè `0` vào DB (`DEF-FR15-PRICE-VALIDATION`). |
| `15-15` | 3 | Passed | Passed | Passed | **Passed** — Xóa `P` xóa đúng dòng và giữ nguyên `Q` trước/sau reload. |

**Tổng hợp `baf876d0`:** **24 passed, 21 failed (SUT), 0 blocked, 0 skipped, 0 timeout** — đồng nhất 100% trên Chromium, Firefox và WebKit.

## 2. Gộp lỗi theo bằng chứng nguồn & runtime (UI state vs DB corruption)

1. **`DEF-FR15-UI-STATE-UPDATE` (`15-12` & `15-13`) — Lỗi nhất quán state UI, KHÔNG phải hỏng dữ liệu DB:**
   - *Source:* `frontend-admin/src/App.jsx` (dòng 108–115) sau `axios.put(...)` không gọi `fetchData()` mà chạy `products.map(p => ({ ...p, name: productForm.name }))`, còn `backend/server.js` (dòng 182) chạy `UPDATE products SET ... WHERE id = ?` đúng theo ID.
   - *Runtime:* Ở `15-12`/`15-13`, trước reload UI hiện sai giá `P` và ghi đè tên `Q`, nhưng **sau reload & API readback**, `P′` lưu đúng `150000`/`D2` và `Q` giữ nguyên tên/giá gốc trong SQLite.
2. **`DEF-FR15-PRICE-VALIDATION` (`15-07`, `15-08`, `15-09`, `15-14`) — Thiếu kiểm tra giá dương bắt buộc:**
   - *Source & Runtime:* `App.jsx` (dòng 500–508) thiếu `required` và `min`, còn `server.js` (`POST` dòng 167–177, `PUT` dòng 179–189) không kiểm tra giá dương `> 0`, khiến cả tạo mới (`""`, `0`, `-1`) lẫn sửa (`0`) đều ghi giá trị không hợp lệ vào SQLite.
3. **`DEF-FR15-NAME-LENGTH` (`15-06`):** `App.jsx` (dòng 491–499) thiếu `maxLength={255}` và `server.js` không kiểm tra độ dài tên `<= 255`.

## 3. Bước tiếp theo

- **Chờ duyệt:** Commit **FR-15 Slice 3** (`9/8`) và lập **FR-15 Completion Audit** (đối chiếu 91+ input SHA-256 với `HEAD`). Chưa commit, chưa publish.
