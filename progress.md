# HW04 — Progress

## Chuẩn bị hồ sơ nộp — 2026-12-13

- Người dùng đã cung cấp [video Task 2](https://youtu.be/Rn5rOUewztM) và [video Agent Skill](https://youtu.be/BYbJENBzuJw). Hai link có trong [Main Report](docs/hw04/report.md) và [README hồ sơ](docs/hw04/README.md). Đã mở và bắt đầu phát cả hai video trên YouTube. Cả hai hiển thị `Unlisted`, thời lượng lần lượt là `6:45` và `2:24`. Chưa rà soát toàn bộ nội dung video.
- Đã chốt điểm tự chấm **100/100** trong [README hồ sơ](docs/hw04/README.md) và Main Report. Đã cập nhật [Git commit log](docs/hw04/git-log.txt) tới `fa38ffe` gồm 32 commit và đóng gói `artifacts/hw04/submission/23120367_HW04_AI_Automation_100.zip`.
- Đã giải nén thử gói và xác minh ba cặp Markdown/PDF, README, Git log, bug report, hai skill, 9/9 HTML report và 150 liên kết đính kèm. AI Audit trong ZIP dùng bản xuất hiện có (`AI-001`–`AI-060`, còn khoảng trống của `AI-008`). Gói chưa được nộp Moodle.
- Đã bổ sung mục HW04 vào [README gốc](README.md#hw04--kiểm-thử-tự-động-eshop) và mở rộng [README hồ sơ](docs/hw04/README.md) với phạm vi, lệnh chạy lại, 9 HTML report, tài liệu nộp và Agent Skills. Đã kiểm tra 44 liên kết nội bộ, đối chiếu số liệu theo từng report với manifest và kiểm tra `matrix:list` cùng `typecheck`.

## Handoff cho Gemini Antigravity — 2026-12-09

- **Baseline triển khai.** Commit test-script **9/8**: `e9b6569c29c9731438e3449c4707a6306e2379dc` (FR-15 slice 3), `21bf73bdacb3d75f190d48c8b19d6b54c0d360c6` (FR-15 slice 2), `894f86affbffb1db57ca3f8ba5a1f8e2dccf4f27` (FR-15 slice 1), `b547b2e9b0226adac6500e82d379fd3136d73d14` (FR-07 slice 3), `0104bb70e7b7a37403ae07a4c1bbf75e43e81dd4` (FR-07 slice 2), `366cc9f43091545da90682fe7ac1d32c506c50f8` (FR-07 slice 1), `c7b0e9d608d26e3adc416c13d838a3ef8e81d8a3` (FR-03 slice 3), `68f1309aeb38592e6035616fceaef58d3eef5f68` (FR-03 slice 2), `f7e00c60026aa0323a266cfa5b61e91f976d8f20` (FR-03 slice 1). Đã push `main` lên `origin` (`thuytranj/HW04-Automation-Testing`, `PUBLIC`) tại `73dc5d9db68d0fc291e50cd25ba53a5318c021d4`.
- **Đã duyệt.** `D-008` Framework V1; `D-010`–`D-030` (FR-03 & Skill V2); `D-031`–`D-040` (FR-07); `D-041`–`D-056` (FR-15, V-047–V-054, human review & chỉnh sửa 3 tài liệu Markdown `report.md`, `ai-critique.md`, `ai-audit.md`). Audit quyết định nằm tại `.hw04-private/ai-audit.md`, ngoài Git.
- **Đã hoàn tất.** Hoàn tất **3 features** (**39 direct / 45 total cases**, **135 combinations**, `59 passed`, `75 SUT failed`, `1 environment issue`, **9/8** business test-script commits, **9/9** HTML reports trên remote verified, **20/20** GitHub Issues `#1`–`#20` published). Đã áp dụng toàn bộ human review cho **Main Report** ([report.md](docs/hw04/report.md): tách default vs dynamic ports, designed vs automated BVA, 19 matrix + 1 probe = 20 defects, SRS FR-01 cho `DEF-FR03-08`, corrections `07-02`/`07-17` & link `ai-audit.md`/`ai-critique.md`), **AI Critique** ([ai-critique.md](docs/hw04/ai-critique.md), **283 từ**) và **AI Audit Appendix** ([ai-audit.md](docs/hw04/ai-audit.md), **60/60** tương tác); **38/38** liên kết cục bộ hợp lệ, `0` gitleaks. Raw `trace.zip` và `.hw04-private/` giữ nguyên vẹn ở phạm vi riêng tư.
- **Còn mở.** Chưa commit `report.md`/`ai-critique.md`/`ai-audit.md`/`progress.md`, chưa xuất `docs/hw04/git-log.txt`, chưa xuất PDF cho 3 tài liệu nộp, chưa quay video demo unlisted và chưa đóng gói ZIP nộp bài.
- **Tệp tiếp tục.** [AGENTS.md](AGENTS.md) · [Main Report](docs/hw04/report.md) · [AI Critique](docs/hw04/ai-critique.md) · [AI Audit Appendix](docs/hw04/ai-audit.md).
- **Checkpoint tiếp theo.** Chờ người dùng phê duyệt kết quả review 3 tài liệu (`V-055`) và cho phép bước tiếp theo (xuất `git-log.txt`, xuất PDF, tạo `docs/hw04/README.md`, hoặc commit/push). Chưa export PDF, chưa commit, chưa push.

## FR-07 — Human review checkpoint ngày 2026-12-09

- [Test plan FR-07](docs/hw04/fr07-test-plan.md) sẵn sàng review. Gồm **14 ca UI độc lập** (**12 trực tiếp FR-07**: `07-01`–`07-09`, `07-12`, `07-15`, `07-16`; **2 điều hướng/phản hồi FR-23/24**: `07-17`, `07-18`) chia thành **3 implementation slices** (42 lượt dự kiến trên 3 browser). Bốn ca phụ thuộc (`07-10`, `07-11`, `07-13`, `07-14`) giữ ngoài slice với lý do gate rõ ràng.
- Đã probe UI thực tế trên SUT cô lập ở revision `a3d6ff19aeab1415824e3df2d3a8d20bba8baa06` qua Chromium, Firefox và WebKit (`locale: vi-VN`). [Bằng chứng probe](artifacts/hw04/runs/2026-12-09T15-51-04-425Z-fr07-ui-probe/FR-07/inspection.json) xác nhận: giỏ rỗng thiếu hình minh họa & breadcrumb; bảng giỏ dùng cột `Giá` thay `Đơn giá`; thêm cùng sản phẩm tạo dòng mới thay vì gộp; thiếu nút `+`/`−`; nút `Xóa` xóa ngay không có dialog xác nhận; vùng tổng dùng `Tổng tạm tính` thay `Tổng cộng`; link quay về `/` khi có hàng là `← Mua tiếp` thay `Tiếp tục mua sắm`; navbar thiếu badge số lượng.
- Phát hiện đồng bộ trên Chromium: `waitForURL` khi click link `/cart` có thể resolve trước khi React render route giỏ hàng, nên fixture/spec sẽ đợi thêm heading trong `main` trước khi đọc bảng/link.
- Đã dọn `node_modules` của bản sao SUT probe (`2026-12-09T15-51-04-425Z-fr07-ui-probe`, còn `724K`). Giỏ hàng SPA lưu trong `CartContext` theo từng guest browser context nên không ghi DB; `backend/database.sqlite` gốc giữ nguyên. Chưa viết functional specs FR-07; mốc commit nghiệp vụ vẫn **3/8**.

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
| Functional test FR-03, FR-07, FR-15 | FR-03 slice 1 đã duyệt và commit | 6 ID mỗi project, 18 attempts. Raw 5 passed, 12 failed, 1 skipped. Verdict 5 pass, 12 fail SUT, 1 environment issue. Các phần còn lại theo [playwright-automation](.agents/skills/playwright-automation/SKILL.md). |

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

## FR-03 — Human review checkpoint ngày 2026-12-08

- [Test plan FR-03](docs/hw04/fr03-test-plan.md) sẵn sàng review. Giữ 22 ID UI của phân tích đã duyệt, gồm 14 ID độc lập trong ba implementation slices và 8 ID phụ thuộc. Ba ID bổ trợ giữ ngoài chỉ tiêu UI.
- Đã inspect Chromium, Firefox và WebKit trên SUT cô lập. Cả ba chuyển sang form reset, cấp OTP 4 số, thiếu ô xác nhận và chỉ báo bước. Ghi nhận hai trở ngại cho nhánh submit đầy đủ. Tám ca submit chưa có verdict riêng. [Probe UI](artifacts/hw04/runs/2026-12-08T08-26-21-388Z-fr03-ui-ed237d/inspection.json)
- Riêng 03-20, WebKit headless bỏ qua button khi nhấn Tab trên cả form SUT và form đối chứng. Môi trường hiện tại có 13 checkpoint UI có thể đánh giá trên WebKit và 14 trên mỗi browser còn lại. Giữ nguyên oracle Tab. [Probe đối chứng](artifacts/hw04/runs/2026-12-08T08-28-59-514Z-fr03-ui-7a6c2c/inspection.json)
- Hai lượt UI dọn đúng 12/12 record mỗi lượt, SQLite gốc giữ nguyên. Probe API riêng xác minh tạo A, đối chiếu ID/email, xóa đúng A và giữ nguyên user seed. [Kiểm tra vòng đời fixture](artifacts/hw04/runs/2026-12-08T08-30-26-774Z-fr03-fixture-782fae/FR-03/fixture-verification.json)
- Audit riêng `AI-015` / `D-009` / `V-008`. Các lượt trên là probe thiết kế, **0 functional specs đã viết và 0 lượt functional**. Chờ duyệt test plan và phạm vi slice trước khi viết spec. Mốc commit nghiệp vụ vẫn **0/8**.

## FR-03 — Review dữ liệu và helpers slice 1 ngày 2026-12-08

- Người dùng duyệt plan và ba slice ban đầu tại `D-010`. Lượt hiện tại được phép chuẩn bị JSON/helpers slice 1, kiểm chứng trên SUT cô lập và rà coverage/gates. Chờ review trước functional specs và commit.
- [Plan cập nhật](docs/hw04/fr03-test-plan.md) giữ nguyên 22 ID UI cũ, đề xuất thêm 03-23 và 03-24 ở slice 3. Ma trận có 16 ca độc lập, gồm 12 trực tiếp FR-03 và 4 kiểm FR-21/22 đi kèm. Chỉ áp gate khi thiếu điều kiện khiến đích không thực hiện được hoặc không thể cô lập. Tám ca submit chuyên sâu chưa có verdict.
- [JSON slice 1](tests/playwright/data/fr03.json) có sáu ID với `inputs`, `oracleRef` và `expected` cụ thể. [Helpers](tests/playwright/fixtures/fr03.ts) định vị form bước 1, thu sự kiện validation và kiểm chính phím Tab trên trang đối chứng ở runtime.
- [Probe slice 1](artifacts/hw04/runs/2026-12-08T09-01-58-852Z-fr03-slice1-b1085a/inspection.json) có quan sát 3/3 browser. Đối chứng Tab nhận button trên Chromium/Firefox và nhận `BODY` trên WebKit hiện tại. Đã xác minh feasibility của hai ca nhập liệu ở bước 2, dọn 3/3 tài khoản, SQLite gốc giữ nguyên. Audit `AI-016` / `D-010` / `V-009`. Mốc nghiệp vụ vẫn **0 specs**, **0 lượt functional**, **0/8 commit**.

## FR-03 — Review slice 1 sau lượt Chromium ngày 2026-12-08

- Người dùng duyệt plan cập nhật, 03-23/24, dữ liệu/helpers và triển khai slice 1 tại audit `D-011`. [Spec slice 1](tests/playwright/specs/FR-03/fr03-request.spec.ts) phát sinh sáu ca từ JSON có `slice=request`. Locator email/submit đúng form, thu `invalid`/submit/POST/dialog và giữ đối chứng Tab runtime. Oracle 03-15 là thiếu ký tự đặc biệt bắt buộc từ FR-01.
- TypeScript, **7/7 runner checks** và discovery **6 ID mỗi project** qua. Lượt Chromium cô lập [637be515](artifacts/hw04/runs/2026-12-08T09-28-17-418Z-637be515/run.json) có **2 passed, 4 failed, 0 blocked**. Passed 03-03/03-20. Failed SUT 03-01/03-02/03-04/03-21. SQLite test `quick_check=ok`, SHA-256 SQLite gốc giữ nguyên. Chưa chạy functional slice 1 trên Firefox/WebKit.
- Đã mở [HTML report](artifacts/hw04/runs/2026-12-08T09-28-17-418Z-637be515/FR-03/chromium/html/index.html) trong Chromium và xác minh tiêu đề có MSSV, timestamp ISO và sáu case. Bộ đối soát runner báo lỗi vì thứ tự ID summary/detail khác nhau. [Đối soát độc lập theo ID](artifacts/hw04/runs/2026-12-08T09-28-17-418Z-637be515/independent-reconciliation.json) xác nhận 6/6 case, verdict, attempt và 12 liên kết attachment.
- [Review script, triage và proposed fixes](docs/hw04/fr03-slice1-review.md) chờ người dùng review. Audit riêng `AI-017` / `D-011` / `C-011` / `V-010`. Chưa áp dụng bản sửa framework phát hiện từ lượt chạy, chưa commit và chưa triển khai slice 2. Mốc commit nghiệp vụ **0/8**.

## FR-03 — Sửa đối soát report slice 1 ngày 2026-12-08

- Phê duyệt `D-012`. [Bộ đối soát](tests/playwright/scripts/report-reconciliation.mjs) lập chỉ mục case ID duy nhất trong JSON, HTML summary và detail. Đối chiếu tập ID theo từng file và so project, outcome và attempts theo case ID. Kiểm attachment trong cả summary và detail.
- [Runner regression](tests/playwright/checks/runner.test.mjs) qua **33/33 checks**, gồm report khác thứ tự và các sai lệch thật về ID, project, outcome, attempt và attachment. TypeScript qua. Đọc lại thêm **37/37 report framework** có sẵn.
- [Kết quả đối soát lại](artifacts/hw04/runs/2026-12-08T09-28-17-418Z-637be515/reconciliation-recheck-v011.json) xác nhận report Chromium slice 1 có **6 case, 6 attempts, 12 liên kết attachment** và kết quả **2 passed, 4 failed**. Giữ nguyên manifest và 50 tệp evidence đã có, kiểm bằng SHA-256. Đối soát lại là đọc report cũ, không chạy lại SUT.
- Audit riêng `AI-018` / `D-012` / `C-012` / `V-011`. Chưa commit hoặc triển khai slice 2.

## FR-03 — Validate slice 1 trên ba browser ngày 2026-12-08

- Người dùng duyệt bản sửa reconciliation và lượt functional cho ba browser tại `D-013`. TypeScript và 33/33 runner checks qua. Discovery và báo cáo runtime đều đủ 6 ID/project. [Manifest lượt matrix](artifacts/hw04/runs/2026-12-08T09-54-56-931Z-eff91064/run.json)
- Chromium 2 passed/4 failed, Firefox 2 passed/4 failed, WebKit 1 passed/4 failed/1 skipped. Business verdict 5 pass, 12 fail SUT, 1 environment issue. 03-01/02/04/21 cùng fail trên cả ba. WebKit 03-20 skipped do form đối chứng runtime giữ focus ở `BODY`. Không có blocked nghiệp vụ. [Phân loại theo ID và browser](artifacts/hw04/runs/2026-12-08T09-54-56-931Z-eff91064/matrix-triage.json)
- [Đối soát CLI](artifacts/hw04/runs/2026-12-08T09-54-56-931Z-eff91064/report-recheck.json) qua 3/3 report, 18 attempts, 36 liên kết attachment. [Xác minh HTML](artifacts/hw04/runs/2026-12-08T09-54-56-931Z-eff91064/report-verification.json) kiểm MSSV, ISO timestamp, ID và số lượng hiển thị. SQLite test `quick_check=ok`, hai user seed và 0 reset code, SQLite gốc giữ nguyên.
- [Review script và findings xuyên browser](docs/hw04/fr03-slice1-matrix-review.md) ghi bốn sai khác SRS, bằng chứng và giới hạn locator cần theo dõi. Audit `AI-019` / `D-013` / `V-012`. Chưa sửa spec/SUT, commit hoặc triển khai slice 2.

## Lệnh chạy lại

Chạy lại từ repo root sau khi được phép thực thi trong môi trường test:

```sh
npm --prefix tests/playwright ci
npm --prefix tests/playwright run browsers:install
npm --prefix tests/playwright run matrix:list
npm --prefix tests/playwright run smoke
```

Dùng `-- --feature FR-03 --browser chromium` để chọn một cặp. Functional runner sẽ nhận `.spec.ts` trong `tests/playwright/specs/<FR>/` khi nhóm tương ứng được duyệt và triển khai.
