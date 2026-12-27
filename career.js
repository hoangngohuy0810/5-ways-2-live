'use strict';
// Inputs in the save are option indices. Derive effects and obligations on replay.
const Career=(()=>{
  const api=typeof module==='undefined'?Service:require('./game.js');
  const {office,add,ranks}=api;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function apply(x,fx){
    for(const [k,v] of Object.entries(fx)){
      if(['s','n','g','t','k'].includes(k))x.sheet=add(x.sheet,{[k]:v});
      else if(k==='chair')x[k]=clamp(x[k]+v,-3,3);
      else if(k==='trust'||k==='family')x[k]=clamp(x[k]+v,-12,12);
      else x[k]=Math.max(0,x[k]+v);
    }
  }
  const jobs=[
    ['Hai bản khai lệch ngày', ['Đối chiếu sổ gốc',{proof:1,s:-2}],['Đến nhà xác nhận',{trust:2,g:-2}]],
    ['Thiếu một ca trực', ['Tự trực quầy',{trust:1,s:-3}],['Kèm người mới',{pupil:1,g:-3}]],
    ['Một đội lưu động', ['Gỡ tồn hai phòng',{ally:1,s:-3}],['Kiểm tra chéo',{risk:-1,g:-2}]],
    ['Phiên liên ngành', ['Mời dân chất vấn',{trust:2,chair:-1}],['Thống nhất với ban',{chair:1,trust:-1}]],
    ['Quyền bổ nhiệm', ['Thi tuyển công khai',{pupil:1,ally:-1}],['Giao người thân tín',{ally:2,risk:1}]]
  ];
  const teams=[
    ['Tiến độ','loc',{g:4,s:-4}],
    ['Đối soát','mai',{proof:1,g:-2}],
    ['Bảo trợ','khang',{ally:2,risk:1}],
    ['Cơ sở','phuong',{trust:2,chair:-1}]
  ];
  function start(history){
    return {
      rival:{rank:history[7].verdict.result==='won'?0:1,merit:history[1].choice===0?2:1,
        relation:history[7].after.k,events:[]},
      team:null,teamYears:0,plans:[],bills:[],debt:0,visits:0,leave:0,care:0
    };
  }
  const join=t=>[10,18,26,34,42,50].includes(t);
  function prepare(x,keys){
    const plan=x.plan||{},job=jobs[x.rank];
    if(plan.clinic!=null&&plan.clinic!==1)throw Error('Sai lịch khám');
    x.updates=[];
    if(x.follow){
      apply(x,x.follow.fx);x.updates.push(x.follow.note);
      delete x.follow;
    }
    if(plan.job!=null){
      if(!keys.includes('X')||![1,2].includes(plan.job))throw Error('Sai phân công');
      const [name,fx]=job[plan.job];
      apply(x,fx);x.updates.push(name);
      if(x.rank===2&&plan.job===1)x.cross=true;
      if(x.rank===4)x.successor=plan.job;
      if(x.turn<58){
        const returns=[
          [['Tìm được chữ ký gốc.',{g:2}],['Hộ đã xác nhận giúp bạn.',{proof:1}]],
          [['Cả tổ chờ bạn trực thay.',{s:-2}],['Người mới tự trực được một ca.',{s:3}]],
          [['Hai phòng trả xong lô tồn.',{trust:1}],['Tổ kiểm tra tìm thấy bản thiếu.',{proof:1}]],
          [['Biên bản chất vấn được công bố.',{proof:1}],['Ban giới thiệu thêm một cộng sự.',{ally:1}]],
          [['Người trúng tuyển sửa lại quy trình.',{trust:1}],['Người thân tín xin thêm biên chế.',{chair:-1}]]
        ];
        const [note,next]=returns[x.rank][plan.job-1];
        x.follow={note,fx:next};
      }
    }
    if(plan.team!=null){
      if(!join(x.turn)||!Number.isInteger(plan.team)||!teams[plan.team])throw Error('Sai nhóm');
      const [label,who,fx]=teams[plan.team];
      if(x.team!=null&&x.team!==plan.team){
        const [old,person]=teams[x.team];
        apply(x,{ally:-2,chair:-1});
        x.sheet={...x.sheet,net:office.contact(x.sheet.net,person,-2)};
        x.updates.push('Rời nhóm '+old+'. Người cũ rút thư giới thiệu.');
      }
      x.teamYears=x.team===plan.team?x.teamYears+1:1;
      x.team=plan.team;
      x.sheet={...x.sheet,net:office.contact(x.sheet.net,who,1)};
      apply(x,fx);
      x.updates.push('Đứng cùng nhóm '+label+'.');
    }
    household(x);
    care(x,keys);
    lead(x,keys);
  }
  function backing(s){
    const {relation,rank}=s.rival;
    const rival=relation>=2?2:relation<=-2&&rank>=s.rank?-2:0;
    const matched=[s.sheet.g>=50,s.proof>=3,s.ally>=4,s.trust>=4][s.team];
    return rival+(matched?Math.min(3,s.teamYears):0);
  }
  function peer(x,id,notes){
    const r={...x.rival};
    const log=line=>{notes.push(line);r.events=[...r.events,[x.turn,line]]};
    const move=({11:{post:-1,swap:1},19:{test:-1},25:{name:1,refuse:-1},
      33:{friend:2,truth:-1,silent:-2},53:{both:1,shield:1}})[x.turn]?.[id]||0;
    r.relation=clamp(r.relation+move+(join(x.turn)&&x.plan?.team===2?1:0),-3,3);
    r.merit+=move+(x.turn===12&&id==='care'?1:0);
    if([16,24,32,40,48].includes(x.turn)){
      r.merit+=2;
      if(r.rank<3&&r.merit>=2){
        r.rank++;r.merit-=2;
        log('Khang nhận chức '+ranks[r.rank].toLowerCase()+' ở đơn vị bạn.');
      }else if(r.rank<3)log('Khang phải bổ sung hồ sơ, lỡ một kỳ xét.');
      if(r.relation>=2)log('Khang ký tên ủng hộ bạn.');
      else if(r.relation<=-2&&r.rank>=x.rank)log('Khang yêu cầu bỏ phiếu lại.');
    }
    x.rival=r;
  }
  // Recurring commitments in millions per month, including the current period.
  const events={
    12:['Chỗ ở',['Thuê gần Sở',{s:4},1,120],['Mua trả góp',{family:2},2,180],['Ở ghép xa cơ quan',{s:-5}]],
    17:['Sống cùng ai?',['Lập gia đình',{family:3},1,180],['Sống riêng',{s:4,family:-1}]],
    25:['Mẹ cần người chăm',['Thuê người đỡ đần',{family:1},2,48],['Chia ca với chị',{family:3,s:-6,g:-4}]],
    33:['Học thêm buổi tối',['Tự trả học phí',{n:9,s:-4},3,18],['Học tại phòng',{n:3,g:-4}]],
    43:['Nhà cũ xuống cấp',['Sửa nhà cho mẹ',{family:3},3,36],['Đón mẹ về ở cùng',{family:2,s:-8}]],
    51:['Chuẩn bị nghỉ hưu',['Đổi sang nhà nhỏ',{s:5,family:-1}],['Giữ nhà cho con cháu',{family:2},2,48]]
  };
  // An opportunity competes for the same time as the alternative.
  const trade=[
    [['Giữ vị trí hiện tại',{s:5,g:-3}],['Nhận tổ khó',{g:5,risk:1}]],
    [['Ăn ca tại Sở · tiết kiệm 6 tr',{s:-5,family:-1}],['Về đúng giờ',{family:2}]],
    [['Đứng tên điều phối',{chair:1,family:-2}],['Nhường người mới',{pupil:1}]],
    [['Bảo vệ tên tác giả',{g:5,ally:-2}],['Chia công cả nhóm',{ally:2,g:-2}]],
    [['Công bố sai lệch',{proof:2,ally:-2}],['Giữ biên bản nội bộ',{ally:1,risk:1}]],
    [['Xin nghỉ phép',{s:8,chair:-1}],['Nhận ca cuối tuần',{g:4,family:-1}]]
  ];
  function opportunity(x){
    const i=[15,23,31,39,47,55].indexOf(x.turn);
    return i<0?null:x.goals[i%2];
  }
  function household(x){
    const plan=x.plan||{},goal=opportunity(x);
    const options=goal==null?events[x.turn]?.slice(1):trade[goal];
    if(plan.life==null)return;
    if(!Number.isInteger(plan.life)||!options?.[plan.life])throw Error('Sai mốc đời sống');
    const [label,fx,rate,months]=options[plan.life];
    apply(x,fx);
    if(rate)x.bills=[...x.bills,{label,rate,months}];
    if(goal===1&&!plan.life)x.saving=6;
    x.plans=[...x.plans,{t:x.turn,goal,label,choice:plan.life}];
    x.updates.push(label+(goal!=null&&plan.life?' · Gác lại một ưu tiên.':'.'));
  }
  function condition(h){
    return h>=80?'Khỏe':h>=60?'Ổn':h>=40?'Mệt':h>=20?'Kiệt sức':h>0?'Cần điều trị':'Nhập viện';
  }
  function care(x,keys){
    const h=x.initialHealth;
    if(x.plan?.clinic){
      if(h<20||h>=80||!keys.includes('R'))throw Error('Cần lịch nghỉ để khám');
      apply(x,{s:12});x.care=6;x.visits++;
      x.updates.push('Đi khám · 6 triệu.');
    }
    if(h<60&&keys.includes('X'))apply(x,{s:h<40?-3:-1});
    if(h<40&&!keys.includes('R'))apply(x,{g:-2});
    if(h<20)x.onLeave=true;
  }
  function close(x,span,available,notes){
    let cost=0;
    if(x.sheet.s===0||x.initialHealth===0){
      x.sheet=add(x.sheet,{s:Math.max(0,30-x.sheet.s),g:-6});
      x.leave++;x.care+=18;x.medicalUntil=x.turn+1;
      notes.push('Nhập viện · 18 triệu. Nghỉ bắt buộc, hoãn xét đến hết lượt '+(x.turn+1)+'.');
    }else if(x.onLeave){
      x.sheet=add(x.sheet,{s:6,g:-2});x.care+=4;x.leave++;
      notes.push('Nghỉ điều trị · 4 triệu. Đồng nghiệp nhận phần việc còn lại.');
    }
    const age=24+Math.floor((x.time-span)/12);
    const extra=age>=50?1:age>=35?0.5:0;
    const bills=x.bills.map(b=>{
      const months=Math.min(span,b.months);
      cost+=months*b.rate;
      return {...b,months:b.months-months};
    });
    x.bills=bills.filter(b=>b.months);
    const billed=x.debt+cost+extra*span+x.care-(x.saving||0);
    const paid=Math.min(available,billed);
    x.debt=billed-paid;
    if(x.debt)notes.push('Còn nợ sinh hoạt '+x.debt+' triệu.');
    const result={paid,extra:extra*span,cost,medical:x.care,saved:x.saving||0,debt:x.debt};
    x.expenses+=paid;
    x.care=0;
    for(const k of ['initialHealth','onLeave','saving','updates','plan'])delete x[k];
    return result;
  }
  const cultures={
    loc:['Ưu tiên tiến độ và tiếp khách','X'],
    mai:['Mang sổ gốc khi đi học','H'],
    duy:['Đi cơ sở xử lý ca khó','V'],
    an:['Giao việc cho người mới','X'],
    ha:['Giữ kỷ luật, tránh quá chén','H'],
    lam:['Gặp ban cùng đồng minh','B'],
    quynh:['Đi cơ sở cùng người kế cận','V'],
    phuc:['Bàn giao sổ sách','X']
  };
  function lead(x,keys){
    const boss=office.chief(x.turn);
    const likes={mai:x.proof>=1,duy:true,an:x.pupil>0,ha:x.risk<3,
      lam:x.ally>=3,quynh:x.pupil>=2,phuc:x.proof>=3};
    if(keys.includes(cultures[boss][1])&&likes[boss]){
      apply(x,{chair:1});
      x.updates.push(office.name(boss)+' ghi nhận · '+cultures[boss][0].toLowerCase()+'.');
    }
  }
  function goals(s,names){
    const net=s.sheet.t-s.debt-(s.received-s.returned)-s.bills.reduce((v,b)=>v+b.rate*b.months,0);
    const values=[
      [!s.discipline&&!s.debt&&!s.stopped,s.discipline+' lần kỷ luật, nợ '+s.debt+' triệu'],
      [net>=s.time*2,net+' triệu sau khi trừ tiền ngoài luồng và cam kết'],
      [s.peak>=3,'Cao nhất · '+ranks[s.peak]],
      [s.sheet.g>=70&&s.trust>=0,s.sheet.g+' thành tích · dân tin '+s.trust],
      [!s.file.length&&!s.discipline&&!s.plans.some(p=>p.goal===4&&p.choice),s.file.length+' dấu vết · '+s.returned+' triệu đã nộp lại'],
      [s.family>=2&&s.sheet.s>=40,'Gia đình '+s.family+' · sức '+s.sheet.s+'/'+(100-s.sheet.net.wear)]
    ];
    return s.goals.map(i=>{
      const [ok,text]=values[i],plans=s.plans.filter(p=>p.goal===i);
      const kept=plans.filter(p=>!p.choice).length;
      const earned=ok&&kept>=plans.length/2;
      const examples=[plans.find(p=>!p.choice),plans.find(p=>p.choice)].filter(Boolean);
      return {label:names[i],earned,text:(earned?'Đạt':'Chưa đạt')+' · '+text+
        (examples.length?'. Giữ ưu tiên '+kept+'/'+plans.length+' lần. '+examples.map(p=>'Lượt '+p.t+' · '+p.label).join('. '):'')};
    });
  }
  function ending(s){
    const home=s.family>=2?'Chị gái kê thêm bát, cả nhà đợi bạn.':'Chị gái để phần cơm trong tủ lạnh.';
    const health=s.sheet.s<40?'Trong túi áo vẫn còn giấy hẹn tái khám.':'Sáng mai bạn có thể đi bộ ra chợ.';
    const money=s.debt?'Hóa đơn chưa trả còn '+s.debt+' triệu.':s.bills.length?'Bạn còn những kỳ trả góp.':'Sổ chi tiêu đã khép lại.';
    const legacy=s.successor===1?'Người qua kỳ thi công khai tiếp nhận phòng.':s.successor===2?'Người bạn cất nhắc giữ chìa khóa.':'';
    return [home,health,money,legacy].filter(Boolean).join(' ');
  }
  return {jobs,teams,join,start,prepare,backing,peer,opportunity,events,trade,condition,close,cultures,goals,ending};
})();
if(typeof module!=='undefined')module.exports=Career;
