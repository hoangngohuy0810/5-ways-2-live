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
  ['money','Tài chính','#ffbd42','Số tiền dành dụm, tính bằng triệu đồng. Lương 108 triệu, chi phí sống 96 triệu mỗi năm.'],
  ['heart','Sức khỏe','#fa6051','Dưới 30 điểm khi mở lịch, ô đầu tiên phải dành cho nghỉ ngơi.'],
  ['book','Nghiệp vụ','#6bcbf6','Nghiệp vụ trong cơ quan. Từ 55 điểm, mỗi lô hồ sơ khó được ghi nhận thêm một điểm.'],
  ['cup','Thành tích','#ffc25b','Phần việc được ghi nhận trong báo cáo. Bạn có thể làm giỏi hơn mà vẫn bị người khác nhận công.']
];
const slots = {
  H:['Học nghiệp vụ','book','−3 triệu · −3 sức · +4 nghiệp vụ',[-3,-3,4,0]],
  X:['Xử lý hồ sơ','folder','−5 sức · +4 thành tích',[0,-5,0,4]],
  L:['Tiến độ · anh Lộc','loc','−2 sức · +1 tín nhiệm Lộc · +2 liên lạc · +1 ngoại giao',[0,-2,0,0]],
  M:['Đối soát · chị Mai','mai','−2 sức · +1 tín nhiệm Mai · +2 liên lạc · +1 ngoại giao',[0,-2,0,0]],
  D:['Lo việc nhà','calendar','−2 triệu · +4 sức',[-2,4,0,0]],
  R:['Nghỉ ngơi','heart','+9 sức khỏe',[0,9,0,0]]
};
function meter(v,color){
  return `<span class="meter" aria-hidden="true" style="--bar:${color};--value:${v}%"><i></i></span>`
}
function hud(values,baseline,limit=100){
  return `<div class="stats">${stats.map(([img,name,color],i)=>`<button data-act="stat-${i}" class="stat" aria-label="${name} ${values[i]} ${i?'trên '+(i===1?limit:100):'triệu đồng'}">${art(img)}<span><span class="word">${name}</span><b>${values[i]}${!i?'<em>tr</em>':''}${i===1&&limit<100?'<em>/'+limit+'</em>':''}</b>${baseline&&baseline[i]!==values[i]?`<small class="hud-diff ${values[i]>baseline[i]?'gain':'loss'}">${Insights.signed(values[i]-baseline[i])}</small>`:''}${i?meter(values[i],color):''}</span></button>`).join('')}</div>`
}
function topBar(){
  return `<div class="hud">
    <button class="brand" data-act="home" aria-label="Trang đầu">${art('logo','logo','5 Ways 2 Live')}</button>
    ${hud(indicators(),Service.publicStats(state.log.at(-1)?.after||Service.initial()),100-displayed().net.wear)}
    <div class="overhead">${key('gear','settings','Cài đặt','gold')}${key('pause','pause','Tạm dừng','purple')}</div>
  </div>`;
}
function stars(n){
  return `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1,2,3].map(x=>art(x<=n?'star':'star-empty')).join('')}</span>`
}
function showDialog(title,inner,kind='',id='') {
  cover.className=kind;
  cover.innerHTML=`<div class="paper memo">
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
const modals=['cast','notes','schedule','resign','pause','settings','summary','finance','rotation','power'];
const pages=['home','paths','intro','story','outcome'];
const state={tab:'demo',page:'home',career:0,choice:0,slots:['H','X'],log:[],large:false,calm:false,width:'auto',filter:'all'};
const path=()=>careers[state.career];
const isGov=()=>state.career===0;
const episode=()=>isGov()?chapter[state.log.length]:path();
const turn=()=>state.log.length+1;
const sceneDone=()=>state.page==='outcome';
const archived=()=>turn()<=state.archiveThrough;
const upcoming=()=>Service.evening(state.log,state.slots,state.night,archived());
const record=()=>Service.settle(state.log,state.slots,state.choice,state.night,archived());
function dinner(){
  Table.open(upcoming(),id=>{
    state.night=id;
    if(turn()===7&&state.choice===2&&planned().t<36)state.choice=0;
    closeDialog();draw();
    const q=upcoming();
    Insights.meal(q.receipt,Chronicle.snap(q.base),Chronicle.snap(q.sheet),'dinner');
  });
}
const booked=()=>state.log.length+(sceneDone()&&isGov()?1:0);
const elapsed=()=>Service.elapsed(booked());
const current=()=>sceneDone()&&isGov()?record().after:state.log.at(-1)?.after||Service.initial();
const planned=()=>upcoming().sheet;
const displayed=()=>state.page==='story'&&isGov()?planned():current();
const indicators=()=>Service.publicStats(displayed());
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
  trial=null;continuation=null;state.night=null;state.archiveThrough=0;state.career=i;state.log=[];state.choice=0;state.slots=['H','X'];
}
function heading(label,action='paths',text='Đổi nghề'){
  return `<header class="mini-nav"><button class="brand" data-act="home" aria-label="Trang chủ">${art('logo','logo','5 Ways 2 Live')}</button>
    <span class="caption">${label}</span><div class="overhead">${btn(text,action)}${key('gear','settings','Cài đặt','gold')}</div></header>`;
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
  const news=isGov()?Service.opening(state.log).news:[];
  const staff=e.people.map(id=>{
    const p=person(id);
    return `<button class="contact" data-act="person-${id}">${art(id,'portrait')}<span>
    <strong>${p.name} · ${p.age} tuổi</strong><small>${p.role} · ${p.tenure}</small></span></button>`
  }).join('');
  const label=isGov()?`Lượt ${pad(n)} / 08 · ${years(Service.months[n-1])}`:'Ngày đầu';
  return `<div class="start-view briefing">${heading(c.name)}
    <div class="board"><div class="brief-left">${scenePhoto(false)}
      <div class="contact-caption"><b>Người bạn sẽ gặp</b><button data-act="cast">Xem hồ sơ</button></div>
      <div class="contacts">${staff}</div></div>
      <section class="story paper">${art('pin','pin')}
        <div class="folio"><span class="flag">${label}</span><span class="turn">${fmt(24+Service.elapsed(n-1)/12)} tuổi</span></div>
        <h1>${e.title}</h1><div class="job-title">${art('folder')}<div><b>${c.role}</b><small>${c.place}</small></div></div>
        <p class="blurb">${e.intro}</p>
        <div class="task"><b>Việc của bạn</b><p>${e.job}</p></div>
        ${news.map(s=>`<p class="dispatch">${s}</p>`).join('')}
        ${isGov()&&n===1?`<button class="life-priorities" data-act="life-goals">Ưu tiên · ${longGame.goalLabel()} ✎</button>`:''}
        ${isGov()?`<button class="balance" data-act="finance">${art('money')}<span><b>${current().t} triệu</b> · gồm ${current().reserve} triệu dự phòng</span>${art('next')}</button>`:''}
        <div class="card-actions">${isGov()?btn('Xếp lịch','schedule','jade','calendar'):btn('Nhận việc','story','jade','next')}</div>
        ${isGov()?'<div class="text-nav"><button data-act="relations">Quan hệ &amp; phe phái</button><button data-act="rotation">Lịch nhân sự</button><button data-act="notes">Sổ tay</button><button data-act="power">Thử chức vụ</button><button data-act="resign">Nghỉ việc</button></div>':''}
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
    const r=Service.settle(state.log,state.slots,i,state.night,archived()).report;
    return {label:o[0],effects:Insights.forecast(r.before,r.action)};
  });
  Choices.ask(row,options,select);
}
function decision(){
  const e=episode();
  return `<section class="story paper">${folio()}<h1>${e.title}</h1>
    <p class="blurb">${e.scene||e.job}</p>
    ${isGov()?Table.badge(upcoming(),'dinner'):''}
    <div class="pick" id="pick">${e.question}</div>
    <div class="options" role="group" aria-labelledby="pick">${openingButtons()}</div>
    ${isGov()?`<div class="preview-delta" aria-live="polite"><b>Ước tính riêng lựa chọn</b><div id="pick-delta">${Insights.choice(record().report)}</div></div>`:''}
    <div class="card-actions">${btn('Xác nhận','confirm','jade','next')}</div>
  </section>`;
}
function outcome(){
  const e=episode(),c=e.options[state.choice],r=isGov()?record():null,v=r?.verdict;
  const [title,story]=v?endings[v.result]:[c[0],c[2]];
  const more=isGov()?(v?btn('Tổng kết','summary','gold'):btn('Lượt tiếp','advance','jade')):btn('Đổi nghề','paths','gold');
  return `<section class="story paper">${folio()}<div class="outcome">
    ${art(v?(v.result==='won'?'cup':'folder'):c[3]||path().people[state.choice],'portrait')}
    <h1>${title}</h1><p class="blurb">${story}</p>
    ${v?'<button class="notice-link" data-act="loc-order">Anh Lộc lên Phó giám đốc · Xem quyết định ↗</button>':''}
    ${v?.ballot?`<p>Hồ sơ của bạn ${v.score} · Khang ${v.rival}</p>${Table.ballot(v.ballot)}`:''}
    ${r?`${Insights.summary(r.report)}${Insights.list(r.report)}
    <p class="caption">Đã chốt ${years(elapsed())} · Tuổi ${fmt(24+elapsed()/12)}</p>
    ${r.draw?`<p>Đã dùng ${r.draw} triệu vốn dự phòng.</p>`:''}`:'<span class="stamp">Hết cảnh mở đầu</span>'}</div>
    <div class="card-actions">${btn('Thử lại','story')+more}</div>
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
    opt.hidden=!isGov()&&['schedule','notes','resign','summary','finance','rotation','power'].includes(opt.value);
  }
  preview.className='desk stage view-'+state.page;
  if(state.page==='home')preview.innerHTML=home();
  else if(state.page==='paths')preview.innerHTML=paths();
  else if(state.page==='intro')preview.innerHTML=intro();
  else preview.innerHTML=`<div class="stage-inner">
     ${isGov()?topBar():heading(path().name)}
     <div class="board">${scenePhoto()}${sceneDone()?outcome():decision()}</div>
     <nav class="shortcuts" aria-label="Công cụ">
      ${isGov()&&!sceneDone()?btn('Xếp lịch','schedule','','calendar'):btn('Bối cảnh','intro','','folder')}
      ${isGov()?btn('Quan hệ','relations','','folder'):btn('Nhân vật','cast','','folder')}
      ${isGov()?btn('Sổ tay','notes','','book'):btn('Đổi nghề','paths','','next')}
     </nav></div>`;
  Insights.run();
}
function toPage(page) {
  closeDialog();
  if(page==='home'||page==='paths')resetRun();
  state.page=page;
  if(state.tab!=='demo')tab('demo');else draw();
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
  state.log.push(record());state.night=null;state.choice=0;state.slots=['R','X'];
  toPage('intro');
}
let tempSlots=[];
function schedule(keep=false){
  if(!isGov())choosePath(0);
  const base=Service.opening(state.log).sheet;
  if(!keep)tempSlots=state.page==='intro'?(base.s<30?['R']:[]):[...state.slots];
  showDialog('Xếp lịch',`<p>${base.s<30?'Sức khỏe dưới 30. Ô đầu dành cho nghỉ ngơi.':'Chọn hai hoạt động theo thứ tự.'} ${turn()===8?'Hai nhóm đang bàn giao.':'Lịch của anh Lộc và chị Mai trùng nhau.'}</p>
    <div id="slots"></div><div class="popup-actions">${btn('Áp dụng','apply','jade','check')}</div>`,'wide','schedule');
  slotList();
}
function slotList(){
  const base=Service.opening(state.log).sheet;
  const estimate=tempSlots.length===2?Office.open(Service.plan(base,turn(),tempSlots),turn(),tempSlots):base;
  $('#slots').innerHTML=`<div class="plan">${[0,1].map(i=>`<span>${i+1}. ${slots[tempSlots[i]]?.[0]||'Chưa chọn'}</span>`).join('')}</div>
  <div class="forecast" aria-label="${tempSlots.length===2?'Sau hai hoạt động':'Trước khi xếp lịch'}">${Service.publicStats(estimate).map((n,i)=>`<span>${art(stats[i][0],'icon',stats[i][1])}${n}${i?'':' tr'}</span>`).join('')}</div>
  <div class="slot-grid">${Object.entries(slots).map(([id,[label,ico,hint]])=>{
    const pos=tempSlots.indexOf(id);
    const disabled=pos<0?!Service.canPick(base,turn(),tempSlots,id):id==='R'&&base.s<30;
    const beforeX=base.n+(tempSlots[0]==='H'?4:0);
    return `<button class="slot" data-act="slot-${id}" aria-pressed="${pos>=0}" ${disabled?'disabled':''}>
     ${art(ico)}<span>${label}<small>${id==='X'&&beforeX>=55?hint.replace('+4','+5'):hint}</small></span>${pos>=0?`<b>${pos+1}</b>`:''}</button>`;
  }).join('')}</div><p class="tip" aria-live="polite">${tempSlots.length===2?'Thay đổi sau lịch, trước bữa gặp':'Đã chọn '+tempSlots.length+' / 2. Chỉ số đang ở đầu lượt.'}</p>
    ${Insights.comparison(tempSlots,turn(),Chronicle.snap(base),tempSlots.length===2?Chronicle.snap(estimate):null)}`;
  $('[data-act="apply"]',cover).disabled=tempSlots.length!==2;
}
function relations(draft=false){
  const history=sceneDone()?[...state.log,record()]:state.log;
  Insights.people({t:turn(),sheet:draft||state.page==='intro'?Service.opening(state.log).sheet:displayed(),
    profile:person,end:sceneDone(),history,returnAction:draft?'draft-back':''});
}
function showCast(){
  const people=[...path().people];
  if(isGov()){
    if(turn()>=3)people.push('oanh');
    if(turn()>=4)people.push('hanh','hai','tam');
    if(turn()>=5)people.push('thu');
  }
  showDialog('Người bạn gặp',`<p>${path().place} · ${isGov()?'Lượt '+turn():'Ngày đầu'}</p><div class="cast-grid">${people.map(id=>{
    const p=person(id);return `<button data-act="person-${id}">${art(id,'portrait')}<strong>${p.name}</strong><small>${p.age} tuổi · ${p.role}</small></button>`
  }).join('')}</div>`,'wide','cast');
}
function profile(id){
  const p=person(id);
  showDialog(p.name,`<div class="profile">${art(id,'portrait')}<p><strong>${p.age} tuổi · ${p.role}</strong></p><span class="tag">${p.tenure}</span><p>${p.bio}</p>${btn('Danh sách','cast','gold')}</div>`);
}
function notes(){
  const rows=sceneDone()?[...state.log,record()]:state.log;
  showDialog('Sổ tay',`<div class="report">
    ${line('folder',currentRole()+' · Phòng Xác minh')}
    <div class="track" aria-label="Lượt ${turn()} trong 8">${chapter.map((_,i)=>`<b class="${i<turn()?'on':''}"></b>`).join('')} ${turn()} / 8</div>
    <p>${fmt(24+elapsed()/12)} tuổi · ${years(elapsed())} công tác · ${displayed().t} triệu.</p>
    ${btn('Quan hệ và phe phái','relations','gold')}
    ${Table.network(displayed())}
    ${rows.map(r=>`<div><b>${Choices.code(r)} · ${chapter[r.turn-1].options[r.choice][0]}</b>
    <p>${r.keys.map(k=>slots[k][0]).join(' → ')} · ${r.after.t} triệu</p>${r.receipt?`<p>${r.receipt.label} · ${r.receipt.result}</p>`:''}${Insights.list(r.report,true)}</div>`).join('')||'<p>Chưa chốt quyết định. Bạn có thể sửa lịch trước khi chọn.</p>'}
    <hr><p>${turn()<7?'Lượt 7 công bố người chủ trì. Lượt 8 bàn giao và xét giao tổ.':'Chị Mai nhận quyền chủ trì từ đầu lượt 8. Cuối năm thứ năm xét tổ trưởng.'}</p>
    ${btn('Thu nhập và vốn','finance','gold','money')+btn('Lịch nhân sự','rotation','','calendar')}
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
    <h3>${endings[verdict.result][0]}</h3><p>${won?'Bạn nhận tổ, thu nhập chính từ năm sau là 132 triệu.':'Khang giữ tổ. Bạn tiếp tục làm chuyên viên với 108 triệu/năm.'}</p>
    ${hud(Service.publicStats(x))}<p>29 tuổi · 5 năm công tác · Khang 27 tuổi, đã quản lý 3 năm.</p>
    ${real&&verdict.ballot?Table.ballot(verdict.ballot):''}
    ${real?'<button class="notice-link" data-act="loc-order">Xem quyết định của anh Lộc ↗</button>':''}
    ${real?`<p>${state.log[2].choice===3?"Khoản 3 triệu của chị Oanh còn trong hồ sơ. ":""}Bạn đã dành ${x.d} kỳ cho gia đình. Còn đủ trang trải ${Math.floor(x.t/8)} tháng.${state.log[6].choice===2?' Khoản chi 36 triệu vẫn cần giải trình.':''}</p>`:''}
    ${real?btn('Chơi tiếp · Lượt 9','life-start','jade','next'):btn('Thử chức vụ','power','jade')}
    ${real?btn('Thử bản rút gọn','power-continue'):''}
    <div>${(real?btn('Lịch nhân sự','rotation','gold'):'')+btn('Chọn nghề','paths')}</div></div>`,'wide','summary');
}
function finance(){
  const x=displayed(),b=Service.budget(x,0);
  const {received,spent}=Service.exposure(sceneDone()?[...state.log,record()]:state.log);
  showDialog('Thu nhập và vốn',`<div class="report"><div class="balance-head">${art('money')}<span><b>${x.t} triệu đồng</b><br>${b.cash} triệu tiết kiệm · ${x.reserve} triệu dự phòng</span></div>
    <p>Lương cố định theo bậc. Chi sinh hoạt 96 triệu/năm. Tiền ngoài luồng chỉ phát sinh khi nhận một đề nghị và có thể bị thu hồi.</p>
    <p><strong>Chương 1 · Nhận ngoài luồng ${received} triệu · Chi xin ưu ái ${spent} triệu.</strong></p>
    <div class="earnings"><b>Chức vụ</b><b>Lương năm</b><b>Chi</b><b>Tích lũy</b><b>Hoàn vốn</b>
      ${Service.ranks.map((rank,i)=>{
        const plan=i<4?Service.promotion(i):null;
        return `<span>${rank}</span><span>${fmt(Service.pay[i])}</span>${['cost','save','recover'].map(field=>`<span>${plan?fmt(plan[field]):'—'}</span>`).join('')}`
      }).join('')}</div>
    <p>Tiền tính bằng triệu đồng. Hai cột cuối tính theo năm, chỉ dựa vào lương. Tích lũy tính từ 0, hoàn vốn tính từ phần tăng lương nếu trúng. Có thể dự xét mà không chi.</p>
    ${btn('Thử chức vụ','power','jade')}</div>`,'wide','finance');
}
function spend(){
  const b=Service.budget(planned(),Service.investment(0));
  if(b.short)return;
  showDialog('Trước khi chi',`<div class="report">${line('money','Chi 36 triệu để được ưu ái')}
    <p>Dùng ${36-b.fromReserve} triệu từ tiền khả dụng và ${b.fromReserve} triệu vốn dự phòng. Trước khi nhận lương, bạn còn ${b.remaining} triệu, đủ sống ${b.runway} tháng trọn vẹn.</p>
    <p>Nếu nhận chức, bạn cần khoảng ${fmt(Service.promotion(0).recover)} năm để thu hồi bằng phần tăng lương. Nếu mất suất, bạn vẫn phải giải trình khoản đã chi.</p></div>
    <div class="popup-actions">${btn('Cân nhắc lại','close')+btn('Vẫn chi','outcome','red')}</div>`);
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
    <p>Từ lượt 2 có lời mời sau giờ làm. Chạm vào thẻ bữa gặp để đổi ý trước khi xác nhận. Uống làm giảm cả sức hiện tại và mức hồi tối đa. Mở Sổ tay để xem ai còn giữ liên lạc.</p>
    <p>Chạm Quan hệ để xem ai thuộc phe nào. Kết quả bữa gặp hiện ngay. Số màu trên thanh chỉ số là chênh lệch so với đầu kỳ. Sau khi chốt, lịch kể một chuyện mỗi tháng. Mở Sổ tay hoặc Nhật ký để đọc lại.</p>
    <p>Nhấn A–E để chọn, 1 hoặc 2 để trả lời câu hỏi phụ, Esc để tạm dừng hoặc đóng cửa sổ. Thử bốn nghề còn lại bằng một tình huống mở đầu cho mỗi nghề.</p>
    <p>Ván nhà nước tự lưu trên trình duyệt. Hãy chọn Tiếp tục ở trang chủ. Các bản thử khác chỉ giữ trong phiên.</p>${btn('Chọn nghề','paths','jade')}</div>`);
}
function settings(){
  showDialog('Cài đặt',`${KeySound.settings()}<label class="setting">Chữ lớn trong cảnh chơi<input type="checkbox" class="switch" data-pref="large" ${state.large?'checked':''}></label>
  <label class="setting">Giảm chuyển động<input type="checkbox" class="switch" data-pref="calm" ${state.calm?'checked':''}></label>
  <div class="popup-actions">${btn('Xong','close','jade')}</div>`,'','settings')
}
function pause(){
  showDialog('Tạm dừng',`<div class="pause-menu">${btn('Tiếp tục','close','jade')+btn('Cài đặt','settings','gold')+btn('Trang đầu','home')+(isGov()?btn('Nghỉ việc','resign','red'):'')}</div>`,'','pause')
}
function showStat(i){
  if(i===0)return finance();
  const [id,name,,tip]=stats[i];
  showDialog(name,`<div class="profile">${art(id,'portrait')}<p>${tip}</p>${btn('Đã hiểu','close','jade')}</div>`)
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
   ${group('Bảng chỉ số',hud([30,72,40,10]),true)}
   ${group('Tình huống',`<div class="options">${chapter[0].options.map((c,i)=>option(i,c,i===0,true)).join('')}</div>`)}
   ${group('Thông báo và điểm',`<div class="stack-display"><span class="banner">Kết quả</span>
      <div class="marks"><span class="sticker">Hoàn tất!</span><span class="sticker negative">Bị trả lại</span></div>
      <div class="marks"><span class="sticker positive">+5</span><span class="sticker positive">+10</span><span class="sticker negative">−3</span></div>
      <div class="marks">${stars(1)}${stars(2)}${stars(3)}</div><p class="tip">Các mẫu phản hồi trực quan. Sao không chấm mức độ phù hợp nghề.</p></div>`)}
   ${group('Tiến độ và thời gian',`<div class="time-sample"><div class="dial">${art('clock')}<b>00:20</b></div><div class="tag">Lượt 4 / 8</div></div>
      <div class="track" aria-label="4 trên 8">${Array.from({length:8},(_,i)=>`<b class="${i<4?'on':''}"></b>`).join('')}</div>
      <p class="tip">Đồng hồ minh họa. Lượt chơi chính không giới hạn thời gian.</p>`)}
   ${group('Hộp thoại',`<div class="states">${btn('Tạm dừng','pause','purple')+btn('Cài đặt','settings')+btn('Nghỉ việc','resign','red')+btn('Xếp lịch','schedule','gold')}</div>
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
function library(){
  const groups={all:'Tất cả',...KIT.groups};
  $('#library').innerHTML=shelfHeader('Tài nguyên',`${KIT.items.length} tệp WebP · Mở một hình để xem kích thước, vùng co giãn và tải về.`)+
   `<div class="filters" role="group" aria-label="Lọc tài nguyên">${Object.entries(groups).map(([k,v])=>`<button data-act="filter-${k}" aria-pressed="${state.filter===k}">${v}</button>`).join('')}</div>
   <div class="sprites">${KIT.items.filter(i=>state.filter==='all'||state.filter===i.group).map(i=>`<button data-act="art-${i.id}" class="sprite"><span class="checker">${art(i.id,'')}</span>
   <strong>${i.label}</strong><small>${i.width} × ${i.height} px ${i.slice?' · 9 vùng':''}</small></button>`).join('')}</div>`;
}
function inspect(id) {
  const item=sprites[id];
  showDialog(item.label,`<div class="profile">
     <div class="checker">${art(id,'')}</div>
     <strong>${item.width} × ${item.height} px · WebP</strong>
     ${item.slice?`<p>Viền 9 vùng, theo thứ tự trên, phải, dưới, trái<br><b>${item.slice.join(' / ')} px</b></p>`:'<p>Giữ nguyên tỉ lệ gốc khi đổi cỡ.</p>'}
     <a class="btn jade" href="${item.file}" download="${item.id}.webp">Tải ảnh</a>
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
  showDialog('Nghỉ việc?',`<div class="report"><p>Chốt ở mốc đã nhận lương. Bạn có <strong>${x.t} triệu</strong>, đủ trang trải ${Math.floor(x.t/8)} tháng trọn vẹn.</p><p>Kinh nghiệm và khoản cần giải trình sẽ hiện trên phiếu tạm dừng.</p></div>
   <div class="popup-actions">${btn('Ở lại','close','jade')+btn('Nghỉ việc','leave','red')}</div>`,'','resign')
}
function act(id){
  if(id.startsWith('terms-'))return Choices.select(+id.slice(6));
  if(id==='loc-order')return state.page==='life'?longGame.act('order'):Insights.loc(record().verdict);
  if(id==='draft-relations')return relations(true);
  if(id==='draft-back')return schedule(true);
  if(id==='relations')return relations();
  if(id.startsWith('table-'))return Table.act(id.slice(6));
  if(id==='dinner')return dinner();
  if(id.startsWith('life-'))return longGame.act(id.slice(5));
  if(state.page==='life'&&id.startsWith('stat-'))return longGame.act(id==='stat-0'?'funds':'path');
  if(id==='route-0')return longGame.begin();
  if(id==='outcome'&&state.page==='story'&&turn()===7&&state.choice===2&&isGov())
    longGame.saveFirst([...state.log,record()]);
  if(pages.includes(id))return toPage(id);
  if(modals.includes(id))return ({cast:showCast,schedule,notes,resign,summary,pause,settings,finance,rotation,power:powerMenu})[id]();
  const [action,...tail]=id.split('-'),value=tail.join('-');
  switch(action){
    case 'power':powerAct(value);break;
    case 'route':choosePath(+value);break;
    case 'help':help();break;
    case 'close':closeDialog();break;
    case 'stat':showStat(+value);break;
    case 'confirm':
      if(isGov()&&turn()===7&&state.choice===2)spend();
      else {
        if(isGov())longGame.saveFirst([...state.log,record()]);
        toPage('outcome');
        if(isGov()&&turn()===8)Insights.loc(record().verdict);
      }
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
      if(upcoming().invite)dinner();else notify('Đã xếp lịch · Chỉ số đã cập nhật');break;
    case 'leave':{
      if(booked())longGame.clear();
      const rows=sceneDone()?[...state.log,record()]:state.log;
      const description=`${years(elapsed())} công tác · ${current().t} triệu đồng${rows[2]?.choice===3?' · Đã nhận 3 triệu của chị Oanh':''}${rows[6]?.choice===2?' · Cần giải trình 36 triệu':''}`;
      toPage('paths');
      showDialog('Đã nghỉ việc',`<div class="profile">${art('mail','portrait')}<p>${description}</p>${btn('Chọn nghề','close','jade')}</div>`);break;
    }
    case 'filter':
      state.filter=value;library();$('[data-act="'+id+'"]').focus({preventScroll:true});break;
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
  if(state.page==='life'){
    if(e.key==='Escape')longGame.act('pause');
    else if(/^[abcde]$/i.test(e.key))$('[data-act="life-opt-'+'abcde'.indexOf(e.key.toLowerCase())+'"]',preview)?.click();
    return;
  }
  if(e.key==='Escape'){if(!['home','paths'].includes(state.page))pause();return}
  if(state.page==='story'&&/^[abcd]$/i.test(e.key)){
    const k='abcd'.indexOf(e.key.toLowerCase());
    $('#demo [data-act="opt-'+k+'"]')?.click();
  }
});
const params = new URLSearchParams(location.search);
const page=params.get('screen');
if(params.get('solo')==='1')document.body.classList.add('solo');
const route=careers.findIndex(c=>c.id===params.get('career'));
if(route>=0){resetRun(route);state.page='intro'}
tab(['catalog','library'].includes(params.get('tab'))?params.get('tab'):'demo');
if(state.tab==='demo'&&[...pages,...modals].includes(page))act(page);
