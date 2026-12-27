// Run with: node ui-kit/verify.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const Service=require('./game.js');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const catalog=require('./manifest.json');
const registry=vm.runInNewContext(read('assets.js')+'\nJSON.stringify(KIT)');
assert.deepEqual(JSON.parse(registry),{groups:catalog.groups,items:catalog.items});
const ids=new Set();
for(const item of catalog.items){
  assert(!ids.has(item.id));
  ids.add(item.id);
  assert(fs.statSync(path.join(__dirname,item.file)).size>0);
  if(item.slice){
    const [top,right,bottom,left]=item.slice;
    assert(top+bottom<item.height && left+right<item.width);
  }
}
const {careers,chapter,cast}=vm.runInNewContext(read('content.js')+'\n({careers,chapter,cast})');
assert.equal(careers.length,5);
assert.equal(chapter.length,8);
assert.equal(cast.khang[1],22);
for(const route of careers){
  assert(ids.has(route.id));
  for(const id of route.people)assert(cast[id]&&ids.has(id));
}
for(const [i,scene] of chapter.entries()){
  assert(scene.job && scene.intro && scene.question && cast[scene.speaker]);
  assert.equal(scene.options.length,[5,6].includes(i)?4:3);
  for(const choice of scene.options)assert(ids.has(choice[3]));
}
assert.equal(Service.elapsed(8),60);
assert.equal(Service.elapsed(4),24);
assert.equal(Service.pay.at(-1)/Service.pay[0],11);
const ratios=Service.pay.slice(1).map((n,i)=>n/Service.pay[i]);
assert(ratios.every((x,i)=>i===0||x>ratios[i-1]));
assert.deepEqual([0,1,2,3].map(i=>Service.promotion(i).save),[3,2.5,2,1]);
for(let n=0;n<=100;n++){
  let previous=Infinity;
  for(let i=0;i<4;i++){
    const p=Service.promotion(i,n/100);
    assert(p.recover<previous);
    previous=p.recover;
    for(const y of [.5,1,2,5])assert(Service.promotion(i,n/100,y).profit>0);
  }
}
for(let i=0;i<3;i++)assert.equal(Service.deadline(i,0),null);
assert.equal(Service.staffing(29).log.length,0);
assert.deepEqual(Service.staffing(30).log[0].chain.map(c=>c.name),['Chị Thu']);
assert.equal(Service.staffing(59).log.length,1);
const succession=Service.staffing(60,{result:'won'});
assert.deepEqual(succession.log[1].chain.map(c=>c.name),['Chị Thu','Anh Lộc','Chị Hạnh','Bạn']);
assert.deepEqual(succession.leaders.map(d=>d.due),[120,120]);
assert.throws(()=>Service.cascade(4,[{name:'A',from:3},{name:'A',from:2}]));
assert.throws(()=>Service.cascade(4,[{name:'B',from:1}]));
assert.equal(Service.budget({t:39,reserve:12},36).fromReserve,9);
assert.equal(Service.budget({t:35,reserve:12},36).short,1);
assert.throws(()=>Service.plan(Service.initial(),1,['L','M']));
assert.throws(()=>Service.plan(Service.initial(),8,['M','X']));
assert.throws(()=>Service.plan({...Service.initial(),s:29},1,['H','X']));
assert.equal(Service.plan({...Service.initial(),n:52},1,['H','X']).g,15);
assert.equal(Service.plan({...Service.initial(),n:52},1,['X','H']).g,14);
const samples=[
  ['HX HX HX RX HX HX RX RX','AAACCBDA','tie', [75,33,69,51]],
  ['LX HX MX LR MX RM MX RX','AABABBAA','won', [87,32,51,41]],
  ['HX XR HR XR HX XR MX XR','BABABDCA','won', [45,57,55,50]],
  ['DR DR HR DX DX DX DH DR','CCACCBDC','withdraw',[70,100,52,27]],
  ['HX XR HX HR XR XR HX XR','ABCCABDB','won',[78,52,64,55]]
];
const tableFile='../docs/government/kiem-thu.md';
const rows=fs.existsSync(path.join(__dirname,tableFile))?read(tableFile).split('\n').filter(s=>/^\| [1-8] \| [HXMLDR]{2} /.test(s)):null;
for(const [j,[keys,choices,result,after]] of samples.entries()){
  const history=[];
  for(const [i,k] of keys.split(' ').entries()){
    const r=Service.settle(history,[...k],'ABCD'.indexOf(choices[i]));
    if(rows)assert.equal(rows[i].split('|')[j+2].trim(),k+' '+(i+1)+choices[i]+' · '+Service.publicStats(r.after).join('/'));
    history.push(r);
  }
  const final=history.at(-1);
  assert.deepEqual(Service.publicStats(final.after),after);
  assert.equal(final.verdict.result,result);
}
// Six half-year periods with both costly activities leave exactly 36.
const reserve=[];
for(let i=0;i<6;i++)reserve.push(Service.settle(reserve,['D','H'],i===5?1:0));
assert.equal(reserve.at(-1).after.t,36);
assert.throws(()=>Service.settle(reserve,['H','X'],2));
const spending=Service.settle(reserve,['R','X'],2);
assert.equal(spending.draw,12);
assert.equal(spending.after.reserve,0);
assert.equal(spending.after.t,12);
for(const [count,expected] of [[1,[1002,2814,552,2760,648,3888]],[2,[1598,4661,869,0,648,3888]]]){
  const totals={won:0,lost:0,tie:0,short:0,blocked:0,withdraw:0};
  function walk(log){
    if(log.length===8){totals[log[7].verdict.result]++;return}
    for(let i=0;i<chapter[log.length].options.length;i++){
      const r=Service.settle(log,['R',log.length<count?'H':'X'],i);
      walk([...log,r]);
    }
  }
  walk([]);
  assert.deepEqual(Object.values(totals),expected);
}
console.log('OK · '+ids.size+' assets · 5 careers · 40 checkpoints · 23,328 decision sequences · promotions, reserves and payback');
