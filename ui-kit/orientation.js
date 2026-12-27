'use strict';
const Orientation=(()=>{
  const icons=['folder','stat-balance','stamp','stat-achievement','check','stat-family'];
  const captions=['Việc làm lâu dài','Tiền để dành','Quyền quyết định','Đứng tên báo cáo','Giữ nguyên tắc','Thời gian cho nhà'];
  const steps=['Nhận việc','Ưu tiên','Nhân sự'];
  let step,selected;
  function reset(){step=0;selected=[]}
  reset();
  function welcome(){
    return `<div class="board arrival">
      <figure class="scene">${art('office','photo','Phòng Xác minh buổi sáng')+art('tape','tape')+art('clip','clip')}
        <figcaption>${art('van','portrait')}<div class="voice"><b>Chị Vân</b><q>Em ngồi đây nhé. Chân bàn hơi lệch, để chị kiếm tờ lịch.</q></div></figcaption>
      </figure>
      <section class="story paper">${art('pin','pin')}
        <div class="folio"><span class="flag">Nam Vân · 7 giờ 35</span><span class="turn">24 tuổi</span></div>
        <h1 tabindex="-1">${chapter[0].title}</h1>
        <p class="blurb">Ngày đầu làm chuyên viên Phòng Xác minh. Bảy chiếc bàn, tám người. Chị Vân đẩy chiếc bàn vừa kê sát vào tủ hồ sơ.</p>
        <div class="assignment">${art('folder')}<div><strong>Hồ sơ Bến Sậy</strong><p>Tra sổ gốc, đánh dấu địa chỉ trùng rồi chuyển anh Lộc duyệt.</p></div></div>
        ${Workday.roadmap(Service.initial())}
        ${controls()}
      </section></div>`;
  }
  function priorities(){
    return `<h1 tabindex="-1">Chọn 2 ưu tiên</h1>
      <div class="goal-list">${Saga.priorities.map((label,i)=>`
        <button data-act="welcome-pick-${i}" aria-pressed="false">
          ${art(icons[i])}<strong>${label}</strong><small>${captions[i]}</small><b></b>
        </button>`).join('')}</div>`;
  }
  function update(){
    for(const [i,node] of $$('.goal-list button',preview).entries()){
      const order=selected.indexOf(i);
      node.setAttribute('aria-pressed',order>=0);
      node.disabled=order<0&&selected.length===2;
      $('b',node).textContent=order>=0?order+1:'';
    }
    $('.goal-count',preview).textContent=selected.length+' / 2';
    $('[data-act="welcome-next"]',preview).disabled=selected.length!==2;
  }
  function team(){
    return `<h1 tabindex="-1">Nhân sự ngày đầu</h1>
      <div class="staff-cards">${Insights.staff(1).map(id=>{
        const p=person(id);
        return `<button data-act="person-${id}">${art(id,'portrait')}<strong>${p.name}</strong><small>${p.role}</small></button>`;
      }).join('')}</div>`;
  }
  function controls(){
    return `<div class="welcome-controls">
      ${btn(step?'Quay lại':'Đổi nghề',step?'welcome-back':'paths')}
      ${step===1?'<strong class="goal-count" aria-live="polite"></strong>':''}
      ${step===2?btn('Quan hệ','relations','gold')+btn('Xếp lịch','schedule','jade','calendar'):btn(step?'Tiếp tục':'Chọn ưu tiên','welcome-next','jade','next')}
    </div>`;
  }
  function screen(){
    return `${topBar()}<div class="stage-inner orientation">
      <ol class="steps">${steps.map((label,i)=>`<li ${step===i?'aria-current="step"':''}><b>${step>i?art('check'):i+1}</b>${label}</li>`).join('')}</ol>
      ${step===0?welcome():`<section class="paper stack induction">${step===1?priorities():team()}${controls()}</section>`}
    </div>`;
  }
  function act(action){
    if(action.startsWith('pick-')){
      const i=Number(action.slice(5));
      if(selected.includes(i))selected=selected.filter(n=>n!==i);
      else if(selected.length<2)selected.push(i);
      return update();
    }
    if(step===1&&action==='next'){
      if(selected.length!==2)return;
      longGame.setGoals(selected);
    }
    step+=action==='back'?-1:1;
    draw();
    $('h1',preview).focus({preventScroll:true});
    window.scrollTo({top:0});
  }
  return {act,screen,reset,update};
})();
