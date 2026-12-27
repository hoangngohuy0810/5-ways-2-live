'use strict';
// Use the same stat keys as Chronicle in the schedule, choices and forecasts.
const Effects=(()=>{
  const names={
    t:'balance',s:'health',n:'skill',g:'achievement',limit:'limit',reserve:'reserve',due:'due',
    d:'care',family:'family',talk:'talk',phone:'contact',read:'read',person:'confidence',
    chair:'chair',trust:'public',ally:'backing',risk:'risk',proof:'proof',pupil:'mentor',
    discipline:'discipline',work:'work',reach:'reach',keep:'keep',cash:'cash'
  };
  const asset=k=>'stat-'+names[k];
  function social(career,readOnly){
    if(!career)return '';
    const fields=['risk','ally','trust','family'].filter(k=>Number.isFinite(career[k]));
    if(!fields.length)return '';
    const tag=readOnly?'div':'button';
    return `<${tag} class="social-meters" ${tag==='button'?'data-act="metrics" aria-label="Các chỉ số xã hội"':''}>${fields.map(k=>
      `<span title="${Chronicle.title(k)}" aria-label="${Chronicle.title(k)} ${career[k]}">${icon(k)}<small>${Chronicle.title(k)}</small>${career[k]}</span>`
    ).join('')}</${tag}>`;
  }
  function metrics(){
    const list=$('.hud .social-meters',preview).cloneNode(true);
    showDialog('Chỉ số xã hội',`<div class="metric-key">${list.innerHTML}</div>`);
  }

  const trustIds=Object.fromEntries(Object.entries(Chronicle.trustKey).map(([id,key])=>[key,id]));
  const description={
    t:'Số dư tính theo triệu đồng.',s:'Dưới 30 sức, ô đầu phải dành cho nghỉ ngơi.',
    n:'Từ 55 điểm, xử lý hồ sơ được thêm 1 thành tích.',g:'Công việc được ghi nhận khi xét chức.',
    d:'Một kỳ chăm lo gia đình. Có thể mở thêm lựa chọn khi người nhà cần bạn.',
    family:'Mức gắn bó với gia đình. Ảnh hưởng đến các lựa chọn về sau.',
    person:'Người trong ảnh tin bạn đến đâu, từ −3 đến +3. Mỗi người có điểm riêng.',
    phone:'Mức độ gần gũi với từng người, từ 0 đến 4. Giữ liên lạc giúp tăng điểm xét chức.',
    talk:'Kỹ năng giao tiếp của bạn, dùng chung cho mọi mối quan hệ. Đóng góp tối đa 15 điểm xét chức.',
    read:'Khả năng đọc tình huống. Cùng chứng cứ đóng góp tối đa 10 điểm xét chức.',
    chair:'Mức tin tưởng của người chủ trì ban. Góp vào điểm hậu thuẫn.',
    trust:'Mức người dân tin bạn khi xử lý công việc.',
    ally:'Sự ủng hộ dành cho bạn khi xét chức.',risk:'Rủi ro bị xử lý khi thanh tra.',
    proof:'Tài liệu giúp chứng minh quyết định của bạn.',pupil:'Kinh nghiệm hướng dẫn người kế cận.',
    limit:'Sức khỏe tối đa. Uống tới bến làm giảm vĩnh viễn mức này, kể cả khi nghỉ bù.'
  };
  function label(k){
    if(k==='phone')return 'Liên lạc';
    if(k==='person')return 'Tín nhiệm';
    return Chronicle.title(k);
  }
  function icon(k,compact=false){
    if(k.startsWith('@')){
      const id=k.slice(1);
      return art(asset('phone'))+(compact?'':art(id,'effect-face'));
    }
    if(trustIds[k])return art(trustIds[k],'effect-face');
    return art(asset(k));
  }
  function meaning(k){
    const kind=k.startsWith('@')?'phone':trustIds[k]?'person':k;
    return [label(k),description[kind]].filter(Boolean).join(' · ');
  }
  function token(k,v,compact=false,estimate=false){
    const social=k.startsWith('@')||trustIds[k]||['ally','chair','family','trust','risk','talk','read'].includes(k);
    const value=estimate&&social?(v>0?'↑':'↓'):Insights.signed(v),text=label(k);
    return `<span class="change-token ${v<0?'minus':'plus'}" data-stat="${k}" role="img" aria-label="${value} ${text}" title="${meaning(k)}"><span>${value}</span>${icon(k,compact)}</span>`;
  }
  function row(values,compact=false,estimate=false){
    const entries=Object.entries(values).filter(([k,v])=>Number.isFinite(v)&&v!==0&&label(k));
    return entries.length?`<span class="change-row">${entries.map(([k,v])=>token(k,v,compact,estimate)).join('')}</span>`:'';
  }
  function guide(late=false,open=false){
    const keys=late?['chair','phone','talk','read','trust','family']:['person','phone','talk','d'];
    return legend([...keys,'t','s','n','g'],open);
  }
  function legend(keys,open=false){
    const symbol=k=>`<span class="guide-icon" data-key="${k}">${k==='person'?icon('l')+icon('m'):icon(k)}</span>`;
    return `<details class="effect-guide" ${open?'open':''}>
      <summary>${keys.slice(0,3).map(k=>`<span>${symbol(k)}${label(k)}</span>`).join('')}<b aria-label="Giải thích chỉ số">?</b></summary>
      <div>${keys.map(k=>`<p>${symbol(k)}<span><strong>${label(k)}</strong> ${description[k]}</span></p>`).join('')}</div>
    </details>`;
  }
  // The second activity uses the health and skill left by the first.
  function slot(id,turn,sheet,keys){
    const first=keys[0];
    const prior=first&&first!==id?activity(first,turn,sheet.n):{};
    const values=activity(id,turn,sheet.n+(prior.n||0));
    const limit=100-sheet.net.wear;
    const health=Math.max(0,Math.min(limit,sheet.s+(prior.s||0)));
    values.s=Math.min(limit-health,Math.max(-health,values.s));
    if(id==='R'&&!values.s)return '<small class="full-health">Đã đầy sức</small>';
    return row(values,true);
  }
  function activity(id,turn,skill){
    const late=turn>8;
    const base=Service.activities({n:skill})[id];
    const contact=turn>=49?'yen':'phuong';
    if(id==='D'&&late)return {t:base.t,s:base.s,family:1};
    if(id==='V')return {s:-4,n:1,trust:1,['@'+contact]:1,talk:1,read:1};
    if(['B','L','M'].includes(id)){
      const who=id==='L'?'loc':id==='M'?'mai':Office.chief(turn);
      return {...(base||{s:-3,chair:1}),['@'+who]:2,talk:1};
    }
    return base;
  }
  function forecast(before,after,expandable=true,estimate=false){
    const changes=Chronicle.diff(before,after).filter(d=>d.key!=='d'||after.family==null);
    if(!changes.length)return '';
    const icons=row(Object.fromEntries(changes.map(d=>[d.key,d.change])),false,estimate);
    if(!expandable)return icons;
    return `<details class="change-detail"><summary aria-label="Xem giải thích thay đổi">${icons}</summary>
      ${changes.map(({key,change})=>`<p>${token(key,change,false,estimate)}<span>${meaning(key)}</span></p>`).join('')}</details>`;
  }
  function meal(o){
    const values={t:-(o.cost||0),s:-(o.s||0),g:o.g,limit:-(o.wear||0),talk:o.talk,read:o.read,risk:o.risk,ally:o.ally,trust:o.trust};
    const note=o.hint.split(' · ').filter(part=>!/^([−+])/.test(part)).join(' · ');
    return (note?`<small>${note}</small>`:'')+row(values);
  }
  return {social,metrics,row,guide,legend,activity,slot,forecast,meal,asset,icon};
})();
