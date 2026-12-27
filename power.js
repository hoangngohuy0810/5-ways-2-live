'use strict';
// A condensed continuation. Currency is millions of VND. Only closeYears books wages.
const Power = (() => {
  const service=typeof module==='undefined'?Service:require('./game.js');
  const {pay,ranks,investment,priority,add}=service;
  const groups=[['oanh','ngoc'],['nam','phuong'],['dung','vy'],['duc'],['tuan']];
  const contacts=rank=>groups.slice(0,rank+1).flat();
  // At higher ranks other people's promotion bids mirror the player's own past costs.
  const requests={
    queue:{
      review:'Gọi đúng số, viết giấy hẹn',prefer:'Cho chị Oanh chen lượt',
      who:'oanh',affected:'ngoc',amount:priority,title:'Lại sắp hết giờ',
      story:'Chị Oanh quay lại với hồ sơ đổi sạp. Chị xin chen lượt để kịp chuyến hàng. Một hộ vừa bắt xe từ huyện lên đang chờ gọi số.',
      accept:'Chị Oanh về sớm. Hộ ở huyện phải mua thêm một vé xe và gửi đơn tới chị Ngọc.',
      fair:'Bạn giữ đúng thứ tự. Chị Oanh lỡ chuyến hàng, bạn ở lại viết giấy hẹn cho chị.',
      favor:'Bạn giúp chị Oanh trước. Chị hứa đứng về phía bạn khi họp chợ. Hộ ở huyện đòi đối chiếu số.'
    },
    team:{
      review:'Tổ chức sát hạch công khai',prefer:'Đề cử riêng Nam',
      who:'nam',affected:'phuong',amount:service.offerValue(0),title:'Một suất phụ trách tổ',
      story:'Sở mở thêm một tổ lưu động. Nam muốn bạn đề cử cậu thay chị Phương, người đã đến từng hộ suốt mùa mưa.',
      accept:'Nam nhận tổ. Chị Phương bị gạch tên, xin bản sao biên bản và dừng làm thay phần rà sổ của Nam.',
      fair:'Chị Phương đứng đầu buổi sát hạch. Nam ngừng san sẻ ca trực, bạn phải trực bù.',
      favor:'Nam nhận tổ và hứa vận động cho bạn. Chị Phương xin chuyển sang nhóm khác.'
    },
    division:{
      review:'Đi xác minh ba địa chỉ',prefer:'Ký xác nhận cho anh Dũng',
      who:'dung',affected:'vy',amount:service.offerValue(1),title:'Bản nhận xét cuối cùng',
      story:'Phòng Hậu kiểm đang trống ghế trưởng phòng. Anh Dũng nhờ bạn xác nhận đoàn đã đi đủ các hộ. Chị Vy đếm được ba phiếu công tác chưa có chữ ký.',
      accept:'Anh Dũng được bổ nhiệm. Chị Vy phải giải trình ba phiếu thay đoàn và giữ bản sao.',
      fair:'Bạn đi lại ba địa chỉ cùng chị Vy. Đợt bổ nhiệm bị hoãn, anh Dũng rút người hỗ trợ phòng bạn.',
      favor:'Anh Dũng có đủ chữ ký và hứa cho mượn người. Chị Vy phải tự gánh phần quyết toán.'
    },
    market:{
      review:'Đến chợ đối chiếu danh sách',prefer:'Đổi vị trí cho ba hộ',
      who:'oanh',affected:'phuong',amount:9,title:'Một ô trống ở chợ',
      story:'Chị Oanh gom tiền của ba hộ xin đổi vị trí trên danh sách hỗ trợ. Chị Phương đã niêm yết thứ tự ở cổng chợ.',
      accept:'Ba quầy được đổi vị trí. Những người bị đẩy xuống cuối danh sách kéo đến tìm chị Phương.',
      fair:'Bạn ra chợ giải thích từng trường hợp. Ba hộ vẫn phải chuyển sạp, chị Phương giữ được lời với dân.',
      favor:'Ba hộ được ưu tiên, hứa ủng hộ bạn. Chị Phương bị cả dãy chợ chất vấn.'
    },
    deputy:{
      review:'Đọc hết nhận xét của các tổ',prefer:'Chỉ giới thiệu anh Đức',
      who:'duc',affected:'dung',amount:service.offerValue(2),title:'Phiếu giới thiệu',
      story:'Một đơn vị bạn cần phó giám đốc. Anh Đức muốn bạn đề cử riêng anh và bỏ qua vòng lấy ý kiến của các tổ. Anh Dũng đang giữ tập nhận xét.',
      accept:'Anh Đức nhận chức ở đơn vị bạn. Anh Dũng gửi cả tập nhận xét chưa mở cho đoàn kiểm tra.',
      fair:'Bạn đọc hết nhận xét trong hai đêm. Hội đồng mở lại danh sách, anh Đức không còn là ứng viên duy nhất.',
      favor:'Anh Đức nhận chức và hứa một phiếu sau này. Các tổ yêu cầu giải thích vì sao ý kiến của họ bị bỏ qua.'
    },
    site:{
      review:'Hoãn tạm ứng, tìm hai hộ',prefer:'Cho đội thi công tạm ứng',
      who:'vy',affected:'phuong',amount:45,title:'Khoản tạm ứng',
      story:'Chị Vy chuyển lời của đội thi công. Họ muốn bạn duyệt tạm ứng khi danh sách tái định cư còn thiếu. Chị Phương vừa tìm thấy hai hộ ở cuối bãi.',
      accept:'Đội thi công có tiền. Hai hộ chưa được bố trí chỗ ở, chị Phương gửi lại danh sách có ngày nhận.',
      fair:'Bạn hoãn giải ngân, đi xác minh hai hộ. Đội thợ phải đợi thêm một kỳ lương.',
      favor:'Bạn duyệt trước để giữ quan hệ với đội thi công. Chị Vy phải chịu trách nhiệm về hai hồ sơ thiếu.'
    },
    director:{
      review:'Nghe cả hai đề án',prefer:'Hứa bỏ phiếu cho anh Đức',
      who:'duc',affected:'ngoc',amount:service.offerValue(3),title:'Lá phiếu của giám đốc',
      story:'Anh Đức đang là phó giám đốc ở đơn vị bạn. Một ghế giám đốc sắp trống. Anh muốn bạn ủng hộ trong hội đồng liên ngành trước khi nghe ứng viên còn lại.',
      accept:'Ý kiến của bạn quyết định kết quả. Người mất suất yêu cầu chị Ngọc xem lại biên bản.',
      fair:'Bạn dành hai ngày nghe cả hai đề án. Anh Đức mất lợi thế và rút lời hứa hỗ trợ nhân sự.',
      favor:'Anh Đức có ghế mới và hứa hậu thuẫn bạn. Chị Ngọc nhận đơn của ứng viên bị loại.'
    },
    contract:{
      review:'Chờ sửa xong đường nước',prefer:'Ký nghiệm thu sớm',
      who:'tuan',affected:'vy',amount:900,title:'Khu nhà chưa có nước',
      story:'Anh Tuấn mời bạn ký nghiệm thu để kịp giải ngân cuối năm. Ở dãy C, vòi nước vẫn khô. Chị Vy chưa dám ký xác nhận.',
      accept:'Nhà thầu được thanh toán. Các hộ phải mua nước từng can. Chị Vy từ chối ký và lưu biên bản hiện trường.',
      fair:'Bạn yêu cầu sửa đường nước rồi mới ký. Cư dân phải chờ thêm, bạn mất hai cuối tuần.',
      favor:'Anh Tuấn hứa hỗ trợ dự án kế tiếp. Các hộ phải tự mua nước, còn chị Vy bị buộc giải trình.'
    },
    appeal:{
      review:'Rà lại hồ sơ tồn',prefer:'Xếp nhóm chị Oanh lên đầu',
      who:'oanh',affected:'vy',amount:24,title:'Buổi tiếp dân cuối năm',
      story:'Chị Oanh đại diện một nhóm hộ kinh doanh xin giải quyết bồi thường trước. Nếu bạn đồng ý, chị Vy phải gác hồ sơ của những hộ đã chờ từ đầu năm.',
      accept:'Nhóm của chị Oanh nhận tiền trước Tết. Những hộ bị chậm cùng ký đơn gửi đoàn thanh tra.',
      fair:'Bạn rà từng hồ sơ tồn với chị Vy. Không hộ nào được vượt lượt, buổi tiếp dân kéo dài tới tối.',
      favor:'Nhóm của chị Oanh lên tiếng ủng hộ bạn tại cuộc họp. Chị Vy phải xin lỗi những hộ chưa được nhận tiền.'
    }
  };
  const agenda=[['queue'],['team'],['division','market'],['deputy','site'],['director','contract','appeal']];
  function start(rank,history){
    const prior=history?.at(-1);
    if(history){
      if(history.length!==8||!prior.verdict)throw new Error('Cần chốt đủ chương 1');
      rank=Number(prior.verdict.result==='won');
    }
    if(!Number.isInteger(rank)||!agenda[rank])throw new RangeError('Sai chức vụ');
    const sheet=prior?{...prior.after}:{...service.initial(),t:90,n:56+rank*6,g:36+rank*9};
    if(!prior)sheet.net={...sheet.net,talk:11,read:7,ties:{van:3,mai:2,loc:2,phuong:2}};
    const inherited=service.exposure(history||[]);
    const {received,spent}=inherited;
    const oldCase=prior?.verdict.blocked;
    const base={rank,sheet,opening:sheet.t,initialRank:rank,career:!!history,inherited,
      risk:2*Number(!!received)+Number(!!spent)+Number(!!oldCase),
      backing:prior?Math.max(0,Number(sheet.l>=2)+Number(sheet.m>=2)-Number(sheet.k<=-2)):0,
      received,spent,returned:0,unsettled:received,paid:spent,oldCase,
      hosting:0,wages:0,years:0,log:[],decisions:{},phase:'offer',index:0,stopped:false};
    return nextTerm(base);
  }
  function nextTerm(s){
    return {...s,dinner:null,phase:'offer',index:0,annual:0,stopped:false,termStart:s.years};
  }
  const item=s=>agenda[s.rank][s.index];
  function offer(s){
    const key=item(s),data=requests[key];
    const precedent=(s.paid===data.amount || (s.rank===1 && s.inherited.spent===data.amount)) && s.rank>0 && !s.index;
    let echo=precedent?'Bạn từng chi đúng số này để được ưu ái. Giờ bạn ngồi ở phía bên kia bàn.':'';
    if(s.rank===0 && s.inherited.received)echo='Chị Oanh nhắc lại lần bạn nhận tiền ở quầy số 41.';
    if(key==='director' && ['accept','favor'].includes(s.decisions.deputy))echo='Năm năm trước, chính bạn đã giới thiệu anh Đức làm phó giám đốc.';
    if(data.who==='oanh' && s.decisions.market==='accept')echo='Chị Oanh nhắc lại 9 triệu đổi vị trí ở chợ.';
    if(key==='division' && s.decisions.team){
      echo+=(echo?' ':'')+(s.decisions.team==='fair'?'Chị Phương nhớ lần bạn tổ chức sát hạch. Chị sẵn sàng đi cùng bạn.':
        'Nam đã nhận tổ nhưng để tồn ba phiếu. Chị Phương giữ bản sao từ ngày bị gạch tên. Giúp anh Dũng sẽ thêm 1 rủi ro.');
    }
    if(key==='contract' && s.decisions.site==='fair'){
      return {...data,amount:0,echo:'Bạn từng hoãn tạm ứng để kiểm tra hai hộ. Lần này anh Tuấn chỉ dám nhờ ký sớm.'};
    }
    return {...data,echo};
  }
  // Sample a single dinner per term in the condensed mode.
  const sampleTurn=rank=>[2,11,27,35,41][rank];
  function invite(s){
    if(s.dinner||s.phase!=='offer'||s.index)return null;
    return service.office.event(sampleTurn(s.rank),s.rank,s.sheet.net);
  }
  function dine(s,id){
    const invitation=invite(s);
    if(!invitation)throw new Error('Bữa cơm đã kết thúc');
    const {sheet,receipt}=service.office.attend(s.sheet,invitation,id,add);
    return {...s,sheet,hosting:s.hosting+(receipt.cost||0),dinner:receipt,
      backing:Math.max(0,s.backing+(receipt.ally||0))};
  }
  function assessment(s,paid=false){
    const ballot=service.office.score(s.sheet,{paid,backing:s.backing,penalty:s.risk*2});
    const needed=[43,49,54,58][s.rank];
    const support=service.network(s.rank,s.sheet,s.backing,s.verified||0);
    return {...ballot,needed,support,blocked:s.stopped||service.missing(s.sheet,s.rank).length>0||s.risk>=6};
  }
  const missingRecords=s=>Number(item(s)==='division' && ['accept','favor'].includes(s.decisions.team));
  const fairCost=s=>item(s)==='division' && s.decisions.team==='fair'?2:6;
  function choices(s){
    if(s.phase==='offer'){
      const {amount,review,prefer}=offer(s);
      const cost=fairCost(s),extra=missingRecords(s);
      const list=[
        ['fair',review,'−'+cost+' sức · +5 thành tích'+(s.backing?' · −1 hậu thuẫn':'')],
        ['favor',prefer,(amount?'Không lấy tiền · ':'')+'+2 hậu thuẫn · −3 thành tích · +'+(1+extra)+' rủi ro']
      ];
      if(amount)list.push(['accept','Nhận '+amount+' triệu và đồng ý','+1 hậu thuẫn · −2 thành tích · +'+(2+extra)+' rủi ro']);
      return list;
    }
    if(s.phase==='audit'){
      if(!s.risk)return [
        ['verify','Đứng ra đối chất','−5 sức · +8 thành tích · +4 năng lực'],
        ['rest','Bàn giao hồ sơ, xin nghỉ','+6 sức · −3 thành tích · đồng đội phải ở lại']
      ];
      const list=[
        ['report',s.unsettled?'Khai báo, nộp lại '+s.unsettled+' triệu':'Chủ động khai báo','Xóa rủi ro tồn · −6 thành tích'+(s.backing?' · −'+Math.min(s.backing,2)+' hậu thuẫn':'')],
        ['contest','Để đoàn tự xác minh',s.risk>=3?'Bị thu hồi tiền đang giữ, dừng xét chức':'−8 sức · −3 thành tích · còn rủi ro']
      ];
      if(s.backing>=2)list.push(['call','Nhờ người đã mang ơn','−2 hậu thuẫn · giữ tiền · +1 rủi ro kéo dài']);
      return list;
    }
    if(s.phase==='vacancy'){
      const {score,needed,blocked,support}=assessment(s);
      const {cost}=support;
      const list=[['stay','Giữ công việc hiện tại','+8 sức · nhường cơ hội lần này']];
      if(!blocked){
        if(!support.gap)list.unshift(['apply','Trình hồ sơ công khai','−4 sức · '+(score>needed+4?'Có người ủng hộ':score<needed-4?'Còn ít phiếu':'Phiếu sít sao')]);
        if(cost&&s.sheet.t>=cost)list.push(['pay','Chi '+cost+' triệu để được ưu ái','+1 rủi ro · mất tiền kể cả khi trượt']);
      }
      return list;
    }
    if(s.phase==='promoted')return [['next','Nhận nhiệm vụ mới','Bắt đầu 5 năm tiếp theo']];
    return [];
  }

  function choose(s,action){
    const option=choices(s).find(([id])=>id===action);
    if(!option)throw new Error('Lựa chọn không khả dụng');
    if(action==='next')return nextTerm({...s,rank:s.rank+1});
    const x={...s,decisions:{...s.decisions}};
    let message='',actor,other,amount=0;
    const change=delta=>{x.sheet=add(x.sheet,delta)};
    const closeYears=count=>{
      const t=sampleTurn(s.rank);
      x.sheet=service.office.routine(x.sheet,t,s.rank,count*12,add).sheet;
      x.years+=count;
      x.wages+=count*pay[s.rank];
      change({t:count*service.savings(s.rank)});
    };
    const repay=()=>{
      amount=-x.unsettled;
      change({t:amount});
      x.returned+=x.unsettled;
      x.unsettled=0;
    };
    if(s.phase==='offer'){
      const deal=offer(s);
      actor=deal.who;other=deal.affected;
      message=deal[action];
      if(s.index===0&&s.dinner?.favor){
        x.risk+=2;
        message+=' Thư ký trình hồ sơ đã chen lên đầu hàng vì cái gật đầu của bạn. Rủi ro +2.';
      }
      x.sheet={...s.sheet,net:service.office.contact(s.sheet.net,action==='fair'?other:actor,2,1,action==='fair'?1:0)};
      x.decisions[item(s)]=action;
      if(action==='accept'){
        amount=deal.amount;
        x.received+=amount;
        x.unsettled+=amount;
        x.annual+=amount;
        x.risk+=2+missingRecords(s);x.backing++;
        change({t:amount,g:-2});
      }else if(action==='favor'){
        x.risk+=1+missingRecords(s);x.backing+=2;
        change({g:-3});
      }else{
        x.backing=Math.max(0,x.backing-1);
        change({s:-fairCost(s),g:5});
      }
      if(++x.index===agenda[x.rank].length){
        closeYears(1);
        x.phase='audit';
      }
    }else if(s.phase==='audit'){
      actor='ngoc';
      if(action==='report'){
        repay();
        x.backing=Math.max(0,x.backing-2);x.risk=0;
        change({g:-6});
        message='Chị Ngọc ghi nhận việc tự khai. Hồ sơ bị ảnh hưởng được xét lại.'+(s.backing?' Người từng nhờ bạn rút lời ủng hộ.':'');
      }else if(action==='contest'&&s.risk>=3){
        repay();
        x.stopped=true;
        change({g:-15,s:-10});
        message='Đoàn xác nhận sai phạm, yêu cầu thu hồi tiền và dừng xét chức. Biên bản đi cùng hồ sơ bàn giao.';
      }else if(action==='contest'){
        change({s:-8,g:-3});
        message='Đoàn chưa đủ căn cứ kết luận. Tiền vẫn ở trong tay bạn, hồ sơ được giữ cho lần đối chiếu sau.';
      }else if(action==='call'){
        x.risk++;x.backing-=2;
        message='Nhóm ủng hộ lên tiếng bảo lãnh. Chị Ngọc ghi tên họ vào biên bản. Lần tới họ sẽ không đứng ra miễn phí.';
      }else if(action==='verify'){
        change({s:-5,g:8,n:4});
        message='Bạn ở lại ba buổi cùng đoàn. Các giấy hẹn khớp với sổ, biên bản ghi rõ phần việc của bạn.';
      }else{
        change({s:6,g:-3});
        message='Bạn có một kỳ nghỉ. Người trực thay nhận phần ghi công trong báo cáo.';
      }
      x.paid=0;x.oldCase=false;
      closeYears(4);
      // Regular downtime in the four compressed years.
      change({s:12,n:5,g:4});
      if(action==='verify')x.verified=(x.verified||0)+3;
      x.phase=x.rank===4?'end':'vacancy';
    }else{
      const {score,needed}=assessment(s,action==='pay');
      if(action==='pay'){
        x.paid=assessment(s).support.cost;
        amount=-x.paid;
        change({t:amount});
        x.spent+=x.paid;x.risk++;
      }
      if(action==='stay')change({s:8});
      if(action==='apply')change({s:-4});
      const won=action!=='stay' && score>=needed;
      x.phase=won?'promoted':'end';
      message=won?'Bạn được bổ nhiệm làm '+ranks[x.rank+1].toLowerCase()+'. Lương mới có hiệu lực từ năm sau.':
        action==='stay'?'Người khác nhận chức. Bạn giữ vị trí cũ và có thời gian nghỉ.':
        'Hội đồng chọn một ứng viên khác.'+(amount?' Khoản đã chi không được hoàn lại.':'');
    }
    x.log=[...s.log,{rank:s.rank,year:s.termStart+({offer:1,audit:2,vacancy:5})[s.phase],
      actor,other,label:option[1],message,amount,action,phase:s.phase}];
    return x;
  }
  return {start,choose,choices,offer,invite,dine,assessment,agenda,contacts};
})();
if(typeof module!=='undefined')module.exports=Power;
