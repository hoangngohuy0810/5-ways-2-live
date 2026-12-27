'use strict';
// Shared by the five openings, the service career and the role preview.
// Load PCM from the bundle so file:// play needs no fetch, MIME support or network.
const KeySound=(()=>{
  const storageKey='5ways.keys.1';
  const Engine=window.AudioContext||window.webkitAudioContext;
  let enabled=true,volume=48;
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(typeof saved?.enabled==='boolean')enabled=saved.enabled;
    if(Number.isInteger(saved?.volume)&&saved.volume>0&&saved.volume<=100)volume=saved.volume;
  }catch{} // Storage can be unavailable in a private tab.
  let ctx,master,buffers,previous=-1;
  const active=new Set();
  function unpack(raw){
    const binary=atob(raw);
    const buffer=ctx.createBuffer(1,binary.length/2,24000);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const sample=binary.charCodeAt(2*i)|(binary.charCodeAt(2*i+1)<<8);
      data[i]=(sample<<16>>16)/32768;
    }
    return buffer;
  }
  function init(){
    if(!ctx){
      ctx=new Engine({latencyHint:'interactive'});
      buffers=KEYCAPS.map(unpack);
      master=ctx.createGain();
      master.gain.value=volume/100;
      master.connect(ctx.destination);
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }
  function stop(){
    for(const source of active)source.stop();
    active.clear();
  }
  function hit(index,offset,level){
    if(index===null){
      // Avoid repeating the same switch during fast consecutive choices.
      previous=previous<0?Math.floor(Math.random()*4):(previous+1+Math.floor(Math.random()*3))%4;
      index=previous;
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffers[index];
    source.playbackRate.value=.968+Math.random()*.064;
    gain.gain.value=level;
    source.connect(gain);gain.connect(master);
    source.onended=()=>{active.delete(source);source.disconnect();gain.disconnect()};
    active.add(source);
    source.startAt=ctx.currentTime+offset;
    source.start(source.startAt);
  }
  function play(action){
    if(!enabled||!Engine||document.hidden)return;
    try{
      init();
      // Cancel any yet-to-play taps from the previous phrase.
      for(const source of active)if(source.startAt>ctx.currentTime)source.stop();
      if(active.size>6)stop();
      if(/^(life-seal|life-goalsave|life-start|outcome|apply|life-apply)$/.test(action)){
        hit(null,0,.74);hit(null,.082,.63);hit(5,.202,.92);
      }else if(/^(confirm|life-commit|power-pick-|leave|life-leave)/.test(action)){
        hit(5,0,.96);
      }else if(/^(advance|life-next|life-resume|paths|route-|home|life-new)/.test(action)){
        hit(4,0,.84);
      }else if(/^(notes|life-log|summary|finance|life-funds|life-path)$/.test(action)){
        hit(6,0,.66);
      }else if(action==='preview'){
        hit(null,0,.85);hit(5,.148,.78);
      }else{
        hit(null,0,action==='close' ? .55 : .85);
      }
    }catch{} // Audio support must never be required for a decision to commit.
  }
  function set(on,value=volume){
    enabled=on;
    volume=Math.max(1,Math.min(100,Math.round(value)));
    if(!enabled)stop();
    if(master)master.gain.setTargetAtTime(enabled?volume/100:0,ctx.currentTime,.008);
    try{localStorage.setItem(storageKey,JSON.stringify({enabled,volume}))}catch{}
  }
  function settings(){
    if(!Engine)return '<p>Trình duyệt này chưa hỗ trợ âm thanh.</p>';
    return `<label class="setting">Âm thanh văn phòng<input id="key-enabled" type="checkbox" class="switch" ${enabled?'checked':''}></label>
      <div class="key-volume">
        <label for="key-level">Âm lượng <span id="key-percent">${volume}%</span></label>
        <input type="range" id="key-level" min="1" max="100" step="1" value="${volume}" ${enabled?'':'disabled'}>
      </div>`;
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='key-enabled'){
      set(e.target.checked);
      document.getElementById('key-level').disabled=!enabled;
      if(enabled)play('preview');
    }
    if(e.target.id==='key-level'){
      set(enabled,+e.target.value);
      document.getElementById('key-percent').textContent=volume+'%';
    }
  });
  document.addEventListener('change',e=>{if(e.target.id==='key-level')play('preview')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
  return {play,settings};
})();
