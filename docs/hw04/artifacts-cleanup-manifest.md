# Inventory & Cleanup Manifest cho `artifacts/hw04`

**Thời điểm thực hiện:** 2026-12-09T16:50+07:00 · **Trạng thái:** Đã thực hiện theo phê duyệt có điều chỉnh (`D-027`).

## 1. Dung lượng trước và sau cleanup

| Đường dẫn | Trước cleanup | Sau cleanup | Ghi chú |
| --- | --- | --- | --- |
| `artifacts/hw04` (tổng) | `6.0G` | `1.3G` | Thu hồi **~4.7G** |
| `artifacts/hw04/sut/` | `4.7G` | `18M` | Giữ đủ **26/26** thư mục (`logs/`, `backend/database.sqlite`, source copies) |
| `artifacts/hw04/runs/` | `95M` | `95M` | Giữ nguyên **28/28** thư mục (`run.json`, HTML reports, screenshots, traces) |
| `artifacts/hw04/browsers/` | `1.2G` | `1.2G` | Giữ nguyên binaries Playwright cho FR-07 và FR-15 |

## 2. Phạm vi đã xóa chính xác

- Chỉ xóa **66 thư mục `node_modules`** (`{backend,frontend-web,frontend-admin}/node_modules`) nằm bên trong **22/26** bản sao `artifacts/hw04/sut/<run-id>/` có cài dependency (4 thư mục còn lại là `866efbbc`, `b9dcfaa1`, `2e860c87`, `14-54-41-986Z-fr03-slice2-probe` vốn không có `node_modules`).
- Danh sách 22 `<run-id>` đã cắt `node_modules`: `2026-12-07T15-47-45-318Z-c53c035e`, `15-49-02-300Z-0903eb2d`, `15-50-53-525Z-03f7008d`, `16-16-41-420Z-ee913543`, `2026-12-08T08-26-21-388Z-fr03-ui-ed237d`, `08-28-59-514Z-fr03-ui-7a6c2c`, `08-30-26-774Z-fr03-fixture-782fae`, `09-01-58-852Z-fr03-slice1-b1085a`, `09-28-17-418Z-637be515`, `09-54-56-931Z-eff91064`, `14-53-14-017Z-eb875ac9`, `14-54-58-498Z-fr03-slice2-probe`, `14-56-09-855Z-fr03-slice2-probe`, `14-56-43-338Z-fr03-slice2-probe`, `14-57-13-484Z-a77d8381`, `15-06-11-726Z-3a3c5ba2`, `16-33-42-697Z-3794886b`, `17-20-53-525Z-fr03-slice3-probe`, `17-21-24-556Z-b3eee1e7`, `2026-12-09T03-58-01-996Z-ed4fcf44`, `04-05-16-973Z-5fb75878`, `09-41-46-667Z-fr03-validator-probe`.
- Đã kiểm tra không có symlink trước khi xóa; không xóa `runs/`, `browsers/`, `logs/`, SQLite, manifests, source copies, private audit hay `node_modules` của workspace chính; không dùng `git clean`.

## 3. Xác minh sau cleanup

- `typecheck` và `check:runner` đạt **33/33** (dependencies của workspace chính nguyên vẹn).
- `report:check` trên lượt final `2026-12-09T04-05-16-973Z-5fb75878` đạt **3/3** (48 attempts, 72 attachment links).
- SQLite test của `5fb75878` trả `PRAGMA quick_check = ok`; `backend/database.sqlite` gốc giữ nguyên SHA-256 `f4bf2c952e8d9d60a4af8f3b392464bba5b4ad8a630be6bf0cc88b7cab9e9859`.
