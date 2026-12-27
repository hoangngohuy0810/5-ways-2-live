# 5 Ways 2 Live · Bộ giao diện 0.6

Mở [index.html](index.html) trên máy sau khi tải thư mục `ui-kit`. Giữ các tệp và thư mục con cạnh nhau. Trang dùng HTML, CSS và JavaScript thuần, chạy ngoại tuyến trong trình duyệt hiện đại. GitHub chỉ hiển thị mã nguồn của tệp HTML.

## Âm thanh văn phòng

Mở bánh răng trên trang chủ hoặc **Tạm dừng → Cài đặt**. Âm lượng mặc định 48%. Trình duyệt ghi nhớ âm lượng và công tắc trong `5ways.keys.1` nếu cho phép lưu cục bộ. Điều chỉnh thanh trượt để nghe thử.

[SFX](sfx.js) dùng Web Audio sau tương tác đầu tiên. [Bộ mẫu](keycaps.js) nhúng 7 đoạn PCM mono 24 kHz, 16 bit theo thứ tự bốn phím chữ, phím cách, Enter và giấy. Các phím chữ luân phiên, thay đổi nhẹ tốc độ. Khi áp dụng lịch hoặc ký cam kết, nhịp gõ kết thúc bằng Enter. Mở sổ có tiếng giấy. Không có âm lặp trong lúc đọc.

Tiếng phím phối từ các cú gõ tạo bằng Sound và các mẫu `keyboard-letter-soft`, `keyboard-letter-medium`, `keyboard-space-soft`, `keyboard-return-medium` của [Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit). Tiếng giấy dùng `foley-paper-touch` của cùng bộ. Các mẫu của Wyzowl được công bố theo [CC0](https://github.com/wyzowl/sfx-kit/blob/main/LICENSE).

## Chơi và duyệt

- **Màn hình** mở trang chủ Nam Vân. Chọn **Bắt đầu** để thử một nghề. Mỗi phần mở đầu có tranh, vai trò của bạn, đầu việc và hồ sơ những người sẽ gặp. Nhấn vào chân dung để xem thêm.
- **Làm nhà nước** có 58 lượt trong 36 năm. Chọn hai ưu tiên ở màn nhận việc, mặc định là ổn định và chính trực. Sau 8 lượt đầu, mở **Tổng kết → Chơi tiếp · Lượt 9**. Mỗi lượt chọn hai hoạt động có thứ tự, chọn cách xử lý rồi xác nhận. Phím A–D chọn đáp án, Esc tạm dừng hoặc đóng hộp thoại. Mở **Sổ tay** để xem quyết định đã chốt, lịch nhân sự và mô hình tài chính. **Thử lại** chỉ có ở tám lượt đầu. Từ lượt 9, chạm lịch để thay cặp mặc định. Chọn đáp án A–E rồi xác nhận. Chữ ký khóa hướng, việc đổi hướng và quyết định khép nhánh có bước xác nhận riêng.
- **Bảng quan hệ** mở từ **Xếp lịch** hoặc phím **Quan hệ**. Xem mức tín nhiệm với từng người, mức liên lạc, người đang chủ trì, những lần đứng tên đề cử và kiến nghị. Mở **So sánh lợi và hại** để xem cả hai phía trước khi chọn lịch.
- **Chuyện ngoài giờ** có bảng kết quả riêng ngay khi chọn. Có thể chọn lại trước khi xác nhận việc chính trong ván 58 lượt. Sau khi chốt, so sánh **Riêng lựa chọn này** với **Cả kỳ** và mở **Đối chiếu từng bước** để biết từng khoản được tính khi nào.
- **Đọc lại 6 tháng** hoặc **Đọc lại 12 tháng** mở cả kỳ. Mỗi tháng là một mẩu chuyện tự chạy khi xuất hiện trên màn hình. Bật giảm chuyển động để đọc dạng danh sách. **Sổ tay** và **Nhật ký** lưu diễn biến cùng thay đổi chỉ số. Đọc lại không làm trôi thời gian.
- **Sau cánh cửa** thử rút gọn qua **Tổng kết → Thử bản rút gọn** hoặc mở riêng qua **Thử chức vụ**. Mỗi chặng 5 năm có năm tiếp nhận đề nghị, năm thanh tra và kỳ xét nội bộ ở cuối chặng. Đóng cửa sổ rồi chọn lại cùng chế độ để tiếp tục. Sửa quyết định cuối chương sẽ mở phần chơi tương ứng từ đầu.
- **Làm công ty, làm chủ, học nghề và freelance** có tình huống mở đầu riêng với hai lựa chọn và hai hệ quả mỗi nghề. Chọn nghề khác để so sánh. Đây là bốn bản thử độc lập, chưa có ván dài.
- **Thành phần** cho đổi độ rộng nút, thử nhãn tiếng Việt, phím chữ, trạng thái, chỉ số, các loại giấy, điểm, sao, đồng hồ và hộp thoại. Các hình sao và đồng hồ là mẫu giao diện. Game không chấm sao độ phù hợp nghề hay giới hạn thời gian trả lời.
- **Tài nguyên** lọc theo nhóm, mở hình để xem kích thước, thông số co giãn và tải WebP.
- **Tự động** bám theo chiều rộng cửa sổ. Ba nút thiết bị cố định chiều rộng khung ở 1280, 820 hoặc 390 px. Nếu chọn khung rộng hơn máy, vuốt ngang để xem. Ở chế độ tự động, nội dung dài cuộn dọc.
- Có một bản lưu ván dài trong `localStorage` trên trình duyệt hiện tại. Chỉ lưu hai ưu tiên và các quyết định đã chốt. Khi mở lại, game tính lại từ đầu. Nếu chặn lưu hoặc đổi trình duyệt, đổi nơi mở tệp HTML, bản lưu có thể không còn truy cập được. Bản thử rút gọn dùng bộ nhớ phiên riêng. Mục tổng kết trong bộ chọn màn hình dùng ván mẫu E cho tới khi đã chơi hết lượt 8. Cài đặt chữ lớn và giảm chuyển động dùng cho phiên này.

Có thể thêm tham số vào địa chỉ của `index.html`.

| Mục đích | Tham số |
|---|---|
| Ẩn thanh công cụ | `?solo=1` |
| Mở bảng chọn nghề | `?screen=paths` |
| Mở đầu một nhánh | `?career=office`, `company`, `business`, `trade`, `freelance` |
| Tình huống lượt 1 sau lịch học và xử lý hồ sơ | `?screen=story&solo=1` |
| Xem mô hình tích lũy, hoàn vốn | `?screen=finance` |
| Thử chức vụ và các đề nghị ngoài luồng | `?screen=power` |
| Xem hai lịch điều chuyển | `?screen=rotation` |
| Thử thành phần hoặc tải ảnh | `?tab=catalog`, `?tab=library` |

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
| **Tổng** | **93** | Bản chạy dùng WebP. Gói đồ họa tải riêng có PNG và tọa độ cắt |

Bản PNG đi kèm bản phân phối có `artwork/atlas.json`. Gốc tọa độ ở góc trên trái của từng bảng trong `artwork/sheets`. Dùng `x`, `y`, `width`, `height` để lấy khung hoặc dùng luôn ảnh đã cắt trong `artwork/png`. Bảng mô tả WebP của repo là [manifest.json](manifest.json). `assets.js` chứa bản sao cho phép chạy cục bộ không cần máy chủ.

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
- [office.js](office.js) lưu quan hệ, lời mời, trần sức khỏe, điểm hồ sơ, đề cử và đơn kiến nghị. [office-ui.js](office-ui.js) hiển thị bữa gặp và chi tiết điểm. Bản lưu trước 0.5 giữ cách tính cũ đến hết phần đã chốt. Lời mời mới bắt đầu từ lượt chưa chơi.
- [content.js](content.js) chứa nội dung từng cảnh. [game.js](game.js) xử lý lịch, thời gian, thu chi, quan hệ, xét chức, dự phòng và chuỗi bổ nhiệm. [preview.js](preview.js) ghép màn hình và xử lý thao tác.
- [power.js](power.js) giữ luật đề nghị, chứng cứ, thu hồi và xét chức rút gọn. [power-ui.js](power-ui.js) và [power.css](power.css) hiển thị các liên hệ, nhật ký và sổ tiền. Ván thử độc lập và ván nối từ chương 1 có trạng thái riêng.

- [saga.js](saga.js) chốt lịch, khóa hướng, xét chức, điều chuyển, thu hồi và kết đời. [episodes.js](episodes.js) chứa các cảnh 9–58. [missions.js](missions.js) chứa bốn việc dài hạn. [saga-ui.js](saga-ui.js) và [saga.css](saga.css) hiển thị ván dài, sổ tiền, nhật ký và bản lưu.

## Kiểm tra và đóng gói

Chỉ cần Node.js 18 trở lên để kiểm tra và xuất bản HTML độc lập. Chạy từ gốc repo. Khi thay kịch bản, chạy `node ui-kit/script.cjs` để cập nhật [bản đọc](../docs/government/kich-ban.md) trước khi kiểm tra.

```sh
node ui-kit/verify.cjs
node ui-kit/export.cjs ./5-ways-2-live-ui.html
node ui-kit/export.cjs ./5-ways-2-live-game.html --solo
```

Bộ kiểm tra đối chiếu tài nguyên, lộ trình nghề, các mốc tiền và tuổi, 5 ván mẫu, 31.104 chuỗi quyết định ở hai lịch cố định, 279 nhánh trong các chặng thử, 512 sự nghiệp trọn vẹn, 12 kết chính, bốn việc dài hạn, lịch lãnh đạo, thứ tự xét và thời gian hoàn vốn. Xem [luật thăng tiến](../docs/government/cong-danh.md) và [ván đối chứng](../docs/government/kiem-thu.md).

Phông chữ [Bungee](assets/fonts/bungee-LICENSE.txt) và [Be Vietnam Pro](assets/fonts/be-vietnam-pro-LICENSE.txt) lấy từ Fontsource, kèm giấy phép SIL Open Font License 1.1 trong thư mục `assets/fonts` và bản HTML độc lập.
