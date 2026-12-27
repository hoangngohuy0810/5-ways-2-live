'use strict';
const Table=(()=>{
  let accept;
  function badge(q,action){
    if(!q.invite)return '';
    return `<button class="table-invite" data-act="${action}">
      ${art(q.invite.image,'table-mini')}
      <span><b>${q.invite.title}</b><small>${q.receipt?.label||'Chọn cách ứng xử'}</small></span>${art('next')}</button>`;
  }
  function open(q,pick,trial=false){
    if(!q.invite)return;
    const {invite,base}=q,net=base.net;
    accept=pick;
    const mode=invite.image==='petition'?'Đơn kiến nghị':invite.image==='flattery'?'Bên ghế giám đốc':'Chuyện ngoài giờ';
    showDialog(invite.title,`<div class="afterhours">
      <div class="dinner-photo">${art(invite.image,'table-art',sprites[invite.image].label)}
        <span>${mode}</span></div>
      <p>${invite.text}</p>
      <div class="after-stats">${art('heart')} Sức ${base.s}/${100-net.wear} ${art('money')} ${fmt(base.t)} triệu</div>
      <div class="life-options">${invite.options.map((o,i)=>`<button data-act="table-${o.id}" ${o.cost>base.t?'disabled':''}>
        <span class="key ${o.wear||o.favor?'red':i===1?'jade':'gold'}">${stepCode(i)}</span><span><b>${o.label}</b>
        <small>${o.cost>base.t?'Thiếu '+(o.cost-base.t)+' triệu':o.hint}</small></span></button>`).join('')}</div>
      <small>${invite.options.some(o=>o.wear)?'Ngủ bù chỉ hồi đến trần sức. ':''}${trial?'Chỉ chọn một lần trong nhiệm kỳ thử.':'Chọn lại được trước khi chốt lượt. Đóng cửa sổ để giữ “'+q.receipt.label+'”.'}</small></div>`,'wide social-modal');
  }
  function act(id){
    if(!accept)return;
    const fn=accept;accept=null;fn(id);
  }
  function ballot(b){
    if(!b?.parts)return '';
    return `<details class="ballot"><summary>Điểm xét · ${b.score}/100</summary>
      <p>Chuyên môn tối đa 30 điểm. Sáu phần còn lại tối đa 70 điểm.</p>
      ${Object.entries(Office.weights).map(([k,limit])=>`<div><span>${Office.labels[k]}</span>${meter(b.parts[k]*100/limit,k==='work'?'#35668e':'#147758')}<b>${b.parts[k]}/${limit}</b></div>`).join('')}
      ${b.penalty?`<p>Trừ ${b.penalty} điểm do phản ánh, rủi ro hoặc việc đổi hướng.</p>`:''}</details>`;
  }
  function network(sheet,x=null){
    const n=sheet.net;
    if(!n)return '';
    return `<div class="network-log">
      <h3>Ai còn nghe máy?</h3>
      <p>Ngoại giao ${n.talk}/15 · Phán đoán ${n.read}/10 · Tiếp khách và gặp riêng ${n.spent} triệu.</p>
      <p>${n.rounds} bữa uống theo bàn · Sức ${sheet.s}/${100-n.wear}. ${n.wear?'Mất '+n.wear+' điểm trần sức trong ván này.':'Chưa hao trần sức.'}</p>
      <div class="ties">${Object.entries(n.ties).map(([id,v])=>`<span>${art(id,'portrait')}<b>${Office.name(id)}</b> ${v}/4</span>`).join('')||'Chưa có người quen còn liên lạc.'}</div>
      <small>Từ lượt 17, mỗi đầu chương bớt 1 điểm ở từng mối. Đi cơ sở, theo ban, gặp riêng hoặc giúp người sẽ giữ mối.</small>
      ${x?`<h3>Người ký, người lỡ ghế</h3>
      ${x.nominations.map(n=>`<p>Lượt ${n.t} · ${Office.name(n.boss)} đề cử bạn làm ${Service.ranks[n.seat].toLowerCase()}. ${n.won?'Người mất suất là '+Office.name(n.rival)+'.':'Không trúng.'} Chữ ký này đã dùng.</p>`).join('')||'Chưa được đề cử.'}
      ${x.breaks.map(b=>`<p>Lượt ${b.t} · ${Office.name(b.boss)} phải giải trình. ${Office.name(b.rival)} ${b.settlement==='repair'?'đã rút kiến nghị.':'vẫn giữ kiến nghị.'} Kỳ mở lại sớm nhất là lượt ${b.next}.</p>`).join('')}`:''}</div>`;
  }
  function pivot(b){
    if(!b)return '';
    return `<div class="return-price">${art('petition','table-mini')}
      <p><b>Nếu quay đầu</b> · ${Office.name(b.boss)} phải giải trình. ${Office.name(b.rival)} từng mất cơ hội sẽ đòi xét lại.
      ${b.seat?'Bạn trả ghế '+Service.ranks[b.seat].toLowerCase()+', mất '+(Service.pay[b.seat]-Service.pay[b.seat-1])+' triệu lương mỗi năm.':'Bạn mất người đứng tên giao việc.'}
      Phải chờ ${Office.name(Office.chief(b.next))} tiếp quản ở lượt ${b.next}. Không thể mua lại chữ ký cũ.</p></div>`;
  }
  return {badge,open,act,ballot,network,pivot};
})();
