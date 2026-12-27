'use strict';
const assert=require('node:assert/strict');
const Service=require('./game.js');
const Saga=require('./saga.js');
const Power=require('./power.js');
const O=Service.office;
const initial=Service.initial();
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
  assert.equal(s.sheet.s-y.sheet.s,[4,7,11,16][rank]);
  assert.equal(y.hosting,[1,2,4,7][rank]);
  assert.equal(y.sheet.t,y.opening-y.hosting);
  assert.equal(Service.add(y.sheet,{s:100}).s,99-rank);
  assert.equal(Power.dine(s,'tea').sheet.net.wear,0);
  assert.throws(()=>Power.dine(y,'toast'));
}
const start='HX XR HR XR HX XR MX XR'.split(' ').map((k,i)=>[k,'ABCD'.indexOf('BABABDCA'[i])]);
const goals=[1,2],first=Saga.replay(start,goals,[]).x;
const keys=x=>x.sheet.n<94?['R','H']:['R','X'];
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
const weak={...t48,sheet:{...initial,t:t48.sheet.t,s:95},risk:0,due:0,stopped:0};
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
const meals={11:'host',15:'tea',19:'toast',21:'repair',23:'tea',27:'toast',35:'host',39:'tea'};
const open=start.map(([k,i],n)=>[k,i,({1:'toast',4:'tea',6:'host'})[n]||null]);
const full=reach(Saga.replay(open,goals,[]).x,59,{13:'craft',20:'bloc',28:'bloc',36:'bloc'},meals);
const moves=full.log.map(m=>[m.keys.join(''),m.id,m.receipt?.id]);
assert.deepEqual(Saga.replay(open,goals,moves).x,full);
const old=Saga.replay(start,goals,moves.slice(0,4).map(([k,id])=>[k,id]),12);
assert(old.history.every(m=>m.legacy&&!m.receipt));
assert(!old.x.log.some(m=>m.receipt));
assert(Saga.prepare(reach(old.x,15)).invite);
console.log('OK · 30/70 · 5 dinner settings · petitions, new signers, current and previous saves');
