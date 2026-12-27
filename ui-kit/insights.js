'use strict';
const Insights=(()=>{
  const {snap,diff,title,faction,side}=Chronicle;
  const signed=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
  const negative=['risk','discipline','due'];
  const tone=(k,n)=>n===0?'flat':(n>0)!==negative.includes(k)?'good':'bad';
  const label=k=>title(k)||k;
  const amount=(k,n)=>['t','reserve','due'].includes(k)?fmt(n)+' tr':fmt(n);
  const main=['t','s','n','g'];
  function table(a,b){
    const changes=diff(a,b);
    if(!changes.length)return '<p class="no-shift">Các chỉ số giữ nguyên.</p>';
    const items=changes.map(d=>d.key);
    return `<div class="delta-map">${items.map(k=>{
      const from=a[k]??0,to=b[k]??0,change=to-from;
      return `<div class="delta-row"><span>${label(k)}</span><span>${fmt(from)} <i>→</i> <b>${fmt(to)}</b></span><strong class="${tone(k,change)}">${change?signed(change):'='}</strong></div>`;
    }).join('')}</div>`;
  }
  function ledger(r){
    return `<details class="ledger-detail"><summary>Đối chiếu từng bước</summary>
      ${Chronicle.phases(r).map(([name,a,b])=>`<h4>${name}</h4>${table(a,b)}`).join('')}
      <small>Số dư đã gồm tiền dự phòng. Mỗi khoản chỉ tính một lần.</small></details>`;
  }
  function summary(r){
    const plus=diff(r.before,r.action);
    const later=diff(r.action,r.settled);
    const income=r.wage*r.span/12,expense=r.living*r.span/12;
    const scheduleCost=r.open.t-r.plan.t;
    return `<section class="shift-report">${r.bonus&&Object.keys(r.bonus).length?'<div class="desk-pay">Đã gồm thưởng '+Effects.row(r.bonus)+'</div>':''}<h3>Riêng lựa chọn này</h3>
      ${plus.length?table(r.before,r.action):'<p class="no-shift">Lựa chọn này giữ nguyên các chỉ số hiện tại.</p>'}
      ${later.length?'<h3>Hệ quả từ trước và kiểm tra</h3>'+table(r.action,r.settled):''}
      ${r.cycle?Table.summary(r):''}
      <h3>Cả kỳ · ${r.span} tháng</h3>
      <div class="net-grid">${main.map((k,i)=>{
        const n=r.end[k]-r.start[k];
        return `<div><span>${art(stats[i][0])}${stats[i][1]}</span><b>${fmt(r.start[k])} → ${amount(k,r.end[k])}</b><strong class="${tone(k,n)}">${n?signed(n):'Giữ nguyên'}</strong></div>`;
      }).join('')}</div>
      <div class="salary-line">Lương +${fmt(income)} ${r.extra?'· Làm thêm +'+fmt(r.extra)+' ':''}· Sinh hoạt −${fmt(expense)}${scheduleCost?' · Lịch −'+fmt(scheduleCost):''}${r.returned?' · Nộp lại −'+fmt(r.returned):''} triệu</div>
      ${r.household?'<details class="career-notes"><summary>Chi riêng · '+fmt(r.household.paid)+' triệu</summary>Phụ phí tuổi '+r.household.extra+' · Cam kết '+r.household.cost+' · Điều trị '+r.household.medical+' · Tiết kiệm '+r.household.saved+' · Nợ còn '+r.household.debt+'</details>':''}
      ${ledger(r)}</section>`;
  }
  function meal(receipt,from,to,again){
    const warning=receipt.wear?'Nghỉ bù chỉ hồi được tới '+to.limit+' sức trong phần còn lại của ván, hoặc thấp hơn nếu tiếp tục uống.':
      receipt.favor?'Lượt sau, thư ký sẽ viện tới cái gật đầu này để đưa một hồ sơ lên trước.':
      receipt.image==='petition'&&receipt.id!=='repair'?'Đơn còn đó. Nếu chưa có 2 điểm liên lạc với sếp mới, bạn lỡ kỳ xét đầu tiên.':'';
    const trial=!again;
    showDialog(receipt.title,`<div class="receipt">
      <div class="receipt-head">${art(receipt.image,'table-mini')}<div><small>${receipt.image==='petition'?'KẾT QUẢ KIẾN NGHỊ':'KẾT QUẢ NGAY SAU BỮA GẶP'}</small><b>${receipt.label}</b></div></div>
      <p>${receipt.result}</p>${table(from,to)}
      ${warning?`<p class="carry">${warning}</p>`:''}
      <small>${trial?'Đã ghi vào ván thử.':'Đã tính vào lượt này. Đổi lựa chọn sẽ thay thế kết quả trên.'}</small>
      <div class="popup-actions">${again?btn('Chọn lại',again):''}${btn('Tiếp tục',trial?'power-done':'close','jade','next')}</div>
      </div>`,'wide receipt-modal');
  }
  function loc(verdict){
    const {log}=Service.staffing(60,verdict);
    const event=log.at(-1);
    const winner=event.chain.at(-1).name;
    showDialog('Quyết định bổ nhiệm',`<div class="receipt appointment">
      <div class="receipt-head">${art('loc','portrait')}<div><small>CUỐI NĂM 5 · SỞ DÂN VỤ</small><b>Anh Lộc lên Phó giám đốc</b>
      <span>54 tuổi · 31 năm công tác</span></div></div>
      <p>Anh Lộc rời ghế Trưởng phòng Xác minh, nhận nhiệm kỳ phó giám đốc 5 năm tại Sở. Lương chính từ 240 lên 336 triệu/năm.</p>
      <div class="cascade"><strong>${event.leaving} đến hạn điều chuyển</strong>
      ${event.chain.map(({name,to})=>`<div class="${name==='Anh Lộc'?'new-seat':''}"><span>${name}</span><span>→</span><b>${Service.ranks[to]}</b></div>`).join('')}</div>
      <p>Chị Hạnh nhận phòng thay anh Lộc, mở ra suất tổ trưởng vừa xét. ${winner==='Bạn'?'Từ lượt 9, lương của bạn tăng 36 triệu/năm.':'Khang giữ tổ. Bạn tiếp tục làm chuyên viên, lương 132 triệu/năm.'}</p>
      <p class="carry">Chị Mai đã nhận quyền chủ trì Ban điều phối từ đầu năm. Chị chủ trì phiên xét tổ. Việc bàn giao ban và việc bổ nhiệm phó giám đốc là hai quyết định riêng.</p>
      <div class="popup-actions">${btn('Đã rõ','close','jade','check')}</div></div>`,'wide');
  }
  function list(r){
    const events=Chronicle.months(r);
    const monthly=e=>{
      const m=e.routine;
      if(!m||!r.cycle.rate&&!r.cycle.interval)return '';
      const who=r.cycle.boss;
      return `<small class="month-habit">${Office.drinkNames[r.cycle.id]} ${Effects.row({s:-m.loss,['@'+who]:m.gain})}
        ${Office.name(who)} · ${m.level+'/4'+Table.progress(m)}</small>`;
    };
    return `<div class="yearbook">
      <details class="month-list"><summary>Diễn biến ${r.span} tháng trong kỳ</summary>
        <ol>${events.map(e=>`<li data-month="${pad(e.month)}"><span>Tháng ${pad(e.month)}</span><div><b>${e.why}</b><p>${e.text}</p>${monthly(e)}</div></li>`).join('')}</ol>
      </details></div>`;
  }
  function run(){Workday.run()}
  function comparison(keys,t,before,plan){
    const key=side(keys);
    const early=t<=8;
    const opts=early?['L','M']:['B','V'];
    return `<section class="alignments">
      <div class="align-head"><b>${key?'Theo '+faction(key,t).name:'Lịch phối hợp'}</b><button data-act="${early?'draft-relations':'life-contacts'}">Sơ đồ quan hệ ↗</button></div>
      ${plan?`<div class="effect-flags">${Effects.forecast(before,plan)||'Chỉ số đã chạm giới hạn.'}</div>`:''}
      <details><summary>So sánh lợi và hại</summary>
      ${opts.map(k=>{const f=faction(k,t);return `<article><b>${f.name} · ${officeName(f.who)}${f.closed?' · đang bàn giao':''}</b>
        <p>${f.pro}</p><p class="cost">${f.con}</p></article>`}).join('')}</details>
    </section>`;
  }
  function forecast(before,after,note=''){
    return `<div class="effect-flags">${Effects.forecast(before,after,true,true)||'<span>Chỉ số giữ nguyên</span>'}</div>${note?`<small>${note}</small>`:''}`;
  }
  function choice(r){
    let note='';
    if(r.t===7&&r.choice===2)note='Mất 36 triệu dù không trúng. Khoản chi sẽ lưu trong hồ sơ.';
    if(r.t===8)note=['Hồ sơ cá nhân. Khang có người đứng tên giới thiệu.','Điểm của Khang có thể giảm nếu bạn giữ bản phân công hoặc lịch sử sửa.','Rút tên, Khang nhận tổ.'][r.choice];
    if([1,4,7].includes(r.t)&&r.choice<3&&!(r.t===7&&r.choice===2)){
      const key=({1:[null,'L','M'],4:['L','M'],7:['L','M']})[r.t][r.choice];
      if(key){
        const benefit=faction(key,r.t).pro;
        const cost=r.t===1?(key==='L'?'Khang bắt đầu trông cậy vào bạn mỗi khi có việc khó.':'Anh Lộc sẽ biết bạn hỏi đến sổ phân công.'):
          key==='L'?'Chị Mai sắp nắm quyền xét tổ. Bạn lỡ dịp củng cố lòng tin của chị.':
          'Anh Lộc vẫn giao việc và nhớ người đã bỏ buổi họp.';
        note=benefit+' '+cost;
      }
    }
    return forecast(r.before,r.action,note);
  }
  function officeName(id){return Office.name(id)||cast[id]?.[0]}
  function staff(t,seen=t){
    const ids=[...careers[0].people];
    if(seen>=2)ids.push('sau');
    if(seen>=3)ids.push('oanh');
    if(t>=4)ids.push('hanh','hai','tam');
    if(t>=5)ids.push('thu');
    return ids;
  }
  let select;
  function people({t,seen=t,sheet,profile,history=[],s=null,returnAction='',end=false,who}){
    const active=Office.chief(t);
    const known=new Set(staff(t,seen));
    if(who)known.add(who);
    const at41=history.find(h=>h.t===41);
    if((at41?.rank??(t===41?s?.rank:0))>=3&&s.answers[30]!=='count')known.add('tuan');
    for(const h of history){
      if(h.who)known.add(h.who);
      if(h.receipt?.who)known.add(h.receipt.who);
      if(h.t)known.add(Office.chief(h.t));
    }
    for(const n of s?.nominations||[]){known.add(n.boss);known.add(n.rival)}
    for(const id of Object.keys(sheet.net.ties))known.add(id);
    known.add(active);
    const late=t>8||t===8&&end;
    const camps=[
      ['Tiến độ','#106650','Anh Lộc giao báo cáo và chọn người đứng tên.'],
      ['Đối soát','#335b99','Chị Mai đối chiếu công việc với sổ gốc.'],
      ['Ban điều phối','#714183','Người chủ trì ký đề cử cho từng vị trí.'],
      ['Bảo trợ','#a13e27','Anh Thạch là cậu ruột của Khang.'],
      ['Cơ sở','#8a5410','Các mối liên hệ tại địa bàn.'],
      ['Độc lập','#514e48','']
    ];
    function group(id){
      if(id==='khang')return 3;
      if(id==='loc')return 0;
      if(id==='mai')return 1;
      if(id===active)return 2;
      if(['thach','oanh'].includes(id))return 3;
      if(['phuong','yen','sau'].includes(id))return 4;
      return 5;
    }
    const snapshot=snap(sheet,s||{});
    const detail=id=>{
      const p=profile(id),n=sheet.net.ties[id]||0;
      const level=Chronicle.trustKey[id],trust=level?snapshot[level]:null;
      const bond=trust==null?'—':signed(trust);
      const marks=[];
      if(level&&!late)marks.push({
        l:['Dễ bị gạt tên','Phải chờ hồi âm','Giao việc chung','Mời dự họp','Có thể đề cử'],
        m:['Bị yêu cầu giải trình','Bị soi lại sổ','Đối chiếu theo lệ','Góp ý dự thảo','Được trình bày'],
        v:['Ngại làm chứng','Để bạn tự tra','Bàn giao đúng ca','Ghi chú giúp','Sẵn lòng xác nhận'],
        k:['Nhờ người khác giục','Nhắn qua nhóm','Chào xã giao','Báo lịch sớm','Muốn bạn làm thay']
      }[level][Math.max(-2,Math.min(2,trust))+2]);
      if(id===active)marks.push('Chủ trì');
      if(id==='khang'){
        marks.push('Cháu anh Thạch');
        if(s)marks.push(s.rival.relation>=2?'Ủng hộ bạn':s.rival.relation<=-2?'Đối đầu':'Giữ khoảng cách');
      }
      if(s?.team!=null&&Career.teams[s.team][1]===id)marks.push('Cùng nhóm');
      if(s&&id==='khang')p.bio=s.rival.events.slice(-2).map(([t,text])=>'Lượt '+t+' · '+text).join(' ');
      if(id==='oanh')marks.push('Quen anh Thạch');
      for(const n of s?.nominations||[])if(n.boss===id)marks.push('Đã đề cử · '+Service.ranks[n.seat]);
      if(s?.breaks.some(b=>b.rival===id&&b.settlement!=='repair'))marks.push('Còn kiến nghị');
      const [name,color,note]=camps[group(id)];
      return `<article class="person-file" style="--camp:${color}">
        ${art(id,'portrait')}<h3>${p.name}</h3><span>${p.role} · ${p.age} tuổi</span>
        <strong>${[name,...marks].join(' · ')}</strong>
        <div class="bond-scores">
          ${level?`<span>${Effects.icon('person')}Tín nhiệm${late?' năm 5':''}<b class="${tone('trust',trust)}">${bond}</b></span>`:''}
          <span>${Effects.icon('phone')}Liên lạc <b>${n}/4</b><span class="bond-bar">${[1,2,3,4].map(v=>`<i class="${n>=v?'on':''}"></i>`).join('')}</span></span>
        </div>
        ${p.bio||note?`<p>${p.bio||note}</p>`:''}
        ${id===active&&sheet.net.habit?.boss===id&&sheet.net.habit.credit&&n<4?`<small>Tiếp khách · ${Math.floor(sheet.net.habit.credit*100/12)}% tới điểm liên lạc kế tiếp</small>`:''}
        ${id===active&&s?`<small>Tín nhiệm ban ${signed(s.chair)}</small>`:''}
        ${id===active&&t<56?`<small>Bàn giao ở lượt ${8*(1+Math.floor(t/8))}</small>`:''}
        ${btn('Về sơ đồ','map-back','jade')}</article>`;
    };
    // Keep the player's immediate circle together as the roster grows.
    const pages=[];
    const add=(label,ids)=>{
      const members=ids.filter(id=>known.has(id));
      for(const id of members)known.delete(id);
      for(let i=0;i<members.length;i+=7)pages.push({label:label+(members.length>7?' '+(1+i/7):''),ids:members.slice(i,i+7)});
    };
    add('Phòng',['loc','mai','van','khang','thach',t<16?'sau':active,'oanh']);
    add('Cơ sở',['sau','phuong','yen','tuan']);
    add('Lãnh đạo',['hai','tam','hanh','thu','duc']);
    add('Điều phối',Array.from({length:Math.floor(t/8)},(_,i)=>Office.chief(i*8)));
    add('Liên hệ',[...known]);
    let page=0,last;
    function map(){
      const ids=pages[page].ids;
      const points=page===0?[
        [23,16],[77,16],[14,ids.length>5?48:65],[50,84],[86,ids.length===7?48:65],[16,82],[84,82]
      ]:ids.length===1?[[50,19]]:ids.map((id,i)=>{
        const angle=2*Math.PI*i/ids.length-Math.PI/2;
        return [50+36*Math.cos(angle),50+34*Math.sin(angle)];
      });
      const edge=(a,b,color,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke"/>`;
      const link=(a,b)=>ids.includes(a)&&ids.includes(b)?edge(points[ids.indexOf(a)],points[ids.indexOf(b)],camps[3][1],'5 4'):'';
      return `<div class="map-tabs">${pages.length===1?'':pages.map(({label},i)=>`<button data-act="map-tab-${i}" aria-pressed="${page===i}">${label}</button>`).join('')}</div>
        <div class="web" data-count="${ids.length}">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            ${ids.map((id,i)=>edge([50,50],points[i],camps[group(id)][1])).join('')}
            ${link('thach','khang')+link('thach','oanh')}
          </svg>
          <strong class="web-me">Bạn</strong>
          ${ids.map((id,i)=>`<button class="web-node" data-act="map-${id}" style="left:${points[i][0]}%;top:${points[i][1]}%;--camp:${camps[group(id)][1]}">
            ${art(id,'portrait')}<b>${officeName(id)}</b>${id===active?art('star','chair-star','Chủ trì'):''}
          </button>`).join('')}
        </div>
        <div class="web-key">${ids.includes(active)?art('star')+' Chủ trì':''}${ids.includes('thach')?'<b class="web-dash">Quan hệ riêng</b>':''} ${[...new Set(ids.map(group))].map(i=>`<span style="--camp:${camps[i][1]}">${camps[i][0]}</span>`).join('')}</div>
        ${returnAction?'<div class="popup-actions">'+btn('Trở lại lịch',returnAction,'jade')+'</div>':''}`;
    }
    select=action=>{
      const tab=action.startsWith('tab-');
      if(tab)page=+action.slice(4);
      const showMap=tab||action==='back';
      if(!showMap)last=action;
      $('.web-content',cover).innerHTML=showMap?map():detail(action);
      const next=tab?action:showMap?last:'back';
      $('[data-act="map-'+next+'"]',cover)?.focus({preventScroll:true});
      cover.scrollTop=0;
    };
    showDialog('Quan hệ và phe phái',`<div class="web-content">${map()}</div>`,'wide network');
  }
  return {summary,meal,loc,comparison,choice,forecast,list,run,people,staff,select:action=>select(action),signed};
})();
