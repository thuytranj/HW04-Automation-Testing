# HW04 — GitHub Issue Drafts (20 Deduplicated Defects)

**Trạng thái:** Draft đã rà soát, **chưa publish lên GitHub**. Nguồn chi tiết tại [defects.md](defects.md).

---

### Issue 1 — `[FR-03][Medium] Thiếu chỉ báo bước (1/2, 2/2) trong luồng quên mật khẩu` (`DEF-FR03-01`)
- **Labels:** `bug`, `FR-03`, `FR-22`, `severity:medium`
- **Body:**
  - **Requirement:** FR-03, FR-22 · **Affected Cases:** `03-01`, `03-07` · **Browsers:** Chromium, Firefox, WebKit (`locale: vi-VN`, Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/login` -> click **Quên mật khẩu?** (bước 1) -> gửi email đã đăng ký để vào bước 2.
  - **Expected:** Hiển thị chỉ báo `1/2` ở bước 1 và `2/2` ở bước 2.
  - **Actual:** Cả hai bước không hiển thị chỉ báo bước trong `main`.
  - **Screenshots:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png`, `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/cb60a7393803f2a6cfdce7ee08eb0105eb428b55.png`

### Issue 2 — `[FR-03][Low] Thiếu hành động "Quay lại đăng nhập" ở bước 1 quên mật khẩu` (`DEF-FR03-02`)
- **Labels:** `bug`, `FR-03`, `severity:low`
- **Body:**
  - **Requirement:** FR-03 · **Affected Case:** `03-02` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/forgot-password` -> kiểm tra link/button **Quay lại đăng nhập** trong `main`.
  - **Expected:** Có action quay lại `/login`.
  - **Actual:** Vắng mặt ở bước 1.
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png`

### Issue 3 — `[FR-03][Medium] Ô email bước 1 dùng type="text" thay vì type="email"` (`DEF-FR03-03`)
- **Labels:** `bug`, `FR-03`, `FR-22`, `severity:medium`
- **Body:**
  - **Requirement:** FR-03, FR-22 · **Affected Case:** `03-04` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/forgot-password` -> nhập `"no-at-sign"` -> bấm **Lấy mã OTP**.
  - **Expected:** `type="email"`, client chặn và không gửi request.
  - **Actual:** `type="text"`, gửi `POST /api/forgot-password` (HTTP `404`).
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/e1a380697859866b9392463fdc53083a707fe515.png`

### Issue 4 — `[FR-03][Low] Nhãn "Nhập Email của bạn" thiếu ký hiệu bắt buộc *` (`DEF-FR03-04`)
- **Labels:** `bug`, `FR-22`, `severity:low`
- **Body:**
  - **Requirement:** FR-22 · **Affected Case:** `03-21` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/forgot-password` -> quan sát nhãn ô email.
  - **Expected:** Có dấu `*` cạnh nhãn trường bắt buộc.
  - **Actual:** Chỉ hiển thị `"Nhập Email của bạn"`.
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9b8244381dec3d53ce1bc223635af626776eef1.png`

### Issue 5 — `[FR-03][High] Hệ thống cấp mã OTP 4 chữ số thay vì 6 chữ số` (`DEF-FR03-05`)
- **Labels:** `bug`, `FR-03`, `severity:high`
- **Body:**
  - **Requirement:** FR-03 · **Affected Case:** `03-06` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/forgot-password` -> nhập email đã đăng ký -> bấm **Lấy mã OTP**.
  - **Expected:** OTP 6 chữ số (`^[0-9]{6}$`).
  - **Actual:** Trả OTP 4 chữ số (ví dụ `8058`) và nhãn `Mã OTP (4 số)`.
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/c1998f35036b7be109aabcea25ca8484de739960.png`

### Issue 6 — `[FR-03][High] Form đặt lại mật khẩu bước 2 thiếu ô "Xác nhận mật khẩu mới"` (`DEF-FR03-06`)
- **Labels:** `bug`, `FR-03`, `FR-22`, `severity:high`
- **Body:**
  - **Requirement:** FR-03, FR-22 · **Affected Case:** `03-08` (chặn `03-09`, `03-10`) · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Xin OTP hợp lệ để vào bước 2 `/forgot-password`.
  - **Expected:** Có 2 ô `Mật khẩu mới` và `Xác nhận mật khẩu mới` (`type="password"`).
  - **Actual:** Chỉ có 1 ô `Mật khẩu mới`.
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/d686910244f05d9022ebcee71a7d13dc4625429c.png`

### Issue 7 — `[FR-03][Medium] Lỗi email chưa đăng ký chỉ hiện native alert, thiếu lỗi inline` (`DEF-FR03-07`)
- **Labels:** `bug`, `FR-22`, `severity:medium`
- **Body:**
  - **Requirement:** FR-22 · **Affected Case:** `03-22` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-09T04-05-16-973Z-5fb75878`)
  - **Steps:** Mở `/forgot-password` -> nhập email chưa đăng ký -> bấm **Lấy mã OTP**.
  - **Expected:** Hiện lỗi inline trong form phía trên nút submit.
  - **Actual:** Chỉ hiện native `alert`, `hasInlineError = false`.
  - **Screenshot:** `reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/data/f9cffe3bfc9a0460620b17b83ce5283abfa59ec5.png`

### Issue 8 — `[FR-03][High] Validator mật khẩu mới từ chối ký tự đặc biệt (!) và chấp nhận khoảng trắng` (`DEF-FR03-08`)
- **Labels:** `bug`, `FR-03`, `FR-01`, `severity:high`
- **Body:**
  - **Requirement:** FR-03, FR-01 · **Affected Cases:** `03-10`, `03-15` (masked `03-11`–`03-14`, `03-17`) · **Browsers:** Chromium (probe `2026-12-09T10-09-39-128Z-fr03-def08-probe`)
  - **Steps:** Vào bước 2 với OTP hợp lệ -> thử `Ab1!xyZ2` rồi thử `Abc1 xyZ`.
  - **Expected:** `Ab1!xyZ2` hợp lệ được gửi; `Abc1 xyZ` bị từ chối.
  - **Actual:** `Ab1!xyZ2` bị chặn ở client (`requestCount = 0`); `Abc1 xyZ` gửi `POST /api/reset-password` (HTTP `200`) và chuyển `/login`.
  - **Screenshots:** `reports/hw04/supplementary/FR-03/def-fr03-08-valid-special-blocked.png`, `reports/hw04/supplementary/FR-03/def-fr03-08-invalid-space-accepted.png`

---

### Issue 9 — `[FR-07][Low] Giỏ hàng trống thiếu hình minh họa hoặc icon` (`DEF-FR07-01`)
- **Labels:** `bug`, `FR-07`, `FR-24`, `severity:low`
- **Body:**
  - **Requirement:** FR-07, FR-24 · **Affected Case:** `07-02` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Mở `/cart` trong guest context mới.
  - **Expected:** Có hình minh họa/icon đi kèm thông báo giỏ trống.
  - **Actual:** Chỉ có text và link `"Tiếp tục mua sắm"` (`0` `img`/`svg`).
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/947f432b7b681ec4526c7c934a6931d25b169df7.png`

### Issue 10 — `[FR-07][Low] Bảng giỏ hàng dùng tên cột "Giá" thay vì "Đơn giá"` (`DEF-FR07-02`)
- **Labels:** `bug`, `FR-07`, `severity:low`
- **Body:**
  - **Requirement:** FR-07 · **Affected Case:** `07-04` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm sản phẩm và mở `/cart` -> đọc `thead th`.
  - **Expected:** Cột 2 là `"Đơn giá"`.
  - **Actual:** Cột 2 là `"Giá"`.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/8e08f9c0dfa6f309da9bf1b552c32f629e94aa59.png`

### Issue 11 — `[FR-07][Low] Trang /cart thiếu breadcrumb điều hướng trang con` (`DEF-FR07-03`)
- **Labels:** `bug`, `FR-23`, `severity:low`
- **Body:**
  - **Requirement:** FR-23 · **Affected Case:** `07-18` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Từ `/`, bấm `Giỏ hàng` trên navbar để vào `/cart`.
  - **Expected:** Hiển thị breadcrumb trong `main`.
  - **Actual:** Không có breadcrumb ngoài navbar.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/3eec1fbd1377def6164d2c283b61386749c5eb47.png`

### Issue 12 — `[FR-07][High] Thêm cùng sản phẩm tạo dòng mới thay vì gộp và cộng dồn số lượng` (`DEF-FR07-04`)
- **Labels:** `bug`, `FR-07`, `severity:high`
- **Body:**
  - **Requirement:** FR-07 · **Affected Cases:** `07-06`, `07-08` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm `Keychron Q1` 2 lần (liên tiếp hoặc xen kẽ `AirPods Pro 2`) -> mở `/cart`.
  - **Expected:** Gộp thành 1 dòng `Keychron Q1` với `Số lượng = 2`.
  - **Actual:** Tạo 2 dòng `Keychron Q1` tách biệt (`qty = 1` mỗi dòng).
  - **Screenshots:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/d6962bafe18cb0c8b6c7bc70a3b6bb109bc702ec.png`, `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/1c25ef316592ceec43ef061d7dd383bc694c4558.png`

### Issue 13 — `[FR-07][Medium] Link Giỏ hàng trên navbar thiếu badge số lượng` (`DEF-FR07-05`)
- **Labels:** `bug`, `FR-23`, `FR-24`, `severity:medium`
- **Body:**
  - **Requirement:** FR-23, FR-24 · **Affected Case:** `07-17` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm 2 sản phẩm từ `/` -> quan sát link `Giỏ hàng` trên navbar.
  - **Expected:** Hiện badge số lượng `2`.
  - **Actual:** Chỉ hiện `"Giỏ hàng"`, không có badge.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/407de2ffe0b2d0c15b5f3c96eb11c63ea40ae95f.png`

### Issue 14 — `[FR-07][High] Dòng sản phẩm trong giỏ thiếu nút +/− để chỉnh số lượng` (`DEF-FR07-06`)
- **Labels:** `bug`, `FR-07`, `severity:high`
- **Body:**
  - **Requirement:** FR-07 · **Affected Case:** `07-09` (chặn `07-10`, `07-11`) · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm sản phẩm -> mở `/cart` -> kiểm tra ô `Số lượng`.
  - **Expected:** Có nút `+`/`−` để tăng/giảm số lượng.
  - **Actual:** Chỉ hiển thị text tĩnh `"1"`, thiếu nút `+`/`−`.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/abc28c1de8052e355491472d90d014d566b83388.png`

### Issue 15 — `[FR-07][High] Bấm Xóa xóa ngay sản phẩm khỏi giỏ mà không có dialog xác nhận` (`DEF-FR07-07`)
- **Labels:** `bug`, `FR-07`, `FR-24`, `severity:high`
- **Body:**
  - **Requirement:** FR-07, FR-24 · **Affected Case:** `07-12` (chặn `07-13`, `07-14`) · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm 2 sản phẩm -> mở `/cart` -> bấm `Xóa` ở dòng 1.
  - **Expected:** Hiện dialog xác nhận trước khi xóa.
  - **Actual:** Xóa ngay lập tức không có dialog xác nhận.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/2087d3f00058dd24e6e3e3a8dc9cb5d2231b50b6.png`

### Issue 16 — `[FR-07][Low] Nhãn tổng tiền hiển thị "Tổng tạm tính" thay vì "Tổng cộng"` (`DEF-FR07-08`)
- **Labels:** `bug`, `FR-07`, `severity:low`
- **Body:**
  - **Requirement:** FR-07 · **Affected Case:** `07-15` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm 2 sản phẩm -> mở `/cart` -> đọc nhãn tổng tiền.
  - **Expected:** Nhãn `"Tổng cộng"` (giá trị `10.000.000 ₫` đúng).
  - **Actual:** Hiển thị `"Tổng tạm tính: 10.000.000 ₫"`.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/abc28c1de8052e355491472d90d014d566b83388.png`

### Issue 17 — `[FR-07][Low] Giỏ hàng có sản phẩm dùng nhãn "← Mua tiếp" thay vì "Tiếp tục mua sắm"` (`DEF-FR07-09`)
- **Labels:** `bug`, `FR-07`, `severity:low`
- **Body:**
  - **Requirement:** FR-07 · **Affected Case:** `07-16` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T10-19-43-370Z-7f0a73ff`)
  - **Steps:** Thêm sản phẩm -> mở `/cart` -> kiểm tra nhãn link về `/`.
  - **Expected:** `"Tiếp tục mua sắm"`.
  - **Actual:** `"← Mua tiếp"`.
  - **Screenshot:** `reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/data/8e08f9c0dfa6f309da9bf1b552c32f629e94aa59.png`

---

### Issue 18 — `[FR-15][Medium] Tên sản phẩm vượt 255 ký tự không bị chặn ở UI và được lưu vào DB` (`DEF-FR15-01`)
- **Labels:** `bug`, `FR-15`, `severity:medium`
- **Body:**
  - **Requirement:** FR-15 · **Affected Case:** `15-06` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T13-44-57-529Z-baf876d0`)
  - **Steps:** Đăng nhập Admin -> tab Sản phẩm -> nhập tên 256 ký tự, giá `120000` -> bấm **Lưu sản phẩm**.
  - **Expected:** Chặn nhập quá 255 ký tự hoặc từ chối khi lưu.
  - **Actual:** Lưu thành công tên 256 ký tự vào SQLite.
  - **Screenshot:** `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/58747142bf689158f2cc7c33c0fa820cd51ee76e.png`

### Issue 19 — `[FR-15][High] Thiếu kiểm tra giá dương bắt buộc khi thêm mới ("", 0, -1) và khi sửa (0)` (`DEF-FR15-02`)
- **Labels:** `bug`, `FR-15`, `severity:high`
- **Body:**
  - **Requirement:** FR-15 · **Affected Cases:** `15-07`, `15-08`, `15-09`, `15-14` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T13-44-57-529Z-baf876d0`)
  - **Steps:** Thêm mới với giá `""`, `0`, `-1`, hoặc sửa giá sản phẩm về `0` -> bấm **Lưu sản phẩm**.
  - **Expected:** Từ chối giá rỗng/0/âm và không ghi DB.
  - **Actual:** HTTP `200`, ghi giá trị không hợp lệ vào SQLite.
  - **Screenshots:** `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/758757086106ac1a36bb2304720e836215bb7593.png`, `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/827804d461e9ab5e62fd8a37b2eea305b123bdb5.png`, `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/7815403ad2130b4014fef300bd6103e3399ad29d.png`, `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/121ed802c7e6bf50c8c6e25724180b7a18578993.png`

### Issue 20 — `[FR-15][High] State UI sau khi sửa sản phẩm giữ giá cũ và ghi đè tên mọi dòng khác` (`DEF-FR15-03`)
- **Labels:** `bug`, `FR-15`, `severity:high`
- **Body:**
  - **Requirement:** FR-15 · **Affected Cases:** `15-12`, `15-13` · **Browsers:** Chromium, Firefox, WebKit (Run `2026-12-10T13-44-57-529Z-baf876d0`)
  - **Steps:** Tạo `P` (`120000`) và `Q` (`210000`) -> sửa `P` thành `P′` (`150000`) -> quan sát bảng trước và sau reload.
  - **Expected:** Chỉ `P` đổi tên và giá `150000 ₫`, `Q` giữ nguyên.
  - **Actual:** Trước reload, `P` giữ giá cũ `120000 ₫` (`15-12` assertion log) và mọi dòng khác kể cả `Q` bị ghi đè tên thành `P′` (`App.jsx#L108-L115`). Sau reload, SQLite lưu đúng `P′` (`150000 ₫`) và giữ nguyên `Q` (`server.js#L182`).
  - **Screenshots:** `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/80cf4a5764cf1049308aa02ac6a6cef74e4bfd43.png` (pre-reload), `reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/data/eceef083270360c414019718d9624b865bc84333.png` (post-reload)
