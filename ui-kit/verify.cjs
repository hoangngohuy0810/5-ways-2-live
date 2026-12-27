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
// Rendering the graph must not request profiles or introduce customers early.
{
  let html;
  const ui=vm.runInNewContext(read('insights.js')+'\nInsights',{
    Chronicle:require('./chronicle.js'),Office:Service.office,careers,cast,
    art:id=>{assert(ids.has(id));return ''},
    showDialog:(_,markup)=>{html=markup}
  });
  for(const t of [1,2,3,8]){
    ui.people({t,sheet:Service.initial(),profile:()=>assert.fail('Profile opened before selection')});
    assert.equal(html.includes('map-sau'),t>=2);
    assert.equal(html.includes('map-oanh'),t>=3);
    assert.equal(ui.staff(t).includes('hanh'),t>=4);
    assert.equal(html.includes('map-tab-1'),t>=4);
    assert.equal(html.includes('map-khang'),true);
    assert(!html.includes('Tín nhiệm'));
    ui.people({t,seen:t-1,sheet:Service.initial()});
    assert.equal(html.includes('map-sau'),t>2);
    assert.equal(html.includes('map-oanh'),t>3);
  }
}

// Each badge reads as one signed amount followed by its own symbol.
{
  const Chronicle=require('./chronicle.js');
  const effects=vm.runInNewContext(read('insights.js')+'\n'+read('effects.js')+'\nEffects',{
    Chronicle,Service,Office:Service.office,fmt:String,
    art:id=>{assert(ids.has(id));return '<img src="'+id+'">'}
  });
  const stats=catalog.items.filter(i=>i.group==='stat');
  const keys='t s n g limit reserve due d family talk phone read person chair trust ally risk proof pupil discipline work reach keep cash'.split(' ');
  assert.deepEqual(new Set(keys.map(effects.asset)),new Set(stats.map(i=>i.id)));
  assert.equal(stats.length,24);
  for(const item of stats){
    assert.equal(item.file,'assets/stat/'+item.id.slice(5)+'.svg');
    assert.equal(item.width,64);
    assert.equal(item.height,64);
    assert.match(read(item.file),/viewBox="0 0 64 64"/);
  }
  for(const [slot,person,key] of [['L','loc','l'],['M','mai','m']]){
    const values=effects.activity(slot,1,40);
    const markup=effects.row(values,true);
    assert(markup.includes('<span>−2</span><img src="stat-health">'));
    assert(markup.includes('<span>+1</span><img src="'+person+'">'));
    assert(markup.includes('<span>+2</span><img src="stat-contact">'));
    assert.equal(values[key],1);
    assert.equal(values['@'+person],2);
    assert.equal(values.talk,1);
  }
  assert.equal(effects.social({},true),'');
  assert.match(effects.slot('R',1,Service.initial(),[]),/Đã đầy sức/);
  assert.match(effects.slot('R',1,Service.initial(),['X','R']),/\+5/);
  assert.match(effects.slot('R',9,{...Service.initial(),s:92,net:{wear:5}},['R','X']),/\+3/);
  assert(!effects.slot('D',1,Service.initial(),[]).includes('data-stat="s"'));
  assert.equal(effects.activity('X',1,54).g,4);
  assert.equal(effects.activity('X',1,55).g,5);
  assert.equal(effects.activity('D',1,40).d,1);
  assert.equal(effects.activity('D',9,40).family,1);
  assert.equal(effects.activity('V',49,60)['@yen'],1);
  const later=effects.forecast({d:0,family:2},{d:1,family:3},false);
  assert(later.includes('data-stat="family"')&&!later.includes('data-stat="d"'));
  for(const html of [effects.guide(),effects.guide(true),effects.row(Object.fromEntries(Object.keys(Chronicle.stats).map(k=>[k,1])))])
    assert(!html.includes('undefined'));
}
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
assert.deepEqual(Service.pay,[132,168,240,336,456]);
assert.deepEqual([0,1,2,3].map(i=>Service.promotion(i).cost),[36,100,1000,3000]);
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
    const r=Service.settle(history,[...k],'ABCD'.indexOf(choices[i]),null,false,true);
    if(rows)assert.equal(rows[i].split('|')[j+2].trim(),k+' '+(i+1)+choices[i]+' · '+Service.publicStats(r.after).join('/'));
    history.push(r);
  }
  const final=history.at(-1);
  assert.deepEqual(Service.publicStats(final.after),after);
  assert.equal(final.verdict.result,result);
}
// Under classic rules, six half-year periods with both costly activities leave exactly 36.
const reserve=[];
for(let i=0;i<6;i++)reserve.push(Service.settle(reserve,['D','H'],i===5?1:0,null,false,true));
assert.equal(reserve.at(-1).after.t,36);
assert.throws(()=>Service.settle(reserve,['H','X'],2));
const spending=Service.settle(reserve,['R','X'],2,null,false,true);
assert.equal(spending.draw,12);
assert.equal(spending.after.reserve,0);
assert.equal(spending.after.t,12);
// Keep the old save fixtures, then compare every new branch on the same calendar.
for(const [count,mode,expected] of [
  [1,null,[2672,6078,322,0,1296,5184]],
  [2,null,[2772,5940,360,0,1296,5184]],
  [2,'tea',[5699,2868,505,0,1296,5184]],
  [2,'sip',[6207,2463,402,0,1296,5184]],
  [2,'toast',[7967,970,135,0,1296,5184]]
]){
  const totals={won:0,lost:0,tie:0,short:0,blocked:0,withdraw:0};
  function walk(log){
    if(log.length===8){totals[log[7].verdict.result]++;return}
    const night=Service.office.invitations.includes(log.length+1)?mode:null;
    for(let i=0;i<chapter[log.length].options.length;i++){
      const r=Service.settle(log,['R',log.length<count?'H':'X'],i,night,false,mode===null);
      walk([...log,r]);
    }
  }
  walk([]);
  assert.deepEqual(Object.values(totals),expected,mode||'v5');
}
const Power=require('./power.js');
function campaign(choices){
  const log=[];
  for(const [i,keys] of samples[2][0].split(' ').entries())
    log.push(Service.settle(log,[...keys],'ABCD'.indexOf(choices[i]),null,false,true));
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
assert.equal(paid.sheet.t,45+36+72);
assert.equal(paid.years,1);
assert.equal(paid.risk,3);
assert.equal(play(paid,'contest').stopped,true);
assert.equal(play(paid,'report').sheet.t,45+72*5);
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
assert.equal(play(lost,'fair','report').sheet.t,48+180-3);
assert.throws(()=>Power.start(5));
assert.throws(()=>Power.start(null,caseD.slice(1)));
assert.throws(()=>Power.choose(team,'apply'));
assert.throws(()=>Power.choose(paid,'accept'));

// The same position permits different annual totals and a later clawback.
const director=Power.start(4);
const two=play(director,'accept','accept','fair');
assert.equal(two.annual+Service.pay[4],2106);
assert.equal(play(two,'contest').returned,1650);
assert.equal(play(two,'contest').sheet.t,90+5*(456-96));
assert.equal(play(director,'fair','fair','fair').annual,0);
const deputy=play(Power.start(3),'fair','fair','verify','apply','next','fair');
assert.equal(Power.offer(deputy).amount,0);
assert.throws(()=>Power.choose(deputy,'accept'));
const supported=play(Power.start(1),'fair','verify','apply','next');
assert.equal(supported.sheet.s-play(supported,'fair').sheet.s,2);
const unconnected=Power.start(1);
unconnected.sheet.net.ties={};
const political=play(unconnected,'favor','contest','pay','next');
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
console.log('OK · '+ids.size+' assets · 5 careers · 40 checkpoints · 31,104 classic + 46,656 dinner sequences · '+endings+' term paths · full clean career');

require('./verify-saga.cjs');
require('./verify-career.cjs');
require('./verify-office.cjs');
require('./verify-sfx.cjs');
require('./verify-style.cjs');
const script='../docs/government/kich-ban.md';
if(fs.existsSync(path.join(__dirname,script))){
  assert.equal(read(script).replace(/\r\n/g,'\n'),require('./script.cjs')(),'Chạy node ui-kit/script.cjs để đồng bộ bản đọc');
}
