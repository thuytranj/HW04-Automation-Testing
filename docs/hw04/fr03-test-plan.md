# FR-03 — Test plan và kế hoạch triển khai

**Trạng thái:** Plan cập nhật, 03-23/03-24 và dữ liệu/helpers slice 1 đã được người dùng duyệt. Slice 1 và bản sửa reconciliation đã được duyệt dựa trên [matrix review](fr03-slice1-matrix-review.md). Slice 2 chờ quyền triển khai riêng. Thiết kế kế thừa [phân tích FR-03 đã review](../assignment-analysis.md#2-fr-03--quên-và-đặt-lại-mật-khẩu). Dùng [đề HW04](../2026.HW04.Automation%20Testing_En.pdf) cho rubric, [SRS FR-03](../../README.md#fr-03-quên-mật-khẩu--đặt-lại-mật-khẩu-2-bước), FR-01, FR-21 và FR-22 cho oracle, [API §1.1–1.4](../../api_specification.md#1-authentication-xác-thực) cho hợp đồng. Quan sát thực tế và dự đoán từ source là hai nguồn evidence riêng.

**Phạm vi:** Web khách, vai trò khách/tài khoản test, luồng quên mật khẩu hai bước. Playwright Test + TypeScript, dữ liệu JSON ngoài, Chromium/Firefox/WebKit, locale `vi-VN`, MSSV `23120367`. Ma trận cập nhật gồm **16 ID độc lập × 3 browser = 48 lượt dự kiến**. Trong đó **12 ID bám trực tiếp FR-03** và bốn ID kiểm yêu cầu UI đi kèm. Ở cấu hình WebKit headless đã probe, riêng 03-20 cần qua kiểm tra bàn phím trước khi có verdict SUT. Tám ID submit chuyên sâu giữ nguyên oracle và nằm ngoài mẫu số chính, với khả năng đánh giá được quyết định tại checkpoint của từng ca. Các ca API bổ trợ nằm ngoài chỉ tiêu UI.

## Runtime và fixture

- Tái sử dụng [Framework V1](../../tests/playwright/README.md) và [fixture nền](../../tests/playwright/fixtures/test.ts). Một worker, không retry mặc định, một browser context khách mới cho mỗi ca. Chỉ dùng origin loopback do runner cấp. Backend chạy trong `artifacts/hw04/sut/<run-id>/` với SQLite riêng. Backend startup seed/reset đúng một lần mỗi batch.
- **G** là context khách. **U** là G với email đúng cú pháp được cấp riêng cho ca và chưa đăng ký. **A** là G với một tài khoản khách mới do ca sở hữu. Sinh email `hw04-23120367-<digest>@example.test` từ run ID, FR-03, browser, case ID và attempt. Tách namespace địa chỉ chưa cấp và tài khoản được cấp. Kiểm run metadata hiện diện trước khi ghi. U chỉ dành một địa chỉ trong namespace riêng, kiểm địa chỉ chưa có trong dữ liệu của bản sao test và tuyệt đối không đăng ký địa chỉ này. Ca từ chối không phụ thuộc vào việc đăng ký A.
- Tạo A qua API `POST /api/register`, kiểm HTTP 200 và ID hợp lệ, lưu cặp ID/email trong fixture. Tên dùng dữ liệu giả, mật khẩu cũ mạnh lấy từ JSON fixture và khác tất cả giá trị reset. Đăng ký lỗi hoặc trùng là lỗi setup, không phải kết quả FR-03. Xác minh OTP của A bằng cách xin qua UI ở chính ca, giữ mã dạng chuỗi trong bộ nhớ. Mỗi lần thử yêu cầu OTP mới trên tài khoản riêng. Không stub response hoặc sửa OTP để vượt qua gate.
- Teardown A chạy trong `finally` và dùng API admin hiện hữu trên loopback với tài khoản seed tham chiếu từ SRS/config test. Xác minh cặp ID/email thuộc ca trước khi xóa đúng ID đã ghi và đọc lại để xác nhận. Giữ token trong bộ nhớ. Trong slice 2, kiểm helper theo hợp đồng đã probe. Nếu teardown lỗi, báo riêng và giữ DB cô lập để chẩn đoán. Probe thiết kế dùng phương án SQLite riêng sau khi dừng server, xóa theo cả ID và email. [API quản trị người dùng](../../api_specification.md#61-quản-lý-người-dùng) · [Probe vòng đời fixture](../../artifacts/hw04/runs/2026-12-08T08-30-26-774Z-fr03-fixture-782fae/FR-03/fixture-verification.json) · [Nguồn đăng ký và xóa tài khoản](../../backend/server.js)
- Dùng [`data/fr03.json`](../../tests/playwright/data/fr03.json) cho các row có `id`, `slice`, `title`, `inputs`, `oracleRef` và `expected`. Spec slice 1 chỉ sinh test từ rows có `slice=request`; kiểm ID trùng áp dụng trên cả file. Slice 1 có sáu row với URL đích, bước hiện tại/tổng số bước, giá trị validity, trạng thái form/OTP, control focus và dấu bắt buộc tương ứng. Các slice sau mở rộng cùng JSON, bao gồm biến thể mật khẩu và expected values của từng checkpoint. OTP demo, địa chỉ động và ID tài khoản được cấp lúc chạy. Mỗi row sinh một test có ID đối chiếu được. [`fixtures/fr03.ts`](../../tests/playwright/fixtures/fr03.ts) kiểm ID trùng và metadata bắt buộc, cung cấp locator bước 1, thu sự kiện `invalid` khi submit và đối chứng Tab tại runtime.
- Hậu kiểm mật khẩu chỉ thực hiện sau khi trạng thái mục tiêu đã rõ. Dùng UI login với context mới. Với reset thành công, đăng nhập bằng mật khẩu mới trước, sau đó thử mật khẩu cũ đúng một lần trong context khác. Kiểm tín hiệu đã xác thực như link hồ sơ chứa tên fixture, hoặc thông báo từ chối và vẫn ở login. Với case bị từ chối, xác minh mật khẩu cũ vẫn đăng nhập được sau khi ghi evidence của lỗi. Không lặp login sai để tránh đếm lần khóa tài khoản như lỗi reset.

## Locators và mốc đồng bộ

| Vùng | Locator/hành vi đã xác định | Cách dùng khi triển khai |
| --- | --- | --- |
| Cửa vào | Trong `main`, link tên chính xác **Quên mật khẩu?** | Mở `/login`, click link, đợi form xin mã và URL `/forgot-password`. |
| Form xin mã | `main > … form` lọc theo nút **Lấy mã OTP** | Ô email theo nhóm có nhãn nhìn thấy **Nhập Email của bạn** và một input. Tách locator khỏi kỳ vọng `type=email` để 03-04 nhìn thấy input đang dùng type khác. |
| Form reset | Form trong `main` lọc theo nút **Đặt lại mật khẩu** | Dùng sự hiện diện của form để xác định bước 2. Locator OTP theo nhóm nhãn bắt đầu **Mã OTP**, mật khẩu theo nhãn **Mật khẩu mới**. Ô xác nhận dùng nhãn riêng **Xác nhận mật khẩu mới**. Xác minh locator trả đúng một control. |
| Nhãn và trường | Nhãn reset và email hiện là `label` kề input, thiếu liên kết với input | Ưu tiên `getByLabel` nếu SUT có association. Fallback vào nhóm chứa nhãn trong form và input đi cùng. Với dấu `*`, đọc nhãn thật hiển thị và chấp nhận phần đánh dấu nằm trong nhãn. |
| OTP demo | Text bắt đầu **Mã OTP của bạn là:** trong form reset | Tách phần giá trị sau dấu phân cách và giữ string. 03-06 áp regex sáu chữ số sau khi đã lấy phần hiển thị. Các ca quan sát form độc lập với kiểm tra sáu số. |
| Quay lại và chỉ báo | Tìm trong `main` thuộc trang quên mật khẩu. Kiểm action link/button và step indicator nhìn thấy xác định bước hiện tại | Chấp nhận chỉ báo rõ nghĩa theo SRS, ví dụ **Bước 1 / 2**. Bỏ navbar khỏi phạm vi. Nút **← Quay lại** ở bước 2 chỉ chuyển form về bước 1 theo source. |
| Lỗi xin mã | Theo dõi POST của chính thao tác click, gắn dialog listener trước click và dismiss nếu có | Đợi UI ổn định sau phản hồi. 03-05 kiểm từ chối qua UI. 03-22 ghi lỗi inline nhìn thấy phía trên submit, từ chối kết luận pass chỉ dựa trên native alert. Status là chẩn đoán, không thay oracle. |
| Trường bắt buộc và focus | Đọc `validity.valueMissing`, theo dõi `invalid` ngay tại control, hoặc xác nhận thông báo rõ nghĩa gắn trường | Bấm submit thật và xác nhận đúng trường phát tín hiệu, form giữ nguyên và reset/xin mã không hoàn tất. Không assert nguyên văn validation message của browser. 03-20 focus email, gửi phím Tab thật một lần, đọc `document.activeElement`/dùng `toBeFocused`. Trước khi cho verdict, gọi `checkTabEnvironment(page)` với form trung tính trên một tab trắng cùng context để dùng cùng browser và runtime settings. Helper đóng tab và trả `tabReachesButton` cùng `activeTag`. Nếu control không nhận Tab trong trang đối chứng, ghi environment issue cho tổ hợp hiện tại. Nếu đối chứng đạt, kiểm focus trên form SUT bằng đúng phím Tab từ JSON và phân loại mất focus ở đích là failed. Nếu đối chứng không thực thi được do lỗi helper, triage automation. Không rẽ nhánh chỉ dựa vào tên browser. |
| Login hậu kiểm | Form trong `main`, nhãn đang render **Username**, **Mật khẩu**, nút **Sign In** | Dùng CTA chính xác và nhãn theo nhóm. Đợi điều hướng và tín hiệu đã xác thực ở header. Nội dung UI login hiện tại là locator/hậu kiểm, mật khẩu cũ/mới đăng nhập được là oracle của 03-10. |

Gắn đợi response trước thao tác khi dùng network làm mốc, lọc method và URL của SUT. Dùng web-first assertions cho visible/URL/attribute/focus. Với ca kiểm native validation, ghi nhận `invalid` của control và không chờ một response vốn phải vắng mặt. Hạn chế snapshot chứa dữ liệu nhạy cảm. Giữ artifact gốc riêng và review trace/report trước khi công bố. [Nguồn form reset](../../frontend-web/src/pages/ForgotPassword.jsx) · [Nguồn login](../../frontend-web/src/pages/Login.jsx)

## 16 ca UI có checkpoint độc lập

**12 ca trực tiếp FR-03:** 03-01, 03-02, 03-03, 03-05–03-08, 03-16, 03-18, 03-19, 03-23, 03-24. Bốn ca 03-04, 03-20, 03-21, 03-22 kiểm định dạng email, Tab, dấu bắt buộc và vị trí lỗi theo FR-21/22. Chỉ báo bước ở 03-01 và 03-07 cũng có căn cứ từ yêu cầu chỉ báo của chính FR-03.

Bước 1 có thể mở trực tiếp `/forgot-password` trừ 03-01. “Vào bước 2” là xin mã bằng A qua UI rồi đợi nút **Đặt lại mật khẩu**. Mỗi hàng tự lập tiền điều kiện, kể cả các hàng dùng cùng loại fixture.

| ID | Oracle và kỹ thuật | Fixture, thao tác và checkpoint đích |
| --- | --- | --- |
| 03-01 | FR-03, FR-22 · chuyển trạng thái | G ở `/login`, click **Quên mật khẩu?**. Kiểm URL, form email và chỉ báo bước 1/2 nhìn thấy. Chỉ báo vắng là sai khác tại đích. |
| 03-02 | FR-03 · chuyển trạng thái | G ở bước 1. Kiểm action **Quay lại đăng nhập** trong nội dung luồng, click rồi xác nhận `/login`. Thiếu action là sai khác tại đích. |
| 03-03 | FR-03 · phân vùng email rỗng | G, bỏ trống email rồi bấm **Lấy mã OTP**. Checkpoint là tín hiệu email bắt buộc, giữ form xin mã, không cấp mã. |
| 03-04 | FR-03, FR-22 · phân vùng sai định dạng | G, nhập `no-at-sign`, submit. Kiểm input `type=email`, tín hiệu sai định dạng và vẫn ở bước 1. Backend từ chối email không tồn tại cũng phải ghi sai khác nếu bỏ qua yêu cầu định dạng. |
| 03-05 | FR-03 · bảng quyết định | U, submit email tại bước 1. Sau phản hồi từ chối trên UI, kiểm form xin mã còn, OTP demo và form reset vắng. Vị trí lỗi do 03-22 kiểm riêng. |
| 03-06 | FR-03 · phân vùng đầu ra | A, xin mã qua UI. Đích là giá trị vùng OTP demo nhìn thấy khớp `^[0-9]{6}$`. OTP bốn số là sai khác. Độ dài mã không làm gate của ca này. |
| 03-07 | FR-03, FR-22 · checklist UI | A, vào bước 2. Đích là chỉ báo đang ở bước 2/2. Không yêu cầu mã sáu số để nhìn chỉ báo. |
| 03-08 | FR-03, FR-22 · checklist UI | A, vào bước 2. Đích là hai control mật khẩu hiện hữu, phân biệt theo nhãn và cùng có `type=password`. Ghi riêng từng control nếu thiếu hoặc sai kiểu. |
| 03-16 | FR-03 · phân vùng OTP rỗng | A, vào bước 2. Điền mật khẩu mạnh vào các ô mật khẩu hiện có, bỏ trống OTP rồi submit. Checkpoint là tín hiệu thiếu tại OTP, giữ form reset, không gửi yêu cầu reset. |
| 03-18 | FR-03 · phân vùng mật khẩu rỗng | A, vào bước 2. Điền OTP vừa được cấp, bỏ trống mật khẩu mới, điền xác nhận nếu có. Submit và kiểm tín hiệu thiếu của đúng ô mật khẩu mới, giữ form, không gửi reset. Chấp nhận mã demo ở bước chuẩn bị nếu nó không ngăn tới tín hiệu của trường mật khẩu. |
| 03-19 | FR-03 · chuyển trạng thái | A, xin mã. Đích là OTP demo nhìn thấy có giá trị, bước 1 được thay bằng form reset. Định dạng và chỉ báo có oracle tại 03-06 và 03-07. Form reset thiếu sau khi submit hợp lệ là lỗi của chính ca này. |
| 03-20 | FR-21 · chuyển focus | G, focus email bước 1 và nhấn Tab đúng một lần. Đích là focus trên **Lấy mã OTP**. Ghi active element và cấu hình keyboard của browser khi triage. |
| 03-21 | FR-22 · checklist UI | G, quan sát nhãn email bước 1. Đích là dấu `*` nhìn thấy cạnh nhãn. Thuộc tính `required` chỉ là chẩn đoán. |
| 03-22 | FR-22 · checklist UI | U, submit email. Sau khi lỗi đã phát sinh, đích là thông báo trong form, nhìn thấy phía trên nút **Lấy mã OTP**. Native alert đơn lẻ là sai khác tại đích. |
| 03-23 | FR-03 · phân vùng đầu vào OTP sáu chữ số | A, vào bước 2. Nhập mẫu `012345` vào ô OTP rồi kiểm giá trị hiển thị giữ đủ sáu ký tự, kể cả số 0 đầu. Checkpoint là khả năng nhập dữ liệu sáu chữ số. Không submit và không giả định mã mẫu hợp lệ cho A. 03-06 kiểm mã hệ thống cấp. |
| 03-24 | FR-03 và FR-01 · phân vùng ký tự đặc biệt trong mật khẩu mới | A, vào bước 2. Nhập mẫu hợp lệ `Ab1!xyZ2` vào ô mật khẩu mới rồi kiểm giữ nguyên dữ liệu nhập, kể cả `!`. Checkpoint là ô nhận nguyên đầu vào phù hợp SRS. Không submit. 03-08 kiểm control và kiểu che, 03-10 kiểm chấp nhận mật khẩu khi reset thật. |

## Quan sát trên SUT cô lập

Hai lượt probe dùng mã nguồn tại `9afa9417f0425bed4316ca3a5758d44d73f3be5b`, Playwright 1.65.1 và `vi-VN`. [Lượt quan sát UI](../../artifacts/hw04/runs/2026-12-08T08-26-21-388Z-fr03-ui-ed237d/inspection.json) · [Lượt đối chứng và tái kiểm](../../artifacts/hw04/runs/2026-12-08T08-28-59-514Z-fr03-ui-7a6c2c/inspection.json) · [Ảnh bước 2 đã che mã](../../artifacts/hw04/runs/2026-12-08T08-28-59-514Z-fr03-ui-7a6c2c/FR-03/chromium/reset-redacted.png). Probe gom các quan sát ở cùng màn hình vào một số context. Các functional specs sau review sẽ tự setup cho từng ID.

| ID | Quan sát trên Chromium, Firefox và WebKit | Tác động đến thiết kế |
| --- | --- | --- |
| 03-01, 03-02 | Link ở login mở đúng form. Nội dung luồng ở bước 1 không có chỉ báo và không có hành động quay lại login. | Hai sai khác SRS ở checkpoint của chính ca. |
| 03-03, 03-04 | Email rỗng có `valueMissing`, focus vào email, không POST. Với `no-at-sign`, input là `type=text`, không có `typeMismatch`, có POST và alert sau HTTP 404. | 03-03 tiếp cận được oracle trường bắt buộc. 03-04 phân biệt rõ sai khác định dạng với từ chối email chưa đăng ký. |
| 03-05, 03-22 | Email chưa cấp nhận alert, form xin mã giữ nguyên và không có OTP. Phía trên submit chỉ có nhãn email. | 03-05 có phản hồi từ chối quan sát được. 03-22 có sai khác về vị trí lỗi. |
| 03-06, 03-07, 03-08, 03-19 | Form xin mã được thay bằng reset, OTP demo có giá trị gồm 4 số. Không có chỉ báo bước 2, chỉ một ô `password`. | 03-19 đạt checkpoint chuyển form. Ba sai khác còn lại có thể quan sát độc lập. Thiếu mã sáu số và ô xác nhận chặn các ca submit đầy đủ. |
| 03-16, 03-18 | Với từng trường đích rỗng, field đó có `valueMissing` và nhận focus. Form reset giữ nguyên và không gửi POST reset. | Có thể đánh giá đúng trường, kể cả khi OTP phát ra ở hiện trạng có 4 số. |
| 03-20 | Chromium và Firefox đưa focus tới nút bằng Tab trên cả hai form. WebKit headless để focus ở `BODY` với Tab trên cả SUT và form trung tính. Alt+Tab đưa focus tới button đối chứng trên WebKit. | Ghi giới hạn môi trường cho WebKit hiện tại. Giữ đúng phím Tab trong oracle và kiểm lại khi chế độ keyboard navigation đáp ứng đối chứng. |
| 03-21 | Nhãn email không có dấu `*`, dù input có `required`. | Sai khác nhìn thấy tại checkpoint. |

Tài khoản fixture đăng nhập qua UI đến `/` và hiện link `/profile` đúng tên trên cả ba browser ở lượt tái kiểm. Probe đầu tìm sai chuỗi chào trong header, nên chỉ sử dụng lượt tái kiểm cho tín hiệu này. Mỗi lượt UI dọn đủ 12/12 record do probe tạo trong SQLite test, `quick_check` trả `ok` và SQLite gốc giữ nguyên SHA-256. Probe UI đi đến bước 2 và hai nhánh native required. Probe API riêng xác minh địa chỉ U chưa đăng ký, tạo A trả 200, đối chiếu quyền sở hữu ID/email, xóa A trả 200 và đọc lại thấy record biến mất, hai user seed giữ nguyên. Reset thành công, kiểm OTP sai và các nhánh chính sách mật khẩu vẫn chờ đủ điều kiện UI.

Lượt kiểm chứng helpers slice 1 dùng file JSON và TypeScript thực tế. Chromium và Firefox đưa focus tới button trên trang đối chứng và SUT. WebKit trả `tabReachesButton: false` và `activeTag: "BODY"` từ đối chứng runtime. Trường rỗng phát `invalid` trên cả ba browser. Email sai cú pháp đi tới HTTP 404 và không phát `invalid` ở cả ba môi trường. Probe bước 2 xác nhận UI giữ nguyên mẫu OTP sáu ký tự và mật khẩu có `!` trên ba browser. Ba tài khoản probe được dọn đủ, SQLite gốc giữ nguyên. [Bằng chứng slice 1](../../artifacts/hw04/runs/2026-12-08T09-01-58-852Z-fr03-slice1-b1085a/inspection.json)

## Tám ca submit chuyên sâu và ba ca bổ trợ

Với mỗi ca submit, tự tạo A và vào bước 2. Chỉ ghi gate khi điều kiện thiếu khiến checkpoint đích không thể thực hiện hoặc không thể cô lập. Ghi điều kiện cụ thể, mốc cuối đã đạt và tham chiếu ca gốc. Thiếu OTP sáu số hoặc thiếu xác nhận không tự động chặn mọi ca. Tám ID dưới đây giữ oracle đã review và cần thêm bằng chứng sau khi được duyệt triển khai.

- **03-09:** Cần hai control để tạo trạng thái mật khẩu lệch nhau. Chỉ gate mã sáu số nếu OTP ngăn quan sát nhánh so khớp. Thiếu ô xác nhận hiện chặn việc tạo đầu vào.
- **03-10:** Cần cả mã sáu số do SUT cấp và xác nhận khớp vì mục tiêu là hoàn tất reset đúng luồng SRS. Cả hai điều kiện hiện thiếu.
- **03-11–03-15:** Đích là chính sách mật khẩu. Có thể quan sát kiểm tra tại trường trước OTP/xác nhận nếu tín hiệu chỉ rõ quy tắc đích và các điều kiện còn lại đã được kiểm soát. Nếu validator hoặc phản hồi chung không phân biệt được lỗi đang thử với lỗi OTP, xác nhận hay một tiêu chí mật khẩu khác, ghi blocked tại nhánh đó. Khi có hai control, điền hai giá trị bằng nhau theo thiết kế. Một lỗi chung với bộ đối chứng cũng bị chặn không chứng minh quy tắc riêng.
- **03-17:** Cần thử giá trị sai sáu số và chứng minh đã tới nhánh so khớp OTP. Ca thiết kế sử dụng mã gốc đúng sáu số để chỉ đổi một chữ số. Thiếu tiền điều kiện này hoặc bị chặn ở mật khẩu/xác nhận trước khi tới kiểm OTP thì ghi blocked. Dùng hỏng định dạng hoặc lý do từ chối chung không đủ chứng minh nhánh.

| ID | Kỹ thuật và dữ liệu | Checkpoint đích khi gate mở |
| --- | --- | --- |
| 03-09 | Bảng quyết định, mã đúng, `Ab1!xyZ2` / `Ab1!xyZ3` | Từ chối vì hai mật khẩu khác nhau, vẫn bước 2, mật khẩu cũ còn hiệu lực. |
| 03-10 | Giá trị biên + end-to-end, mã đúng, `Ab1!xyZ2` nhập hai lần | Reset thành công. UI login chấp nhận mật khẩu mới và từ chối mật khẩu cũ đúng một lần. |
| 03-11 | Giá trị biên, mã đúng, `Ab1!xyz` nhập hai lần | Từ chối độ dài 7, giữ bước 2, mật khẩu cũ còn hiệu lực. |
| 03-12 | Bảng quyết định, mã đúng, `ab1!xyzz` nhập hai lần | Từ chối do thiếu chữ hoa, giữ bước 2, mật khẩu cũ còn hiệu lực. |
| 03-13 | Bảng quyết định, mã đúng, `AB1!XYZZ` nhập hai lần | Từ chối do thiếu chữ thường, giữ bước 2, mật khẩu cũ còn hiệu lực. |
| 03-14 | Bảng quyết định, mã đúng, `Abc!xyzz` nhập hai lần | Từ chối do thiếu chữ số, giữ bước 2, mật khẩu cũ còn hiệu lực. |
| 03-15 | Phân vùng, mã đúng, `Abc1 xyZ` nhập hai lần | Từ chối do thiếu ít nhất một ký tự đặc biệt thuộc tập `@$!%*?&` của FR-01, giữ bước 2 và mật khẩu cũ còn hiệu lực. SRS không quy định cấm khoảng trắng. |
| 03-17 | Bảng quyết định, đổi đúng một chữ số của mã A, `Ab1!xyZ2` nhập hai lần | Đạt nhánh kiểm OTP và bị từ chối vì sai mã; giữ bước 2 và mật khẩu cũ. Chặn ở validation mật khẩu khiến checkpoint OTP bị blocked. |

Với 03-11–03-14, thay đúng một thuộc tính mật khẩu cần kiểm. Lỗi chung về mật khẩu chỉ xác nhận được quy tắc đơn lẻ khi các điều kiện còn lại đã đạt và bộ dữ liệu đối chứng hợp lệ đi được qua validation. Source hiện mô tả regex đòi khoảng trắng và loại tập ký tự hợp lệ của FR-01. Đây là dự đoán từ source cho nhánh submit. [Nguồn validator](../../frontend-web/src/pages/ForgotPassword.jsx)

- **03-S01** · Bảng quyết định ràng buộc OTP và email qua API, theo FR-03 và API §1.3–1.4. UI bước 2 giữ email đã yêu cầu trong state nên không có control để nhập email khác.
- **03-S02** · Chuyển trạng thái mã còn hiệu lực → đã dùng qua API, theo SEC-07.
- **03-S03** · Chuyển trạng thái mã còn hiệu lực → hết hạn theo SEC-07. Chờ xác nhận TTL để chọn biên. Source chưa có dấu thời gian hết hạn. Tính ngẫu nhiên được review theo cơ chế sinh, không đòi hai mã liên tiếp khác nhau. [Nguồn OTP](../../backend/server.js)

## Phân loại sau triển khai

- **Passed** khi đạt checkpoint và tất cả oracle tương ứng khớp SRS. **Failed** khi chính checkpoint đích đã có thể đánh giá và vi phạm SRS, kể cả thiếu control hoặc vùng hiển thị thuộc oracle.
- **Blocked nghiệp vụ** khi thiếu điều kiện cần của chính đích, như 03-09 không thể nhập hai mật khẩu khác nhau vì thiếu ô xác nhận. Khi có script cho ca phụ thuộc sau review, kiểm gate tại runtime, gắn annotation blocked với nguyên nhân rồi skip nhánh hành vi. Không gắn expected-fail để biến sai khác thành pass.
- **Environment issue** cho lỗi loopback, binary, launch, readiness hoặc môi trường fixture. **Automation issue** cho locator sai/không duy nhất, chờ sai phản hồi hoặc cleanup code lỗi. Lưu raw Playwright status và verdict nghiệp vụ riêng. Mọi verdict phải có case ID, browser, run ID, revision, checkpoint cuối và tham chiếu bằng chứng.
- Mỗi lượt functional sau khi được duyệt giữ JSON, HTML, trace/screenshot theo runner trong `artifacts/hw04/runs/<run-id>/FR-03/<browser>/`. Kiểm metadata `Run by: 23120367`, ISO timestamp, project và case IDs trên ba HTML reports. SUT mismatch có bằng chứng vẫn là kết quả hợp lệ để review slice. Giữ riêng các rerun với run ID mới.

## Ba slice để review và commit riêng

Dùng thư mục `tests/playwright/specs/FR-03/`. Mỗi slice sau phê duyệt có spec thật, JSON/fixture tối thiểu theo phạm vi, kiểm type/discovery và chạy nhóm FR-03 trên từng browser. Kiểm ID thuộc slice trong manifest/HTML/JSON. Kiểm ca đại diện chạy riêng và dùng dữ liệu mới. Không stage artifact thô hoặc audit riêng. Ba slice đóng góp ba commit test-script vào kế hoạch toàn bài tối thiểu tám commit sau khi được phép commit.

| Slice | File và case IDs | Điều kiện review riêng |
| --- | --- | --- |
| 1. Cửa vào và email form | `fr03-request.spec.ts`, 03-01–03-04, 03-20, 03-21. Khởi tạo `data/fr03.json` và locator/helper bước 1 trong `fixtures/fr03.ts`. Commit dự kiến `test(fr03): cover recovery entry and email form validation`. | Có đúng 6 IDs mới trên mỗi browser. Verify 03-03 chặn ngay ở email và 03-04 phân biệt type/format với backend từ chối. Scope 03-02 loại navbar. |
| 2. Cấp mã và render form reset | `fr03-otp.spec.ts`, 03-05–03-08, 03-19, 03-22. Mở rộng JSON và fixture với A/U, teardown, thu tín hiệu dialog/response và form bước 2. Commit dự kiến `test(fr03): cover OTP issuance and reset form navigation`. | Có 6 IDs mới, tổng 12. Chạy lại một ID cấp mã và xác minh ID/email/OTP state cách ly, teardown xóa đúng record. Đọc 03-19 riêng với 03-06/03-07 và 03-05 riêng với 03-22. |
| 3. Nhập liệu và trường bắt buộc khi reset | `fr03-reset.spec.ts`, 03-16, 03-18, 03-23, 03-24. Mở rộng JSON cho ô trống và hai đầu vào bước 2. Dùng fixture cấp mã của slice 2. Commit dự kiến `test(fr03): cover reset inputs and required fields`. | Có 4 IDs mới, tổng 16. Hai ca required xác minh lỗi ngay ở trường đích. Hai ca nhập liệu kiểm giá trị UI trước submit. Giữ tám ca submit chuyên sâu ngoài slice này cho tới khi phạm vi chạy được duyệt. |

Lệnh xác minh dự kiến dùng `npm --prefix tests/playwright run typecheck` rồi `npm --prefix tests/playwright test -- --feature FR-03 --browser <chromium|firefox|webkit>` riêng từng browser, và `npm --prefix tests/playwright run report:check -- artifacts/hw04/runs/<run-id>`. Dùng runner V1 đã chấp thuận cùng lockfiles hiện có.

## Human review checkpoint

Audit `D-011` ghi phê duyệt plan cập nhật, 03-23/03-24, dữ liệu/helpers và triển khai slice 1. Phê duyệt `D-014` chấp thuận slice 1 và bản sửa reconciliation sau matrix review. Bước kế tiếp là slice 2 sau khi được phép triển khai. Xem [handoff trong progress](../../progress.md).
