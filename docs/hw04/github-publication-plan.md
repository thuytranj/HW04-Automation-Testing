# HW04 — GitHub Publication Plan & Preflight Report

**MSSV:** `23120367` · **Trạng thái:** Sẵn sàng phê duyệt (**Chưa push, chưa publish issues**) · **Destination:** `https://github.com/thuytranj/HW04-Automation-Testing` (`PUBLIC`, branch `main`).

## 1. Kết quả GitHub Publication Preflight

| Hạng mục kiểm tra | Kết quả thực tế | Trạng thái |
| --- | --- | --- |
| Git status & branch | `main` ahead `origin/main` **27 commits** (`HEAD` `de94d3b3146a5f940b098088e2734d1f9dfef80b`); chỉ còn `M progress.md` chưa commit | Đạt |
| Remote & destination | `origin` -> `git@github.com:thuytranj/HW04-Automation-Testing.git`; `gh auth` tài khoản `thuytranj` (`repo` scope); repo `PUBLIC`, default branch `main` | Đạt |
| Existing / duplicate issues | `gh issue list --state all` trả `[]` (**0 issues** hiện có, **0 trùng lặp**) | Đạt |
| Private / raw / temp tracking | `git ls-files`: `0` `artifacts/`, `0` `.hw04-private/`, `0` `.zip`, `0` `.env` thật; `backend/database.sqlite` giữ nguyên SHA-256 `f4bf2c95...` | Đạt |
| Secret scanning (`gitleaks`) | Lịch sử Git (`gitleaks git`) và staging mới nhất (`de94d3b`): **0 real leaks**; chỉ có 6 cảnh báo false positive đã xác minh trên SHA-256 hex digest của `AuthContext.jsx` và `ForgotPassword.jsx` trong `reports/hw04/*/run.json` (`aaaf3d9`) | Đạt |
| Meaningful test-script commits | **9/8** commits `.spec.ts` riêng biệt: `f7e00c6`, `68f1309`, `c7b0e9d` (`FR-03`); `366cc9f`, `0104bb7`, `b547b2e` (`FR-07`); `894f86a`, `21bf73b`, `e9b6569` (`FR-15`) | Đạt |
| Public-safe HTML reports | **9/9** HTML reports trong `reports/hw04/` (`report:check` 9/9, Chromium render 9/9, 63/63 PNG + 2 PNG `DEF-FR03-08` đã visual review) | Đạt |
| Issue drafts & screenshot paths | **20/20** issue drafts trong [github-issue-drafts.md](github-issue-drafts.md) và **20/20** defect reports trong [defects.md](defects.md); **27/27** đường dẫn PNG hợp lệ | Đạt |

## 2. Kế hoạch Publish theo Thứ tự An toàn (Chờ Human Approval)

1. **Bước 1 — Commit tài liệu preflight & progress (cục bộ):**
   - Commit `docs/hw04/github-publication-plan.md` và `progress.md` trước khi push.
2. **Bước 2 — Push nhánh `main` lên `origin`:**
   - Chạy `git push origin main` để đưa toàn bộ 9 test-script commits, 9 sanitized HTML reports (`reports/hw04/`), 2 supplementary PNG (`reports/hw04/supplementary/FR-03/`) và `docs/hw04/` lên `https://github.com/thuytranj/HW04-Automation-Testing`.
   - Sau khi push, các đường dẫn screenshot `reports/hw04/.../*.png` có thể gắn URL raw công khai dạng:
     `https://raw.githubusercontent.com/thuytranj/HW04-Automation-Testing/main/<path>` (hoặc `https://github.com/thuytranj/HW04-Automation-Testing/blob/main/<path>?raw=true`) để hiển thị trực tiếp trong GitHub Issues.
3. **Bước 3 — Publish 20 Deduplicated GitHub Issues (`DEF-FR03-01`–`08`, `DEF-FR07-01`–`09`, `DEF-FR15-01`–`03`):**
   - Tạo nhãn nếu chưa có (`FR-03`, `FR-07`, `FR-15`, `FR-01`, `FR-22`, `FR-23`, `FR-24`, `severity:high`, `severity:medium`, `severity:low`).
   - Tạo lần lượt **20 issues** từ [github-issue-drafts.md](github-issue-drafts.md) qua `gh issue create`, gắn link ảnh raw GitHub đã xác minh và ghi lại `#<number>` + URL vào `docs/hw04/defects.md` (không tạo issue cho `03-20/WebKit` — `environment issue`).
4. **Bước 4 — Hậu kiểm sau Publish:**
   - Xác minh `gh issue list --state all` đủ **20/20** issues, không trùng lặp, ảnh hiển thị đúng và cập nhật `progress.md` + `.hw04-private/ai-audit.md`.
5. **Bước 5 — Các hạng mục nộp bài HW04 tiếp theo (ngoài bước push/issues):**
   - Viết báo cáo tổng hợp (`docs/hw04/report.md`), xuất `docs/hw04/git-log.txt`, hoàn thiện **AI Audit Appendix** & **AI Critique (200–300 từ, Markdown + PDF)**, quay video demo unlisted và đóng gói ZIP nộp bài.
