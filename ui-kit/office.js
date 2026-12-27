'use strict';
// Named contacts, after-hours invitations, and the nomination register of Nam Vân.
const Office=(()=>{
  const people={loc:'Anh Lộc',mai:'Chị Mai',van:'Chị Vân',khang:'Khang',phuong:'Chị Phương',
    duy:'Anh Duy',an:'Chị An',ha:'Chị Hà',lam:'Anh Lâm',quynh:'Chị Quỳnh',phuc:'Anh Phúc',
    dung:'Anh Dũng',vy:'Chị Vy',duc:'Anh Đức',nam:'Nam',tuan:'Anh Tuấn',yen:'Yến',oanh:'Chị Oanh',ngoc:'Chị Ngọc',sister:'Chị gái'};
  const chairs=['loc','mai','duy','an','ha','lam','quynh','phuc'];
  const chief=t=>chairs[Math.floor(t/8)];
  const name=id=>people[id];
  const clamp=(v,hi)=>Math.max(0,Math.min(hi,v));
  const initial=()=>({ties:{},talk:2,read:1,wear:0,rounds:0,spent:0,late:0,favors:0,flattery:0});
  function contact(net,who,points=1,talk=0,read=0){
    const ties={...net.ties};
    if(who){
      ties[who]=clamp((ties[who]||0)+points,4);
      if(!ties[who])delete ties[who];
    }
    return {...net,ties,talk:clamp(net.talk+talk,15),read:clamp(net.read+read,10)};
  }
  function fade(net){
    return Object.keys(net.ties).reduce((n,k)=>contact(n,k,-1),net);
  }
  function open(sheet,t,keys){
    let net=sheet.net;
    if(t>9&&t%8===1)net=fade(net);
    for(const k of keys){
      if(k==='L'||k==='M'||k==='B')net=contact(net,k==='M'?'mai':chief(t),2,1);
      if(k==='V')net=contact(net,t>=49?'yen':'phuong',1,1,1);
    }
    return {...sheet,net};
  }
  function first(sheet,t,id){
    const [who,talk,read]=[
      [['van',0,1],['loc',2,0],['mai',1,1]],
      [['khang',1,0],['van',1,2],[null,0,0]],
      [['mai',1,1],['loc',2,0],['van',1,1],['loc',1,0]],
      [['loc',2,0],['mai',1,2],['van',0,1]],
      [[null,0,1],['khang',2,0],['van',1,1]],
      [['mai',0,1],['van',1,1],['khang',1,0],['mai',1,1]],
      [['loc',2,0],['mai',2,1],[null,0,0],['van',0,2]],
      [[null,0,0],[null,0,0],[null,0,0]]
    ][t-1][id];
    return {...sheet,net:contact(sheet.net,who,1,talk,read)};
  }
  const weights={work:30,talk:15,reach:10,keep:10,read:10,backing:10,cash:15};
  const labels={work:'Chuyên môn',talk:'Ngoại giao',reach:'Mở quan hệ',keep:'Giữ quan hệ',read:'Phán đoán',backing:'Hậu thuẫn',cash:'Tiền bạc'};
  function score(sheet,{backing=0,proof=0,paid=false,penalty=0}={}){
    const net=sheet.net,links=Object.values(net.ties);
    const parts={
      work:Math.round((18*sheet.n+12*sheet.g)/100),talk:net.talk,
      reach:Math.min(10,links.length*2),keep:Math.min(10,links.reduce((a,b)=>a+b-1,0)),
      read:Math.min(10,net.read+proof),backing:clamp(backing,10),
      cash:paid?15:Math.min(5,Math.floor(net.spent/2))
    };
    return {parts,penalty,score:Math.max(0,Object.values(parts).reduce((a,b)=>a+b,0)-penalty)};
  }
  // A nomination consumes that particular signer's opportunity, even if it fails.
  function nomination(t,seat,won,paid=false){
    const rival=seat===1?(t===8?'khang':'nam'):seat===2?'dung':seat===3?'duc':'khang';
    return {t,boss:chief(t),seat,rival,won,paid};
  }
  const returning=s=>s.breaks?.at(-1);
  const waiting=s=>returning(s)?.bossNow===chief(s.turn);
  function pivot(s){
    const old=s.nominations.findLast(n=>n.seat===s.rank&&n.won);
    const bossNow=chief(s.turn),seat=s.rank;
    const boss=old?.boss||bossNow,rival=old?.rival||'phuong';
    const step=[20,28,36].indexOf(s.turn);
    const cash=[24,60,108][step]+18*s.changes+[0,18,54,96,168][seat];
    const health=[8,15,22][step]+seat*2;
    return {t:s.turn,boss,bossNow,seat,rival,cash,health,paid:!!old?.paid,
      next:s.turn+4,settlement:null};
  }
  function objection(s){
    const b=returning(s);
    if(!b||s.turn!==b.next)return '';
    const newBoss=chief(s.turn);
    if(b.settlement==='repair'||(s.sheet.net.ties[newBoss]||0)>=2)return '';
    return name(b.rival)+' chưa rút kiến nghị. '+name(newBoss)+' chưa nhận đứng tên cho bạn';
  }
  const guest={
    2:['Bữa cơm tự nguyện','loc','Anh Lộc bảo phòng không có lệ ép rượu. Khang xếp ba chiếc ly trước mặt bạn. “Đúng rồi, mình tự nguyện từng ly.”'],
    5:['Tiền chia đều','khang','Khang đến lúc cả bàn gọi món, đi lúc gọi hóa đơn. Phần của cậu được chia cho những người còn ngồi.'],
    7:['Chiếc ghế bỏ trống','mai','Anh Lộc ngồi đầu bàn. Tập hồ sơ xét tổ lại nằm trên chiếc ghế trống bên cạnh chị Mai. Chị chỉ gọi một chai nước.'],
    11:['Liên hoan tiết kiệm','phuong','Giấy mời ghi “gọn nhẹ”. Chị Phương tính tiền một buổi bằng cả tuần cơm trưa. “Hôm nay ai trực thay mình nhỉ?”'],
    15:['Một cái bắt tay sớm','duy','Anh Duy sắp nhận ban. Cả bàn hỏi anh uống gì. Anh hỏi ai đang giữ danh sách người trực đêm.'],
    19:['Bàn người nhà','dung','Anh Dũng giới thiệu ba người cháu. Cả ba đều đã làm ở Sở. Người duy nhất phải tự giới thiệu là bạn.'],
    23:['Bữa chia tay anh Duy','an','Bánh ghi tên anh Duy. Tất cả ghế ở bàn chị An đã có túi xách giữ chỗ. Chị nhờ bạn tìm tờ bảo lưu.'],
    27:['Một người vắng mặt','vy','Kế toán nhắc khách mời chỉ có mười người. Mười một người đồng loạt chỉ vào cái ghế trống.'],
    31:['Chị Hà không uống','ha','Chị Hà báo mai đi cơ sở lúc sáu giờ. Ba người xin ngồi chung xe. Chưa ai hỏi chị muốn gặp hộ nào.'],
    35:['Bản sao hóa đơn','duc','Anh Đức hỏi bạn còn giữ tờ thanh toán cũ không. Nửa bàn bảo nhớ rất rõ. Nửa kia bỗng có điện thoại.'],
    39:['Mừng người sắp tới','lam','Bài phát biểu cảm ơn người cũ chưa xong. Anh phục vụ đã xoay tấm biển tên sang phía anh Lâm.'],
    41:['Thực đơn hai mặt','vy','Một mặt ghi tên món. Mặt kia là danh sách đơn vị đang chờ nghiệm thu. Chị Vy úp tờ giấy xuống.'],
    43:['Họp mặt Bến Sậy','phuong','Chị Phương mang ảnh các hộ đến. Người xếp bàn đề nghị để ảnh bên ngoài, sợ khách ăn mất ngon.'],
    47:['Ai đặt chỗ?','quynh','Chị Quỳnh hỏi sao buổi tri ân người đi lại có sáu bài phát biểu dành cho người đến.'],
    49:['Chỗ ngồi của Yến','yen','Yến hỏi có được về sớm để học thi. Người ngồi cạnh cười. “Đang thi đấy, em.”'],
    51:['Hai tấm danh thiếp','khang','Khang giới thiệu bạn với một người quen. Mười phút sau, cậu giới thiệu lại chính người ấy bằng chức mới.'],
    53:['Bạn cũ','khang','Khang mang tấm ảnh những ngày đầu, rồi hỏi nhỏ dạo này ai ký giấy điều động.'],
    55:['Bàn giao chỗ ngồi','phuc','Anh Phúc chưa nhận ban. Mọi người đã dạt sang hai bên để anh có thể tự do chọn đúng ghế đầu bàn.'],
    57:['Tiệc tất niên cuối','yen','Yến tìm mãi không thấy tên bạn trên sơ đồ chỗ ngồi. Bên tổ chức đã dùng danh sách năm sau.']
  };
  const invitations=Object.keys(guest).map(Number);
  function event(t,rank,net,breach,classic=false){
    if(breach&&breach.t+1===t){
      const a=name(breach.boss),b=name(breach.rival);
      return {title:'Một chữ ký, ba người',image:'petition',who:breach.rival,
        text:a+' phải giải trình vì đã chọn bạn. '+b+' đặt lá đơn lên bàn. '+(breach.seat?
          '“Lúc tôi trượt, các anh chị bảo chưa có ghế. Hôm nay ghế có rồi, sao lại bảo hết đợt?”':
          '“Hồi ấy tôi xin đi, các anh chị bảo có người rồi. Hôm nay người ấy xin về, các anh chị lại gọi tôi đi dọn nốt.”'),
        options:[
          {id:'repair',label:'Ký nhận phần mình, trả lại lượt cho người bị gạt',hint:'−6 sức · −5 thành tích · gỡ kiến nghị',s:6,g:-5,read:1,
            result:b+' nhận một lượt trình bày trước hội đồng mới và rút kiến nghị. '+a+' vẫn mất quyền giới thiệu lại bạn.'},
          {id:'lobby',label:'Tìm người nối chuyện với ban sắp tới',hint:'−8 triệu · −3 sức · +1 rủi ro',cost:8,s:3,risk:1,links:[[chief(breach.next),2]],talk:1,
            result:'Bạn có cuộc hẹn với '+name(chief(breach.next))+'. '+b+' giữ lá đơn. '+a+' nhận cả phần trách nhiệm bạn bỏ lại.'},
          {id:'pass',label:'Để người ký quyết định tự trả lời',hint:'Khó dự xét nếu chưa có người mới đứng tên · +2 rủi ro',risk:2,
            result:a+' phải đọc lại lời khen năm ấy. '+b+' yêu cầu đưa cả hai bản vào đợt xét sau.'}
        ]};
    }
    if(!guest[t])return null;
    const [title,who,text]=guest[t],boss=chief(t);
    if(rank===4){
      const jokes=[
        ['Bốn ấm trà, một chiếc chén','Bạn nói trà hơi nhạt. Bốn người cùng đứng dậy nhận khuyết điểm. Người thứ năm tranh thủ đẩy sang một tập hồ sơ.'],
        ['Ý kiến rất sâu sắc','Bạn vừa hỏi mấy giờ. Thư ký đã ghi vào biên bản “Giám đốc chỉ đạo phải coi trọng thời gian”.'],
        ['Người không cần nâng ly','Cả bàn nâng cốc chúc bạn giữ gìn sức khỏe. Người rót nước cúi xuống hỏi nhỏ có thể gửi tên một đứa cháu không.'],
        ['Một câu nói vui','Bạn đùa quán này nên mở thêm chi nhánh. Anh Tuấn nhờ thư ký ghi lại làm chủ trương.']
      ][Math.floor(t/2)%4];
      return {title:jokes[0],text:jokes[1]+' Không ai mời bạn uống rượu nữa.',image:'flattery',who,
        options:[
          {id:'nod',label:'Gật đầu cho qua bữa',hint:'Thêm hậu thuẫn · nợ một lời hứa',links:[[who,3]],ally:2,favor:1,
            result:'Bạn tưởng mình vừa khen món cá. Sáng mai họ sẽ nói là bạn đã đồng ý.'},
          {id:'probe',label:'Mời người ít nói nhất phản biện',hint:'−2 sức · +2 phán đoán · −1 hậu thuẫn',s:2,read:2,ally:-1,links:[['vy',2]],
            result:'Chị Vy đọc phần chi phí bị bỏ khỏi báo cáo. Lần đầu tiên trong tối nay, mọi người ăn trong yên lặng.'},
          {id:'pass',label:'Trả lại hồ sơ, đề nghị nộp ở quầy',hint:'−2 hậu thuẫn · +1 dân tin',ally:-2,trust:1,
            result:'Người vừa khen bạn gần dân xin phép sang bàn khác. Hóa ra bên ấy cũng có một giám đốc.'}
        ]};
    }
    if(!classic)return drinks(t,rank,net,title,who,text);
    const friend=Object.keys(net.ties).filter(id=>id!==who&&id!==boss).sort((a,b)=>net.ties[a]-net.ties[b])[0];
    // Version 5 saves applied these four options before the work decision.
    const health=[4,7,11,16][rank],wear=rank+1,cost=[1,2,4,7][rank];
    const pressure=['Một vòng chào phòng.','Bạn phải đi từng bàn thay mặt tổ.','Mỗi tổ mời trưởng phòng một ly riêng.','Giám đốc vừa đặt chén xuống. Bạn được nhờ uống thay cả đoàn.'][rank];
    const options=[
      {id:'toast',label:['Uống hết vòng chào phòng','Đi hết các bàn của tổ','Đáp lễ từng tổ','Uống thay giám đốc'][rank],
        hint:'−'+cost+' triệu · −'+health+' sức · −'+wear+' trần sức · +3 ngoại giao',
        s:health,cost,wear,talk:3,links:[[who,2],[who===boss?'khang':boss,2]],
        result:['Được khen “hòa đồng”. Sáng hôm sau, bạn vừa đọc vừa lấy tay che ánh đèn.',
          'Tên bạn vào nhóm liên lạc. Đến sáng, bạn phải hỏi lại tối qua đã nhận việc gì.',
          'Cả phòng nhớ bạn đã ghé từng bàn. Bạn chỉ nhớ đã gọi ba lần mới có xe về.',
          'Giám đốc về sớm để giữ sức. Sáng sau bạn được giao soạn bài phát biểu về sức khỏe cán bộ.'][rank]},
      {id:'tea',label:'Giữ chén trà, nghe chuyện cuối bàn',hint:'−2 sức · +1 ngoại giao · +2 phán đoán',s:2,talk:1,read:2,links:[[who,1]],
        result:name(who)+' ở lại sau bữa. Bạn biết ai thực sự đọc hồ sơ và ai chỉ đến để chụp ảnh.'},
      {id:'host',label:friend?'Mời riêng '+name(friend)+' sau bữa':'Chủ động lo phần thanh toán',
        hint:'−'+(cost*2+1)+' triệu · −3 sức · nối lại quan hệ',cost:cost*2+1,s:3,talk:2,links:[[friend||boss,3],[who,1]],
        result:name(friend||boss)+' nhớ ai đã ở lại trả tiền. Trong ảnh tổng kết, bạn khuất sau quầy thu ngân.'},
      {id:'pass',label:'Xin phép về đúng giờ',hint:'Không mất tiền hay sức · xa dần người mời',links:[[who,-1]],
        result:'Bạn về kịp bữa cơm. Sáng mai đồng nghiệp nói “Tối qua mọi người thống nhất rồi, chắc quên báo bạn”.'}
    ];
    return {title,text:text+' '+pressure,image:rank>=2||t===5?'bill':'toast',who,options};
  }

  const drinkNames={tea:'Không uống',sip:'Uống vừa',toast:'Uống tới bến'};
  // Heavy evenings become more costly when repeated. Below 70, slow the
  // permanent loss so recovery remains useful even in a 36-year career.
  function wearCost(net,rank){
    const points=4+rank+(net.habit?.id==='toast'?2:0);
    return Math.max(0,Math.min(60-net.wear,net.wear>=30?Math.floor(points/2):points));
  }
  function drinks(t,rank,net,title,who,text){
    const boss=chief(t),last=net.habit,repeat=last?.streak>=2;
    const colleague=who===boss?'van':who;
    const options=[];
    if(!last||last.id==='tea'){
      options.push({id:'tea',label:drinkNames.tea,read:1,links:repeat?[[colleague,1]]:[],
        hint:last?'Ngồi cùng '+name(colleague)+' bên ấm trà.':'Nhấp trà, nghe chuyện cuối bàn.',
        result:last?name(colleague)+' chừa sẵn một ghế bên ấm trà. Trên bàn bạn không còn chén rượu.':
          'Bạn đổi chén lấy tách trà. Sáng ra, cả phòng hỏi bạn tối qua ai đã hứa việc gì.'});
    }
    const stepDown=last?.id==='toast'&&repeat;
    options.push({id:'sip',label:drinkNames.sip,talk:1,links:stepDown?[[boss,-1]]:[],
      hint:stepDown?'Xin rút khỏi nhóm tiếp khách.':'Chào một ly rồi dừng.',
      result:stepDown?name(boss)+' chuyển lịch tiếp khách cho đồng nghiệp. Bạn về sớm lần đầu sau nhiều bữa.':
        last?.id==='sip'?'Vừa hết một ly, bạn úp chén. Người ngồi cạnh đã quen, chuyền chai sang bàn khác.':
        'Bạn dừng ở một ly. Từ hôm ấy, tháng nào phòng cũng để sẵn một chỗ cho bạn.'});
    if(!(last?.id==='tea'&&repeat)){
      options.push({id:'toast',label:drinkNames.toast,s:2,cost:[1,2,4,7][rank],wear:wearCost(net,rank),
        talk:2,links:[[colleague,1]],hint:'Đi hết vòng cùng '+name(colleague)+'.',
        result:last?.id==='toast'?name(boss)+' xếp bạn vào nhóm tiếp khách hằng tháng. Muốn rút, bạn phải tìm người thay.':
          'Bạn đi hết lượt bàn. Sáng hôm sau, mắt còn cay, bạn thấy tên mình trong lịch tiếp khách của ban.'});
    }
    return {t,rank,title,text,image:rank>=2||t===5?'bill':'toast',who,boss,drinks:true,previous:last,options};
  }
  // Accrue one contact point in twelfths. Never transfer partial credit to a new chair.
  function habit(net,id){
    const old=net.habit;
    return {id,streak:old?.id===id?old.streak+1:1,boss:old?.boss,credit:old?.credit||0,fatigue:old?.fatigue||0};
  }
  function routine(base,t,rank,span,add){
    const h=base.net.habit;
    if(!h||rank===4)return {sheet:base,cycle:null};
    const {id,streak}=h,boss=chief(t);
    const usual=id==='toast'?(streak>=2?3:2):id==='sip'?1:0;
    const rate=!base.net.culture?usual:boss==='ha'?(id==='tea'?1:0):
      boss==='mai'&&id==='toast'?0:boss==='lam'&&id==='sip'?2:usual;
    const interval=id==='toast'?2:id==='sip'?(streak>=2?6:3):0;
    let credit=h.boss===boss?h.credit:0,health=base.s,net=base.net,fatigue=h.fatigue;
    // Every month contributes sixths of a health point, even in partial periods.
    const months=[];
    for(let i=1;i<=span;i++){
      if(interval)fatigue+=6/interval;
      const loss=fatigue>=6&&health>0?1:0;
      fatigue%=6;
      health-=loss;
      const old=net.ties[boss]||0;
      credit=old===4?0:credit+rate;
      const gain=credit>=12?1:0;
      if(gain){
        net=contact(net,boss,1);
        credit=old===3?0:credit-12;
      }
      months.push({loss,gain,credit,level:old+gain});
    }
    const sheet=add({...base,net:{...net,habit:{...h,boss,credit,fatigue}}},{s:health-base.s});
    return {sheet,cycle:{id,streak,boss,rate,interval,months}};
  }
  function attend(base,inv,id,add,oldHealth=false){
    if(!inv){
      if(id&&id!=='pass')throw new Error('Không có lời mời');
      return {sheet:base,receipt:null};
    }
    if(inv.drinks){
      if(id==null)return {sheet:base,receipt:null};
      if(inv.previous!==base.net.habit)inv=drinks(inv.t,inv.rank,base.net,inv.title,inv.who,inv.text);
    }
    let o=inv.options.find(a=>a.id===(id??'pass'));
    if(oldHealth&&inv.drinks&&o?.id==='toast')o={...o,wear:inv.rank+1};
    if(!o||base.t<(o.cost||0))throw new Error('Không thể tiếp khách');
    let net=contact(base.net,null,0,o.talk||0,o.read||0);
    for(const [who,points] of o.links||[])net=contact(net,who,points);
    net.spent+=o.cost||0;
    if(o.id==='toast')net.rounds++;
    if(o.wear)net.wear=Math.min(75,net.wear+o.wear);
    if(inv.drinks)net.habit=habit(net,id);
    else if(['bill','toast'].includes(inv.image)){
      // Preserve a prior drink commitment when continuing a pre-v6 career.
      if(id==='toast'||net.habit?.id!=='toast')net.habit=habit(net,id==='toast'?'toast':'tea');
    }
    if(inv.image==='flattery')net.flattery++;
    const sheet=add({...base,net},{t:-(o.cost||0),s:-(o.s||0),g:o.g||0});
    return {sheet,receipt:{...o,title:inv.title,who:inv.who,image:inv.image}};
  }
  // The work decision and its costs are final before the after-hours choice.
  function finish(base,invite,id,t,rank,span,add,classic=false,oldHealth=false){
    const {sheet:served,receipt}=invite?.drinks?attend(base,invite,id,add,oldHealth):{sheet:base,receipt:null};
    const {sheet,cycle}=classic?{sheet:served,cycle:null}:routine(served,t,rank,span,add);
    return {sheet,receipt,cycle,served};
  }
  function followUp(s,receipt){
    if(receipt){
      for(const key of ['risk','ally','trust'])if(receipt[key])
        s[key]=Math.min(key==='trust'&&!s.oldRules?12:Infinity,Math.max(key==='trust'?-12:0,s[key]+receipt[key]));
      if(receipt.image==='petition'){
        const last=returning(s);
        s.breaks=[...s.breaks.slice(0,-1),{...last,settlement:receipt.id}];
      }
    }
    return s;
  }
  function legacyScore(pre,proof,paid){
    const parts=[Math.min(3,Math.floor(pre.n/20)),Math.min(3,Math.floor(pre.g/15)),
      pre.m<0?-2:Math.min(4,2*pre.m),Number(pre.l>=2)-Number(pre.l<=-2),
      2*Number(pre.v>=2)-Number(pre.v<=-2),-Number(pre.k<=-2),paid?4:0];
    return parts.reduce((a,b)=>a+b,0);
  }
  return {initial,name,chief,open,contact,first,score,labels,weights,event,invitations,attend,finish,routine,drinkNames,followUp,
    nomination,pivot,waiting,returning,objection,legacyScore};
})();
if(typeof module!=='undefined')module.exports=Office;
