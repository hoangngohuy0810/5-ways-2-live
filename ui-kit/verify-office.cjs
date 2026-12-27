'use strict';
const assert=require('node:assert/strict');
const Service=require('./game.js');
const Saga=require('./saga.js');
const Power=require('./power.js');
const Chronicle=require('./chronicle.js');
const O=Service.office;
const initial=Service.initial();
assert.equal(initial.s,100);
assert.equal(initial.net.wear,0);
const max={...initial,n:100,g:100,net:{...initial.net,talk:15,read:10,ties:{van:4,mai:4,loc:4,khang:4,phuong:4}}};
const perfect=O.score(max,{backing:10,paid:true});
assert.deepEqual(perfect.parts,O.weights);
assert.equal(perfect.score,100);
assert.equal(O.score({...max,n:0,g:0},{backing:10,paid:true}).score,70);
assert.equal(O.open(max,17,['R','X']).net.ties.van,3);
assert.equal(O.open(max,17,['R','B']).net.ties.duy,2);
assert.equal(max.net.ties.van,4);

for(let rank=0;rank<5;rank++){
  const s=Power.start(rank),meal=Power.invite(s);
  if(rank===4){
    assert.throws(()=>Power.dine(s,'toast'));
    const nod=Power.dine(s,'nod');
    assert.equal(nod.backing,2);
    assert.equal(Power.choose(nod,'fair').risk,2);
    continue;
  }
  const y=Power.dine(s,'toast');
  assert.equal(y.sheet.s,96-rank);
  const year=game=>Power.agenda[rank].reduce(x=>Power.choose(x,'accept'),game);
  assert.equal(year(y).sheet.s,y.sheet.s-6);
  assert.equal(year(Power.dine(s,'sip')).sheet.s,s.sheet.s-4);
  assert.equal(year(Power.dine(s,'tea')).sheet.s,s.sheet.s);
  assert.equal(y.hosting,[1,2,4,7][rank]);
  assert.equal(y.sheet.t,y.opening-y.hosting);
  assert.equal(Service.add(y.sheet,{s:100}).s,96-rank);
  assert.equal(Power.dine(s,'tea').sheet.net.wear,0);
  assert.throws(()=>Power.dine(y,'toast'));
}
const start='HX XR HR XR HX XR MX XR'.split(' ').map((k,i)=>[k,'ABCD'.indexOf('BABABDCA'[i])]);
const goals=[1,2],first=Saga.replay(start,goals,[]).x;
const keys=x=>[29,30,36,37,38,39].includes(x.turn)?['R','B']:x.sheet.n<94?['R','H']:['R','X'];
const act=(s,id,meal)=>Saga.choose(s,id,keys(s),meal);
function reach(s,t,guide={},meals={}){
  while(s.turn<t){
    const k=keys(s),meal=meals[s.turn];
    const q=Saga.prepare(s,k,meal);
    const o=guide[s.turn]||q.options.find(o=>!o.disabled).id;
    s=act(s,o,meal);
    const {sheet}=s;
    assert.equal(sheet.t,30+s.wage+s.received-s.returned-s.spent-s.expenses);
    assert(sheet.s<=100-sheet.net.wear);
    for(const name of Object.keys(sheet.net.ties))assert(O.name(name),name);
  }
  return s;
}
const t20=reach(first,20,{13:'craft'});
const returned=act(t20,'bloc');
const b=returned.breaks[0];
assert.deepEqual([b.boss,b.rival,b.cash,b.health,b.next],['mai','khang',42,10,24]);
assert.equal(t20.rank,1);
assert.equal(returned.rank,0);
assert.equal(returned.sheet.net.ties.mai,undefined);
assert(O.waiting(returned));
assert(Saga.assessment(returned,true).reason.some(r=>r.includes('Chờ')));
const next=reach(returned,24,{}, {21:'repair'});
assert.equal(next.breaks[0].settlement,'repair');
assert.equal(returned.breaks[0].settlement,null);
assert(!O.waiting(next));
assert(Saga.prepare(next).options.some(o=>o.id==='run'));
assert(!Saga.prepare(reach(returned,24)).options.some(o=>o.id==='pay'));
const other=reach(returned,24,{}, {21:'lobby',23:'tea'});
assert(Saga.prepare(other).options.some(o=>o.id==='pay'));
// Two real hearings with the same signer. The second must not accept a second bid.
const t48=reach(first,48,{13:'craft',20:'craft',24:'train',28:'craft',32:'desk',36:'craft',40:'teach'});
const weak={...t48,sheet:{...initial,net:{...initial.net,ties:{mai:4,loc:2}},n:55,g:40,t:t48.sheet.t,s:95},risk:0,due:0,stopped:0};
const refused=act(weak,'run');
assert.equal(refused.rank,weak.rank);
const retry=reach(refused,52);
assert(O.chief(48)===O.chief(52));
assert(Saga.assessment(retry,true).reason.some(r=>r.includes('một lần')));
assert(!Saga.prepare(retry).options.some(o=>o.id==='pay'));
const director=reach(first,41,{13:'lead',20:'lead',28:'lead',30:'defer',36:'lead'});
assert.equal(director.rank,4);
const nod=reach(director,42,{}, {41:'nod'});
assert.equal(nod.sheet.net.favors,1);
const after=reach(nod,43);
assert.equal(after.sheet.net.favors,0);
assert.match(after.log.at(-1).notes.join(' '),/theo ý giám đốc/);
const meals={11:'sip',15:'sip',19:'toast',21:'repair',23:'sip',27:'toast',35:'sip',39:'sip'};
const open=start.map(([k,i],n)=>[k,i,({1:'tea',4:'sip',6:'toast'})[n]||null]);
const full=reach(Saga.replay(open,goals,[]).x,59,{13:'craft',20:'bloc',28:'bloc',36:'bloc'},meals);
const moves=full.log.map(m=>[m.keys.join(''),m.id,m.receipt?.id]);
assert.deepEqual(Saga.replay(open,goals,moves).x,full);
const old=Saga.replay(start,goals,moves.slice(0,4).map(([k,id])=>[k,id]),12);
assert(old.history.every(m=>m.legacy&&!m.receipt));
assert(!old.x.log.some(m=>m.receipt));
assert(Saga.prepare(reach(old.x,15)).invite);
console.log('OK · 30/70 · 5 dinner settings · petitions, new signers, current and previous saves');

// The ledger is computed once. Rereading the narrative cannot apply a month twice.
const story=Saga.replay(open,goals,moves);
const rows=story.history.concat(story.x.log);
let month=0;
for(const {report:r} of rows){
  const copy=JSON.stringify(r);
  const events=Chronicle.months(r);
  assert.deepEqual(events,Chronicle.months(JSON.parse(copy)));
  assert.equal(JSON.stringify(r),copy);
  assert.equal(month,r.at);
  assert.equal(events.length,r.span);
  assert.equal(new Set(events.map(e=>e.text)).size,r.span);
  for(const e of events){
    assert.equal(e.month,month%12+1);
    assert.equal(e.year,Math.floor(month++/12)+1);
    assert(e.text&&e.why&&!/undefined|NaN/.test(e.text+e.why));
  }
  if(r.echo)assert(events.some(e=>e.why==='Dư âm trong kỳ'&&e.text===r.echo[1]&&r.echo[0]<r.t));
  const total={...r.start};
  for(const [,a,b] of Chronicle.phases(r))for(const d of Chronicle.diff(a,b)){
    assert(Chronicle.title(d.key)&&!Chronicle.title(d.key).includes('undefined'));
    total[d.key]=(total[d.key]||0)+d.change;
  }
  assert.deepEqual(Chronicle.diff(total,r.end),[]);
  assert.equal(r.monthly.t+(r.wage-r.living)*r.span/12-(r.returned||0)-(r.household?.paid||0),r.end.t);
}
assert.equal(month,432);
for(let i=0;i<8;i++){
  const previous=story.history.slice(0,i),keys=story.history[i].keys;
  for(let opt=0;opt<([3,3,4,3,3,4,4,3][i]);opt++){
    const r=Service.settle(previous,keys,opt).report;
    assert(Chronicle.months(r)[0].text);
  }
}
const testMeal=id=>Service.settle(story.history.slice(0,1),['X','R'],0,id).report;
const toast=testMeal('toast'),tea=testMeal('tea');
assert.deepEqual(toast,testMeal('toast'));
assert.deepEqual(toast.plan,tea.plan);
const sip=testMeal('sip');
assert.deepEqual(toast.action,tea.action);
assert.equal(toast.before.s-toast.action.s,9);
assert.equal(toast.settled.t-toast.served.t,1);
assert.equal(toast.settled.limit-toast.served.limit,4);
assert.equal(toast.settled.s-toast.served.s,2);
assert.equal(toast.served.s-toast.end.s,3);
assert.equal(sip.served.s-sip.end.s,2);
assert.equal(tea.end.s,tea.action.s);
assert.equal(tea.end.limit,tea.plan.limit);
assert.equal(sip.cycle.months.at(-1).credit,6);
assert.equal(toast.cycle.months.at(-1).gain,1);
assert.equal(toast.cycle.months[1].loss,1);
assert.equal(Chronicle.months(sip)[2].routine.loss,1);
assert.equal(Chronicle.months(sip)[3].routine.loss,0);
assert.equal(sip.end['@loc'],sip.served['@loc']);
assert.equal(toast.end['@loc'],toast.served['@loc']+1);
assert.equal(Chronicle.months(toast).length,6);
assert.equal(Chronicle.months(tea)[0].text,Chronicle.months(toast)[0].text);
assert.notEqual(Chronicle.months(tea)[1].text,Chronicle.months(toast)[1].text);
assert.notEqual(Chronicle.echo(24,'',{17:'her'})[1],Chronicle.echo(24,'',{17:'me'})[1]);
assert.equal(Chronicle.faction('L',8).closed,true);
assert.equal(Chronicle.faction('B',16).closed,true);
assert.equal(Chronicle.faction('V',16).closed,false);
assert.equal(Chronicle.faction('B',17).who,'duy');
assert.equal(Chronicle.faction('V',49).who,'yen');
// Simulate actual invitation sequences, including periods without a party.
const playFirst=(ids,n=8)=>{
  const h=[];
  for(const [pair,choice] of start.slice(0,n)){
    h.push(Service.settle(h,h.length?['R','X']:[...pair],choice,ids[h.length+1]));
  }
  return h;
};
const menu=h=>Service.evening(h,['R','X']).invite.options.map(o=>o.id);
assert.deepEqual(menu(playFirst({},1)),['tea','sip','toast']);
assert.deepEqual(menu(playFirst({2:'tea'},4)),['tea','sip','toast']);
assert.deepEqual(menu(playFirst({2:'tea',5:'tea'},6)),['tea','sip']);
assert.throws(()=>playFirst({2:'tea',5:'tea',7:'toast'}));
for(const id of ['sip','toast']){
  assert.deepEqual(menu(playFirst({2:id},4)),['sip','toast']);
  assert.throws(()=>playFirst({2:id,5:'tea'}));
  assert.throws(()=>playFirst({2:id,5:'pass'}));
  const chain=playFirst({2:id,5:id,7:'sip'});
  assert.equal(chain[2].receipt,null);
  assert.equal(chain[2].report.cycle.id,id);
  assert.equal(chain[2].report.cycle.months.at(-1).gain,1);
  assert.equal(chain[4].report.cycle.streak,2);
  assert.equal(chain[4].report.cycle.rate,id==='sip'?1:3);
  assert.equal(chain[4].report.cycle.interval,id==='sip'?6:2);
  assert.equal(chain[6].report.cycle.months.length,12);
  assert.equal(chain[6].report.served['@loc'],chain[6].report.settled['@loc']-(id==='toast'?1:0));
  assert.equal(chain[7].report.cycle.boss,'mai');
  const resumed=reach(Saga.start(chain),11);
  assert(!Saga.prepare(resumed).invite.options.some(o=>o.id==='tea'));
  assert.throws(()=>act(resumed,Saga.prepare(resumed).options[0].id,'tea'));
}
// Contact progress follows one chair. A full contact cannot bank credit.
const close=(sheet,t,n)=>O.routine(sheet,t,0,n,Service.add);
const drank=playFirst({2:'sip'},2).at(-1).after;
const half=close(drank,3,3);
assert.equal(half.sheet.net.habit.credit,9);
assert.deepEqual(close(half.sheet,3,3).sheet,close(drank,3,6).sheet);
assert.equal(close(half.sheet,8,3).sheet.net.habit.credit,3);
const fullBond=close({...drank,net:O.contact(drank.net,'loc',4)},3,6);
assert.equal(fullBond.sheet.net.habit.credit,0);
assert.equal(fullBond.sheet.net.ties.loc,4);
assert.equal(O.routine(drank,41,4,12,Service.add).sheet,drank);
assert.equal(close({...drank,s:0},3,12).sheet.s,0);
const broke=playFirst({2:'sip',5:'sip'},6);
const short={...broke.at(-1),after:{...broke.at(-1).after,t:36}};
const exact=broke.slice(0,5).concat(short);
assert.equal(Service.settle(exact,['R','X'],2,'sip').report.served.t,0);
assert.throws(()=>Service.settle(exact,['R','X'],2,'toast'));
const heavy=playFirst({2:'toast',5:'toast',7:'toast'});
assert.deepEqual([2,5,7].map(t=>heavy[t-1].report.served.limit),[96,90,84]);
assert.equal(Service.add(heavy[7].after,{s:100}).s,84);
assert.equal(playFirst({2:'sip',5:'sip',7:'sip'})[7].report.served.limit,100);
assert.equal(playFirst({2:'toast',5:'sip',7:'toast'})[7].report.served.limit,92);
const floor={...initial,net:{...initial.net,wear:59},s:41};
const lastPoint=O.attend(floor,O.event(11,3,floor.net),'toast',Service.add).sheet;
assert.equal(lastPoint.net.wear,60);
assert.equal(O.attend(lastPoint,O.event(15,3,lastPoint.net),'toast',Service.add).sheet.net.wear,60);
const packedHeavy=heavy.map(r=>[r.keys.join(''),r.choice,r.receipt?.id]);
const v6=Saga.replay(packedHeavy,goals,[],0,0,8);
assert.equal(v6.history[0].report.start.s,72);
assert.equal(v6.x.sheet.net.wear,3);
const v6carry=reach(v6.x,12,{}, {11:'toast'});
assert.equal(v6carry.sheet.net.wear,3+6+v6carry.log.at(-1).rank);
const again=Saga.replay(packedHeavy,goals,v6carry.log.map(m=>[m.keys.join(''),m.id,m.receipt?.id]),0,0,8);
assert.deepEqual(again.x,v6carry);
// Version 5 could mix old choices. Reconstruct its decisions without retrospective monthly costs.
const oldInput=start.map(([k,i],n)=>[k,i,({1:'toast',4:'tea',6:'host'})[n]||null]);
const v5=Saga.replay(oldInput,goals,[],0,8);
assert.equal(v5.history[1].before.s,v5.history[1].report.plan.s-4);
assert.equal(v5.history[6].receipt.id,'host');
assert(v5.history.every(r=>!r.report.cycle));
assert.equal(v5.x.sheet.net.habit.id,'toast');
assert(!Saga.prepare(reach(v5.x,11)).invite.options.some(o=>o.id==='tea'));
console.log('OK · 432 months · 27 openings · three dinner paths, carryover, replay and ledger');
