'use strict';
// Bản mẫu giao diện. Trạng thái của ván chỉ tồn tại trong cửa sổ hiện tại.
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const sprites = Object.fromEntries(KIT.items.map(item=>[item.id,item]));
const art = (id,cls='icon',desc='') => `<img draggable="false" alt="${desc}" class="${cls}" src="${sprites[id].file}">`;
const btn = (text,action,color='',icon='') => `<button class="btn ${color}" data-act="${action}">${text}${icon?art(icon):''}</button>`;
const key = (id,action,title,color='') => `<button class="key ${color}" data-act="${action}" aria-label="${title}" title="${title}">${art(id)}</button>`;
const cover = $('#overlay');
const preview = $('#demo');
const picker = $('#which');
const stats = [
  [Effects.asset('t'),'Số dư','#ffbd42','Số dư tính bằng triệu đồng, gồm cả tiền dự phòng.'],
  [Effects.asset('s'),'Sức khỏe','#fa6051','Nghỉ hồi tối đa 9 sức, không vượt trần. Uống tới bến hạ trần vĩnh viễn. Dưới 30 sức, ô đầu phải nghỉ. Từ năm thứ 6, dưới 20 sức phải nghỉ điều trị, cạn sức phải nhập viện.'],
  [Effects.asset('n'),'Nghiệp vụ','#6bcbf6','Nghiệp vụ trong cơ quan. Từ 55 điểm, mỗi lô hồ sơ khó được ghi nhận thêm một điểm.'],
  [Effects.asset('g'),'Thành tích','#ffc25b','Phần việc được ghi nhận trong báo cáo. Bạn có thể làm giỏi hơn mà vẫn bị người khác nhận công.']
];
const slots = {
  E:[Service.extraJobs[0],Effects.asset('t')],
  H:['Học nghiệp vụ',Effects.asset('n')],X:['Xử lý hồ sơ','folder'],
  L:['Tiến độ · anh Lộc','loc'],M:['Đối soát · chị Mai','mai'],
  D:['Lo việc nhà',Effects.asset('d')],R:['Nghỉ ngơi',Effects.asset('s')]
};
function meter(v,color){
  return `<span class="meter" aria-hidden="true" style="--bar:${color};--value:${v}%"><i></i></span>`
}
function hud(sheet,baseline,{career,readOnly=false}={}){
  const values=Service.publicStats(sheet),limit=sheet.limit??(100-(sheet.net?.wear||0));
  const start=baseline&&Service.publicStats(baseline);
  const tag=readOnly?'div':'button';
  return `<div class="stats">${stats.map(([img,name,color],i)=>`<${tag} ${readOnly?'role="img"':`data-act="stat-${i}"`} class="stat" title="${name}" aria-label="${name} ${values[i]} ${i?'trên '+(i===1?limit:100):'triệu đồng'}">${art(img)}<span><span class="word">${name}</span><b>${values[i]}${!i?'<em>tr</em>':''}${i===1?'<em>/'+limit+'</em>':''}</b>${start&&start[i]!==values[i]?`<small class="hud-diff ${values[i]>start[i]?'gain':'loss'}">${Insights.signed(values[i]-start[i])}</small>`:''}${i?meter(values[i],color):''}</span></${tag}>`).join('')}</div>`
}
function homeButton(action='pause'){
  return `<button class="home-menu" data-act="${action}" aria-label="Home" aria-haspopup="dialog" title="Home">
    <svg viewBox="0 0 40 40" aria-hidden="true" stroke="#251c17" stroke-linejoin="round" stroke-width="2.6">
      <path fill="#ffda86" d="M7 17 20 6l13 11v17a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z"/>
      <path fill="#158767" d="M16 36V23h8v13Z"/>
      <path fill="#ff7841" d="M2 17 18 3q2-2 4 0l16 14-4 5L20 10 6 22Z"/>
      <path fill="none" stroke="#ffcb72" stroke-width="1.6" d="M6 17 20 5l14 12"/>
    </svg></button>`;
}
function topBar(sheet=displayed(),baseline=state.log.at(-1)?.after||Service.initial(state.healthThrough>0),options={}){
  return `<header class="hud">
    ${art('logo','logo','5 Ways 2 Live')}
    ${hud(sheet,baseline,options)}
    ${homeButton(options.career?'life-pause':'pause')}
  </header>`;
}
function stars(n){
  return `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1,2,3].map(x=>art(x<=n?'star':'star-empty')).join('')}</span>`
}
function showDialog(title,inner,kind='',id='') {
  cover.className=kind;
  const status=state.tab==='demo'&&isGov()&&id!=='power'&&$('.hud .stats',preview)?.cloneNode(true);
  if(status)for(const el of $$('[data-act]',status))el.removeAttribute('data-act');
  cover.innerHTML=`${status?'<div class="modal-status" inert>'+status.outerHTML+'</div>':''}<div class="paper memo">
    <div class="popup-heading"><h2 id="overlayTitle">${title}</h2>${key('cancel','close','Đóng')}</div>
    ${inner}</div>`;
  if(!cover.open)cover.showModal();
  if(state.tab==='demo'&&modals.includes(id))picker.value=id;
  cover.scrollTop=0;
  $('.popup-heading button',cover).focus({preventScroll:true});
}
function closeDialog(){
  if(cover.open)cover.close();
  picker.value=state.page
}
const modals=['cast','notes','schedule','resign','pause','settings','summary','rotation','power'];
const pages=['home','paths','intro','story','outcome'];
const state={tab:'demo',page:'home',career:0,choice:0,slots:['H','X'],log:[],large:false,calm:false,width:'auto',filter:'all',iconSize:48,iconBg:'paper'};
const path=()=>careers[state.career];
const isGov=()=>state.career===0;
const episode=()=>isGov()?chapter[state.log.length]:path();
const turn=()=>state.log.length+1;
const sceneDone=()=>state.page==='outcome';
const archived=()=>turn()<=state.archiveThrough;
const classic=()=>turn()<=state.classicThrough;
const upcoming=()=>Service.evening(state.log,state.slots,state.night,archived(),classic());
const settle=(choice,night)=>Service.settle(state.log,state.slots,choice,night,archived(),classic(),turn()<=state.healthThrough,state.check,turn()<=state.rulesThrough,state.practice,turn()<=state.economyThrough);
const record=()=>settle(state.choice,state.night);
function completeWork(){
  if(!isGov())return toPage('outcome');
  if(Service.practiceTurns.includes(turn())&&state.practice==null)
    return Workday.practice(turn(),state.choice,completeWork);
  const finish=night=>{
    state.night=night;
    longGame.saveFirst([...state.log,record()]);
    Workday.begin(record().report);
    toPage('outcome');
  };
  const {invite}=upcoming();
  if(!invite?.drinks)return finish(null);
  Table.afterWork(invite,episode().options[state.choice][2],id=>settle(state.choice,id).report,finish);
}
const booked=()=>state.log.length+(sceneDone()&&isGov()?1:0);
const elapsed=()=>Service.elapsed(booked());
const current=()=>sceneDone()&&isGov()?record().after:state.log.at(-1)?.after||Service.initial();
const planned=()=>upcoming().sheet;
const displayed=()=>Workday.active?Workday.start:state.page==='story'&&isGov()?planned():current();
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
const years=m=>fmt(m/12)+' năm';
const stepCode=i=>'ABCDE'[i];
const pad=n=>String(n).padStart(2,'0');
const line=(id,text)=>`<div class="byline">${art(id)}<strong>${text}</strong></div>`;
function person(id){
  let [name,age,role,experience,bio]=cast[id];
  const time=isGov()?elapsed():0;
  if(id==='khang' && booked()>=4){
    const replaced=booked()===8 && record().verdict.result==='won';
    role=replaced?'Chuyên viên':booked()===8?'Tổ trưởng Xác minh':'Tổ trưởng Nhập liệu';
    bio='Khang được giao tổ khi mới 24 tuổi. Đã phụ trách '+years(time-24)+'.';
  }
  if(id==='loc'&&booked()===8){role='Phó giám đốc';bio='Anh vừa được bổ nhiệm từ vị trí trưởng phòng. Chị Hạnh nhận phòng thay anh.'}
  if(id==='mai'&&turn()===8)bio='Chị vừa nhận quyền chủ trì Ban điều phối. Anh Lộc vẫn ở Sở.';
  if(id==='loc' && booked()>=7 && booked()<8)bio='Anh chuẩn bị bàn giao Ban điều phối cho chị Mai và vẫn phụ trách Phòng Xác minh.';
  if(id==='tam'&&booked()>=5)role='Đã điều chuyển khỏi Sở';
  if(id==='hai'&&booked()===8)role='Đã bàn giao chức giám đốc';
  if(id==='thu'&&booked()>=5)role=booked()===8?'Giám đốc Sở':'Phó giám đốc Sở';
  if(id==='hanh'&&booked()===8)role='Trưởng phòng Xác minh';
  const duration=experience*12+time;
  return {name,age:fmt(age+time/12),role,bio,tenure:duration?years(duration)+(isGov()&&!['sau','oanh'].includes(id)?' công tác':' trong nghề'):'Vừa tốt nghiệp'};
}
function resetRun(i=0){
  Workday.clear();
  Orientation.reset();
  trial=null;continuation=null;state.night=null;state.archiveThrough=0;state.classicThrough=0;state.healthThrough=0;state.economyThrough=0;state.rulesThrough=0;state.practice=null;state.check=null;state.career=i;state.log=[];state.choice=0;state.slots=['H','X'];
}
function heading(label,action='paths',text='Đổi nghề'){
  return `<header class="mini-nav"><button class="brand" data-act="home" aria-label="Trang chủ">${art('logo','logo','5 Ways 2 Live')}</button>
    <span class="caption">${label}</span><div class="overhead">${btn(text,action)}${action==='home'?key('gear','settings','Cài đặt','gold'):homeButton()}</div></header>`;
}
function home(){
  return `<div class="landing">${art('city','city','Buổi sáng ở Nam Vân. Bạn đứng trước ngã đường nhìn xuống thành phố.')}
    <section class="welcome paper stack">
      <h1>${art('logo','hero-logo','5 Ways 2 Live')}</h1>
      <p>24 tuổi, bạn sẽ chọn con đường nào?</p>
      ${longGame.resumeBtn()}${btn('Bắt đầu','paths','jade','next')}
      <div>${btn('Cách chơi','help','gold')+key('gear','settings','Cài đặt','purple')}</div>
    </section></div>`
}
function paths(){
  return `<div class="start-view">${heading('Bước đầu tiên','home','Trang chủ')}
    <div class="lead"><h1>Chọn đường mưu sinh</h1>
    <p>Cùng một thành phố, năm ngày đầu đi làm. Bạn muốn thử sức ở đâu?</p></div>
    <div class="route-list">${careers.map((c,i)=>`<button class="route" data-act="route-${i}">
      <span class="route-img">${art(c.id,'')}<b>${pad(i+1)}</b></span>
      <span class="route-info"><strong>${c.name}</strong><span class="route-role">${c.role}</span>
       <span class="point">${art('check')}${c.plus}</span><span class="point">${art('clock')}${c.minus}</span></span>
      <span class="btn ${c.color}">Khám phá ${art('next')}</span></button>`).join('')}</div>
    <p class="start-note">Làm nhà nước có 58 lượt từ 24 đến 60 tuổi. Mỗi nghề còn lại có một tình huống mở đầu để thử.</p>
  </div>`;
}
function scenePhoto(speech=true){
  const e=episode(),c=path(),who=e.speaker||c.people[0],p=person(who);
  const later=isGov() && turn()>1;
  const picture=isGov()?(turn()===8&&sceneDone()?'keys':['office','queue','favor','promotion','report','mistake','handover','hearing'][turn()-1]):c.id;
  return `<figure class="scene ${later?'later':''}">
    ${art(picture,'photo',sprites[picture].label)}
    ${art('tape','tape')+art('clip','clip')}
    ${later?`<span class="scene-date">Năm thứ ${Math.floor(Service.elapsed(turn()-1)/12)+1} · Lượt ${turn()}</span>`:''}
    ${speech?`<figcaption>${art(who,'portrait')}<div class="voice"><b>${p.name} · ${p.role}</b><q>${e.quote}</q></div></figcaption>`:''}
  </figure>`;
}
function intro(){
  const c=path(),e=episode(),n=turn();
  if(isGov()){
    if(n===1)return Orientation.screen();
    const {sheet,news}=Service.opening(state.log);
    const span=Service.months[n-1];
    return `${topBar(sheet)}<div class="stage-inner orientation">
      <section class="paper stack period">
        <div class="folio"><span class="flag">Lượt ${pad(n)} / 08</span><span class="turn">${fmt(24+elapsed()/12)} tuổi</span></div>
        <h1>Lịch công tác</h1>
        ${Workday.roadmap(sheet)}
        ${news.map(s=>`<p class="dispatch">${s}</p>`).join('')}
        <div class="period-steps">
          <b>${art('calendar')}Xếp lịch</b>${art('next')}
          <b>${art('folder')}Nhận việc</b>${Office.invitations.includes(n)?art('next')+`<b>${art('clock')}Tan ca</b>`:''}
        </div>
        ${Table.reminder(sheet,n,0,span)}
        <p>Chọn hai hoạt động cho ${span} tháng tới.</p>
        <div class="card-actions">${btn('Xếp lịch','schedule','jade','calendar')}</div>
        <div class="text-nav"><button data-act="relations">Quan hệ</button><button data-act="notes">Sổ tay</button></div>
      </section></div>`;
  }
  return `<div class="start-view briefing">${heading(c.name)}
    <div class="board"><div class="brief-left">${scenePhoto(false)}</div>
      <section class="story paper">${art('pin','pin')}
        <div class="folio"><span class="flag">Ngày đầu</span><span class="turn">24 tuổi</span></div>
        <h1>${e.title}</h1><div class="job-title">${art('folder')}<div><b>${c.role}</b><small>${c.place}</small></div></div>
        <p class="blurb">${e.intro}</p>
        <div class="task"><b>Việc của bạn</b><p>${e.job}</p></div>
        <div class="card-actions">${btn('Nhận việc','story','jade','next')}</div>
      </section>
    </div></div>`;
}
function folio(){
  return `<div class="folio"><span class="flag">${isGov()?'Chương 01':path().name}</span><span class="turn">${art('calendar')} ${isGov()?'Lượt '+pad(turn())+' / 08':'Ngày đầu'}</span></div>${art('pin','pin')}`;
}
function option(i,c,selected,catalog=false){
  const [label,hint,,who]=c, artId=who||path().people[i];
  const paid=!catalog&&isGov()&&turn()===7&&i===2;
  const lack=paid?Service.budget(planned(),Service.investment(0)).short:0;
  return `<button class="btn option" data-act="${catalog?'sample':'opt'}-${i}" aria-pressed="${selected}" ${lack?'disabled':''}>
    <span class="key">${stepCode(i)}</span><span class="text"><strong>${label}</strong><small>${lack?'Còn thiếu '+lack+' triệu':hint}</small></span>
    ${art(artId,'portrait')}</button>`;
}
function openingChoices(){
  const options=episode().options;
  return Choices.group(options.map((_,i)=>i),isGov()&&turn()===3?Choices.rule(3):null);
}
function openingButtons(){
  return openingChoices().map(({i,terms,indices},pos)=>{
    const selected=indices.includes(state.choice);
    const c=terms?[terms.label,selected?terms.labels[indices.indexOf(state.choice)]+' · Số 41 mất lượt':terms.hint,'','oanh']:episode().options[i];
    return option(pos,c,selected);
  }).join('');
}
function pickOpening(pos){
  const row=openingChoices()[pos];
  if(!row)return;
  const select=i=>{
    state.choice=i;
    const buttons=$('.story .options',preview);
    buttons.innerHTML=openingButtons();
    $('[data-act="opt-'+pos+'"]',buttons).focus({preventScroll:true});
    const delta=$('#pick-delta');
    if(delta&&isGov())delta.innerHTML=Insights.choice(record().report);
  };
  if(!row.terms)return select(row.i);
  const options=episode().options.map((o,i)=>{
    const r=settle(i,state.night).report;
    return {label:o[0],effects:Effects.forecast(r.before,r.action,false,true)};
  });
  Choices.ask(row,options,select);
}
function verifyHome(){
  const slip=(address,no)=>`<span class="stub">${art('folder')}<b>Nguyễn Thị Sáu</b><small>${address}</small><strong>Hộ · ${no}</strong></span>`;
  return `<section class="story paper">${folio()}<h1>Đối chiếu 16C</h1>
    <p class="blurb">Chị Sáu cần ra bến trước 16 giờ. Chọn phiếu trùng với sổ gốc.</p>
    <div class="stubs"><div>Sổ gốc${slip('12, tổ 6','0841')}</div>
    <button data-act="verify-wrong">Phiếu A${slip('12, tổ 6','0814')}</button>
    <button data-act="verify-match">Phiếu B${slip('12, tổ 06','0841')}</button></div></section>`;
}
function decision(){
  if(isGov()&&turn()===2&&!state.check)return verifyHome();
  const e=episode();
  return `<section class="story paper">${folio()}<h1>${e.title}</h1>
    <p class="blurb">${state.check?(state.check==='match'?'Khớp mã 0841. Sổ lưu dấu bạn vừa đối chiếu.':'Khác mã hộ. Chị Vân giữ tay bạn, tìm lại phiếu 0841.')+' Khang vắng mặt. Ai đứng tên sửa?':e.scene||e.job}</p>
    ${isGov()&&turn()>1?`<details class="case-file" ${turn()===8?'open':''}><summary>${art('folder')}Yêu cầu công việc</summary><p>${e.job}</p></details>`:''}
    <div class="pick" id="pick">${e.question}</div>
    <div class="options" role="group" aria-labelledby="pick">${openingButtons()}</div>
    ${isGov()?`<div class="preview-delta" aria-live="polite"><b>Dự kiến</b><div id="pick-delta">${Insights.choice(record().report)}</div></div>`:''}
    <div class="card-actions">${btn(isGov()&&upcoming().invite?.drinks?'Xong việc · Dự tiệc':'Xác nhận','confirm','jade','next')}</div>
  </section>`;
}
function outcome(){
  if(Workday.active)return '<section class="story paper">'+Workday.timeline()+'</section>';
  const e=episode(),c=e.options[state.choice],r=isGov()?record():null,v=r?.verdict;
  const [title,story]=v?endings[v.result]:[c[0],c[2]];
  const more=isGov()?(v?btn('Tổng kết','summary','gold'):btn('Lượt tiếp','advance','jade')):btn('Đổi nghề','paths','gold');
  return `<section class="story paper">${folio()}<div class="outcome">
    ${art(v?(v.result==='won'?'cup':'folder'):c[3]||path().people[state.choice],'portrait')}
    <h1>${title}</h1><p class="blurb">${story}</p>
    ${v?'<button class="notice-link" data-act="loc-order">Anh Lộc lên Phó giám đốc · Xem quyết định ↗</button>':''}
    ${v?.result==='short'?'<p>'+v.reasons.join(' · ')+'</p>':''}
    ${v?.ballot?`<p>Hồ sơ của bạn ${v.score} · Khang ${v.rival}</p>${Table.ballot(v.ballot)}`:''}
    ${r?`${Insights.summary(r.report)}${Insights.list(r.report)}
    <p class="caption">Đã chốt ${years(elapsed())} · Tuổi ${fmt(24+elapsed()/12)}</p>
    ${r.draw?`<p>Đã dùng ${r.draw} triệu vốn dự phòng.</p>`:''}`:'<span class="stamp">Hết cảnh mở đầu</span>'}</div>
    <div class="card-actions">${isGov()?more:btn('Thử lại','story')+more}</div>
    ${v?'<div class="text-nav"><button data-act="rotation">Xem chuỗi bổ nhiệm</button></div>':''}
  </section>`;
}
function draw(){
  picker.value=state.page;
  picker.disabled=state.page==='life';
  if(state.page==='life'){
    preview.className='desk stage view-life';
    preview.innerHTML=longGame.screen();Insights.run();
    return;
  }
  for(const opt of picker.options){
    opt.hidden=!isGov()&&['schedule','notes','resign','summary','rotation','power'].includes(opt.value);
  }
  preview.className='desk stage view-'+state.page;
  if(state.page==='home')preview.innerHTML=home();
  else if(state.page==='paths')preview.innerHTML=paths();
  else if(state.page==='intro'){
    preview.innerHTML=intro();
    if($('.goal-list',preview))Orientation.update();
  }
  else preview.innerHTML=`${isGov()?topBar():''}<div class="stage-inner">
     ${isGov()?'':heading(path().name)}
     <div class="board">${scenePhoto()}${sceneDone()?outcome():decision()}</div>
     <nav class="shortcuts" aria-label="Công cụ">
      ${Workday.active?'':isGov()?(sceneDone()?btn('Nhân vật','cast','','folder'):btn('Xếp lịch','schedule','','calendar')):btn('Bối cảnh','intro','','folder')}
      ${Workday.active?'':isGov()?btn('Quan hệ','relations','','folder'):btn('Nhân vật','cast','','folder')}
      ${Workday.active?'':isGov()?btn('Sổ tay','notes','','book'):btn('Đổi nghề','paths','','next')}
     </nav></div>`;
  Insights.run();
}
function toPage(page) {
  closeDialog();
  if(page==='home'||page==='paths')resetRun();
  state.page=page;
  if(state.tab!=='demo')tab('demo');else draw();
  $('#preview').scrollTop=0;
  window.scrollTo({top:0});
  if(page==='outcome'||page==='story'){
    const node=$('.story h1');node.setAttribute('tabindex','-1');node.focus({preventScroll:true});
    if(node.getBoundingClientRect().top>innerHeight*.7)node.scrollIntoView({block:'center'});
  }
}
function choosePath(i){
  resetRun(i);toPage('intro');
}
function advance(){
  if(!sceneDone()||!isGov()||turn()>=8)return;
  state.log.push(record());state.practice=null;state.check=null;state.night=null;state.choice=0;state.slots=['R','X'];
  toPage('intro');
}
let tempSlots=[];
function schedule(keep=false){
  if(!isGov())choosePath(0);
  const base=Service.opening(state.log).sheet;
  if(!keep)tempSlots=state.page==='intro'?(base.s<30?['R']:[]):[...state.slots];
  showDialog('Xếp lịch',`${base.s<30?'<p>Ô đầu dành cho nghỉ ngơi.</p>':''}
    ${Effects.guide()}<div id="slots"></div><div class="popup-actions">${btn('Áp dụng','apply','jade','check')}</div>`,'wide calendar','schedule');
  slotList();
}
function slotList(){
  const base=Service.opening(state.log).sheet;
  const estimate=tempSlots.length===2?Office.open(Service.plan(base,turn(),tempSlots),turn(),tempSlots):base;
  $('#slots').innerHTML=`<div class="slot-grid" aria-label="Chọn hai hoạt động">
      ${Object.entries(slots).map(([id,[label,ico]])=>{
    const pos=tempSlots.indexOf(id);
    const disabled=pos<0?!Service.canPick(base,turn(),tempSlots,id):id==='R'&&base.s<30;
    return `<button class="slot" data-act="slot-${id}" aria-pressed="${pos>=0}" ${disabled?'disabled':''}>
     ${art(ico)}<span>${label}${id==='E'?Effects.row({t:Service.extraIncome(0,Service.months[turn()-1]),s:-6}):Effects.slot(id,turn(),base,tempSlots)}</span>${pos>=0?`<b>${pos+1}</b>`:''}</button>`;
  }).join('')}</div>
    ${Insights.comparison(tempSlots,turn(),Chronicle.snap(base),tempSlots.length===2?Chronicle.snap(estimate):null)}`;
  const apply=$('[data-act="apply"]',cover);
  apply.disabled=tempSlots.length!==2;
  apply.firstChild.textContent=apply.disabled?'Chọn hoạt động · '+tempSlots.length+'/2':'Nhận việc';
}
function relations(draft=false){
  const history=sceneDone()?[...state.log,record()]:state.log;
  Insights.people({t:turn(),seen:state.page==='intro'?turn()-1:turn(),sheet:draft||state.page==='intro'?Service.opening(state.log).sheet:displayed(),
    profile:person,end:sceneDone(),history,returnAction:draft?'draft-back':''});
}
function showCast(){
  const people=isGov()?Insights.staff(turn(),state.page==='intro'?turn()-1:turn()):path().people;
  showDialog('Nhân vật',`<p>${path().place} · ${isGov()?'Lượt '+turn():'Ngày đầu'}</p><div class="cast-grid">${people.map(id=>{
    const p=person(id);return `<button data-act="person-${id}">${art(id,'portrait')}<strong>${p.name}</strong><small>${p.age} tuổi · ${p.role}</small></button>`
  }).join('')}</div>`,'wide','cast');
}
function profile(id){
  const p=person(id);
  showDialog(p.name,`<div class="profile">${art(id,'portrait')}<p><strong>${p.age} tuổi · ${p.role}</strong></p><span class="tag">${p.tenure}</span><p>${p.bio}</p>${isGov()&&state.page==='intro'&&turn()===1?btn('Trở lại','close','jade'):btn('Danh sách','cast','gold')}</div>`);
}
function notes(){
  showDialog('Sổ tay',`<div class="report">
    ${line('folder',currentRole()+' · Phòng Xác minh')}
    <div class="track" aria-label="Lượt ${turn()} trong 8">${chapter.map((_,i)=>`<b class="${i<turn()?'on':''}"></b>`).join('')} ${turn()} / 8</div>
    <p>${fmt(24+elapsed()/12)} tuổi · ${years(elapsed())} công tác</p>
    <p>${longGame.goalLabel()}</p>
    ${btn('Quan hệ và phe phái','relations','gold')}
    ${btn('Lịch nhân sự','rotation','','calendar')+btn('Thử chức vụ','power','','cup')}
    ${sceneDone()?btn(turn()===8?'Tổng kết':'Nghỉ việc',turn()===8?'summary':'resign'):''}
  </div>`,'','notes');
}
function currentRole(){
  return isGov()&&turn()===8&&sceneDone()&&record().verdict.result==='won'?'Tổ trưởng':'Chuyên viên';
}
function summary(){
  const real=isGov()&&turn()===8&&sceneDone(),x=real?record().after:{...Service.initial(),t:78,s:52,n:64,g:55};
  const verdict=real?record().verdict:{result:'won'},won=verdict.result==='won';
  showDialog('Cuối chương 1',`<div class="profile"><span class="stamp">${real?'Đã chốt 5 năm':'Ván mẫu E'}</span>
    <h3>${endings[verdict.result][0]}</h3><p>${won?'Bạn nhận tổ, thu nhập chính từ năm sau là 168 triệu.':'Khang giữ tổ. Bạn tiếp tục làm chuyên viên với 132 triệu/năm.'}</p>
    ${hud(x,null,{readOnly:true})}<p>29 tuổi · 5 năm công tác · Khang 27 tuổi, đã quản lý 3 năm.</p>
    ${real&&verdict.ballot?Table.ballot(verdict.ballot):''}
    ${real?'<button class="notice-link" data-act="loc-order">Xem quyết định của anh Lộc ↗</button>':''}
    ${real?`<p>Bạn đã dành ${x.d} kỳ cho gia đình. Còn đủ trang trải ${Math.floor(x.t/8)} tháng.</p>`:''}
    ${real?btn('Chơi tiếp · Lượt 9','life-start','jade','next'):btn('Thử chức vụ','power','jade')}
    ${real?btn('Thử bản rút gọn','power-continue'):''}
    <div>${(real?btn('Lịch nhân sự','rotation','gold'):'')+btn('Chọn nghề','paths')}</div></div>`,'wide','summary');
}
function spend(){
  const b=Service.budget(planned(),Service.investment(0));
  if(b.short)return;
  showDialog('Trước khi chi',`<div class="report">${line(Effects.asset('t'),'Chi 36 triệu để được ưu ái')}
    <p>Dùng ${36-b.fromReserve} triệu từ tiền khả dụng và ${b.fromReserve} triệu vốn dự phòng. Trước khi nhận lương, bạn còn ${b.remaining} triệu, đủ sống ${b.runway} tháng trọn vẹn.</p>
    <p>Nếu nhận chức, bạn cần khoảng ${fmt(Service.promotion(0).recover)} năm để thu hồi bằng phần tăng lương. Nếu mất suất, bạn vẫn phải giải trình khoản đã chi.</p></div>
    <div class="popup-actions">${btn('Cân nhắc lại','close')+btn('Vẫn chi','finish-work','red')}</div>`);
}
function rotation(){
  const m=elapsed(),v=booked()===8?record().verdict:null;
  const {log,leaders}=Service.staffing(m,v);
  showDialog('Lịch nhân sự',`<div class="report">
    ${line('calendar','Sau '+years(m)+' · Chương 1')}
    <p>Mỗi giám đốc, phó giám đốc có kỳ điều chuyển riêng 5 năm. Cấp dưới có thể lên chức tại Sở khi ghế trên trống.</p>
    ${leaders.map(d=>`<div class="post"><b>${d.name} · ${Service.ranks[d.rank]}</b><p>Còn ${years(d.due-m)} đến kỳ điều chuyển</p>${meter((m-d.start)*100/(d.due-d.start),'#15956d')}</div>`).join('')}
    <p>${turn()<7?'Ban điều phối công bố người chủ trì mới ở lượt 7.':'Chị Mai nhận quyền chủ trì đầu lượt 8. Đây là việc phân công trong Sở.'}</p>
    ${log.map(event=>`<div><b>Mốc ${years(event.at)} · ${event.leaving} bàn giao</b><ol class="chain">${event.chain.map(c=>`<li>${c.name} → ${Service.ranks[c.to]}${c.from===null?' · từ đơn vị khác':''}</li>`).join('')}</ol></div>`).join('')}
    ${!v?'<p>Người ngoài nhận ghế thì chuỗi dừng. Nếu người trong Sở lên chức, vị trí cũ của họ sẽ được xét tiếp.</p>':''}
    ${btn('Đóng','close','jade')}</div>`,'wide','rotation');
}
function help(){
  showDialog('Cách chơi',`<div class="report"><p>Chọn một trong năm con đường. Đọc nhiệm vụ và chạm vào chân dung để biết mình sẽ làm việc với ai.</p>
    <p>Ở Phòng Xác minh, bạn xếp hai hoạt động mỗi lượt, chọn cách xử lý rồi xem hệ quả. Qua tám lượt, bạn sẽ đi từ 24 đến 29 tuổi. Chọn Chơi tiếp để đi tới lượt 58, khi bạn 60 tuổi. Từ lượt 9 có sẵn lịch nghỉ và xử lý hồ sơ. Chạm vào lịch để thay đổi.</p>
    <p>Sau khi giải quyết công việc, có kỳ bạn được mời đi ăn. Giữ trà hai bữa liền thì lần sau phòng thôi mời uống tới bến. Một lần chốt uống sẽ khóa nhánh không uống. Thói quen tiếp khách tiếp tục qua từng tháng, kể cả kỳ không có tiệc.</p>
    <p>Chạm Quan hệ để xem ai thuộc phe nào. Kết quả bữa gặp hiện ngay. Số màu trên thanh chỉ số là chênh lệch so với đầu kỳ. Sau khi chốt, lịch kể một chuyện mỗi tháng. Các sự kiện chỉ hiện trong kỳ này.</p>
    <p>Nhấn A–E để chọn, 1 hoặc 2 để trả lời câu hỏi phụ, Esc để tạm dừng hoặc đóng cửa sổ. Thử bốn nghề còn lại bằng một tình huống mở đầu cho mỗi nghề.</p>
    <p>Ván nhà nước tự lưu trên trình duyệt. Hãy chọn Tiếp tục ở trang chủ. Các bản thử khác chỉ giữ trong phiên.</p>${btn('Chọn nghề','paths','jade')}</div>`);
}
function settings(){
  showDialog('Cài đặt',`${KeySound.settings()}<label class="setting">Chữ lớn trong cảnh chơi<input type="checkbox" class="switch" data-pref="large" ${state.large?'checked':''}></label>
  <label class="setting">Giảm chuyển động<input type="checkbox" class="switch" data-pref="calm" ${state.calm?'checked':''}></label>
  <div class="popup-actions">${btn('Xong','close','jade')}</div>`,'','settings')
}
function pause({career=false,finished=false,canQuit=isGov()}={}){
  const actions=[
    btn('Tiếp tục','close','jade','next'),
    career&&!finished?btn('Hồ sơ','life-path','','folder'):'',
    btn('Cài đặt','settings','gold','gear'),
    btn('Trang chủ','home'),
    canQuit?btn('Nghỉ việc',career?'life-exit':'resign','red'):''
  ];
  showDialog('Home',`<div class="pause-menu">${actions.join('')}</div>`,'','pause');
}
function showStat(i){
  const [id,name,,tip]=stats[i];
  const reading=$('.hud [data-act="stat-'+i+'"]',preview);
  const delta=$('.hud-diff',reading||preview)?.textContent;
  showDialog(name,`<div class="profile">${art(id,'portrait')}
    ${reading?`<strong>${reading.getAttribute('aria-label')}${delta?' ('+delta+')':''}</strong>`:''}<p>${tip}</p>${btn('Đã hiểu','close','jade')}</div>`)
}


const colors=[
  ['jade','Xác nhận','#087154'],['gold','Tiếp tục','#ffb331'],['cream','Quay lại','#ffefd1'],['red','Nghỉ việc','#b72128'],['purple','Tùy chọn','#87368c']
];
function shelfHeader(title,sub) {
  return `<div class="shelf-head">${art('logo','shelf-logo','5 Ways 2 Live')}
     <div><h1>${title}</h1><p>${sub}</p></div></div>`
}
function group(name,html,full=false){
  return `<section class="sample ${full?'full':''}"><h2>${name}</h2>${html}</section>`;
}
function catalog(){
  $('#catalog').innerHTML=shelfHeader('Thành phần','Đổi độ rộng, gõ nhãn tiếng Việt và thử các trạng thái.')+`<div class="sample-grid">
   ${group('Nút và phím', `<div class="control-grid">${colors.map(([c,label,code],i)=>`<div>
     ${btn(label,'try-'+i,c)}
     <button class="key ${c}" data-act="try-${i}" aria-label="Phím ${label}">${art(['check','next','folder','cancel','pause'][i])}</button>
     <small>${c} · ${code}</small></div>`).join('')}</div>`,true)}
   ${group('Co giãn 9 vùng',`<div class="edit"><label>Nhãn nút <input id="demoLabel" maxlength="55" value="Đồng ý nhận việc"></label>
     <label>Chiều rộng <input id="demoRange" type="range" min="132" max="420" value="260"><output>260 px</output></label>
     <button class="btn jade" id="elastic" data-act="try-0">Đồng ý nhận việc</button></div>`)}
   ${group('Trạng thái',`<div class="states">${['Mặc định','Di chuột','Đang nhấn','Vô hiệu','Tiêu điểm'].map((s,i)=>`<button data-act="try-1" ${i===3?'disabled':''} class="btn gold ${['','hover','pressed','','focus-sample'][i]}">${s}</button>`).join('')}</div>`)}
   ${group('Bảng chỉ số',hud(Service.initial(),null,{readOnly:true})+btn('Xem bộ icon chỉ số','statkit','jade'),true)}
   ${group('Tình huống',`<div class="options">${chapter[0].options.map((c,i)=>option(i,c,i===0,true)).join('')}</div>`)}
   ${group('Thông báo và điểm',`<div class="stack-display"><span class="banner">Kết quả</span>
      <div class="marks"><span class="sticker">Hoàn tất!</span><span class="sticker negative">Bị trả lại</span></div>
      <div class="marks"><span class="sticker positive">+5</span><span class="sticker positive">+10</span><span class="sticker negative">−3</span></div>
      <div class="marks">${stars(1)}${stars(2)}${stars(3)}</div><p class="tip">Các mẫu phản hồi trực quan. Sao không chấm mức độ phù hợp nghề.</p></div>`)}
   ${group('Tiến độ và thời gian',`<div class="time-sample"><div class="dial">${art('clock')}<b>00:20</b></div><div class="tag">Lượt 4 / 8</div></div>
      <div class="track" aria-label="4 trên 8">${Array.from({length:8},(_,i)=>`<b class="${i<4?'on':''}"></b>`).join('')}</div>
      <p class="tip">Đồng hồ minh họa. Lượt chơi chính không giới hạn thời gian.</p>`)}
   ${group('Hộp thoại',`<div class="states">${btn('Home','pause','purple')+btn('Cài đặt','settings')+btn('Nghỉ việc','resign','red')+btn('Xếp lịch','schedule','gold')}</div>
      <label class="setting">Giảm chuyển động<input type="checkbox" data-pref="calm" class="switch" ${state.calm?'checked':''}></label>`)}
   ${group('Giấy và bìa',`<div class="papers">${[['notebook','Sổ ghi chép'],['stack','Biên bản'],['memo','Lời nhắn'],['dossier','Hồ sơ']].map(([cls,name])=>`<div class="paper ${cls}"><h3>${name}</h3><p>Phòng Xác minh<br>Nam Vân</p></div>`).join('')}</div>`,true)}
   ${group('Bảng chữ 4 × 4',`<div class="word-board"><div class="letter-grid" aria-label="Thử chọn từng chữ">${Array.from('CÔNGTYĐỒSỔTAYVIỆ').map((c,i)=>`<button class="key" data-act="letter-${i}" aria-pressed="${i>=8&&i<=12}">${c}</button>`).join('')}</div>
      <div><span class="tag" id="word" aria-live="polite">SỔTAY</span><p class="tip">Chọn hoặc bỏ từng phím để ghép chữ.</p>${btn('Xóa hết','erase','red')}</div></div>`)}
   ${group('Chữ và dấu tiếng Việt',`<div class="type-row"><div><span class="caption">Bungee · 400</span><h3>Quyết định đã ký</h3><p class="alphabet">A Ă Â B C D Đ E Ê G H I K L M N O Ô Ơ P Q R S T U Ư V X Y<br>0 1 2 3 4 5 6 7 8 9</p></div>
     <div><span class="caption">Be Vietnam Pro · 500 / 700 / 900</span><p>Chị Vân mở cuốn sổ đã giữ suốt chín năm. <b>“Khi máy báo trùng, em tìm trang này trước.”</b></p></div></div>
      <label class="tile-label">Thử bảng chữ <input id="letters" value="SỔ TAY" maxlength="16" aria-label="Chữ trên từng phím"></label><div id="tiles"></div>`)}
   </div>`;
  tileText()
}
function tileText(){
  $('#tiles').replaceChildren(...Array.from($('#letters').value.normalize('NFC').toLocaleUpperCase('vi')).map((letter,i)=>{
    const t=document.createElement('span');
    t.className='key '+(i%4===0?'jade':'');t.textContent=letter;
    if(letter.trim()==='')t.className='space'
    return t
  }))
}
const statSizes=[16,20,24,32,48,64];
function statGallery(items){
  const picker=(key,label,choices,selected)=>`<div class="filters" role="group" aria-label="${label}">
    ${choices.map(([id,text])=>`<button data-act="${key}-${id}" aria-pressed="${id===selected}">${text}</button>`).join('')}
  </div>`;
  return `<div class="stat-tools">
    ${picker('iconSize','Cỡ icon',statSizes.map(v=>[v,v+' px']),state.iconSize)}
    ${picker('iconBg','Màu nền',[['paper','Giấy sáng'],['desk','Bàn tối']],state.iconBg)}
  </div>
  <div class="stat-gallery" data-bg="${state.iconBg}" style="--sample-size:${state.iconSize}px">
    ${items.map(i=>`<button data-act="art-${i.id}">${art(i.id)}<strong>${i.label}</strong></button>`).join('')}
  </div>`;
}
function library(){
  const groups={all:'Tất cả',...KIT.groups};
  const items=KIT.items.filter(i=>state.filter==='all'||state.filter===i.group);
  const stats=state.filter==='stat';
  const format=stats?'SVG · 64 × 64 px':state.filter==='all'?'WebP và SVG':'WebP';
  $('#library').innerHTML=shelfHeader('Tài nguyên',`${items.length} tệp ${format} · Chọn hình để xem và tải về.`)+
   `<div class="filters" role="group" aria-label="Lọc tài nguyên">${Object.entries(groups).map(([k,v])=>`<button data-act="filter-${k}" aria-pressed="${state.filter===k}">${v}</button>`).join('')}</div>`+
   (stats?statGallery(items):`<div class="sprites">${items.map(i=>`<button data-act="art-${i.id}" class="sprite"><span class="checker">${art(i.id,'')}</span>
   <strong>${i.label}</strong><small>${i.width} × ${i.height} px ${i.slice?' · 9 vùng':i.group==='stat'?' · SVG':''}</small></button>`).join('')}</div>`);
}
function inspect(id) {
  const item=sprites[id],vector=item.group==='stat',format=vector?'SVG':'WebP';
  showDialog(item.label,`<div class="profile">
     <div class="checker">${art(id,'')}</div>
     <strong>${item.width} × ${item.height} px · ${format}</strong>
     ${vector?`<code>${id}</code><div class="stat-scale">${statSizes.map(size=>`<span style="--size:${size}px">${art(id)}${size}</span>`).join('')}</div>`:
       item.slice?`<p>Viền 9 vùng, theo thứ tự trên, phải, dưới, trái<br><b>${item.slice.join(' / ')} px</b></p>`:'<p>Giữ nguyên tỉ lệ gốc khi đổi cỡ.</p>'}
     <a class="btn jade" href="${item.file}" download="${item.id}.${format.toLowerCase()}">Tải ${format}</a>
  </div>`);
}
let dismiss;
function notify(message){
  clearTimeout(dismiss);
  const toast=$('.toast'); toast.textContent=message;toast.hidden=false;
  dismiss=setTimeout(()=>toast.hidden=true,2300)
}
function tab(k){
  state.tab=k;
  $$('.tools [data-tab]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.tab===k))
  $$('.surface > div').forEach(panel=>panel.hidden=panel.id!==k)
  $('.screen-select').hidden=k!=='demo';
  if(k==='catalog')catalog()
  if(k==='library')library()
  if(k==='demo')draw()
  window.scrollTo({top:0})
}
function resize(w){
  state.width=w;
  const width=w==='auto'?'100%':w+'px';
  $('.surface').style.width=width;
  $('#preview').classList.toggle('limited',w!=='auto');
  cover.style.setProperty('--max-panel',w==='auto'?'100vw':width)
  $$('.sizes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.width===w))
  $('#preview').scrollLeft=0;
}
function resign(){
  const x=current();
  showDialog('Nghỉ việc?',`<div class="report"><p>Chốt ở mốc đã nhận lương. Bạn có <strong>${x.t} triệu</strong>, đủ trang trải ${Math.floor(x.t/8)} tháng trọn vẹn.</p><p>Chốt kết đời ở lượt đã hoàn thành gần nhất.</p></div>
   <div class="popup-actions">${btn('Ở lại','close','jade')+btn('Nghỉ việc','leave','red')}</div>`,'','resign')
}
function act(id){
  if(id.startsWith('desk-'))return Workday.file(id.slice(5));
  if(id.startsWith('journal-'))return Workday.act(id.slice(8));
  if(id.startsWith('terms-'))return Choices.select(+id.slice(6));
  if(id==='loc-order')return state.page==='life'?longGame.act('order'):Insights.loc(record().verdict);
  if(id==='draft-relations')return relations(true);
  if(id==='draft-back')return schedule(true);
  if(id==='relations')return relations();
  if(id.startsWith('table-'))return Table.act(id.slice(6));
  if(id==='finish-work')return completeWork();
  if(id.startsWith('life-'))return longGame.act(id.slice(5));
  if(id.startsWith('welcome-'))return Orientation.act(id.slice(8));
  if(id.startsWith('map-'))return Insights.select(id.slice(4));
  if(id==='route-0')return longGame.begin();
  if(id==='outcome'&&state.page==='story'&&isGov())return act('confirm');
  if(pages.includes(id))return toPage(id);
  if(modals.includes(id))return ({cast:showCast,schedule,notes,resign,summary,pause,settings,rotation,power:powerMenu})[id]();
  const [action,...tail]=id.split('-'),value=tail.join('-');
  switch(action){
    case 'power':powerAct(value);break;
    case 'route':choosePath(+value);break;
    case 'help':help();break;
    case 'close':closeDialog();break;
    case 'metrics':Effects.metrics();break;
    case 'stat':showStat(+value);break;
    case 'verify':
      if(isGov()&&turn()===2&&!state.check){state.check=value;toPage('story')}break;
    case 'confirm':
      if(isGov()&&turn()===2&&!state.check)return;
      if(isGov()&&turn()===7&&state.choice===2)spend();
      else completeWork();
      break;
    case 'advance':advance();break;
    case 'opt':return pickOpening(+value);
    case 'sample':
      $$('[data-act^="'+action+'-"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act===id));
      break;
    case 'person':profile(value);break;
    case 'slot':
      if(tempSlots.includes(value))tempSlots.splice(tempSlots.indexOf(value),1);
      else if(tempSlots.length<2)tempSlots.push(value);
      slotList();$('[data-act="slot-'+value+'"]',cover)?.focus({preventScroll:true});break;
    case 'apply':
      state.slots=[...tempSlots];state.night=null;state.choice=0;toPage('story');
      break;
    case 'leave':return longGame.quitFirst(sceneDone()?[...state.log,record()]:state.log);
    case 'statkit':state.filter='stat';tab('library');break;
    case 'iconSize':
    case 'iconBg':
    case 'filter':
      state[action]=action==='iconSize'?Number(value):value;
      library();$('[data-act="'+id+'"]').focus({preventScroll:true});break;
    case 'art':inspect(value);break;
    case 'letter':
    case 'erase':
      for(const k of $$('.letter-grid .key')){
        if(action==='erase'||k.dataset.act===id)k.setAttribute('aria-pressed',action!=='erase'&&k.getAttribute('aria-pressed')!=='true');
      }
      $('#word').textContent=$$('.letter-grid [aria-pressed=true]').map(k=>k.textContent).join('')||'…';
      break;
    case 'try':notify('Thử nút · '+colors[+value][1]);break;
  }
}
document.addEventListener('click',e=>{
  if(e.target.closest("summary"))KeySound.play("details");
  const target=e.target.closest('button');
  if(!target||target.disabled)return;
  KeySound.play(target.dataset.act||"tab");
  if(target.dataset.tab)tab(target.dataset.tab)
  else if(target.dataset.width)resize(target.dataset.width)
  else if(target.dataset.act)act(target.dataset.act);
});
document.addEventListener('input',e=>{
  const el=e.target
  if(el.dataset.pref){
    state[el.dataset.pref]=el.checked;
    document.body.classList.toggle(el.dataset.pref,el.checked);
    $$('[data-pref="'+el.dataset.pref+'"]').forEach(x=>x.checked=el.checked);
  }
  if(el.id==='demoRange'){
    $('output').textContent=el.value+' px';$('#elastic').style.width=el.value+'px';
  }
  if(el.id==='demoLabel')$('#elastic').textContent=el.value||'Nút';
  if(el.id==='letters')tileText();
});
picker.addEventListener('change',()=>act(picker.value));
cover.addEventListener('click',e=>{if(e.target===cover)closeDialog()});
cover.addEventListener('close',()=>{if(!cover.open)picker.value=state.page});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||state.tab!=='demo'||/INPUT|SELECT/.test(e.target.tagName))return;
  if(cover.open){
    if(/^[12]$/.test(e.key))$('[data-act="terms-'+(Number(e.key)-1)+'"]',cover)?.click();
    return;
  }
  if(e.key==='Escape'&&!['home','paths'].includes(state.page)){
    e.preventDefault();
    return state.page==='life'?longGame.act('pause'):pause();
  }
  if(state.page==='life'){
    if(/^[abcde]$/i.test(e.key))$('[data-act="life-opt-'+'abcde'.indexOf(e.key.toLowerCase())+'"]',preview)?.click();
    return;
  }
  if(state.page==='story'&&/^[abcd]$/i.test(e.key)){
    const k='abcd'.indexOf(e.key.toLowerCase());
    $('#demo [data-act="opt-'+k+'"]')?.click();
  }
});
const params = new URLSearchParams(location.search);
const page=params.get('screen');
if(Object.hasOwn(KIT.groups,params.get('filter')))state.filter=params.get('filter');
if(params.get('solo')==='1')document.body.classList.add('solo');
const route=careers.findIndex(c=>c.id===params.get('career'));
if(route>=0){resetRun(route);state.page='intro'}
tab(['catalog','library'].includes(params.get('tab'))?params.get('tab'):'demo');
if(state.tab==='demo'&&[...pages,...modals].includes(page))act(page);
