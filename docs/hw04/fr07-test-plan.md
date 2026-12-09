# FR-07 — Test plan và kế hoạch triển khai

**Trạng thái:** Plan đã được duyệt có điều kiện (`D-032`), Slice 1 (`07-01`–`07-04`, `07-18`) đã triển khai và rà soát bản sửa theo feedback (`D-033`) để chạy validate trên 3 browser (Chromium, Firefox, WebKit). Slice 2 và Slice 3 chờ duyệt triển khai sau khi Slice 1 hoàn tất. Thiết kế kế thừa [phân tích FR-07 đã review](../assignment-analysis.md#3-fr-07--giỏ-hàng). Dùng [đề HW04](../2026.HW04.Automation%20Testing_En.pdf) cho rubric, [SRS FR-07](../../README.md#fr-07-giỏ-hàng-shopping-cart), FR-21, FR-23 và FR-24 cho oracle, [API §4.1–4.2](../../api_specification.md#4-giỏ-hàng--đơn-hàng-cart--orders) cho đối chiếu hợp đồng. Quan sát thực tế trên SUT cô lập và dự đoán từ mã nguồn được tách riêng.

**Phạm vi:** Web khách (`frontend-web`), vai trò khách (`G`), luồng giỏ hàng SPA. Playwright Test + TypeScript, dữ liệu JSON ngoài (`tests/playwright/data/fr07.json`), Chromium/Firefox/WebKit, locale `vi-VN`, MSSV `23120367`. Ma trận gồm **14 ID độc lập × 3 browser = 42 lượt dự kiến**, trong đó **12 ID bám trực tiếp FR-07** (`07-01`–`07-09`, `07-12`, `07-15`, `07-16`) và **2 ID kiểm yêu cầu điều hướng/phản hồi UI đi kèm** (`07-17`, `07-18` theo FR-23/FR-24). Bốn ca phụ thuộc (`07-10`, `07-11`, `07-13`, `07-14`) giữ nguyên oracle và nằm ngoài 3 slice độc lập cho tới khi tiền điều kiện UI được đáp ứng.

## Runtime và fixture

- Tái sử dụng [Framework V1](../../tests/playwright/README.md) và [fixture nền](../../tests/playwright/fixtures/test.ts). Một worker, không retry mặc định, một browser context khách mới (`G`) cho mỗi ca. Chỉ dùng origin loopback do runner cấp; backend chạy trong `artifacts/hw04/sut/<run-id>/` với SQLite riêng.
- **Sản phẩm fixture (read-only seed):**
  - **A:** `Bàn phím cơ Keychron Q1`, đơn giá `4.000.000 ₫` (`4000000`).
  - **B:** `Tai nghe AirPods Pro 2`, đơn giá `6.000.000 ₫` (`6000000`).
- **Cô lập trạng thái & khác biệt với FR-03:**
  - **Khác biệt với FR-03:** FR-03 ghi/xóa tài khoản (`users`) và `reset_token` trong SQLite qua `POST /api/register` và `DELETE /api/admin/users/:id`, nên mỗi ca FR-03 phải cấp namespace user riêng và teardown qua API. Ngược lại, **FR-07** chỉ đọc sản phẩm seed (read-only) và lưu giỏ hàng web trong React `CartContext` (in-memory theo từng guest browser context), không ghi vào SQLite hay `/api/cart`.
  - **Dọn dẹp & toàn vẹn SQLite:** Đóng guest context tự động giải phóng toàn bộ state giỏ hàng của ca mà không cần cleanup API/DB. Điều hướng giữa `/` và `/cart` phải dùng link SPA (`header nav a[href="/cart"]` hoặc link điều hướng trong trang) để không làm mất `CartContext`. SQLite gốc (`backend/database.sqlite`) giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859` (Git blob SHA-1 `cd80616a97776b6fc283a58e2e53ae3516dc813f`).
- **Tách setup và oracle:** Helper trong `tests/playwright/fixtures/fr07.ts` chỉ điều hướng, kiểm tra card sản phẩm A/B sẵn sàng trên `/` và thao tác bấm **Thêm vào giỏ**, không chứa SRS assertions. Toàn bộ oracle nằm trong `.spec.ts` theo từng case ID. Chỉ assert exact UI wording khi SRS quy định rõ (`Sản phẩm`, `Đơn giá`, `Số lượng`, `Thành tiền`, `Thao tác`, `Tổng cộng`, `Tiếp tục mua sắm`); các thông báo không khóa nguyên văn (như empty cart ở `07-01`) kiểm theo nội dung rõ nghĩa.
- **Dữ liệu ngoài:** `tests/playwright/data/fr07.json` lưu danh sách case với `id`, `slice`, `title`, `oracleRef`, `inputs` (sản phẩm, chuỗi thao tác thêm/xóa) và `expected` (headers, số dòng, số lượng, đơn giá, thành tiền, tổng tiền, nhãn tổng, nhãn link, badge). Fixture kiểm tra trùng ID và metadata bắt buộc trước khi chạy.

## Locators, đồng bộ và quan sát trên SUT cô lập

Đã probe trên SUT cô lập ở revision `a3d6ff19aeab1415824e3df2d3a8d20bba8baa06` qua Chromium, Firefox và WebKit với `locale: 'vi-VN'`. [Bằng chứng probe](../../artifacts/hw04/runs/2026-12-09T15-51-04-425Z-fr07-ui-probe/FR-07/inspection.json).

| Vùng | Locator đã xác minh (page-rooted) | Quan sát trên 3 browser & mốc đồng bộ |
| --- | --- | --- |
| Card sản phẩm (`/`) | `page.locator('main .grid > div').filter({ has: page.getByRole('heading', { name, exact: true }) })` | Trang chủ render 5 sản phẩm seed; A (`Keychron Q1`) và B (`AirPods Pro 2`) có nút `Thêm vào giỏ` và link `Xem chi tiết`. |
| Link Giỏ hàng (navbar) | `page.locator('header nav a[href="/cart"]')` | Text là `"Giỏ hàng"`, chưa có badge số lượng sau khi thêm A/B (`07-17`), chưa có active highlight (`aria-current` null). |
| Đồng bộ vào `/cart` | `await page.locator('header nav a[href="/cart"]').click(); await expect(page).toHaveURL(/\/cart$/);` kèm đợi `main h2` (`Giỏ Hàng` hoặc `Giỏ hàng của bạn đang trống`) | **Phát hiện từ probe Chromium:** `waitForURL` có thể resolve trước khi React render xong route `/cart`. Bắt buộc đợi heading trong `main` xuất hiện trước khi đọc bảng/link. |
| Empty state (`/cart`) | `main` chứa `h2` `"Giỏ hàng của bạn đang trống"` và `page.locator('main').getByRole('link', { name: 'Tiếp tục mua sắm' })` | `imagesInMain: 0`, `svgsInMain: 0` (thiếu hình minh họa theo `07-02`). Link `Tiếp tục mua sắm` điều hướng về `/`. |
| Bảng giỏ hàng (`/cart`) | `page.locator('main table thead th')` và `page.locator('main tbody tr').filter({ has: page.getByRole('cell', { name, exact: true }) })` | Header thực tế: `["Sản phẩm", "Giá", "Số lượng", "Thành tiền", "Thao tác"]` (cột 2 là `Giá`, lệch `Đơn giá` ở `07-04`). Thêm A 2 lần tạo 2 dòng riêng (`07-06`), thêm A-B-A tạo 3 dòng (`07-08`). |
| Điều khiển số lượng & Xóa | Trong dòng `tr`: `getByRole('button', { name: '+' })`, `getByRole('button', { name: /[−-]/ })`, `getByRole('button', { name: 'Xóa' })` | Không có nút `+` hoặc `−` (`07-09`). Bấm `Xóa` trên A xóa ngay dòng A không có dialog native hay DOM modal (`07-12`). |
| Vùng tổng & điều hướng | `page.locator('main').locator('.text-xl')` (vùng tổng) và `page.locator('main').getByRole('link')` | Nhãn tổng hiện tại là `"Tổng tạm tính: ... ₫"` (lệch `"Tổng cộng"` ở `07-15`). Link quay về `/` khi giỏ có hàng hiện là `"← Mua tiếp"` (lệch `"Tiếp tục mua sắm"` ở `07-16`). Cả `/cart` rỗng và có hàng đều thiếu breadcrumb (`07-18`). |
| Trang chi tiết (`/product/:id`) | `main input[type="number"]` và `getByRole('button', { name: 'Thêm vào giỏ hàng' })` | Xác nhận lần bấm đầu tiên bị bỏ qua (`clickCount === 0`), lần bấm thứ hai mới thêm được số lượng `2`. Ghi nhận để giải thích gate cho `07-10`/`07-11`. |

## 14 ca UI có checkpoint độc lập

**12 ca trực tiếp FR-07:** `07-01`, `07-02`, `07-03`, `07-04`, `07-05`, `07-06`, `07-07`, `07-08`, `07-09`, `07-12`, `07-15`, `07-16`. **2 ca điều hướng/phản hồi FR-23/24:** `07-17`, `07-18`.

| ID | Oracle và kỹ thuật | Fixture, thao tác và checkpoint đích |
| --- | --- | --- |
| 07-01 | FR-07 · phân vùng trạng thái | Context mới mở `/cart`. Kiểm thông báo giỏ trống rõ nghĩa hiển thị trong `main` (không khóa nguyên văn ngoài SRS) và không có dòng sản phẩm (`tbody tr` = 0). |
| 07-02 | FR-07, FR-24 · checklist UI | Context mới mở `/cart`. Kiểm trong vùng empty state thuộc `main` có hình minh họa (`img` hoặc `svg`) đang hiển thị (`toBeVisible`). Thiếu minh họa hoặc không hiển thị là fail trực tiếp. |
| 07-03 | FR-07 · chuyển trạng thái | Context mới mở `/cart`, bấm **Tiếp tục mua sắm**. Kiểm chuyển về `/` và hiển thị danh sách sản phẩm. |
| 07-04 | FR-07 · checklist UI | Thêm A từ `/`, vào `/cart`. Kiểm đủ 5 header theo đúng thứ tự SRS: **Sản phẩm**, **Đơn giá**, **Số lượng**, **Thành tiền**, **Thao tác**. |
| 07-05 | FR-07, FR-21 · giá trị biên | Thêm A đúng 1 lần từ `/`, vào `/cart`. Kiểm có 1 dòng của A, số lượng `1`, đơn giá `4.000.000 ₫`, thành tiền `4.000.000 ₫` (đối chiếu theo dòng A, không lệ thuộc tên header cột 2). |
| 07-06 | FR-07 · phân vùng tương đương | Thêm A 2 lần liên tiếp từ `/`, vào `/cart`. Oracle riêng: bảng có đúng `1` dòng (không tạo 2 dòng), dòng A có số lượng `2` và thành tiền `8.000.000 ₫`. |
| 07-07 | FR-07 · phân vùng tương đương | Thêm A và B (mỗi loại 1 lần) từ `/`, vào `/cart`. Kiểm có 2 dòng tương ứng A (`1`, `4.000.000 ₫`) và B (`1`, `6.000.000 ₫`). |
| 07-08 | FR-07 · chuyển trạng thái | Thêm lần lượt A, B, rồi A từ `/`, vào `/cart`. Oracle riêng: bảng có đúng `2` dòng (không phải 3 dòng), A gộp thành số lượng `2` (`8.000.000 ₫`), B giữ `1` (`6.000.000 ₫`), tổng `14.000.000 ₫`. |
| 07-09 | FR-07 · chuyển trạng thái | Thêm A+B, vào `/cart`. Tìm nút `+` tại dòng A; nếu có thì kích hoạt và kiểm A tăng thành `2` (`8.000.000 ₫`), B giữ `1`, tổng `14.000.000 ₫`. Thiếu nút `+` là fail trực tiếp. |
| 07-12 | FR-07, FR-24 · bảng quyết định | Thêm A+B, vào `/cart`. Gắn listener dialog native và kiểm tra DOM modal trước/sau khi bấm **Xóa** tại dòng A. Nếu có dialog thì chọn hủy và kiểm A, B cùng tổng `10.000.000 ₫` giữ nguyên. Xóa ngay không qua dialog là fail trực tiếp. |
| 07-15 | FR-07, FR-21 · quy tắc tính & UI | Thêm A+B, vào `/cart`. Thu riêng nhãn và giá trị vùng tổng: nhãn phải là **Tổng cộng** (exact SRS) và số tiền là `10.000.000 ₫`. |
| 07-16 | FR-07 · chuyển trạng thái | Thêm A, vào `/cart`. Tìm link/nút mang nhãn **Tiếp tục mua sắm** trong `main` (giỏ có hàng) và kiểm tra điều hướng về `/`. |
| 07-17 | FR-23, FR-24 · chuyển trạng thái | Từ `/` (giỏ rỗng), thêm A rồi B (1 lần mỗi loại). Kiểm link **Giỏ hàng** trên navbar hiển thị badge số lượng `2`. |
| 07-18 | FR-23 · checklist điều hướng | Context mới mở `/cart` qua navbar. Kiểm trực tiếp phần tử breadcrumb trong `main` (theo semantic/class/ARIA breadcrumb hoặc chuỗi điều hướng chứa link `Trang chủ` + `Giỏ hàng` ngoài `<header> nav`), không suy luận từ `h1Count`. |

## Bốn ca phụ thuộc (giữ ngoài 3 slice độc lập)

- **07-10** *(target checkpoint: giảm số lượng 2 → 1)*: Gate nằm ở tiền điều kiện thiết lập 1 dòng A có số lượng `2` và sự hiện diện của nút `−` tại dòng đó. Hiện giỏ thiếu nút `−`, luồng gộp từ `/` tạo 2 dòng, còn trang chi tiết có lỗi bỏ qua lần bấm đầu.
- **07-11** *(target checkpoint: biên số lượng tối thiểu 1 khi bấm `−`)*: Gate là chưa có điều khiển `−` tại dòng sản phẩm (cũng như chưa có đường giảm từ số lượng `> 1` ở `07-10`) để kiểm chứng chính sách tại biên `1` (không tự xóa khi chưa xác nhận và không về `0`/âm).
- **07-13** *(target checkpoint: xác nhận xóa 1 trong 2 dòng giữ dòng còn lại)*: Gate là chưa có dialog xác nhận thực sự trước khi xóa (đã báo trực tiếp ở `07-12`), nên không thể đi qua nhánh chấp thuận để kiểm hành vi sau xác nhận.
- **07-14** *(target checkpoint: xác nhận xóa dòng cuối chuyển sang empty state)*: Gate tương tự `07-13` (thiếu dialog xác nhận thực sự để đi qua nhánh chấp thuận); empty state đã được kiểm trực tiếp tại `07-01` và `07-02`.

## Ba slice để review và commit riêng

Dùng thư mục `tests/playwright/specs/FR-07/`. Mỗi slice sau phê duyệt có spec thật, mở rộng `data/fr07.json` và `fixtures/fr07.ts` theo đúng phạm vi, qua `typecheck`, `check:runner` và chạy trên đủ 3 browser. Ba slice đóng góp **3 commit test-script** tiếp theo vào kế hoạch toàn bài (từ 3/8 lên **6/8**).

| Slice | File và case IDs | Điều kiện review riêng |
| --- | --- | --- |
| 1. Empty state, điều hướng và cấu trúc bảng | `fr07-empty-and-structure.spec.ts`, `07-01`–`07-04`, `07-18` (5 IDs). Khởi tạo `data/fr07.json` và `fixtures/fr07.ts`. Commit dự kiến `test(fr07): cover empty state, navigation, and table structure`. | Có đúng 5 IDs trên mỗi browser. Xác minh đồng bộ `/cart` sau click SPA trên Chromium; tách riêng `07-01` (message), `07-02` (illustration), `07-18` (breadcrumb) và `07-04` (5 headers). |
| 2. Thêm sản phẩm, gộp dòng và badge | `fr07-add-and-merge.spec.ts`, `07-05`–`07-08`, `07-17` (5 IDs). Mở rộng JSON và helper thêm sản phẩm. Commit dự kiến `test(fr07): cover cart item addition, merging, and badge`. | Có đúng 5 IDs mới (tổng 10). `07-05` đối chiếu cell theo dòng, không phụ thuộc tên header `07-04`. `07-08` kiểm cả số dòng và số lượng từng dòng, không chỉ tổng tiền. |
| 3. Số lượng, tổng tiền, hủy xóa và mua tiếp | `fr07-quantity-total-and-delete.spec.ts`, `07-09`, `07-12`, `07-15`, `07-16` (4 IDs). Mở rộng JSON cho thao tác `+`, dialog xóa, tổng cộng và tiếp tục mua sắm. Commit dự kiến `test(fr07): cover quantity controls, total, and delete guard`. | Có đúng 4 IDs mới (tổng 14). `07-12` thu cả native dialog lẫn DOM modal trước khi xóa. `07-15` tách quan sát nhãn **Tổng cộng** và giá trị tiền. Giữ 4 ca phụ thuộc ngoài slice. |

## Human review checkpoint

Chờ người dùng phê duyệt:
1. Test plan FR-07 (14 ca độc lập = 12 trực tiếp FR-07 + 2 FR-23/24; 4 ca phụ thuộc giữ ngoài slice).
2. Thiết kế locator/synchronization (bao gồm đợi heading `/cart` sau điều hướng SPA) và fixture context khách không ghi DB.
3. Phân chia 3 implementation slices và cho phép triển khai **Slice 1** (`data/fr07.json`, `fixtures/fr07.ts`, `fr07-empty-and-structure.spec.ts`).
