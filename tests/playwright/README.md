# HW04 Playwright runner

Chạy các lệnh sau từ repo root. Ghi lại commit đã checkout và dùng Node.js từ `22.12.0` theo `package.json`. Môi trường tham chiếu cho V-003 là macOS arm64, Node `24.23.0`, npm `11.21.3` và Playwright `1.65.1`. Lockfiles cố định phiên bản npm packages.

```sh
npm --prefix tests/playwright ci
npm --prefix tests/playwright run browsers:install
npm --prefix tests/playwright run typecheck
npm --prefix tests/playwright run check:runner
npm --prefix tests/playwright run matrix:list
npm --prefix tests/playwright run smoke
```

Dùng `npm --prefix tests/playwright run smoke -- --feature FR-03 --browser chromium` để chạy một cặp. Mỗi lượt có run ID riêng. Runner chuẩn bị bản sao của backend, web và admin với SQLite riêng, rồi chạy tuần tự một worker. Ba smoke route kiểm các dấu hiệu nhận diện trang và locale `vi-VN`.

## Quyền và phụ thuộc runtime

- Quyền mở cổng TCP động và gửi yêu cầu HTTP trên `127.0.0.1`. Ba dịch vụ test chỉ lắng nghe trên loopback. Hệ điều hành cần cho phép runner quản lý các nhóm tiến trình con.
- Quyền khởi chạy các browser headless cùng các tiến trình phụ, thư mục profile tạm ghi được và thư viện hệ thống tương ứng của Playwright. Trên macOS, Chromium cần IPC của hệ thống, bao gồm đăng ký Mach port. Firefox dùng app-data theo từng cặp chạy dưới vùng artifact.
- Quyền ghi vào `tests/playwright/node_modules/`, `artifacts/hw04/` và cache/tệp tạm dùng cho npm, Playwright và SQLite native addon. Khi phải biên dịch SQLite, node-gyp cần Node headers, Python và toolchain hệ thống. Lần cài đầu cần truy cập các nguồn tải npm, browser binaries và native prebuilds nếu chúng chưa nằm trong cache được cấp quyền.

Runner thử bind loopback và khởi chạy từng engine đã chọn trước khi copy hoặc cài SUT. Nếu quyền cần thiết bị chặn, xem `blocked` trong `run.json` và browser launch log nếu có. `check:runner`, `matrix:list`, `typecheck` và `report:check` chạy được với Playwright package đã cài, không cần mở cổng hay khởi chạy browser.

## Nguồn chạy và bằng chứng

- `artifacts/hw04/runs/<run-id>/run.json` ghi Git revision, trạng thái dirty, SHA-256 theo tệp của runner/SUT và lockfiles, phiên bản runtime, browser preflight, URL test, các cặp đã chạy và các cặp bị chặn. Muốn tái lập từ Git, dùng checkout của revision đã ghi và đối chiếu hash. Nếu manifest báo dirty, cần có đúng nội dung đã dùng để khớp hash.
- `artifacts/hw04/sut/<run-id>/logs/` giữ log setup. Trong log backend, dòng `HW04 bound` ghi địa chỉ bind thực. Hai frontend dùng cổng strict và runner kiểm log của chính tiến trình trước khi gửi request. Nếu cổng vừa được tiến trình khác lấy, setup báo blocked và một lượt mới sẽ lấy cổng mới.
- Mỗi cặp giữ HTML, JSON và bằng chứng runner theo quy ước AGENTS.md. Runner tự đối chiếu metadata, project, ID ca, số ca và số attempt, cùng đường dẫn attachment từ dữ liệu nhúng trong HTML. Có thể đọc lại report cũ bằng lệnh sau. Thay `RUN_ID` bằng thư mục lượt chạy. Lệnh kiểm dữ liệu nhúng mà giao diện HTML sử dụng, còn xác minh phần hiển thị thực tế cần mở HTML trong browser phù hợp.

```sh
npm --prefix tests/playwright run report:check -- artifacts/hw04/runs/RUN_ID
```
