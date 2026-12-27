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
    if(who==='khang')role=year>=32?'Đồng nghiệp cũ':x.firstRank?'Chuyên viên':'Tổ trưởng Xác minh';
    if(who==='ngoc'&&year>13)role='Trưởng đoàn thanh tra';
    if(who==='duc'&&x.rank===4)role='Phó giám đốc đơn vị bạn';
    if(who==='yen'&&year>=31)role='Chuyên viên';
    const now=age+year-start;
    const retired=now>=60&&!['sister','oanh','sau','tuan'].includes(who);
    return {name,age:fmt(now),role:retired?'Đã nghỉ hưu':role,
      length:fmt(years+(retired?60-age:year-start))};
  }
  const pack=rows=>rows.map(r=>[r.keys.join(''),r.choice,r.receipt?.id??null]);
  let night=null,archiveThrough=0;
  let x=null,first=[],goals=[...defaults],choosing=[],keys=['R','X'],draft=[],index=null,feedback=false;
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
  function saveFirst(rows){
    write({version:5,archiveThrough:state.archiveThrough||0,goals,first:pack(rows),moves:[],long:false});
  }
  function save(){
    write({version:5,archiveThrough,goals,first:pack(first),moves:x.log.map(r=>[r.keys.join(''),r.id,r.receipt?.id??null]),long:true});
  }
  function startOver(){
    goals=[...defaults];archiveThrough=0;x=null;first=[];choosePath(0);
  }
  function begin(){
    if(!stored())return startOver();
    showDialog('Ván nhà nước đã lưu',`<div class="report"><p>Chơi mới sẽ thay bản lưu khi bạn chốt lượt 1. Ván cũ sẽ không thể khôi phục.</p>
      ${btn('Tiếp tục ván cũ','life-resume','jade')+btn('Chơi mới','life-new','red')}</div>`);
  }
  function show(){
    closeDialog();
    state.page='life';state.career=0;draw();
    window.scrollTo({top:0});
    const h=$('.life-title');h?.focus({preventScroll:true});
  }
  function enter(h,game){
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
      archiveThrough=data.version===5?data.archiveThrough:count;
      if(!Number.isInteger(archiveThrough)||archiveThrough<0||archiveThrough>count)throw new Error();
      if(data.long){
        const result=Saga.replay(data.first,goals,data.moves,archiveThrough);
        return enter(result.history,result.x);
      }
      const h=[];
      for(const [pair,i,extra] of data.first){
        if(!Number.isInteger(i))throw new Error();
        h.push(Service.settle(h,[...pair],i,extra,h.length<archiveThrough));
      }
      resetRun();
      const last=h.pop();state.night=last.receipt?.id;state.archiveThrough=archiveThrough;state.log=h;state.slots=last.keys;state.choice=last.choice;
      toPage('outcome');
    }catch{notify('Không đọc được bản lưu. Bạn có thể bắt đầu ván mới.')}
  }
  function resumeBtn(){
    const data=stored();
    if(!data)return '';
    const n=data.first.length+data.moves.length;
    return btn(n===58?'Xem kết đời':'Tiếp tục · '+(data.long?n+1:n)+'/58','life-resume','gold');
  }
  function goalBox(){
    const measures=['Tiền dự phòng và số lần bị kỷ luật','Lương và khoản ngoài luồng còn giữ','Chức vụ cao nhất và các lần điều chuyển','Thành tích và cách ghi công cho đồng nghiệp','Rủi ro và số tiền phải nộp lại','Thời gian lo việc nhà và mức gắn bó'];
    showDialog('Hai ưu tiên đầu đời',`<div class="report"><p>Chọn hai điều bạn muốn giữ, theo thứ tự. Sổ tay dùng hai ưu tiên để nhìn lại lúc nghỉ hưu. Bạn vẫn có thể chọn phe khác mỗi khi xếp lịch.</p>
      <div class="slot-grid">${Saga.priorities.map((v,i)=>`<button class="slot" data-act="life-goal-${i}" aria-pressed="${choosing.includes(i)}"><span>${v}<small>${measures[i]}</small></span>${choosing.includes(i)?'<b>'+(choosing.indexOf(i)+1)+'</b>':''}</button>`).join('')}</div>
      ${choosing.length===2?btn('Giữ lựa chọn','life-goalsave','jade'):'Chọn đủ hai ưu tiên để lưu.'}</div>`,'wide');
  }
  const goalLabel=()=>goals.map(i=>Saga.priorities[i]).join(' · ');
  const fx=effects=>Object.entries(effects).filter(([k,v])=>Saga.labels[k]&&v).map(([k,v])=>(v>0?'+':'−')+fmt(Math.abs(v))+' '+Saga.labels[k]).join(' · ');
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
      <small>Sức tối đa ${100-x.sheet.net.wear} · ${Object.keys(x.sheet.net.ties).length} mối còn liên lạc</small>
      <small>Rủi ro ${x.risk} · Hậu thuẫn ${x.ally} · Dân tin ${x.trust} · Gia đình ${x.family}</small>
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
        ${terms&&!selected?'':`<small>${fx(o.effects)}</small>`}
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
      $('#decision-delta',preview).innerHTML=`<div class="preview-delta"><b>Ước tính riêng lựa chọn</b>${Insights.forecast(r.before,r.action,row.terms?choice.note:'')}</div>`;
      $('[data-act="life-commit"]',preview).disabled=false;
    };
    if(!row.terms)return select(row.i);
    Choices.ask(row,q.options.map(o=>({...o,effects:`<small>${fx(o.effects)}</small>`})),select);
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
      <button class="balance" data-act="life-calendar">${art('calendar')}<span><b>${keys.map(k=>Saga.activities[k]).join(' → ')}</b><br>Đổi lịch · ${fmt(Saga.duration(t)/12)} năm</span>${art('next')}</button>
      ${Table.badge(q,'life-dinner')+Table.ballot(q.review)}
      ${options(q)}
      <div id="decision-delta" aria-live="polite"></div>
      <div class="card-actions"><button class="btn jade" data-act="life-commit" ${index===null?'disabled':''}>${t===58?'Chốt và nghỉ hưu':'Xác nhận'}${art('next')}</button></div>`;
  }
  function result(row){
    return `<h1 tabindex="-1" class="life-title">${row.label}</h1>${row.notes.map(n=>`<p class="blurb">${n}</p>`).join('')}
      ${Table.ballot(row.ballot)}
      ${Insights.summary(row.report)}${Insights.list(row.report)}
      <p class="caption">Còn ${fmt(x.sheet.t)} triệu · ${yearsOld(x.time)}</p>
      <div class="card-actions">${btn(row.t===58?'Nhìn lại 36 năm':'Lượt '+x.turn,'life-next','jade','next')}</div>`;
  }
  function finalView(){
    const e=Saga.retirement(x);
    return `<div class="board life-finish"><div>${picture('sunset',null)}
      <div class="life-strip"><strong>${pathName()}</strong><span>${Service.ranks[x.peak]}</span>
      <small>36 năm công tác · ${fmt(x.sheet.t)} triệu tích lũy</small>
      <small>${x.discipline} lần bị kết luận sai phạm · Còn phải nộp ${x.due} triệu</small></div></div>
      <section class="story paper"><span class="stamp">Nghỉ hưu · 60 tuổi</span>
      <h1 class="life-title" tabindex="-1">${e.title}</h1>
      <p class="blurb">${e.story}</p><p class="blurb">${e.desk}</p><p class="blurb">${e.souvenir}</p>
      <p class="dispatch">${x.log.at(-1).notes.join(' ')}</p>
      ${e.post?`<p class="blurb"><b>${project()}</b><br>${e.post}</p>`:''}
      ${StyleView.retirement(first,x)}
      <details class="life-goal"><summary>Những bữa cơm còn nhớ</summary>
      <p>${x.sheet.net.rounds} bữa nâng ly, ${x.sheet.net.spent} triệu tiếp khách. Sức tối đa còn ${100-x.sheet.net.wear}. ${x.sheet.net.flattery?'Đến lúc không phải uống nữa, đã có '+x.sheet.net.flattery+' bữa người khác tìm cách lấy lòng bạn.':''}</p>
      ${Table.network(x.sheet,x)}</details>
      <div class="pick">Hai ưu tiên đầu đời</div>
      ${e.goals.map(g=>`<details class="life-goal"><summary>${g.label}</summary><p>${g.text}</p><p>Lượt ${g.memory.t} · ${g.memory.label}. ${g.memory.notes[0]}</p></details>`).join('')}
      <div class="popup-actions">${btn('Nhật ký','life-log','gold','book')+btn('Trang chủ','home','jade')}</div></section></div>`;
  }
  function screen(){
    const finished=x.turn===59&&!feedback;
    const t=phase(),part=Saga.chapter(t);
    const row=feedback&&x.log.at(-1);
    const q=feedback||finished?null:Saga.prepare(x,keys,night);
    const content=finished?finalView():`<div class="board">
      <div class="life-side">${feedback?picture(row.t===58?'sunset':row.after>row.rank?'promotion':row.t%8===0?'handover':'keys',null):
        picture(q.image,q.who,q.quote,x.time/12)}${strip()}</div>
      <section class="story paper">${art('pin','pin')}
        <div class="folio"><span class="flag">${Saga.chapters[part-1]}</span><span class="turn">${t} / 58</span></div>
        ${feedback?result(row):prompt(q)}
      </section></div>`;
    return `<div class="stage-inner"><div class="hud">
      <button class="brand" data-act="home" aria-label="Trang đầu">${art('logo','logo','5 Ways 2 Live')}</button>
      ${hud(Service.publicStats(q?.planned.sheet||x.sheet),feedback?['t','s','n','g'].map(k=>row.report.start[k]):Service.publicStats(x.sheet),100-(q?.planned.sheet||x.sheet).net.wear)}
      <div class="overhead">${key('book','life-log','Nhật ký','gold')+key('pause','life-pause','Tạm dừng','purple')}</div>
      </div>${content}
      ${finished?'':`<nav class="shortcuts">${btn('Hồ sơ','life-path','','folder')+btn('Sổ tiền','life-funds','','money')+btn('Quan hệ','life-relations','','book')}</nav>`}
      <p class="life-save">${local?'Tự lưu trên trình duyệt sau mỗi lượt.':'Trình duyệt chặn lưu. Giữ trang này mở để giữ ván.'}
      ${q?'Chênh lệch trên cùng tính từ đầu kỳ, gồm lịch và bữa gặp.':''}</p></div>`;
  }

  function journal(){
    const extra=r=>r.receipt?`<p><b>${r.receipt.title} · ${r.receipt.label}</b> · ${r.receipt.result}</p>`:'';
    const recent=x.log.map(row=>`<div class="power-note"><b>${row.t}. ${row.title} · ${row.label}</b><p>${row.notes.join(' ')}</p>${extra(row)}${Table.ballot(row.ballot)}${Insights.list(row.report,true)}
      <small>${row.keys.map(k=>Saga.activities[k]).join(' → ')} · ${fx(row.effects)} · Còn ${fmt(row.balance)} triệu</small></div>`);
    const old=first.map(r=>`<div class="power-note"><b>${Choices.code(r)}. ${chapter[r.turn-1].title}</b>
      <p>${chapter[r.turn-1].options[r.choice][0]}</p>${extra(r)}${Insights.list(r.report,true)}<small>${r.after.t} triệu</small></div>`);
    showDialog('Sổ tay · '+(first.length+recent.length)+'/58',`<div class="report"><p>${goalLabel()}</p>
      ${btn('Quan hệ và phe phái','life-relations','gold')}
      ${[...old,...recent].reverse().join('')}</div>`,'wide');
  }
  function funds(){
    const pivots=x.breaks.reduce((n,b)=>n+b.cash,0);
    const hosting=x.sheet.net.spent;
    const entries=[['Vốn ban đầu',30],['Lương',x.wage],['Sinh hoạt và chi khác',-x.expenses+pivots+hosting],['Tiếp khách và gặp riêng',-hosting],['Trả nhiệm vụ',-pivots],
      ['Tiền ngoài luồng',x.received],['Chi xin ưu ái',-x.spent],['Đã nộp lại',-x.returned],['Số dư',x.sheet.t]];
    showDialog('Sổ tiền',`<div class="report"><p>Đơn vị triệu đồng · ${fmt(x.time/12)} năm</p>
      <div class="money-log">${entries.map(([k,n])=>`<div>${k}<b>${fmt(n)}</b></div>`).join('')}</div>
      <p>Dự phòng trong số dư ${x.sheet.reserve} triệu · Còn phải nộp ${x.due} triệu.</p>
      <p>${x.turn===59?'Đã chốt kỳ lương cuối.':'Lương '+Service.pay[x.rank]+' triệu/năm · Sinh hoạt 96 triệu/năm.'}</p>
      <p>Tiền từng chi xin ưu ái không được trả lại.</p></div>`);
  }
  function pathBook(){
    const next=[20,28,36].filter(t=>x.turn<=t);
    const t=Math.min(x.turn,58);
    showDialog('Hồ sơ nghề nghiệp',`<div class="report">
      ${line('folder',Service.ranks[x.rank]+' · '+yearsOld(x.time))}
      <p>${fmt(x.time/12)} năm công tác · ${fmt((x.time-x.rankSince)/12)} năm giữ chức · ${x.rotations} lần điều chuyển ngang.</p>
      <p>${x.turn===59?'Đã nghỉ hưu':Saga.chair(t)+' chủ trì ban'+(x.executiveDue?' · Còn '+fmt((x.executiveDue-x.time)/12)+' năm đến hạn điều chuyển':'')}</p>
      <b>${pathName()} · Đã đổi ${x.changes} lần</b>
      <p>${x.locked?'Hướng đã khóa từ lượt '+x.locked+'.':(x.path?'':'Chọn hướng ở lượt 13. ')+next.map(n=>'Lượt '+n+' · '+Office.pivot({...x,turn:n}).cash+' triệu').join(' / ')}</p>
      <p>Giá ước tính theo chức và số lần đổi hiện tại. Trả một bậc nếu đang giữ chức.</p>
      ${btn('Quan hệ và phe phái','life-relations','gold')}
      ${Table.network(x.sheet,x)}
      <p>${project()}</p>
      <p>${[38,46,54].map(n=>x.log.find(r=>r.t===n)).filter(Boolean).map(r=>'Lượt '+r.t+' · '+r.label).join(' / ')}</p>
      <div class="plan">${['ally','risk','proof','trust','family','pupil','chair'].map(k=>`<span>${Saga.labels[k]} · ${x[k]}</span>`).join('')}</div>
      <p>${x.cross?'Đã':'Chưa'} chủ trì liên phòng. Lên phó giám đốc cần kinh nghiệm này. Lên giám đốc cần 2 điểm truyền nghề.</p>
      <p>Đình xét khi dưới 20 sức, còn nợ thu hồi hoặc từ 6 rủi ro. Đoàn kiểm tra ở lượt 14, 22, 31, 39, 45, 54 và 58.</p>
      <p>Chuyên môn 30 điểm. Ngoại giao, mở và giữ mối, phán đoán, hậu thuẫn và tiền 70 điểm. Cùng sếp chỉ ký một lần cho mỗi ghế.</p>
      ${btn('Sổ tiền','life-funds','gold')}</div>`,'wide');
  }
  function relations(draft=false){
    const current=phase(),view=draft||feedback||x.turn===59?x:Saga.prepare(x,keys,night).planned;
    Insights.people({t:current,sheet:view.sheet,s:view,
      profile:id=>profileFor(id,x.time/12,x),history:[...first,...x.log],end:feedback||x.turn===59,
      returnAction:draft?'life-back':''});
  }
  function calendar(){
    const possible=pair=>{try{return Saga.schedule(x,pair)}catch{return null}};
    const locked=x.sheet.s<30;
    const available=Object.keys(Saga.activities);
    const valid=possible(draft);
    const plan=valid?Saga.evening(x,draft).plan:null;
    const hints={R:'+9 sức',H:'−3 triệu · −3 sức · +4 nghiệp vụ',X:'−5 sức · +4 hoặc 5 thành tích',
      D:'−2 triệu · +4 sức · +1 gia đình',B:'−3 sức · +1 tín nhiệm ban · +2 liên lạc với '+Saga.chair(x.turn)+' · +1 ngoại giao',V:'−4 sức · +1 nghiệp vụ · +1 dân tin · +1 liên lạc, ngoại giao và phán đoán'};
    showDialog('Xếp lịch · '+x.turn,`<p>Chạm để bỏ rồi chọn lại. ${locked?'Ô đầu bắt buộc nghỉ. ':''}Theo ban trùng lịch đi cơ sở. ${x.turn%8===0?'Ban đang bàn giao.':''}</p>
      <div class="slot-grid">${available.map(k=>{
        const pos=draft.indexOf(k),pair=[...draft,k];
        const off=pos>=0?locked&&k==='R':pair.length===1?!available.some(j=>possible([k,j])):!possible(pair);
        return `<button class="slot" data-act="life-slot-${k}" aria-pressed="${pos>=0}" ${off?'disabled':''}><span>${Saga.activities[k]}<small>${hints[k]}</small></span>${pos>=0?'<b>'+(pos+1)+'</b>':''}</button>`
      }).join('')}</div>
      <p class="tip">${valid?'Thay đổi sau lịch, trước bữa gặp':'Chọn đủ hai hoạt động'}</p>
      ${Insights.comparison(draft,x.turn,Chronicle.snap(x.sheet,x),plan)}
      <div class="popup-actions"><button data-act="life-apply" class="btn jade" ${valid?'':'disabled'}>Áp dụng</button></div>`,'wide');
  }
  function commit(confirmed){
    if(feedback||x.turn>58||index===null)return;
    const o=Saga.prepare(x,keys,night).options[index];
    if(!o||o.disabled)return;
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
    x=Saga.choose(x,o.id,keys,night);save();feedback=true;index=null;show();
  }
  function dinner(){
    if(x.turn>58||feedback)return;
    Table.open(Saga.evening(x,keys,night),id=>{
      night=id;index=null;show();
      const q=Saga.evening(x,keys,night);
      Insights.meal(q.receipt,q.plan,Chronicle.snap(q.planned.sheet,q.planned),'life-dinner');
    });
  }
  function pause(){
    showDialog('Tạm dừng',`<div class="pause-menu">${btn('Tiếp tục','close','jade')+btn('Hồ sơ','life-path')+btn('Cài đặt','settings','gold')+
      btn('Trang chủ','home')+(x.turn<=58?btn('Nghỉ việc','life-exit','red'):'')}</div>`);
  }
  function act(action){
    const [op,arg]=action.split('-');
    switch(op){
      case 'new':return startOver();
      case 'resume':return resume();
      case 'relations':return relations();
      case 'contacts':return relations(true);
      case 'back':return calendar();
      case 'order':return Insights.loc(first[7].verdict);
      case 'goals':choosing=[...goals];return goalBox();
      case 'goal':choosing=choosing.includes(+arg)?choosing.filter(k=>k!==+arg):[...choosing.slice(-1),+arg];return goalBox();
      case 'goalsave':goals=[...choosing];closeDialog();return draw();
      case 'start':{
        archiveThrough=state.archiveThrough||0;
        const h=[...state.log,record()];
        return enter(h,Saga.start(h,goals));
      }
      case 'opt':return pickScene(+arg);
      case 'commit':return commit(false);
      case 'seal':return commit(true);
      case 'next':if(!feedback)return;feedback=false;keys=['R','X'];index=null;night=null;show();return dinner();
      case 'dinner':return dinner();
      case 'calendar':draft=[...keys];return calendar();
      case 'slot':draft=draft.includes(arg)?draft.filter(k=>k!==arg):[...draft,arg];return calendar();
      case 'apply':keys=[...draft];index=null;night=null;show();return dinner();
      case 'pause':return pause();
      case 'log':return journal();
      case 'path':return pathBook();
      case 'funds':return funds();
      case 'exit':return showDialog('Nghỉ việc?',`<div class="report"><p>Chốt ở ${yearsOld(x.time)}, còn ${x.sheet.t} triệu, đủ ${Math.floor(x.sheet.t/8)} tháng. Dừng lương ${Service.pay[x.rank]} triệu/năm. Còn phải nộp ${x.due} triệu. Kết thúc sớm sẽ xóa bản lưu này.</p>
        ${btn('Ở lại','close','jade')+btn('Nghỉ việc','life-leave','red')}</div>`);
      case 'leave':{
        const text=`${Service.ranks[x.rank]} · ${yearsOld(x.time)} · ${fmt(x.time/12)} năm công tác. Còn ${x.sheet.t} triệu, ${x.risk} rủi ro và ${x.due} triệu phải nộp. Đã dừng trước lượt ${x.turn}.`;
        write(null);toPage('paths');showDialog('Đã nghỉ việc',`<p>${text}</p>`);break;
      }
    }
  }
  return {screen,act,saveFirst,begin,resumeBtn,goalLabel,clear:()=>write(null)};
})();
