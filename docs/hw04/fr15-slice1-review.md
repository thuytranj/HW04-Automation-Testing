# FR-15 — Review Slice 1 (Matrix 3 Browsers · 15 Combinations)

- **Lượt chạy cùng bộ 89/89 input SHA-256 (`revMatch: true`, `dirtyMatch: true`, `locale: vi-VN`, revision `72afc0afdd5a352cda681949bcbcc92c03a32b4d` dirty):**
  - **Chromium (`2026-12-10T11-24-53-544Z-839f20db`):** **4 passed / 1 failed (SUT)** (`5.3s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T11-24-53-544Z-839f20db/run.json)
  - **Firefox (`2026-12-10T11-27-36-278Z-9f3a48ca`):** **4 passed / 1 failed (SUT)** (`11.8s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T11-27-36-278Z-9f3a48ca/run.json)
  - **WebKit (`2026-12-10T11-28-20-644Z-fd45d383`):** **4 passed / 1 failed (SUT)** (`7.1s`). [Manifest](../../artifacts/hw04/runs/2026-12-10T11-28-20-644Z-fd45d383/run.json)
- **Kiểm tra nền & đối soát:** `typecheck` qua, `check:runner` đạt **33/33**. `report:check` xác nhận **1/1 report** trên từng lượt (`5 caseIds`, `5 attempts`, `3 attachmentLinks`, tiêu đề `Run by: 23120367` và ISO timestamp thực).
- **Toàn vẹn & cleanup:** `PRAGMA quick_check = ok` và bảng `products` của cả 3 SQLite cô lập chỉ còn đúng 5 sản phẩm seed (`1`–`5`); `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`. Đã dọn `node_modules` trong bản sao SUT của cả 3 lượt (mỗi bản sao còn `724K`).
- **Bảo mật & yêu cầu trước khi công bố (Sanitization):** `results.json` của cả 3 browser sạch hoàn toàn (`RESULTS_JSON_CLEAN`). Tuy nhiên, `trace.zip` của ca fail `15-06` (được giữ riêng trong `artifacts/hw04/` gitignored) có ghi nhận thao tác `fill` mật khẩu admin seed công khai và JWT của phiên SUT cô lập. **Giữ raw `trace.zip` ở phạm vi riêng tư, tuyệt đối không đưa `trace.zip` lên repo công khai và rà soát/sanitize HTML reports + data trước khi công bố.**

## Bảng tổng hợp 15 combinations (5 IDs × 3 browsers)

| ID | Chromium (`839f20db`) | Firefox (`9f3a48ca`) | WebKit (`fd45d383`) | Business verdict & quan sát |
| --- | --- | --- | --- | --- |
| `15-01` | Passed | Passed | Passed | **Passed** — `P` (`120000`) và `Q` (`210000`) hiển thị đúng 1 dòng mỗi sản phẩm. |
| `15-02` | Passed | Passed | Passed | **Passed** — Bấm `Sửa` dòng `P` prefill đúng tên, giá, mô tả, danh mục. |
| `15-03` | Passed | Passed | Passed | **Passed** — Thêm mới lưu bền vững sau reload và khớp API readback (`parseStrictPrice`). |
| `15-05` | Passed | Passed | Passed | **Passed** — Tên đúng `255` ký tự được chấp nhận và đọc lại đủ `255` ký tự. |
| `15-06` | Failed | Failed | Failed | **Failed (SUT)** — Input không chặn ký tự thứ `256` và `POST /api/products` lưu thành công tên dài `256` ký tự (`id: 11`) trên cả 3 browser; ownership cleanup dọn sạch `id: 11`. |

## Bước tiếp theo

- **Chờ duyệt:** Commit **FR-15 Slice 1** (`7/8`) với `tests/playwright/data/fr15.json`, `tests/playwright/fixtures/fr15.ts`, `tests/playwright/specs/FR-15/fr15-list-and-create.spec.ts` và `docs/hw04/fr15-slice1-review.md`, sau đó triển khai **FR-15 Slice 2** (`15-04`, `15-07`–`15-11`). Chưa commit.
