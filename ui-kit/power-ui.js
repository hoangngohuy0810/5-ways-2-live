'use strict';
// The independent role preview and a real chapter continuation cannot overwrite each other.
let trial=null,continuation=null,activeRun='trial';
function powerMenu(){
  showDialog('Sau cánh cửa',`<div class="report">
    <p><strong>Thử một chức vụ tại Sở Dân vụ.</strong> Bạn có 90 triệu trong ván thử riêng. Mỗi chặng gói gọn 5 năm. Đích đến tùy vào hồ sơ bạn để lại.</p>
    ${trial?btn('Tiếp tục ván thử','power-resume','jade'):''}
    <div class="rank-list">${Service.ranks.map((name,i)=>`<button data-act="power-${i}">
      ${art(['oanh','nam','dung','duc','tuan'][i],'portrait')}
      <span><b>${name}</b><small>Lương ${Service.pay[i]} triệu/năm · ${Power.contacts(i).length} liên hệ</small></span>${art('next')}</button>`).join('')}</div>
    <p>Chọn chức vụ để mở ván thử mới. Muốn mang theo các quyết định ở quầy và kỳ xét tổ trưởng, hãy chơi tiếp từ tổng kết chương 1.</p>
    </div>`,'wide','power');
}
function powerAct(value){
  if(value==='continue'){
    const history=[...state.log,record()];
    const key=JSON.stringify(history.map(r=>[r.keys,r.choice,r.receipt?.id]));
    if(continuation?.key!==key)continuation={key,game:Power.start(null,history)};
    activeRun='continuation';
  }else if(value==='resume')activeRun='trial';
  else if(/^[0-4]$/.test(value)){
    trial={game:Power.start(+value)};
    activeRun='trial';
  }
  const run=activeRun==='trial'?trial:continuation;
  if(value==='meal')return Table.open({base:run.game.sheet,invite:Power.invite(run.game)},id=>{
    const before=run.game,now=Power.dine(before,id);run.game=now;
    const snap=s=>Chronicle.snap(s.sheet,{ally:s.backing,risk:s.risk});
    Insights.meal(now.dinner,snap(before),snap(now));
  },true);
  if(value==='terms'){
    const choices=Power.choices(run.game);
    const row=Choices.group(choices.map(c=>c[0]),Choices.compact(run.game,Power.offer)).find(r=>r.terms);
    if(row)return Choices.ask(row,choices.map(([,label,note])=>({label,note})),i=>powerAct('pick-'+choices[i][0]),'power-done');
  }
  if(value.startsWith('pick-'))run.game=Power.choose(run.game,value.slice(5));
  powerView(run.game);
}
function powerPerson(id,s,compact=false){
  const [name,age,initial,years,bio]=cast[id];
  const deputy=id==='duc'&&s.rank===4;
  const role=deputy?'Phó giám đốc đơn vị bạn':initial;
  const extra=id==='oanh'?(s.career?5:0)+s.termStart:deputy?5:0;
  const last=s.log.findLast(r=>r.actor===id||r.other===id);
  return `<div class="network-card">${art(id,'portrait')}<div><b>${name} · ${age+extra} tuổi</b>
    <small>${role} · ${years+extra} năm</small>
    ${compact?'':`<p>${last?.message||bio}</p>`}</div></div>`;
}
function powerBooks(s){
  const receipts=s.received-s.inherited.received,expenses=s.spent-s.inherited.spent;
  const items=[
    ['Số dư khi bắt đầu phần này',s.opening],['Lương đã nhận',s.wages],
    ['Sinh hoạt',-s.years*Service.living],['Đã nhận ngoài luồng',receipts],
    ['Tiếp khách',-s.hosting],['Chi để được ưu ái',-expenses],['Đã nộp lại hoặc bị thu hồi',-s.returned],['Số dư hiện tại',s.sheet.t]
  ];
  return `<details><summary>Sổ tiền · ${fmt(s.sheet.t)} triệu</summary>
    <p>Lương ${Service.pay[s.rank]} triệu/năm · Sinh hoạt ${Service.living} triệu/năm · Năng lực ${s.sheet.n}/100.</p>
    <div class="money-log">${items.map(([label,amount])=>`<div><span>${label}</span><b>${fmt(amount)}</b></div>`).join('')}</div>
    ${s.career?`<p>Đã tính trong số dư đầu kỳ của phần này từ chương 1 · nhận ${s.inherited.received} triệu, chi ${s.inherited.spent} triệu.</p>`:''}
    <p>Cả ván đã nhận ${fmt(s.received)} triệu ngoài luồng, còn giữ ${fmt(s.unsettled)} triệu có thể bị thu hồi. Tổng chi xin ưu ái ${fmt(s.spent)} triệu.</p>
    <p>Lương và sinh hoạt chốt cuối năm đầu, rồi chốt 4 năm còn lại sau thanh tra. Trong 4 năm này, bạn hồi 12 sức.</p></details>
    <details><summary>Những người liên quan · ${Power.contacts(s.rank).length}</summary>
    <p>Thông tin theo lần gặp trong câu chuyện. Mở rộng danh sách khi lên chức.</p>
    ${Power.contacts(s.rank).map(id=>powerPerson(id,s)).join('')}</details>
    ${s.career?`<details><summary>Hồ sơ cuối chương 1</summary>
      ${[...careers[0].people,'hanh','hai','tam','thu'].map(id=>{
        const p=person(id);
        return `<div class="network-card">${art(id,'portrait')}<div><b>${p.name} · ${p.age} tuổi</b><small>${p.role} · ${p.tenure}</small></div></div>`;
      }).join('')}</details>`:''}
    ${s.log.length?`<details><summary>Nhật ký quyết định · ${s.log.length}</summary>
      ${s.log.slice().reverse().map(r=>`<div class="power-note"><b>Năm ${r.year} · ${r.label}</b>
        <p>${r.actor?cast[r.actor][0]+' · ':''}${Service.ranks[r.rank]}${r.amount?' · '+(r.amount>0?'+':'')+fmt(r.amount)+' triệu':''}</p><p>${r.message}</p></div>`).join('')}</details>`:''}`;
}
function annualLine(s){
  const total=Service.pay[s.rank]+s.annual;
  return `<div class="annual"><b>Thu năm ${s.termStart+1} · ${fmt(total)} triệu</b>
    <small>Lương ${Service.pay[s.rank]} + ngoài luồng ${s.annual} · bằng ${fmt(total/Service.pay[0])} lần lương chuyên viên, trước thu hồi.</small></div>`;
}
function powerScene(s){
  if(s.phase==='offer'){
    const q=Power.offer(s);
    return `<div class="network-lead">${powerPerson(q.who,s,true)}<strong>${q.amount?'+'+q.amount+' triệu?':'Nhờ ký sớm'}</strong></div>
      <h3>${q.title}</h3><p>${q.story}</p>
      ${q.echo?`<p class="old-debt">${q.echo}</p>`:''}`;
  }
  if(s.phase==='audit'){
    const witness=s.log.findLast(r=>r.phase==='offer'&&r.action!=='fair');
    const files=[s.inherited.received&&!s.termStart?'đơn của người số 41':'',s.paid?'khoản chi '+s.paid+' triệu':'',s.oldCase?'hộ bị bỏ sót':''].filter(Boolean);
    return `${annualLine(s)}${powerPerson('ngoc',s,true)}
      <h3>Biên bản đến muộn</h3>
      <p>${s.risk?'Đoàn mở lại hồ sơ. '+(witness?'Người liên quan trong biên bản là '+cast[witness.other][0]+'. ':'')+
        (files.length?'Hồ sơ còn có '+files.join(' và ')+'. ':'')+
        'Bạn đang giữ '+fmt(s.unsettled)+' triệu có thể bị thu hồi.':'Không còn khoản nào cần giải trình. Chị Ngọc mời bạn ở lại giúp đoàn kiểm tra sổ.'}</p>`;
  }
  if(s.phase==='vacancy'){
    const {score,needed,blocked}=Power.assessment(s);
    const reason=s.stopped?'Kết luận thanh tra đã dừng hồ sơ của bạn.':s.sheet.s<20?'Bạn chưa đủ 20 sức để dự xét.':'Hồ sơ có từ 6 điểm rủi ro, hội đồng tạm dừng xét.';
    return `<h3>Trống ghế ${Service.ranks[s.rank+1].toLowerCase()}</h3>
      <p>Giám đốc đến kỳ điều chuyển. ${s.rank===3?'Hội đồng đang chọn người kế nhiệm.':'Chuỗi bổ nhiệm nội bộ mở đến vị trí ngay trên bạn.'}</p>
      <p class="old-debt">${blocked?reason:`Điểm xét ${score}/${needed} · chuyên môn tối đa 30, các phần còn lại 70.${s.sheet.t<Service.investment(s.rank)?' Bạn thiếu '+(Service.investment(s.rank)-s.sheet.t)+' triệu nếu muốn xin ưu ái.':''}`}</p>${Table.ballot(Power.assessment(s))}`;
  }
  if(s.phase==='promoted')return `<h3>Nhận quyết định</h3><p>Lương năm tới tăng từ ${Service.pay[s.rank]} lên ${Service.pay[s.rank+1]} triệu. Bạn sẽ gặp thêm ${Power.contacts(s.rank+1).length-Power.contacts(s.rank).length} người.</p>`;
  return `<h3>${s.rank===4?'Ngày bàn giao':'Khép lại đợt xét'}</h3>
    ${annualLine(s)}
    <p>${s.years} năm đã qua trong phần này. Bạn có <b>${fmt(s.sheet.t)} triệu</b> sau sinh hoạt và các khoản đã chi. Tổng thu ngoài luồng còn giữ từ đầu ván là ${fmt(s.unsettled)} triệu.</p>
    <p>${s.risk?'Còn '+s.risk+' điểm rủi ro trong hồ sơ. Một quyết định đã ký vẫn có thể bị xem xét lại.':'Đã giải quyết hết các hồ sơ cần giải trình.'}</p>`;
}
function powerView(s){
  const last=s.log.at(-1);
  const year=s.termStart+(s.phase==='offer'?1:s.phase==='audit'?2:5);
  const choices=Power.choices(s);
  const decisions=Choices.group(choices.map(c=>c[0]),Choices.compact(s,Power.offer)).map(({terms,i})=>terms?
    ['terms',terms.label,terms.hint]:choices[i]);
  showDialog(Service.ranks[s.rank],`<div class="power-report report">
    <div class="power-head"><span>${s.career?'Sau chương 1':'Ván thử'} · Năm ${year}</span><span>${fmt(s.sheet.t)} triệu</span></div>
    <div class="power-meters"><span>Sức <b>${s.sheet.s}</b></span><span>Thành tích <b>${s.sheet.g}</b></span><span>Hậu thuẫn <b>${s.backing}</b></span><span>Rủi ro <b>${s.risk}</b></span></div>
    ${last?`<div class="power-last"><b>${last.label}</b> · ${last.message}</div>`:''}
    ${powerScene(s)}
    ${Table.badge({invite:Power.invite(s)},'power-meal')}
    <div class="power-choices">${decisions.map(([key,label,hint],i)=>`<button data-act="power-${key==='terms'?key:'pick-'+key}">
      <span class="key ${['accept','pay'].includes(key)?'red':i===0?'jade':'gold'}">${stepCode(i)}</span>
      <span><b>${label}</b><small>${hint}</small></span></button>`).join('')}</div>
    ${powerBooks(s)}
    ${s.phase==='end'?`<div class="popup-actions">${btn('Thử chức khác','power','gold')+btn(s.career?'Tổng kết':'Đóng',s.career?'summary':'close','jade')}</div>`:''}
  </div>`,'wide power-modal','power');
}
