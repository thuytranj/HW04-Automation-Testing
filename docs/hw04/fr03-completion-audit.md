# FR-03 — Completion Audit theo HW04 Rubric

**Phạm vi:** `FR-03` (Quên và đặt lại mật khẩu 2 bước) · **MSSV:** `23120367` · **Baseline:** `c7b0e9d608d26e3adc416c13d838a3ef8e81d8a3`

## 1. Đối chiếu Script, Coverage, JSON, Assertion Patterns & Commit History

| Hạng mục | Yêu cầu HW04 / Plan | Trạng thái thực tế | Bằng chứng |
| --- | --- | --- | --- |
| Commit history | Chia slice có ý nghĩa, mỗi commit thêm/sửa `.spec.ts` | **3 commit riêng** (`3/8` mốc toàn bài) | `f7e00c6` (slice 1), `68f1309` (slice 2), `c7b0e9d` (slice 3) |
| External JSON | Dữ liệu ngoài, ID duy nhất, không hardcode trong spec | **16 rows** (`03-01–03-08`, `03-16`, `03-18–03-24`) + `fr03-fixture.json` | [fr03.json](../../tests/playwright/data/fr03.json) · [fr03.ts](../../tests/playwright/fixtures/fr03.ts) |
| Độ phủ yêu cầu | ≥ 12 ca trực tiếp FR-03 + ca UI đi kèm, 3 browsers | **12 direct FR-03** + **4 FR-21/22** = **16 IDs × 3 = 48 combinations** | [fr03-matrix-review.md](fr03-matrix-review.md) |
| Assertion patterns | ≥ 3 nhóm assertion thực chất | **3 nhóm:** URL/visibility, attribute/value/text, HTML5 validity/events/focus/network-dialog | `fr03-request.spec.ts`, `fr03-otp.spec.ts`, `fr03-reset.spec.ts` |
| Báo cáo & đối soát | HTML + JSON theo browser, có MSSV & ISO timestamp | **3/3 verified**, `Run by: 23120367`, ISO timestamp, 48 attempts, 72 attachment links | `report:check` trên `2026-12-09T04-05-16-973Z-5fb75878` |

## 2. Xác minh Report Provenance (Toàn bộ 81/81 Execution Inputs)

- Lượt matrix `2026-12-09T04-05-16-973Z-5fb75878` ([run.json](../../artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/run.json)) chạy ngay trước commit `c7b0e9d` nên manifest ghi `source.revision: 68f1309` (`dirty: true`).
- Đã kiểm tra SHA-256 của **toàn bộ 81/81 execution inputs** trong `run.source.inputs` (gồm `backend/`, `frontend-web/`, `frontend-admin/`, runner scripts, lockfiles, `data/`, `fixtures/` và `specs/`): **0 working tree mismatches** và **0 `HEAD` (`c7b0e9d`) mismatches**. Không cần rerun.

## 3. Đánh giá 8 ca submit chuyên sâu chưa automate (`03-09–03-15`, `03-17`)

Ngoài 8 ca đã chạy, đã chạy thêm probe runtime trên SUT cô lập ([2026-12-09T10-09-39-128Z-fr03-def08-probe](../../artifacts/hw04/runs/2026-12-09T10-09-39-128Z-fr03-def08-probe/inspection.json)) để xác minh hành vi validator mật khẩu thực tế và chụp bằng chứng:
- Nhập mật khẩu hợp lệ theo SRS FR-01 `Ab1!xyZ2` (có `!`, không khoảng trắng) cùng OTP đã cấp: bị chặn ở client (`requestCount: 0`), hiện `alert` `"Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."`, giữ nguyên `/forgot-password`.
- Nhập mật khẩu thiếu ký tự đặc biệt thuộc `@$!%*?&` nhưng có khoảng trắng `Abc1 xyZ` (`03-15`): vượt qua client validator, gửi `POST /api/reset-password` (HTTP `200`), hiện `alert` `"Đổi mật khẩu thành công!"` và chuyển `/login`.

Riêng đối với **03-15**, cần phân biệt rõ hai mức đánh giá:
- **Full end-to-end SRS reset workflow:** **Blocked** do thiếu đồng thời OTP 6 số (`03-06`) và ô `Xác nhận mật khẩu mới` (`03-08`).
- **Password policy validation (`DEF-FR03-08`):** **Confirmed Fail SUT** vì bằng chứng runtime chứng minh validator mật khẩu mới chấp nhận `Abc1 xyZ` (HTTP `200`) và từ chối `Ab1!xyZ2`.

| ID | Nội dung kiểm | Khả năng đánh giá | Nguyên nhân gốc có bằng chứng runtime |
| --- | --- | --- | --- |
| `03-09` | Hai mật khẩu mới lệch nhau (`Ab1!xyZ2` / `Ab1!xyZ3`) | **Blocked** | Thiếu ô `Xác nhận mật khẩu mới` ở bước 2 (`03-08`), không thể tạo đầu vào lệch nhau qua UI. |
| `03-10` | Reset thành công + hậu kiểm login | **Blocked** | Thiếu OTP 6 số (`03-06`), thiếu ô xác nhận (`03-08`), và validator client chặn `Ab1!xyZ2` (`requestCount: 0`). |
| `03-11` | Biên độ dài 7 (`Ab1!xyz`) | **Blocked / Masked** | Validator client trả cùng `alert` chung và chặn cả bộ đối chứng `Ab1!xyZ2`, không cô lập được lỗi độ dài. |
| `03-12` | Thiếu chữ hoa (`ab1!xyzz`) | **Blocked / Masked** | Cùng `alert` chung, không cô lập được quy tắc chữ hoa với lỗi `!` / thiếu khoảng trắng. |
| `03-13` | Thiếu chữ thường (`AB1!XYZZ`) | **Blocked / Masked** | Cùng `alert` chung, không cô lập được quy tắc chữ thường. |
| `03-14` | Thiếu chữ số (`Abc!xyzz`) | **Blocked / Masked** | Cùng `alert` chung, không cô lập được quy tắc chữ số. |
| `03-15` | Thiếu ký tự đặc biệt `@$!%*?&` (`Abc1 xyZ`) | **Full workflow: Blocked** · **Password policy: Confirmed Fail SUT** | Probe runtime xác nhận SUT *chấp nhận* `Abc1 xyZ` (HTTP `200`, ngược FR-01), trong khi full workflow SRS vẫn thiếu OTP 6 số và ô xác nhận. |
| `03-17` | Sai OTP 6 số (đổi 1 chữ số của mã A) | **Blocked** | SUT chỉ cấp OTP 4 số (`03-06`) và validator client chặn `Ab1!xyZ2` trước khi gửi `POST /api/reset-password`. |

*(Ba ca API bổ trợ `03-S01`, `03-S02`, `03-S03` giữ ngoài chỉ tiêu UI theo test plan đã duyệt.)*

## 4. Draft Defect Reports (Chưa publish GitHub Issues)

Bằng chứng chính từ lượt `2026-12-09T04-05-16-973Z-5fb75878` (`chromium`, `firefox`, `webkit` dưới `artifacts/hw04/runs/2026-12-09T04-05-16-973Z-5fb75878/FR-03/<browser>/test-results/`) và probe `2026-12-09T09-41-46-667Z-fr03-validator-probe`.

- **DEF-FR03-01** (`03-01`, `03-07` · FR-03, FR-22 · **Medium**): Thiếu chỉ báo bước (`1/2`, `2/2`) trong luồng quên mật khẩu.
  - *Repro*: Mở `/login` -> click **Quên mật khẩu?** (bước 1) -> xin OTP với tài khoản đã đăng ký (bước 2).
  - *Expected vs Observed*: SRS yêu cầu hiển thị bước hiện tại/tổng số bước (`1/2`, `2/2`); thực tế không hiển thị ở cả hai bước trên Chromium/Firefox/WebKit.
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-request-03-01-Mở-bước-lấy-OTP-từ-trang-đăng-nhập-chromium/test-failed-1.png` và `.../FR-03-fr03-otp-03-07-Hiển--bfaa6-i-vào-form-đặt-lại-mật-khẩu-chromium/test-failed-1.png` (+ `trace.zip`).
- **DEF-FR03-02** (`03-02` · FR-03 · **Low**): Thiếu hành động **Quay lại đăng nhập** trong nội dung luồng bước 1.
  - *Repro*: Mở `/forgot-password` -> kiểm tra link/button **Quay lại đăng nhập** trong `main`.
  - *Expected vs Observed*: Có action quay lại `/login` trong luồng; thực tế vắng mặt trên cả 3 browsers.
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-request-03-02-Quay-lại-đăng-nhập-từ-bước-lấy-OTP-chromium/test-failed-1.png`.
- **DEF-FR03-03** (`03-04` · FR-03, FR-22 · **Medium**): Ô email bước 1 dùng `type="text"` thay vì `type="email"`.
  - *Repro*: Mở `/forgot-password` -> nhập `"no-at-sign"` -> bấm **Lấy mã OTP**.
  - *Expected vs Observed*: Ô email có `type="email"`, phát `typeMismatch` / `invalid` và `requestCount=0`; thực tế input là `type="text"`, gửi `POST /api/forgot-password` (HTTP `404`).
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-request-03-04-Ô-218a4--diện-địa-chỉ-sai-định-dạng-chromium/test-failed-1.png`.
- **DEF-FR03-04** (`03-21` · FR-22 · **Low**): Nhãn `Nhập Email của bạn` thiếu ký hiệu bắt buộc `*`.
  - *Repro*: Mở `/forgot-password` -> quan sát nhãn cạnh ô email.
  - *Expected vs Observed*: Hiển thị dấu `*` cạnh nhãn trường bắt buộc; thực tế chỉ hiện `"Nhập Email của bạn"`.
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-request-03-21-Nhãn-email-hiển-thị-dấu-bắt-buộc-chromium/test-failed-1.png`.
- **DEF-FR03-05** (`03-06` · FR-03 · **High**): Hệ thống cấp OTP 4 chữ số thay vì 6 chữ số.
  - *Repro*: Mở `/forgot-password` -> nhập email đã đăng ký -> bấm **Lấy mã OTP**.
  - *Expected vs Observed*: OTP demo khớp `^[0-9]{6}$`; thực tế SUT trả mã 4 chữ số (ví dụ `"8058"` trên Chromium).
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-otp-03-06-Cấp-m-18abf-chữ-số-cho-email-đã-đăng-ký-chromium/test-failed-1.png`.
- **DEF-FR03-06** (`03-08` · FR-03, FR-22 · **High**): Form đặt lại mật khẩu bước 2 thiếu ô **Xác nhận mật khẩu mới**.
  - *Repro*: Xin OTP hợp lệ để vào bước 2 -> kiểm tra các ô mật khẩu.
  - *Expected vs Observed*: Có hai ô `Mật khẩu mới` và `Xác nhận mật khẩu mới` cùng `type="password"`; thực tế chỉ có ô `Mật khẩu mới`.
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-otp-03-08-Form--98c19-khẩu-phân-biệt-và-che-ký-tự-chromium/test-failed-1.png`.
- **DEF-FR03-07** (`03-22` · FR-22 · **Medium**): Lỗi email chưa đăng ký chỉ hiện native `alert`, thiếu lỗi inline phía trên nút **Lấy mã OTP**.
  - *Repro*: Mở `/forgot-password` -> nhập email chưa đăng ký -> bấm **Lấy mã OTP**.
  - *Expected vs Observed*: Có thông báo lỗi inline trong form phía trên nút submit; thực tế `hasInlineError=false`, chỉ hiện native `alert`.
  - *Evidence*: `.../chromium/test-results/FR-03-fr03-otp-03-22-Hiển--5335a-y-mã-khi-email-chưa-đăng-ký-chromium/test-failed-1.png`.
- **DEF-FR03-08** (`03-10`, `03-11–03-15`, `03-17` · FR-03, FR-01 · **High**): Validator mật khẩu mới ở bước 2 từ chối ký tự đặc biệt hợp lệ (`!`) và chấp nhận khoảng trắng.
  - *Repro*: Vào bước 2 với OTP hợp lệ -> thử `Ab1!xyZ2` rồi thử `Abc1 xyZ` -> bấm **Đặt lại mật khẩu**.
  - *Expected vs Observed*: `Ab1!xyZ2` hợp lệ (được gửi), `Abc1 xyZ` bị từ chối vì thiếu ký tự thuộc `@$!%*?&`; thực tế `Ab1!xyZ2` bị chặn ở client (`requestCount=0`, alert yếu), còn `Abc1 xyZ` gửi `POST /api/reset-password` trả HTTP `200` và chuyển `/login`.
  - *Evidence*: [inspection.json](../../artifacts/hw04/runs/2026-12-09T10-09-39-128Z-fr03-def08-probe/inspection.json), `artifacts/hw04/runs/2026-12-09T10-09-39-128Z-fr03-def08-probe/def-fr03-08-valid-special-blocked.png`, `artifacts/hw04/runs/2026-12-09T10-09-39-128Z-fr03-def08-probe/def-fr03-08-invalid-space-accepted.png`, và `frontend-web/src/pages/ForgotPassword.jsx#L27`.

## 5. Đề xuất cải tiến Skill V2 (Chưa sửa `.agents/skills/`)

1. **Quy tắc scoping cho `.filter({ has / hasNot })` (`implementation.md`)**: Locator con truyền vào `.filter({ has })` / `.filter({ hasNot })` phải neo ở `page` (`page.getByRole(...)` hoặc `locator.page().locator(...)`), tránh neo ở container ngoài (`main`, `form`).
2. **Đối soát report theo ID duy nhất (`results.md`)**: Ghép ca giữa JSON, HTML summary và HTML detail theo unique case ID thay vì theo thứ tự mảng.
3. **Xác minh provenance toàn bộ inputs (`results.md` / `records.md`)**: Đối chiếu SHA-256 của toàn bộ `run.source.inputs` với `HEAD` để xác nhận tính toàn vẹn trước/sau commit mà không cần rerun.
4. **Cleanup an toàn theo ownership và bảo mật evidence (`implementation.md`)**: Xác minh khớp `id + email` trước mọi lệnh `DELETE` (kể cả fallback khi setup fail) và không đính kèm mật khẩu/token vào `testInfo.attach` hay `page.request`.
5. **Đối chứng bàn phím runtime cho WebKit (`design.md` / `implementation.md`)**: Chuẩn hóa `checkTabEnvironment` trên trang trắng để phân biệt `environment issue` với lỗi focus của SUT.
