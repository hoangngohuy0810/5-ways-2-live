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
  assert.equal(scene.options.length,[2,5,6].includes(i)?4:3);
  for(const choice of scene.options)assert(ids.has(choice[3]));
}
assert.equal(Service.elapsed(8),60);
assert.equal(Service.elapsed(4),24);
assert.deepEqual(Service.pay,[108,132,216,276,360]);
assert.deepEqual([0,1,2,3].map(i=>Service.promotion(i).target),[3,2.5,2,1]);
for(let rank=0;rank<4;rank++){
  const {cost,save,recover}=Service.promotion(rank);
  assert.equal(save,cost/(Service.pay[rank]-96));
  assert.equal(recover,cost/(Service.pay[rank+1]-Service.pay[rank]));
}
assert.throws(()=>Service.promotion(4));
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
  ['HX HX HX RX HX HX RX RX','AAACCBDA','lost', [75,33,69,51]],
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
for(const [count,expected] of [[1,[2672,6078,322,0,1296,5184]],[2,[2772,5940,360,0,1296,5184]]]){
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
const Power=require('./power.js');
function campaign(choices){
  const log=[];
  for(const [i,keys] of samples[2][0].split(' ').entries())
    log.push(Service.settle(log,[...keys],'ABCD'.indexOf(choices[i])));
  return log;
}
const play=(s,...keys)=>keys.reduce(Power.choose,s);
const sampleC=campaign('BABABDCA');
const team=Power.start(null,sampleC);
assert.equal(team.rank,1);
assert.equal(team.sheet.t,45);
assert.equal(team.spent,36);
assert.match(Power.offer(team).echo,/từng chi/);
assert.equal(Power.offer(team).amount,36);
const paid=play(team,'accept');
assert.equal(paid.sheet.t,45+36+36);
assert.equal(paid.years,1);
assert.equal(paid.risk,3);
assert.equal(play(paid,'contest').stopped,true);
assert.equal(play(paid,'report').sheet.t,45+36*5);
assert.equal(play(paid,'report').risk,0);
assert.equal(play(paid,'call').unsettled,36);
assert.equal(team.sheet.t,45);
const caseD=campaign('BADABDCA');
assert.equal(caseD[2].after.t,caseD[2].before.t+9);
assert.equal(Service.opening(caseD.slice(0,5)).sheet.g,caseD[4].after.g-6);
assert.equal(campaign('BADABCDA').at(-1).verdict.result,'blocked');
const lost=Power.start(null,caseD);
assert.equal(lost.rank,0);
assert.equal(lost.opening,48);
assert.equal(lost.spent,36);
assert.equal(lost.received,3);
assert.equal(play(lost,'fair','report').sheet.t,48+60-3);
assert.throws(()=>Power.start(5));
assert.throws(()=>Power.start(null,caseD.slice(1)));
assert.throws(()=>Power.choose(team,'apply'));
assert.throws(()=>Power.choose(paid,'accept'));

// The same position permits different annual totals and a later clawback.
const director=Power.start(4);
const two=play(director,'accept','accept','fair');
assert.equal(two.annual+Service.pay[4],1230);
assert.equal(play(two,'contest').returned,870);
assert.equal(play(two,'contest').sheet.t,90+5*(360-96));
assert.equal(play(director,'fair','fair','fair').annual,0);
const deputy=play(Power.start(3),'fair','fair','verify','apply','next','fair');
assert.equal(Power.offer(deputy).amount,0);
assert.throws(()=>Power.choose(deputy,'accept'));
const supported=play(Power.start(1),'fair','verify','apply','next');
assert.equal(supported.sheet.s-play(supported,'fair').sheet.s,2);
const political=play(Power.start(1),'favor','contest','pay','next');
assert.equal(Power.offer(political).amount,100);
assert.match(Power.offer(political).echo,/Nam/);
assert.equal(play(political,'accept').risk-political.risk,3);

let endings=0;
function walkTerm(s){
  // Past chapter transactions are included once in the opening balance.
  assert.equal(s.sheet.t,s.opening+s.wages-s.years*Service.living+
    (s.received-s.inherited.received)-(s.spent-s.inherited.spent)-s.returned);
  assert.equal(s.received-s.returned,s.unsettled);
  assert(s.sheet.t>=0 && s.sheet.reserve<=s.sheet.t);
  if(s.phase==='promoted'||s.phase==='end'){
    assert.equal(s.years,5);
    assert.equal(s.wages,5*Service.pay[s.rank]);
    endings++;
    return;
  }
  if(s.phase==='offer'){
    const {who,affected}=Power.offer(s);
    for(const id of [who,affected])assert(Power.contacts(s.rank).includes(id));
  }
  for(const [choice] of Power.choices(s))walkTerm(Power.choose(s,choice));
}
for(let i=0;i<5;i++){
  const contacts=Power.contacts(i);
  if(i)assert(contacts.length>Power.contacts(i-1).length);
  for(const id of contacts)assert(ids.has(id)&&cast[id]);
  walkTerm(Power.start(i));
}
walkTerm(team);walkTerm(lost);
let fairCareer=Power.start(0);
while(fairCareer.phase!=='end')fairCareer=Power.choose(fairCareer,Power.choices(fairCareer)[0][0]);
assert.equal(fairCareer.rank,4);
assert.equal(fairCareer.years,25);
assert.equal(fairCareer.spent+fairCareer.received,0);
console.log('OK · '+ids.size+' assets · 5 careers · 40 checkpoints · 31,104 chapter sequences · '+endings+' term paths · full clean career');

require('./verify-saga.cjs');
require('./verify-office.cjs');
require('./verify-sfx.cjs');
require('./verify-style.cjs');
const script='../docs/government/kich-ban.md';
if(fs.existsSync(path.join(__dirname,script))){
  assert.equal(read(script),require('./script.cjs')(),'Chạy node ui-kit/script.cjs để đồng bộ bản đọc');
}
