'use strict';
// Chapter ages are at entry. Later contacts are recorded at their first meeting.
const cast = {
  khang:['Minh Khang',22,'Chuyên viên',0,'Vừa tốt nghiệp, nhận việc cùng ngày với bạn. Khang là cháu ruột anh Thạch. Cậu nhớ tên cả phòng nhưng chưa biết tra sổ.'],
  van:['Chị Vân',36,'Chuyên viên',13,'Chị đã giữ sổ gốc suốt 9 năm khi bạn đến. Hỏi một địa chỉ cũ thì cả phòng tìm chị.'],
  loc:['Anh Lộc',49,'Trưởng phòng Xác minh',26,'Anh đã làm trưởng phòng 5 năm khi bạn đến. Anh chủ trì Ban điều phối Bến Sậy và coi trọng tiến độ.'],
  mai:['Chị Mai',43,'Trưởng phòng Kiểm tra',20,'Chị đã làm trưởng phòng 3 năm khi bạn đến. Nghe ai kể chuyện, chị thường muốn xem cả biên bản.'],
  thach:['Anh Thạch',52,'Ủy viên hội đồng cấp trên',29,'Cậu ruột của Khang, đã ở trong hội đồng 4 năm khi bạn đến. Anh nhờ phòng dìu dắt cháu.'],
  sau:['Chị Sáu',55,'Tiểu thương',27,'Chị đại diện các hộ dãy C ở Bến Sậy. Mỗi lần phải quay lại quầy là thêm một buổi chị phải nghỉ bán.'],
  oanh:['Chị Oanh',39,'Tiểu thương bán trái cây',15,'Sạp mới thuê chưa kịp mở đã phải di dời. Chị muốn được gọi trước để kịp đón xe hàng.'],
  hanh:['Chị Hạnh',39,'Tổ trưởng Đối chiếu',16,'Chị nắm số người thực sự đi từng hộ. Khi hai tổ sáp nhập, chị phải đề cử người giữ sổ.'],
  hai:['Anh Hải',53,'Giám đốc Sở',30,'Anh vừa nhận chức khi bạn đến. Ngày anh bàn giao có thể mở ra một chuỗi bổ nhiệm.'],
  thu:['Chị Thu',46,'Lãnh đạo đơn vị khác',23,'Chị từng phụ trách đối soát ở huyện. Chị muốn xem phiếu hẹn gốc trước khi ký.'],
  tam:['Anh Tâm',50,'Phó giám đốc Sở',27,'Anh đã giữ chức 2,5 năm khi bạn vào Sở. Anh muốn chốt sổ trước kỳ điều chuyển.'],
  nam:['Nam',25,'Chuyên viên nhập liệu',2,'Nam xin một suất phụ trách tổ mới. Cậu muốn có tên trong tờ trình dù chưa đi thực địa.'],
  phuong:['Chị Phương',31,'Chuyên viên thực địa',8,'Chị đi từng nhà kiểm tra địa chỉ. Sổ tay của chị có cả những hộ chưa được gọi tên.'],
  dung:['Anh Dũng',40,'Tổ trưởng Hậu kiểm',15,'Anh giữ danh sách phân công đoàn kiểm tra và đang chờ một ghế trưởng phòng.'],
  tuan:['Anh Tuấn',43,'Chủ nhà thầu xây dựng',17,'Công ty của anh chịu phạt theo tiến độ. Còn một khu tái định cư chưa sửa xong.'],
  vy:['Chị Vy',37,'Kế toán dự án',14,'Chị chịu trách nhiệm đối chiếu hồ sơ nghiệm thu với số tiền đã thanh toán.'],
  duc:['Anh Đức',45,'Trưởng phòng Kế hoạch',22,'Anh trông chờ lá phiếu giới thiệu của bạn tại cuộc họp nhân sự tới.'],
  ngoc:['Chị Ngọc',45,'Trưởng đoàn thanh tra',21,'Chị kiểm tra cả người ký quyết định lẫn người đã phải nhường lượt.'],
  linh:['Chị Linh',33,'Trưởng nhóm kinh doanh',9,'Chị hướng dẫn thử việc và quyết định có đề xuất ký hợp đồng với bạn hay không.'],
  huy:['Anh Huy',28,'Nhân viên kinh doanh',4,'Anh giữ danh sách khách hàng cũ và biết tài khoản nào sắp hết hợp đồng.'],
  hong:['Chị Hồng',48,'Chủ quầy',21,'Chị muốn sang lại ca sáng. Chị biết lượng khách từng ngày và giữ chìa khóa quầy.'],
  hoa:['Chị Hoa',38,'Nhà cung cấp',12,'Chị giao rau và thịt từ 5 giờ sáng. Đặt nhiều được giảm giá, hàng dư phải tự xử lý.'],
  binh:['Anh Bình',50,'Chủ tiệm sửa xe',28,'Anh kiểm tra từng xe trước khi giao. Anh chỉ cho bạn đứng máy khi bạn tự tìm được nguyên nhân lỗi.'],
  trang:['Chị Trang',26,'Thợ chính',6,'Chị phân ca và kèm thợ mới. Càng đông khách, chị càng ít thời gian giải thích.'],
  minh:['Anh Minh',32,'Chủ xưởng cà phê',7,'Anh duyệt mẫu và trả tiền. Lần này anh cần giao hàng trước hội chợ.'],
  son:['Anh Sơn',42,'Chủ nhà in',18,'Anh nhận tệp để in thử. Sau 5 giờ chiều phải đặt lại ca máy.']
};
const careers = [
  {id:'office',name:'Làm nhà nước',place:'Sở Dân vụ · Nam Vân',role:'Chuyên viên Phòng Xác minh',
    plus:'Lương đều, công việc ổn định',minus:'Người làm có thể mất công',color:'jade',people:['van','khang','loc','mai','thach','sau']},
  {id:'company',name:'Làm công ty',place:'Công ty phần mềm Sao Khuê',role:'Nhân viên kinh doanh thử việc',
    plus:'Có đội ngũ và thưởng doanh số',minus:'Áp lực đạt chỉ tiêu',color:'gold',people:['linh','huy'],
    title:'Ba hợp đồng đầu tiên',intro:'9 giờ sáng. Bạn có hai tháng thử việc để ký ba hợp đồng phần mềm. Chị Linh giao một danh sách khách cũ. Anh Huy giữ lịch chăm sóc của từng người.',
    job:'Xác định ai sắp hết hợp đồng, gọi thử và ghi lại nhu cầu của họ.',quote:'Cuối tuần chị cần một lịch hẹn. Em chọn khách đầu tiên đi.',
    question:'Bạn bắt đầu buổi sáng thế nào?',options:[
      ['Gọi ngay cho khách cũ','Có thể đặt hẹn trước trưa','Bạn đặt được một lịch hẹn. Một khách khác phàn nàn vì hôm qua anh Huy đã gọi. Hai người phải rà lại cả danh sách.'],
      ['Nhờ anh Huy chỉ cách lọc','Dành buổi sáng học dữ liệu','Anh Huy chỉ ra bốn khách sắp gia hạn. Cuối ngày bạn chưa có cuộc hẹn, nhưng biết rõ ai có quyền ký.']]},
  {id:'business',name:'Làm chủ',place:'Quầy số 8 · Chợ Bến Sậy',role:'Chủ quầy ăn sáng',
    plus:'Tự quyết giá và cách bán',minus:'Tự gánh chi phí, hàng tồn',color:'red',people:['hong','hoa'],
    title:'Chìa khóa quầy số 8',intro:'Bạn từng phụ bếp và có 30 triệu trong tay. Chị Hồng đề nghị cho thuê quầy với tiền cọc 12 triệu. Chị Hoa cần chốt lượng hàng ngay tối nay.',
    job:'Tính vốn còn lại sau tiền cọc và ước lượng số suất cho buổi mở hàng.',quote:'Quầy này ngày mưa bán được một nửa thôi. Em tính nấu bao nhiêu?',
    question:'Bạn chốt đơn nguyên liệu thế nào?',options:[
      ['Thử 30 suất','Nhập ít, giá mỗi suất cao hơn','8 giờ 15 đã hết hàng. Bạn giữ được vốn cho ngày mai, nhưng nhóm công nhân vừa tan ca phải sang quầy khác.'],
      ['Đặt 60 suất','Giá nhập tốt, phải bán kịp','Trời đổ mưa khi còn 18 suất. Chị Hoa vẫn thu đủ tiền hàng, bạn phải tính lại giá vốn mỗi suất đã bán.']]},
  {id:'trade',name:'Học nghề',place:'Tiệm xe Bình An',role:'Thợ học việc sửa xe máy',
    plus:'Tay nghề đi cùng bạn',minus:'Thu nhập ban đầu thấp',color:'purple',people:['binh','trang'],
    title:'Chiếc xe chết máy',intro:'Ngày đầu ở tiệm, bạn được phụ cấp theo ca. Anh Bình nhận một xe vừa đi mưa về. Chị Trang cần thêm người phụ ở bàn thay dầu.',
    job:'Ghi tình trạng xe, chuẩn bị dụng cụ và học cách kiểm tra dưới sự giám sát của thợ chính.',quote:'Khách cần lấy xe chiều nay. Trước khi thay đồ, phải biết nó hỏng ở đâu.',
    question:'Bạn xin theo ca nào?',options:[
      ['Theo anh Bình tìm lỗi','Học chẩn đoán từng bước','Bạn nhìn ra một đầu nối lỏng. Hôm nay không có tiền công thêm, nhưng anh Bình hẹn bạn tự kiểm tra chiếc tiếp theo dưới sự giám sát của anh.'],
      ['Phụ chị Trang thay dầu','Có tiền công theo số xe','Bạn làm quen với quy trình nhận xe và nhận thêm tiền công. Lúc quay lại, chiếc xe chết máy đã được giao trả.']]},
  {id:'freelance',name:'Freelance',place:'Quán cà phê · Bờ sông Nam Vân',role:'Thiết kế bao bì tự do',
    plus:'Tự chọn khách và giờ làm',minus:'Phải tự đòi tiền công',color:'jade',people:['minh','son'],
    title:'Bản in trước hội chợ',intro:'Bạn nhận thiết kế một túi cà phê giá 3 triệu. Anh Minh mang đến ba hương vị. Anh Sơn báo chỉ còn một ca in trống trước hội chợ.',
    job:'Chốt số mẫu, số lần sửa, tiền cọc và thời điểm bàn giao tệp in.',quote:'Ba vị chỉ đổi màu thôi. Em làm luôn trong giá cũ được không?',
    question:'Bạn trả lời khách thế nào?',options:[
      ['Báo giá ba phiên bản','Chốt phạm vi và tiền cọc','Anh Minh chỉ đặt một mẫu và chuyển cọc ngay. Bạn giữ được giờ nghỉ, nhưng hai mẫu còn lại có thể sang tay người khác.'],
      ['Nhận cả ba với giá cũ','Giữ được lịch in chiều nay','Khách rất hài lòng. Đến tối anh gửi tiếp ba vòng sửa. Tính theo giờ, tiền công của bạn chỉ còn một nửa.']]}
];
const chapter = [
  {
    title:'Chiếc bàn kê thêm',people:['van','khang','loc','mai'],
    intro:'7 giờ 35. Bạn 24 tuổi, đến Sở Dân vụ tỉnh Nam Vân nhận việc. Phòng có bảy bàn, tám người. Chị Vân gấp tờ lịch cũ chèn chân chiếc bàn vừa kê cho bạn.',
    job:'Đối chiếu danh sách hỗ trợ nhà ở Bến Sậy với sổ gốc, đánh dấu địa chỉ trùng rồi chuyển anh Lộc duyệt.',
    speaker:'van',quote:'Khi máy báo trùng, em tìm trang này trước. Chị đã khoanh căn 16C.',
    scene:'Anh Thạch vừa gọi nhờ dìu dắt cháu. Khang vào cùng ngày, cùng bậc lương với bạn. Cậu chưa mở được tệp đã đứng tên chủ trì lô hồ sơ đầu tiên.',
    question:'Cuối giờ, bạn sẽ theo ai học việc?',
    options:[
      ['Học việc cùng chị Vân','Tra theo các bước trong sổ cũ','Chị Vân đánh dấu dòng địa chỉ cũ. Ngày cuối kỳ, Khang gửi hai địa chỉ khác chữ nhưng cùng số điện thoại. Bạn biết phải tìm ở trang nào.','van'],
      ['Đi họp cùng anh Lộc','Ghi biên bản buổi giao ban','Bạn có tên trong biên bản đầu tiên của phòng. Khang lưu số điện thoại của bạn dưới cái tên “cứu hộ”.','loc'],
      ['Hỏi chị Mai về hồ sơ','Thử dò ngược từ phiếu bị trả','Chị Mai chỉ vào ô chữ ký. “Trống chỗ này là mai người ta lại gọi em.” Bạn ở lại muộn để kiểm tra một lượt.','mai']]},
  {
    title:'Làm nốt giúp em nhé',people:['khang','van','sau'],
    intro:'Quầy trả lại tệp số 16C. Hai cách viết địa chỉ đã biến một người thành hai hộ. Chị Sáu đóng sạp cả ngày để đến đây.',
    job:'Xác minh hộ trùng, ghi người sửa và trả lời trước chuyến xe cuối lúc 16 giờ.',
    speaker:'sau',quote:'Các em cứ nói thật để chị còn biết có mua vé chiều nay không.',
    scene:'Khang chưa tra sổ đã tắt máy. Nhóm chat vừa hiện ảnh cậu ở giải bóng của đơn vị. Chị Vân phải trực quầy.',
    question:'Ai sẽ chịu trách nhiệm sửa tệp?',
    options:[
      ['Tự sửa, giữ tên chủ trì','Kịp xe cho chị Sáu','Chị Sáu kịp xe. Khang nhắn một biểu tượng ngón tay cái. Báo cáo vẫn lấy tên người chủ trì.','sau'],
      ['Ghi lại người làm','Nhờ chị Vân ký phiếu chia việc','Chị Sáu ra bến sát giờ. Chị Vân giữ bản sao có chữ ký của bạn.','van'],
      ['Trả về cho Khang','Hẹn chị Sáu quay lại','Khang phải tự sửa dưới sự giám sát của chị Vân. Chị Sáu mất thêm một buổi bán hàng.','khang']]},
  {
    title:'Chỉ xin sớm một ngày',people:['loc','oanh','thach','sau'],
    intro:'Đợt hỗ trợ mới vừa mở. Chị bán cá cầm số 41 đã đóng sạp hai buổi. Chị Oanh, người quen của anh Thạch, mang hồ sơ đến muộn.',
    job:'Sắp thứ tự gọi theo giấy hẹn và kiểm tra xem còn chỗ cho một hồ sơ phát sinh không.',
    speaker:'loc',quote:'Chỗ người quen của anh Thạch. Cũng đủ điều kiện cả. Chỉ đổi một ngày thôi.',
    scene:'Chị Oanh đặt tập hồ sơ trước mặt bạn. “Cho chị về kịp chuyến xe hàng.” Nếu chị được gọi ngay, người số 41 phải về tay trắng.',
    question:'Bạn sắp lại hàng chờ thế nào?',
    options:[
      ['Giữ đúng lượt','Tự giải thích với anh Lộc','Người số 41 nhận kết quả. Anh Lộc nhắc chuyện “thiếu linh hoạt” ở buổi giao ban.','loc'],
      ['Gọi chị Oanh trước, trả lại tiền','Chuyển số 41 sang ngày mai','Bạn trả lại phong bì. Chị Oanh kịp chuyến xe. Người số 41 gấp giấy hẹn bỏ vào túi. Ngày trên giấy đã khác ngày trong sổ.','loc'],
      ['Xin mở thêm ca','Giải quyết cả hai tối nay','Cả hai hộ đều được gọi. Chị Vân ở lại với bạn, bữa cơm ở nhà đã nguội.','van'],
      ['Gọi chị Oanh trước, nhận 3 triệu','Số 41 mất lượt, sổ còn ngày hẹn','Chị Oanh kịp chuyến xe. Người số 41 xin bản sao phiếu hẹn trước khi về. Chị Vân nhìn thấy bạn cất tiền.','oanh']]},
  {
    title:'Quyết định đã ký',people:['loc','khang','van','mai'],
    intro:'Cuối năm thứ hai, phòng họp xét người phụ trách Tổ Nhập liệu. Hồ sơ đề cử còn trống. Tấm biển tên Khang đã in xong.',
    job:'Đối chiếu kết quả của bạn với danh sách đề cử và chọn nhóm làm việc cho kỳ sau.',
    speaker:'van',quote:'Hôm nay họp chọn cách triển khai, em ạ. Quyết định có chữ ký từ thứ Sáu rồi.',
    scene:'Khang mới 24 tuổi, năng lực 32, thành tích 18. Anh Lộc đọc quyết định giao tổ cho Khang. Cậu sẽ nhận 132 triệu/năm, bạn vẫn nhận 108 triệu.',
    question:'Bạn nhận phần việc nào sau cuộc họp?',
    options:[
      ['Chốt báo cáo theo mẫu cũ','Đứng ra trình bày cùng anh Lộc','Anh Lộc giao bạn trình bày. Mẫu báo cáo vẫn chỉ có một dòng cho người chủ trì.','loc'],
      ['Thử ghép hai sổ để tìm lỗi','Cùng chị Mai rà lại số liệu','Chị Mai giao chìa khóa phòng lưu. Ghép hai sổ, bạn thấy một hộ có hai ngày hẹn. Tên bạn biến mất khỏi lịch tiếp khách của anh Lộc.','mai'],
      ['Ở lại quầy, giữ sổ trực cũ','Ghi rõ phần việc để tổ phân ca','Đồng nghiệp biết ai làm việc nào. Khang khó nhờ bạn làm hộ bằng tin nhắn hơn.','khang']]},
  {
    title:'Báo cáo một người',people:['khang','van','loc'],
    intro:'Khang vừa lên làm tổ trưởng. Buổi tổng kết bắt đầu với bản trình bày về cách lọc địa chỉ trùng của cả nhóm.',
    job:'Kiểm tra báo cáo và xác nhận đóng góp của từng người trước khi nộp lên Sở.',
    speaker:'khang',quote:'Tôi đã chủ động xây dựng phương án lọc địa chỉ trùng.',
    scene:'Lịch sử sửa trên máy vẫn còn tên bạn và chị Vân. Người dẫn chương trình hỏi cả phòng có ai muốn bổ sung.',
    question:'Bạn muốn ghi nhận công việc thế nào?',
    options:[
      ['Đọc tên từng người','Đính kèm lịch sử sửa','Khang đính chính ngay trên sân khấu. Bạn giữ bản lịch sử sửa để đối chiếu về sau.','khang'],
      ['Để Khang nhận công','Nhận viết báo cáo kế tiếp','Khang được khen. Cậu gửi bạn ngay bìa báo cáo mới, ô tác giả đã điền sẵn tên cậu.','khang'],
      ['Cảm ơn cả tổ','Không nêu tên từng người','Mọi người vỗ tay. Không ai giữ bản sao ghi rõ phần việc của bạn.','van']]},
  {
    title:'Chữ ký của chị Vân',people:['van','mai','loc'],
    intro:'Đợt đối soát mới đã bắt đầu. Chị Vân ký nhầm trang sổ, khiến hai hộ cùng tên bị gộp lại.',
    job:'Tìm lại hộ bị thiếu và quyết định cách sửa trước khi khóa danh sách.',
    speaker:'van',quote:'Chị nhờ em xem có kịp sửa không. Chị đã ký mất rồi.',
    scene:'Chị Mai đang cần một ví dụ về lỗi của nhóm cũ. Người ký nhầm chính là người từng chỉ bạn trang 16C.',
    question:'Bạn xử lý sai sót ra sao?',
    options:[
      ['Báo lỗi ngay','Gửi đúng đầu mối','Hộ bị thiếu được bổ sung. Chị Vân phải giải trình trước tổ.','mai'],
      ['Cùng chị Vân đính chính','Làm lại cuối tuần','Bạn mất cuối tuần. Hai chữ ký trên bản đính chính giúp hộ dân kịp đợt xét.','van'],
      ['Gác sang kỳ sau','Giữ báo cáo sạch lỗi','Bạn được khen. Một gia đình vẫn chưa nhận được kết quả.','loc'],
      ['Đưa ra buổi họp','Để chị Mai chất vấn nhóm cũ','Chị Mai yêu cầu sửa ngay rồi đưa chữ ký của chị Vân lên màn chiếu.','mai']]},
  {
    title:'Tấm biển úp trên bàn',people:['loc','mai','khang','van'],
    intro:'Chị Mai sẽ nhận quyền chủ trì ban từ anh Lộc vào đầu lượt sau. Hai tổ sắp nhập lại và chỉ còn một suất phụ trách.',
    job:'Kiểm kê hồ sơ, chọn buổi chốt báo cáo và chuẩn bị bằng chứng công việc.',
    speaker:'loc',quote:'Bàn làm việc vẫn ở tầng này. Anh có chuyển đi đâu xa đâu.',
    scene:'Hai buổi họp trùng giờ. Một người quen còn gợi ý chi 36 triệu để được ưu ái. Không ai bảo đảm bạn sẽ được chọn.',
    question:'Bạn dành buổi cuối cùng cho việc gì?',
    options:[
      ['Chốt cùng anh Lộc','Hoàn tất báo cáo cũ','Tên bạn được nhắc trong biên bản cuối nhiệm kỳ.','loc'],
      ['Trình bày cho chị Mai','Gặp người sắp nhận bàn giao','Chị Mai nhớ tên bạn. Anh Lộc nhìn chiếc ghế bỏ trống trong phòng họp.','mai'],
      ['Chi 36 triệu','Có thể mất cả tiền lẫn suất','Khoản chi đã rời tài khoản. Lời hứa chỉ nằm trong một tin nhắn. Bạn có thể phải giải trình về sau.','money'],
      ['Kiểm kê với chị Vân','Bàn giao qua sổ chung','Chị Vân giữ bản đối chiếu cuối cùng có tên bạn.','van']]},
  {
    title:'Ai giữ chìa khóa?',people:['mai','loc','khang','van'],
    intro:'Chị Mai đã nhận sổ bàn giao. Cuối năm thứ năm, giám đốc đến hạn điều chuyển. Nếu Sở bổ nhiệm người trong đơn vị, các ghế dưới sẽ lần lượt mở ra.',
    job:'Hoàn tất hồ sơ dự xét. Cần 20 sức và không bị đình xét. Chuyên môn chiếm tối đa 30 điểm, các yếu tố khác 70 điểm.',
    speaker:'mai',quote:'Hôm nay có một chùm chìa khóa, hai người có tên. Mời anh chị bổ sung cho hồ sơ của mình.',
    scene:'Tờ trình đề nghị chị Thu lên giám đốc, anh Lộc lên phó giám đốc, chị Hạnh lên trưởng phòng. Ghế tổ trưởng sắp trống. Bạn và Khang cùng làm 5 năm. Cậu đã có 3 năm quản lý.',
    question:'Bạn sẽ phát biểu thế nào?',
    options:[
      ['Xét hồ sơ cá nhân','Để hội đồng so hai hồ sơ','Hội đồng dùng hồ sơ đã nộp.','folder'],
      ['Đối chiếu công việc','Trình các giấy tờ đã giữ','Thư ký mở lại các bản phân công và lịch sử sửa.','book'],
      ['Rút tên','Tiếp tục làm chuyên môn','Chị Vân kéo ghế mời bạn ngồi cạnh.','van']]}
];
const endings={
  won:['Nhận chìa khóa','Khang đẩy chùm chìa khóa sang cho bạn rồi xin vắng buổi phân ca ngày mai. Nếu tổ sai, người phải ký bây giờ là bạn.'],
  lost:['Phối hợp thực hiện','Sau một cuộc điện thoại, người ký gạch dưới tên Khang. Bạn được nhờ soạn kế hoạch cho người vừa nhận tổ.'],
  tie:['Ngang điểm','Hội đồng chọn người từng quản lý. Bạn nhớ buổi họp mà chẳng ai được hỏi có muốn giao tổ cho Khang hay không.'],
  blocked:['Ghế chờ ngoài hành lang','Hồ sơ của bạn bị tạm dừng vì giấy hẹn số 41 và hộ bị bỏ sót. Khang nhận chìa khóa.'],
  short:['Chưa đủ tiêu chuẩn','Chị Vân đỡ bạn ngồi xuống. Những bữa thay mặt cả phòng đi tiếp khách được ghi ở mục tự nguyện. Sức dưới 20, bạn lỡ kỳ xét.'],
  withdraw:['Để chìa khóa lại','Bạn xin giữ những hồ sơ khó. Khang nhận tổ. Lần này chị Vân hỏi trước khi giao thêm việc cho bạn.']
};
