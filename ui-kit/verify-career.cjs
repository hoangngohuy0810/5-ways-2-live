'use strict';
const assert=require('node:assert/strict');
const Saga=require('./saga.js');
const Career=require('./career.js');
const Service=require('./game.js');
const {office}=Service;
const first='HX XR HR XR HX XR MX XR'.split(' ').map((k,i)=>[k,'ABCD'.indexOf('BABABDAA'[i]),office.invitations.includes(i+1)?'tea':null,i===1?'match':null]);
const goals=[4,5];
const {history,x:start}=Saga.replay(first,goals,[]);
const wrong=Service.settle(history.slice(0,1),['X','R'],0,'tea',false,false,false,'wrong');
assert.equal(wrong.after.n+2,history[1].after.n);
assert.equal(wrong.after.s+4,history[1].after.s);
assert.equal(start.case16,'match');
for(const [rank,[n,g]] of Service.standards.entries()){
  const sheet={...start.sheet,n,g,s:20};
  assert.deepEqual(Service.missing(sheet,rank),[]);
  for(const key of ['n','g','s'])assert(Service.missing({...sheet,[key]:sheet[key]-1},rank).length);
  const blocked=Saga.assessment({...start,turn:40,rank,sheet:{...sheet,g:0},cross:true,pupil:8},true);
  assert(blocked.reason.some(r=>r.includes('thành tích')));
  for(const job of [1,2]){
    const p=Saga.schedule({...start,rank,plan:{job}},['R','X']);
    assert(p.follow.note&&p.updates.length);
    if(rank===4)assert.equal(p.successor,job);
  }
}
const capped={...start,trust:12,family:12};
const plus=Saga.schedule(capped,['D','V']);
assert.equal(plus.trust,12);assert.equal(plus.family,12);
assert.equal(office.followUp({...capped},{trust:1}).trust,12);
const hurt=h=>({...start,sheet:{...start.sheet,s:h}});
const admitted=Saga.choose(hurt(0),Saga.prepare(hurt(0)).options[0].id);
assert.equal(admitted.leave,1);assert.equal(admitted.medicalUntil,10);
assert.deepEqual(admitted.log.at(-1).report.keys,['R']);
assert.equal(admitted.log.at(-1).report.household.medical,18);
assert(admitted.sheet.s>=30);
const sick={...hurt(45),plan:{clinic:1}};
const treated=Saga.choose(sick,Saga.prepare(sick).options[0].id);
assert.equal(treated.visits,1);assert.equal(treated.log[0].report.household.medical,6);
const drinking={...start.sheet,net:{...start.sheet.net,culture:true,habit:{id:'toast',streak:3,fatigue:0}}};
assert.equal(office.routine(drinking,35,1,6,Service.add).cycle.rate,0);
assert.equal(office.routine(drinking,19,1,6,Service.add).cycle.rate,3);
const t10={...start,turn:10,team:1,teamYears:2};
const joined=Saga.schedule({...t10,plan:{team:2}},['R','X']);
assert.equal(joined.teamYears,1);assert.equal(joined.team,2);
assert(joined.updates.some(n=>n.includes('rút thư')));
assert(Career.backing({...start,rival:{relation:3}})>Career.backing({...start,rival:{rank:3,relation:-3}}));
const moves=[];
let x=start;
while(x.turn<=58){
  const t=x.turn,plan={};
  if(Career.events[t]||Career.opportunity(x)!=null)plan.life=t===12?1:0;
  if(Career.join(t))plan.team=t===10?1:0;
  const keys=['R',[29,30,36,37,38,39].includes(t)?'B':x.sheet.n<94?'H':'X'];
  if(keys[1]==='X'&&!Saga.resting(x))plan.job=x.rank===4?1:2;
  const input={...x,plan};
  const q=Saga.prepare(input,keys);
  const want=({13:'lead',20:'lead',28:'lead',30:'defer',36:'lead',39:'delay',42:'take',45:'declare'})[t];
  const id=want||q.options.find(o=>!o.disabled&&!o.take&&!o.spend).id;
  const night=q.invite?.drinks?'tea':null;
  x=Saga.choose(input,id,keys,night);
  if(t===12)assert.equal(x.bills[0].months,180-Saga.duration(t));
  if(t===50)assert.match(q.story,/0841/);
  assert.equal(x.sheet.t,30+x.wage+x.received-x.returned-x.spent-x.expenses);
  assert(Math.abs(x.trust)<=12&&Math.abs(x.family)<=12);
  moves.push([keys.join(''),id,night,plan]);
}
assert.equal(x.plans.length,12);
assert.equal(x.rank,4);
assert(x.returned>=750);
assert(x.file.some(i=>i.t===42&&i.amount===750));
assert.equal(Saga.retirement(x).goals[0].earned,false);
assert.equal(Saga.retirement(x).key,'lead2');
assert.deepEqual(Saga.replay(first,goals,moves).x,x);
const old=Saga.replay(first.map(r=>r.slice(0,3)),goals,moves.slice(0,6).map(r=>r.slice(0,3)),0,0,0,14);
assert.equal(old.x.turn,15);
assert(!old.x.log.some(m=>m.report.household));
assert.equal(Saga.schedule(old.x,['R','X']).sheet.net.culture,true);
console.log('OK · 16C, 5 roles, minimum standards, contacts, medical leave, 12 personal decisions, integrity and V8 replay');

// The new economy is applied only to unplayed turns. Practice cannot be
// repeated in a replay, and wages and side work post once, after the hearing.
const opening=Service.settle([],['H','X'],0,null,false,false,false,null,false,2);
assert.deepEqual(Service.publicStats(opening.after),[45,92,48,14]);
assert.equal(Service.settle([],['H','X'],0,null,false,false,false,null,false,null,true).after.t,33);
assert.throws(()=>Service.settle([],['H','X'],0,null,false,false,false,null,false,3));
const jobs=first.map((row,i)=>i===0?['RE',0,null,null,2]:row);
const earn=Saga.replay(jobs,goals,[]);
assert.equal(earn.history[0].after.t,54);
assert.equal(earn.x.extra,6);
assert.equal(earn.x.sheet.t,30+earn.x.wage+earn.x.extra+earn.x.received-earn.x.spent-earn.x.expenses);
const oldOpening=first.map(r=>r.slice(0,4));
const v8=Saga.replay(oldOpening,goals,[],0,0,0,0,8);
assert.equal(v8.x.wage,540);
assert.equal(Saga.choose(v8.x,Saga.prepare(v8.x).options[0].id).log[0].report.wage,Service.pay[v8.x.rank]);
for(const [rank,t] of [[1,24],[2,32],[3,40]]){
  const limit=[0,100,1000,3000][rank];
  const prior=Saga.replay(first,goals,moves.slice(0,t-9)).x;
  const post={...prior,rank,chair:0,ally:0,cross:true,pupil:6,risk:0,stopped:0,due:0,breaks:[],nominations:[],
    sheet:{...prior.sheet,n:100,g:100,t:limit,s:100,net:{...prior.sheet.net,ties:{},talk:15,read:10}}};
  const empty={...post,sheet:{...post.sheet,t:0}};
  const request=s=>Saga.prepare(s,['R','D']).options;
  const rich={...post,sheet:{...post.sheet,t:limit+2}};
  assert(!request(rich).some(o=>o.id==='run'));
  assert.equal(request(rich).find(o=>o.id==='pay').spend,limit);
  assert(request(post).find(o=>o.id==='pay').disabled);
  assert.throws(()=>Saga.choose(post,'pay',['R','D']));
  const paid=Saga.choose(rich,'pay',['R','D']);
  assert.equal(paid.spent-post.spent,limit);
  assert.equal(paid.log.at(-1).report.action.t,0);
  const partial=request({...rich,ally:2}).find(o=>o.id==='pay');
  assert(partial.spend>0&&partial.spend<limit);
  const connected={...empty,ally:4,sheet:{...empty.sheet,net:{...empty.sheet.net,ties:{loc:4,mai:4}}}};
  const free=Saga.prepare(connected,['R','X']).options;
  assert(free.some(o=>o.id==='run'&&!o.disabled)&&!free.some(o=>o.id==='pay'));
  const side=Saga.prepare(post,['R','E']).options.find(o=>!o.disabled&&!o.spend);
  const worked=Saga.choose(post,side.id,['R','E']);
  assert.equal(worked.extra-post.extra,Service.extraIncome(rank,Saga.duration(t)));
}
console.log('OK · V9 salary, practice, extra work, network and cash substitution, V8 migration');
