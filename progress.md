# HW04 — Progress

## Hiện trạng

- Phân tích và test design đã được rà soát theo [assignment-analysis.md](docs/assignment-analysis.md). Kết quả FR trong tài liệu đến từ review mã nguồn và vẫn ở trạng thái thiết kế.
- Hai skill dùng cho project nằm trong [`.agents/skills/`](.agents/skills). Quy ước project ở [AGENTS.md](AGENTS.md).
- Audit làm việc tại `.hw04-private/ai-audit.md`. Dùng ID audit để nối prompt, phê duyệt và bằng chứng thực tế. Giữ nội dung transcript trong vùng riêng.

## Handoff ngày 2026-12-07

| Mốc | Trạng thái | Dẫn chiếu |
| --- | --- | --- |
| Nội dung project instructions và đường dẫn artifact | Hoàn tất | [AGENTS.md](AGENTS.md) |
| Kiểm tra discovery và gọi skill | Đã xác minh | App Server tìm thấy cả hai skill ở repo root và `frontend-web`. CLI chỉ đọc trả về đúng cấu hình project. Audit `V-001`. |
| Khởi tạo audit từ chat đã lưu | Đã khởi tạo | Đã nối phản hồi cuối của `AI-007`. Giai đoạn framework là `AI-008`, phê duyệt `D-003`, kết quả `V-002`. |
| Framework và smoke | Đã xác minh | TypeScript qua kiểm tra. Smoke **9/9** trên Chromium, Firefox và WebKit, cùng **9 HTML report** có nhãn MSSV và ISO timestamp hiển thị. |
| Audit framework | Hoàn tất review | Audit `AI-009` / `V-003`. Lượt audit trước khi sửa đạt **9/9**, kiểm hiển thị **9/9** HTML report. |
| Snapshot HW04 | Đã commit cục bộ | Phê duyệt `D-004`. Hash và kiểm tra trước commit được ghi bên dưới. |
| Sửa framework theo V-003 | Đã commit cục bộ, smoke mới bị chặn | Phê duyệt `D-005` và `D-006`, kiểm tra `V-005` và `V-006`. **7/7** regression checks, discovery **9/9**, đối soát **28/28** HTML/JSON cũ. Sandbox chặn bind loopback trước khi dựng SUT. |
| Tái lập framework từ Git HEAD | Đã xác minh | `D-007` / `V-007`. Worktree sạch từ `fdac795`, smoke **9/9**, đối soát **9/9** report và kiểm trực tiếp **9/9** HTML. |
| Framework V1 | Đã được người dùng phê duyệt | `D-008`. Baseline `fdac795faeb8f5a8349a22b62c3954ff392b113d`, dựa trên `V-007`. |
| Functional test FR-03, FR-07, FR-15 | Chờ phê duyệt | **0** ca nghiệp vụ triển khai hoặc thực thi. Theo checkpoints trong [playwright-automation](.agents/skills/playwright-automation/SKILL.md). |

## Snapshot đã phê duyệt

| Nhóm | Commit |
| --- | --- |
| Phân tích yêu cầu và thiết kế ca | `f13d65b8346263309e5daa95474357393c755dcd` |
| Agent Skills cho Playwright và AI audit | `2dcc13e4e4cf0e1b5be2cece57681db9df984ef5` |
| Project instructions và quy tắc Git ignore | `be75014b2fb88a9a22f39422fbb538f54d98de18` |
| Framework Playwright và smoke spec | `f8dd76448200930fcbafbbdb6cc30c8393d86cf6` |

- Đã rà danh sách và diff staged. `git diff --cached --check` và Gitleaks qua kiểm tra ở cả bốn nhóm. Audit riêng, dependencies cài cục bộ và artifact thô nằm trong các thư mục được Git bỏ qua.
- TypeScript và `node --check` qua kiểm tra. `matrix:list` trả đúng 9 cặp, Playwright `--list` tìm được một smoke test cho từng cặp. Nội dung framework khớp snapshot đã duyệt. Kết quả **9/9** là bằng chứng smoke từ lượt `V-003` trước commit.
- Snapshot có một commit thêm smoke `.spec.ts`. Các commit ca nghiệp vụ theo kế hoạch vẫn ở mốc **0/8**.

## Framework smoke

- Lượt đã xác minh: [manifest](artifacts/hw04/runs/2026-12-07T15-50-53-525Z-03f7008d/run.json) · [kết quả kiểm tra HTML](artifacts/hw04/runs/2026-12-07T15-50-53-525Z-03f7008d/report-verification.json). Các report này là bằng chứng framework, chưa tính vào chỉ tiêu ca nghiệp vụ HW04.
- Lượt chẩn đoán [6/9](artifacts/hw04/runs/2026-12-07T15-49-02-300Z-0903eb2d/run.json) giữ nguyên kết quả. Firefox trên macOS dừng trước khi mở trang. Runner hiện cô lập app-data Firefox theo từng cặp chạy; lượt chạy sau đạt 9/9.
- Mỗi batch sao chép ba ứng dụng vào `artifacts/hw04/sut/<run-id>/`, tạo SQLite riêng và chạy các dịch vụ trên loopback. Đã kiểm tra SQLite test trả `ok` và SQLite gốc giữ nguyên hash.

## Audit framework

- Lượt audit [9/9](artifacts/hw04/runs/2026-12-07T16-16-41-420Z-ee913543/run.json) dùng Playwright `1.65.1`, Node `24.23.0`, npm `11.21.3` trên macOS `27.2.1` arm64. Chromium kiểm [9/9 HTML report](artifacts/hw04/runs/2026-12-07T16-16-41-420Z-ee913543/report-verification.json) hiển thị MSSV, ISO timestamp trùng manifest và một ca pass. Ba browser đều báo locale `vi-VN`. Bản sao SUT khớp source tracked, ngoại trừ SQLite được tạo riêng. `quick_check` trả `ok`, seed có 3 danh mục và 5 sản phẩm. SQLite gốc giữ nguyên Git blob `cd80616a97776b6fc283a58e2e53ae3516dc813f`.
- Lượt dùng sandbox mặc định [chưa khởi chạy 9/9 cặp](artifacts/hw04/runs/2026-12-07T16-15-33-988Z-866efbbc/run.json). [Log `npm ci`](artifacts/hw04/sut/2026-12-07T16-15-33-988Z-866efbbc/logs/backend-npm-ci.log) ghi lỗi `EPERM` tại cache `sqlite3`/`node-gyp`. Các phép kiểm độc lập cũng thấy sandbox chặn cổng loopback và Chromium Mach port. Lượt 9/9 dùng quyền chạy cục bộ đã được duyệt.
- Manifest cũ ghi Git HEAD `e0d3c99`, khi runner còn nằm trong working tree. Snapshot đã đưa runner ban đầu vào Git. V-003 ghi nhận các thiếu sót về nguồn chạy, preflight và đối soát report. Phạm vi sửa được người dùng duyệt tại `D-005`.

## Sửa framework đã duyệt

- Manifest ghi phiên bản runtime, Git revision, trạng thái dirty, hash SHA-256 theo tệp và kết quả preflight của từng browser. Runner dựng bản sao SUT từ các tệp nguồn đã ghi hash, rồi kiểm cả categories, products và HTML shell của web/admin. Dòng `HW04 bound` trong log backend ghi địa chỉ TCP thực. [Quyền runtime và cách chạy lại](tests/playwright/README.md)
- Runner tự đối soát manifest với JSON và dữ liệu nhúng trong HTML, gồm metadata, project, ID ca, kết quả từng attempt và attachment. `report:check` đã đọc lại **28/28** report của bốn lượt cũ, gồm 25 pass, 3 lần Firefox lỗi môi trường và 6 đường dẫn attachment hợp lệ. Đã kiểm SHA-256 của 173 tệp bằng chứng cũ và blob SQLite gốc.
- [Lượt xác minh sau sửa](artifacts/hw04/runs/2026-12-07T16-59-02-411Z-9cace5c4/run.json) exit 1 với **9 blocked, 0 cặp chạy**. Sandbox trả `EPERM` khi bind `127.0.0.1`; preflight dừng trước khi tạo bản sao SUT, cài package hay mở browser. TypeScript, kiểm cú pháp, discovery và regression checks đều qua. Cần một lượt smoke end-to-end trong môi trường có quyền runtime như tài liệu, rồi xác minh snapshot mới từ checkout sạch. Functional tests vẫn chờ phê duyệt riêng.

### Commit framework ngày 2026-12-08

| Phạm vi | Commit | Kiểm tra trên snapshot staged |
| --- | --- | --- |
| Nguồn chạy và runtime | `4eae0e6cd65aad624c3be3db5ed0791db35c99df` | TypeScript, cú pháp, provenance check và ma trận 9 cặp. |
| Preflight browser và SUT | `d0084e8f139e5538ac297de915103ed57a5f4daf` | TypeScript, cú pháp, 4 regression checks và discovery 9/9. |
| Đối soát HTML và JSON | `ad89c78d686c303c068404411a72ab423a900941` | TypeScript, cú pháp, 7 regression checks và đối soát 28/28 report cũ. |

Đã đọc staged diff và chạy `git diff --cached --check` cùng Gitleaks trước từng commit. Các commit trên ghi nhận thay đổi framework. Mốc commit cho ca nghiệp vụ vẫn là **0/8**. Smoke end-to-end từ committed HEAD được xác minh ở lượt bên dưới.

## Xác minh từ worktree sạch ngày 2026-12-08

- Detached worktree từ `fdac795faeb8f5a8349a22b62c3954ff392b113d` sạch trước và sau lượt chạy. Cài dependency từ lockfiles và tải browser vào worktree mới. Lượt chạy dùng Node `26.13.1`, npm `11.20.0` và Playwright `1.65.1` trên Darwin arm64. TypeScript, 7 regression checks và smoke **9/9** đều đạt. [Log thực thi](artifacts/hw04/runs/2026-12-07T17-21-20-473Z-b9dcfaa1/clean-worktree-execution.log)
- [Manifest](artifacts/hw04/runs/2026-12-07T17-21-20-473Z-b9dcfaa1/run.json) ghi `dirty: false`, đúng revision và 75 hash đầu vào khớp Git. Cả 9 cặp tự đối soát thành công, [đối soát độc lập](artifacts/hw04/runs/2026-12-07T17-21-20-473Z-b9dcfaa1/offline-reconciliation.json) đạt 9/9. [Kiểm HTML trong Chromium](artifacts/hw04/runs/2026-12-07T17-21-20-473Z-b9dcfaa1/report-verification.json) xác nhận MSSV, ISO timestamp trùng manifest và một ca pass trên mỗi report.
- [Xác minh nguồn và SQLite](artifacts/hw04/runs/2026-12-07T17-21-20-473Z-b9dcfaa1/worktree-verification.json) ghi SQLite test `quick_check: ok`, seed 3 danh mục và 5 sản phẩm, SQLite gốc khớp blob `cd80616a97776b6fc283a58e2e53ae3516dc813f` ở cả hai checkout. Report, log và bản sao SUT không kèm dependencies đã được lưu dưới `artifacts/hw04/`. Đường dẫn tuyệt đối trong manifest là đường dẫn tại thời điểm chạy. Worktree đã gỡ đăng ký khỏi Git. macOS từ chối xóa một số thư mục app-data do Firefox tạo. Functional tests vẫn chờ phê duyệt riêng.

Người dùng phê duyệt **Framework V1** tại `fdac795faeb8f5a8349a22b62c3954ff392b113d` dựa trên `V-007`. Giới hạn cleanup của lượt xác minh vẫn còn một số thư mục app-data của Firefox trên đĩa do macOS từ chối xóa. Git đã gỡ đăng ký worktree tạm và bằng chứng đã được lưu ở checkout chính. Phê duyệt này chỉ áp dụng cho framework. Các ca nghiệp vụ FR-03, FR-07 và FR-15 vẫn chờ checkpoint riêng.

## Lệnh chạy lại

Chạy lại từ repo root sau khi được phép thực thi trong môi trường test:

```sh
npm --prefix tests/playwright ci
npm --prefix tests/playwright run browsers:install
npm --prefix tests/playwright run matrix:list
npm --prefix tests/playwright run smoke
```

Dùng `-- --feature FR-03 --browser chromium` để chọn một cặp. Functional runner sẽ nhận `.spec.ts` trong `tests/playwright/specs/<FR>/` khi nhóm tương ứng được duyệt và triển khai.
