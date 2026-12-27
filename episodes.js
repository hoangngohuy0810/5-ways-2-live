'use strict';
// Each scene is evaluated against the actual decisions of this run.
function CareerScenes(s,{pick:p,card:c,fork,offer,hearing,paths,investment}){
  const t=s.turn,a=s.answers,r=s.rank,first=s.first,old=i=>first[i-1];
  // The district truck needs one manifest. A shared register makes that possible in time.
  const shared=a[27]==='own';
  const lostBox=a[34]==='office'||(a[34]==='truck'&&!shared);
  const by=(craft,lead,bloc,local)=>({craft,lead,bloc,local})[s.path];
  const bid=(person,request,ending,n=0)=>offer(s,'take',person,request,ending,
    r?investment(r-1):3,n?{risk:n}:undefined);
  const vet=(label)=>p('declare',label||(s.received>s.returned?'Tự khai và nộp lại tiền':'Khai trách nhiệm của mình'),
    'Bản khai có tên bạn. Nhận xét cuối kỳ phải ghi cả phần trách nhiệm này.',
    {risk:-4,ally:-2,g:-6},{declare:true,note:(s.received>s.returned?'Nộp lại '+(s.received-s.returned)+' triệu. ':'')+'Giảm rủi ro, không xóa biên bản.'});
  const file=(old(2)==='B'||s.case16==='match'&&old(2)==='A')&&old(5)==='A';
  const helped=a[21]==='teach'||a[21]==='sign'&&s.pupil>=2;
  const cross={cross:true,note:'Ghi nhận chủ trì liên phòng.'};
  const review=(title,image,who,line,story,options)=>hearing(s,[title,image,who,line,story],options);
  const turnBack={
    13:{intro:['Người cũ vẫn ở tầng trên','handover','loc','Bốn chỗ đang cần người. Em muốn anh ghi tên vào đâu?',
      (old(4)==='A'&&old(7)==='B'?'Anh Lộc nhớ lần bạn bỏ họp. Anh gạch dòng giới thiệu, để bạn tự ký. ':'Anh Lộc đặt bốn phiếu phân nhiệm lên bàn. ')+
      'Việc kiêm nhiệm sẽ theo bạn qua những lần đổi chức. Được xin đổi ở lượt 20, 28 và 36.'],
      lines:['Bạn nhận chìa khoá kho và việc trả lời từng đơn sai địa chỉ.','Bạn đứng tên lịch liên phòng. Từ giờ, một ca thiếu người cũng thành việc của bạn.','Bạn nhận danh sách khách của phòng trên. Tối ấy đã có hai cuộc gọi nhờ.','Bạn chọn bàn tiếp dân gần chợ. Chị gái cất chìa khóa sạp dự phòng vào túi bạn.']},
    20:{intro:['Một túi đồ đã xếp','hospital','sister','Mẹ cứ hỏi chuyến công tác này con đi mấy năm.',
      'Tỉnh lập đoàn xử lý hồ sơ tồn. Lịch đoàn mới cho phép bạn trả nhiệm vụ cũ. Ai rút phải hoàn kinh phí và đợi ban mới xét lại. Tờ đơn chỉ có ô ký tên của bạn. Danh sách người phải giải trình nằm ở mặt sau.'],
      lines:['Bạn về tổ đối chiếu. Người đi thay mang theo cả suất phát biểu.','Bạn dẫn đoàn. Chị gái treo biển nghỉ bán những hôm mẹ đi khám.','Bạn ngồi xe của đoàn khách. Một người nhờ bạn nhớ con trai họ.','Bạn nhận tuyến phường gần nhà. Báo cáo cuối chuyến không còn tên bạn.']},
    28:{intro:['Cuộc gọi từ bệnh viện','hospital','sister','Mẹ lại bảo đừng phiền con. Chị thì hết ngày nghỉ rồi.',
      (helped?'Người bạn đã dạy ở lượt 21 nhận ca thay. ':'Không ai biết cách mở sổ thay bạn. ')+
      'Lúc chờ kết quả, bạn nhận phụ lục phân nhiệm mới. Lần sau cùng được đổi là lượt 36.'],
      lines:['Bạn đem tập đối chiếu đến bệnh viện. Mẹ lót một tờ báo cho bạn ngồi.','Bạn gọi cả phòng chia ca. Người ký quyết định vẫn phải đến Sở trước bình minh.','Người quen lo cho bạn một ca thay. Họ gửi kèm một phiếu nhờ xác nhận.','Bạn trực tiếp nhận lịch đưa mẹ đi viện. Đoàn kiểm tra tìm đầu mối khác.']},
    36:{intro:['Chuyến xe không có vé về','city','sister','Hết chiều nay họ thu lại cả bốn tờ. Em đã đọc dòng cuối chưa?',
      'Đề án Bến Sậy được giao dài hạn. Bạn phải chọn nơi giữ hồ sơ gốc, người chịu trách nhiệm và lịch trực cho đến khi nghỉ. Đây là lần đổi hướng cuối cùng.'],
      lines:['Bạn đứng tên bảo quản kho. Từ nay, mọi lần sửa một dòng trong sổ đều phải qua tay bạn.','Bạn nhận quyền phân công đoàn liên ngành. Bản cam kết tiến độ có hiệu lực đến ngày bàn giao.','Bạn ký bảo lãnh danh sách kế nhiệm của nhóm. Từ giờ một người bị hỏi, cả nhóm phải trả lời.','Bạn nhận trụ sở thường trực tại chợ. Người nhà biết chính xác tối nào bạn sẽ về.']}
  };
  if(turnBack[t]&&!s.locked)return fork(s,turnBack[t]);
  if(t===28||t===36)return c(t===28?'Không ai đổi ca':'Tên đã in sẵn',t===28?'hospital':'handover','sister',
    'Chị biết em đã ký. Giờ thì ai đón mẹ?',
    'Quyết định ở lượt '+s.locked+' giữ bạn ở hướng '+paths[s.path][0]+'. '+(helped?'Người bạn từng đào tạo đã gọi hỏi thăm.':'Cả phòng chờ bạn tới để mở tủ.'),
    [p('home','Tự về rồi làm bù','Mẹ ngủ suốt đường về. Bạn mở máy lúc hai giờ sáng.',{family:3,s:helped?-3:-9,g:-2}),
     p('work','Ở lại bàn giao','Chị gái lỡ buổi nhập hàng. Mẹ dặn đừng mua quà.',{g:5,family:-3,chair:1})]);
  switch(t){
  case 9:return c('Cuộc gọi sau buổi họp','keys','mai','Có những việc không khép lại cùng biên bản.',
    (s.oldCase?'Trước khi nhận việc, bạn giải trình cả ngày hẹn số 41 và hộ bị bỏ sót. ':'')+
    (old(7)==='C'?'Người nhận 36 triệu gọi lại, nhờ xếp một người vào tổ. Được ghế hay không, họ vẫn đòi bạn đáp lễ.':
    old(3)==='D'?'Chị Oanh gọi hỏi có phải nói lại chuyện 3 triệu trước đoàn xác minh.':
    r?'Bạn nhận chìa khóa. Chị Mai cần biết ai chịu trách nhiệm về những hồ sơ Khang để lại.':'Khang vừa nhận tổ, đã nhắn bạn nhận giúp toàn bộ hồ sơ tồn.'),
    [p('record','Đưa yêu cầu vào biên bản','Chị Mai nhận bản tường trình. Người vừa gọi biết bạn đã nêu tên họ.',{proof:1,ally:-1,s:-4,risk:-1}),
     p('owe','Nhận lời xử lý riêng','Người bên kia hứa nhớ ơn. Một dòng trong sổ giao việc không có người ký.',{ally:2,g:3,risk:2}),
     (s.oldCase||s.received||s.spent)&&vet()]);
  case 10:return c('Tên ở trang cuối','report','van','Em có còn bản phân công hôm ấy không?',
    (old(8)==='B'&&file?'Hai giấy tờ đã được đọc ở hội đồng. Chị Vân mang sẵn bản sao.':old(8)==='B'?'Lần đối chiếu trước còn thiếu giấy. Chị Vân ngại đứng tên lần nữa.':'Hồi xét tổ, tập chứng cứ đã nằm yên trong bìa.')+' Nhóm nhập liệu muốn đính chính danh sách nhận thưởng.',
    [p('share','Xin ghi tên cả nhóm','Chị Vân ký cạnh tên bạn. Mức thưởng của người đứng đầu bị chia lại.',{proof:1,g:-3,trust:2,s:file?-1:-5}),
     p('alone','Giữ bản báo cáo một người','Bạn được khen ở giao ban. Chị Vân cất bản nháp vào túi.',{g:6,proof:-1,trust:-1}),
     old(8)==='B'&&file&&p('witness','Nhờ chị Vân đọc hai bản','Biên bản mới có cả chữ ký nhân chứng. Khang im lặng rời phòng.',{proof:2,chair:1,ally:-1})]);
  case 11:return c('Ca trực khó xếp','queue','khang','Em có hẹn trên tỉnh. Hôm nay anh chị xoay giúp nhé.',
    (r?'Bạn là người ký lịch.':'Lịch Khang ký lại có tên bạn ở cả hai ca.')+(s.sheet.k<0?' Khang đã chặn tin nhắn riêng của bạn.':' Tin nhắn chuyển đến trước giờ mở cửa năm phút.'),
    [p('post','Đề nghị ban chia lại ca công khai','Cả phòng nhận ra chị Phương đã trực thay sáu lần. Khang không mời bạn đi họp cùng.',{proof:1,trust:1,ally:-1}),
     p('cover','Tự thu xếp để trực cả hai ca','Không ai phải về tay không. Bạn đứng ăn trưa ở cầu thang.',{s:-8,trust:2,ally:1}),
     s.sheet.k>=0&&p('swap','Tự đổi với Khang lấy một ca cho mẹ','Khang nhận ca tuần sau nhưng yêu cầu bạn bỏ tên cậu khỏi sổ vắng.',{family:2,risk:1,ally:1})]);
  case 12:return c('Học xa nhà','hospital','sister','Hộp thuốc xanh uống sau cơm. Em nhớ chưa?',
    'Khóa bồi dưỡng duy nhất trong năm trùng lịch tái khám. '+(s.sheet.d?'Những lần bạn đã thay ca giúp chị giữ được mối hàng.':'Cả năm đầu chị phải tự xoay. Chị không thể nghỉ bán thêm.'),
    [p('learn','Đi học, thuê người đưa mẹ','Bạn trở về với chứng chỉ. Mẹ đã học thuộc tên người lái xe.',{t:-8,n:9,family:-2}),
     p('care','Tự đưa mẹ đi','Suất học được chuyển cho Khang. Lần đầu bạn biết mẹ phải đổi ba tuyến xe.',{family:3,s:4,g:-3}),
     s.sheet.d>0&&p('split','Chia đôi tuần với chị','Chị đón mẹ hai hôm. Bạn bỏ buổi cuối khóa để về trông sạp.',{family:1,n:5,s:-6})]);
  case 14:return c('Sổ chi của buổi gặp','hearing','ngoc','Tôi chỉ cần biết dòng này là tiền của ai.',
    (old(7)==='C'?'Dòng 36 triệu ở lượt 7 nằm giữa hai khoản cơm trưa. '+(a[9]==='record'?'Có sẵn bản tường trình của bạn.':'Người nhận tiền phủ nhận cuộc gọi.'):'Người duyệt chi ghi bạn là nhân chứng dù bạn chưa từng cầm sổ.')+
    (old(3)==='D'?' Phiếu hẹn của chị Oanh cũng được đính kèm.':''),
    [p('copy','Đối chiếu với sổ trực','Bạn ở lại tới tối. Chị Ngọc gạch tên người vắng khỏi biên bản.',{risk:a[9]==='record'?-3:-1,s:-6,proof:1}),
     p('protect','Xác nhận theo nhóm','Mọi người thở phào. Người soạn giữ bản xác nhận mang tên bạn.',{ally:3,risk:2,g:3}),
     (s.risk||s.received>s.returned)?vet():null]);
  case 15:return c('Hạn mới của anh Duy','handover','duy','Tôi sẽ nhận ban năm tới. Mười ngày có kịp không?',
    by('Mục lục có mười bảy địa chỉ trùng.','Bảng tiến độ còn thiếu người trực đêm.','Nhóm đỡ đầu muốn có một báo cáo đẹp trước ngày bàn giao.','Đò qua bãi còn nghỉ ba ngày vì lũ.')+' Chị Mai đã bố trí đủ người cho hai tuần. Nếu hứa sớm hơn mà lỡ hạn, tên bạn sẽ đứng đầu bản giải trình.',
    [p('real','Giữ hạn hai tuần đã được bảo đảm','Chị Mai ký kèm giải thích. Anh Duy khoanh đỏ tên bạn.',{proof:1,trust:1,g:-3}),
     p('rush','Cam kết xong trong mười ngày','Cả tổ ở lại đến khuya. Phòng kế hoạch nhớ tên bạn.',{s:-7,g:5,ally:1,family:-1}),
     s.path==='local'&&p('boat','Ứng tiền dựng bàn, chờ đò chạy lại','Hai xóm nộp đơn ngay khi nước rút. Bạn tự trả tiền thuê bạt.',{t:-4,trust:3,n:3})]);
  case 16:return review('Phòng mới, người cũ','promotion','duy','Chị Mai đã giao sổ. Tổ lưu động cần người nhận việc.',
    r?'Tổ bạn vẫn còn. Cuộc tách tổ cho phép bạn giới thiệu một người khác.':'Khang giữ tổ cũ. Bạn còn một cơ hội dẫn tổ mới.',
    [p('mentor','Đề cử chị Phương','Chị Phương nhận lịch đào tạo. Bạn nhường buổi trình bày cho chị.',{pupil:1,g:-3,trust:2}),
     p('field','Chọn ca lưu động','Bạn hiểu thêm hai tuyến xã, đổi lại là bốn cuối tuần đi xa.',{n:6,s:-4,trust:2}),
     r===1&&bid('Nam muốn phụ trách tổ mới','Nhận lời Nam','Nam nhận tổ. Chị Phương cầm danh sách người đi thực địa rời phòng.')]);
  case 17:return c('Một dòng trong danh sách','report','phuong','Nếu em nhường tên, lần sau còn ai nhớ em đã đi từng hộ?',
    (a[16]==='take'?'Nam nhận tổ nhưng gọi nhờ chị Phương soạn báo cáo. ':'Chị Phương gửi danh sách người thực hiện. ')+
    by('Chỉ người có tên mới được vào kho.','Hội đồng cần một người điều phối hai phòng.','Người từng giúp bạn muốn lấy dòng đầu.','Một nhóm dân đang chờ người có quyền trả lời.'),
    [p('her','Ghi tên chị Phương','Chị nhận chứng nhận. Một bản sao được giữ đến ngày sáp nhập.',{pupil:1,proof:1,g:-3}),
     p('me','Tự đứng tên','Bạn được mời báo cáo. Chị Phương thôi cập nhật bản đồ hộ dân.',{g:6,chair:1,trust:-2}),
     s.path==='lead'&&p('joint','Xin đứng tên hai phòng','Bạn tự gánh cả hai báo cáo, được giao chủ trì chung.',{s:-7,g:4},cross)]);
  case 18:return c('Chữ ký thay','mistake','duy','Tôi vừa lên xe. Bản này không thể đợi đến thứ Hai.',
    (r?'Bạn có quyền ký phần của tổ.':'Bạn chỉ được soạn ý kiến trình ký.')+' Con dấu địa chỉ cũ lệch đúng một số nhà. Anh Duy đang đi công tác.',
    [p('reserve','Bảo lưu, chờ anh Duy duyệt lại','Bạn bị nhắc về tiến độ. Bản sao thứ hai nằm trong kho của chị An.',{proof:2,g:-3,chair:-1}),
     p('pass',r?'Ký phần việc chưa đối chiếu':'Chuyển bản thảo không chú thích','Lô đi đúng giờ. Tên bạn là tên duy nhất ở dòng soát xét.',{g:5,risk:2,chair:2}),
     p('separate','Tự tách hai hồ sơ trùng số nhà','Bạn tự lập phiếu hẹn riêng. Phần còn lại được chuyển đúng hạn. Hai hộ chờ thêm một tuần, còn bạn phải giải thích vì sao tách lô.',{s:-4,g:2,trust:-1,proof:1,chair:-1}),
     s.path==='craft'&&p('find','Tra lại bản đồ ngoài giờ','Tìm ra hai nhà cùng số ở hai bờ kênh. Chuyến xe về nhà đã hết.',{n:5,s:-7,proof:2})]);
  case 19:return c('Buổi cơm có ghế trống','favor','khang','Cậu em chỉ nhờ thêm một chỗ. Ngày trước phòng cũng kê bàn cho em đấy.',
    'Ghế cạnh bạn để một hồ sơ xin việc. Người ngồi đối diện muốn bạn kể rằng ứng viên đã từng đi cơ sở.',
    [p('test','Mời đến buổi thi chung','Ứng viên xin về sớm khi nghe có bài thực hành. Khang đẩy hóa đơn về phía bạn.',{t:-3,proof:1,ally:-1}),
     p('favor','Giới thiệu và trả lại tiền','Một suất thực tập biến mất khỏi thông báo ngày mai.',{ally:2,risk:1,trust:-1}),
     bid('Gia đình ứng viên gửi tiền','Nhận tiền, đứng tên giới thiệu','Người ngồi ghế trống đến nhận việc mà chưa từng mở sổ.')]);
  case 21:return c('Người kế cận biết quá nhiều','office','phuong','Cho em làm thử một bộ, sai đâu anh chị sửa ở đó.',
    by('Bạn đang giữ cách tra hai hệ địa chỉ.','Đoàn cần phó nhóm có thể ký thay lúc bạn đi xa.','Nhóm bảo trợ muốn một đầu mối duy nhất.','Chợ cần người trực khi bạn đưa mẹ đi khám.')+' Có một cam kết dài hạn bên dưới tờ phân công.',
    [p('teach','Dạy đủ cả quy trình','Người mới xử lý được một bộ. Cuộc họp tới bạn phải chia thời lượng.',{s:-6,pupil:2,g:-2}),
     p('keep','Giữ lại bước cuối','Tên bạn xuất hiện trong mọi báo cáo. Điện thoại reo cả đêm.',{g:6,pupil:-1,family:-1}),
     p('sign','Ký cam kết '+paths[s.path][0],by('Bạn bàn giao cách tra cho ba thế hệ học việc.','Bạn đứng tên chịu trách nhiệm cho cả hai phòng.','Bạn bảo lãnh danh sách của người đưa mình lên.','Bạn cam kết trực cố định tại chợ đến tuổi nghỉ.'),
       by({pupil:4,n:8},{g:8,pupil:2,s:-5},{ally:5,risk:2},{family:4,trust:4}),
       {lock:true,cross:s.path==='lead',note:'Khóa hướng ngay. Không còn các lần đổi ở lượt 28 và 36.'})]);
  case 22:return c('Đơn không tên','hearing','ngoc','Nếu lời kể sai, người bị nêu tên sẽ mất gì?',
    (a[17]==='her'?'Chị Phương gửi bản sao có ngày thực địa. ':'Đơn chỉ kèm một ảnh mờ. ')+'Người bị tố đang cạnh tranh với bạn. Sáng mai đoàn rà soát hồ sơ của cả hai.',
    [p('check','Xác minh trước khi nêu tên','Bạn trả lại một cái tên vô can. Một hộ phải chờ thêm hai ngày.',{proof:1,risk:-1,s:-7}),
     p('accuse','Đưa thẳng ra giao ban','Đối thủ bị rút khỏi buổi trình bày. Đoàn hỏi ai chịu trách nhiệm về bản sao.',{g:5,risk:a[17]==='her'?1:3,trust:-2}),
     s.risk>0&&vet('Khai phần mình trước đoàn')]);
  case 23:return c('Đổi dấu, đổi người','handover','an','Tôi xin cả phụ lục. Nhất là những dòng không được chấp nhận.',
    (a[18]==='separate'?'Hai hộ đưa chị An hai phiếu hẹn do bạn tự lập. Chị hỏi ai đã cho phép tách lô.':a[18]==='pass'?'Hồ sơ lượt 18 không có bảo lưu. Người ở bờ bên kia vừa đến nhận nhà.':'Bản đối chiếu từ lượt 18 vẫn nằm trong kho.')+' Tháng tới chị An tiếp quản ban. Trước nay phòng chỉ gửi bản tóm tắt, chưa từng mời người nộp đơn cùng rà phụ lục.',
    [p('open','Thử mở phụ lục cho dân đối chiếu','Người ở bờ bên kia chỉ ra đúng dòng ghi nhầm ngày. Phòng mất một chỉ tiêu.',{g:-4,trust:2,risk:a[18]==='pass'?1:-2,proof:1}),
     p('brief','Gửi bảng tóm tắt như mọi kỳ','Báo cáo kịp in. Chị An ghi tên bạn vào danh sách phải đối chiếu.',{g:5,risk:2,ally:1})]);
  case 24:return review('Hai phòng, một trưởng','promotion','an','Tôi cần biết người bị bỏ lại sẽ làm việc ở đâu.',
    (a[17]==='her'?'Chị Phương đến cùng bản danh sách gốc. ':'Người giữ bản danh sách đã xin vắng. ')+'Chị An nhận ban. Hai phòng sáp nhập, một trưởng phòng chuyển lên khối nghiệp vụ.',
    [p('train','Giữ phạm vi hiện tại, kèm người mới','Bạn đổi cơ hội đứng đầu lấy quyền chọn người học việc.',{n:4,pupil:2,g:-3}),
     p('bridge','Nhận thêm hồ sơ liên phòng','Ngày đầu đã có hai phòng gọi cùng lúc. Bạn đứng tên chung.',{g:4,s:-6},cross)]);

  case 25:return c('Đứa cháu thứ hai','office','khang','Giờ em mới hiểu vì sao hồi đó chị Vân cứ bắt em tự tra.',
    'Khang dẫn một người cháu đến đúng cái bàn kê thêm ngày trước. '+(r?'Bạn có quyền giao việc.':'Bạn được nhờ kèm cậu ấy.')+' Phía sau là một xấp hồ sơ chưa bóc.',
    [p('coach','Tự lên bài tập, cho cậu đi từng hộ','Cậu ấy về muộn, đôi giày dính bùn. Lần đầu cậu tự sửa được số nhà.',{pupil:2,s:-6,trust:1}),
     p('name','Ghi tên cậu vào lô đã xong','Họ hàng Khang gọi cảm ơn. Người làm thật xin rút tên khỏi tổ.',{ally:3,risk:2,pupil:-1}),
     p('refuse','Chờ phòng giao việc bằng văn bản','Bạn tránh được ca làm thay. Khang giữ lại một suất học của nhóm.',{proof:1,ally:-2,g:-2})]);
  case 26:return by(
    c('Mực trên giấy than','archive','phuong','Tờ thứ ba còn in hằn hai cái tên.', 'Bạn phát hiện hai người nhập liệu bị xóa khỏi hồ sơ khen thưởng. Chỉ bản than trong kho chứng minh được.',
      [p('trace','Phục hồi cả năm tên','Bản khen phải in lại. Hai đồng nghiệp hứa ra làm chứng.',{proof:2,s:-5,g:-2}),p('seal','Giữ bản than làm bằng chứng riêng','Bạn giữ được đòn bẩy. Hai người kia không nhận được giấy khen.',{ally:2,trust:-2})]),
    c('Ba ghế hàng đầu','report','an','Cả năm người đều chờ em đọc tên.', 'Bộ phận bạn phụ trách có ba suất khen. Phòng tài vụ gợi ý dành một suất cho người vừa cấp ngân sách.',
      [p('rule','Công bố tiêu chí trước khi bỏ phiếu','Phòng tài vụ rút người hỗ trợ. Cả tổ biết vì sao mình được chọn.',{trust:2,ally:-2,g:3}),p('fund','Nhường một ghế cho tài vụ','Kinh phí về sớm. Phương không nhận phần việc ngoài giờ nữa.',{chair:2,g:5,pupil:-1,risk:1})]),
    c('Danh sách trong xe','favor','dung','Chỉ cần ba chữ ký là bọn anh lo nốt.', 'Anh Dũng đã đánh máy sẵn tên ba người thân cận. Cả ba cùng vắng hôm kiểm kê.',
      [p('edit','Gạch hai người vắng','Anh Dũng lấy lại chìa khóa xe công. Bạn phải tự đi đối chiếu.',{ally:-3,proof:2,s:-4}),bid('Anh Dũng gửi lời cảm ơn','Giữ nguyên danh sách','Ba suất khen được phát. Chị Vy giữ tờ chấm công.')]),
    c('Năm người dưới mưa','market','oanh','Lúc kéo mái bạt có năm người. Giờ chỉ còn ba à?', 'Hai người khuân đồ ở chợ không thuộc biên chế. Ban tổ chức không cho ghi tên họ.',
      [p('letter','Xin cả chợ ký thư ghi nhận','Hai người nhận thư tại sạp. Bạn vắng buổi báo cáo.',{trust:4,g:-4,proof:1}),p('tea','Tự chi một bữa cơm','Mọi người ngồi chung một bàn. Danh sách trên giấy vẫn thiếu hai tên.',{t:-5,family:2,trust:1})]));
  case 27:return c('Phần việc không ai ký','hearing','an','Hộ 16C đã có hai biên nhận mà chưa có người xử lý.',
    'Hai phòng dùng hai sổ riêng. Cả hai đều ghi “đã chuyển”. '+(r>=2?'Bạn đủ quyền triệu tập cuộc họp.':'Bạn có thể xin làm đầu mối đối chiếu.'),
    [p('own','Mở sổ chung và chủ trì đối chiếu','Hai phòng lần đầu ghi ngày giao nhận trên cùng một trang. Sai sót từ đây cũng do bạn trả lời.',{g:5,s:-8,n:4},cross),
     p('minutes','Giữ hai sổ, lập biên bản chờ phân việc','Hộ dân đợi thêm một tuần. Bạn có chứng cứ mình đã chuyển đúng nơi.',{proof:2,trust:-2,s:3}),
     s.path==='lead'&&p('force','Giữ hai sổ, chốt hạn ngay tại cuộc họp','Hai phòng giải quyết trong ngày. Một tổ trưởng từ chối dự họp lần tới.',{ally:-2,g:7,trust:2},cross)]);
  case 29:return c('Một lần bỏ qua','mistake','phuong','Hồi chị Vân sai, mọi người đã làm gì?',
    (a[25]==='coach'?'Người cháu tự mang đến bản kê thiếu một hộ.':'Tin báo lỗi đến từ quầy, sau khi người cháu đã ra về.')+
    (old(6)==='C'?' Bạn vẫn nhớ cái giá của lần gác đơn ấy lại.':' Chữ ký của bạn nằm ngay dưới chữ ký người soạn.'),
    [p('fix','Cùng sửa và ký nhận lỗi','Hộ dân được trả kết quả. Người học việc ghi cả hai tên vào bản đính chính.',{s:-6,g:-3,trust:2,pupil:2,risk:-1}),
     p('blame','Chuyển trách nhiệm cho người soạn','Bản kiểm điểm cứu tên bạn. Người học việc giữ lại cả hai phiên bản.',{g:5,pupil:-2,risk:2}),
     s.proof>=3&&p('rebuild','Đối chiếu với sổ nhận','Bạn chứng minh lỗi ở bước chuyển dữ liệu. Đoàn giữ một phần tài liệu gốc.',{proof:-2,n:4,pupil:1,s:-3})]);
  case 30:return c('Giá của báo cáo đẹp','report','dung','Tính những đơn đã mở bìa thôi thì ta đạt một trăm phần trăm.',
    'Bốn mươi đơn chưa mở vẫn nằm dưới gầm bàn. '+by('Mục lục kho đã đánh số đủ.','Bạn đã hứa mốc hoàn thành với hai phòng.','Nhóm bảo trợ muốn lấy thành tích này để vận động ghế mới.','Cả dãy C biết bạn đã nhận đủ bốn mươi đơn.'),
    [p('count','Ghi đủ cả bốn mươi','Chỉ tiêu hụt. Lần đầu những hộ này có số để tra cứu.',{trust:3,g:-6,proof:1}),
     p('defer','Đẩy bốn mươi đơn sang kỳ sau','Cả phòng vỗ tay. Ngày hẹn trên giấy không đổi.',{g:7,ally:2,risk:2}),
     !s.locked&&p('pledge','Ký bảo lãnh xử lý dài hạn','Bạn giữ bốn mươi đơn ở lại, được cấp một nhóm riêng. Không còn quyền xin đổi nhiệm vụ.',{g:6,s:-6,pupil:1},{lock:true,cross:true,note:'Bỏ hẳn lần đổi hướng cuối ở lượt 36.'})]);
  case 31:return c('Hà về từ đơn vị khác','queue','ha','Tôi muốn gặp người chờ lâu nhất, ngay sáng mai.',
    (a[30]==='defer'?'Bốn mươi người mang giấy hẹn đến trước giờ mở cửa.':'Có thể tra số thứ tự của từng người.')+' Chị Hà kiểm tra tồn đọng trước ngày nhận ban.',
    [p('meet','Mời từng hộ đối chiếu','Sổ mở đến tối. Một người đưa lại bản sao giấy hẹn cũ.',{s:-8,trust:3,risk:-2,proof:1}),
     p('limit','Chỉ mời tổ đại diện','Báo cáo xong trước trưa. Người đến sớm nhất không được vào.',{g:5,trust:-2,risk:a[30]==='defer'?3:1}),
     s.risk>0&&vet()]);
  case 32:return review('Một khối công việc','promotion','ha','Anh chị nhận chức hay nhận phần việc khó nhất?',
    'Chị Hà nhận ban. Một phó giám đốc đến hạn. Cùng ngày, tỉnh mở kỳ thi xử lý hồ sơ khó. Chỉ được chọn một việc để theo đến cùng.',
    [p('joint','Xin điều phối thêm một phòng','Chức vụ giữ nguyên. Từ nay bạn đứng tên mọi ca liên phòng.',{n:5,s:-6,g:2},cross),
     p('desk','Giữ một bàn hướng dẫn, không nhận thêm','Không có phụ cấp. Ba người mới biết tự trả lời dân.',{pupil:2,trust:2,g:-3}),
     p('contest','Thi nghiệp vụ cấp tỉnh','Bạn lọt vào danh sách được mời thi toàn ngành. Tổ có người mới để hỏi việc khó. Ở nhà, bộ đề chiếm nguyên bàn ăn.',{n:5,g:3,s:-6,t:-4,family:-1},{note:'Tự chi 4 triệu. Có thể dự vòng toàn ngành ở lượt 40.'})]);
  case 33:return c('Người từng gọi điện','office','khang','Cậu em nghỉ rồi. Giờ chỉ có anh chị biết năm ấy em đã làm gì.',
    'Người cuối cùng từng làm với anh Thạch đã rời hội đồng. Khang xin xác nhận mình chủ trì lô đầu. '+(file?'Bạn vẫn giữ đủ hai chứng cứ.':'Hồ sơ cũ chỉ còn vài dòng bút chì.'),
    [p('truth','Ghi rõ ai làm từng phần','Khang lặng đi rồi ký vào phần việc của mình. Một chỗ dựa cũ mất hẳn.',{proof:2,ally:-2,risk:-1}),
     p('friend','Ký theo phân công năm đầu','Khang hứa giúp khi tới kỳ xét. Bản phụ lục có chữ ký bạn.',{ally:3,risk:file?3:1}),
     p('silent','Trả lại hồ sơ chưa ký','Bạn tránh cuộc đối đầu. Khang rút tên bạn khỏi nhóm liên lạc.',{s:3,ally:-1,proof:-1})]);
  case 34:return c('Kho lưu trữ ngập nước','archive','vy','Xe nhỏ sắp đi. Chị hỏi lần cuối, mình có chờ xe huyện không?',
    'Xe nhỏ chỉ chở được một thùng. Xe huyện có thể chở cả hai nhưng chỉ nhận một phiếu kê chung. Nếu chờ đến khi nước dâng, bạn có thể mất cả hai thùng.',
    [p('people','Cứu thùng quyền lợi dãy C','Phiếu 16C được phơi trên mái. Bìa thành tích của bạn tan trong nước.',{trust:4,g:-5,proof:1}),
     p('office','Cứu hồ sơ của phòng','Bản nhận xét còn nguyên. Dãy C phải nộp lại những tờ giấy đã xin mười năm trước.',{g:6,trust:-4,proof:1}),
     p('truck','Bỏ chuyến này, chờ xe huyện',
       shared?'Bạn xé bản kê từ sổ chung lập ở lượt 27. Xe huyện nhận cả hai thùng. Khi đóng cửa xe, nước đã tới đầu gối.':
         'Hai phòng kê hai phiếu. Đến lúc xin xong chữ ký thứ hai, nước đã ngập cả hai thùng. Chỉ tờ biên nhận xe đến đúng giờ là còn khô.',
       shared?{s:-8,proof:2,trust:3,g:4}:{s:-8,proof:-2,trust:-3,g:-5},
       {note:shared?'Sổ chung của hai phòng vẫn còn.':'Hai phòng vẫn dùng sổ riêng.'}),
     (s.path==='local'||s.pupil>=3)&&p('boats','Gọi đội thuyền đến giúp','Những người bạn từng giúp kéo được cả hai thùng. Bạn chịu tiền sửa thuyền.',{t:-18,s:-6,trust:2,proof:2})]);
  case 35:return c('Rút một chữ ký','hearing','ngoc','Người ta có thể đổi lời. Còn anh chị có đổi bản gốc không?',
    (a[18]==='pass'?'Bản chuyển thiếu chú thích ở lượt 18 xuất hiện lại.':'Ý kiến của bạn ở lượt 18 còn nguyên.')+
    (a[34]==='truck'?(shared?' Tờ kê đã khô, ngày nhận còn rõ. Một đồng nghiệp nói mình ký vội lúc nước lên và xin rút tên.':
      ' Chỉ còn bản chụp ở huyện. Một đồng nghiệp xin bỏ tên mình khi lập lại hồ sơ.'):' Một đồng nghiệp xin rút chữ ký sau khi nước làm nhòe ngày nhận.'),
    [p('keep','Giữ nguyên kèm lời giải thích','Biên bản giữ cả hai lời kể. Đồng nghiệp không còn gọi bạn là người nhà.',{proof:2,ally:-2,risk:-1}),
     p('withdraw','Đồng ý thay bản mới','Một lời hứa hỗ trợ được đưa ra. Trang bị thay có bản chụp ở huyện.',{ally:3,risk:3}),
     s.risk>0&&vet('Nộp bản khai trách nhiệm riêng')]);

  case 37:{
    const loyal=a[25]==='coach'&&a[29]==='fix';
    const past=loyal?'Người cháu bạn từng dạy mang cả hai bản có chữ ký đến giúp. ':a[29]==='blame'?'Người từng chịu lỗi thay bạn xin được đối chất. ':'Người cháu năm ấy giờ đã tự phụ trách một nhóm. ';
    return by(
      c('Một trang ghép nhầm','archive','phuong','Dòng này chỉ mình người học việc năm ấy đọc được.',
        past+'Trang sổ sẽ quyết định ba hộ có được công nhận địa chỉ cũ.',
        [p('restore','Tách từng lớp giấy ướt','Địa chỉ hiện ra. Bạn hoãn buổi nhận bằng khen.',{proof:loyal?4:2,s:-6,g:-2}),p('reject','Xếp trang vào diện không hợp lệ','Bạn tránh ký sai. Ba hộ tiếp tục hành trình xin xác nhận.',{s:4,trust:-3})]),
      c('Cuộc bỏ phiếu kín','hearing','ha','Người em dạy vừa được đề cử cùng em.',
        past+'Hội đồng mời bạn nêu một khuyết điểm của người đó.',
        [p('recuse','Xin rút khỏi phần nhận xét','Hội đồng ghi xung đột lợi ích. Bạn mất lượt phát biểu chính.',{proof:1,g:-3,pupil:2}),p('compete','Nêu lỗi cũ công khai','Bạn chiếm ưu thế. Cả phòng nghe lại câu chuyện ở lượt 29.',{g:6,pupil:-2,risk:loyal?1:3})]),
      c('Người giữ bản thứ hai','favor','dung','Người mới đòi một chỗ trong nhóm để đổi lấy lời xác nhận.',
        past+'Anh Dũng muốn bạn đứng ra bảo lãnh.',
        [p('invite','Nhận thêm một nghĩa vụ','Số phiếu ủng hộ tăng. Người học việc nay được quyền xem sổ của bạn.',{ally:4,risk:2}),p('break','Để họ ra làm chứng','Bạn mất ba lời hứa. Một biên bản có thể bảo vệ bạn về sau.',{ally:-3,proof:loyal?3:1,risk:-1})]),
      c('Ba nhà bên bãi','market','oanh','Người đo đất bảo chỉ nhớ con mương. Chị nhớ cả ba căn nhà.',
        past+'Ba hộ bị loại khỏi biên giới chợ sau trận lụt.',
        [p('map','Đi đo lại cùng ba hộ','Chợ xác nhận con mương đã đổi dòng. Bạn bỏ một ngày nghỉ của nhà.',{trust:4,proof:2,family:-2}),p('wait','Đợi bản đồ tỉnh','Chị Oanh phải thuê thêm một tháng kho. Bạn kịp đưa mẹ đi khám.',{family:2,trust:-3})]));
  }
  case 38:return c('Ghế trong hội đồng','hearing','ha','Ký tư cách nào thì suốt vụ này anh chị chỉ được đứng bên ấy.',
    (r>=2?'Bạn được mời tham gia xét bồi thường.':'Bạn được quyền làm thư ký hoặc cung cấp chứng cứ.')+
    ' Dãy C cần người đại diện. Bên xét và bên phản biện không thể kiêm nhiệm đến hết vụ 16C.',
    [p('inside',r>=2?'Nhận ghế xét duyệt':'Làm thư ký hội đồng','Bạn có quyền xem phiếu nội bộ nhưng mất quyền đứng tên khiếu nại cho dân.',{chair:2,g:4,trust:-2},{seal:'Mất quyền đại diện dãy C.'}),
     p('outside','Làm đại diện dãy C','Bạn có quyền yêu cầu mở hồ sơ nhưng không được tham gia chấm hồ sơ này.',{trust:3,proof:1,chair:-2},{seal:'Mất ghế hội đồng vụ 16C.'}),
     p('apart','Xin rút khỏi cả hai bên','Chị Vy thay bạn ký biên bản. Từ nay bạn chỉ được nộp tài liệu đã lưu.',{s:6,risk:-2,ally:-2},{seal:'Chỉ còn tư cách nhân chứng.'})]);
  case 39:return c('Bản tổng hợp của anh Lâm','handover','lam','Danh sách này có cả người đã nghỉ. Ai còn dám xác nhận?',
    (a[38]==='inside'?'Bạn được đọc phiếu của hội đồng.':a[38]==='outside'?'Bạn có trong tay đơn tập thể.':'Bạn chỉ được gửi tài liệu lưu.')+
    ' Anh Lâm đang mở lại các đơn trước khi tiếp quản ban.',
    [p('send','Nộp tài liệu có tên mình','Bản chính được niêm phong. Người nhờ bạn rút chữ ký thôi liên lạc.',{proof:1,ally:-2,risk:a[35]==='keep'?-3:-1}),
     p('delay','Xin hoãn đến sau đợt xét','Đoàn ghi nhận việc chậm nộp. Bạn có thêm người vận động.',{ally:2,g:3,risk:2}),
     s.proof>=4&&p('paired','Trình hai nguồn độc lập','Đoàn kiểm tra chấp nhận bản đối chứng. Bạn giao đi ba chứng cứ.',{proof:-3,risk:-4,trust:2}),
     s.risk>0&&vet()]);
  case 40:return review('Ghế cao nhất của Sở','promotion','lam','Đừng chỉ kể mình đã làm gì. Nếu đi, anh chị để ai ở lại?',
    'Anh Lâm nhận ban. Giám đốc đến hạn. '+(a[32]==='contest'?'Thư dự thi toàn ngành đến cùng ngày với phiếu ứng cử. Cả hai đều cần có mặt sáng thứ Hai. ':'')+by('Kho cần người chịu trách nhiệm bản gốc.','Ban liên ngành chờ lệnh phân công.','Đã có người hỏi bạn về lời hứa cũ.','Đại diện chợ xin giữ lịch trực cuối tuần.'),
    [p('teach','Giữ phần việc hiện tại để bàn giao','Bạn giao cho học trò một phần quyền ký nháy. Tên bạn lùi xuống dòng thứ hai.',{pupil:3,g:-3,trust:1}),
     p('link','Đứng đầu đoàn liên phòng','Bạn tiếp nhận cả đơn của đơn vị bạn. Hai buổi tối mỗi tuần dành cho họp.',{g:4,family:-2,n:4},cross),
     a[32]==='contest'&&p('finals','Dự vòng thi toàn ngành','Đề thi lại là một địa chỉ có hai tên. Bạn để lại cách giải cho lớp sau. Phòng treo bằng khen ngay trên chiếc ghế người khác vừa nhận.',{g:6,pupil:2,s:-7,family:-2},{note:'Dành cả kỳ này cho vòng thi. Người vào sau có thể học từ bài giải.'})]);
  case 41:return c('Cuốn sổ của chị Vân','office','van','Chị về hưu rồi. Chỗ nào cần sửa thì em cứ viết đè lên.',
    'Chị Vân gửi lại cuốn sổ chèn chân bàn năm ấy. '+by('Bạn có quyền cho sao chụp.','Cấp dưới muốn dùng nó làm quy trình chung.','Một trang có số điện thoại của nhóm bảo trợ.','Mặt sau là sơ đồ từng sạp.'),
    [p('book','Soạn thành sổ hướng dẫn','Người mới có thể tự xử lý. Bạn mất lợi thế của người biết cách duy nhất.',{pupil:3,s:-6,ally:-1}),
     p('phone','Chép riêng danh bạ','Mỗi khi bí việc, phòng lại gọi bạn. Không ai học được cách tra sổ.',{ally:3,pupil:-2,g:3}),
     p('drawer','Cất nguyên vào ngăn bàn','Bạn giữ được nét chữ cũ. Trang giấy giòn đi sau mỗi mùa mưa.',{s:5,pupil:-1,proof:-1})]);
  case 42:{
    const names=['Chị Oanh','Nam','Anh Dũng','Anh Đức','Anh Đức'];
    const asks=['xin chen một lượt đổi sạp','muốn phụ trách tổ kế tiếp','xin bạn ủng hộ lên trưởng phòng','muốn được giới thiệu làm phó giám đốc','xin phiếu lên giám đốc ở đơn vị khác'];
    return c('Xin thêm một người','favor',['oanh','nam','dung','duc','duc'][r],
      'Ngày còn ở dưới, anh chị cũng từng cần có người nói giúp đấy thôi.',
      names[r]+' '+asks[r]+'. '+(old(3)==='D'?'Bạn nhớ phong bì ở lượt 3.':'Bạn nhớ người cầm phiếu 41.')+' Một người khác sẽ phải nhường chỗ.',
      [p('list','Công bố thứ tự xét','Người chờ trước có cơ hội trình bày. Hộp thư nhóm im bặt.',{proof:1,trust:3,ally:-2,s:-4}),
       p('favor','Nhận lời không lấy tiền','Người nhờ cam kết hỗ trợ bạn. Người bị gạt tên gửi đơn.',{ally:3,risk:1,trust:-2}),
       bid(names[r]+' đưa tiền','Nhận tiền, cho ưu tiên','Lời nhờ của bạn năm nào nay phát ra từ miệng người khác. Một lá đơn có thêm chữ ký.')]);
  }
  case 43:{
    const memory=old(3)==='A'?'Số 41 được gọi đúng ngày.':old(3)==='C'?'Số 41 nhớ bạn mở thêm ca.':'Số 41 vẫn giữ giấy hẹn sai ngày.';
    const harm=a[41]==='contract'?'Mỗi cửa dãy C có hai can nước mua ngoài. Chị Vy đang giữ ảnh ngày nghiệm thu.':lostBox?'Dãy C vẫn phải đi xin lại giấy sau lũ.':'Thùng quyền lợi được cứu sau lũ.';
    return c('Về Bến Sậy','market','oanh','Chúng tôi nhớ từng buổi phải kéo cửa sạp xuống.',
      memory+' '+harm+' '+by('Họ muốn đọc trang phục hồi.','Họ đòi biết ai ký quyết định.','Họ nhận ra người được ưu tiên.','Họ để sẵn cho bạn một ghế giữa chợ.'),
      [p('listen','Ở đến khi hộ cuối cùng nói xong','Trời tối lúc bạn về. Một người trả lại tờ biên nhận bị thiếu.',{family:-2,trust:3,proof:1,s:-4}),
       p('desk','Chuyển về quầy chính','Bạn kịp lễ tổng kết. Ba người lớn tuổi quay về tay trắng.',{g:5,trust:-3}),
       a[38]==='outside'&&p('petition','Đứng tên yêu cầu mở lại vụ','Hội đồng phải cấp số thụ lý. Anh Lâm gạch tên bạn khỏi tổ thư ký.',{proof:3,trust:4,chair:-2})]);
  }
  case 44:return c('Ngày nghỉ tích lại','hospital','sister','Chuyến đi này mẹ xin ngồi cạnh cửa sổ.',
    (s.family<0?'Chị đã quen đặt hai vé, lần này cũng vậy.':'Chị vẫn giữ một chỗ cho bạn.')+' Cùng ngày, dự án cuối cùng có tên bạn bước vào buổi bảo vệ.',
    [p('trip','Đi cùng gia đình','Hai bên đường lúa đã chín. Người thay bạn đứng tên đề án.',{family:4,s:8,g:-6,t:-6}),
     p('pitch','Ở lại bảo vệ đề án','Hội trường vỗ tay. Tối về bạn xem ảnh mẹ qua màn hình.',{g:7,family:-4,chair:1}),
     s.pupil>=3&&p('share','Để học trò thuyết trình','Bạn kịp chuyến tàu. Học trò nhận toàn bộ phần ghi công.',{family:3,pupil:2,g:-4})]);
  case 45:return c('Bản tự nhận xét','report','ngoc','Nếu một người chỉ đọc trang đầu, họ sẽ hiểu sai điều gì?',
    (a[29]==='blame'?'Tên người chịu lỗi thay bạn vẫn còn. ':'Đoàn tìm được biên bản sửa sai. ')+
    (s.risk?'Đoàn sẽ kiểm tra các khoản còn treo ngay sau bản tự nhận xét.':'Bạn được sửa bản cuối trước khi niêm phong.'),
    [p('admit','Ghi cả lỗi lẫn cách sửa','Phòng cắt một danh hiệu. Những người từng làm cùng ký xác nhận.',{risk:-2,g:-5,proof:2}),
     p('gloss','Chỉ ghi các đợt được khen','Bạn giữ tấm bằng. Người bị bỏ tên soạn ý kiến riêng.',{g:6,risk:2,pupil:-1}),
     (s.risk||s.received>s.returned)?vet('Khai khoản nhận, ký phụ lục'):null]);
  case 46:return c('Nhường chìa khóa','keys','phuong','Ai cầm chìa khóa sẽ quyết định người sau được đọc gì.',
    (r?'Bạn ký phân quyền.':'Ý kiến của bạn quyết định ai được học nghề.')+' Sở chỉ đào tạo một đầu mối cho tới ngày bạn nghỉ. Chọn người này sẽ đóng hai phương án còn lại.',
    [p('student','Chọn người đã làm trực tiếp','Người học việc mang sổ đến từng buổi. Nhóm trên rút một lời hứa.',{pupil:3,ally:-2},{seal:'Giao cho học trò.'}),
     p('client','Trao cho người do nhóm cử','Bạn được ủng hộ ở kỳ sau. Nhóm giữ quyền gọi người mới đi việc riêng.',{ally:4,risk:2,pupil:-1},{seal:'Trao quyền đề cử cho nhóm.'}),
     p('public','Giao tổ trực chợ cùng giữ','Chợ có người giám sát. Bạn phải đi xa để xin đủ hai chữ ký.',{trust:4,s:-7,g:-3},{seal:'Phải có đại diện chợ khi mở kho.'})]);
  case 47:return c('Giấy mời dự lễ','handover','quynh','Tôi cần một câu chuyện có thể kể với người mới ngay ngày mai.',
    'Chị Quỳnh sắp nhận ban. Bài phát biểu của bạn sẽ được in cùng sổ bàn giao. '+(a[45]==='gloss'?'Có người đề nghị đối chiếu với bản tự nhận xét.':'Phần nhận lỗi vẫn còn nguyên.'),
    [p('error','Kể về một hồ sơ bị bỏ sót','Sổ có thêm một lời cảnh báo. Phòng bỏ phần trao kỷ niệm chương.',{pupil:2,g:-4,trust:1}),
     p('glory','Kể chuyện những lần vượt chỉ tiêu','Bạn được mời ngồi hàng đầu. Học trò không biết gì về tờ giấy hẹn cũ.',{g:6,pupil:-1,risk:a[30]==='defer'?1:0}),
     p('quiet','Dành diễn đàn cho người làm trực tiếp','Bạn mất cơ hội xuất hiện. Những cái tên ở trang cuối được đọc lớn.',{ally:-1,pupil:2,proof:1})]);
  case 48:return review('Lại kê thêm một cái bàn','office','quynh','Ba mươi năm rồi. Lần này anh chị đặt bàn mới ở đâu?',
    'Chị Quỳnh nhận ban. Đợt điều chuyển mở ghế mới. '+(a[46]==='client'?'Nhóm giới thiệu Yến.':'Yến đến xin học việc ở tổ bàn giao.'),
    [p('near','Kèm tại bàn như hồi bạn mới vào','Yến nhìn được từng trang bạn lật. Bạn phải đọc chậm lại.',{pupil:2,s:-4,n:3}),
     p('front','Thử để Yến học việc ngay ở quầy','Yến thuộc mặt dân rất nhanh. Bạn phải tự xử lý việc tồn.',{trust:3,g:-3,pupil:1})]);

  case 49:{
    const plan={student:['Người học việc do bạn chọn xin trực tiếp kèm Yến.','Giao Yến cho học trò cũ',{pupil:3,g:-2}],
      client:['Nhóm đỡ đầu gửi sẵn lịch đưa đón khách cho Yến.','Nhận lịch tiếp khách',{ally:3,pupil:-2,risk:1}],
      public:['Chợ cử hai hộ kèm Yến qua từng sạp.','Giao ca thực địa cho chợ',{trust:3,s:-5,pupil:1}]}[a[46]];
    return c('Đơn xin học việc','office','yen','Em muốn biết tại sao có người phải đến tận ba lần.',
      plan[0]+' Đầu mối đã chốt. Bạn có thể theo giáo án được giao hoặc tự soạn buổi học riêng.',
      [p('follow','Theo giáo án được giao · '+plan[1],'Yến ghi tên người phụ trách lên bìa. Bạn không còn là người đầu tiên em gọi.',plan[2]),
       p('evening','Tự soạn bài, kèm thêm buổi tối','Yến đọc được những dòng chữ mờ trong sổ cũ. Bạn lỡ bữa cơm nhà.',{s:-6,family:-2,pupil:3,proof:1})]);
  }
  case 50:{
    const traced=s.case16==='match';
    const original=!lostBox&&(traced||a[41]==='book'||s.proof>=4);
    const brief=original?'Phiếu gốc đã được cứu và có thể tra đúng mục.':'Bản gốc không đọc được. Phải dựng lại từ chứng từ của hai bên.';
    const role={inside:['Mở sổ hội đồng','Dấu tiếp nhận xác định được ngày sai. Bạn phải giải trình phiếu nội bộ.',{proof:2,g:-3}],
      outside:['Yêu cầu đối chất thay dãy C','Cả hai bên phải trình bản sao. Bạn bị rút một phần hỗ trợ.',{trust:3,proof:1,ally:-2}],
      apart:['Gửi tư liệu với tư cách nhân chứng','Bạn nộp bản cuối cùng đang giữ. Hội đồng tự quyết định phần còn lại.',{proof:-1,trust:2}]}[a[38]];
    return c('Hồ sơ số 16C','archive','yen','Hai cách ghi địa chỉ, một số điện thoại. Em đã thấy trong sổ của chị Vân.',
      (traced?'Yến tìm được mã hộ 0841 bạn đã đánh dấu năm đầu. ':'')+brief+' Tư cách đã ký ở lượt 38 vẫn ràng buộc bạn.',
      [p('role',...role),p('search',original?'Đối chiếu tại kho':'Tìm lại từng nhân chứng','Yến nối được hai cách viết. Hộ 16C có căn cứ đòi quyền lợi.',{s:original?-3:traced?-6:-10,t:original||traced?0:-12,trust:4,proof:1}),
       p('close','Kết luận hồ sơ không đủ','Đơn được đóng. Cả gia đình mang bản sao đến buổi họp mở.',{g:5,trust:-4,risk:2})]);
  }
  case 51:return by(
    c('Hai người cùng đọc được sổ','report','yen','Nếu em dạy lại cho người thứ hai thì có mất suất không?',
      'Hai ứng viên cùng đạt bài thi lưu trữ. Một người đã soạn toàn bộ hướng dẫn bằng hình.',
      [p('guide','Đề cử người viết hướng dẫn','Cách làm được giữ lại. Người có thâm niên xin rút khỏi đợt kiểm kê.',{pupil:3,ally:-2}),p('senior','Giữ thứ tự thâm niên','Người cũ tiếp tục giúp bạn. Bộ hướng dẫn được đem về nhà.',{ally:2,pupil:-2})]),
    c('Hai con dấu','hearing','quynh','Ai sẽ nhận lô sai đầu tiên sau khi anh chị nghỉ?',
      'Một ứng viên giữ được tiến độ. Người còn lại đã hai lần tự báo lỗi trước đoàn.',
      [p('safe','Chọn người dám dừng hồ sơ','Số đơn phải chờ tăng. Cả tổ có quyền báo sai ngay từ quầy.',{pupil:2,g:-5,risk:-1}),p('speed','Chọn người chạy kịp chỉ tiêu','Bạn kịp nhận bằng. Lô tồn đầu tiên sang tay Yến.',{g:6,trust:-3})]),
    c('Tờ giấy không ghi tên','favor','khang','Họ đợi mình điền tên. Đến giờ em vẫn được tính là người nhà chứ?',
      'Một người trong nhóm cũ và một nhân sự trẻ cùng đủ chuẩn. Khang cần lá phiếu cuối.',
      [p('cut','Gạch phần ưu tiên','Nhóm cũ rút phiếu của bạn. Yến nhận được mẫu xét công khai.',{ally:-4,proof:2,pupil:2}),bid('Nhóm của Khang vận động','Nhận khoản vận động','Lần này người được kê bàn đã có người để kê bàn cho họ.',1)]),
    c('Phiếu bầu ở chợ','market','oanh','Một người biết tra, một người chịu đến tận nhà.',
      'Chợ xin được giới thiệu người mới. Người làm ca đêm không thể dự buổi bầu sáng.',
      [p('late','Mở thêm một buổi tối','Các ca đều có phiếu. Bạn lỡ ngày giỗ ở nhà.',{trust:4,family:-3,s:-4}),p('quick','Chốt theo số người có mặt','Bạn kịp về nhà. Cả dãy bán đêm không có tiếng nói.',{family:2,trust:-3,g:3})]));
  case 52:return review('Một ghế bất ngờ','promotion','quynh','Phó giám đốc khối khác vừa hết hạn. Bên ấy gọi ngay sáng nay.',
    'Ghế ở khối bên cạnh có lịch riêng. '+(a[46]==='public'?'Đầu mối ở chợ vẫn cần bạn ký cùng.':'Người tiếp quản đang đọc bản mô tả việc của bạn.'),
    [p('end','Giữ nhịp để về đúng giờ','Bạn rút tên khỏi tổ huy động, có thêm một buổi tối mỗi tuần.',{family:3,s:5,g:-4}),
     p('cross','Dẫn đoàn kiểm tra chéo','Bạn nhận trách nhiệm thêm một khối. Yến cùng đi ghi biên bản.',{s:-6,pupil:2,g:4},cross)]);
  case 53:return c('Người đã rời phòng','sunset','khang','Có việc này em nhớ khác anh chị. Mình đọc lại từ đầu được không?',
    (a[33]==='truth'?'Khang mang theo bản hai người đã ký.':a[33]==='friend'?'Khang đòi bạn giữ lời xác nhận năm cũ.':'Khang chưa quên lần bạn trả lại hồ sơ.')+
    ' Cả hai chỉ còn vài năm công tác. Người yêu cầu xem lại năm đầu là Yến.',
    [p('both','Đọc lại cùng cả tổ','Khang nhận phần việc mình bỏ. Bạn cũng phải nhận phần mình từng im lặng.',{proof:2,g:-4,risk:a[33]==='truth'?-2:-1}),
     p('shield','Xin Khang ký nhanh, không dò sổ','Bạn có thêm một chữ ký. Yến cất bản tường trình riêng chưa đọc.',{ally:2,risk:2,pupil:-1}),
     (s.proof>=5||a[10]==='witness')&&p('file','Dùng tập chứng cứ gốc','Những cái tên được trả về đúng chỗ. Tình đồng nghiệp cũ đứt hẳn.',{proof:-3,trust:3,ally:-3,risk:-3})]);
  case 54:return c('Buổi họp mở','hearing','ngoc','Phần nào được công bố hôm nay sẽ nằm trong hồ sơ vĩnh viễn.',
    (a[41]==='contract'?'Chị Vy trình ảnh đường nước chưa đấu nối. ':'')+(a[50]==='close'?'Gia đình 16C ngồi ngay hàng đầu.':'Yến đã ghim bản đối chiếu 16C lên bảng.')+
    ' Biên bản được niêm phong cuối buổi. Đoàn kiểm tra sẽ dựa vào những gì bạn chọn giữ lại.',
    [p('open','Công khai tiêu chí và bản sửa sai','Yến đọc cả đoạn bất lợi cho bạn. Người dân nhận một bản đóng dấu.',{trust:4,g:-6,ally:-2,risk:-2},{seal:'Bản công khai không thể rút lại.'}),
     p('sealed','Niêm phong phụ lục','Bạn giữ được lời hứa với nhóm. Đoàn phải gọi lại từng người.',{ally:2,risk:3,trust:-3},{seal:'Hết quyền tự mở phụ lục.'}),
     (s.received>s.returned||s.risk>0)&&{...vet('Đính bản tự khai'),seal:'Bản tự khai được lưu vĩnh viễn.'}]);
  case 55:return c('Người nhận sổ','handover','phuc','Chỉ còn đủ người giải quyết một việc trước khi bàn giao.',
    by('Kho còn một hộ chưa tra khớp.','Hai phòng đùn nhau một lô cuối.','Nhóm cũ cần bạn giữ bí mật tên người giới thiệu.','Một gia đình ở bãi chưa nhận tiền.')+
    (a[54]==='sealed'?' Phụ lục đã niêm phong.':' Bản cung cấp cho đoàn vẫn còn hiệu lực.'),
    [p('case','Dành người cho hộ cuối','Sáng hôm sau có thêm một phiếu hẹn hợp lệ. Tờ báo cáo của bạn phải lùi.',{trust:3,s:-5,g:-3}),
     p('self','Chốt hồ sơ cá nhân trước','Quyết định của bạn về đúng hạn. Yến phải tự đến nhà người còn lại.',{g:6,trust:-2,pupil:-1}),
     a[54]==='open'&&p('pair','Nhờ hai bên cùng đọc bản công khai','Đôi bên thừa nhận sai sót. Bạn nhường phần ghi công cho người nhận sổ.',{pupil:3,risk:-2,g:-4})]);
  case 56:return review('Biên bản ký đôi','keys','phuc','Anh chị còn đúng một năm. Mọi quyết định phải có người nhận lại.',
    'Anh Phúc nhận ban. Đợt bổ nhiệm cuối mở sau kỳ điều chuyển. '+(s.risk>=4?'Hồ sơ có khả năng bị xem lại khi nghỉ.':'Tên của hai đầu mối đã được in.'),
    [p('joint','Ký cùng đầu mối đã chọn','Một bản ở Sở, một bản về tổ. Cả hai phải trả lời nếu dân hỏi.',{pupil:2,proof:1,s:-4}),
     p('solo','Tự nhận trách nhiệm cuối','Người mới tránh được một lần giải trình. Bạn phải có mặt đến ngày chót.',{trust:3,s:-5,risk:1})]);
  case 57:return c('Nửa năm dạy việc','office','yen','Sáng mai nếu anh chị không tới, em có tự mở cửa được không?',
    (a[40]==='finals'?'Yến mang bài giải của bạn từ kỳ thi toàn ngành.':a[41]==='book'?'Cuốn hướng dẫn nằm ngay trên bàn.':'Yến chỉ có mấy số điện thoại.')+
    (a[46]==='public'?' Đại diện chợ đã tới giữ chìa thứ hai.':a[46]==='client'?' Người được nhóm cử còn bận tiếp khách.':' Người học trò cũ ngồi quan sát.')+
    (a[49]==='evening'?' Những tối bạn kèm riêng đã giúp em đọc được bản gốc.':' Yến vẫn quen chờ người khác quyết thay.')+
    ' Còn mười phút trước chuyến đò cuối. Bạn làm thì chắc kịp. Nếu để Yến tự chốt sổ mà em tra không ra, người đang đợi phải đi thêm một chuyến.',
    [p('alone','Để Yến tự xử lý ca cuối',s.pupil>=5||a[41]==='book'||a[40]==='finals'?'Yến tìm đúng trang rồi tự gọi số tiếp theo.':'Yến phải xin hẹn lại. Hôm sau em tự đến mở cửa từ sớm.',{pupil:2,g:-3,trust:s.pupil>=5||a[41]==='book'||a[40]==='finals'?2:-2}),
     p('do','Làm nốt cho kịp giờ','Hộ cuối nhận giấy. Yến vẫn chưa một lần tự chốt sổ.',{trust:2,pupil:-3,s:-4}),
     s.family>2&&p('rest','Dùng nốt ngày nghỉ với mẹ','Cả nhà ăn sáng mà không có tiếng chuông điện thoại. Người trực thay giữ bản hướng dẫn.',{family:3,pupil:-1,g:-3})]);
  case 58:return c('Ngày cuối ở phòng','sunset','yen','Cái bàn lại kênh rồi. Mình kê bằng gì bây giờ?',
    (a[57]==='alone'?'Yến đã mở cửa từ sớm. Lần này em tự kéo chiếc bàn ra gần quầy. ':a[57]==='do'?'Yến đặt sổ trước mặt bạn, ngón tay vẫn chỉ vào chỗ cần ký. ':'')+
    'Buổi chiều cuối cùng. '+by('Tủ bản gốc còn một chìa.','Con dấu nằm cạnh quyết định nghỉ.','Máy điện thoại hiện một cuộc gọi của nhóm cũ.','Chợ đã dọn một chỗ ngồi bên cửa sổ.')+
    ' Sau hôm nay, bạn không còn quyền ký. Hồ sơ còn treo sẽ theo kết luận cuối.',
    [p('ledger','Để lại một trang viết tay','Bạn viết cách tra số nhà và cả tên người đã chỉ cho mình.',{pupil:2,s:-3}),
     p('home','Trả chìa khóa, về ăn cơm','Chị gái nhắn cơm đã chín. Bạn tắt chuông trước khi ra khỏi cửa.',{family:3,ally:-1}),
     p('name','Ở lại đọc biên bản lần cuối','Bạn yêu cầu ghi cả phần mình phải chịu. Sân Sở đã vắng khi đèn tắt.',{proof:1,risk:-2,family:-1,g:-3}),
     (s.received>s.returned||s.risk>0)&&vet('Khai phần còn nợ trước khi nghỉ')]);
  default:throw new RangeError('Ngoài kịch bản');
  }
}
if(typeof module!=='undefined')module.exports=CareerScenes;
