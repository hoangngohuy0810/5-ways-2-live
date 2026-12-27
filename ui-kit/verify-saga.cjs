'use strict';
const assert=require('node:assert/strict');
const Chronicle=require('./chronicle.js');
const Saga=require('./saga.js');
const Career=require('./career-style.js');
const Choices=require('./choices.js');
const axes=require('./work-style.js').axes;
const sides=new Map(axes.map(a=>[a.key,new Set()]));
const Service=require('./game.js');
const images=new Set(require('./manifest.json').items.map(i=>i.id));
const pack=(choices='BABABDCA')=>'HX XR HR XR HX XR MX XR'.split(' ').map((k,i)=>[k,'ABCD'.indexOf(choices[i])]);
const start=choices=>Saga.replay(pack(choices),[1,5],[]).x;
const plan=(s,keys=['R','X'])=>Saga.prepare(s,keys);
const one=(s,id,keys)=>Saga.choose(s,id,keys);
const find=(s,id)=>plan(s).options.find(o=>o.id===id);
const paths=Object.keys(Saga.paths);
const pace=s=>[29,30,36,37,38,39].includes(s.turn)?['R','B']:s.sheet.n<94?['R','H']:['R','X'];
function reach(s,turn,guide={},calendar=pace){
  while(s.turn<turn){
    const keys=calendar(s),q=plan(s,keys);
    const id=guide[s.turn]||q.options.find(o=>!o.disabled).id;
    s=one(s,id,keys);
  }
  return s;
}
assert.equal(start().sheet.t,165);
assert.match(plan(start()).story,/36 triệu/);
assert.match(plan(start('BADABCDA')).story,/giải trình/);
assert.throws(()=>Saga.retirement(start()));
assert.throws(()=>Saga.schedule(start(),['B','V']));
assert.throws(()=>Saga.replay(pack(),[1,1],[]));
assert.throws(()=>Saga.replay(pack(),[1,2],[['RX','pretend']]));
const route=reach(start(),13);
assert.equal(route.time,84);
assert.equal(plan(route).options.length,4);
const main=one(route,'craft');
let s=reach(main,20);
assert.equal(find(s,'bloc').effects.t,-42);
assert.equal(find({...s,sheet:{...s.sheet,t:11}},'lead').disabled,'Thiếu 31 triệu');
assert.throws(()=>one({...s,sheet:{...s.sheet,t:11}},'lead'));
s=one(s,'bloc');
assert(Service.office.waiting(s));assert.equal(s.rank,0);
assert(!find(reach(s,24),'run'));
s=reach(s,28);
assert.equal(find(s,'local').effects.t,-78);
s=reach(one(s,'local'),36);
assert.equal(find(s,'lead').effects.t,-144);
s=one(s,'lead');
assert.equal(s.changes,3);
assert.equal(s.locked,36);
assert(Service.office.waiting(s));
assert(!find(reach(s,40),'pay'));
assert.equal(reach(s,59).path,'lead');
for(const lock of [21,30]){
  const x=reach(main,lock+1,{[lock]:lock===21?'sign':'pledge'});
  assert.equal(x.locked,lock);
  for(const t of [28,36].filter(n=>n>lock)){
    const y=reach(x,t);
    assert(plan(y).options.every(o=>!o.path));
    assert.throws(()=>one(y,'bloc'));
  }
}
for(const path of paths){
  const a=reach(one(route,path),41,{20:path,28:path,36:path});
  assert.equal(a.locked,36);
  const b=reach(a,59,{41:'project',44:'project',50:'project',55:'project'});
  assert.equal(Saga.mission(b).done,4);
  assert(Saga.retirement(b).post);
  const missed=reach(a,44,{41:'phone'});
  assert(!find(missed,'project'));
  assert.throws(()=>one(missed,'project'));
  assert.equal(b.time,432);
  assert.equal(b.log.length,50);
  assert.deepEqual(Saga.replay(pack(),[1,5],b.log.map(m=>[m.keys.join(''),m.id])).x,b);
  assert.throws(()=>one(b,'home'));
}
const director=reach(start(),41,{13:'lead',20:'lead',28:'lead',30:'defer',36:'lead'});
assert.equal(director.rank,4);
assert(!find(reach(start(),41,{30:'count'}),'contract'));
const offers=reach(director,43,{41:'contract',42:'take'});
assert.equal(offers.received-director.received,1650);
assert.equal(offers.wage-director.wage,456);
assert.match(plan(offers).story,/can nước/);
assert.equal(reach(offers,59).rotations,2);
const alternative=reach(start('BADABCDA'),59,{16:'mentor',24:'train',32:'desk',40:'teach',48:'near',52:'end',56:'joint'});
assert.equal(alternative.rank,0);
assert.equal(alternative.time,432);
assert.equal(alternative.wage,36*132);
const fiscal=reach(start(),14);
const flagged={...fiscal,risk:9,received:500,sheet:{...fiscal.sheet,t:2,reserve:2}};
const levy=one(flagged,'protect');
assert.equal(levy.sheet.t,0);
assert.equal(levy.due+levy.returned,500);
assert(!find(reach(levy,16,{},()=>['R','X']),'run'));
assert.equal(plan(one(reach(one(main,'copy'),15), 'rush')).planned.chair,1);

// Explore full, legal careers from several chapter-1 outcomes. Stable seed, no
// randomness in the game. Money, dates and irreversible decisions are invariants.
const endings=new Set(),scenes=new Set(),posts=new Set();
let seed=813;
const random=n=>{seed=seed*16807%2147483647;return seed%n};
for(let trial=0;trial<512;trial++){
  const source=['BABABDAA','BABABDDA','BADABCDA','BABABDCB'][trial%4];
  let x=start(source);
  const initial=JSON.stringify(x);
  while(x.turn<=58){
    let keys=[['R','X'],['R','H'],['D','R'],['V','X'],['B','R'],['H','X']][random(6)];
    try{Saga.schedule(x,keys)}catch{keys=['R','X']}
    const q=plan(x,keys);
    assert(images.has(q.who)&&images.has(q.image)&&q.story&&q.quote&&q.title);
    const options=q.options.filter(o=>!o.disabled);
    assert(options.length&&q.options.length<=5);
    assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);
    for(const option of options){
      const code=Career.annotate({t:x.turn,path:x.path,id:option.id},x.answers);
      const signals=Career.signals(code);
      assert(Object.keys(signals).every(k=>sides.has(k)));
    }
    const menus=Choices.group(q.options.map(o=>o.id),Choices.rule(x.turn));
    assert.deepEqual(menus.flatMap(m=>m.indices).sort(),q.options.map((o,i)=>i));
    const clean=options.filter(o=>!o.take&&!o.spend);
    const pool=trial%3===0&&clean.length?clean:options;
    const chosen=pool[random(pool.length)];
    const next=one(x,chosen.id,keys);
    assert.equal(next.log.at(-1).forced,options.length===1);
    const report=next.log.at(-1).report;
    assert.equal(report.at,x.time);
    assert.equal(report.span,next.time-x.time);
    const calendar=Chronicle.months(report);
    assert.equal(calendar.length,report.span);
    for(const e of calendar){
      assert(e.text&&e.why&&!/undefined|NaN/.test(e.text+e.why));
    }
    assert.equal(report.end.t,report.settled.t+(report.wage-report.living)*report.span/12-report.returned-report.household.paid);
    if(x.locked){
      assert.equal(x.path,next.path);
      assert.equal(x.locked,next.locked);
    }
    assert.equal(next.sheet.t,30+next.wage+next.received-next.returned-next.spent-next.expenses);
    assert(next.returned+next.due<=next.received);
    assert(next.sheet.t>=next.sheet.reserve&&next.sheet.reserve>=0);
    assert.equal(next.wage-x.wage,Service.pay[x.rank]*Saga.duration(x.turn)/12);
    if(chosen.change)assert.equal(next.rank,Math.max(0,x.rank-1));
    else assert(next.rank>=x.rank&&next.rank<=x.rank+1);
    if(next.rank>x.rank)assert(!Saga.assessment(q.planned).reason.length);
    if(x.turn%8===0)assert.equal(next.time,x.turn/8*60);
    scenes.add(q.title);posts.add(next.rank);
    x=next;
  }
  assert.equal(x.time,432);
  assert.equal(x.log.length,50);
  assert.equal(JSON.stringify(start(source)),initial);
  const profile=Career.atRetirement(Saga.replay(pack(source),[1,5],[]).history,x);
  assert.equal(profile.rows.length,8);
  for(const row of profile.rows){
    assert.notEqual(row.direction,null);
    assert.equal(row.leftCount+row.rightCount,row.n);
    assert.equal(row.score,Math.round(100*row.rightCount/row.n));
    sides.get(row.key).add(row.direction);
  }
  const outcome=Saga.retirement(x);
  assert(outcome.title&&outcome.story&&outcome.goals.every(g=>g.label&&g.text&&!('memory' in g)));
  endings.add(outcome.key);
}
for(const seen of sides.values())assert.deepEqual(seen,new Set([-1,0,1]));
assert.equal(endings.size,12);
assert.equal(posts.size,5);
console.log('OK · 512 full careers · '+scenes.size+' scene titles · 5 ranks · 12 endings · 4 side stories · saves, locks and ledger');
