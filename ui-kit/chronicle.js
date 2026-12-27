'use strict';
// Read-only snapshots. A save still contains just the inputs, never the rendered story.
const Chronicle=(()=>{
  const office=typeof module==='undefined'?Office:require('./office.js');
  const stats={
    t:'Tiền (triệu)',s:'Sức khỏe',n:'Nghiệp vụ',g:'Thành tích',limit:'Trần sức',
    reserve:'Dự phòng',talk:'Ngoại giao',read:'Phán đoán',d:'Kỳ lo việc nhà',
    l:'Tín nhiệm · Lộc',m:'Tín nhiệm · Mai',v:'Tín nhiệm · Vân',k:'Tín nhiệm · Khang',
    risk:'Rủi ro',ally:'Hậu thuẫn',trust:'Dân tin',family:'Gia đình',chair:'Tín nhiệm ban',
    proof:'Chứng cứ',pupil:'Truyền nghề',due:'Nợ thu hồi',discipline:'Kết luận sai phạm'
  };
  const social=['risk','ally','trust','family','chair','proof','pupil','due','discipline'];
  const title=key=>key.startsWith('@')?'Liên lạc · '+office.name(key.slice(1)):stats[key];
  function snap(sheet,s={}){
    const {t,s:health,n,g,reserve,d,l,m,v,k,net}=sheet;
    const a={t,s:health,n,g,limit:100-net.wear,reserve,talk:net.talk,read:net.read,d,l,m,v,k};
    for(const key of social)if(Number.isFinite(s[key]))a[key]=s[key];
    for(const [id,v] of Object.entries(net.ties))a['@'+id]=v;
    return a;
  }
  function diff(a,b){
    const rows=[];
    for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
      const from=a[key]??0,to=b[key]??0,change=to-from;
      if(change)rows.push({key,from,to,change});
    }
    return rows;
  }
  function phases(r){
    return [
      ['Tin đầu kỳ',r.start,r.open],
      ['Hai ô lịch và bàn giao',r.open,r.plan],
      [r.meal?.label||'Ngoài giờ',r.plan,r.before],
      ['Quyết định chính',r.before,r.action],
      ['Hệ quả cũ và thanh tra',r.action,r.settled],
      [r.meal?.label||'Sau giờ làm',r.settled,r.served],
      ['Tiếp khách hằng tháng',r.served,r.monthly],
      ['Lương, sinh hoạt và thu hồi',r.monthly,r.end]
    ].filter(([,a,b])=>diff(a,b).length);
  }
  // A contact measures access. Trust is a separate, signed score.
  const trustKey={loc:'l',mai:'m',van:'v',khang:'k'};
  const priorities={
    L:['Tiến độ','loc','Giao ban với anh Lộc. Từ +2 tín nhiệm, anh đóng góp 1 điểm hậu thuẫn khi xét tổ.','Đầu lượt 8, chị Mai thay anh chủ trì ban. Đi cùng anh hôm nay sẽ lỡ buổi rà sổ với chị Mai.'],
    M:['Đối soát','mai','Chị Mai chủ trì kỳ xét tổ. Mỗi điểm tín nhiệm của chị góp 2 điểm trước khi áp trần hậu thuẫn.','Bỏ buổi giao ban của anh Lộc. Việc soát lỗi có thể đụng đến người đã giúp bạn.'],
    B:['Ban điều phối',null,'Người chủ trì có thể ký đề cử. Tín nhiệm ban và liên lạc với người ký đều góp điểm hậu thuẫn.','Lỡ chuyến đi cơ sở. Khi đổi ban, tín nhiệm ban giảm một nửa, làm tròn về 0.'],
    V:['Tuyến cơ sở',null,'Thêm nghiệp vụ và dân tin. Dân tin trên 2 góp 1 điểm hậu thuẫn.','Lỡ buổi gặp người ký đề cử và mất nhiều sức hơn theo ban.']
  };
  function faction(key,t){
    const [name,person,pro,con]=priorities[key];
    const who=person||(key==='B'?office.chief(t):t<49?'phuong':'yen');
    return {key,name,who,pro,con,closed:t===8||key==='B'&&t%8===0};
  }
  const side=keys=>keys.find(k=>Object.hasOwn(priorities,k));
  const early=[
    ['Chị Vân để cây bút chì ở mép sổ. Lần này bạn tự tìm được cả hai cách ghi địa chỉ 16C.',
     'Tên Khang được đánh máy sẵn ở ô chủ trì. Phần việc còn thiếu của cậu nằm trong khay của bạn.',
     'Chị Mai hỏi xin bản phân công có ngày nhận việc. Anh Lộc ngừng nói khi bạn mở ngăn kéo.'],
    ['Máy in hết giấy lúc phòng đã về. Khang nhắn một chữ “xong?” ngay khi bản cuối cùng vừa chạy ra.',
     'Chị Vân đóng dấu ngày nhận lên hai bản. Một bản được cất riêng, đề phòng ai đó quên người sửa.',
     'Khang trả lại lô hồ sơ nguyên dây buộc. Chị Sáu gấp tờ hẹn cũ nhét cạnh tờ mới.'],
    ['Chị Oanh cất giấy tờ vào túi. Ở hàng ghế sau, người số 41 vẫn còn kịp buổi chợ.',
     'Số thứ tự trên bảng nhảy qua một ô. Người cầm phiếu 41 đứng dậy rồi lại ngồi xuống.',
     'Cửa phòng đã khép. Ánh đèn quầy tiếp dân vẫn hắt ra vệt sáng dưới chân cửa.',
     'Ví dày thêm ba triệu. Người số 41 hỏi quầy có phát giấy xác nhận đã chờ cả ngày không.'],
    ['Khang ký tên ở cuối lịch trực. Dòng chữ nhỏ “người lập biểu” vẫn là tên bạn.',
     'Chị Mai kẹp bản phân công vào sổ. Bên ngoài phòng họp, Khang đang thử chiếc ghế mới.',
     'Tổ trưởng mới nhắn hỏi cách mở tệp. Chị Vân chỉ cho cậu chỗ để quyển hướng dẫn.'],
    ['Trong lịch sử chỉnh sửa, tên bạn chạy hết một màn hình. Trang bìa vừa đủ chỗ cho tên một người.',
     'Khang kéo ghế cho bạn ở bàn họp. Màn chiếu vẫn chỉ hiện một cái tên.',
     'Mọi người vỗ tay. Khi thư ký hỏi cần ghi tên ai, người dẫn chương trình đã chuyển sang mục kế tiếp.'],
    ['Chị Vân nhận giấy mời giải trình. Hộ bị bỏ sót cầm được tờ hẹn đã sửa.',
     'Cuối tuần, hai cốc trà nguội dần trên bàn. Chị Vân đọc lại địa chỉ, bạn dò từng số.',
     'Cột tồn đọng được để trắng. Một gia đình vẫn ghé quầy vào thứ Hai hàng tuần.',
     'Chị Mai phóng to chữ ký trên màn chiếu. Chị Vân gập cuốn sổ từng cho bạn mượn.'],
    ['Anh Lộc cài bút lên túi áo. Trong bản chốt cuối, tên bạn đã có ở dòng anh vừa đọc.',
     'Bên bàn giao ban còn một ghế trống. Chị Mai đặt hồ sơ của bạn lên trên tập đầu tiên.',
     'Tin nhắn hứa hẹn chỉ dài một dòng. Sổ chi của bạn ngắn đi đúng 36 triệu.',
     'Chị Vân đếm từng bìa hồ sơ. Bản đối chiếu lần này có cả tên người làm lẫn người nhận.'],
    ['Thư ký đặt hai bìa hồ sơ cạnh nhau. Chiếc chìa khóa vẫn còn trong tay chị Mai.',
     'Từng tờ phân công được đọc lên. Khang cúi xuống tìm ngày tháng trên bản của mình.',
     'Bạn rút tên. Thư ký vừa gạch xong đã hỏi bạn có thể soạn quyết định cho người trúng không.']
  ];
  // Later scenes can recall earlier decisions, but never consult a future turn.
  function echo(t,first,a){
    switch(t){
      case 10:return [2,first[1]==='B'?'Chị Vân nhận ra chữ ký trên bản phân công. Mực đã nhạt, ngày bạn nhận lô việc vẫn đọc được.':
        'Người mới hỏi ai xử lý lô hồ sơ năm ấy. Trong sổ chỉ tìm thấy tên người chủ trì.'];
      case 12:return [6,first[5]==='D'?'Chị Vân nhờ người khác giữ sổ khi đi vắng. Chị vẫn nhớ buổi họp có chữ ký của mình trên màn chiếu.':
        'Một hộ mang đến tờ hẹn từ những ngày chị Vân giữ sổ. Chỗ sửa số nhà đã sờn vì gấp.'];
      case 16:return [7,first[6]==='C'?'Số điện thoại từng hứa lo suất tổ giờ báo bận. Bạn nhớ đúng giá một lời hứa, 36 triệu.':
        'Thư ký tìm lại danh sách xét tổ cũ. Tên anh Lộc còn ngay trên dòng ghi người đã bàn giao.'];
      case 18:case 24:return [17,a[17]==='her'?(t===18?'Chị Phương treo chứng nhận ngay trên bàn. Ai xin bản đồ hộ dân cũng biết phải hỏi ai.':
        'Trong thùng tài liệu sáp nhập có một chứng nhận mang tên chị Phương. Lần này thư ký mời đúng người đi thực địa.') :
        a[17]==='me'?'Tổ thực địa nhờ người đứng tên chỉ đường tới dãy C. Họ gửi tin nhắn thẳng cho bạn.':
        'Hai phòng đều giữ bản báo cáo. Đến lúc sửa, hai điện thoại trên bàn bạn cùng reo.'];
      case 22:return [18,a[18]==='separate'?'Hai gia đình ở hai bờ mang tới hai tờ hẹn. Tên bạn nằm trên cả hai phiếu.':a[18]==='reserve'?'Có người xin bản bảo lưu cũ. Ở mép giấy còn nét bút ghi giờ xe của anh Duy lăn bánh.':
        'Dấu địa chỉ cũ lại xuất hiện. Người đến hỏi lần này có mang cả máy ghi âm.'];
      case 26:case 29:return [25,a[25]==='coach'?'Người cháu của Khang mang theo sổ tay. Trang đầu em ghi bằng mực đỏ “đếm lại số hộ”.':
        'Hộ 16C gọi lên phòng. Người mới nhận máy lại chuyển cho người đã từng sửa việc của Khang.'];
      case 31:case 34:return [30,a[30]==='defer'?'Một người mang phiếu hẹn tới so ngày. Báo cáo hôm ấy ghi đã xong, phiếu hẹn thì chưa hết hạn.':
        a[30]==='count'?'Bốn mươi số tra cứu được chép lên bảng ở chợ. Người bán hàng lần lượt lấy bút gạch tên nhà mình.':
        'Nhóm chuyên trách xin lịch họp. Chỗ ký bảo lãnh trên danh sách bốn mươi hộ vẫn là tên bạn.'];
      case 35:if(a[34]==='truck')return [34,a[27]==='own'?'Tờ kê chung đã khô. Người từng chê bạn bày thêm sổ hỏi xin mẫu để thi đua.':'Bản kê hoàn thành sau trận lũ được xếp loại đúng mẫu. Hai thùng giấy thì phải cân theo ký.'];break;
      case 38:if(a[32]==='contest')return [32,'Bộ đề tỉnh năm ấy giờ nằm trên bàn người học việc. Em đã đánh dấu cả những cách giải mà đáp án bỏ sót.'];break;
      case 39:case 44:return [38,a[38]==='inside'?'Bảo vệ mở cửa phòng hội đồng cho bạn. Một hộ dân ngoài hành lang cất tờ giấy định nhờ bạn đứng đơn.':
        a[38]==='outside'?'Trong sổ khách, bạn được ghi là đại diện dãy C. Thẻ cơ quan không mở được cửa buổi chấm hồ sơ.':
        'Thư ký gọi tên bạn ở mục nhân chứng. Phiếu biểu quyết được chuyền thẳng sang người bên cạnh.'];
      case 42:case 48:return [41,a[41]==='project'?'Người mới xin xem lại việc bạn khởi xướng hôm chị Vân về thăm. Phòng lưu đã dành riêng một ngăn cho tài liệu ấy.':
        a[41]==='contract'?'Tờ nghiệm thu đã nằm trong kho. Ngoài dãy C, người ta vẫn truyền tay nhau ảnh chiếc vòi nước khô.':
        a[41]==='book'?'Bản hướng dẫn có thêm nếp gấp ở trang dò số nhà. Chị Vân nhận được một tấm ảnh chụp trang ấy.':
        a[41]==='phone'?'Dòng đầu trong sổ danh bạ đã đổi số. Người học việc vẫn chưa biết phải hỏi ai để sửa.':
        'Người mới lật cuốn sổ cũ. Có chữ viết tắt mà cả phòng phải gọi người đã nghỉ hưu mới đọc được.'];
      case 47:case 50:case 56:return [46,a[46]==='public'?'Người trực chợ tới mở kho. Cả phòng đợi một chữ ký của người không có tên trong biên chế.':
        a[46]==='student'?'Người được giao chìa khóa đã tới trước bạn. Trên bàn, sổ mở đúng trang cần tra.':
        'Nhóm bảo trợ gọi người giữ chìa khóa đi từ sáng. Cả tổ xếp hàng đợi một người.'];
      case 49:if(a[40]==='finals')return [40,'Yến chép bài giải đạt giải toàn ngành, rồi hỏi tại sao trong đề thi người dân được nhận giấy nhanh thế.'];break;
      case 54:case 57:return [47,a[47]==='error'?'Yến gạch chân lời cảnh báo trong bài phát biểu. Em chép lại tên hộ từng bị bỏ sót.':
        'Bài phát biểu ngày ấy được in lại. Người mới đọc tới đoạn khen thành tích, hỏi xin bản phân công.'];
    }
    return null;
  }
  // Each topic gets its own beat. Only facts already recorded in this period can select it.
  function months(r){
    const {t,at,span,keys,meal,action:a,end:e,plan}=r;
    const year=Math.floor(at/12)+1,half=at%12===6;
    const pick=(...lines)=>lines[(t-1)%lines.length];
    const group=side(keys),boss=office.name(office.chief(t));
    const rows=[];
    const put=(why,text)=>{
      const i=at+rows.length;
      rows.push({month:i%12+1,year:Math.floor(i/12)+1,why,text});
    };
    const moved=diff(r.before,a);
    const focus=moved.find(d=>['risk','trust','ally','family','g','pupil','proof','s','t','n'].includes(d.key));
    const sign=n=>(n>0?'+':'')+n;
    const cause=focus?title(focus.key)+' '+sign(focus.change):'Lựa chọn đã ghi';
    const files=['Tờ phân công','Biên bản họp','Cuốn sổ trực','Phiếu bàn giao','Bản ghi công việc','Tờ trình'];
    const note=files[(t-1)%files.length];
    const afterword=focus?.key==='family'?'Chị gái gọi để hỏi cuối tuần này ai đón mẹ.':
      a.risk>=5?'Bên kiểm tra xin thêm một bản có chữ ký.':
      a.ally>=4?'Có người gọi chúc mừng trước khi giấy kịp đóng dấu.':
      a.trust>2?'Đại diện các hộ xin một bản để dán ở chợ.':
      a.proof>=3?'Bản sao được kẹp cạnh bản gốc. Lần này có cả ngày nhận.':
      'Người giữ sổ khoanh tròn tên người chịu trách nhiệm.';
    put(cause,t<=8?early[t-1][r.choice]:note+' ghi “'+r.label+'”. '+afterword);
    function table(){
      const lines={
        toast:pick('Sáng hôm sau, mùi cồn vẫn vương trên áo. Trong nhóm chat đã có lịch bữa tới.',
          'Ở phòng khám, bạn phải đếm lại số bữa “mỗi người một ly”.','Bức ảnh chúc sức khỏe được gửi lại đúng lúc bạn đang xin thuốc đau đầu.'),
        sip:pick('Bạn đặt chén xuống sau vòng đầu. Người bên cạnh kéo ghế, hỏi nhỏ chuyện phân công tháng tới.',
          'Người rót rượu đi ngang qua chén đã úp của bạn. Sếp ngoắc bạn lại gần xem lịch đi cơ sở.'),
        tea:pick('Ngồi cuối bàn với chén trà, bạn nghe được tên người thật sự đọc phụ lục.',
          'Sáng ra bạn còn nhớ ai đã hứa việc gì. Cả bàn lại muốn hỏi bạn chuyện tối qua.'),
        host:'Ảnh liên hoan thiếu người trả tiền. Người đó lại được thêm vào nhóm đặt bàn lần sau.',
        pass:meal?.image==='petition'?'Bản kiến nghị được chuyển sang ban mới. Người từng ký cho bạn nhận thêm một giấy mời.':
          meal?.image==='flattery'?'Tập giấy xin gửi riêng đã có số đợi ở quầy. Người mang nó thôi ghé phòng chào buổi sáng.':
          pick('Bạn ăn được bữa cơm nhà. Sáng ra, lịch họp đã đổi trong một nhóm chat khác.',
            'Cuộc vui kết thúc từ tối qua. Bạn biết việc đã chia xong khi nhận phần còn lại.'),
        repair:'Đơn kiến nghị đã rút. Dấu nhận trên bản giải trình vẫn còn.',
        lobby:'Số điện thoại mới đã lưu. Người bị gạt khỏi danh sách vẫn giữ bản kiến nghị.',
        nod:'Tổ thư ký chép cái gật đầu vào sổ. Một tập hồ sơ được đặt sang khay “đã xin ý kiến”.',
        probe:'Chị Vy gửi lại phụ lục chi phí. Lần này hộp thư chỉ có một người nhận.'
      };
      put(meal.wear?'Trần sức còn '+r.served.limit:meal.label,lines[meal.id]);
    }
    function ties(){
      if(group){
        const {who,name}=faction(group,t);
        const lines={
          L:'Trong buổi giao ban, anh Lộc gọi đúng tên bạn. Bản đối chiếu ở phòng bên đã chuyển đi từ sáng.',
          M:'Chị Mai đưa bạn xem cột sai lệch. Lúc về, ghế cạnh anh Lộc trong cuộc họp đã có người ngồi.',
          B:boss+' gọi bạn ngồi gần để tiện chuyền giấy. Chỗ trên xe đi cơ sở được nhường cho người khác.',
          V:office.name(who)+' dẫn bạn vào ngõ sau chợ. Đến lúc về Sở, phần giao ban đã kết thúc.'
        };
        put(name+' · liên lạc '+(plan['@'+who]||0)+'/4',lines[group]);
      }else{
        const friends=Object.keys(a).filter(k=>k.startsWith('@')).sort((l,r)=>a[r]-a[l]);
        const top=friends[0];
        put(friends.length+' mối liên lạc',top&&a[top]>=2?
          office.name(top.slice(1))+pick(' nhận ra giọng bạn ngay từ tiếng chào đầu tiên.',' nhắn bạn kiểm tra lại lịch họp trước khi ra khỏi nhà.',' hỏi thăm người nhà trước khi nhắc tới chuyện của phòng.'):
          pick('Bạn gọi một vòng xin bản cũ. Câu được nghe nhiều nhất là “ai cho em số này?”.','Thông báo chuyển phòng họp đến bàn bạn bằng đường công văn. Người quen nhau đã sang bên kia từ sáng.'));
      }
    }
    function health(){
      put('Sức khỏe '+a.s+'/'+a.limit,a.s<30?
        pick('Cốc cà phê thứ hai nguội nguyên. Bạn ngủ gục giữa hai lần đóng dấu.','Đi hết cầu thang, bạn đứng lại chờ nhịp thở dịu xuống mới bước vào họp.'):
        a.limit<95?pick('Bạn ngủ bù cả cuối tuần. Thứ Hai vẫn phải tựa tay vào thành thang máy.','Trong phiếu khám có thêm một dòng dặn giảm tiếp khách. Giấy mời liên hoan vẫn đến đều.'):
        a.s>=70?pick('Bạn còn sức đi bộ về qua chợ. Lần đầu sau mấy tuần, người bán rau vẫn chưa dọn hàng.','Hết giờ làm, bạn còn đủ tỉnh táo kiểm lại một trang sổ bị in ngược.','Tan sở, bạn đi bộ một vòng hồ. Đến nhà vẫn chưa cần bật đèn.'):
        pick('Bạn đặt hai báo thức. Cái thứ hai bắt đầu có ích.','Giờ nghỉ trưa đủ cho một bữa cơm hoặc một giấc ngủ. Bạn cứ nhìn đồng hồ.','Buổi chiều, bạn tự kéo ghế ngồi khi nghe điện thoại thay vì đứng như mọi ngày.'));
    }
    function work(){
      put('Nghiệp vụ '+a.n+'/100',a.n>=55?
        pick('Hai địa chỉ khác chữ, cùng số thửa. Bạn phát hiện trước khi máy in nhả ra tờ thứ hai.',
        'Đồng nghiệp mang sang một tập khó. Bìa ghi “nhờ xem giúp”, bên trong còn nguyên cả dây buộc.',
        'Một người mới hỏi vì sao sổ giấy đáng tin hơn danh sách. Bạn lật đúng trang bị nhập thiếu.',
        'Bạn biết phiếu nào bị sao chép ngay từ vết mực lệch. Người giao việc xin gửi thêm một thùng.'):
        keys.includes('H')?'Bạn mở vở học ngoài giờ. Lỗi từng phải hỏi cả phòng đã có cách dò trong ba dòng.':
        'Hai địa chỉ viết tắt khác nhau. Bạn phải mở sổ cũ thêm một lần trước khi dám ký nháy.');
    }
    function family(){
      put(a.family==null?'Đã dành '+a.d+' kỳ cho nhà':'Gia đình '+sign(a.family),keys.includes('D')?
        pick('Chị gái mở cửa sạp đúng giờ. Hôm nay người cầm sổ khám của mẹ là bạn.','Bữa cơm nhà đủ người. Chị gái không cần nhắn lại giờ hẹn của mẹ.'):
        (a.family??a.d)>1?pick('Chị gái gọi hỏi cuối tuần mua cá gì. Lâu rồi điện thoại mới reo vì chuyện bữa cơm.','Trong nhóm gia đình, mọi người đợi bạn trả lời rồi mới chốt lịch.'):
        pick('Chị gái gửi ảnh tờ hẹn thay vì gọi. Dưới ảnh chỉ có hai chữ “chị lo”.','Mẹ hỏi giờ tan sở. Chị gái trả lời hộ bạn trước khi bạn kịp mở máy.','Phần cơm của bạn nằm trong tủ lạnh. Cả nhà đã thôi hỏi mấy giờ bạn về.'));
    }
    function oversight(){
      put(a.risk!=null?'Rủi ro '+a.risk:'Thành tích '+a.g+'/100',a.risk>=5?
        'Đoàn kiểm tra hỏi xin bản có bút phê. Người từng bảo “cứ ký đi” bây giờ muốn trao đổi bằng văn bản.':
        a.proof>2?'Sổ gốc còn đủ ngày, giờ và người nhận. Bản giải trình chỉ cần dẫn đúng số trang.':
        a.g<a.n-12?'Ô thành tích chỉ đủ tên người trình bày. Người sửa phụ lục đứng chờ bên máy in.':
        pick('Bảng tổng hợp chuyển lên trên. Dòng tên bạn nằm vừa vặn trong ô “đã hoàn thành”.','Cuối buổi, người giữ biên bản quay lại hỏi tên bạn để điền vào cột thực hiện.'));
    }
    // Switch some routine months to a thread specific to the player's chosen career.
    function track(){
      const lines={
        craft:['Chứng cứ '+a.proof,a.proof>=3?'Người xin sửa ngày nhận hồ sơ nhìn thấy cả hai liên lưu. Anh rút lại cây bút vừa đưa cho bạn.':
          'Hai bản sao cùng một phiếu đều ghi “bản duy nhất”. Người giữ kho hỏi bạn muốn tin bản nào.'],
        lead:['Tín nhiệm ban '+sign(a.chair),a.chair>0?'Hai phòng còn đang cãi về cách đếm. Ban đã chuyển máy cho bạn để công bố tổng số.':
          'Người ta nhờ bạn điều hành buổi họp. Danh sách khách mời lại được chốt ở một buổi khác.'],
        bloc:['Hậu thuẫn '+a.ally,a.ally>2?'Hộp thư có ba lời chúc mừng. Cuối mỗi thư là tên một người đang chờ được bố trí.':
          'Bạn gọi đúng số từng được dặn cứ gọi bất cứ lúc nào. Thư ký hỏi bạn có lịch hẹn chưa.'],
        local:['Dân tin '+sign(a.trust),a.trust>2?'Quán nước ở chợ giữ giùm bạn một xấp giấy tờ. Chủ quán còn biết hôm nay bạn đi tuyến nào.':
          'Bạn vừa bước vào dãy C, một người đã bật ghi âm trên điện thoại rồi mới mời bạn ngồi.']
      };
      put(...lines[r.path]);
    }
    if(meal)table();else ties();
    if(meal&&group)ties();
    else if(r.echo)put('Dư âm trong kỳ',r.echo[1]);
    else if(r.path&&t%3===1)track();
    else if(span===12)put('Ngoại giao '+a.talk+'/15',a.talk>=10?
      pick('Bạn chưa kịp giới thiệu, người xếp chỗ đã nhớ bạn ngồi bàn nào.','Cả phòng nhờ bạn gọi cuộc điện thoại mà không ai muốn nhận là của mình.'):
      'Bạn đến đúng giờ ghi trên giấy mời. Phần trao đổi quan trọng đã xong từ lúc uống trà.');
    else if(half||keys.includes('H'))work();else family();
    health();
    if(span===12){
      work();
      put('Dự phòng '+a.reserve+' triệu',a.reserve<12?'Khoản dự phòng đã vơi. Bạn lật mặt sau hóa đơn để tính lại khoản phải dành cho tháng tới.':
        a.t<40?'Bạn ghi riêng tiền nhà và tiền ăn. Một lời mời đi xa cũng phải cân nhắc.':
        pick('Tin nhắn ngân hàng đến đúng ngày. Bạn vẫn giữ thói quen ghi từng khoản vào cuốn sổ nhỏ.','Tờ biên lai cũ được dùng làm dấu trang. Khoản từng đắn đo cả tuần giờ nằm gọn trong một dòng.'));
      family();
      if(r.path&&t%3!==1)track();
      else put('Bậc lương '+r.wage+' triệu/năm',[
        'Người ở quầy nghe hết lời phàn nàn. Đến lúc ký duyệt, tập giấy lại được đưa lên tầng trên.',
        'Ba người xin đổi ca cùng lúc. Trên tờ phân công cuối cùng chỉ có một ô cho người chịu trách nhiệm.',
        'Cửa phòng mở từ sớm. Hai tổ mang đến hai bản số liệu, cùng ghi “đã thống nhất”.',
        'Hai phòng gửi lên hai đề xuất trái nhau. Cả hai đều đã viết sẵn dòng “theo ý kiến lãnh đạo”.',
        'Bạn hỏi ai chưa đồng ý. Mọi người quay sang nhìn người ghi biên bản.'
      ][r.rank]);
      if(meal&&!group)ties();else put('Trần sức '+a.limit,a.limit<100?'Cuốn sổ khám dày thêm. Ngày nghỉ bù không thể trả lại những đêm phải đi từng bàn.':'Ô lịch khám định kỳ vẫn để trống. Bạn tranh thủ đi trước khi lịch họp mới được dán lên.');
      put('Năm công tác '+year,year<=5?pick('Ở dãy C, người ta vẫn gọi cả nhà bằng số trên phiếu hẹn.','Người bán nước thuộc giờ đổi ca của quầy tiếp dân hơn cả lịch mở chợ.'):
        a.trust>2?pick('Ở chợ Bến Sậy, một người kéo ghế mời bạn ngồi. Lần này họ mang theo cả giấy tờ của người hàng xóm.',
        'Có người mang tới bản đồ vẽ tay. Trên đó, mấy hộ đã tự đánh dấu lối đi chung cho bạn.',
        'Tổ dân phố xin mượn hội trường. Họ muốn bạn giải thích bảng kê cho cả dãy nghe một lần.'):
        pick('Người ở chợ photo sẵn hai bản trước khi đến quầy. Một bản nộp, một bản xin dấu nhận.',
        'Ở dãy C, người ta truyền tay nhau mẫu đơn đã điền sẵn. Chỉ để trống ngày hẹn lần sau.',
        'Một người cầm giấy hẹn hỏi bảo vệ xem hôm nay quầy có làm việc đúng giờ ghi ở cổng không.'));
    }
    if(r.echo&&meal&&group)put('Dư âm trong kỳ',r.echo[1]);
    else if(half)put('Liên hệ trong phòng',t<=8?
      (a.k>=1?'Khang gọi thẳng cho bạn thay vì nhắn vào nhóm. Chuyện cần nhờ vẫn là phần việc của cậu.':'Khang chuyển lời qua thư ký. Cùng một phòng, tờ giấy phải đi qua ba bàn.'):
      boss+' nhận bản tổng hợp. '+(a.chair>0?'Tên bạn được đọc trước khi cuộc họp chuyển mục.':'Thư ký chỉ đọc tên đơn vị, phần người làm để trong phụ lục.'));
    else oversight();
    const last=r.outcome||(
      e.discipline>r.start.discipline?'Kết luận kiểm tra được ghim vào hồ sơ. Những lời hứa giúp đỡ trước đó không có trong biên bản.':
      r.returned?'Dòng thu hồi trên bảng thanh toán đã có số. Bạn xem lại món tiền từng tưởng là của mình.':
      e.t<24?'Sau khi nhận lương, số dư chưa đủ ba tháng sinh hoạt. Bạn giữ lại cả tờ hóa đơn bữa trưa.':
      pick('Kế toán chốt sổ. Số tiền có thể để dành được khoanh bằng bút chì.','Hết kỳ, tờ lương về đúng hạn. Những giờ ngồi lại sau khi tắt đèn vẫn không có cột nào để ghi.','Bạn gấp bảng lương làm tư. Bên ngoài là tờ phân công mới đã chờ sẵn.'));
    put('Cuối kỳ · còn '+e.t+' triệu',last);
    if(t===1&&r.bonus){
      const lines=[
        ['Ngày nhận sổ','Chị Vân kéo ghế đến cạnh bạn. “Cứ để máy báo trùng. Mình còn cuốn sổ này mà.”'],
        ['Khay hồ sơ',r.bonus.n?'Ba phiếu 12, 15, 17 đã vào đúng ngăn. Sáng hôm sau, bạn tự mở tủ trước khi chị Vân đến.':'Bạn dán nhãn cho từng ngăn. Mép giấy đầu tiên đã bắt đầu quăn.'],
        ['Tan ca',keys.includes('E')?'Đèn phòng đã tắt. Bạn ở lại gõ nốt danh sách cho lớp học buổi tối.':keys.includes('H')?'Học phí hết 3 triệu. Tối về bạn vẽ lại sơ đồ những bàn mà một tờ đơn phải đi qua.':'Trên chuyến xe về nhà, bạn nhận ra mình đã thuộc hết tên người trong phòng.'],
        ['Một dòng lệch',keys.includes('X')?'Bạn dừng ở hai dòng gần giống nhau. Lần này, bạn biết cần dò thêm số điện thoại.':'Khang để một tờ giấy lên bàn. Bạn nhận ra nét chữ của hai người trên cùng một phiếu.'],
        ['Người đứng tên','Khang gửi báo cáo cả tổ. Tên cậu đứng đầu. Bạn lật lại trang có nét bút chì của mình.'],
        ['Cuối tháng sáu','Máy in nhả ra một tờ danh sách. Căn 16C lại xuất hiện hai lần. Bạn gấp tờ giấy, kẹp vào sổ cho sáng mai.']
      ];
      lines[0][1]=[lines[0][1],'Anh Lộc đẩy cuốn sổ họp qua bàn. “Ghi cả tên người chịu trách nhiệm vào nhé.”','Chị Mai đưa bạn một phiếu bị trả. Cả trang kín chữ, riêng ô người sửa còn trống.'][r.choice];
      lines[4][1]=[lines[4][1],'Anh Lộc đọc biên bản bạn viết. Khang ghé tai nhờ bạn ghi hộ cả phần kết luận của cậu.','Bạn gửi lại một phiếu thiếu chữ ký. Chị Mai gật đầu, đẩy thêm một tập sang.'][r.choice];
      lines.forEach(([why,text],i)=>Object.assign(rows[i],{why,text}));
    }else if(r.extra){
      Object.assign(rows[span-2],{why:'Ca ngoài giờ',text:'Bạn gạch ca cuối trên lịch. Phiếu thanh toán ghi thêm '+r.extra+' triệu cho cả kỳ.'});
    }
    if(r.cycle)rows.forEach((row,i)=>{row.routine=r.cycle.months[i]});
    return rows;
  }
  return {stats,title,echo,snap,diff,phases,months,trustKey,side,faction};
})();
if(typeof module!=='undefined')module.exports=Chronicle;
