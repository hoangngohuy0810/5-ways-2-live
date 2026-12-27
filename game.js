'use strict';
// Timeline, ledger and staffing rules for the first public service chapter.
// Months are elapsed months. The initial post is held until the effective date.
const Service = (() => {
  const office=typeof module==='undefined'?Office:require('./office.js');
  const {snap}=typeof module==='undefined'?Chronicle:require('./chronicle.js');
  const months = [6,6,6,6,6,6,12,12];
  const elapsed = n => months.slice(0,n).reduce((a,b)=>a+b,0);
  const term = 60;
  const initial = (oldHealth=false) => ({net:office.initial(),t:30,reserve:12,s:oldHealth?72:100,n:40,g:10,l:0,m:0,v:0,k:0,d:0});
  function budget(x,cost){
    const cash=x.t-x.reserve, remaining=x.t-cost;
    return {cash,fromReserve:Math.min(x.reserve,Math.max(0,cost-cash)),
      short:Math.max(0,-remaining),remaining,runway:Math.max(0,Math.floor(remaining/8))};
  }
  const publicStats = x => [x.t,x.s,x.n,x.g];
  const ranks=['Chuyên viên','Tổ trưởng','Trưởng phòng','Phó giám đốc','Giám đốc'];
  // All amounts here are millions of VND per year. Only the story clock uses months.
  const previousPay=[108,132,216,276,360];
  const pay=[132,168,240,336,456];
  const extraJobs=['Nhập liệu ngoài giờ','Hướng dẫn tin học','Dạy lớp nghiệp vụ','Biên soạn giáo trình','Giảng chuyên đề'];
  const extraIncome=(rank,span)=>[1,2,5,9,12][rank]*span;
  const oldInvestment=rank=>[36,100,264,420][rank];
  const offerValue=rank=>[36,100,360,750][rank];
  const needed=[0,4,6,9];
  function network(rank,sheet,ally=0,chair=0){
    const contacts=Object.values(sheet.net.ties).reduce((n,v)=>n+Math.max(0,v-1),0);
    const strength=Math.min(6,contacts)+Math.min(4,Math.max(0,ally))+Math.max(0,chair);
    const need=needed[rank]||0;
    const gap=Math.max(0,need-strength);
    const cost=need?Math.ceil(investment(rank)*gap/need):(investment(rank)||0);
    return {strength,need,gap,cost};
  }
  const living=96;
  const savings=rank=>pay[rank]-living;
  // A one-time request for preferential treatment, never deducted on appointment.
  const investment=rank=>[36,100,1000,3000][rank];
  function promotion(rank){
    if(!Number.isInteger(rank)||rank<0||rank>=ranks.length-1)
      throw new RangeError('Bậc không hợp lệ');
    const increase=pay[rank+1]-pay[rank], cost=investment(rank);
    return {cost,target:cost/savings(rank),save:cost/savings(rank),recover:cost/increase};
  }
  const priority=3;
  function exposure(history){
    return {received:history[2]?.choice===3?priority:0,spent:history[6]?.choice===2?investment(0):0};
  }
  const changes = [
    [{n:2,v:1},{g:3,l:1,k:1},{s:-2,g:1,m:1}],
    [{s:-9,n:3,g:1,k:1},{s:-4,g:3,v:1,k:-1},{s:2,g:-2,l:-1,v:-1}],
    [{g:2,l:-1,m:1},{g:5,l:2,k:1},{s:-7,n:2,g:2,v:1},{t:priority,g:2,l:1,v:-1}],
    [{s:-3,g:5,l:2,m:-1},{s:-4,n:3,m:2,l:-1},{g:2,v:1,k:-1}],
    [{g:4,k:-2,l:-1},{s:-4,k:2,l:1},{g:2,v:1,k:-1}],
    [{g:3,m:1,v:-2},{s:-6,n:2,v:1},{g:3,v:1,k:1},{g:2,m:2,v:-3,k:-1}],
    [{s:-4,g:4,l:1},{s:-4,g:1,m:1,l:-1},{t:-investment(0)},{s:2,n:2,v:1}],
    [{},{s:-5,k:-2,l:-1},{s:4,v:1}]
  ];
  function add(x,delta){
    const y={...x};
    for(const [k,d] of Object.entries(delta)){
      const v=y[k]+d;
      if(k==='t' && v<0)throw new Error('Không đủ tiền');
      if(k==='t')y.reserve=Math.min(y.reserve,v);
      y[k]='sng'.includes(k)?Math.max(0,Math.min(k==='s'?100-(x.net?.wear||0):100,v)):
        'lmvk'.includes(k)?Math.max(-3,Math.min(3,v)):v;
    }
    return y;
  }
  function opening(history,oldHealth=false){
    const turn=history.length+1, prior=i=>history[i-1]?.choice;
    let sheet=history.at(-1)?.after || initial(oldHealth);
    const news=[];
    const event=(delta,line)=>{sheet=add(sheet,delta);news.push(line)};
    const relief=line=>{
      const points=Math.min(2,100-sheet.net.wear-sheet.s);
      event({s:points},line+(points?' Sức khỏe +'+points+'.':' Sức khỏe đã đầy.'));
    };
    if(turn===2 && prior(1)===0)relief('Dấu bút chì của chị Vân giúp bạn phát hiện lỗi sớm.');
    if(turn===5&&history[1].check==='match'&&prior(2)===0){
      event({g:1},'Khang đứng tên nhưng mã đối chiếu 16C còn trong sổ. Chị Vân tìm lại phần việc của bạn.');
    }else if(turn===5){
      const [delta,line]=[
        [{g:-4},'Lô đã cứu ghi tên Khang. Bạn thiếu phiếu xác nhận. Thành tích −4.'],
        [{g:2},'Chị Vân nộp bản phân công. Tên bạn đã có ở phụ lục. Thành tích +2.'],
        [{s:-3},'Bạn mất một buổi tìm lại biên bản hẹn dân. Sức khỏe −3.']
      ][prior(2)];
      event(delta,line);
    }
    if(turn===6 && prior(3)===1)event({g:-4,m:-1},'Ngày hẹn số 41 lệch sổ. Chị Mai yêu cầu giải trình. Thành tích −4.');
    if(turn===6 && prior(3)===3)event({s:-3,g:-6,m:-2},'Người số 41 nộp đơn. Chị Oanh xác nhận đã đưa bạn 3 triệu. Sức khỏe −3, thành tích −6. Chị Mai mất lòng tin.');
    if(turn===7){
      if(prior(6)===2){
        event({s:-4,g:-3},'Hộ bị bỏ sót đã đến quầy. Sức khỏe −4, thành tích −3.');
        if([1,3].includes(prior(3)))news.push('Cả hai vụ đang được xác minh. Hội đồng tạm dừng xét hồ sơ của bạn.');
      }
      if(prior(6)===3)event({l:-1},'Anh Lộc trả lại bản nháp, bút phê “không thống nhất”.');
      if(prior(5)===1 && sheet.k>=2)relief('Khang báo vị trí mới của kho. Bạn khỏi chuyển hồ sơ hai lần.');
    }
    return {sheet,news};
  }
  const activities = x=>({
    E:{s:-6},H:{t:-3,s:-3,n:4},X:{s:-5,g:x.n>=55?5:4},L:{s:-2,l:1},
    M:{s:-2,m:1},D:{t:-2,s:4,d:1},R:{s:9}
  });
  function canPick(sheet,turn,chosen,key){
    if(chosen.length>=2 || chosen.includes(key) || !Object.hasOwn(activities(sheet),key))return false;
    if(!chosen.length && sheet.s<30 && key!=='R')return false;
    if('LM'.includes(key) && (turn===8 || chosen.some(k=>'LM'.includes(k))))return false;
    const cost=k=>-(activities(sheet)[k].t || 0);
    return sheet.t>=chosen.reduce((sum,k)=>sum+cost(k),cost(key));
  }
  function plan(sheet,turn,keys){
    if(keys.length!==2)throw new Error('Cần hai hoạt động');
    return keys.reduce((x,k,i)=>{
      if(!canPick(sheet,turn,keys.slice(0,i),k))throw new Error('Lịch không hợp lệ');
      return add(x,activities(x)[k]);
    },sheet);
  }
  function evening(history,keys,night,legacy=false,classic=false,start=opening(history).sheet){
    const turn=history.length+1;
    const base=office.open(plan(start,turn,keys),turn,keys);
    const invite=legacy?null:office.event(turn,0,base.net,null,classic);
    if(invite?.drinks)return {sheet:base,receipt:null,invite,base};
    return {...office.attend(base,invite,night,add),invite,base};
  }
  const standards=[[45,25],[55,40],[65,50],[70,60]];
  function missing(sheet,rank){
    const [n,g]=standards[rank]||[0,0];
    return [[n,'n','nghiệp vụ'],[g,'g','thành tích'],[20,'s','sức khỏe']]
      .filter(([v,k])=>sheet[k]<v).map(([v,k,label])=>'Thiếu '+(v-sheet[k])+' '+label);
  }
  function review(pre,history,choice,legacy,oldRules){
    const proof=Number(history[1].choice===1||history[1].check==='match'&&history[1].choice===0)+Number(history[4].choice===0);
    const blocked=[1,3].includes(history[2].choice) && history[5].choice===2;
    const paid=history[6].choice===2;
    const backing=2+2*pre.m+Number(pre.l>=2)+Number(pre.v>=2)-Number(pre.k<=-2);
    const ballot=office.score(pre,{backing,proof,paid,penalty:history[2].choice===3?8:0});
    const score=legacy?office.legacyScore(pre,proof,paid):ballot.score;
    const rival=legacy?(choice===1?[10,9,6][proof]:10):(choice===1?[49,45,35][proof]:49);
    const reasons=missing(pre,0);
    const result=choice===2?'withdraw':blocked?'blocked':(legacy?pre.n<48||pre.g<25:oldRules?pre.s<20:reasons.length)?'short':
      score>rival?'won':score===rival?'tie':'lost';
    return {result,score,rival,proof,blocked,reasons,ballot:legacy?null:ballot};
  }
  const practiceTurns=[1,3,5,7];
  function practiceReward(t,result){
    if(result==null)return {};
    if(!practiceTurns.includes(t)||![0,1,2].includes(result))throw Error('Sai bài tập');
    return result?{[t===1||t===5?'n':'g']:result}:{};
  }
  function settle(history,keys,choice,night,legacy=false,classic=false,oldHealth=classic||legacy,check=null,oldRules=oldHealth,practice=null,oldEconomy=oldRules){
    const turn=history.length+1;
    if(!changes[turn-1]?.[choice])throw new Error('Lựa chọn không hợp lệ');
    const {sheet}=opening(history,oldHealth);
    const {sheet:before,receipt:early,base,invite}=evening(history,keys,night,legacy,classic,sheet);
    const delta={...changes[turn-1][choice]};
    const bonus=practiceReward(turn,practice);
    for(const [k,v] of Object.entries(bonus))delta[k]=(delta[k]||0)+v;
    if(check!=null){
      if(turn!==2||!['match','wrong'].includes(check))throw Error('Sai hồ sơ');
      if(check==='match')delta.n=(delta.n||0)+2;
      else delta.s=(delta.s||0)-4;
    }
    if(turn===7 && choice===1 && history[3].choice===0)delta.l=-2;
    const verdict=turn===8?review(before,history,choice,legacy,oldRules):null;
    // Pay only after checking that the expense can be paid immediately.
    const action=office.first(add(before,delta),turn,choice);
    if(!legacy&&!oldRules&&turn>=4&&turn<8&&keys.includes('X')&&delta.g>=4)
      action.net=office.contact(action.net,'loc',1);
    const end=office.finish(action,invite,night,turn,0,months[turn-1],add,classic||legacy,oldHealth);
    const receipt=end.receipt||early;
    const wage=(oldEconomy?previousPay:pay)[0],extra=keys.includes('E')?extraIncome(0,months[turn-1]):0;
    const after=add(end.sheet,{t:months[turn-1]*(wage-living)/12+extra});
    const report={t:turn,at:elapsed(turn-1),span:months[turn-1],rank:0,wage,living,extra,bonus,
      choice,keys:[...keys],meal:receipt,start:snap(history.at(-1)?.after||sheet),open:snap(sheet),
      plan:snap(base),before:snap(before),action:snap(action),settled:snap(action),served:snap(end.served),monthly:snap(end.sheet),cycle:end.cycle,end:snap(after),
      outcome:turn===4?'Khang được giao Tổ Nhập liệu. Từ kỳ tới, mỗi tháng cậu nhận hơn bạn '+(oldEconomy?2:3)+' triệu.':
        turn===5?'Anh Tâm rời Sở. Chị Thu từ đơn vị khác về nhận ghế phó, nên không có ghế trống bên dưới.':
        turn===7?'Thông báo treo ở phòng họp. Đầu năm tới chị Mai nhận ban, anh Lộc vẫn giữ Phòng Xác minh.':
        turn===8?'Anh Lộc lên phó giám đốc, chị Hạnh nhận phòng. '+(verdict.result==='won'?'Bạn nhận chìa khóa tổ.':'Khang nhận chìa khóa tổ.') :''};
    return {turn,check,practice,keys:[...keys],choice,before,after,verdict,receipt,report,legacy,draw:sheet.reserve-after.reserve};
  }

  // An internal promotion opens up the former position. Outside hires end the chain.
  const executives=[{rank:3,name:'Anh Tâm',start:-30},{rank:4,name:'Anh Hải',start:0}];
  function deadline(rank,start){
    return rank===3 || rank===4 ? start+term : null;
  }
  function cascade(vacancy,candidates){
    const chain=[],used=new Set();
    for(const {name,from} of candidates){
      if(used.has(name) || (from!==null && from!==vacancy-1))throw new Error('Sai bậc hoặc trùng người');
      chain.push({name,from,to:vacancy});used.add(name);
      if(from===null || from===0)break;
      vacancy=from;
    }
    return chain;
  }
  function staffing(month,verdict){
    let leaders=executives.map(x=>({...x})), log=[];
    function vacancy(rank,candidates){
      const pos=leaders.find(d=>d.rank===rank), at=deadline(rank,pos.start);
      if(at>month)return;
      const chain=cascade(rank,candidates);
      log.push({at,rank,leaving:pos.name,chain});
      for(const {name,to} of chain){
        if(to>=3)leaders=leaders.map(d=>d.rank===to?{rank:to,name,start:at}:d);
      }
    }
    vacancy(3,[{name:'Chị Thu',from:null}]);
    vacancy(4,[{name:'Chị Thu',from:3},{name:'Anh Lộc',from:2},{name:'Chị Hạnh',from:1},
      // The two temporary teams disband. Both finalists have a base specialist post.
      {name:verdict?.result==='won'?'Bạn':'Minh Khang',from:0}]);
    return {log,leaders:leaders.map(d=>({...d,due:deadline(d.rank,d.start)}))};
  }
  return {network,needed,extraIncome,extraJobs,oldInvestment,previousPay,offerValue,practiceReward,practiceTurns,standards,missing,office,activities,evening,months,elapsed,initial,publicStats,opening,canPick,plan,settle,ranks,staffing,deadline,cascade,budget,pay,add,living,exposure,priority,promotion,savings,investment};
})();
if(typeof module!=='undefined')module.exports=Service;
