# HW04 — Báo cáo 20 Defect Gốc (Deduplicated)

**MSSV:** `23120367` · **Phạm vi:** `FR-03`, `FR-07`, `FR-15` · **Môi trường chuẩn:** Chromium, Firefox, WebKit (`Playwright 1.65.1`, `locale: vi-VN`, macOS Darwin arm64) · **Trạng thái:** Đã rà soát 63/63 PNG công khai + 2 PNG probe `DEF-FR03-08` và **đã publish 20/20 GitHub Issues (`#1`–`#20`)** tại [thuytranj/HW04-Automation-Testing](https://github.com/thuytranj/HW04-Automation-Testing/issues).

> [!NOTE]
> - Toàn bộ `trace.zip` gốc được giữ riêng tư trong `artifacts/hw04/runs/`.
> - Ca `03-20` trên `WebKit` là **`environment issue`** (WebKit headless bỏ qua `<button>` khi nhấn `Tab` trên cả form đối chứng), **không tính vào danh sách SUT defects**.

## Tổng quan 20 Defects

| Feature | Approved Run ID | Baseline | Số Defect | ID Range | Published GitHub Issues |
| --- | --- | --- | ---: | --- | --- |
| `FR-03` | `2026-12-09T04-05-16-973Z-5fb75878` | `c7b0e9d` | 8 | `DEF-FR03-01` – `DEF-FR03-08` | [#1](https://github.com/thuytranj/HW04-Automation-Testing/issues/1) – [#8](https://github.com/thuytranj/HW04-Automation-Testing/issues/8) |
| `FR-07` | `2026-12-10T10-19-43-370Z-7f0a73ff` | `b547b2e` | 9 | `DEF-FR07-01` – `DEF-FR07-09` | [#9](https://github.com/thuytranj/HW04-Automation-Testing/issues/9) – [#17](https://github.com/thuytranj/HW04-Automation-Testing/issues/17) |
| `FR-15` | `2026-12-10T13-44-57-529Z-baf876d0` | `e9b6569` | 3 | `DEF-FR15-01` – `DEF-FR15-03` | [#18](https://github.com/thuytranj/HW04-Automation-Testing/issues/18) – [#20](https://github.com/thuytranj/HW04-Automation-Testing/issues/20) |

---

## Phần A — FR-03: Quên & Đặt lại mật khẩu (8 Defects)

### DEF-FR03-01 — Thiếu chỉ báo bước (`1/2`, `2/2`) trong luồng quên mật khẩu · [Issue #1](https://github.com/thuytranj/HW04-Automation-Testing/issues/1)
- **Requirement:** `FR-03`, `FR-22` · **Severity:** `Medium`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-01`, `03-07` (Chromium, Firefox, WebKit — 6/6)
- **Reproduction Steps:**
  1. Mở `/login` -> nhấn link **Quên mật khẩu?** để vào `/forgot-password` (bước 1).
  2. Nhập email đã đăng ký -> nhấn **Lấy mã OTP** để chuyển sang form đặt lại mật khẩu (bước 2).
- **Expected:** Giao diện hiển thị chỉ báo bước hiện tại trên tổng số bước (`1/2` ở bước 1 và `2/2` ở bước 2).
- **Observed Actual:** Cả hai bước đều không hiển thị chỉ báo bước trong `main`.
- **Reviewed Screenshots:** [Bước 1 (`03-01`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png) · [Bước 2 (`03-07`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/cb60a7393803f2a6cfdce7ee08eb0105eb428b55.png)

### DEF-FR03-02 — Thiếu hành động "Quay lại đăng nhập" trong nội dung luồng bước 1 · [Issue #2](https://github.com/thuytranj/HW04-Automation-Testing/issues/2)
- **Requirement:** `FR-03` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-02` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Mở `/forgot-password` (bước 1).
  2. Kiểm tra link/button **Quay lại đăng nhập** bên trong nội dung chính (`main`).
- **Expected:** Có liên kết/nút quay lại `/login` trong luồng bước 1.
- **Observed Actual:** Form bước 1 chỉ có ô nhập email và nút **Lấy mã OTP**, vắng mặt hành động quay lại đăng nhập.
- **Reviewed Screenshot:** [Bước 1 thiếu nút quay lại (`03-02`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png)

### DEF-FR03-03 — Ô email bước 1 dùng `type="text"` thay vì `type="email"` · [Issue #3](https://github.com/thuytranj/HW04-Automation-Testing/issues/3)
- **Requirement:** `FR-03`, `FR-22` · **Severity:** `Medium`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-04` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Mở `/forgot-password`.
  2. Nhập `"no-at-sign"` vào ô email và nhấn **Lấy mã OTP**.
- **Expected:** Ô email có `type="email"`, trình duyệt phát hiện `typeMismatch`/`invalid` ở client và không gửi request (`requestCount = 0`).
- **Observed Actual:** Input mang `type="text"`, không chặn ở client và gửi `POST /api/forgot-password` (HTTP `404`).
- **Reviewed Screenshot:** [Input `no-at-sign` không bị chặn (`03-04`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/e1a380697859866b9392463fdc53083a707fe515.png)

### DEF-FR03-04 — Nhãn `Nhập Email của bạn` thiếu ký hiệu bắt buộc `*` · [Issue #4](https://github.com/thuytranj/HW04-Automation-Testing/issues/4)
- **Requirement:** `FR-22` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-21` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Mở `/forgot-password` và quan sát nhãn của ô email.
- **Expected:** Nhãn trường bắt buộc hiển thị dấu `*` (ví dụ `Nhập Email của bạn *`).
- **Observed Actual:** Nhãn chỉ hiển thị `"Nhập Email của bạn"`, không có dấu `*`.
- **Reviewed Screenshot:** [Nhãn thiếu `*` (`03-21`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png)

### DEF-FR03-05 — Hệ thống cấp OTP 4 chữ số thay vì 6 chữ số · [Issue #5](https://github.com/thuytranj/HW04-Automation-Testing/issues/5)
- **Requirement:** `FR-03` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-06` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Mở `/forgot-password`, nhập email đã đăng ký, nhấn **Lấy mã OTP**.
  2. Đọc mã OTP hiển thị trên giao diện demo và nhãn ô nhập OTP.
- **Expected:** Cấp mã OTP gồm 6 chữ số (`^[0-9]{6}$`).
- **Observed Actual:** Hệ thống cấp mã OTP 4 chữ số (ví dụ `8058` trên Chromium) cùng nhãn `Mã OTP (4 số)`.
- **Reviewed Screenshot:** [OTP 4 chữ số (`03-06`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/c1998f35036b7be109aabcea25ca8484de739960.png)

### DEF-FR03-06 — Form đặt lại mật khẩu bước 2 thiếu ô "Xác nhận mật khẩu mới" · [Issue #6](https://github.com/thuytranj/HW04-Automation-Testing/issues/6)
- **Requirement:** `FR-03`, `FR-22` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-08` (Chromium, Firefox, WebKit — 3/3; đồng thời chặn `03-09`, `03-10`)
- **Reproduction Steps:**
  1. Yêu cầu OTP hợp lệ ở `/forgot-password` để chuyển sang bước 2.
  2. Kiểm tra danh sách các ô nhập mật khẩu trên form.
- **Expected:** Có đủ 2 ô `Mật khẩu mới` và `Xác nhận mật khẩu mới` cùng `type="password"`.
- **Observed Actual:** Chỉ có 1 ô `Mật khẩu mới`; thiếu hoàn toàn ô `Xác nhận mật khẩu mới`.
- **Reviewed Screenshot:** [Bước 2 chỉ có 1 ô mật khẩu (`03-08`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/d686910244f05d9022ebcee71a7d13dc4625429c.png)

### DEF-FR03-07 — Lỗi email chưa đăng ký chỉ hiện native `alert`, thiếu lỗi inline · [Issue #7](https://github.com/thuytranj/HW04-Automation-Testing/issues/7)
- **Requirement:** `FR-22` · **Severity:** `Medium`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-09T04-05-16-973Z-5fb75878` · Baseline `c7b0e9d`
- **Affected Cases & Browsers:** `03-22` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Mở `/forgot-password`, nhập email chưa đăng ký, nhấn **Lấy mã OTP**.
  2. Đóng native `alert` và kiểm tra thông báo lỗi inline phía trên nút submit.
- **Expected:** Hiển thị thông báo lỗi inline ngay trong form phía trên nút **Lấy mã OTP**.
- **Observed Actual:** `hasInlineError = false`; form chỉ bật native `alert` và giữ nguyên giao diện trống lỗi.
- **Reviewed Screenshot:** [Không có lỗi inline sau submit (`03-22`)](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9cffe3bfc9a0460620b17b83ce5283abfa59ec5.png)

### DEF-FR03-08 — Validator mật khẩu mới từ chối ký tự đặc biệt hợp lệ (`!`) và chấp nhận khoảng trắng · [Issue #8](https://github.com/thuytranj/HW04-Automation-Testing/issues/8)
- **Requirement:** `FR-03`, `FR-01` · **Severity:** `High`
- **Environment:** `chromium` (probe runtime trên SUT cô lập `2026-12-09T10-09-39-128Z-fr03-def08-probe`, `frontend-web/src/pages/ForgotPassword.jsx#L27`)
- **Affected Cases & Browsers:** `03-10`, `03-15` (cùng gây masked cho `03-11`–`03-14`, `03-17`)
- **Reproduction Steps:**
  1. Vào bước 2 `/forgot-password` với OTP hợp lệ (ví dụ `3025`).
  2. Nhập `Ab1!xyZ2` (có `!`, không khoảng trắng) -> nhấn **Đặt lại mật khẩu**.
  3. Lặp lại với `Abc1 xyZ` (thiếu ký tự đặc biệt thuộc `@$!%*?&`, có khoảng trắng) -> nhấn **Đặt lại mật khẩu**.
- **Expected:** `Ab1!xyZ2` hợp lệ được gửi lên API; `Abc1 xyZ` bị từ chối vì thiếu ký tự đặc biệt.
- **Observed Actual:** `Ab1!xyZ2` bị chặn ở client (`requestCount = 0`) với alert `"Mật khẩu quá yếu!..."`, giữ nguyên `/forgot-password`; ngược lại `Abc1 xyZ` vượt qua client, gửi `POST /api/reset-password` (HTTP `200`) và chuyển `/login`.
- **Reviewed Screenshots:** [`Ab1!xyZ2` bị chặn](../../reports/hw04/supplementary/FR-03/def-fr03-08-valid-special-blocked.png) · [`Abc1 xyZ` được chấp nhận chuyển `/login`](../../reports/hw04/supplementary/FR-03/def-fr03-08-invalid-space-accepted.png)

---

## Phần B — FR-07: Giỏ hàng (9 Defects)

### DEF-FR07-01 — Giỏ hàng trống thiếu hình minh họa hoặc icon · [Issue #9](https://github.com/thuytranj/HW04-Automation-Testing/issues/9)
- **Requirement:** `FR-07`, `FR-24` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-02` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Mở `/cart` trong guest browser context mới (giỏ trống).
- **Expected:** Có hình minh họa hoặc icon (`img`/`svg`) đi kèm thông báo giỏ trống.
- **Observed Actual:** Chỉ có heading `"Giỏ hàng của bạn đang trống"` và link `"Tiếp tục mua sắm"` (`0` `img`/`svg`).
- **Reviewed Screenshot:** [Giỏ trống thiếu minh họa (`07-02`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/947f432b7b681ec4526c7c934a6931d25b169df7.png)

### DEF-FR07-02 — Bảng giỏ hàng đặt tên cột 2 là `"Giá"` thay vì `"Đơn giá"` · [Issue #10](https://github.com/thuytranj/HW04-Automation-Testing/issues/10)
- **Requirement:** `FR-07` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-04` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Thêm `Bàn phím cơ Keychron Q1` từ `/` -> mở `/cart` -> đọc tiêu đề `thead th`.
- **Expected:** 5 cột theo thứ tự `["Sản phẩm", "Đơn giá", "Số lượng", "Thành tiền", "Thao tác"]`.
- **Observed Actual:** Cột 2 hiển thị `"Giá"` thay vì `"Đơn giá"`.
- **Reviewed Screenshot:** [Cột `"Giá"` trên bảng giỏ (`07-04`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/8e08f9c0dfa6f309da9bf1b552c32f629e94aa59.png)

### DEF-FR07-03 — Trang `/cart` thiếu breadcrumb điều hướng trang con · [Issue #11](https://github.com/thuytranj/HW04-Automation-Testing/issues/11)
- **Requirement:** `FR-23` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-18` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Từ `/`, nhấn link `Giỏ hàng` trên navbar để vào `/cart`.
- **Expected:** Hiển thị breadcrumb điều hướng trang con trong `main`.
- **Observed Actual:** Trang `/cart` không có breadcrumb ngoài navbar.
- **Reviewed Screenshot:** [Trang `/cart` thiếu breadcrumb (`07-18`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/3eec1fbd1377def6164d2c283b61386749c5eb47.png)

### DEF-FR07-04 — Thêm cùng sản phẩm tạo dòng mới thay vì gộp và cộng dồn số lượng · [Issue #12](https://github.com/thuytranj/HW04-Automation-Testing/issues/12)
- **Requirement:** `FR-07` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-06`, `07-08` (Chromium, Firefox, WebKit — 6/6)
- **Reproduction Steps:**
  1. (`07-06`) Thêm `Bàn phím cơ Keychron Q1` 2 lần liên tiếp từ `/` -> mở `/cart`.
  2. (`07-08`) Thêm `Keychron Q1`, `AirPods Pro 2`, rồi `Keychron Q1` -> mở `/cart`.
- **Expected:** Gộp `Keychron Q1` thành 1 dòng với số lượng `2` và thành tiền `8.000.000 ₫`.
- **Observed Actual:** `CartContext.jsx` (`addToCart`) nối phần tử mới vào mảng `cart`, tạo `2` dòng `Keychron Q1` (`qty=1` mỗi dòng) ở `07-06` và `3` dòng riêng ở `07-08`.
- **Reviewed Screenshots:** [Thêm liên tiếp (`07-06`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/d6962bafe18cb0c8b6c7bc70a3b6bb109bc702ec.png) · [Thêm xen kẽ (`07-08`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/1c25ef316592ceec43ef061d7dd383bc694c4558.png)

### DEF-FR07-05 — Link `Giỏ hàng` trên navbar thiếu badge số lượng · [Issue #13](https://github.com/thuytranj/HW04-Automation-Testing/issues/13)
- **Requirement:** `FR-23`, `FR-24` · **Severity:** `Medium`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-17` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Ở `/` (giỏ rỗng), thêm `Keychron Q1` và `AirPods Pro 2`, rồi quan sát link `Giỏ hàng` trên navbar.
- **Expected:** Hiển thị badge số lượng `2` cạnh link `Giỏ hàng`.
- **Observed Actual:** Link vẫn chỉ hiển thị chữ `"Giỏ hàng"`, không có badge số lượng.
- **Reviewed Screenshot:** [Navbar thiếu badge (`07-17`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/407de2ffe0b2d0c15b5f3c96eb11c63ea40ae95f.png)

### DEF-FR07-06 — Dòng sản phẩm trong giỏ thiếu nút `+`/`−` để chỉnh số lượng · [Issue #14](https://github.com/thuytranj/HW04-Automation-Testing/issues/14)
- **Requirement:** `FR-07` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-09` (Chromium, Firefox, WebKit — 3/3; đồng thời chặn `07-10`, `07-11`)
- **Reproduction Steps:** Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> kiểm tra ô `Số lượng`.
- **Expected:** Có nút `+`/`−` để tăng/giảm số lượng trực tiếp trong giỏ hàng.
- **Observed Actual:** Cột `Số lượng` chỉ render văn bản tĩnh `"1"`, thiếu hoàn toàn nút `+` và `−`.
- **Reviewed Screenshot:** [Cột Số lượng thiếu nút `+`/`−` (`07-09`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/abc28c1de8052e355491472d90d014d566b83388.png)

### DEF-FR07-07 — Bấm `Xóa` xóa ngay sản phẩm khỏi giỏ mà không có dialog xác nhận · [Issue #15](https://github.com/thuytranj/HW04-Automation-Testing/issues/15)
- **Requirement:** `FR-07`, `FR-24` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-12` (Chromium, Firefox, WebKit — 3/3; đồng thời chặn `07-13`, `07-14`)
- **Reproduction Steps:** Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> bấm `Xóa` ở dòng `Keychron Q1`.
- **Expected:** Xuất hiện dialog xác nhận trước khi xóa; nếu hủy thì giữ nguyên 2 dòng và tổng `10.000.000 ₫`.
- **Observed Actual:** Không có native `dialog` hoặc DOM modal; dòng bị xóa ngay và tổng giảm còn `6.000.000 ₫`.
- **Reviewed Screenshot:** [Dòng bị xóa ngay không xác nhận (`07-12`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/2087d3f00058dd24e6e3e3a8dc9cb5d2231b50b6.png)

### DEF-FR07-08 — Nhãn tổng tiền hiển thị `"Tổng tạm tính"` thay vì `"Tổng cộng"` · [Issue #16](https://github.com/thuytranj/HW04-Automation-Testing/issues/16)
- **Requirement:** `FR-07` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-15` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Thêm `Keychron Q1` và `AirPods Pro 2` -> mở `/cart` -> đọc nhãn vùng tổng tiền.
- **Expected:** Hiển thị nhãn `"Tổng cộng"` kèm giá trị `10.000.000 ₫` (giá trị tính đúng).
- **Observed Actual:** Hiển thị `"Tổng tạm tính: 10.000.000 ₫"`.
- **Reviewed Screenshot:** [Nhãn `"Tổng tạm tính"` (`07-15`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/abc28c1de8052e355491472d90d014d566b83388.png)

### DEF-FR07-09 — Giỏ hàng có sản phẩm dùng nhãn `"← Mua tiếp"` thay vì `"Tiếp tục mua sắm"` · [Issue #17](https://github.com/thuytranj/HW04-Automation-Testing/issues/17)
- **Requirement:** `FR-07` · **Severity:** `Low`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T10-19-43-370Z-7f0a73ff` · Baseline `b547b2e`
- **Affected Cases & Browsers:** `07-16` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:** Thêm `Keychron Q1` -> mở `/cart` -> kiểm tra nhãn liên kết quay lại trang chủ trong `main`.
- **Expected:** Liên kết về `/` mang nhãn `"Tiếp tục mua sắm"`.
- **Observed Actual:** Liên kết về `/` mang nhãn `"← Mua tiếp"`.
- **Reviewed Screenshot:** [Nút `"← Mua tiếp"` (`07-16`)](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/8e08f9c0dfa6f309da9bf1b552c32f629e94aa59.png)

---

## Phần C — FR-15: Quản lý sản phẩm Admin (3 Defects)

### DEF-FR15-01 — Tên sản phẩm vượt 255 ký tự không bị chặn ở UI và được lưu vào DB · [Issue #18](https://github.com/thuytranj/HW04-Automation-Testing/issues/18)
- **Requirement:** `FR-15` · **Severity:** `Medium`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T13-44-57-529Z-baf876d0` · Baseline `e9b6569`
- **Affected Cases & Browsers:** `15-06` (Chromium, Firefox, WebKit — 3/3)
- **Reproduction Steps:**
  1. Đăng nhập Admin -> mở tab **Sản phẩm**.
  2. Nhập tên sản phẩm dài 255 ký tự rồi gõ thêm `'X'` (256 ký tự), điền giá `120000` -> bấm **Lưu sản phẩm**.
- **Expected:** Ngăn nhập quá 255 ký tự (`maxLength={255}`) hoặc từ chối khi lưu.
- **Observed Actual:** Ô nhập không giới hạn độ dài (`App.jsx#L491-L499`) và `POST /api/products` (`server.js#L167-L177`) lưu thành công tên `256` ký tự vào SQLite.
- **Reviewed Screenshot:** [Tên 256 ký tự không bị chặn (`15-06`)](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/58747142bf689158f2cc7c33c0fa820cd51ee76e.png)

### DEF-FR15-02 — Thiếu kiểm tra giá dương bắt buộc khi thêm mới (`""`, `0`, `-1`) và khi sửa (`0`) · [Issue #19](https://github.com/thuytranj/HW04-Automation-Testing/issues/19)
- **Requirement:** `FR-15` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T13-44-57-529Z-baf876d0` · Baseline `e9b6569`
- **Affected Cases & Browsers:** `15-07`, `15-08`, `15-09`, `15-14` (Chromium, Firefox, WebKit — 12/12)
- **Reproduction Steps:**
  1. Ở form **Sản phẩm**, thêm mới sản phẩm với giá rỗng `""` (`15-07`), `0` (`15-08`), hoặc `-1` (`15-09`) -> bấm **Lưu sản phẩm**.
  2. Hoặc sửa sản phẩm `P` từ `120000` về `0` (`15-14`) -> bấm **Lưu sản phẩm**.
- **Expected:** Từ chối giá rỗng, `0`, hoặc số âm; không ghi vào database.
- **Observed Actual:** `App.jsx#L500-L508` thiếu `required`/`min` và `POST`/`PUT /api/products` (`server.js#L167-L189`) trả HTTP `200`, lưu giá không hợp lệ vào SQLite.
- **Reviewed Screenshots:** [`15-07` giá rỗng](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/758757086106ac1a36bb2304720e836215bb7593.png) · [`15-08` giá `0`](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/827804d461e9ab5e62fd8a37b2eea305b123bdb5.png) · [`15-09` giá `-1`](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/7815403ad2130b4014fef300bd6103e3399ad29d.png) · [`15-14` sửa giá `0`](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/121ed802c7e6bf50c8c6e25724180b7a18578993.png)

### DEF-FR15-03 — Sau khi sửa sản phẩm, state UI giữ giá cũ của đích và ghi đè tên mọi dòng khác (lỗi UI state, DB không hỏng) · [Issue #20](https://github.com/thuytranj/HW04-Automation-Testing/issues/20)
- **Requirement:** `FR-15` · **Severity:** `High`
- **Environment:** `chromium`, `firefox`, `webkit` · `locale: vi-VN` · Run `2026-12-10T13-44-57-529Z-baf876d0` · Baseline `e9b6569`
- **Affected Cases & Browsers:** `15-12`, `15-13` (Chromium, Firefox, WebKit — 6/6)
- **Reproduction Steps:**
  1. Tạo sản phẩm `P` (`120000`) và `Q` (`210000`).
  2. Sửa `P` thành `P′` với giá `150000` -> bấm **Lưu sản phẩm**.
  3. Quan sát bảng ngay sau khi lưu (trước reload), sau đó reload trang và kiểm tra dữ liệu.
- **Expected:** Ngay sau khi lưu, chỉ dòng `P` cập nhật tên mới và giá `150000 ₫`, dòng `Q` và các sản phẩm khác giữ nguyên.
- **Observed Actual:** Trước reload (`App.jsx#L108-L115` `fakeMassUpdatedProducts`), `15-12` ghi nhận giá của `P` trên UI vẫn giữ `120000 ₫` và `15-13` ghi nhận tên mọi sản phẩm khác (kể cả `Q`) bị ghi đè thành tên mới của `P`. Sau khi reload (`eceef083...png`) và đối chiếu API `GET /api/products`, SQLite lưu đúng `P′` (`150000`) và giữ nguyên `Q` (`server.js#L182`).
- **Reviewed Screenshots:** [Pre-reload UI ghi đè tên toàn bảng (`15-13`)](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/80cf4a5764cf1049308aa02ac6a6cef74e4bfd43.png) · [Post-reload DB đúng `150000 ₫` (`15-12`)](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/eceef083270360c414019718d9624b865bc84333.png)
