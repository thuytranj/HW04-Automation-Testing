# FR-07 — Final Matrix Review (14 IDs × 3 Browsers = 42 Combinations)

- **Lượt chạy final matrix:** `2026-12-10T10-19-43-370Z-7f0a73ff` (Chromium, Firefox, WebKit, `locale: vi-VN`, revision `0104bb70e7b7a37403ae07a4c1bbf75e43e81dd4` dirty). [Manifest](../../artifacts/hw04/runs/2026-12-10T10-19-43-370Z-7f0a73ff/run.json)
- **Kiểm tra nền & đối soát:** `typecheck` qua, `check:runner` đạt **33/33**, discovery **14 tests in 3 files**. `report:check` xác nhận **3/3 reports** (`planned: 3, verified: 3, blocked: [], missing: []`), mỗi browser có **14 caseIds**, **14 attempts**, **30 attachmentLinks**, tiêu đề hiển thị `Run by: 23120367` và ISO timestamp thực.
- **Toàn vẹn & vệ sinh:** `NO_CREDENTIAL_LEAK_IN_RESULTS_JSON` trên cả 3 browser; `PRAGMA quick_check = ok` trên SQLite cô lập; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`; đã dọn `node_modules` trong `artifacts/hw04/sut/2026-12-10T10-19-43-370Z-7f0a73ff` (còn `724K`).
- **Phạm vi & kỹ thuật:** **12 ca trực tiếp FR-07** (`07-01`–`07-09`, `07-12`, `07-15`, `07-16`) + **2 ca FR-23/24** (`07-17`, `07-18`) = **14 ca độc lập** (4 ca phụ thuộc `07-10`, `07-11`, `07-13`, `07-14` giữ ngoài slice). Dùng **7 mẫu assertion** (`toHaveURL`, `toHaveCount`, `toBeVisible`, `toContainText`, `toHaveText`, `toBeGreaterThanOrEqual`, `toBe`).

## Bảng tổng hợp 42 combinations (raw status = business verdict)

| ID | Slice | Chromium | Firefox | WebKit | Business verdict & nguyên nhân |
| --- | --- | --- | --- | --- | --- |
| `07-01` | 1 | Passed | Passed | Passed | **Passed** — Giỏ rỗng hiển thị thông báo rõ nghĩa, 0 dòng. |
| `07-02` | 1 | Failed | Failed | Failed | **Failed (SUT)** — Thiếu hình minh họa/icon trong `emptyStateContainer`. |
| `07-03` | 1 | Passed | Passed | Passed | **Passed** — `Tiếp tục mua sắm` từ empty state về `/`. |
| `07-04` | 1 | Failed | Failed | Failed | **Failed (SUT)** — Cột 2 hiển thị `Giá` thay vì `Đơn giá` theo SRS. |
| `07-18` | 1 | Failed | Failed | Failed | **Failed (SUT)** — Thiếu breadcrumb trong `main` trên `/cart`. |
| `07-05` | 2 | Passed | Passed | Passed | **Passed** — Thêm A 1 lần tạo 1 dòng, qty 1, `4.000.000 ₫`. |
| `07-06` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Thêm A 2 lần tạo 2 dòng thay vì gộp (`DEF-FR07-MERGE`). |
| `07-07` | 2 | Passed | Passed | Passed | **Passed** — Thêm A+B tạo 2 dòng đúng sản phẩm, số lượng, giá. |
| `07-08` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Thêm A-B-A tạo 3 dòng thay vì 2 dòng (`DEF-FR07-MERGE`). |
| `07-17` | 2 | Failed | Failed | Failed | **Failed (SUT)** — Navbar `Giỏ hàng` thiếu badge số lượng `2`. |
| `07-09` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Thiếu nút `+` tăng số lượng tại dòng sản phẩm. |
| `07-12` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Bấm `Xóa` xóa ngay không có native/DOM dialog xác nhận. |
| `07-15` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Nhãn tổng là `Tổng tạm tính` thay vì exact `Tổng cộng` (giá trị `10.000.000 ₫` đúng). |
| `07-16` | 3 | Failed | Failed | Failed | **Failed (SUT)** — Giỏ có hàng dùng `← Mua tiếp` thay vì `Tiếp tục mua sắm`. |

**Tổng hợp `7f0a73ff`:** **12 passed, 30 failed (SUT), 0 blocked, 0 skipped, 0 timeout** — đồng nhất 100% trên cả Chromium, Firefox và WebKit.

## Bước tiếp theo

- **Chờ duyệt:** Commit **FR-07 Slice 3** (`6/8`) với `tests/playwright/data/fr07.json`, `tests/playwright/fixtures/fr07.ts`, `tests/playwright/specs/FR-07/fr07-quantity-total-and-delete.spec.ts` và `docs/hw04/fr07-slice3-review.md`, sau đó chuyển sang lập test plan **FR-15**. Chưa commit, chưa triển khai FR-15.
