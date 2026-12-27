'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const Choices=require('./choices.js');
const Style=require('./work-style.js');
const Career=require('./career-style.js');
const Saga=require('./saga.js');
const Service=require('./game.js');
const Power=require('./power.js');
const input=letters=>'HX XR HR XR HX XR MX XR'.split(' ').map((keys,i)=>[keys,'ABCD'.indexOf(letters[i])]);
const opening=letters=>Saga.replay(input(letters),[0,4],[]);
const profile=(h,s)=>Career.atRetirement(h,s);
function count(values){
  return Style.analyse(values.map((fair,id)=>({id:id+1,signals:{fair}}))).rows[0];
}
assert.equal(count([1,1]).score,null);
assert.equal(count([1,1,-1]).score,67);
assert.equal(count([1,1,-1]).direction,1);
assert.equal(count([1,1,-1,-1,-1]).direction,0);
assert.equal(count([1,1,1,-1,-1]).direction,0);
assert.equal(count([-1,-1,1]).direction,-1);
assert.throws(()=>Style.analyse([{id:1,signals:{}},{id:1,signals:{}}]));
assert.throws(()=>Style.analyse([{id:1,signals:{fair:2}}]));
assert.throws(()=>Style.analyse([{id:1,signals:{income:1}}]));
assert.throws(()=>Career.signals('lead -lead'));

// Same action at the counter, one follow-up, one decision in the save.
const rows=Choices.group([0,1,2,3],Choices.rule(3));
assert.deepEqual(rows.map(r=>r.indices),[[0],[1,3],[2]]);
assert.deepEqual([0,1,2,3].map(choice=>Choices.code({turn:3,choice})),['3A','3B.1','3C','3B.2']);
const noCash=opening('BABABDCA'),cash=opening('BADABDCA');
assert.equal(cash.history[2].after.t-noCash.history[2].after.t,3);
assert.deepEqual([noCash.x.received,cash.x.received],[0,3]);
assert.match(Service.opening(cash.history.slice(0,5)).news.join(' '),/3 triệu/);
for(const t of [19,42])assert.deepEqual(Choices.group(['a','favor','take','other'],Choices.rule(t)).map(r=>r.indices),[[0],[1,2],[3]]);
assert.deepEqual(Choices.group(['run','pay','mentor'],Choices.rule(24)).map(r=>r.indices),[[0,1],[2]]);
assert.deepEqual(Choices.group(['mentor','field'],Choices.rule(16)).map(r=>r.indices),[[0],[1]]);
for(let rank=0;rank<=4;rank++){
  const s=Power.start(rank);
  const options=Power.choices(s);
  assert.deepEqual(Choices.group(options.map(o=>o[0]),Choices.compact(s,Power.offer)).map(r=>r.indices),[[0],[1,2]]);
  const offer=Power.choices({...s,phase:'vacancy',rank:0});
  assert.deepEqual(Choices.group(offer.map(o=>o[0]),Choices.compact({phase:'vacancy'})).map(r=>r.indices),[[0,2],[1]]);
}
// The two directions of each axis can be reached by real, legal actions.
// Choose evidence, never a stat total, and let the simulation resolve the rest.
function play(axis,side){
  const {history,x}=opening('BABABDCA');
  let s=x;
  while(s.turn<=58){
    assert.equal(profile(history,s),null);
    const q=Saga.prepare(s);
    const valid=q.options.filter(o=>!o.disabled);
    function weight(o){
      const code=Career.annotate({id:o.id,t:s.turn,path:s.path},s.answers);
      return (Career.signals(code)[axis]||0)*side;
    }
    const chosen=valid.sort((a,b)=>weight(b)-weight(a))[0];
    s=Saga.choose(s,chosen.id);
  }
  const report=profile(history,s);
  assert.equal(report.count,s.log.filter(r=>!r.forced).length+8);
  assert.equal(profile(history.slice(1),s),null);
  assert.equal(profile(history,{...s,log:s.log.slice(1)}),null);
  assert.deepEqual(report,profile(history,{...s,sheet:{},rank:0,wage:0,risk:99,goals:[2,5]}));
  const saved=Saga.replay(input('BABABDCA'),[0,4],s.log.map(r=>[r.keys.join(''),r.id,r.receipt?.id]));
  assert.deepEqual(report,profile(saved.history,saved.x));
  for(const row of report.rows){
    assert(!('examples' in row));
    assert.equal(row.n,row.leftCount+row.rightCount);
    assert(row.n<=report.count);
  }
  assert.equal(JSON.stringify(report).includes('Lượt '),false);
  const changed=profile(cash.history,s);
  const fair=r=>r.rows.find(row=>row.key==='fair');
  assert.equal(fair(changed).n,fair(report).n);
  assert.equal(fair(changed).score,fair(report).score);
  const tail={...s,log:s.log.map(row=>({...row,forced:true}))};
  assert(profile(history,tail).rows.every(row=>row.n<=8));
  assert.equal(profile(history,tail).count,8);
  assert.equal(profile(history,tail).rows.find(r=>r.key==='stakes').n,0);
  return report.rows.find(r=>r.key===axis);
}
for(const axis of Style.axes){
  const a=play(axis.key,-1),b=play(axis.key,1);
  assert.equal(a.direction,-1,axis.key+' left '+a.score);
  assert.equal(b.direction,1,axis.key+' right '+b.score);
  console.log('OK · '+axis.name+' · '+a.score+'% / '+b.score+'%');
}
console.log('OK · single-action menus, 16 contrasting playthroughs, privacy, saves and score cutoffs');

// The same decision at the flood can have opposite results. Only the decision
// measures willingness to take the risk. A shared register changes the outcome.
const CareerFit=require('./career-fit.js');
const view=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'style-view.js'),'utf8')+'\nStyleView',
  {CareerFit,CareerStyle:Career,WorkStyle:Style,art:()=>''});
function advanceTo(s,t,guide={}){
  while(s.turn<t){
    const next=guide[s.turn]??Saga.prepare(s).options.find(o=>!o.disabled).id;
    s=Saga.choose(s,next);
  }
  return s;
}
const prior=advanceTo(noCash.x,23,{18:'separate'});
assert.match(Saga.prepare(prior).story,/hai phiếu/);
assert.equal(prior.log.at(-1).report.echo[0],18);
assert.equal(view.retirement(noCash.history,prior),'');
const branches=[];
for(const shared of [true,false]){
  const exam=advanceTo(prior,32,{27:shared?'own':'minutes'});
  const ordinary=advanceTo(exam,40,{32:'desk'});
  assert(!Saga.prepare(ordinary).options.some(o=>o.id==='finals'));
  const flood=advanceTo(exam,36,{32:'contest',34:'truck'});
  const {report,notes}=flood.log.at(-2);
  assert.equal(report.action.proof-report.before.proof,shared?2:-2);
  assert.match(notes[0],shared?/nhận cả hai thùng/:/ngập cả hai thùng/);
  assert.equal(flood.log.at(-1).report.echo[0],34);
  const offer=advanceTo(flood,40);
  assert(Saga.prepare(offer).options.some(o=>o.id==='finals'&&!o.disabled));
  const trip=advanceTo(offer,43,{40:'finals',41:'book'});
  assert.match(Saga.prepare(trip).story,shared?/được cứu/:/xin lại giấy/);
  const hearing=advanceTo(trip,50,{49:'evening'});
  assert.equal(hearing.log.at(-1).report.echo[0],40);
  assert.match(Saga.prepare(hearing).story,shared?/Phiếu gốc đã được cứu/:/Bản gốc không đọc được/);
  const end=advanceTo(hearing,57);
  assert.match(Saga.prepare(end).story,/bài giải/);
  const pupil=Saga.choose({...end,pupil:0,answers:{...end.answers,41:'drawer'}},'alone');
  assert.match(pupil.log.at(-1).notes[0],/đúng trang/);
  assert.match(Saga.prepare(pupil).story,/tự kéo chiếc bàn/);
  const hurry=Saga.choose(end,'do');
  assert.match(Saga.prepare(hurry).story,/chỗ cần ký/);
  assert.equal(Career.signals(Career.annotate(hurry.log.at(-1))).stakes,-1);
  assert.equal(Career.signals(Career.annotate(pupil.log.at(-1))).stakes,1);
  const s=advanceTo(end,59,{57:'alone'});
  const reload=Saga.replay(input('BABABDCA'),[0,4],s.log.map(r=>[r.keys.join(''),r.id,r.receipt?.id]));
  assert.equal(reload.x.time,432);
  const result=view.retirement(noCash.history,s);
  assert.equal(result,view.retirement(reload.history,reload.x));
  const radar=result.slice(result.indexOf('<div class="style-radar"'),result.indexOf('<p class="radar-key"'));
  assert.equal(radar.match(/class="radar-label"[^>]+>[^%<]+<\/span>/g).length,8);
  const coords=radar.match(/class="radar-area" points="([^"]+)"/)[1].split(' ');
  const labels=[...radar.matchAll(/class="radar-node"[^>]*left:([\d.]+)%;top:([\d.]+)%[^>]*>(\d+)<\/strong>/g)];
  assert.equal(labels.length,new Set(coords).size);
  profile(noCash.history,s).rows.forEach((row,i)=>{
    const [x,y]=coords[i].split(',').map(Number);
    assert(Math.abs(2*Math.hypot(x-50,y-50)-row.score)<.002);
    assert(labels.some(([,u,v,value])=>+u===x&&+v===y&&+value===row.score));
  });
  assert(!/<(?:details|button|a |input)|data-act|tabindex|Lượt /.test(radar));
  assert(!/axis-story|axis-trace|life-log|Lượt [0-9]|quyết định đã tính/.test(result));
  const sparse=view.retirement(noCash.history,{...s,log:s.log.map(r=>({...r,forced:true}))});
  assert(sparse.includes('Thiếu dữ liệu')&&!sparse.includes('class="radar-area"'));
  const tagged=s.log.map(row=>({...row,label:'HISTORY_SENTINEL',notes:['HISTORY_SENTINEL']}));
  assert.equal(result,view.retirement(noCash.history,{...s,log:tagged}));
  assert.equal(result.match(/class="fit-role"/g).length,5);
  assert(!/undefined|NaN/.test(result));
  const row=s.log.find(r=>r.t===34);
  branches.push(Career.signals(Career.annotate(row,s.answers)).stakes);
  const withNoFlood={...s,log:s.log.map(r=>r.t===34?{...r,forced:true}:r)};
  const riskCount=x=>profile(noCash.history,x).rows.find(r=>r.key==='stakes').rightCount;
  assert.equal(riskCount(s),riskCount(withNoFlood)+1);
}
assert.deepEqual(branches,[1,1]);
const aligned=Style.axes.map(a=>({...a,direction:1}));
const jobs=CareerFit.compare(aligned);
assert.equal(new Set(jobs.map(job=>job.id)).size,5);
assert.deepEqual(jobs,CareerFit.compare(aligned.filter(a=>a.key!=='fair')));
for(const [index,job] of jobs.entries()){
  assert.equal(job.points.length,4);
  assert.equal(new Set(job.points.map(p=>p.key)).size,4);
  assert(job.points.every(p=>p.axis&&p.task&&p.match));
  function match(...directions){
    return CareerFit.compare(job.points.map((p,i)=>({key:p.key,direction:directions[i]==null?null:p.match*directions[i]})))[index].verdict;
  }
  assert.equal(match(1,1,0,0),'Nhiều điểm hợp');
  assert.equal(match(1,1,1,-1),'Nhiều điểm hợp');
  assert.equal(match(1,0,1,-1),'Có thể thử');
  assert.equal(match(0,0,0,0),'Có thể thử');
  assert.equal(match(-1,-1,0,0),'Cần cân nhắc');
  assert.equal(match(1,1,1,null),'Chưa đủ dữ liệu');
}
console.log('OK · five job comparisons, delayed consequences, identical choices with opposite outcomes and retirement UI');
