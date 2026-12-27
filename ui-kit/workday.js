'use strict';
const Workday=(()=>{
  let exercise=null,story=null,timer=null;
  function roadmap(sheet,rank=0,career){
    const connection=r=>Service.network(r,sheet,career?.ally,career?.chair);
    const goal=(k,n)=>'<span class="target '+(sheet[k]>=n?'met':'')+'" title="'+Chronicle.title(k)+'">'+Effects.icon(k)+' '+(sheet[k]>=n?'≥'+n+' ✓':sheet[k]+'/'+n)+'</span>';
    const next=rank<4?'Mục tiêu · '+Service.ranks[rank+1]:'Đã đạt chức vụ cao nhất';
    return '<details class="ladder"><summary>'+art('cup')+'<span><b>'+next+'</b>'+
      (rank<4?'<span class="targets">'+Service.standards[rank].map((n,i)=>goal(i?'g':'n',n)).join('')+goal('s',20)+'</span>'+(rank?'<small>Quan hệ '+connection(rank).strength+'/'+Service.needed[rank]+' để trình công khai</small>':''):'')+
      '</span>'+art('next')+'</summary><div class="ladder-steps"><small>Nghiệp vụ · Thành tích · Sức khỏe</small>'+
      Service.standards.map(([n,g],r)=>{
        const net=connection(r);
        const more=['','', 'Chủ trì liên phòng','Truyền nghề ≥ 2'][r];
        return '<div class="'+(r===rank?'aim':'')+'"><strong>'+Service.ranks[r+1]+'</strong><span class="targets">'+
          goal('n',n)+goal('g',g)+goal('s',20)+'</span><small>'+
          (net.need?'Quan hệ '+net.strength+'/'+net.need+' để trình công khai':'Có tên trong đợt xét tổ')+
          (more?' · '+more:'')+'</small></div>';
      }).join('')+'<small>Quan hệ đến từ liên lạc duy trì từ mức 2, hậu thuẫn và tín nhiệm ban. Cần ghế trống, không bị đình xét và đủ phiếu. Từ năm thứ 6 cần dưới 6 rủi ro.</small></div></details>';
  }

  // One exercise per eligible turn. Only the earned tier is replayed.
  function practice(t,choice,finish){
    const modes={
      1:['Sổ đến','Sắp theo số đến, nhỏ trước.',[17,12,15],['17','12','15']],
      3:['Phiếu hẹn','Gọi theo giờ hẹn, sớm trước.',[545,510,595],['09:05','08:30','09:55']],
      5:['Chuyển phát','Xếp theo hạn trả trong tháng 5.',[9,19,14],['09/05','19/05','14/05']],
      7:['Sổ bàn giao','Xếp theo số lưu, lớn trước.',[-102,-112,-120],['102','112','120']]
    };
    const [title,task,values,labels]=modes[t];
    const order=[0,1,2].sort((a,b)=>values[a]-values[b]);
    const who=t===1?['van','loc','mai'][choice]:'van';
    const desk={t,title,task,labels,order,who,finish,picked:[],miss:false};
    exercise=desk;
    renderDesk();
  }
  function renderDesk(){
    const {t,title,task,labels,order,who,picked,miss}=exercise;
    const done=picked.length===3;
    const reward=Service.practiceReward(t,miss?1:2);
    const message=done?'Đã đóng dấu đủ 3 phiếu.':miss?'Xem lại thứ tự nhé. '+task:task;
    showDialog(title,'<section class="filing"><div class="coach">'+art(who,'portrait')+
      '<div><b>'+Office.name(who)+'</b><p aria-live="polite">'+message+'</p></div></div>'+
      '<div class="tray">'+order.map((id,i)=>'<div class="'+(picked.includes(id)?'filed':'')+'">'+
      (picked.includes(id)?art('check')+labels[id]:i+1)+'</div>').join('')+'</div>'+
      (!done?'<div class="slips">'+labels.map((v,i)=>'<button data-act="desk-'+i+'" '+(picked.includes(i)?'disabled':'')+'>'+
        art('folder')+'<strong>'+v+'</strong></button>').join('')+'</div>':'')+
      '<div class="desk-pay">'+(done?'Hoàn thành':'Thưởng')+Effects.row(reward)+'</div>'+
      '<div class="popup-actions">'+btn(done?'Đóng sổ':'Bỏ qua',done?'desk-done':'desk-skip',done?'jade':'cream')+'</div></section>','filing-modal');
    const next=cover.querySelector('.slips button:not(:disabled),[data-act="desk-done"]');
    next?.focus({preventScroll:true});
  }
  function file(key){
    if(!exercise||!cover.open||!cover.querySelector('.filing'))return;
    const {picked,order,finish}=exercise;
    if(key==='skip'||key==='done'){
      if(key==='done'&&picked.length<3)return;
      state.practice=key==='skip'?0:exercise.miss?1:2;
      exercise=null;closeDialog();finish();return;
    }
    const id=Number(key);
    if(picked.includes(id))return;
    if(order[picked.length]===id)picked.push(id);
    else exercise.miss=true;
    renderDesk();
  }

  function begin(r){
    clearInterval(timer);
    const entries=Chronicle.months(r);
    story={r,entries,index:0,elapsed:0,paused:state.calm||matchMedia('(prefers-reduced-motion: reduce)').matches};
  }
  function clear(){clearInterval(timer);story=null;exercise=null}
  function timeline(){
    const {entries,index,r,paused}=story;
    const e=entries[index],last=index===entries.length-1;
    const step=(item,i)=>'<button data-act="journal-jump-'+i+'" aria-label="Tháng '+item.month+'" '+
      (index===i?'aria-current="step"':'')+' class="'+(i<index?'done':'')+'">'+pad(item.month)+'</button>';
    const artId=index===0?'folder':last?'stamp':e.routine?.loss?Effects.asset('s'):['book','calendar','folder','mail'][index%4];
    return '<div class="journal" aria-label="Nhật ký công tác"><span class="stamp">Năm thứ '+e.year+'</span>'+
      '<h1 class="life-title" tabindex="-1">Tháng '+pad(e.month)+'</h1>'+
      '<div class="journal-rail">'+entries.map(step).join('')+'</div>'+
      '<div class="journal-entry" aria-live="polite">'+art(artId)+'<div><b>'+e.why+'</b><p>'+e.text+'</p>'+
      (e.routine?.loss||e.routine?.gain?Effects.row({s:-e.routine.loss,['@'+r.cycle.boss]:e.routine.gain}):'')+'</div></div>'+
      '<div class="journal-controls">'+btn(paused?'Tự chạy':'Tạm dừng','journal-pause')+
      btn(last?'Xem tổng kết':'Tháng sau','journal-next','jade','next')+'</div>'+
      '<button class="journal-skip" data-act="journal-end">Tới tổng kết</button></div>';
  }
  function act(action){
    if(!story)return;
    if(action==='end'||action==='next'&&story.index===story.entries.length-1){
      const appointment=story.r.t===8;
      clear();draw();
      const h=preview.querySelector('.story h1');
      h?.focus({preventScroll:true});
      h?.scrollIntoView({block:'center'});
      if(appointment)Insights.loc(record().verdict);
      return;
    }
    if(action==='pause')story.paused=!story.paused;
    else{
      const i=action==='next'?story.index+1:Number(action.split('-')[1]);
      if(!story.entries[i])return;
      story.index=i;story.elapsed=0;
    }
    const el=preview.querySelector('.journal');
    if(!el)return;
    const focus=el.contains(document.activeElement);
    el.outerHTML=timeline();
    if(focus)preview.querySelector('[data-act="journal-'+action+'"]')?.focus({preventScroll:true});
  }
  function run(){
    clearInterval(timer);
    if(!story||!preview.querySelector('.journal'))return;
    timer=setInterval(()=>{
      const el=preview.querySelector('.journal');
      if(!story||!el){clearInterval(timer);return}
      if(story.paused||document.hidden||cover.open)return;
      const rect=el.querySelector('.journal-entry').getBoundingClientRect();
      if(rect.top>innerHeight-60||rect.bottom<80)return;
      story.elapsed+=250;
      const current=story.entries[story.index];
      if(story.elapsed>=Math.max(5200,current.text.length*60))act('next');
    },250);
  }
  return {practice,file,begin,clear,timeline,act,run,roadmap,get active(){return !!story},get start(){return story?.r.before}};
})();
