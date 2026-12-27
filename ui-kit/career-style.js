'use strict';
// Explicit scene annotations. A minus sign points left, never "bad".
// Neutral choices (e.g. using earned leave) can have an empty annotation.
const CareerStyle=(()=>{
  const model=typeof module==='undefined'?WorkStyle:require('./work-style.js');
  const early=[
    ['check -explore','-lead','check explore'],
    ['-check agree','fair check','-agree'],
    ['fair -agree','-fair','fair explore','-fair'],
    ['lead -explore','check explore','-lead -explore'],
    ['fair lead','-lead','agree'],
    ['check -agree','check agree','-check','lead -agree'],
    ['','','-fair','check'],
    ['','check lead','-lead']
  ];
  // Applying is a stretch goal whether or not the player gets the seat.
  // 'stakes' measures a voluntary trade-off, independent of the audit risk meter.
  const vacancy={run:'lead fair drive',pay:'lead -fair drive'};
  const paths={craft:'',lead:'lead',bloc:'',local:'',home:'agree',work:'-agree'};
  const late={
    9:{record:'check -agree',owe:'-check agree'},
    10:{share:'fair agree',alone:'-fair',witness:'check lead'},
    11:{post:'fair -agree -autonomy',cover:'-lead autonomy',swap:'agree autonomy'},
    12:{learn:'',care:'',split:'agree'},
    13:paths,
    14:{copy:'check',protect:'-check'},
    15:{real:'-agree -explore -stakes',rush:'-check stakes',boat:'explore lead stakes'},
    16:{...vacancy,mentor:'-lead',field:'explore'},
    17:{her:'fair -lead',me:'-fair lead',joint:'agree lead'},
    18:{reserve:'check -agree -autonomy -stakes',pass:'-check stakes',find:'check explore autonomy -stakes',separate:'autonomy -stakes'},
    19:{test:'fair -agree',favor:'-fair'},
    20:paths,
    21:{teach:'-lead',keep:'-explore',sign:'lead'},
    22:{check:'check',accuse:'-check lead'},
    23:{open:'check explore',brief:'-check -explore'},
    24:{...vacancy,train:'-lead -drive',bridge:'lead drive'},
    25:{coach:'check autonomy',name:'-fair',refuse:'-agree -autonomy'},
    26:{trace:'fair check',seal:'-lead',rule:'fair lead',fund:'-fair agree',edit:'fair -agree',letter:'fair explore',tea:'agree'},
    27:{own:'lead explore autonomy',minutes:'-lead -explore -autonomy',force:'lead -explore autonomy'},
    28:paths,
    29:{fix:'agree',blame:'-agree',rebuild:'check'},
    30:{count:'fair check',defer:'-check -fair',pledge:'lead stakes'},
    31:{meet:'check agree',limit:'-check'},
    32:{...vacancy,joint:'lead drive',desk:'-lead -drive',contest:'drive'},
    33:{truth:'fair -agree',friend:'-fair',silent:'-lead'},
    34:{people:'-stakes',office:'-stakes',boats:'explore agree stakes',truck:'stakes'},
    35:{keep:'-agree check',withdraw:'agree'},
    36:paths,
    37:{restore:'check explore',reject:'-explore',recuse:'fair -lead',compete:'lead',invite:'agree',break:'-agree',map:'check explore',wait:'-explore'},
    38:{inside:'',outside:'lead',apart:'-lead'},
    39:{send:'',delay:'',paired:'check'},
    40:{...vacancy,teach:'-lead -drive',link:'lead drive',finals:'drive'},
    41:{book:'explore',phone:'-explore',drawer:'-explore',contract:'-fair -check'},
    42:{list:'fair',favor:'-fair'},
    43:{listen:'agree check',desk:'-lead',petition:'lead -agree'},
    44:{trip:'',pitch:'lead',share:'-lead agree'},
    45:{admit:'check',gloss:'-check'},
    46:{student:'fair',client:'-fair',public:'explore agree'},
    47:{error:'lead',glory:'',quiet:'-lead'},
    48:{...vacancy,near:'-explore',front:'explore'},
    49:{evening:'check autonomy'},
    50:{search:'check',close:'-check'},
    51:{guide:'explore',senior:'-explore',safe:'check',speed:'-check',cut:'fair -agree',late:'fair agree',quick:'-check'},
    52:{...vacancy,end:'-lead -drive',cross:'lead drive'},
    53:{both:'agree check',shield:'-check -lead',file:'check -agree'},
    54:{open:'fair lead',sealed:'-lead'},
    55:{case:'',self:'',pair:'agree check'},
    56:{...vacancy,joint:'agree',solo:'lead'},
    57:{alone:'-lead stakes',do:'-stakes',rest:''},
    58:{ledger:'-lead',home:'',name:'check lead'}
  };
  const projects={
    craft:['explore','check','check explore','-lead'],
    lead:['lead explore','lead explore','lead','-lead'],
    bloc:['-explore','agree','check','lead'],
    local:['lead explore','agree','check agree','-lead']
  };
  function signals(code){
    if(typeof code!=='string')throw Error('Thiếu mô tả hành vi');
    const entry={};
    for(const marker of code.split(' ').filter(Boolean)){
      const left=marker.startsWith('-'),key=left?marker.slice(1):marker;
      if(Object.hasOwn(entry,key))throw Error('Trùng chỉ số trong một quyết định');
      entry[key]=left?-1:1;
    }
    return entry;
  }
  function annotate(row,answers){
    const {t,id,path}=row;
    if(id==='take')return '-fair';
    if(id==='declare')return '';
    if(id==='project')return projects[path][[41,44,50,55].indexOf(t)];
    if(t===49&&id==='follow')return {student:'-lead -autonomy',client:'-autonomy',public:'explore -autonomy'}[answers[46]];
    if(t===50&&id==='role')return {inside:'check',outside:'lead',apart:'-lead'}[answers[38]];
    return late[t]?.[id];
  }
  function atRetirement(first,game,scenes){
    const {turn,time,log}=game;
    if(turn!==59||time!==432||first.length!==8||log.length!==50||
      first.some((r,i)=>r.turn!==i+1)||log.some((r,i)=>r.t!==i+9))return null;
    const entries=[],answers={};
    const add=(id,at,label,code)=>entries.push({id,at,label,signals:signals(code)});
    for(const row of first){
      const {turn,choice}=row;
      const [label,hint]=scenes[turn-1].options[choice];
      add(turn,'Lượt '+turn,label+' · '+hint,early[turn-1][choice]);
    }
    for(const row of log){
      answers[row.t]=row.id;
      if(!row.forced)add(row.t,'Lượt '+row.t,row.label,annotate(row,answers));
    }
    return model.analyse(entries);
  }
  return {atRetirement,signals,annotate};
})();
if(typeof module!=='undefined')module.exports=CareerStyle;
