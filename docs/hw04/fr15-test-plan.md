# FR-15 — Test plan và kế hoạch triển khai

**Trạng thái:** Sẵn sàng human review checkpoint. Chưa viết functional specs và chưa chạy lượt functional FR-15. Thiết kế kế thừa [phân tích FR-15 đã review](../assignment-analysis.md#4-fr-15--quản-lý-sản-phẩm). Dùng [đề HW04](../2026.HW04.Automation%20Testing_En.pdf) cho rubric, [SRS FR-15](../../README.md#fr-15-quản-lý-sản-phẩm-product-crud) và FR-12 cho oracle, [API §3](../../api_specification.md#3-sản-phẩm-products--danh-mục-categories) cho hợp đồng. Quan sát thực tế trên SUT cô lập và dự đoán từ mã nguồn được tách riêng.

**Phạm vi:** Web Admin (`frontend-admin`), vai trò Admin (`admin@eshop.com`), tab **Sản phẩm** (CRUD, ràng buộc đầu vào, nhất quán trước/sau reload). Playwright Test + TypeScript, dữ liệu JSON ngoài (`tests/playwright/data/fr15.json`), Chromium/Firefox/WebKit, locale `vi-VN`, MSSV `23120367`. Ma trận gồm **15 ID trực tiếp FR-15 độc lập × 3 browser = 45 lượt dự kiến** (`15-01`–`15-15`). Ca bổ trợ UI (`15-16` hủy sửa) và 3 ca API/static (`15-S01`–`15-S03`) giữ ngoài chỉ tiêu chính.

## Runtime, xác thực và fixture

- Tái sử dụng [Framework V1](../../tests/playwright/README.md) và [fixture nền](../../tests/playwright/fixtures/test.ts). Một worker, không retry mặc định, một browser context Admin mới cho mỗi ca. Backend chạy trong `artifacts/hw04/sut/<run-id>/` với SQLite riêng.
- **Xác thực & bảo mật:** Đăng nhập qua UI bằng tài khoản seed (`admin@eshop.com` / mật khẩu tham chiếu từ SRS/config) cho mỗi ca; token cho setup/readback/teardown qua `APIRequestContext` (`api` fixture) được giữ trong bộ nhớ, **tuyệt đối không** ghi vào `testInfo.attach`, log hay `results.json`.
- **Namespace, seed snapshot & ownership-safe cleanup:**
  - Trước khi chạy ca, fixture chụp **seed snapshot** từ `GET /api/products` (tập `seedIds` gồm 5 sản phẩm seed `1..5` và thông tin tên/giá) để đối chiếu sau teardown.
  - Mỗi ca tạo `ownershipMarker` duy nhất `hw04-23120367-<runDigest>-<browser>-<caseId>-<attempt>` và gắn vào **cả `name` (khi hợp lệ) lẫn `imageUrl`** (`https://placehold.co/100?text=<ownershipMarker>-...`), kể cả các ca invalid/tên rỗng (`15-04`, `15-06`–`15-09`) để phát hiện và dọn sạch mọi bản ghi phát sinh ngoài ý muốn.
  - Teardown chạy trong `finally` qua `api` fixture: đọc `GET /api/products`, chỉ xóa các bản ghi **không nằm trong `seedIds`** và thỏa (`createdIds` của ca hoặc `name`/`imageUrl` chứa `ownershipMarker`), gọi `DELETE /api/products/:id`, rồi đọc lại xác nhận `0` record thuộc `ownershipMarker` và toàn bộ 5 seed products giữ nguyên.
  - Khi đọc lại `GET /api/products/:id`, dùng bộ phân tích nghiêm ngặt trước `Number(price)` (từ chối `null`, `undefined`, chuỗi rỗng hoặc `NaN`) vì backend trả `price` dạng `string` với `id` chẵn.
- **Kiểm tra lộ credential trong trace:** Tài khoản admin seed không gắn vào `testInfo.attach` hay `results.json`; sau lượt chạy, rà soát cả `results.json` lẫn `trace.zip` (nếu có) để kiểm tra dấu vết credential/token.
- **Tách setup và oracle:** Helper trong `tests/playwright/fixtures/fr15.ts` chỉ đăng nhập Admin, mở tab **Sản phẩm**, chờ bảng & select options sẵn sàng, cấp/dọn fixture theo ownership; toàn bộ SRS assertions nằm trong `.spec.ts`.

## Locators, đồng bộ và quan sát trên SUT cô lập

Đã probe trên SUT cô lập ở revision `72afc0afdd5a352cda681949bcbcc92c03a32b4d` qua Chromium, Firefox và WebKit (`locale: vi-VN`). [Bằng chứng probe](../../artifacts/hw04/runs/2026-12-10T11-01-08-886Z-fr15-ui-probe/FR-15/inspection.json).

| Vùng | Locator đã xác minh (page-rooted) | Quan sát trên 3 browser & mốc đồng bộ |
| --- | --- | --- |
| Đăng nhập Admin | `page.getByPlaceholder('Email')`, `page.getByPlaceholder('Password')`, `page.getByRole('button', { name: 'Login', exact: true })` | Đăng nhập thành công hiện heading `EShop Admin`. |
| Tab Sản phẩm | `page.locator('li', { hasText: 'Sản phẩm' })` | Đợi heading `Quản lý Sản phẩm`, `table tbody tr` và `select option` (`1: Điện thoại`, `2: Laptop`, `3: Phụ kiện`, mặc định `"1"`). |
| Form Sản phẩm | `form` chứa heading `Thêm sản phẩm mới` / `Sửa sản phẩm`; `getByPlaceholder('Tên sản phẩm')`, `getByPlaceholder('Giá tiền')`, `getByPlaceholder('URL Ảnh')`, `getByPlaceholder('Mô tả')`, `form.locator('select')`, `getByRole('button', { name: 'Lưu sản phẩm', exact: true })` | Ô Tên có `required=true`, `maxLength=null`. Ô Giá có `type="number"`, `required=false`, `min=null`. Nút `Hủy sửa` chỉ hiện khi đang sửa (`productForm.id` khác null). |
| Bảng Sản phẩm | `page.locator('table tbody tr').filter({ has: page.getByRole('cell', { name, exact: true }) })` hoặc lọc theo `img[src="..."]` | Header `["Ảnh", "Tên SP", "Giá", "Hành động"]`, mỗi dòng có nút `Sửa` và `Xóa`. Sau `PUT`, UI đợi dialog `Cập nhật thành công!` (dismiss/accept) và form quay về `Thêm sản phẩm mới` trước khi đọc bảng trước reload. |

## 15 ca UI trực tiếp FR-15 độc lập

| ID | Slice | Kỹ thuật & Oracle | Fixture, thao tác và checkpoint đích |
| --- | --- | --- | --- |
| `15-01` | 1 | CRUD — xem danh sách | Tạo `P`, `Q` qua API. Mở tab **Sản phẩm**. Kiểm `P` và `Q` hiển thị đúng tên, giá (`120000 ₫`, `210000 ₫`), mỗi sản phẩm đúng 1 dòng. |
| `15-02` | 1 | Chuyển trạng thái — bảng → form sửa | Tạo `P`. Bấm `Sửa` tại dòng `P`. Kiểm form chuyển sang `Sửa sản phẩm` và prefill đúng tên, giá, mô tả, danh mục của `P`. |
| `15-03` | 1 | CRUD — thêm mới và đọc lại | Điền tên hợp lệ theo namespace, giá `120000`, mô tả, `D1`, bấm `Lưu sản phẩm`. Đợi `POST /api/products`, reload, mở lại tab **Sản phẩm** và bấm `Sửa` dòng mới để kiểm dữ liệu bền vững. |
| `15-05` | 1 | Giá trị biên — tên đúng `255` ký tự | Tạo tên ASCII dài đúng `255` ký tự (tính cả prefix namespace), giá `120000`, `D1`, lưu qua UI, reload và đọc lại đủ `255` ký tự từ form/API. |
| `15-06` | 1 | Giá trị biên — tên vượt `255` lên `256` | Nhập `255` ký tự hợp lệ rồi gõ thêm ký tự thứ `256` qua UI (kèm `imageUrl` marker). Chấp nhận UI chặn không cho nhập ký tự thứ `256` (`length === 255`); nếu input giữ đủ `256` và gửi đi, hệ thống phải từ chối và không lưu bản ghi `256` ký tự. |
| `15-04` | 2 | Phân vùng — tên trống | Để trống ô tên, điền giá `120000` và `D1`, bấm `Lưu sản phẩm`. Kiểm tín hiệu bắt buộc (`validity.valueMissing` / `invalid`), không gọi `POST /api/products` và không tạo bản ghi thuộc namespace. |
| `15-07` | 2 | Phân vùng — giá rỗng | Điền tên theo namespace, bỏ trống giá, chọn `D1`, bấm `Lưu sản phẩm`. Kiểm từ chối và không tạo bản ghi thuộc namespace trong DB/bảng. |
| `15-08` | 2 | Giá trị biên — giá bằng `0` | Điền tên theo namespace, giá `0`, `D1`, bấm `Lưu sản phẩm`. Kiểm từ chối và không tạo bản ghi. |
| `15-09` | 2 | Phân vùng — giá âm `-1` | Điền tên theo namespace, giá `-1`, `D1`, bấm `Lưu sản phẩm`. Kiểm từ chối và không tạo bản ghi. |
| `15-10` | 2 | Giá trị biên — số dương kế `0` (`1`) | Điền tên theo namespace, giá `1`, `D1`, bấm `Lưu sản phẩm`. Kiểm chấp nhận lưu, reload đọc lại đúng giá `1`. |
| `15-11` | 2 | Phân vùng — chọn danh mục `D2` khác mặc định | Đợi options, chọn `D2` (`Laptop`), điền tên + giá `120000`, lưu, reload, mở `Sửa` sản phẩm mới và kiểm `select` giữ nguyên `D2`. |
| `15-12` | 3 | Chuyển trạng thái — sửa đích `P` → `P′` | Tạo `P`. Bấm `Sửa` `P`, đổi tên, giá `150000`, mô tả, `D2`, lưu (bắt dialog). Kiểm dòng `P` ngay sau lưu (trước reload) hiển thị đúng tên & giá mới, sau đó reload và mở `Sửa` `P` kiểm dữ liệu bền vững. |
| `15-13` | 3 | Bảng quyết định — cô lập ngoài đích `Q` | Tạo `P` và `Q` (mỗi sản phẩm có `imageUrl` nhận diện riêng). Chỉ sửa tên `P`. Đợi form rời chế độ sửa, tìm dòng `Q` qua `img[src=...]` và kiểm tên/giá `Q` giữ nguyên **cả trước và sau reload**. |
| `15-14` | 3 | Giá trị biên khi sửa — giá mới `0` | Tạo `P` (`120000`). Bấm `Sửa` `P`, đổi giá thành `0`, bấm `Lưu sản phẩm`. Kiểm từ chối lần sửa và giữ nguyên giá `120000` của `P` sau reload/API readback. |
| `15-15` | 3 | Chuyển trạng thái — xóa đúng dòng `P` | Tạo `P` và `Q`. Bấm `Xóa` tại dòng `P`, kiểm `P` biến mất và `Q` giữ nguyên cả ngay sau xóa lẫn sau reload. |

## Ba slice để review và commit riêng

Dùng thư mục `tests/playwright/specs/FR-15/`. Ba slice đóng góp **3 commit test-script** (`7/8`, `8/8`, `9/8`, vượt mốc tối thiểu 8 commit).

| Slice | File và case IDs | Điều kiện review riêng |
| --- | --- | --- |
| 1. Danh sách, prefill và biên độ dài tên | `fr15-list-and-create.spec.ts`, `15-01`, `15-02`, `15-03`, `15-05`, `15-06` (5 IDs). Khởi tạo `data/fr15.json` và `fixtures/fr15.ts`. Commit dự kiến `test(fr15): cover product list, creation, and name length`. | Đủ 5 IDs, xác minh cleanup theo ownership không chạm 5 seed products, đọc lại `P` chuẩn hóa `Number(price)`. |
| 2. Validation trường bắt buộc, biên giá và danh mục | `fr15-validation-and-category.spec.ts`, `15-04`, `15-07`–`15-11` (6 IDs). Mở rộng JSON và helper kiểm `invalid`/API write check. Commit dự kiến `test(fr15): cover product validation, price boundaries, and category`. | Đủ 6 IDs, kiểm cả phản hồi UI lẫn không ghi ngoài ý muốn vào DB cho các ca từ chối (`15-04`, `15-07`–`15-09`). |
| 3. Sửa, cô lập ngoài đích và xóa | `fr15-edit-and-delete.spec.ts`, `15-12`–`15-15` (4 IDs). Mở rộng JSON cho `P′`, dấu `imageUrl` ổn định của `Q`, sửa giá `0` và xóa. Commit dự kiến `test(fr15): cover product update isolation, edit boundary, and deletion`. | Đủ 4 IDs, tách quan sát **trước reload** và **sau reload** ở `15-12`/`15-13`, định vị `Q` độc lập với tên đang bị kiểm. |

## Human review checkpoint

Chờ người dùng phê duyệt:
1. Test plan FR-15 (15 ca trực tiếp độc lập = 45 combinations, giữ `15-16` và `15-S01`–`15-S03` ngoài chỉ tiêu chính).
2. Thiết kế Admin auth, namespace/ownership cleanup và locator `img[src=...]` ổn định cho `Q`.
3. Phân chia 3 implementation slices và cho phép triển khai **Slice 1** (`data/fr15.json`, `fixtures/fr15.ts`, `fr15-list-and-create.spec.ts`).
