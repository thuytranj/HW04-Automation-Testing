# HW04 — Project instructions

## Sources and fixed settings

- Dùng [đề HW04](docs/2026.HW04.Automation%20Testing_En.pdf) cho rubric và deliverables, [assignment-analysis.md](docs/assignment-analysis.md) cho test design, phân tích khả thi và kế hoạch triển khai. Dùng [SRS](README.md) làm nguồn expected behavior và [API specification](api_specification.md) làm nguồn hợp đồng API. Mã nguồn và kết quả chạy cung cấp evidence về implementation.
- MSSV `23120367`. Phạm vi UI `FR-03`, `FR-07`, `FR-15`. Stack Playwright Test + TypeScript, dữ liệu external JSON. Playwright projects `chromium`, `firefox`, `webkit`, locale `vi-VN`.
- Dùng [playwright-automation](.agents/skills/playwright-automation/SKILL.md) theo giai đoạn và [ai-audit](.agents/skills/ai-audit/SKILL.md) xuyên suốt. Áp dụng human checkpoints của hai skill trước khi chuyển giai đoạn, áp dụng bản sửa hoặc công bố. Ghi phê duyệt thật vào audit và tái sử dụng trong đúng phạm vi đã duyệt.
- Đọc [progress.md](progress.md) khi tiếp tục và cập nhật sau mỗi mốc có thay đổi. Ghi giai đoạn, phần đã xác minh, tham chiếu bằng chứng, chỗ bị chặn và bước kế tiếp cần duyệt. Trạng thái chạy và điểm tự chấm lấy từ bằng chứng thật.

## Artifact paths

| Đường dẫn tính từ repo root | Mục đích |
| --- | --- |
| `tests/playwright/` | Gốc runner tương lai, gồm `playwright.config.ts`, `specs/**/*.spec.ts`, `data/**/*.json` và `fixtures/`. |
| `artifacts/hw04/sut/<run-id>/` | Bản sao SUT được phép chạy với SQLite dùng riêng cho lượt hoặc batch. |
| `artifacts/hw04/runs/<run-id>/<feature>/<browser>/` | Kết quả gốc theo từng FR × browser. Dùng `html/` cho reporter và `test-results/` cho trace, screenshot và bằng chứng runner. Mỗi lần chạy lại có run ID riêng. |
| `docs/hw04/` | `report.md`, `defects.md`, `git-log.txt` và bản audit, critique đã rà soát. `docs/hw04/README.md` dành cho hồ sơ nộp, tách khỏi SRS ở repo root. |
| `reports/hw04/<run-id>/<feature>/<browser>/` | HTML reports đã được duyệt để đưa vào repo công khai. |
| `artifacts/hw04/submission/` | Gói nộp và các bản export đã duyệt, tạo ở giai đoạn chuẩn bị hồ sơ. |
| `.hw04-private/ai-audit.md` | Audit làm việc riêng với prompt, output, quyết định và dẫn chiếu nguồn. `/.hw04-private/` và `/artifacts/hw04/` được Git bỏ qua. Chỉ dùng bản audit đã duyệt và xử lý thông tin nhạy cảm cho hồ sơ nộp. |

Chỉ sử dụng các đường dẫn runner, SUT test và artifact trong phạm vi đã duyệt. Xem [progress.md](progress.md) để xác định giai đoạn hiện tại và phạm vi được phép trước khi setup hoặc viết test.

## Isolation and commits

- Tạo browser context riêng cho từng ca. Fixture ghi dữ liệu dùng namespace theo `run-id`, feature, browser, case ID và attempt. Mỗi ca tự dựng tiền điều kiện, dọn đúng dữ liệu do ca sở hữu và có thể chạy riêng.
- Seed và chạy backend trên SQLite test dùng riêng, vì khởi động backend reset dữ liệu. Giữ nguyên SUT và SQLite được Git track. Khi dùng chung backend test, chạy tuần tự với một worker. Chỉ chạy song song khi đã cô lập cả backend lẫn database. [Môi trường và phụ thuộc](docs/assignment-analysis.md#5-môi-trường-phụ-thuộc-và-tính-kiểm-thử-được)
- Khi được phép commit, chia công việc thành ít nhất **8 commit test-script có ý nghĩa**. Mỗi commit phải thực sự thêm hoặc sửa `.spec.ts`, có phạm vi riêng có thể review và có kiểm tra tương ứng. Dùng [các nhóm đề xuất](docs/assignment-analysis.md#7-nhóm-implementation-commits-đề-xuất), ghi lịch sử thật và tính riêng các commit chỉ chạm tài liệu, dữ liệu hoặc report.
