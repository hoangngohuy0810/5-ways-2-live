'use strict';
// These chains are available only while the player follows one line of work.
// Only the completed branch can deliver its own last page at retirement.
function sideStory(s){
  const chains={
    craft:[
      [41,'Lập bản đồ hai địa chỉ','Bạn dán hai lớp giấy can lên nhau. Số nhà cũ hiện dưới số mới.',{s:-6,proof:2,pupil:1}],
      [44,'Mang bản đồ đi kiểm chứng','Người lái đò chỉ cho bạn chỗ dòng kênh bị lấp. Chị gái đi thay bạn.',{family:-3,n:4,proof:2}],
      [50,'Đặt hai lớp bản đồ lên phiếu 16C','Hai số nhà trùng chân móng. Yến tìm được cả những hộ thứ hai, thứ ba.',{pupil:3,s:-5,trust:3}],
      [55,'Nộp bộ tra cứu cho mọi phường','Mỗi phường được một bản. Bạn rút tên tác giả để các phòng chịu dùng chung.',{g:-6,pupil:4,trust:3}],
      'Ngày lãnh lương hưu đầu tiên, bạn nhìn thấy ở phường một tờ giấy can có hai lớp địa chỉ. Một người chưa hề gặp bạn đang dùng nó để tìm số nhà.'
    ],
    lead:[
      [41,'Lập bàn nhận sai liên phòng','Bạn ký nhận trách nhiệm khi hai phòng trả đi trả lại cùng một đơn.',{g:5,s:-5,risk:1}],
      [44,'Chạy thử một cửa suốt đêm','Cả hai trưởng ca phải đổi bàn. Mẹ để phần cơm trong nồi.',{s:-7,family:-2,chair:2}],
      [50,'Kích hoạt quy trình nhận sai','Bạn nhận trách nhiệm thay hai phòng. Hộ 16C chỉ đến một quầy.',{trust:4,g:-5,risk:-2}],
      [55,'Giao quyền dừng cho trực ban','Từ nay một nhân viên có thể giữ lại hồ sơ sai, kể cả khi lãnh đạo đã phê.',{pupil:3,ally:-3,proof:2}],
      'Một chuyên viên trẻ vừa dừng lô có chữ ký giám đốc. Trưởng ca rút đúng tờ quy trình bạn từng bị bắt viết lại sáu lần.'
    ],
    bloc:[
      [41,'Nhận sổ hẹn của nhóm cũ','Bạn có sáu người đỡ đầu, cùng sáu cuộc hẹn phải trả.',{ally:5,risk:2,trust:-1}],
      [44,'Cùng nhóm giữ ghế tiếp khách','Nhóm đứng sau bạn ở cuộc họp. Mẹ chờ đến lúc nhà xe tắt đèn.',{ally:4,family:-4,risk:1}],
      [50,'Gọi người giữ bản sao năm đầu','Hồ sơ được mở lại sau một cuộc gọi. Người giúp ghi thêm tên bạn vào sổ nợ.',{proof:3,risk:1,ally:2}],
      [55,'Đứng tên cho thế hệ kế tiếp','Danh sách mới có người nhà của nhóm cũ. Chính bạn là người gọi nhờ kê thêm bàn.',{ally:4,risk:2,pupil:-1}],
      'Một người bố nhờ bạn gọi lên Sở. Bạn nhận ra mình đang lặp lại từng chữ của anh Thạch trong buổi sáng đầu tiên.'
    ],
    local:[
      [41,'Mở lớp đọc giấy hẹn ở chợ','Bạn chép mẫu phiếu bằng chữ to để người lớn tuổi có thể đọc.',{t:-6,trust:3,pupil:2}],
      [44,'Nhờ chị gái trông lớp, đưa mẹ đi','Chợ nhận ca, mẹ đi hết chuyến. Bạn bỏ suất nhận bằng.',{family:5,g:-5,t:-5}],
      [50,'Mời từng hộ mang phiếu tới lớp','Mỗi hộ đưa thêm một mảnh ghép. Hai gia đình tìm thấy địa chỉ trên phiếu của nhau.',{proof:3,trust:3,s:-5}],
      [55,'Để chợ tự giữ lớp','Bạn bàn giao lớp và tiền in cho chị gái. Người dân tự hẹn lịch tháng sau.',{t:-12,family:3,pupil:3}],
      'Sáng nghỉ việc đầu tiên, lớp ở chợ vẫn mở. Chị gái để sẵn hai chiếc cốc cho mẹ và bạn ở bàn học cuối.'
    ]
  };
  const titles={craft:'Bản đồ hai lớp',lead:'Một cửa nhận sai',bloc:'Sổ hẹn truyền tay',local:'Lớp học ở chợ'};
  const chain=chains[s.path];
  if(!chain)return null;
  const phases=chain.slice(0,4);
  const done=phases.filter(([n])=>s.answers[n]==='project').length;
  const [at,label,result,effects]=phases[done]||[];
  const option=at===s.turn?{id:'project',label,result,effects,cross:s.path==='lead',
    note:titles[s.path]+' · bước '+(done+1)+'/4. Bỏ qua sẽ khép riêng nhánh này.'}:null;
  return {title:titles[s.path],done,at,option,ending:done===4?chain[4]:''};
}
if(typeof module!=='undefined')module.exports=sideStory;
