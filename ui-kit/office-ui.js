'use strict';
const Table=(()=>{
  let accept;
  function badge(q,action){
    if(!q.invite)return '';
    return `<button class="table-invite" data-act="${action}">
      ${art(q.invite.image,'table-mini')}
      <span><b>${q.invite.title}</b><small>${q.planned&&action==='life-dinner'&&!q.responded?'Chọn cách ứng xử':q.receipt?.label||'Chọn cách ứng xử'}</small></span>${art('next')}</button>`;
  }
  function habitNote(h){
    if(!h)return 'Chốt uống một lần sẽ khóa nhánh không uống.';
    if(h.id==='tea')return h.streak>=2?'Hai bữa liền uống trà. Phòng thôi mời bạn đi hết vòng. Chốt uống sẽ khóa nhánh trà.':
      'Thêm một bữa trà, lần sau phòng thôi mời đi hết vòng. Chốt uống sẽ khóa nhánh trà.';
    if(h.id==='sip')return h.streak>=2?'Bạn đã quen dừng ở một ly.':'Thêm một bữa uống vừa, bạn sẽ mất sức chậm hơn.';
    return h.streak>=2?'Bạn đã vào nhóm tiếp khách. Rút khỏi nhóm sẽ giảm liên lạc với sếp.':
      'Thêm một lần tới bến, bạn sẽ vào nhóm tiếp khách. Rút khỏi nhóm sẽ giảm liên lạc với sếp.';
  }
  function drinkIcon(id){
    const cup=id==='tea'?`<path d="M32 21h7q8 1 4 9l-10 5" fill="none"/><path d="M7 18h29q-1 21-14 21T7 18" fill="#7fd5ae"/><ellipse cx="21" cy="18" rx="14" ry="4" fill="#ce822e"/><path d="M15 9q-3-3 0-6M26 10q-3-3 0-6" fill="none"/>`:
      `<path d="M7 16h33l-6 25H13z" fill="#fff7d9"/><path d="M10 24h27l-3 15H14z" fill="#ffb838" stroke="none"/><ellipse cx="23.5" cy="16" rx="16.5" ry="4" fill="#f39a29"/>`;
    return `<svg class="drink-icon" viewBox="0 0 48 48" fill="none" stroke="#38261e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      ${id==='toast'?`<g transform="translate(11 -4) scale(.82)">${cup}</g><g transform="translate(-4 8) scale(.85)">${cup}</g>`:cup}</svg>`;
  }
  function rate(cycle,atCap){
    if(!cycle.rate&&!cycle.interval)return 'Giữ sức · Không thêm liên lạc với sếp';
    const every=n=>n===1?'tháng':n+' tháng';
    return `<span class="habit-rate"><span>${cycle.interval?Effects.row({s:-1})+' / '+every(cycle.interval):'Giữ sức'}</span>
      <span>${!cycle.rate?'Không tăng liên lạc':atCap?'Sếp đã đạt 4/4':Effects.row({phone:1})+' / '+every(12/cycle.rate)}</span></span>`;
  }
  function limitWarning(r){
    const from=r.settled.limit,to=r.served.limit;
    if(to===from)return '';
    return `<strong class="limit-warning">${Effects.icon('limit')}Trần sức ${from} → ${to} · Vĩnh viễn</strong>`;
  }
  function afterWork(invite,context,simulate,pick,trial=false){
    const {boss,previous}=invite;
    const base=simulate(null).settled;
    const cards=invite.options.map(o=>{
      const short=(o.cost||0)-base.t;
      const r=short>0?null:simulate(o.id);
      const now=r&&Effects.forecast(base,r.served,false);
      return `<button data-act="table-${o.id}" aria-pressed="false" ${r?'':'disabled'}>
        ${drinkIcon(o.id)}<span><b>${o.label}</b>
        ${r?`<span class="at-table">${now||'<small>Không đổi ngay</small>'}</span>
          <small>${rate(r.cycle,r.served['@'+boss]===4)}</small>`:`<small>Thiếu ${short} triệu</small>`}</span></button>`;
    }).join('');
    showDialog(invite.title,`<div class="afterhours drinks">
      ${context?`<p class="work-done">${art('check')}${context}</p>`:''}
      <div class="dinner-photo">${art(invite.image,'table-art')}<span>Tan ca</span></div>
      <p>${invite.text}</p>
      <div class="dinner-boss">${art(boss,'portrait')}<b>${Office.name(boss)}</b>${Effects.icon('phone')}${base['@'+boss]||0}/4
        <span>${Career.cultures[boss][0]}</span><span>${previous?Office.drinkNames[previous.id]+' × '+previous.streak:'Bữa đầu tiên'}</span></div>
      ${Effects.legend(['phone','limit','talk','read','s','t'])}
      <p class="habit-note">${habitNote(previous)}</p>
      <div class="life-options">${cards}</div>
      <div class="drink-pick" aria-live="polite"></div>
      <div class="popup-actions"><button class="btn jade" data-act="table-seal" disabled>Chọn cách dự tiệc</button></div>
    </div>`,'wide social-modal');
    const status=$('.modal-status',cover);
    if(status)status.innerHTML=hud({...base,net:{wear:100-base.limit}},null,{readOnly:true,career:base});
    let choice;
    accept=id=>{
      if(id==='seal'){
        if(choice){accept=null;pick(choice)}
        return;
      }
      const opt=invite.options.find(o=>o.id===id);
      if(!opt||opt.cost>base.t)return;
      choice=id;
      const r=simulate(id);
      for(const b of $$('.drinks .life-options button',cover))b.setAttribute('aria-pressed',b.dataset.act==='table-'+id);
      const button=$('[data-act="table-seal"]',cover);
      button.disabled=false;
      button.textContent=(!previous||previous.id==='tea')&&id!=='tea'?'Chốt và khóa nhánh trà':trial?'Chốt bữa gặp':'Chốt lượt';
      $('.drink-pick',cover).innerHTML=`<b>${opt.hint}</b>${limitWarning(r)}
        ${!trial?`<div>Tiếp khách · ${r.span} tháng ${Effects.forecast(r.served,r.monthly,false)||'· Giữ nguyên'}</div>`:''}
        ${previous?.id==='tea'&&id==='tea'&&previous.streak===1?'<strong>Bữa sau sẽ không có lựa chọn uống tới bến.</strong>':''}`;
      button.scrollIntoView({block:'nearest'});
    };
  }
  const progress=m=>m.level<4&&m.credit?' · '+Math.floor(m.credit*100/12)+'% tới điểm kế tiếp':'';
  function reminder(sheet,t,rank,span){
    const habit=sheet.net.habit;
    if(!habit||habit.id==='tea'&&Office.chief(t)!=='ha'||rank===4||Office.invitations.includes(t))return '';
    const {cycle}=Office.routine(sheet,t,rank,span,Service.add);
    return `<div class="ongoing"><b>${Office.drinkNames[habit.id]} · ${Office.name(cycle.boss)}</b>
      ${rate(cycle,sheet.net.ties[cycle.boss]===4)}</div>`;
  }
  function summary(r){
    const c=r.cycle,tip=r.meal&&['bill','toast'].includes(r.meal.image);
    const end=c.months.at(-1);
    const changes=Effects.forecast(r.served,r.monthly,false);
    return `<div class="habit-recap">
      ${tip?`<h3>${r.meal.label}</h3><p>${r.meal.result}</p>${Effects.forecast(r.settled,r.served,false)}${limitWarning(r)}`:''}
      ${c.rate||c.interval?`<h4>Tiếp khách · ${r.span} tháng</h4>${changes}
        <small>${Office.name(c.boss)} · Liên lạc ${end.level}/4${progress(end)}</small>`:tip?'<small>Không mất sức vì tiếp khách hằng tháng.</small>':''}
    </div>`;
  }
  function open(q,pick,trial=false){
    if(!q.invite)return;
    const {invite,base}=q,net=base.net;
    if(invite.drinks){
      const simulate=id=>{
        const end=Office.finish(base,invite,id,invite.t,invite.rank,12,Service.add);
        return {settled:Chronicle.snap(base),served:Chronicle.snap(end.served),cycle:end.cycle};
      };
      return afterWork(invite,'',simulate,pick,true);
    }
    accept=id=>{accept=null;pick(id)};
    const mode=invite.image==='petition'?'Đơn kiến nghị':invite.image==='flattery'?'Bên ghế giám đốc':'Chuyện ngoài giờ';
    showDialog(invite.title,`<div class="afterhours">
      <div class="dinner-photo">${art(invite.image,'table-art',sprites[invite.image].label)}
        <span>${mode}</span></div>
      <p>${invite.text}</p>
      <div class="after-stats">${Effects.icon('s')} Sức ${base.s}/${100-net.wear} ${Effects.icon('t')} ${fmt(base.t)} triệu</div>
      ${Effects.legend(invite.image==='flattery'?['ally','read','trust','s']:invite.image==='petition'?['risk','talk','read','g']:['limit','talk','read','t','s'])}
      <div class="life-options">${invite.options.map((o,i)=>`<button data-act="table-${o.id}" ${o.cost>base.t?'disabled':''}>
        <span class="key ${o.wear||o.favor?'red':i===1?'jade':'gold'}">${stepCode(i)}</span><span><b>${o.label}</b>
        ${o.cost>base.t?`<small>Thiếu ${o.cost-base.t} triệu</small>`:Effects.meal(o)}</span></button>`).join('')}</div>
      <small>${invite.options.some(o=>o.wear)?'Ngủ bù chỉ hồi đến trần sức. ':''}${trial?'Chỉ chọn một lần trong nhiệm kỳ thử.':'Chọn lại được trước khi chốt lượt. Đóng cửa sổ để giữ “'+q.receipt.label+'”.'}</small></div>`,'wide social-modal');
  }
  function act(id){
    if(!accept)return;
    accept(id);
  }
  function ballot(b){
    if(!b?.parts)return '';
    return `<details class="ballot"><summary>Điểm xét · ${b.score}/100</summary>
      <p>Chuyên môn tối đa 30 điểm. Sáu phần còn lại tối đa 70 điểm.</p>
      ${Object.entries(Office.weights).map(([k,limit])=>`<div><span>${Effects.icon(k==='backing'?'ally':k)}${Office.labels[k]}</span>${meter(b.parts[k]*100/limit,k==='work'?'#35668e':'#147758')}<b>${b.parts[k]}/${limit}</b></div>`).join('')}
      ${b.penalty?`<p>Trừ ${b.penalty} điểm do phản ánh, rủi ro hoặc việc đổi hướng.</p>`:''}</details>`;
  }
  function pivot(b){
    if(!b)return '';
    return `<div class="return-price">${art('petition','table-mini')}
      <p><b>Nếu quay đầu</b> · ${Office.name(b.boss)} phải giải trình. ${Office.name(b.rival)} từng mất cơ hội sẽ đòi xét lại.
      ${b.seat?'Bạn trả ghế '+Service.ranks[b.seat].toLowerCase()+', mất '+(Service.pay[b.seat]-Service.pay[b.seat-1])+' triệu lương mỗi năm.':'Bạn mất người đứng tên giao việc.'}
      Phải chờ ${Office.name(Office.chief(b.next))} tiếp quản ở lượt ${b.next}. Không thể mua lại chữ ký cũ.</p></div>`;
  }
  return {badge,open,act,ballot,pivot,afterWork,summary,progress,reminder};
})();
