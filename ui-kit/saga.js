'use strict';
// Continuation of the first eight choices. All time is in months and money in millions.
const Saga=(()=>{
  const api=typeof module==='undefined'?Service:require('./game.js');
  const {snap,echo}=typeof module==='undefined'?Chronicle:require('./chronicle.js');
  const scene=typeof module==='undefined'?CareerScenes:require('./episodes.js');
  const life=typeof module==='undefined'?Career:require('./career.js');
  const {office,ranks,pay,investment,living,add}=api;
  const mission=typeof module==='undefined'?sideStory:require('./missions.js');
  const paths={
    craft:['Chuyên môn','Giữ sổ gốc, bảo vệ chứng cứ và đào tạo người thay mình.'],
    lead:['Điều hành','Nhận chỉ tiêu, phân việc và chịu trách nhiệm cho cả phòng.'],
    bloc:['Bảo trợ','Dùng quan hệ để mở cửa, mang theo lời hứa với người đỡ đầu.'],
    local:['Địa bàn','Theo hộ dân đến cùng, giữ thời gian cho nhà và ít xuất hiện ở Sở.']
  };
  const priorities=['Ổn định','Thu nhập','Quyền lực','Sự công nhận','Chính trực','Cân bằng cuộc sống'];
  const chapters=['Người mới','Chọn vị trí','Cửa công danh','Người có quyền','Đổi thời','Truyền nghề','Sổ bàn giao','Một năm cuối'];
  const chapter=t=>Math.ceil(t/8);
  const duration=t=>t>56?6:api.months[(t-1)%8];
  const chair=t=>office.name(office.chief(t));
  const switches={13:0,20:12,28:36,36:72};
  const threshold=[[48,25],[70,45],[80,55],[90,65]];
  const vacancies={16:1,24:2,32:3,40:4,48:4,52:3,56:4};
  const labels={s:'sức',n:'nghiệp vụ',g:'thành tích',ally:'hậu thuẫn',trust:'dân tin',family:'gia đình',risk:'rủi ro',proof:'chứng cứ',pupil:'truyền nghề',chair:'tín nhiệm ban',t:'triệu'};
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function start(history,goals=[0,4]){
    if(history.length!==8||!history[7].verdict||goals.length!==2||new Set(goals).size!==2||
      goals.some(i=>!Number.isInteger(i)||!priorities[i]))throw new Error('Chưa có hồ sơ đầu đời');
    const {after,verdict}=history[7];
    const first=history.map(r=>'ABCD'[r.choice]).join('');
    const {received,spent}=api.exposure(history);
    const wage=history.reduce((n,{report:r})=>n+r.wage*r.span/12,0);
    const extra=history.reduce((n,{report:r})=>n+r.extra,0);
    const rank=Number(verdict.result==='won');
    const nominations=verdict.result==='withdraw'||verdict.blocked||verdict.result==='short'
      ?[]:[office.nomination(8,1,!!rank,!!spent)];
    return {...life.start(history),case16:history[1].check,turn:9,time:60,goals:[...goals],first,rank,peak:rank,rankSince:60,sheet:{...after},
      file:[...(received?[incident(3,received,'Chị Oanh','Đơn của người số 41')]:[]),
        ...(spent?[incident(7,-spent,'Người môi giới','Hồ sơ xin ưu ái')]:[])],
      nominations,breaks:[],firstRank:rank,path:null,changes:0,locked:0,hold:0,stopped:0,oldCase:verdict.blocked,
      family:Math.min(4,after.d)-1,ally:Math.max(0,after.l)+Number(after.k>0),
      trust:Number(first[2]!=='B'&&first[2]!=='D')-Number(first[5]==='C'),
      proof:verdict.proof,risk:2*Number(received>0)+Number(spent>0)+Number(verdict.blocked),
      chair:after.m,pupil:0,cross:false,discipline:0,
      wage,extra,expenses:30+wage+extra+received-spent-after.t,received,spent,returned:0,due:0,
      paidRanks:spent?[1]:[],log:[],answers:{},executiveDue:0,rotations:0};
  }
  function incident(t,amount,witness,record){
    return {t,amount,witness,record};
  }
  const pick=(id,label,result,effects={},rules={})=>({id,label,result,effects,...rules});
  const card=(title,image,who,quote,story,options)=>({title,image,who,quote,story,options:options.filter(Boolean)});
  function fork(s,setting){
    const step=[13,20,28,36].indexOf(s.turn);
    const pivot=step&& !s.archived?office.pivot(s):null;
    const cost=pivot?pivot.cash:switches[s.turn]+12*s.changes;
    const options=Object.keys(paths).map((p,i)=>{
      const stay=p===s.path,change=!!s.path&&!stay;
      const g=change?step*5:0;
      const rewards={craft:{proof:1,n:3,ally:-1},lead:{g:4,chair:1,family:-1},
        bloc:{ally:3,risk:1,trust:-1},local:{family:2,trust:2,g:-2}};
      const fx=change?{t:-cost,s:-(pivot?.health||4*step),g:-g,...(pivot?{ally:-3,chair:-3}:{})}:rewards[p];
      if(s.turn===28){
        const trained=s.answers[21]==='teach'||(s.answers[21]==='sign'&&s.pupil>=2);
        if(!trained)fx.s=(fx.s||0)-4;
      }
      const reason=change?(s.locked?'Đã khóa ở lượt '+s.locked:s.sheet.t<cost?'Thiếu '+(cost-s.sheet.t)+' triệu':''):'';
      return pick(p,(stay?'Giữ · ':'')+paths[p][0],setting.lines[i],fx,
        {path:p,change,pivot:change?pivot:null,disabled:reason,lock:s.turn===36&&!s.locked,
          note:change?(pivot?(s.rank?'Lùi về '+ranks[s.rank-1]+'. ':'')+'Chờ '+chair(pivot.next)+' ở lượt '+pivot.next+'. ':'Bỏ kỳ xét lượt '+(s.turn+4)+'. ')+paths[p][1]:paths[p][1]});
    });
    if(s.locked)return null;
    const q=card(...setting.intro,options);
    if(pivot)q.pivot=pivot;
    return q;
  }
  function assessment(s,paid=false){
    const r=s.rank;
    const [n,g]=threshold[r]||[0,0];
    const reason=[];
    if(r>=vacancies[s.turn])reason.push(r===4?'Bạn đang ở bậc cao nhất':'Đợt này chỉ mở đến '+ranks[vacancies[s.turn]].toLowerCase());
    if(s.turn<=s.hold)reason.push('Đã nhường đợt xét để đổi hướng');
    if(s.turn<=s.stopped||s.risk>=6||s.due)reason.push('Còn hồ sơ bị đình xét');
    if(s.archived&&(s.sheet.n<n||s.sheet.g<g))reason.push('Cần '+n+' nghiệp vụ, '+g+' thành tích');
    if(s.onLeave||s.turn<=s.medicalUntil)reason.push('Đang nghỉ điều trị');
    if(!s.oldRules&&!s.archived)reason.push(...api.missing(s.sheet,r));
    else if(s.sheet.s<20)reason.push('Cần 20 sức');
    if(r===2&&!s.cross)reason.push('Chưa chủ trì liên phòng');
    if(r===3&&s.pupil<2)reason.push('Chưa chuẩn bị người kế nhiệm (truyền nghề ≥ 2)');
    if(!s.archived){
      const boss=office.chief(s.turn);
      if(office.waiting(s))reason.push('Chờ người chủ trì mới thay '+office.name(boss));
      if(s.nominations.some(n=>n.seat===r+1&&n.boss===boss))
        reason.push(office.name(boss)+' đã đề cử bạn cho ghế này một lần');
      const protest=office.objection(s);
      if(protest)reason.push(protest);
      const backing=(s.oldRules?0:life.backing(s))+s.chair+Math.min(5,s.ally)+(s.sheet.net.ties[boss]||0)+Number(s.trust>2)+2*Number(s.path==='lead');
      const penalty=2*s.risk+(s.oldRules?0:Math.min(10,s.file.length*2))+s.breaks.reduce((n,b)=>n+(b.settlement==='repair'?1:3),0);
      const ballot=office.score(s.sheet,{paid,backing,proof:s.proof,penalty});
      const network=api.network(r,s.sheet,s.ally,s.chair);
      return {reason,network,...ballot,target:[43,49,54,58][r]??100};
    }
    const score=Math.floor(s.sheet.g/15)+Math.floor(s.sheet.n/20)+clamp(s.chair,-2,3)+
      Math.min(3,s.ally)+Math.min(2,s.proof)+Number(s.trust>2)+(s.path==='lead'?2:0)-
      Math.floor(s.risk/2);
    return {reason,score:score+(paid?4:0),target:8+2*r};
  }
  function hearing(s,detail,other){
    const r=s.rank,{reason,score,target}=assessment(s);
    const next=ranks[r+1],support=api.network(r,s.sheet,s.ally,s.chair);
    const gated=!s.oldEconomy&&r>0;
    const cost=s.oldEconomy?api.oldInvestment(r):support.cost;
    const options=[];
    if(!reason.length){
      const apply=paid=>{
        const final=assessment(s,paid),win=final.score>=target;
        const label=paid?'Chi '+cost+' triệu xin ưu ái':'Trình hồ sơ công khai';
        const result=win?'Hội đồng chọn bạn làm '+next.toLowerCase()+'. Bậc lương mới áp dụng từ lượt sau.':
          'Một người khác được chọn. Bạn nhận lại bìa hồ sơ.'+(paid?' Khoản đã chi không được trả lại.':'');
        return pick(paid?'pay':'run',label,result,paid?{t:-cost,risk:2,ally:1}:{s:-5,g:2},
          {win,ballot:final,spend:paid?cost:0,note:paid?'Chi dù trượt. Lưu dấu trong hồ sơ.':'Dùng hồ sơ đã nộp.',disabled:paid&&s.sheet.t<cost?'Thiếu '+(cost-s.sheet.t)+' triệu':''});
      };
      if(!gated||!support.gap)options.push(apply(false));
      if(!gated||support.gap)options.push(apply(true));
    }
    options.push(...other);
    const q=card(...detail.slice(0,4),detail[4]+' '+(reason.length?reason.join('. ')+'.':
      'Ghế '+next.toLowerCase()+' mở. '+(s.sheet.net.read>=5?(score>target+4?'Ban nghiêng về bạn.':score<target-4?'Bạn đang lép vế.':'Phiếu còn sít sao.'):'Chưa rõ ý ban.')),options);
    q.review=assessment(s);
    if(gated&&!reason.length)q.story+=support.gap?' Còn thiếu '+support.gap+' điểm quan hệ để trình công khai.':' Đủ người ủng hộ để trình công khai.';
    return q;
  }
  function offer(s,id,party,ask,outcome,amount,extra={}){
    const echo=s.rank>0&&s.paidRanks.includes(s.rank)&&
      (s.rank===1?amount===investment(0):s.log.some(m=>m.after===s.rank&&m.spent===amount));
    return pick(id,ask+' · '+amount+' triệu',outcome,{t:amount,risk:2,ally:1,trust:-1,...extra},
      {take:amount,note:party+(echo?' · Đúng khoản bạn từng chi để lên bậc này.':'')});
  }
  // Only four core calendar activities survive changes of chair. The other two
  // follow the current administration and the counterparty, respectively.
  const activities={E:'Làm thêm',R:'Nghỉ',H:'Học',X:'Xử lý hồ sơ',D:'Lo việc nhà',B:'Theo ban',V:'Đi cơ sở'};
  const resting=s=>!s.oldRules&&!s.archived&&s.sheet.s<20;
  function schedule(s,keys){
    if(resting(s)&&keys[0]==='R'&&keys.length===2&&keys[1]!=='R'&&Object.hasOwn(activities,keys[1])){
      const x={...s,initialHealth:s.sheet.s,sheet:add(s.sheet,{s:9})};
      life.prepare(x,['R']);
      return x;
    }
    if(keys.length!==2||keys[0]===keys[1]||keys.some(k=>!Object.hasOwn(activities,k))||
       (s.sheet.s<30&&keys[0]!=='R')||(s.turn%8===0&&keys.includes('B'))||
       (keys.includes('B')&&keys.includes('V')))throw new Error('Lịch không hợp lệ');
    let x={...s,chair:s.turn%8===0?Math.trunc(s.chair/2):s.chair};
    for(const key of keys){
      const act={E:{s:-6},R:{s:9},H:{s:-3,t:-3,n:4},X:{s:-5,g:x.sheet.n>=55?5:4},D:{t:-2,s:4,d:1},
        B:{s:-3},V:{s:-4,n:1}}[key];
      x.sheet=add(x.sheet,act);
      if(key==='E')x.family=Math.max(-12,x.family-1);
      if(key==='B')x.chair=Math.min(3,x.chair+1);
      if(key==='V')x.trust=Math.min(12,x.trust+1);
      if(key==='D')x.family=Math.min(12,x.family+1);
    }
    if(!s.oldRules&&!s.archived){
      x.initialHealth=s.sheet.s;
      x.trust=clamp(x.trust,-12,12);x.family=clamp(x.family,-12,12);
      x.sheet={...x.sheet,net:{...x.sheet.net,culture:true}};
      life.prepare(x,keys);
    }
    return x;
  }
  function evening(s,keys,night){
    const x=schedule(s,keys);
    const base=office.open(x.sheet,s.turn,x.onLeave?['R']:keys);
    const event=s.archived?null:office.event(s.turn,s.rank,base.net,office.returning(s),s.classic);
    const invite=x.onLeave&&event?.image!=='petition'?null:event;
    const {receipt,sheet}=invite?.drinks?{receipt:null,sheet:base}:office.attend(base,invite,night,add);
    const plan=snap(base,x);
    x.sheet=sheet;
    return {invite,receipt,base,plan,planned:office.followUp(x,receipt)};
  }
  function prepare(s,keys=['R','X'],night){
    if(s.turn<9||s.turn>58)throw new Error('Đã nghỉ hưu');
    const {invite,base,receipt,plan,planned:x}=evening(s,keys,night);
    const c=scene(x,{pick,card,fork,offer,hearing,paths,investment:s.oldEconomy?api.oldInvestment:api.offerValue});
    if(s.turn===41&&x.rank>=3&&x.answers[30]!=='count'){
      c.story+=' Anh Tuấn còn nhờ ký nghiệm thu nhà tái định cư dù dãy C chưa có nước.';
      c.options.push(offer(x,'contract','Nhà thầu muốn nhận tiền trước khi sửa đường nước.',
        'Ký cho anh Tuấn','Nhà thầu nhận tiền. Tại dãy C, từng hộ phải mua nước bằng can. Chị Vy giữ bản chụp ngày nghiệm thu.',
        x.rank===4?(s.oldEconomy?450:900):s.oldEconomy?45:180));
    }
    const bonus=mission(x)?.option;
    const options=[...c.options,...(bonus?[bonus]:[])].map(o=>{
      if(!o.disabled&&x.sheet.t+(o.effects.t||0)<0)return {...o,disabled:'Thiếu '+(-o.effects.t-x.sheet.t)+' triệu'};
      return o;
    });
    return {...c,options,invite,base,receipt,plan,planned:x,responded:night!=null};
  }
  function choose(s,id,keys=['R','X'],night){
    const {title,planned,options,who,receipt:early,plan,invite}=prepare(s,keys,night);
    const o=options.find(a=>a.id===id);
    if(!o||o.disabled)throw new Error('Không thể chọn phương án này');
    const t=s.turn,x={...planned,answers:{...s.answers,[t]:id}};
    const d=o.effects,notes=[o.result,...(x.updates||[])];
    life.peer(x,id,notes);
    const span=duration(t),salary=s.oldEconomy?api.previousPay:pay;
    const wage=salary[s.rank]*span/12,base=living*span/12;
    const extra=!resting(s)&&keys.includes('E')?api.extraIncome(s.rank,span):0;
    x.extra+=extra;
    const delta={};
    for(const [k,v] of Object.entries(d)){
      if(['s','n','g','t','d'].includes(k))delta[k]=v;
      else if(['risk','proof','pupil','ally','family','trust','chair'].includes(k))
        x[k]=clamp(x[k]+v,['family','trust'].includes(k)?-12:k==='chair'?-3:0,k==='chair'?3:!s.oldRules&&['family','trust'].includes(k)?12:99);
      else throw new Error('Sai chỉ số '+k);
    }
    x.sheet=add(x.sheet,delta);
    if(o.path)x.path=o.path;
    if(mission(s)?.option&&id!=='project')notes.push('Đã khép nhánh “'+mission(s).title+'”.');
    if(o.change){
      x.changes++;
      if(o.pivot){
        const b=o.pivot,signer=office.name(b.boss),other=office.name(b.rival);
        x.breaks=[...s.breaks,b];
        x.sheet.net=office.contact(office.contact(x.sheet.net,b.boss,-4),b.rival,-4);
        if(x.rank){
          x.rank--;x.rankSince=s.time+span;x.executiveDue=x.rank>=3?x.rankSince+60:0;
          notes.push('Bạn trả ghế '+ranks[s.rank].toLowerCase()+'. Lương kỳ sau còn '+pay[x.rank]+' triệu/năm. '+signer+' phải giải trình vì từng cất nhắc bạn.');
        }else notes.push(signer+' đã đứng tên giao việc. Bạn trả nhiệm vụ và mất người giới thiệu.');
        notes.push(other+' yêu cầu xem lại danh sách cũ. Đến lượt '+b.next+', '+chair(b.next)+' mới có quyền mở lại hồ sơ.');
      }else{
        x.hold=t+4;
        notes.push('Bạn bỏ lượt xét '+x.hold+'. Những khoản tiền và biên bản cũ vẫn đi theo bạn.');
      }
    }
    if(o.lock){
      x.locked=t;
      notes.push('Đã khóa hướng '+paths[x.path][0]+' đến lúc nghỉ hưu.');
    }
    if(o.cross)x.cross=true;
    if(o.win!==undefined){
      let n=office.nomination(t,s.rank+1,o.win,!!o.spend);
      if(!s.oldRules&&n.rival==='khang'&&(s.rival.rank<3||s.rival.relation>=2||t>=52))n={...n,rival:'duc'};
      x.nominations=[...s.nominations,n];
      notes.push(office.name(n.boss)+' đã dùng lượt đề cử cho ghế '+ranks[n.seat].toLowerCase()+'. '+
        (n.won?office.name(n.rival)+' đứng thứ hai. Thư ký bảo “cứ yên tâm, tên vẫn còn trong quy hoạch”.':'Cùng người ký không được trình lại bạn cho ghế này.'));
    }
    if(o.win){
      x.rank++;x.peak=Math.max(x.rank,x.peak);
      x.rankSince=s.time+span;
      if(x.rank>=3)x.executiveDue=x.rankSince+60;
    }
    if(o.spend){x.spent+=o.spend;x.paidRanks=[...s.paidRanks,s.rank+1]}
    x.received+=o.take||0;
    if(o.take||o.spend||early?.favor){
      x.file=[...s.file];
      if(early?.favor)x.file.push(incident(t,0,'Thư ký','Phiếu chuyển trước hạn'));
      if(o.take||o.spend)x.file.push(incident(t,o.take||-o.spend,o.spend?'Người môi giới':office.name(who)||'Bên giao tiền',o.label));
      notes.push(x.goals.includes(4)?'Bạn đã vượt giới hạn chính trực đã chọn.':'Đã lưu dấu vết trong hồ sơ cá nhân.');
    }
    x.wage+=wage;
    x.expenses+=base+(s.sheet.t-planned.sheet.t)+Math.max(0,-(d.t||0))-(o.spend||0);
    x.time+=span;
    if(x.executiveDue&&x.time>=x.executiveDue&&t!==58){
      x.rotations++;x.executiveDue+=60;
      notes.push('Đủ 5 năm giữ chức. Bạn bàn giao và nhận một vị trí tương đương tại đơn vị khác trong tỉnh, vẫn tham gia ban liên ngành Bến Sậy.');
    }
    if(t===9)x.oldCase=false;
    if(!s.archived){
      let net=x.sheet.net;
      if(d.ally>0||d.chair>0||d.pupil>0)net=office.contact(net,who==='sister'?null:who,1,1);
      if(d.proof>0||d.risk<0)net=office.contact(net,null,0,0,1);
      if(early?.favor)net={...net,favors:1};
      x.sheet={...x.sheet,net};
      const b=office.returning(x);
      if(b&&t===b.t+2)notes.push(office.name(b.bossNow)+' trả lại đơn. '+(b.boss===b.bossNow?
        '“Tôi ký lại thì hóa ra lần trước tôi đã chọn sai à?”':
        '“Người ký lần trước còn đang viết giải trình. Em muốn tôi viết chung à?”')+' Hẹn kỳ '+b.next+'.');
      if(b&&t===b.next)notes.push(office.objection(planned)||
        (b.settlement==='repair'?office.name(b.rival)+' đã rút đơn. ':'Người mới nhận đứng tên dù đơn cũ còn đó. ')+
        chair(t)+' mở lại hồ sơ. Những lần trả ghế vẫn nằm trong biên bản.');
    }
    const action=snap(x.sheet,x);
    if(!s.archived&&s.sheet.net.favors){
      x.risk+=2;x.trust=Math.max(-12,x.trust-2);
      x.sheet={...x.sheet,net:{...x.sheet.net,favors:early?.favor?1:0}};
      notes.push('Thư ký đặt lên bàn một hồ sơ đã đi trước ba mươi hộ. Bên lề ghi “theo ý giám đốc tại bữa cơm”. Rủi ro +2, dân tin −2.');
    }
    if(o.declare){
      x.due=x.received-x.returned;
      notes.push('Tự khai được ghi nhận. Tiền đã nhận còn giữ phải nộp lại. Các cam kết đã ký vẫn có hiệu lực.');
    }
    if([14,22,31,39,45,54,58].includes(t)&&x.risk>=6){
      x.discipline++;x.due=x.received-x.returned;
      x.stopped=t+4;x.risk-=4;
      x.sheet=add(x.sheet,{g:-14,s:-6});
      x.ally=Math.max(0,x.ally-2);
      notes.push('Đoàn kiểm tra kết luận sai phạm. Mất 14 thành tích, 6 sức và 2 hậu thuẫn.'+(t===58?' Kết luận ghi vào hồ sơ nghỉ hưu.':' Dừng xét đến hết lượt '+Math.min(58,x.stopped)+'.'));
    }
    const settled=snap(x.sheet,x);
    const end=office.finish(x.sheet,invite,night,t,s.rank,span,add,s.archived||s.classic||x.onLeave,s.oldHealth);
    const receipt=end.receipt||early;
    x.sheet=end.sheet;
    x.expenses+=end.receipt?.cost||0;
    const served=snap(end.served,x),monthly=snap(x.sheet,x);
    const returned=Math.min(x.due,x.sheet.t+wage+extra-base);
    if(returned){
      x.returned+=returned;x.due-=returned;
      notes.push('Nộp lại '+returned+' triệu.'+(x.due?' Còn phải nộp '+x.due+' triệu.':''));
    }
    const household=s.oldRules||s.archived?null:life.close(x,span,x.sheet.t+wage+extra-base-returned,notes);
    x.sheet=add(x.sheet,{t:wage+extra-base-returned-(household?.paid||0)});
    x.turn++;
    const start=snap(s.sheet,s);
    const report={household,t,at:s.time,span,keys:resting(s)?['R']:[...keys],rank:s.rank,wage:salary[s.rank],living,extra,meal:receipt,
      label:o.label,path:x.path,echo:echo(t,s.first,s.answers),start,open:start,plan,before:snap(planned.sheet,planned),action,settled,served,monthly,cycle:end.cycle,end:snap(x.sheet,x),returned,
      outcome:s.rank!==x.rank?'Quyết định đã ký. Từ kỳ sau bạn làm '+ranks[x.rank].toLowerCase()+', nhận '+pay[x.rank]+' triệu mỗi năm.':
        t===58?'Bạn đặt chùm chìa khóa lên mặt bàn. Lần đầu sau 36 năm, ô lịch tháng tới thuộc về bạn.':''};
    const row={plan:s.plan||null,t,title,who,id,receipt,report,forced:options.filter(v=>!v.disabled).length<2,ballot:o.ballot,label:o.label,notes,keys:[...keys],rank:s.rank,after:x.rank,path:x.path,
      balance:x.sheet.t,wage,extra,take:o.take||0,spent:o.spend||0,returned,
      effects:Object.fromEntries(Object.keys(labels).map(k=>[k,(x.sheet[k]??x[k])-(s.sheet[k]??s[k])]).filter(([,v])=>v))};
    x.log=[...s.log,row];
    return x;
  }

  function retirement(s){
    if(s.turn!==59||s.time!==432)throw new Error('Chưa đến ngày nghỉ hưu');
    const a=s.answers;
    const finished=a[57]==='alone'&&s.pupil>=6;
    const legacy=!!mission(s).ending||(s.path==='craft'?s.proof>=4&&finished:
      s.path==='lead'?s.cross&&s.rank>=2&&s.trust>=0:
      s.path==='bloc'?s.ally>=5&&s.discipline===0:
      s.trust>=5&&s.family>=2);
    const stain=s.file.length>0||s.discipline>=2||s.due>0||s.stopped>=58;
    const endings={
      craft:[
        ['Cuốn sổ biết nói','Yến lật đúng trang ngay khi nghe hai cách gọi một số nhà. Mãi đến trưa em mới nhận ra hôm nay mình chưa gọi cho bạn.'],
        ['Chỉ mình bạn biết','Hôm sau, một cuộc gọi hỏi chiếc tủ nào đựng bản gốc. Bạn đọc thuộc số kệ. Đầu dây bên kia vẫn chưa biết tìm từ đâu.'],
        ['Dòng mực bên lề','Bên cạnh tên người biên soạn có thêm số kết luận kiểm tra. Người mới học cả cách bạn tra sổ và cách bạn từng bỏ qua nó.']],
      lead:[
        ['Phòng vẫn mở lúc bảy giờ','Hai phòng tự chia ca, trả xong hồ sơ trước khi bạn kịp đến chào. Tấm biển tên đã tháo. Hàng người ngoài quầy vẫn đi tới.'],
        ['Chiếc ghế quá rộng','Tấm bảng tiến độ đã kín màu xanh. Hai tổ vẫn tranh luận ai phải nhận lô sai. Không ai còn có thể đẩy tờ giấy về phía bạn.'],
        ['Người ký cuối cùng','Đoàn kiểm tra gọi đúng tên người chịu trách nhiệm trên từng dòng phân công. Con dấu đã trả, bản giải trình vẫn còn.']],
      bloc:[
        ['Số máy vẫn còn reo','Người từng nhờ bạn giới thiệu lại gọi về một suất trống. Lần đầu bạn có thể để máy reo đến hết mà không phải đến Sở sáng mai.'],
        ['Danh bạ hết hạn','Bạn gọi ba số từng nhấc máy ngay hồi còn đương chức. Hai số đã đổi, số còn lại hỏi bạn bây giờ làm ở đâu.'],
        ['Đến lượt mình được gọi','Những người từng hứa đứng cạnh bạn lần lượt xin vắng. Chỉ người bị gạt tên năm ấy đến đủ trong buổi đối chiếu cuối.']],
      local:[
        ['Một chỗ bên cửa sổ','Chị gái thôi đặt vé về một mình. Bên chợ, mấy người bán hàng dịch ghế nhường bạn một chỗ. Lần này bạn đến mua đồ ăn sáng.'],
        ['Giữa hai hàng chờ','Người ngoài chợ nhớ giờ bạn trực. Ở nhà, chị gái đã quen tự thu xếp hết mà không đợi câu trả lời của bạn.'],
        ['Tờ hẹn ở nhà','Có người đem giấy hẹn tới tận sạp của chị. Bạn không còn bàn tiếp dân để hẹn họ quay lại, chỉ còn chiếc ghế bên cạnh mình.']]
    };
    const branch=stain?2:legacy?0:1;
    let [title,story]=endings[s.path][branch];
    if(!stain&&!s.peak&&s.sheet.n>=80&&s.trust>=4){
      title='Chuyên viên của Bến Sậy';
      story='Không có lễ bàn giao chức vụ. Trước cửa phòng, người dân xếp hàng gửi trả bạn những tờ hẹn đã đóng dấu xong việc. '+story;
    }
    const object=a[41]==='book'?'cuốn hướng dẫn':a[41]==='phone'?'danh bạ viết tay':'cuốn sổ chưa mở';
    const page=a[45]==='gloss'?'những tờ khen':a[45]==='declare'?'bản tự khai':'những lần bạn đã sửa sai';
    const gift=a[47]==='quiet'?'lời của người làm trực tiếp':a[47]==='error'?'câu chuyện một hộ bị bỏ sót':'chuyện những lần vượt chỉ tiêu';
    const promise=a[46]==='student'?'Học trò giữ chìa khóa.':a[46]==='public'?'Một chìa khóa ở lại chợ.':'Người được nhóm cử đã đến nhận chìa khóa.';
    const last=office.returning(s),net=s.sheet.net;
    const souvenir=last?(last.settlement==='repair'?
      office.name(last.rival)+' mang đến một bản sao biên bản. Lần này, bên cạnh tên hai người đều có chữ ký.':
      office.name(last.boss)+' không đến. '+office.name(last.rival)+' gửi lại tờ đơn năm ấy, góc giấy in dòng “Đã chuyển đúng nơi có thẩm quyền”.'):
      net.flattery?'Bạn vừa khen món cá. Không ai ghi chép. Hôm nay người ta chỉ hỏi bạn có muốn ăn thêm cơm không.':
      net.habit?.id==='sip'?'Bạn úp chén sau một ly. Cậu chuyên viên mới ngồi cạnh cũng úp chén theo.':
      net.rounds?'Theo thói quen, bạn cầm ly đi chào từng bàn. Đến bàn cuối mới nhớ hôm nay là tiệc chia tay mình.':
      'Bạn dọn chiếc cốc vẫn để ở quầy. Dưới đáy cốc, một vòng trà in vừa khít ô ký tên.';
    return {title,story,souvenir,post:mission(s).ending,key:s.path+branch,
      desk:'Trên bàn là '+object+', '+page+' và '+gift+'. '+promise,
      home:life.ending(s),goals:life.goals(s,priorities)};
  }
  // Store only input, replay against the rules. No saved prose or balances are trusted.
  function replay(first,goals,moves,archiveThrough=0,classicThrough=0,healthThrough=Math.max(archiveThrough,classicThrough),rulesThrough=healthThrough,economyThrough=rulesThrough){
    if(!Array.isArray(first)||first.length!==8||!Array.isArray(moves)||moves.length>50)throw new Error('Sai độ dài ván');
    const history=[];
    for(const [pair,index,night,check,practice] of first){
      if(!Number.isInteger(index)||typeof pair!=='string')throw new Error('Sai lượt đầu');
      history.push(api.settle(history,[...pair],index,night,history.length<archiveThrough,history.length<classicThrough,history.length<healthThrough,check,history.length<rulesThrough,practice,history.length<economyThrough));
    }
    let x=start(history,goals);
    for(const [pair,id,night,plan] of moves){
      if(x.turn<=economyThrough)x.oldEconomy=true;
      if(x.turn<=rulesThrough)x.oldRules=true;
      if(plan)x.plan=plan;
      if(x.turn<=archiveThrough)x.archived=true;
      if(x.turn<=classicThrough)x.classic=true;
      if(x.turn<=healthThrough)x.oldHealth=true;
      x=choose(x,id,[...pair],night);
      delete x.oldEconomy;delete x.oldRules;delete x.archived;delete x.classic;delete x.oldHealth;
    }
    return {history,x};
  }
  return {resting,mission,start,prepare,evening,schedule,choose,retirement,replay,paths,labels,priorities,activities,chapters,chapter,chair,duration,assessment};
})();
if(typeof module!=='undefined')module.exports=Saga;
