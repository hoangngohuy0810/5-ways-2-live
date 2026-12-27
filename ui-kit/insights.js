'use strict';
const Insights=(()=>{
  const {snap,diff,title,faction,side}=Chronicle;
  const signed=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
  const negative=['risk','discipline','due'];
  const tone=(k,n)=>n===0?'flat':(n>0)!==negative.includes(k)?'good':'bad';
  const label=k=>title(k)||k;
  const amount=(k,n)=>['t','reserve','due'].includes(k)?fmt(n)+' tr':fmt(n);
  const flags=changes=>changes.map(d=>`<span class="flag-change ${tone(d.key,d.change)}">${label(d.key)} <b>${signed(d.change)}</b></span>`).join('');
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
    return `<section class="shift-report"><h3>Riêng lựa chọn này</h3>
      ${plus.length?table(r.before,r.action):'<p class="no-shift">Lựa chọn này giữ nguyên các chỉ số hiện tại.</p>'}
      ${later.length?'<h3>Hệ quả từ trước và kiểm tra</h3>'+table(r.action,r.settled):''}
      <h3>Cả kỳ · ${r.span} tháng</h3>
      <div class="net-grid">${main.map((k,i)=>{
        const n=r.end[k]-r.start[k];
        return `<div><span>${art(stats[i][0])}${stats[i][1]}</span><b>${fmt(r.start[k])} → ${amount(k,r.end[k])}</b><strong class="${tone(k,n)}">${n?signed(n):'Giữ nguyên'}</strong></div>`;
      }).join('')}</div>
      <div class="salary-line">Lương +${fmt(income)} · Sinh hoạt −${fmt(expense)}${r.returned?' · Nộp lại −'+fmt(r.returned):''} triệu</div>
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
      <p>Anh Lộc rời ghế Trưởng phòng Xác minh, nhận nhiệm kỳ phó giám đốc 5 năm tại Sở. Lương chính từ 216 lên 276 triệu/năm.</p>
      <div class="cascade"><strong>${event.leaving} đến hạn điều chuyển</strong>
      ${event.chain.map(({name,to})=>`<div class="${name==='Anh Lộc'?'new-seat':''}"><span>${name}</span><span>→</span><b>${Service.ranks[to]}</b></div>`).join('')}</div>
      <p>Chị Hạnh nhận phòng thay anh Lộc, mở ra suất tổ trưởng vừa xét. ${winner==='Bạn'?'Từ lượt 9, lương của bạn tăng 24 triệu/năm.':'Khang giữ tổ. Bạn tiếp tục làm chuyên viên, lương 108 triệu/năm.'}</p>
      <p class="carry">Chị Mai đã nhận quyền chủ trì Ban điều phối từ đầu năm. Chị chủ trì phiên xét tổ. Việc bàn giao ban và việc bổ nhiệm phó giám đốc là hai quyết định riêng.</p>
      <div class="popup-actions">${btn('Đã rõ','close','jade','check')}</div></div>`,'wide');
  }
  function list(r,archive=false){
    const events=Chronicle.months(r);
    const first=events[0];
    return `<div class="yearbook ${archive?'archived':''}">
      ${archive?ledger(r):`<div class="monthly-card">
        <div class="month-top">${art('calendar')}<b>Năm ${first.year} · Tháng <span>${pad(first.month)}</span></b><small>1 / ${events.length}</small></div>
        <div class="month-copy"><strong>${first.why}</strong><p>${first.text}</p></div>
        <div class="month-path" aria-hidden="true">${events.map((e,i)=>`<i class="${!i?'read':''}"></i>`).join('')}</div>
      </div>`}
      <details class="month-list"><summary>${archive?'Năm '+first.year+' · ':''}Đọc lại ${r.span} tháng</summary>
        <ol>${events.map(e=>`<li data-month="${pad(e.month)}"><span>Tháng ${pad(e.month)}</span><div><b>${e.why}</b><p>${e.text}</p></div></li>`).join('')}</ol>
      </details></div>`;
  }
  // The player can read at their own pace. Playing the strip never advances game time.
  let timer;
  function run(){
    clearInterval(timer);
    const card=document.querySelector('#demo .monthly-card');
    if(!card)return;
    const entries=[...card.parentNode.querySelectorAll('li[data-month]')];
    const dots=[...card.querySelectorAll('.month-path i')];
    const all=card.parentNode.querySelector('details');
    let i=0,seen=0;
    if(state.calm||matchMedia('(prefers-reduced-motion: reduce)').matches){
      all.open=true;card.hidden=true;return;
    }
    timer=setInterval(()=>{
      if(!card.isConnected){clearInterval(timer);return}
      const rect=card.getBoundingClientRect();
      if(document.hidden||cover.open||all.open||rect.bottom<80||rect.top>innerHeight-90||rect.height===0)return;
      if(++seen<Math.max(16,Math.ceil(entries[i].innerText.length/6)))return;
      seen=0;i++;
      const item=entries[i];
      card.querySelector('.month-top span').textContent=item.dataset.month;
      card.querySelector('.month-top small').textContent=(i+1)+' / '+entries.length;
      card.querySelector('.month-copy').innerHTML=item.querySelector('div').innerHTML;
      dots[i].className='read';
      if(i===entries.length-1)clearInterval(timer);
    },250);
  }
  function comparison(keys,t,before,plan){
    const key=side(keys);
    const early=t<=8;
    const opts=early?['L','M']:['B','V'];
    return `<section class="alignments">
      <div class="align-head"><b>${key?'Theo '+faction(key,t).name:'Chọn bên để phối hợp'}</b><button data-act="${early?'draft-relations':'life-contacts'}">Bảng quan hệ ↗</button></div>
      ${key?`<p>${faction(key,t).pro} ${faction(key,t).con}</p>`:
        `<p>${t===8?'Cả hai nhóm đang bàn giao.':t%8===0?'Ban đang bàn giao. Bạn vẫn có thể đi cơ sở.':'Hai bên trùng lịch. Có thể bỏ cả hai để dành thời gian cho việc khác.'}</p>`}
      ${plan?`<div class="effect-flags">${flags(diff(before,plan))||'Chỉ số đã chạm giới hạn.'}</div>`:''}
      <details><summary>So sánh lợi và hại</summary>
      ${opts.map(k=>{const f=faction(k,t);return `<article><b>${f.name} · ${officeName(f.who)}${f.closed?' · đang bàn giao':''}</b>
        <p>${f.pro}</p><p class="cost">${f.con}</p></article>`}).join('')}</details>
    </section>`;
  }
  function forecast(before,after,note=''){
    return `<div class="effect-flags">${flags(diff(before,after))||'<span>Chỉ số giữ nguyên</span>'}</div>${note?`<small>${note}</small>`:''}`;
  }
  function choice(r){
    let note='';
    if(r.t===7&&r.choice===2)note='Mất 36 triệu dù không trúng. Điểm tiền bạc kỳ xét này lên 15/15.';
    if(r.t===8)note=['Hồ sơ cá nhân. Khang có 49 điểm.','Điểm của Khang có thể giảm nếu bạn giữ bản phân công hoặc lịch sử sửa.','Rút tên, Khang nhận tổ.'][r.choice];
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
  function people({t,sheet,profile,history=[],s=null,returnAction='',end=false}){
    const active=Office.chief(t);
    const known=new Set(['loc','mai','van','khang','thach','sau']);
    if(t>=3)known.add('oanh');
    if(t>=4)for(const p of ['hanh','hai','tam'])known.add(p);
    if(t>=5)known.add('thu');
    if(t>8)for(const p of ['phuong','ngoc','sister'])known.add(p);
    if(t>=41&&s?.peak>=3&&s.answers[30]!=='count')known.add('tuan');
    if(t>=49)known.add('yen');
    for(const h of history){
      if(h.who)known.add(h.who);
      if(h.receipt?.who)known.add(h.receipt.who);
      if(h.t)known.add(Office.chief(h.t));
    }
    for(const n of s?.nominations||[]){known.add(n.boss);known.add(n.rival)}
    for(const id of Object.keys(sheet.net.ties))known.add(id);
    known.add(active);
    const late=t>8||t===8&&end;
    const blocks=[
      [late?'Tiến độ · nhóm cũ':'Tiến độ',late?'Tín nhiệm cuối năm 5 của anh Lộc góp vào hậu thuẫn lúc bạn bước sang chương 2. Anh đã bàn giao quyền xét tổ.':'Anh Lộc nắm việc giao báo cáo. Tín nhiệm từ +2 giúp bạn có thêm hậu thuẫn ở kỳ xét tổ. Người đứng tên thường được ghi công trước người sửa.',['loc']],
      [t>=16?'Đối soát · nhóm cũ':'Đối soát',late?'Tín nhiệm ban đầu được lấy từ mức chị Mai tin bạn khi xét tổ. Mỗi lần bàn giao, tín nhiệm ban còn một nửa, làm tròn về 0.':'Chị Mai dùng sổ gốc để xét công. Mỗi điểm tín nhiệm với chị góp 2 điểm hậu thuẫn ở lượt 8. Lỗi của đồng nghiệp cũng có thể bị đưa ra họp.',['mai']],
      ['Ban điều phối','Người chủ trì hiện tại có quyền ký đề cử. Mỗi sếp chỉ đứng tên một lần cho từng ghế.',[]],
      ['Bảo trợ','Anh Thạch là cậu của Khang. Khang theo người chủ trì nhưng vẫn có chỗ nhờ riêng.',['thach']],
      ['Tuyến cơ sở','Từ lượt 9, đi thực địa giúp dân tin hơn. Đổi lại bạn vắng mặt ở buổi gặp ban.',['phuong','yen','sau']],
      ['Độc lập và các bên liên quan','Chị Vân có thể làm chứng mà vẫn đứng ngoài hai phe.',[]]
    ];
    const camp=active==='loc'?0:active==='mai'?1:2;
    if(camp===2)blocks[camp][2].push(active);
    if(!s||s.time<384)blocks[camp][2].push('khang');
    if(known.has('oanh'))blocks[3][2].push('oanh');
    const assigned=new Set(blocks.flatMap(b=>b[2]));
    blocks[5][2]=[...known].filter(id=>!assigned.has(id));
    const snapshot=snap(sheet,s||{});
    const row=id=>{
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
      if(id==='khang')marks.push('Cháu anh Thạch');
      if(id==='oanh')marks.push('Quen anh Thạch');
      for(const n of s?.nominations||[])if(n.boss===id)marks.push('Đã đề cử · '+Service.ranks[n.seat]);
      if(s?.breaks.some(b=>b.rival===id&&b.settlement!=='repair'))marks.push('Còn kiến nghị');
      return `<tr><th scope="row">${art(id,'portrait')}<div><b>${p.name}</b><small>${p.age} tuổi · ${p.role}</small>${marks.map(m=>`<em>${m}</em>`).join('')}</div></th>
        <td class="${tone('trust',trust||0)}">${bond}</td><td>${n}/4<span class="bond-bar">${[1,2,3,4].map(v=>`<i class="${n>=v?'on':''}"></i>`).join('')}</span></td></tr>`;
    };
    const selected=history.at(-1);
    const group=selected&&side(selected.keys);
    const order=[camp,...blocks.map((_,i)=>i).filter(i=>i!==camp)];
    showDialog('Quan hệ và phe phái',`<div class="factions">
      <div class="chair-info">${art(active,'portrait')}<div><small>${end?'Kết kỳ':'Lượt'} ${t} · Chủ trì ban</small><b>${officeName(active)}</b>
        <span>${t<8?'Chị Mai nhận ban ở lượt 8.':t>=56?'Nhiệm kỳ cuối trước khi bạn nghỉ.':'Đổi chủ trì ở lượt '+(8*(1+Math.floor(t/8)))+'.'}</span></div></div>
      <p>${Object.keys(sheet.net.ties).length} mối còn liên lạc · Ngoại giao ${sheet.net.talk}/15 · Phán đoán ${sheet.net.read}/10</p>
      <p>${group?'Lịch gần nhất theo '+faction(group,selected.t||selected.turn).name+'. ':''}${s?'Tín nhiệm ban '+signed(s.chair)+' · Dân tin '+signed(s.trust)+' · Hậu thuẫn '+s.ally+'.':''}</p>
      <p class="legend"><b>Tín nhiệm</b> từ −3 đến +3 với bốn đồng nghiệp đầu đời${s?' (chốt cuối năm 5)':''}. Dấu “—” nghĩa là không chấm riêng. <b>Liên lạc</b> đo độ gần gũi, từ 0 tới 4. Từ lượt 17, mỗi mối giảm 1 vào đầu mỗi chương.</p>
      ${late?`<button class="notice-link" data-act="loc-order">Xem quyết định bổ nhiệm anh Lộc ↗</button>`:''}
      ${order.map(i=>{
        const [group,note,ids]=blocks[i];
        const members=ids.filter(id=>known.has(id));
        if(!members.length)return '';
        return `<section><h3>${group}${members.includes(active)?' · đang chủ trì':''}</h3><p>${note}</p>
          <table><thead><tr><th>Thành viên / liên hệ</th><th>Tín nhiệm</th><th>Liên lạc</th></tr></thead>
          <tbody>${members.map(row).join('')}</tbody></table></section>`;
      }).join('')}
      <div class="popup-actions">${btn(returnAction?'Trở lại lịch':'Đóng',returnAction||'close','jade')}</div></div>`,'wide');
  }
  return {summary,meal,loc,comparison,choice,forecast,list,run,people,signed};
})();
