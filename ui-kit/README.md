# 5 Ways 2 Live · Bộ giao diện 0.9

Mở [index.html](index.html) trên máy sau khi tải thư mục `ui-kit`. Giữ các tệp và thư mục con cạnh nhau. Trang dùng HTML, CSS và JavaScript thuần, chạy ngoại tuyến trong trình duyệt hiện đại. GitHub chỉ hiển thị mã nguồn của tệp HTML.

## Âm thanh văn phòng

Mở bánh răng trên trang chủ hoặc **Home → Cài đặt**. Âm lượng mặc định 48%. Trình duyệt ghi nhớ âm lượng và công tắc trong `5ways.keys.1` nếu cho phép lưu cục bộ. Điều chỉnh thanh trượt để nghe thử.

[SFX](sfx.js) dùng Web Audio sau tương tác đầu tiên. [Bộ mẫu](keycaps.js) nhúng 7 đoạn PCM mono 24 kHz, 16 bit theo thứ tự bốn phím chữ, phím cách, Enter và giấy. Các phím chữ luân phiên, thay đổi nhẹ tốc độ. Khi áp dụng lịch hoặc ký cam kết, nhịp gõ kết thúc bằng Enter. Mở sổ có tiếng giấy. Không có âm lặp trong lúc đọc.

Tiếng phím phối từ các cú gõ tạo bằng Sound và các mẫu `keyboard-letter-soft`, `keyboard-letter-medium`, `keyboard-space-soft`, `keyboard-return-medium` của [Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit). Tiếng giấy dùng `foley-paper-touch` của cùng bộ. Các mẫu của Wyzowl được công bố theo [CC0](https://github.com/wyzowl/sfx-kit/blob/main/LICENSE).

## Chơi và duyệt

- **Màn hình** mở trang chủ Nam Vân. Chọn **Bắt đầu** để thử một nghề. Trong nghề nhà nước, mở **Quan hệ** để xem hồ sơ người đã gặp.
- **Làm nhà nước** có 58 lượt trong 36 năm. Ván mới bắt đầu với 100/100 sức và mở qua ba màn **Nhận việc → Ưu tiên → Nhân sự**. Chọn đúng hai ưu tiên theo thứ tự. Chạm vào chân dung đồng nghiệp để xem hồ sơ, sau đó chọn **Xếp lịch**. Sau 8 lượt đầu, mở **Tổng kết → Chơi tiếp · Lượt 9**. Mỗi lượt chọn hai hoạt động có thứ tự, chọn cách xử lý rồi xác nhận. Phím A–D chọn đáp án, Nhấn nút hình ngôi nhà ở góc phải hoặc Esc để mở menu **Home**. Khi hộp thoại đang mở, Esc đóng hộp thoại. Số dư và các chỉ số nằm trên thanh đầu màn hình. Chạm vào biểu tượng để xem chi tiết. Khoản chi xin ưu ái chỉ hiện khi có lựa chọn tương ứng. Quyết định chính đã chốt thì không thể quay lại sửa. Từ lượt 9, chạm lịch để thay cặp mặc định. Chọn đáp án A–E rồi xác nhận. Chữ ký khóa hướng, việc đổi hướng và quyết định khép nhánh có bước xác nhận riêng.
- **Câu hỏi phụ** dùng phím 1 hoặc 2. Ở lượt 3, 19, 42 và kỳ ứng cử, game gộp các phương án có cùng hành động chính. Chọn điều kiện cụ thể trước khi chốt. Phần thử chức vụ rút gọn chốt ngay khi chọn điều kiện.
- Trong **Xếp lịch**, mỗi thay đổi ghi số trước biểu tượng. Chân dung cho biết tín nhiệm, điện thoại chỉ mức liên lạc với từng người và bóng thoại chỉ kỹ năng ngoại giao. Chạm **?** để xem chú giải. Sau khi chọn đủ hai hoạt động, chạm hàng số dự kiến để xem từng thay đổi sau khi tính giới hạn.
- **Sơ đồ quan hệ** mở từ **Xếp lịch** hoặc nút **Quan hệ**. Màu viền chỉ phe, ngôi sao đánh dấu người chủ trì. Chạm tên hoặc chân dung để xem tín nhiệm, liên lạc, đề cử và kiến nghị. Khách xuất hiện khi bạn gặp họ. Mở **So sánh lợi và hại** để xem cả hai phía trước khi chọn lịch.
- **Chuyện ngoài giờ** xuất hiện sau quyết định công việc. Chọn để so sánh kết quả ngay tại bàn và ảnh hưởng trong 6 hoặc 12 tháng. Nhấn chốt để lưu cả lượt. Sau hai bữa trà liên tiếp, bữa sau chỉ còn trà và uống vừa. Một khi đã chốt uống, các bữa sau chỉ còn uống vừa hoặc uống tới bến. Xem [luật tiếp khách](../docs/government/su-nghiep.md#ban-nhau).
- **Diễn biến trong kỳ** kể 6 hoặc 12 mẩu chuyện tháng. Khi bật giảm chuyển động, game mở danh sách của kỳ hiện tại. Sang kỳ mới, các kết quả trước đó không còn trong giao diện.
- Sau khi nghỉ hưu, xem điểm tổng hợp trên **8 trục hành vi** hoặc đối chiếu với **5 hướng nghề**. Vòng tròn nhỏ nằm ngay trên từng đỉnh của đa giác xanh và hiển thị giá trị. Đơn vị % nằm trong chú giải. Nhãn chỉ ghi tên trục. Dải vàng đánh dấu vùng linh hoạt 40–60%.
- **Sau cánh cửa** thử rút gọn qua **Tổng kết → Thử bản rút gọn** hoặc mở riêng qua **Thử chức vụ**. Mỗi chặng 5 năm có năm tiếp nhận đề nghị, năm thanh tra và kỳ xét nội bộ ở cuối chặng. Đóng cửa sổ rồi chọn lại cùng chế độ để tiếp tục.
- **Làm công ty, làm chủ, học nghề và freelance** có tình huống mở đầu riêng với hai lựa chọn và hai hệ quả mỗi nghề. Chọn nghề khác để so sánh. Đây là bốn bản thử độc lập, chưa có ván dài.
- **Thành phần** cho đổi độ rộng nút, thử nhãn tiếng Việt, phím chữ, trạng thái, chỉ số, các loại giấy, điểm, sao, đồng hồ và hộp thoại. Các hình sao và đồng hồ là mẫu giao diện. Game không chấm sao độ phù hợp nghề hay giới hạn thời gian trả lời.
- **Tài nguyên** lọc theo nhóm, mở hình để xem kích thước, thông số co giãn và tải WebP hoặc SVG.
- **Tự động** bám theo chiều rộng cửa sổ. Ba nút thiết bị cố định chiều rộng khung ở 1280, 820 hoặc 390 px. Nếu chọn khung rộng hơn máy, vuốt ngang để xem. Ở chế độ tự động, nội dung dài cuộn dọc.
- Có một bản lưu ván dài trong `localStorage` trên trình duyệt hiện tại. Chỉ lưu hai ưu tiên và các quyết định đã chốt. Khi mở lại, game tính lại từ đầu. Nếu chặn lưu hoặc đổi trình duyệt, đổi nơi mở tệp HTML, bản lưu có thể không còn truy cập được. Bản thử rút gọn dùng bộ nhớ phiên riêng. Mục tổng kết trong bộ chọn màn hình dùng ván mẫu E cho tới khi đã chơi hết lượt 8. Cài đặt chữ lớn và giảm chuyển động dùng cho phiên này.

Có thể thêm tham số vào địa chỉ của `index.html`.

| Mục đích | Tham số |
|---|---|
| Ẩn thanh công cụ | `?solo=1` |
| Mở bảng chọn nghề | `?screen=paths` |
| Mở đầu một nhánh | `?career=office`, `company`, `business`, `trade`, `freelance` |
| Tình huống lượt 1 sau lịch học và xử lý hồ sơ | `?screen=story&solo=1` |
| Thử chức vụ và các đề nghị ngoài luồng | `?screen=power` |
| Xem hai lịch điều chuyển | `?screen=rotation` |
| Thử thành phần hoặc tải ảnh | `?tab=catalog`, `?tab=library` |

## Bộ icon chỉ số

Mở **Tài nguyên → Chỉ số** (`?tab=library&filter=stat`) để thử 6 cỡ từ 16 đến 64 px trên nền giấy sáng và bàn tối. Chọn một icon để xem mã và tải SVG.

Các tệp trong [assets/stat](assets/stat) dùng khung 64 × 64, nền trong suốt, nét viền chính 4 đơn vị màu `#30231f`, góc bo tròn và bóng cứng. Giữ nguyên tỉ lệ khi thu nhỏ. Dùng [effects.js](effects.js) để tra mã bằng `Effects.asset('s')` (trả về `stat-health`) hoặc chèn trực tiếp bằng `Effects.icon('s')`. Dùng `Effects.row({s:-2,l:1})` cho thay đổi có dấu và số đứng trước hình. Tín nhiệm riêng của từng người dùng chân dung của họ.

## Từ ảnh tham chiếu đến tài nguyên dùng trong game

Các hình được tạo mới theo ngôn ngữ thị giác của mẫu, sau đó cắt từ các bảng hình thành tệp riêng. Nền giấy ngả vàng, mực đậm, bóng cứng, băng dính, sổ lò xo và nút nổi giúp thống nhất năm bối cảnh. Nhãn, số, lời thoại nằm ngoài hình. Logo là một ảnh riêng.

| Nhóm trong `assets/` | Số hình | Sử dụng |
|---|---:|---|
| `control` | 10 | Nút dài và phím vuông, mỗi loại có 5 màu |
| `icon` | 16 | Tiền, tim, sách, cúp, sao, lịch, đồng hồ, thao tác, ghim và dấu |
| `sheet` | 4 | Giấy sổ, bìa hồ sơ, chồng giấy và giấy dán góc |
| `trim` | 6 | Logo, ruy băng, băng dính, kẹp, thư và nhãn xé |
| `portrait` | 34 | Hai mươi sáu nhân vật ở Nam Vân và tám nhân vật ở bốn nghề khác |
| `scene` | 23 | Thành phố, nền bàn, năm nơi làm việc, cảnh chương một, chợ, bệnh viện, kho ngập, tiệc, hóa đơn, lời nịnh, đơn kiến nghị, cảnh trả chìa khóa |
| `stat` | 24 | Chỉ số nhân vật, quan hệ, gia đình và xét chức |
| **Tổng** | **117** | 93 hình WebP và 24 icon SVG. Gói đồ họa tải riêng có PNG và tọa độ cắt |

Bản PNG đi kèm bản phân phối có `artwork/atlas.json`. Gốc tọa độ ở góc trên trái của từng bảng trong `artwork/sheets`. Dùng `x`, `y`, `width`, `height` để lấy khung hoặc dùng luôn ảnh đã cắt trong `artwork/png`. Bảng mô tả tài nguyên của repo là [manifest.json](manifest.json). `assets.js` chứa bản sao cho phép chạy cục bộ không cần máy chủ.

## Gắn thành phần vào màn hình khác

```html
<link rel="stylesheet" href="./ui-kit/kit.css">
<section class="kit">
  <article class="paper memo">
    <h2>Nhận hồ sơ</h2>
    <p>Kiểm tra địa chỉ và tên người thực hiện trước khi ký.</p>
    <button class="btn jade" style="--height:64px; --type:1.12rem">
      Xác nhận
      <img class="icon" src="./ui-kit/assets/icon/check.webp" alt="">
    </button>
  </article>
</section>
```

- `.kit` giới hạn kiểu thành phần. `.btn` và `.key` có nền kem mặc định. Đổi bằng `.jade`, `.gold`, `.red`, `.purple`. Dùng `disabled` và `aria-pressed` trên nút chọn. Giữ thao tác có nhãn chữ hoặc `aria-label`.
- `.paper` có các biến thể `.memo`, `.dossier` và `.stack`. Năm mặt nút dài, bốn tờ giấy và một nhãn xé dùng kỹ thuật chín vùng. Mảng `slice` là độ dày theo pixel gốc, lần lượt **trên, phải, dưới, trái**. Ví dụ mặt nút có bốn biên `55 72 65 72`. Giữ góc, kéo cạnh theo một trục, kéo lòng theo hai trục. `--edge` điều khiển độ dày hiển thị của viền giấy.
- Điều chỉnh `--height`, `--type` cho nút, `--size` cho ảnh và `--value:65%` cho thanh chỉ số. Màu cơ bản, phông và cỡ chạm tối thiểu 48 px ở [kit.css](kit.css). Logo, biểu tượng, chân dung dùng tỉ lệ ảnh gốc. Cảnh toàn màn hình dùng `object-fit:cover` với điểm lấy nét theo bố cục.
- [showcase.css](showcase.css) và [openings.css](openings.css) dùng truy vấn kích thước khung `.surface`. Cảnh chơi từ 940 px chia hai cột, dưới 940 px xếp dọc, dưới 620 px thu gọn chỉ số và lề giấy. Bảng nghề có năm cột, xuống ba rồi thành danh sách. Tách phần chữ khỏi tranh giúp thay nội dung mà không phải tạo lại ảnh.
- [chronicle.js](chronicle.js) đối chiếu chỉ số theo giai đoạn và dựng lại các tháng từ dữ liệu từng lượt. [insights.js](insights.js) và [insights.css](insights.css) hiển thị kết quả, quan hệ, quyết định bổ nhiệm và lịch kể chuyện. Ván cũ không phải lưu thêm dữ liệu tháng.
- [workday.js](workday.js) hiển thị lộ trình chức vụ, bài xếp phiếu ở lượt 1, 3, 5, 7 và nhật ký từng tháng trước phần tổng kết. Bản lưu v9 ghi mức thưởng và mốc chuyển luật kinh tế.
- [career.js](career.js) xử lý việc từng bậc, Khang, nhóm, cam kết gia đình, sức khỏe và đánh giá hai ưu tiên. Bản lưu v8 giữ luật cũ cho các lượt đã chốt.
- [office.js](office.js) lưu quan hệ, lời mời, trần sức khỏe, điểm hồ sơ, đề cử và đơn kiến nghị. [office-ui.js](office-ui.js) hiển thị bữa gặp và chi tiết điểm. Bản lưu v7 giữ nguyên sức khỏe và trần sức của các lượt đã chốt từ v6 trở về trước. Quy tắc mới có hiệu lực ở lượt chưa chơi. Ván v5 đã từng uống hết vòng sẽ tiếp tục ở nhánh uống từ kỳ mới.
- [orientation.js](orientation.js), [effects.js](effects.js) và [office-play.css](office-play.css) dựng ba màn nhận việc và các chỉ số bằng biểu tượng.
- [content.js](content.js) chứa nội dung từng cảnh. [game.js](game.js) xử lý lịch, thời gian, thu chi, quan hệ, xét chức, dự phòng và chuỗi bổ nhiệm. [preview.js](preview.js) ghép màn hình và xử lý thao tác.
- [power.js](power.js) giữ luật đề nghị, chứng cứ, thu hồi và xét chức rút gọn. [power-ui.js](power-ui.js) và [power.css](power.css) hiển thị các liên hệ và sổ tiền. Ván thử độc lập và ván nối từ chương 1 có trạng thái riêng.

- [saga.js](saga.js) chốt lịch, khóa hướng, xét chức, điều chuyển, thu hồi và kết đời. [episodes.js](episodes.js) chứa các cảnh 9–58. [missions.js](missions.js) chứa bốn việc dài hạn. [saga-ui.js](saga-ui.js) và [saga.css](saga.css) hiển thị ván dài, hồ sơ nghề nghiệp và kết quả tổng hợp.

## Phong cách làm việc · dành cho người thiết kế

[choices.js](choices.js) nhóm các nút theo hành động. Mã lưu cũ vẫn giữ nguyên. Khi cùng gọi chị Oanh trước, việc nhận hay trả lại tiền chỉ là một bước trong quyết định. Các phương án có cách xử lý khác nhau như cùng chị Vân đính chính, báo đúng đầu mối hoặc chất vấn trước phòng vẫn tách riêng vì người chịu trách nhiệm và phạm vi công khai khác nhau.

Chỉ màn nghỉ hưu ở tuổi 60 mới gọi [style-view.js](style-view.js). [career-style.js](career-style.js) kiểm tra đủ 432 tháng và đủ 58 lượt theo thứ tự, sau đó đọc các hành vi người chơi đã chọn. Không có kết quả giữa chừng, khi nghỉ sớm, ở chế độ thử chức vụ hay trong bốn đoạn mở đầu khác. Bản lưu trên trình duyệt vẫn chứa các mã cần để khôi phục tiến trình. Giao diện không cung cấp nhật ký, đường dẫn về lượt cũ hay khả năng mở từng điểm để truy ngược quyết định. Bộ phân tích chỉ trả về số liệu tổng hợp và nhận xét.

Mỗi vòng số dùng cùng tọa độ với đỉnh tương ứng của đa giác. Điểm 0 ở tâm, 50 ở giữa trục và 100 ở viền lưới. Đường kính vòng số thu nhỏ khi các đỉnh gần nhau. Các trục có điểm 0 dùng chung một vòng tại tâm. Nếu thiếu dữ liệu, chỉ các điểm đã biết được vẽ và chú giải ghi những trục còn thiếu.

[work-style.js](work-style.js) là bộ tính dùng chung. Cách chia trục tham khảo năm khía cạnh của [HEXACO](https://hexaco.org/scaledescriptions) gồm Fairness, Prudence, Social Boldness, Flexibility và Creativity. Ba trục bổ sung mô tả các đánh đổi riêng trong công việc. Cả tám đều dùng quy ước thiết kế game. Điểm mô tả cách chơi trong ván, chưa được chuẩn hóa hay kiểm định như một trắc nghiệm tâm lý.

| Trục | Trái (−1) | Phải (+1) | Ví dụ trong game |
|---|---|---|---|
| Công bằng | Ưu tiên riêng | Áp dụng tiêu chí chung | Lượt 3, cho chị Oanh lên trước hoặc giữ số thứ tự |
| Cẩn trọng | Quyết nhanh | Kiểm tra kỹ | Lượt 18, chuyển bản chưa đối chiếu hoặc ghi ý kiến bảo lưu |
| Chủ động dẫn dắt | Hỗ trợ phía sau | Đứng ra chủ trì | Lượt 27, chờ phân việc hoặc nhận đối chiếu hai phòng |
| Dung hòa | Giữ lập trường | Tìm thỏa thuận | Lượt 11, công khai lịch trực hoặc thỏa thuận đổi ca |
| Khám phá | Dùng cách quen | Thử cách mới | Lượt 23, gửi bảng tóm tắt như cũ hoặc mở phụ lục cùng dân |
| Chấp nhận rủi ro | Chọn an toàn | Chấp nhận mạo hiểm | Lượt 34, chở một thùng ngay hoặc chờ xe huyện để cứu cả hai |
| Động lực thành tựu | Biết đủ | Đặt đích cao hơn | Lượt 32, giữ một bàn hướng dẫn hoặc đi thi nghiệp vụ cấp tỉnh |
| Tính tự chủ | Ưa chỉ dẫn | Tự quyết cách làm | Lượt 49, theo giáo án được giao hoặc tự soạn bài kèm Yến |

Mỗi nghề gọi `WorkStyle.analyse(entries)` khi hoàn tất, với một bản ghi `{id, signals}` cho mỗi quyết định tự chọn. Ví dụ, thợ học việc đề xuất thử cách đo mới và tự kiểm tra có thể mang `signals: {explore: 1, check: 1}`. Tên trục trong mã lần lượt là `fair`, `check`, `lead`, `agree`, `explore`, `stakes`, `drive`, `autonomy`. Nếu hành vi không cho thấy xu hướng nào, dùng `{}`. Không suy ra tính cách từ chức vụ, mức lương, chỉ số cuối kỳ hay các mục bị ép chọn.

Trên từng trục, lấy số lần chọn bên phải chia cho số lần có tín hiệu, nhân 100 rồi làm tròn. Dưới 3 lần thì chưa đủ dữ liệu. Từ 0–39% nghiêng trái, 40–60% linh hoạt, 61–100% nghiêng phải. Mỗi lựa chọn chỉ được tính một lần trên một trục. Lời nhận xét chung ưu tiên trục lệch xa 50% nhất, nếu bằng nhau thì chọn trục có nhiều dữ liệu hơn.

Điểm chấp nhận rủi ro phản ánh quyết định khi còn khả năng mất mát. Ở lượt 34, hai người cùng bỏ chuyến xe nhỏ đều được tính +1, dù chỉ người lập sổ chung từ lượt 27 mới kịp đưa hai thùng lên xe huyện. Mức rủi ro thanh tra, tiền phong bì và kết quả cứu hồ sơ không tham gia phép tính. Người dự thi chuyên môn có thể đặt mục tiêu cao mà không cần chỉ huy. Người tự tách hai hồ sơ ở lượt 18 cũng có thể tự quyết trong lúc chọn cách an toàn.

### Đối chiếu với năm hướng nghề

[career-fit.js](career-fit.js) đối chiếu bốn yêu cầu cụ thể của từng công việc mở đầu với `direction` của các trục. Với mỗi yêu cầu, cùng hướng được +1, khác hướng −1, linh hoạt 0. Tổng từ +2 trở lên cho “Nhiều điểm hợp”, từ −2 trở xuống cho “Cần cân nhắc”, còn lại là “Có thể thử”. Khi thiếu dữ liệu cho bất kỳ yêu cầu nào thì hiện “Chưa đủ dữ liệu”. Trục Công bằng giúp tự nhìn lại cách đối xử với người khác và không dùng để xếp nghề.

| Cảnh mở đầu | Những việc cần đối chiếu |
|---|---|
| Chuyên viên xác minh | Đối chiếu sổ, xin ý kiến, làm theo kỳ lương ổn định, hỗ trợ trình ký |
| Kinh doanh phần mềm | Theo chỉ tiêu, thương lượng, thử kênh liên lạc mới, theo quy trình nhóm |
| Chủ quầy ăn sáng | Ứng vốn, định giá, chia việc, tăng số suất bán |
| Học nghề sửa xe | Tìm nguyên nhân, thử cách đo mới, chờ thợ chính duyệt, phụ ca |
| Thiết kế bao bì tự do | Tự xếp lịch, chốt phạm vi sửa, nghĩ mẫu mới, chịu biến động thu nhập |

Các yêu cầu minh họa một vị trí trong game. Khi viết nghề khác, gắn dấu vào lựa chọn có thể phân biệt rõ hai phía, kiểm tra cả hai phía đều có thể đạt được, rồi gọi `CareerFit.compare(report.rows)` ở màn kết. Không dùng phần trăm phù hợp hay xếp hạng người chơi.

## Kiểm tra và đóng gói

Chỉ cần Node.js 18 trở lên để kiểm tra và xuất bản HTML độc lập. Chạy từ gốc repo. Khi thay kịch bản, chạy `node ui-kit/script.cjs` để cập nhật [bản đọc](../docs/government/kich-ban.md) trước khi kiểm tra.

```sh
node ui-kit/verify.cjs
node ui-kit/export.cjs ./5-ways-2-live-ui.html
node ui-kit/export.cjs ./5-ways-2-live-game.html --solo
```

Bộ kiểm tra đối chiếu tài nguyên, lộ trình nghề, các mốc tiền và tuổi, 5 ván mẫu, 31.104 chuỗi quyết định theo luật cũ, 46.656 chuỗi thử ba nhánh dự tiệc, 215 nhánh trong các chặng thử, 512 sự nghiệp trọn vẹn, 16 ván đối chứng hai phía của tám trục, năm gợi ý nghề, 12 kết chính, bốn việc dài hạn, lịch lãnh đạo, thứ tự xét và thời gian hoàn vốn. Xem [luật thăng tiến](../docs/government/cong-danh.md) và [ván đối chứng](../docs/government/kiem-thu.md).

Phông chữ [Bungee](assets/fonts/bungee-LICENSE.txt) và [Be Vietnam Pro](assets/fonts/be-vietnam-pro-LICENSE.txt) lấy từ Fontsource, kèm giấy phép SIL Open Font License 1.1 trong thư mục `assets/fonts` và bản HTML độc lập.
