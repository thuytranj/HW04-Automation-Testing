# Hồ sơ nộp HW04 — Automation Testing

**MSSV** `23120367` · **SUT** EShop · **Runner** Playwright Test + TypeScript

Kiểm thử UI theo [đề HW04](../2026.HW04.Automation%20Testing_En.pdf), [SRS của EShop](../../README.md) và [đặc tả API](../../api_specification.md). Dữ liệu đầu vào và kết quả mong đợi của các ca nằm trong các tệp JSON riêng. [Repo GitHub công khai](https://github.com/thuytranj/HW04-Automation-Testing)

## Video

- [Task 2 — Demo kiểm thử FR-07 · 6:45, Unlisted](https://youtu.be/Rn5rOUewztM)
- [Agent Skill — Demo Playwright Automation và AI Audit · 2:24, Unlisted](https://youtu.be/BYbJENBzuJw)

## Phạm vi kiểm thử

| Pool | Chức năng | Nội dung kiểm thử | Kế hoạch, mã test và dữ liệu |
| --- | --- | --- | --- |
| A | **FR-03** · Quên và đặt lại mật khẩu | Biểu mẫu yêu cầu OTP, điều hướng hai bước và các trường đặt lại mật khẩu | [Kế hoạch](fr03-test-plan.md) · [Specs](../../tests/playwright/specs/FR-03) · [Ca JSON](../../tests/playwright/data/fr03.json) · [Dữ liệu fixture](../../tests/playwright/data/fr03-fixture.json) |
| B | **FR-07** · Giỏ hàng | Giỏ trống, thêm và gộp sản phẩm, số lượng, tổng tiền và xác nhận xóa | [Kế hoạch](fr07-test-plan.md) · [Specs](../../tests/playwright/specs/FR-07) · [Dữ liệu JSON](../../tests/playwright/data/fr07.json) |
| C | **FR-15** · Quản lý sản phẩm | Danh sách, thêm, sửa, xóa và kiểm tra biên cho tên và giá sản phẩm | [Kế hoạch](fr15-test-plan.md) · [Specs](../../tests/playwright/specs/FR-15) · [Dữ liệu JSON](../../tests/playwright/data/fr15.json) |

Ca kiểm thử dùng các assertion về điều hướng, số phần tử, nội dung hiển thị và trạng thái biểu mẫu. Mục 6 của Main Report liệt kê những ca chưa thể tự động hóa toàn luồng và tiền điều kiện còn thiếu. [Phân tích thiết kế](../assignment-analysis.md) · [Ca ngoài phạm vi hoặc bị chặn](report.md#6-các-ca-không-thể-tự-động-hóa--ngoài-phạm-vi-ui-chính)

## Kết quả kiểm thử

| Chức năng | Ca trực tiếp | Tổng ca tự động | Lượt ca × browser | Pass | Fail do SUT | Skip do môi trường |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FR-03 | 12 | 16 | 48 | 23 | 24 | 1 |
| FR-07 | 12 | 14 | 42 | 12 | 30 | 0 |
| FR-15 | 15 | 15 | 45 | 24 | 21 | 0 |
| **Tổng (3 chức năng)** | **39** | **45** | **135** | **59** | **75** | **1** |

**45** là số mã ca tự động duy nhất, gồm **39** ca trực tiếp và **6** ca UI liên quan. **135** là số lượt ca ghi nhận trong **9 lượt chạy chức năng × trình duyệt**. Trong đó **134** lượt có kết quả pass hoặc fail. Ca `03-20` trên WebKit được ghi nhận là skip do môi trường bàn phím.

Có **20 lỗi riêng biệt** sau khi gộp các lỗi trùng nguyên nhân, gồm 8 lỗi FR-03, 9 lỗi FR-07 và 3 lỗi FR-15. Mỗi GitHub Issue có ảnh minh chứng. [Bug report](defects.md) · [GitHub Issues #1–#20](https://github.com/thuytranj/HW04-Automation-Testing/issues)

## Báo cáo HTML theo trình duyệt

| Chức năng | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| FR-03 | [8 pass · 8 fail](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/chromium/html/index.html) | [8 pass · 8 fail](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/firefox/html/index.html) | [7 pass · 8 fail · 1 skip](../../reports/hw04/2026-12-09T04-05-16-973Z-5fb75878/FR-03/webkit/html/index.html) |
| FR-07 | [4 pass · 10 fail](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/chromium/html/index.html) | [4 pass · 10 fail](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/firefox/html/index.html) | [4 pass · 10 fail](../../reports/hw04/2026-12-10T10-19-43-370Z-7f0a73ff/FR-07/webkit/html/index.html) |
| FR-15 | [8 pass · 7 fail](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/chromium/html/index.html) | [8 pass · 7 fail](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/firefox/html/index.html) | [8 pass · 7 fail](../../reports/hw04/2026-12-10T13-44-57-529Z-baf876d0/FR-15/webkit/html/index.html) |

Tải repo hoặc giải nén hồ sơ rồi mở `html/index.html` bằng trình duyệt. Giữ thư mục `html/` nguyên vẹn để mở được ảnh và các tệp đính kèm. Mỗi report hiển thị `Run by: 23120367` và thời điểm chạy ISO 8601. [Danh mục báo cáo đã đối soát](../../reports/hw04/publication-manifest.json)

## Chạy lại bộ kiểm thử

Dùng Node.js **22.12.0 trở lên** và chạy từ gốc repo. Runner khởi động bản sao EShop với SQLite riêng cho từng lượt, dùng cổng loopback động, một worker và locale `vi-VN`. [Cấu hình Playwright](../../tests/playwright/playwright.config.ts) · [Hướng dẫn runner](../../tests/playwright/README.md)

```sh
npm --prefix tests/playwright ci
npm --prefix tests/playwright run browsers:install
npm --prefix tests/playwright run matrix:list
npm --prefix tests/playwright test
```

Chạy riêng FR-07 trên cả ba trình duyệt hoặc chỉ Chromium:

```sh
npm --prefix tests/playwright test -- --feature FR-07
npm --prefix tests/playwright test -- --feature FR-07 --browser chromium
```

Lấy `RUN_ID` từ đầu log. Báo cáo mới nằm ở `artifacts/hw04/runs/RUN_ID/<feature>/<browser>/html/index.html`, cùng `run.json` ở thư mục lượt chạy. Nếu lệnh trả mã lỗi, xem `run.json` và HTML report để xác định ca fail hay bước thiết lập gặp lỗi.

```sh
npm --prefix tests/playwright run report:check -- artifacts/hw04/runs/RUN_ID
```

## Tài liệu và Agent Skills

| Hạng mục | Tệp và phạm vi |
| --- | --- |
| Main Report | [Markdown](report.md) · `report.pdf`. Phạm vi, cách thực thi, kết quả và các chỉnh sửa sau human review. |
| AI Critique | [Markdown](ai-critique.md) · `ai-critique.pdf`. Phân tích các thiếu sót thực tế của mã AI sinh và bài học khi review. |
| AI Audit Appendix | [Markdown](ai-audit.md) · `ai-audit.pdf`. Bản xuất hiện có đến `AI-060`; khoảng trống ở `AI-008` được ghi trong phụ lục. |
| Lịch sử Git | [Git commit log](git-log.txt). Bản xuất đến `057b689`, có 31 commit, gồm 9 commit nghiệp vụ thay đổi test script. |
| Agent Skills | [Playwright Automation](../../.agents/skills/playwright-automation/SKILL.md) hướng dẫn thiết kế, triển khai và đối soát test. [AI Audit](../../.agents/skills/ai-audit/SKILL.md) ghi nguồn prompt, phản hồi, phê duyệt và kết quả kiểm chứng. |

## Tự chấm điểm

| Tiêu chí | Điểm tối đa | Điểm tự chấm |
| --- | ---: | --- |
| Task 1 — FR-03 | 25 | 25 |
| Task 1 — FR-07 | 25 | 25 |
| Task 1 — FR-15 | 25 | 25 |
| Task 2 — Demo video | 15 | 15 |
| Agent Skills | 10 | 10 |
| **Tổng** | **100** | **100** |
