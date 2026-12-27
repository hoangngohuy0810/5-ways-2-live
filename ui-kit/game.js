'use strict';
// Timeline, ledger and staffing rules for the first public service chapter.
// Months are elapsed months. The initial post is held until the effective date.
const Service = (() => {
  const office=typeof module==='undefined'?Office:require('./office.js');
  const {snap}=typeof module==='undefined'?Chronicle:require('./chronicle.js');
  const months = [6,6,6,6,6,6,12,12];
  const elapsed = n => months.slice(0,n).reduce((a,b)=>a+b,0);
  const term = 60;
  const initial = () => ({net:office.initial(),t:30,reserve:12,s:72,n:40,g:10,l:0,m:0,v:0,k:0,d:0});
  function budget(x,cost){
    const cash=x.t-x.reserve, remaining=x.t-cost;
    return {cash,fromReserve:Math.min(x.reserve,Math.max(0,cost-cash)),
      short:Math.max(0,-remaining),remaining,runway:Math.max(0,Math.floor(remaining/8))};
  }
  const publicStats = x => [x.t,x.s,x.n,x.g];
  const ranks=['Chuyên viên','Tổ trưởng','Trưởng phòng','Phó giám đốc','Giám đốc'];
  // All amounts here are millions of VND per year. Only the story clock uses months.
  const pay=[108,132,216,276,360];
  const living=96;
  const savings=rank=>pay[rank]-living;
  // A one-time request for preferential treatment, never deducted on appointment.
  const investment=rank=>[36,100,264,420][rank];
  function promotion(rank){
    if(!Number.isInteger(rank)||rank<0||rank>=ranks.length-1)
      throw new RangeError('Bậc không hợp lệ');
    const increase=pay[rank+1]-pay[rank], cost=investment(rank);
    return {cost,target:[3,2.5,2,1][rank],save:cost/savings(rank),recover:cost/increase};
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
  function opening(history){
    const turn=history.length+1, prior=i=>history[i-1]?.choice;
    let sheet=history.at(-1)?.after || initial();
    const news=[];
    const event=(delta,line)=>{sheet=add(sheet,delta);news.push(line)};
    if(turn===2 && prior(1)===0)event({s:2},'Dấu bút chì của chị Vân giúp bạn phát hiện lỗi sớm. Sức khỏe +2.');
    if(turn===5){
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
      if(prior(5)===1 && sheet.k>=2)event({s:2},'Khang báo vị trí mới của kho. Bạn khỏi chuyển hồ sơ hai lần. Sức khỏe +2.');
    }
    return {sheet,news};
  }
  const activities = x=>({
    H:{t:-3,s:-3,n:4},X:{s:-5,g:x.n>=55?5:4},L:{s:-2,l:1},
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
  function evening(history,keys,night,legacy=false){
    const turn=history.length+1;
    const base=office.open(plan(opening(history).sheet,turn,keys),turn,keys);
    const invite=legacy?null:office.event(turn,0,base.net);
    return {...office.attend(base,invite,night,add),invite,base};
  }
  function review(pre,history,choice,legacy){
    const proof=Number(history[1].choice===1)+Number(history[4].choice===0);
    const blocked=[1,3].includes(history[2].choice) && history[5].choice===2;
    const paid=history[6].choice===2;
    const backing=2+2*pre.m+Number(pre.l>=2)+Number(pre.v>=2)-Number(pre.k<=-2);
    const ballot=office.score(pre,{backing,proof,paid,penalty:history[2].choice===3?8:0});
    const score=legacy?office.legacyScore(pre,proof,paid):ballot.score;
    const rival=legacy?(choice===1?[10,9,6][proof]:10):(choice===1?[49,45,35][proof]:49);
    const result=choice===2?'withdraw':blocked?'blocked':(legacy?pre.n<48||pre.g<25:pre.s<20)?'short':
      score>rival?'won':score===rival?'tie':'lost';
    return {result,score,rival,proof,blocked,ballot:legacy?null:ballot};
  }
  function settle(history,keys,choice,night,legacy=false){
    const turn=history.length+1;
    if(!changes[turn-1]?.[choice])throw new Error('Lựa chọn không hợp lệ');
    const {sheet}=opening(history),{sheet:before,receipt,base}=evening(history,keys,night,legacy);
    const delta={...changes[turn-1][choice]};
    if(turn===7 && choice===1 && history[3].choice===0)delta.l=-2;
    const verdict=turn===8?review(before,history,choice,legacy):null;
    // Pay only after checking that the expense can be paid immediately.
    const action=office.first(add(before,delta),turn,choice);
    const after=add(action,{t:months[turn-1]*savings(0)/12});
    const report={t:turn,at:elapsed(turn-1),span:months[turn-1],rank:0,wage:pay[0],living,
      choice,keys:[...keys],meal:receipt,start:snap(history.at(-1)?.after||initial()),open:snap(sheet),
      plan:snap(base),before:snap(before),action:snap(action),settled:snap(action),end:snap(after),
      outcome:turn===4?'Khang được giao Tổ Nhập liệu. Từ kỳ tới, mỗi tháng cậu nhận hơn bạn 2 triệu.':
        turn===5?'Anh Tâm rời Sở. Chị Thu từ đơn vị khác về nhận ghế phó, nên không có ghế trống bên dưới.':
        turn===7?'Thông báo treo ở phòng họp. Đầu năm tới chị Mai nhận ban, anh Lộc vẫn giữ Phòng Xác minh.':
        turn===8?'Anh Lộc lên phó giám đốc, chị Hạnh nhận phòng. '+(verdict.result==='won'?'Bạn nhận chìa khóa tổ.':'Khang nhận chìa khóa tổ.') :''};
    return {turn,keys:[...keys],choice,before,after,verdict,receipt,report,legacy,draw:sheet.reserve-after.reserve};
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
  return {office,evening,months,elapsed,initial,publicStats,opening,canPick,plan,settle,ranks,staffing,deadline,cascade,budget,pay,add,living,exposure,priority,promotion,savings,investment};
})();
if(typeof module!=='undefined')module.exports=Service;
