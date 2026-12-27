'use strict';
const longGame=(()=>{
  const keyName='5ways.namvan.1';
  const defaults=[0,4];
  const names={
    duy:['Anh Duy',46,'Trưởng phòng Kế hoạch',22,9],
    an:['Chị An',44,'Trưởng phòng Kiểm tra',21,14],
    ha:['Chị Hà',47,'Trưởng phòng Điều phối',24,19],
    lam:['Anh Lâm',51,'Phó giám đốc nghiệp vụ',28,24],
    quynh:['Chị Quỳnh',42,'Trưởng phòng Tổng hợp',19,29],
    phuc:['Anh Phúc',49,'Trưởng phòng Xác minh',26,34],
    yen:['Yến',22,'Chuyên viên tập sự',0,30],
    sister:['Chị gái',29,'Chủ sạp hàng',7,0],
    phuong:['Chị Phương',31,'Chuyên viên thực địa',8,5],
    ngoc:['Chị Ngọc',31,'Thanh tra viên',8,5],
    dung:['Anh Dũng',40,'Cán bộ Hậu kiểm',15,15],
    vy:['Chị Vy',37,'Kế toán dự án',14,20],
    nam:['Nam',25,'Chuyên viên nhập liệu',2,10],
    tuan:['Anh Tuấn',43,'Chủ nhà thầu xây dựng',17,25],
    duc:['Anh Đức',45,'Lãnh đạo đơn vị bạn',22,25]
  };
  function profileFor(who,year,x){
    let [name,age,role,years,start]=names[who]||[...cast[who].slice(0,4),0];
    if(who==='loc')role=year<10?'Phó giám đốc':'Đã điều chuyển khỏi Sở';
    if(who==='hanh')role='Trưởng phòng Xác minh';
    if(who==='thu')role=year<10?'Giám đốc Sở':'Đã điều chuyển khỏi Sở';
    if(['hai','tam'].includes(who))role='Đã điều chuyển khỏi Sở';
    if(who==='khang')role=year>=32?'Đồng nghiệp cũ':Service.ranks[x.rival.rank]+' · đơn vị bạn';
    if(who==='ngoc'&&year>13)role='Trưởng đoàn thanh tra';
    if(who==='duc'&&x.rank===4)role='Phó giám đốc đơn vị bạn';
    if(who==='yen'&&year>=31)role='Chuyên viên';
    const now=age+year-start;
    const retired=now>=60&&!['sister','oanh','sau','tuan'].includes(who);
    return {name,age:fmt(now),role:retired?'Đã nghỉ hưu':role,
      length:fmt(years+(retired?60-age:year-start))};
  }
  const pack=rows=>rows.map(r=>[r.keys.join(''),r.choice,r.receipt?.id??null,r.check??null,r.practice??null]);
  let economyThrough=0,rulesThrough=0,night=null,archiveThrough=0,classicThrough=0,healthThrough=0;
  let x=null,first=[],goals=[...defaults],keys=['R','X'],draft=[],index=null,feedback=false;
  let volatile=null,local=true;
  function stored(){
    try{
      const data=volatile||JSON.parse(localStorage.getItem(keyName));
      if(Array.isArray(data?.first)&&data.first.length>0&&data.first.length<=8&&
         Array.isArray(data.moves)&&data.moves.length<=50)return data;
    }catch{local=false}
    return null;
  }
  function write(data){
    volatile=data;
    try{if(data)localStorage.setItem(keyName,JSON.stringify(data));else localStorage.removeItem(keyName)}
    catch{local=false}
  }
  function quitFirst(rows){
    if(rows.length)saveFirst(rows,true);
    const sheet=rows.at(-1)?.after||Service.initial(),e=Service.exposure(rows);
    toPage('home');
    showDialog('Rời Sở',`<div class="profile">${art('mail','portrait')}
      <p>${yearsOld(Service.elapsed(rows.length))} · ${rows.length} lượt · ${sheet.t} triệu</p>
      <p>${goalLabel()} · ${sheet.s}/${100-sheet.net.wear} sức</p>
      <p>Đã nhận ${e.received} triệu · Đã chi xin ưu ái ${e.spent} triệu.</p>
      ${btn('Trang chủ','close','jade')}</div>`);
  }
  function saveFirst(rows,ended=false){
    write({version:9,ended,economyThrough:state.economyThrough||0,rulesThrough:state.rulesThrough||0,healthThrough:state.healthThrough||0,classicThrough:state.classicThrough||0,archiveThrough:state.archiveThrough||0,goals,first:pack(rows),moves:[],long:false});
  }
  function save(){
    write({version:9,economyThrough,rulesThrough,ended:!!x.ended,healthThrough,classicThrough,archiveThrough,goals,first:pack(first),moves:x.log.map(r=>[r.keys.join(''),r.id,r.receipt?.id??null,r.plan]),long:true});
  }
  function startOver(){
    goals=[...defaults];economyThrough=0;rulesThrough=0;healthThrough=0;classicThrough=0;archiveThrough=0;x=null;first=[];choosePath(0);
  }
  function begin(){
    if(!stored())return startOver();
    showDialog('Ván nhà nước đã lưu',`<div class="report"><p>Chơi mới sẽ thay bản lưu khi bạn chốt lượt 1. Ván cũ sẽ không thể khôi phục.</p>
      ${btn('Tiếp tục ván cũ','life-resume','jade')+btn('Chơi mới','life-new','red')}</div>`);
  }
  function show(){
    closeDialog();
    state.page='life';state.career=0;draw();
    $('#preview').scrollTop=0;
    window.scrollTo({top:0});
    const h=$('.life-title');h?.focus({preventScroll:true});
  }
  function enter(h,game){
    Workday.clear();
    first=h;x=game;night=null;
    state.log=[];index=null;feedback=false;keys=['R','X'];save();show();
  }
  function resume(){
    const data=stored();
    if(!data)return;
    try{
      if(!Array.isArray(data.goals)||data.goals.length!==2||data.goals.some(n=>!Number.isInteger(n)||!Saga.priorities[n]))throw new Error();
      goals=data.goals;
      const count=data.first.length+data.moves.length;
      archiveThrough=data.version>=5?data.archiveThrough:count;
      classicThrough=data.version>=6?data.classicThrough:count;
      healthThrough=data.version>=7?data.healthThrough:count;
      rulesThrough=data.version>=8?data.rulesThrough:count;
      economyThrough=data.version>=9?data.economyThrough:count;
      if(!Number.isInteger(economyThrough)||economyThrough<rulesThrough||economyThrough>count)throw new Error();
      if(!Number.isInteger(rulesThrough)||rulesThrough<healthThrough||rulesThrough>count)throw new Error();
      if(!Number.isInteger(healthThrough)||healthThrough<classicThrough||healthThrough>count)throw new Error();
      if(!Number.isInteger(classicThrough)||classicThrough<archiveThrough||classicThrough>count)throw new Error();
      if(!Number.isInteger(archiveThrough)||archiveThrough<0||archiveThrough>count)throw new Error();
      if(data.long){
        const result=Saga.replay(data.first,goals,data.moves,archiveThrough,classicThrough,healthThrough,rulesThrough,economyThrough);
        if(data.ended&&result.x.turn<=58)result.x.ended=true;
        return enter(result.history,result.x);
      }
      const h=[];
      for(const [pair,i,extra,check,practice] of data.first){
        if(!Number.isInteger(i))throw new Error();
        h.push(Service.settle(h,[...pair],i,extra,h.length<archiveThrough,h.length<classicThrough,h.length<healthThrough,check,h.length<rulesThrough,practice,h.length<economyThrough));
      }
      if(data.ended){
        state.archiveThrough=archiveThrough;state.classicThrough=classicThrough;state.healthThrough=healthThrough;state.economyThrough=economyThrough;state.rulesThrough=rulesThrough;
        return quitFirst(h);
      }
      resetRun();
      const last=h.pop();state.practice=last.practice;state.check=last.check;state.economyThrough=economyThrough;state.rulesThrough=rulesThrough;state.night=last.receipt?.id;state.archiveThrough=archiveThrough;state.classicThrough=classicThrough;state.healthThrough=healthThrough;state.log=h;state.slots=last.keys;state.choice=last.choice;
      toPage('outcome');
    }catch{notify('Không đọc được bản lưu. Bạn có thể bắt đầu ván mới.')}
  }
  function resumeBtn(){
    const data=stored();
    if(!data)return '';
    const n=data.first.length+data.moves.length;
    return btn(data.ended||n===58?'Xem kết đời':'Tiếp tục · '+(data.long?n+1:n)+'/58','life-resume','gold');
  }
  function setGoals(pair){goals=[...pair]}
  const goalLabel=()=>goals.map(i=>Saga.priorities[i]).join(' · ');
  const fx=effects=>Effects.row(effects,false,true);
  const yearsOld=y=>fmt(24+y/12)+' tuổi';
  const pathName=()=>Saga.paths[x.path]?.[0]||'Chưa chọn hướng';
  const phase=()=>Math.min(58,x.turn-Number(feedback));
  const project=()=>{
    const m=Saga.mission(x);
    return m?m.title+' · '+(m.ending?'hoàn thành':m.at<x.turn?'đã khép ở lượt '+m.at:m.done+'/4 · tiếp ở lượt '+m.at):'';
  };
  function picture(image,who,quote,year){
    const whoNow=who&&profileFor(who,year,x);
    return `<figure class="scene later">${art(image,'photo',sprites[image].label)}
      ${art('tape','tape')+art('clip','clip')}
      <span class="scene-date">${Service.ranks[x.rank]} · ${yearsOld(x.time)}</span>
      ${who?`<figcaption>${art(who,'portrait')}<div class="voice"><b>${whoNow.name} · ${whoNow.age} tuổi</b>
        <small>${whoNow.role} · ${whoNow.length} năm</small><q>${quote}</q></div></figcaption>`:''}</figure>`;
  }
  function strip(){
    const m=Saga.mission(x);
    return `<div class="life-strip">
      <strong>${pathName()}</strong>
      <span>${x.locked?'Khóa từ lượt '+x.locked:x.path?'Lần đổi tiếp · lượt '+[20,28,36].find(n=>n>=x.turn):'Chọn ở lượt 13'}</span>
      ${m?`<small>${project()}</small>`:''}
      </div>`;
  }
  const warning=opt=>opt.lock?'Khóa đến khi nghỉ hưu':opt.seal||'';
  const menu=q=>Choices.group(q.options.map(o=>o.id),Choices.rule(x.turn));
  function options(q){
    return `<div class="life-options scene-choices">${menu(q).map(({i,terms,indices},pos)=>{
      const selected=indices.includes(index);
      const o=q.options[selected?index:i];
      const hint=terms?(selected?o.label:terms.hint):o.note;
      return `<button data-act="life-opt-${pos}" aria-pressed="${selected}" ${indices.every(j=>q.options[j].disabled)?'disabled':''}>
        <span class="key ${selected?'jade':o.lock||o.seal?'gold':''}">${stepCode(pos)}</span>
        <span><b>${terms?.label||o.label}</b>${hint?`<small>${hint}</small>`:''}
        ${terms&&!selected?'':fx(o.effects)}
        ${o.disabled||warning(o)?`<small class="danger">${o.disabled||warning(o)}</small>`:''}</span>
        </button>`;
    }).join('')}</div>`;
  }
  function pickScene(pos){
    if(feedback||x.turn>58)return;
    const q=Saga.prepare(x,keys,night),row=menu(q)[pos];
    if(!row)return;
    const select=i=>{
      const choice=q.options[i];
      if(!choice||choice.disabled)return;
      index=i;
      $('.scene-choices',preview).outerHTML=options(q);
      $('[data-act="life-opt-'+pos+'"]',preview).focus({preventScroll:true});
      const r=Saga.choose(x,choice.id,keys,night).log.at(-1).report;
      $('#decision-delta',preview).innerHTML=`<div class="preview-delta"><b>Dự kiến</b>${Insights.forecast(r.before,r.action,row.terms?choice.note:'')}</div>`;
      $('[data-act="life-commit"]',preview).disabled=false;
    };
    if(!row.terms)return select(row.i);
    Choices.ask(row,q.options.map(o=>({...o,effects:fx(o.effects)})),select);
  }
  function lifeChoice(){
    const goal=Career.opportunity(x);
    return goal!=null?['Ưu tiên · '+Saga.priorities[goal],...Career.trade[goal]]:Career.events[x.turn];
  }
  function decisions(){
    const {turn:t,plan={}}=x,job=Career.jobs[x.rank],event=lifeChoice();
    const boss=Office.chief(t),[preference,slot]=Career.cultures[boss];
    const group=(type,items,start=0)=>'<div class="work-picks">'+items.map(([label,effects,rate,months],i)=>{
      const selected=plan[type]===i+start;
      const term=rate?'<small>'+rate+' tr/tháng × '+months+' tháng</small>':'';
      return '<button data-act="life-'+type+'-'+(i+start)+'" aria-pressed="'+selected+'"><b>'+label+'</b>'+
        fx(effects)+term+'</button>';
    }).join('')+'</div>';
    const health=x.sheet.s;
    const clinic=health>=20&&health<80&&keys.includes('R');
    const care=health<60?health<20?'Nghỉ điều trị bắt buộc':health<40?'Làm thêm mất 3 sức. Bỏ nghỉ mất 2 thành tích.':'Làm thêm mất 1 sức.':'';
    const stand=Career.join(t);
    const short=Service.ranks[x.rank];
    const progress=goal=>{
      const held=x.plans.filter(p=>p.goal===goal);
      return held.length?' · Đã giữ '+held.filter(p=>!p.choice).length+'/'+held.length:'';
    };
    return `<div class="workbench">
      <div class="work-chief">${art(boss)}<span><b>${Office.name(boss)}</b> · ${preference}</span>
        ${art(slot==='X'?'folder':slot==='V'?'phuong':slot==='B'?boss:Effects.asset('n'))}</div>
      ${health<80?`<div class="care-row">${Effects.icon('s')} ${Career.condition(health)} · ${care}
        ${clinic?group('clinic',[['Đi khám', {t:-6,s:12}]],1):health>=20?'Xếp nghỉ để khám':''}</div>`:''}
      ${!Saga.resting(x)&&keys.includes('X')?`<details ${(plan.job||x.rank!==x.log.at(-1)?.rank)?'open':''}><summary>${short} · ${job[0]}</summary>${group('job',job.slice(1),1)}</details>`:''}
      ${stand?`<details open><summary>Đứng cùng nhóm nào?</summary>
        ${x.team!=null?'<small>Đang cùng nhóm '+Career.teams[x.team][0]+'. Đổi nhóm '+fx({ally:-2,chair:-1,phone:-2})+'</small>':''}
        ${group('team',Career.teams.map(([label,,effects])=>[label,effects]))}</details>`:''}
      ${event?`<div class="life-milestone"><b>${event[0]}${Career.opportunity(x)!=null?progress(Career.opportunity(x)):''}</b>${group('life',event.slice(1))}</div>`:''}
    </div>`;
  }
  function setPlan(type,i){
    const plan={...x.plan};
    if(plan[type]===i)delete plan[type];else plan[type]=i;
    x={...x,plan};index=null;night=null;
    draw();
    const el=$('[data-act="life-'+type+'-'+i+'"]',preview);
    if(el){const panel=el.closest('details');if(panel)panel.open=true;el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  }
  function file(){
    return `<details class="career-notes"><summary>Dấu vết · ${x.file.length}</summary>
      ${x.file.map(i=>'<p>Lượt '+i.t+' · '+i.witness+' · '+i.record+(i.amount?' ('+Insights.signed(i.amount)+' triệu)':'')+'</p>').join('')||'Chưa có dấu vết.'}
      <p>Đã nộp lại ${x.returned} triệu · Còn phải nộp ${x.due} triệu.</p></details>
      <details class="career-notes"><summary>Gia đình · Nợ ${x.debt} triệu</summary>
      ${x.bills.map(b=>'<p>'+b.label+' · '+b.rate+' triệu × '+b.months+' tháng nữa</p>').join('')}
      ${x.plans.map(p=>'<p>Lượt '+p.t+' · '+p.label+'</p>').join('')}
      <p>${x.visits} lần đi khám · ${x.leave} kỳ nghỉ điều trị</p></details>`;
  }
  const goalsView=()=>Career.goals(x,Saga.priorities).map(g=>'<div class="life-goal"><b>'+g.label+'</b><p>'+g.text+'</p></div>').join('');
  function earlyView(){
    return `<div class="board life-finish"><div>${picture('sunset',null)}</div>
      <section class="story paper"><span class="stamp">${yearsOld(x.time)} · ${Service.ranks[x.rank]}</span>
      <h1 class="life-title" tabindex="-1">${x.time>=252?'Nghỉ hưu sớm':'Rời Sở'}</h1>
      <p class="blurb">Bạn trả thẻ sau ${fmt(x.time/12)} năm. Sổ lương dừng ở đây. Bạn còn ${x.sheet.t} triệu.</p>
      <p class="blurb">${Career.ending(x)}</p>${goalsView()}${file()}
      <div class="card-actions">${btn('Trang chủ','home','jade')}</div></section></div>`;
  }
  function prompt(q){
    const t=x.turn;
    const audit=[14,22,31,39,45,54,58].includes(t);
    const special=[13,20,28,36].includes(t)&&!x.locked;
    const m=Saga.mission(x);
    return `<h1 tabindex="-1" class="life-title">${q.title}</h1><p class="blurb">${q.story}</p>
      ${special?`<p class="dispatch">${t===13?'Chọn hướng đầu tiên miễn phí.':t===36?'Chốt lần cuối. Mọi hướng đều sẽ khóa.':'Giữ hướng không tốn phí. Đổi hướng phải chờ người chủ trì mới, dù đủ điểm và có tiền.'}</p>`:''}
      ${Table.pivot(q.pivot)}
      ${m?.option?`<p class="dispatch">${m.title} · Bước ${m.done+1}/4. Chỉ “${m.option.label}” giữ được nhánh này.</p>`:''}
      ${audit?`<p class="dispatch">Kiểm tra sau lựa chọn · từ 6 rủi ro sẽ bị thu hồi tiền còn giữ và đình xét.</p>`:''}
      ${Saga.resting(x)?'<p class="dispatch">Tạm giao ca · Chỉ nghỉ và xử lý bàn giao.</p>':`<button class="balance" data-act="life-calendar">${art('calendar')}<span><b>${keys.map(k=>k==='E'?Service.extraJobs[x.rank]:Saga.activities[k]).join(' → ')}</b><br>Đổi lịch · ${fmt(Saga.duration(t)/12)} năm</span>${art('next')}</button>`}
      ${q.review?Workday.roadmap(q.planned.sheet,x.rank,q.planned):''}
      ${decisions()}
      ${q.invite?.drinks?'':Table.badge(q,'life-dinner')}
      ${q.invite&&!q.invite.drinks&&!night?'<p class="caption">Chọn cách ứng xử trong cuộc gặp trên.</p>':lifeChoice()&&x.plan?.life==null?'<p class="caption">Chọn việc riêng trước khi chốt công việc.</p>':options(q)}
      <div id="decision-delta" aria-live="polite"></div>
      <div class="card-actions"><button class="btn jade" data-act="life-commit" ${index===null?'disabled':''}>${t===58?'Chốt và nghỉ hưu':q.invite?.drinks?'Xong việc · Dự tiệc':'Xác nhận'}${art('next')}</button></div>`;
  }
  function result(row){
    if(Workday.active)return Workday.timeline();
    return `<h1 tabindex="-1" class="life-title">${row.label}</h1><p class="blurb">${row.notes[0]}</p>
      ${row.notes.length>1?`<details class="career-notes" ${row.notes.length>2?'open':''}><summary>Diễn biến · ${row.notes.length-1}</summary>${row.notes.slice(1).map(n=>'<p>'+n+'</p>').join('')}</details>`:''}
      ${Table.ballot(row.ballot)}
      ${Insights.summary(row.report)}${Insights.list(row.report)}
      <p class="caption">Còn ${fmt(x.sheet.t)} triệu · ${yearsOld(x.time)}</p>
      <div class="card-actions">${btn(row.t===58?'Kết quả nghỉ hưu':'Lượt '+x.turn,'life-next','jade','next')}</div>`;
  }
  function finalView(){
    const e=Saga.retirement(x);
    return `<div class="board life-finish"><div>${picture('sunset',null)}
      <div class="life-strip"><strong>${pathName()}</strong><span>${Service.ranks[x.peak]}</span>
      <small>36 năm công tác · ${fmt(x.sheet.t)} triệu tích lũy</small>
      <small>${x.discipline} lần bị kết luận sai phạm · Còn phải nộp ${x.due} triệu</small></div></div>
      <section class="story paper"><span class="stamp">Nghỉ hưu · 60 tuổi</span>
      <h1 class="life-title" tabindex="-1">${e.title}</h1>
      <p class="blurb">${e.story}</p><p class="blurb">${e.home}</p>
      <details class="career-notes"><summary>Kỷ vật</summary><p>${e.desk}</p><p>${e.souvenir}</p></details>${file()}
      ${e.post?`<p class="blurb"><b>${project()}</b><br>${e.post}</p>`:''}
      ${StyleView.retirement(first,x)}
      <div class="pick">Hai ưu tiên đầu đời</div>
      ${e.goals.map(g=>`<div class="life-goal"><b>${g.label}</b><p>${g.text}</p></div>`).join('')}
      <div class="card-actions">${btn('Trang chủ','home','jade')}</div></section></div>`;
  }
  function screen(){
    const finished=x.ended||x.turn===59&&!feedback;
    const t=phase(),part=Saga.chapter(t);
    const row=feedback&&x.log.at(-1);
    const q=feedback||finished?null:Saga.prepare(x,keys,night);
    const content=finished?(x.ended?earlyView():finalView()):`<div class="board">
      <div class="life-side">${feedback?picture(row.t===58?'sunset':row.after>row.rank?'promotion':row.t%8===0?'handover':'keys',null):
        picture(q.image,q.who,q.quote,x.time/12)}${strip()}</div>
      <section class="story paper">${art('pin','pin')}
        <div class="folio"><span class="flag">${Saga.chapters[part-1]}</span><span class="turn">${t} / 58</span></div>
        ${feedback?result(row):prompt(q)}
      </section></div>`;
    return `${topBar(Workday.start||q?.planned.sheet||x.sheet,feedback?row.report.start:x.sheet,{career:q?.planned||x,readOnly:finished})}
      <div class="stage-inner">${content}
      ${finished||Workday.active?'':`<nav class="shortcuts">${btn('Hồ sơ','life-path','','folder')+btn('Quan hệ','life-relations','','book')}</nav>`}
      ${local?'':'<p class="life-save">Trình duyệt chặn lưu. Giữ trang này mở để giữ ván.</p>'}</div>`;
  }
  function pathBook(){
    const t=Math.min(x.turn,58);
    showDialog('Hồ sơ nghề nghiệp',`<div class="report">
      ${line('folder',Service.ranks[x.rank]+' · '+yearsOld(x.time))}
      <p>${fmt(x.time/12)} năm công tác · ${fmt((x.time-x.rankSince)/12)} năm giữ chức · ${x.rotations} lần điều chuyển ngang.</p>
      <p>${x.turn===59?'Đã nghỉ hưu':Saga.chair(t)+' chủ trì ban'+(x.executiveDue?' · Còn '+fmt((x.executiveDue-x.time)/12)+' năm đến hạn điều chuyển':'')}</p>
      <b>${pathName()} · Đã đổi ${x.changes} lần</b>
      <p>${goalLabel()}</p>${Effects.social(x,true)}${Effects.legend(['risk','ally','trust','family','proof','pupil','chair'])}
      <p>${x.team!=null?'Nhóm '+Career.teams[x.team][0]+' · '+x.teamYears+' kỳ':'Độc lập'}</p>
      ${Workday.roadmap(x.sheet,x.rank,x)}
      ${file()}
      ${btn('Quan hệ và phe phái','life-relations','gold')}
      ${project()?'<p>'+project()+'</p>':''}
      <div class="plan">${['proof','pupil','chair','due'].map(k=>`<span>${Effects.icon(k)}${Chronicle.title(k)} · ${x[k]}</span>`).join('')}</div>
    </div>`,'wide');
  }
  function relations(draft=false){
    const current=phase(),scene=feedback||x.turn===59?null:Saga.prepare(x,keys,night);
    const view=draft||!scene?x:scene.planned;
    Insights.people({t:current,sheet:view.sheet,s:view,who:scene?.who,
      profile:id=>profileFor(id,x.time/12,x),history:[...first,...x.log],end:feedback||x.turn===59,
      returnAction:draft?'life-back':''});
  }
  function calendar(){
    const scheduled=pair=>({...x,plan:{...x.plan,job:pair.includes('X')?x.plan?.job:null,clinic:pair.includes('R')?x.plan?.clinic:null}});
    const possible=pair=>{try{return Saga.schedule(scheduled(pair),pair)}catch{return null}};
    const locked=x.sheet.s<30;
    const available=Object.keys(Saga.activities);
    const valid=possible(draft);
    const plan=valid?Saga.evening(scheduled(draft),draft).plan:null;
    const icons={E:Effects.asset('t'),R:Effects.asset('s'),H:Effects.asset('n'),X:'folder',D:Effects.asset('family'),B:Office.chief(x.turn),V:x.turn>=49?'yen':'phuong'};
    const guide=Effects.guide(true,!!$('.calendar .effect-guide[open]'));
    showDialog('Xếp lịch · '+x.turn,`${locked?'Ô đầu dành cho nghỉ ngơi. ':''}${x.turn%8===0?'Ban đang bàn giao.':''}
      ${guide}<div class="slot-grid">${available.map(k=>{
        const pos=draft.indexOf(k),pair=[...draft,k];
        const off=pos>=0?locked&&k==='R':pair.length===1?!available.some(j=>possible([k,j])):!possible(pair);
        return `<button class="slot" data-act="life-slot-${k}" aria-pressed="${pos>=0}" ${off?'disabled':''}>${art(icons[k])}<span>${k==='E'?Service.extraJobs[x.rank]:Saga.activities[k]}${k==='E'?Effects.row({s:-6,family:-1,t:Service.extraIncome(x.rank,Saga.duration(x.turn))}):Effects.slot(k,x.turn,x.sheet,draft)}</span>${pos>=0?'<b>'+(pos+1)+'</b>':''}</button>`
      }).join('')}</div>
      ${Table.reminder(x.sheet,x.turn,x.rank,Saga.duration(x.turn))}
      ${Insights.comparison(draft,x.turn,Chronicle.snap(x.sheet,x),plan)}
      <div class="popup-actions"><button data-act="life-apply" class="btn jade" ${valid?'':'disabled'}>${valid?'Áp dụng':'Chọn hoạt động · '+draft.length+'/2'}</button></div>`,'wide calendar');
  }
  function commit(confirmed){
    if(feedback||x.turn>58||index===null||(lifeChoice()&&x.plan?.life==null))return;
    const q=Saga.prepare(x,keys,night),o=q.options[index];
    if(!o||o.disabled||q.invite&&!q.invite.drinks&&!night)return;
    const m=Saga.mission(x);
    const lose=m?.option&&o.id!=='project';
    if(!confirmed&&(o.change||o.lock||o.seal||o.spend||lose||x.turn===58)){
      return showDialog(x.turn===58?'Chốt ngày cuối?':'Xác nhận cam kết',`<div class="report"><b>${o.label}</b>
        ${Table.pivot(o.pivot)}
        <p>${o.note||''} ${fx(o.effects)}</p><p class="danger">${warning(o)} ${o.change?'Không thể hoàn tác giao dịch này.':''}
        ${lose?'Khép nhánh “'+m.title+'” vĩnh viễn.':''}
        ${x.turn===58?'Chốt đủ 36 năm. Không thể sửa lại quyết định.':''}</p>
        ${btn('Cân nhắc lại','close')+btn('Chốt quyết định','life-seal','red')}</div>`);
    }
    const finish=id=>{
      x=Saga.choose(x,o.id,keys,id);save();Workday.begin(x.log.at(-1).report);feedback=true;index=null;show();
    };
    if(q.invite?.drinks){
      return Table.afterWork(q.invite,o.result,id=>Saga.choose(x,o.id,keys,id).log.at(-1).report,finish);
    }
    finish(night);
  }
  function dinner(){
    if(x.turn>58||feedback)return;
    Table.open(Saga.evening(x,keys,night),id=>{
      night=id;index=null;show();
      const q=Saga.evening(x,keys,night);
      Insights.meal(q.receipt,q.plan,Chronicle.snap(q.planned.sheet,q.planned),'life-dinner');
    });
  }
  function act(action){
    const [op,arg]=action.split('-');
    if(state.page==='life'&&(x?.ended||x?.turn===59)&&!feedback&&!['new','resume','pause'].includes(op))return;
    switch(op){
      case 'new':return startOver();
      case 'resume':return resume();
      case 'relations':return relations();
      case 'contacts':return relations(true);
      case 'back':return calendar();
      case 'order':return Insights.loc(first[7].verdict);
      case 'start':{
        economyThrough=state.economyThrough||0;rulesThrough=state.rulesThrough||0;archiveThrough=state.archiveThrough||0;classicThrough=state.classicThrough||0;healthThrough=state.healthThrough||0;
        const h=[...state.log,record()];
        return enter(h,Saga.start(h,goals));
      }
      case 'opt':return pickScene(+arg);
      case 'commit':return commit(false);
      case 'seal':return commit(true);
      case 'next':if(!feedback)return;feedback=false;keys=['R','X'];index=null;night=null;show();return;
      case 'dinner':return dinner();
      case 'calendar':if(Saga.resting(x))return;draft=[...keys];return calendar();
      case 'slot':draft=draft.includes(arg)?draft.filter(k=>k!==arg):[...draft,arg];return calendar();
      case 'job':case 'team':case 'life':case 'clinic':return setPlan(op,+arg);
      case 'apply':
        if(!draft.includes('X')&&x.plan)delete x.plan.job;
        if(!draft.includes('R')&&x.plan)delete x.plan.clinic;
        keys=[...draft];index=null;night=null;show();return;
      case 'pause':return pause({career:true,finished:x.ended||x.turn===59&&!feedback,canQuit:!x.ended&&x.turn<=58});
      case 'path':return pathBook();
      case 'exit':return showDialog(x.time>=252?'Nghỉ hưu sớm?':'Rời Sở?',`<div class="report"><p>${yearsOld(x.time)} · ${x.sheet.t} triệu. Dừng lương, còn ${x.due+x.debt} triệu phải trả. Kết thúc ván tại đây và lưu kết quả.</p>
        ${btn('Ở lại','close','jade')+btn('Chốt kết đời','life-leave','red')}</div>`);
      case 'leave':
        Workday.clear();x={...x,ended:true};delete x.plan;feedback=false;save();return show();
    }
  }
  return {screen,act,saveFirst,quitFirst,begin,resumeBtn,goalLabel,setGoals,clear:()=>write(null)};
})();
