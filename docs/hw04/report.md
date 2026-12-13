# HW04 — Báo cáo Kiểm thử Tự động EShop (Main Report)

- **Sinh viên thực hiện (MSSV):** `23120367`
- **Học phần / Bài tập:** `HW04-AI` — Automation Testing (Playwright Test + TypeScript)
- **Mức Bloom-AI mục tiêu:** `G9.2 (Apply)`, `G9.3 (Analyse)`, `G9.4 (Collaborate)`
- **Repository công khai:** [thuytranj/HW04-Automation-Testing](https://github.com/thuytranj/HW04-Automation-Testing) (nhánh `main`, `PUBLIC`)
- **GitHub Issues (20 deduplicated defects):** [Issues #1–#20](https://github.com/thuytranj/HW04-Automation-Testing/issues)
- **Video demo (Task 2 — Unlisted YouTube):** *Pending (chưa quay/đính kèm)*
- **Video trình diễn Agent Skill (§7 — YouTube):** *Pending (chưa quay/đính kèm)*
- **Self-Assessment (§15):** *Pending (chưa chốt điểm tự đánh giá trước khi hoàn tất video & gói nộp)*

---

## 1. Phạm vi & Lý do chọn Features

Theo quy định lựa chọn chức năng của đề HW04 (§5, tr. 3–4), bộ kiểm thử bao phủ **3 chức năng web** thuộc **3 Pool A, B, C** (không chọn Pool D mobile vì phạm vi HW04 là web frontend):

| Pool | Feature | Mô tả | Direct FR Cases | UI đi kèm (FR-21–24) | Total Automated UI Cases | Lý do lựa chọn |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **Pool A** | `FR-03` | Quên & đặt lại mật khẩu (2 bước) | 12 | 4 (`FR-21/22`) | **16** | Luồng xác thực 2 bước có OTP, validation phức tạp và tương tác chuyển trạng thái trên `/login` → `/forgot-password`. |
| **Pool B** | `FR-07` | Giỏ hàng (Shopping Cart) | 12 | 2 (`FR-23/24`) | **14** | Tính toán giỏ hàng SPA (`CartContext`), gộp dòng, kiểm soát số lượng, xóa có xác nhận và đồng bộ badge/breadcrumb. |
| **Pool C** | `FR-15` | Quản lý sản phẩm (Web Admin CRUD) | 15 | 0 | **15** | Nghiệp vụ CRUD đầy đủ (tạo, đọc, sửa, xóa) có ràng buộc độ dài tên, giá dương, danh mục và đối chiếu UI state vs SQLite. |
| **Tổng** | **3 features** | **Pools A + B + C** | **39** | **6** | **45** | Đạt và vượt ngưỡng tối thiểu **12 ca/feature** (tổng **39 direct / 45 total UI cases**). |

> [!NOTE]
> Tham chiếu nguồn expected behavior: [SRS (README.md)](../../README.md) và [API Specification](../../api_specification.md). Kế hoạch kiểm thử chi tiết từng chức năng nằm tại [fr03-test-plan.md](fr03-test-plan.md), [fr07-test-plan.md](fr07-test-plan.md) và [fr15-test-plan.md](fr15-test-plan.md).

---

## 2. Môi trường & Kiến trúc Framework Cô lập

### 2.1. Môi trường thực thi thực tế
- **OS & Runtime:** macOS Darwin arm64, Node.js `v24.23.0` / npm `11.21.3` (lockfile SUT yêu cầu `>=22.12.0` cho Vite 8.0.12 và `>=20.17.0` cho `sqlite3`).
- **Runner & Trình duyệt:** `@playwright/test` `1.65.1`, TypeScript `5.9.3`, 3 projects `chromium`, `firefox`, `webkit`, cố định `locale: 'vi-VN'` ([playwright.config.ts](../../tests/playwright/playwright.config.ts)).
- **Dịch vụ local cô lập (Default vs Dynamic Ports):** Tài liệu hướng dẫn mặc định của SUT dùng Backend `localhost:3000`, Web khách `localhost:5173`, Web Admin `localhost:5174`; khi chạy thực tế, runner cô lập ([isolated-sut.mjs](../../tests/playwright/scripts/isolated-sut.mjs)) cấp phát **cổng loopback động (ephemeral ports)** trên `127.0.0.1` cho cả Backend (`PORT=0`, ghi `HW04 bound` trong log) và 2 frontend (`frontendPorts()`), rồi truyền URL thực tế vào `VITE_API_URL` của từng bản sao SUT.

### 2.2. Kiến trúc Runner & Cô lập Dữ liệu
- **Cô lập SUT & SQLite:** Do `backend/database.js` gọi `initDatabase()` khi khởi động (drop & seed lại dữ liệu), runner ([run-matrix.mjs](../../tests/playwright/scripts/run-matrix.mjs), [isolated-sut.mjs](../../tests/playwright/scripts/isolated-sut.mjs)) sao chép 3 ứng dụng SUT vào thư mục cô lập `artifacts/hw04/sut/<run-id>/` với SQLite dùng riêng, giữ nguyên tuyệt đối `backend/database.sqlite` gốc (SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`).
- **Preflight & Provenance:** [preflight.mjs](../../tests/playwright/scripts/preflight.mjs) kiểm tra cổng loopback, API seed (`GET /api/products`, `GET /api/categories`) và HTML shell trước khi chạy. [run-provenance.mjs](../../tests/playwright/scripts/run-provenance.mjs) ghi nhận Git revision và SHA-256 của toàn bộ execution inputs (`81` inputs cho `FR-03`, `86` cho `FR-07`, `91` cho `FR-15`).
- **Cô lập ca kiểm thử:** Chạy tuần tự (`workers: 1`, `retries: 0`), mỗi ca dùng browser context mới, namespace dữ liệu gắn MSSV `23120367` + `runId` + `caseId` + `attempt`, và tự dọn record do chính ca sở hữu. Riêng Firefox trên macOS được cô lập `CFFIXED_USER_HOME` theo từng cặp chạy.
- **Đối soát báo cáo tự động:** [report-reconciliation.mjs](../../tests/playwright/scripts/report-reconciliation.mjs) và [check-reports.mjs](../../tests/playwright/scripts/check-reports.mjs) đối soát `results.json` với dữ liệu ZIP nhúng trong `html/index.html` theo **unique case ID**, kiểm tra `Run by: 23120367`, ISO 8601 `startedAt`, số lượng attempt và liên kết attachment (`33/33` runner checks đạt).

---

## 3. Thiết kế Kiểm thử, Data-Driven Testing & Assertion Patterns

### 3.1. Data-Driven Testing (External JSON)
Toàn bộ dữ liệu kiểm thử được tách ra khỏi `.spec.ts` vào các tệp JSON ngoài tại `tests/playwright/data/`:

| Feature | Data File | Fixture Helper | Spec Files (`.spec.ts`) |
| --- | --- | --- | --- |
| `FR-03` | [fr03.json](../../tests/playwright/data/fr03.json) · [fr03-fixture.json](../../tests/playwright/data/fr03-fixture.json) | [fr03.ts](../../tests/playwright/fixtures/fr03.ts) | `fr03-request.spec.ts`, `fr03-otp.spec.ts`, `fr03-reset.spec.ts` |
| `FR-07` | [fr07.json](../../tests/playwright/data/fr07.json) | [fr07.ts](../../tests/playwright/fixtures/fr07.ts) | `fr07-empty-and-structure.spec.ts`, `fr07-add-and-merge.spec.ts`, `fr07-quantity-total-and-delete.spec.ts` |
| `FR-15` | [fr15.json](../../tests/playwright/data/fr15.json) | [fr15.ts](../../tests/playwright/fixtures/fr15.ts) | `fr15-list-and-create.spec.ts`, `fr15-validation-and-category.spec.ts`, `fr15-edit-and-delete.spec.ts` |

### 3.2. Kỹ thuật thiết kế & Assertion Patterns
Các ca kiểm thử áp dụng chuyển trạng thái (state transition), phân vùng tương đương (equivalence partitioning), giá trị biên (boundary value analysis), bảng quyết định (decision table) và checklist giao diện:
- **Phân biệt BVA đã thiết kế vs đã automate:** Các biên độ dài mật khẩu `7/8` ký tự (`03-10`, `03-11`) nằm trong thiết kế `FR-03` nhưng bị **blocked** ở giao diện nên chưa chạy tự động toàn luồng; các biên đã **automate đầy đủ** gồm tên sản phẩm `255/256` ký tự (`15-05`, `15-06`), giá `-1/0/1` (`15-08`, `15-09`, `15-10`, `15-14`) và số lượng đơn vị `1` (`07-05`).
Suite sử dụng **nhiều hơn 3 nhóm assertion thực chất** trên cả 3 features:
1. **Điều hướng & Trạng thái hiển thị:** `toHaveURL`, `toBeVisible`, `toHaveCount` (số dòng bảng giỏ, số ô mật khẩu, số icon/breadcrumb).
2. **Thuộc tính & Giá trị DOM:** `toHaveAttribute` (`type="email"`, `type="password"`), `toHaveValue` (giá trị input sau nhập 256 ký tự, form prefill), `toHaveText`, `toContainText` (nhãn `Tổng cộng`, tiền tệ `vi-VN`, tên sản phẩm).
3. **Trạng thái Validation, Focus, Network & Hậu điều kiện API:** kiểm tra `validity.valueMissing` / `typeMismatch`, bắt sự kiện `dialog` & `requestCount`, `toHaveLength` / `toBe` khi đối chiếu API readback sau reload trong `FR-15`.

---

## 4. Kết quả Thực thi & 9 Public-Safe HTML Reports

### 4.1. Tổng hợp kết quả (39 direct / 45 total cases · 135 combinations)

| Feature | Approved Run ID | Baseline | Direct / Total IDs | Combinations (3 browsers) | Passed | Failed (SUT) | Env Issue | Blocked | Deduplicated Defects |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `FR-03` | `2026-12-09T04-05-16-973Z-5fb75878` | `c7b0e9d` | 12 / 16 | 48 | 23 | 24 | 1 (`03-20`/WebKit) | 0 | **8** (`DEF-FR03-01`–`08`) |
| `FR-07` | `2026-12-10T10-19-43-370Z-7f0a73ff` | `b547b2e` | 12 / 14 | 42 | 12 | 30 | 0 | 0 | **9** (`DEF-FR07-01`–`09`) |
| `FR-15` | `2026-12-10T13-44-57-529Z-baf876d0` | `e9b6569` | 15 / 15 | 45 | 24 | 21 | 0 | 0 | **3** (`DEF-FR15-01`–`03`) |
| **Tổng** | **3 final runs** | **9/8 commits** | **39 / 45** | **135** | **59** | **75** | **1** | **0** | **20** (`#1`–`#20`) |

- **Phân biệt rõ số liệu:**
  - **39 direct FR cases / 45 total automated UI cases** (gồm 6 ca UI đi kèm `FR-21/22/23/24` thuộc `FR-03` và `FR-07`).
  - Trên 3 trình duyệt: `45 × 3 = 135 combinations` (`59 passed`, `75 failed (SUT)`, `1 environment issue`).
  - **Không tính `03-20/WebKit` thành lỗi SUT:** trên WebKit headless, cả form SUT lẫn form đối chứng runtime đều bỏ qua `<button>` khi nhấn `Tab` (tính năng bàn phím trình duyệt/OS), nên được phân loại là **`environment issue`**.

### 4.2. Danh sách 9 Public-Safe HTML Reports (`reports/hw04/`)
Toàn bộ 9 HTML reports đã được sanitize (loại 75 raw `trace.zip` giữ riêng tư trong `artifacts/hw04/runs/`, ẩn đường dẫn cục bộ, giữ nguyên 63 PNG + 75 MD, `Run by: 23120367` và ISO timestamp), xác minh `report:check` **9/9**, render headless Chromium **9/9** (`0 pageErrors`) và `gitleaks` **0 real leaks** ([publication-manifest.json](../../reports/hw04/publication-manifest.json)):

| Feature | Browser | ISO Timestamp (`startedAt`) | Passed / Failed / Skipped | Public Report Link |
| --- | --- | --- | --- | --- |
| `FR-03` | `chromium` | `2026-12-09T04:05:40.833Z` | `8 / 8 / 0` | [FR-03 Chromium HTML](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/index.html) |
| `FR-03` | `firefox` | `2026-12-09T04:06:32.936Z` | `8 / 8 / 0` | [FR-03 Firefox HTML](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/firefox/html/index.html) |
| `FR-03` | `webkit` | `2026-12-09T04:07:46.561Z` | `7 / 8 / 1` | [FR-03 WebKit HTML](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/webkit/html/index.html) |
| `FR-07` | `chromium` | `2026-12-10T10:19:57.214Z` | `4 / 10 / 0` | [FR-07 Chromium HTML](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/index.html) |
| `FR-07` | `firefox` | `2026-12-10T10:21:24.180Z` | `4 / 10 / 0` | [FR-07 Firefox HTML](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/firefox/html/index.html) |
| `FR-07` | `webkit` | `2026-12-10T10:23:29.118Z` | `4 / 10 / 0` | [FR-07 WebKit HTML](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/webkit/html/index.html) |
| `FR-15` | `chromium` | `2026-12-10T13:45:06.909Z` | `8 / 7 / 0` | [FR-15 Chromium HTML](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/index.html) |
| `FR-15` | `firefox` | `2026-12-10T13:45:45.136Z` | `8 / 7 / 0` | [FR-15 Firefox HTML](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/firefox/html/index.html) |
| `FR-15` | `webkit` | `2026-12-10T13:46:42.176Z` | `8 / 7 / 0` | [FR-15 WebKit HTML](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/webkit/html/index.html) |

---

## 5. Tổng hợp 20 Deduplicated Defects & GitHub Issues

Từ **75 lượt thất bại trên SUT** của 3 final matrices (**19 defects**: `DEF-FR03-01`–`07`, `DEF-FR07-01`–`09`, `DEF-FR15-01`–`03`) kết hợp với **1 supplementary runtime probe** (`DEF-FR03-08` tại `2026-12-09T10-09-39-128Z-fr03-def08-probe`), các lỗi đã được gộp (deduplicate) theo nguyên nhân gốc thành **20 defects** và publish lên GitHub Issues (`#1`–`#20`) kèm screenshot vĩnh viễn theo commit `73dc5d9`. Chi tiết đầy đủ nằm tại [defects.md](defects.md):

- **FR-03 (8 defects · Issues `#1`–`#8`):**
  - `DEF-FR03-01` ([Issue #1](https://github.com/thuytranj/HW04-Automation-Testing/issues/1), Medium): Thiếu chỉ báo bước `1/2`, `2/2` (`03-01`, `03-07`).
  - `DEF-FR03-02` ([Issue #2](https://github.com/thuytranj/HW04-Automation-Testing/issues/2), Low): Thiếu action quay lại đăng nhập ở bước 1 (`03-02`).
  - `DEF-FR03-03` ([Issue #3](https://github.com/thuytranj/HW04-Automation-Testing/issues/3), Medium): Ô email dùng `type="text"` thay `type="email"` (`03-04`).
  - `DEF-FR03-04` ([Issue #4](https://github.com/thuytranj/HW04-Automation-Testing/issues/4), Low): Nhãn email thiếu dấu `*` bắt buộc (`03-21`).
  - `DEF-FR03-05` ([Issue #5](https://github.com/thuytranj/HW04-Automation-Testing/issues/5), High): Cấp OTP 4 chữ số thay vì 6 chữ số (`03-06`).
  - `DEF-FR03-06` ([Issue #6](https://github.com/thuytranj/HW04-Automation-Testing/issues/6), High): Bước 2 thiếu ô xác nhận mật khẩu mới (`03-08`).
  - `DEF-FR03-07` ([Issue #7](https://github.com/thuytranj/HW04-Automation-Testing/issues/7), Medium): Lỗi email chưa đăng ký chỉ hiện native `alert`, thiếu lỗi inline (`03-22`).
  - `DEF-FR03-08` ([Issue #8](https://github.com/thuytranj/HW04-Automation-Testing/issues/8), High): Validator mật khẩu mới ở bước 2 vi phạm chính sách mật khẩu `SRS FR-01` — từ chối mật khẩu hợp lệ có ký tự đặc biệt `!` (`Ab1!xyZ2`, bị chặn ở client) và chấp nhận mật khẩu thiếu ký tự đặc biệt thuộc `@$!%*?&` (`Abc1 xyZ`, vượt qua client và gửi HTTP `200`) (`03-10`, `03-15`).
- **FR-07 (9 defects · Issues `#9`–`#17`):**
  - `DEF-FR07-01` ([Issue #9](https://github.com/thuytranj/HW04-Automation-Testing/issues/9), Low): Giỏ trống thiếu hình minh họa/icon (`07-02`).
  - `DEF-FR07-02` ([Issue #10](https://github.com/thuytranj/HW04-Automation-Testing/issues/10), Low): Cột 2 bảng giỏ đặt tên `"Giá"` thay `"Đơn giá"` (`07-04`).
  - `DEF-FR07-03` ([Issue #11](https://github.com/thuytranj/HW04-Automation-Testing/issues/11), Low): Trang `/cart` thiếu breadcrumb (`07-18`).
  - `DEF-FR07-04` ([Issue #12](https://github.com/thuytranj/HW04-Automation-Testing/issues/12), High): Thêm cùng sản phẩm tạo dòng mới thay vì gộp số lượng (`07-06`, `07-08`).
  - `DEF-FR07-05` ([Issue #13](https://github.com/thuytranj/HW04-Automation-Testing/issues/13), Medium): Link `Giỏ hàng` trên navbar thiếu badge số lượng (`07-17`).
  - `DEF-FR07-06` ([Issue #14](https://github.com/thuytranj/HW04-Automation-Testing/issues/14), High): Dòng giỏ thiếu nút `+`/`−` chỉnh số lượng (`07-09`).
  - `DEF-FR07-07` ([Issue #15](https://github.com/thuytranj/HW04-Automation-Testing/issues/15), High): Bấm `Xóa` xóa ngay không có dialog xác nhận (`07-12`).
  - `DEF-FR07-08` ([Issue #16](https://github.com/thuytranj/HW04-Automation-Testing/issues/16), Low): Nhãn tổng hiển thị `"Tổng tạm tính"` thay `"Tổng cộng"` (`07-15`).
  - `DEF-FR07-09` ([Issue #17](https://github.com/thuytranj/HW04-Automation-Testing/issues/17), Low): Nút về trang chủ khi giỏ có hàng là `"← Mua tiếp"` thay `"Tiếp tục mua sắm"` (`07-16`).
- **FR-15 (3 defects · Issues `#18`–`#20`):**
  - `DEF-FR15-01` ([Issue #18](https://github.com/thuytranj/HW04-Automation-Testing/issues/18), Medium): Tên sản phẩm 256 ký tự không bị chặn ở UI và lưu vào SQLite (`15-06`).
  - `DEF-FR15-02` ([Issue #19](https://github.com/thuytranj/HW04-Automation-Testing/issues/19), High): Thiếu kiểm tra giá dương bắt buộc khi thêm (`""`, `0`, `-1`) và khi sửa (`0`) (`15-07`–`15-09`, `15-14`).
  - `DEF-FR15-03` ([Issue #20](https://github.com/thuytranj/HW04-Automation-Testing/issues/20), High): State UI sau khi sửa giữ giá cũ của đích và ghi đè tên mọi dòng khác (`15-12`, `15-13`; DB SQLite vẫn lưu đúng sau reload).

---

## 6. Các Ca Không Thể Tự động hóa / Ngoài Phạm vi UI Chính

Theo yêu cầu minh bạch của đề HW04 (§6) và các completion audits ([FR-03](fr03-completion-audit.md), [FR-07](fr07-completion-audit.md), [FR-15](fr15-completion-audit.md)):

| Feature | Nhóm ca | Lý do cụ thể (có bằng chứng runtime / source) |
| --- | --- | --- |
| `FR-03` | `03-09`–`03-15`, `03-17` (8 ca phụ thuộc) | Thiếu đồng thời ô `Xác nhận mật khẩu mới` (`DEF-FR03-06`), OTP 6 số (`DEF-FR03-05`), và regex mật khẩu client chặn cả mật khẩu hợp lệ `Ab1!xyZ2` (`DEF-FR03-08`). Riêng `03-15` có probe runtime xác nhận lỗi policy mật khẩu (`DEF-FR03-08`), còn full workflow SRS vẫn blocked. |
| `FR-03` | `03-S01`–`03-S03` (3 ca API bổ trợ) | Ca kiểm hợp đồng API / hết hạn OTP (`SEC-07`), nằm ngoài phạm vi chỉ tiêu UI automation. |
| `FR-07` | `07-10`, `07-11`, `07-13`, `07-14` (4 ca phụ thuộc) | `07-10`/`07-11` blocked do thiếu cụm nút `+/−` (`DEF-FR07-06`) và không tạo được dòng qty `2` (`DEF-FR07-04`); `07-13`/`07-14` blocked do bấm `Xóa` xóa ngay không có dialog xác nhận (`DEF-FR07-07`). |
| `FR-15` | `15-16` & `15-S01`–`15-S03` | `15-16` (`Hủy sửa`) là tính năng UI triển khai ngoài SRS FR-15; `15-S01` blocked bởi quy tắc bảo toàn danh mục seed chung; `15-S02`/`15-S03` là kiểm tra API contract & phân quyền `FR-12` ngoài chỉ tiêu UI. |

---

## 7. Quy trình AI-First, Human Review & Agent Skills

### 7.1. Quy trình cộng tác AI theo từng bước & Git History (`9/8` test-script commits)
Thay vì dùng một prompt đơn lẻ sinh toàn bộ suite, quá trình được chia thành các giai đoạn có checkpoint phê duyệt rõ ràng (`D-001`–`D-055` trong bản xuất [AI Audit Appendix](ai-audit.md) và `.hw04-private/ai-audit.md`): phân tích yêu cầu → xây dựng framework cô lập (`Framework V1`) → UI probe từng feature → dữ liệu/helpers → triển khai từng slice và review cross-browser. Lịch sử Git có **9 meaningful test-script commits** (vượt mốc tối thiểu 8):
1. `f7e00c6` `test(fr03): cover recovery entry and email form validation`
2. `68f1309` `test(fr03): cover OTP issuance and reset form navigation`
3. `c7b0e9d` `test(fr03): cover reset inputs and required fields`
4. `366cc9f` `test(fr07): cover empty state, navigation, and table structure`
5. `0104bb7` `test(fr07): cover cart item addition, merging, and badge`
6. `b547b2e` `test(fr07): cover quantity controls, total, and delete guard`
7. `894f86a` `test(fr15): cover product list, creation, and name length`
8. `21bf73b` `test(fr15): cover product validation, price boundaries, and category`
9. `e9b6569` `test(fr15): cover product update isolation, edit boundary, and deletion`

### 7.2. Sai sót AI phát hiện khi Human Review & Cách khắc phục
*(Phân tích chi tiết 200–300 từ nằm tại [AI Critique](ai-critique.md); nhật ký đầy đủ nằm tại [AI Audit Appendix](ai-audit.md).)*

1. **Assertion `07-02` (`img`/`svg` count vs visibility) & `07-17` (badge `toContainText("2")`):** Ở `07-02`, việc chỉ đếm phần tử `img`/`svg` không bảo đảm biểu tượng thực sự hiển thị nên đã bổ sung kiểm tra `toBeVisible()`. Ở `07-17`, assertion `toContainText("2")` trên link `Giỏ hàng` có nguy cơ false-pass với `12`/`20` nên đã nâng cấp thành `toHaveText(/(?:^|\D)2(?:\D|$)/)`.
2. **Scoping `.filter({ has / hasNot })` trong Playwright:** AI ban đầu có thể neo locator con theo container cha khiến locator không khớp khi dùng trong `.filter()` — đã chuẩn hóa neo locator con ở `page` và ghi thành quy tắc trong Skill V2.
3. **Đối soát HTML report theo thứ tự mảng:** Bộ đối soát ban đầu giả định thứ tự test trong `results.json` khớp thứ tự summary/detail trong `html/index.html`, gây báo lỗi sai ở `FR-03` slice 1 — đã sửa sang lập chỉ mục theo **unique case ID** (`report-reconciliation.mjs`, `33/33` checks).
4. **Đồng bộ route SPA, Firefox timeout triage & WebKit Tab environment:** Probe thực tế phát hiện `waitForURL('/cart')` trên Chromium có thể resolve trước khi React render nội dung giỏ hàng (đã bổ sung chờ heading trong `main`), Firefox timeout 30s cần đối chiếu trace để tách transient environment issue (`07-03`, `07-18`) khỏi lỗi SUT thật (`07-04`, `07-17`), và WebKit headless bỏ qua `<button>` khi nhấn `Tab` trên cả form đối chứng (đã chuẩn hóa `checkTabEnvironment` để không gán nhầm `environment issue` thành lỗi SUT).
5. **An toàn fixture & evidence hygiene:** Đã siết cơ chế kiểm khớp `id + email` trước mọi lệnh `DELETE`, không đính kèm mật khẩu/JWT vào attachment, và loại 75 raw `trace.zip` khỏi bản công khai `reports/hw04/`.

### 7.3. Agent Skills đã xây dựng & nâng cấp (V2)
- [playwright-automation](../../.agents/skills/playwright-automation/SKILL.md): Chuẩn hóa quy trình 3 giai đoạn (Design → Implementation → Results), UI eligibility, data-driven JSON, multi-browser matrix, provenance SHA-256, triage (`Passed`/`Failed`/`Blocked`/`Environment issue`/`Automation issue`) và publication hygiene.
- [ai-audit](../../.agents/skills/ai-audit/SKILL.md): Chuẩn hóa ghi nhận tương tác AI, human feedback, quyết định phê duyệt, thay đổi và xuất phụ lục minh bạch cho HW04.

---

## 8. Trạng thái Các Hạng mục Còn Mở (Pending)

- **Video demo (Task 2 & Agent Skill §7):** *Pending* — sẽ bổ sung link YouTube unlisted sau khi quay xong.
- **Bảng tự chấm điểm (§15) & tên gói `.zip`:** *Pending* — sẽ chốt điểm tự đánh giá sau khi hoàn tất video và rà soát toàn bộ deliverables.
- **Xuất PDF & Gói nộp Moodle:** *Pending* — sẽ xuất PDF cho `report.md`, AI Critique (200–300 từ), AI Audit Appendix, xuất `docs/hw04/git-log.txt` và đóng gói `23120367_HW04_AI_Automation_<Grade>.zip` ở bước tiếp theo.
