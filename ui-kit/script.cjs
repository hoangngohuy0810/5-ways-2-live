'use strict';
// Build the reading edition directly from legal playthroughs of the game.
const Saga=require('./saga.js');
const Service=require('./game.js');
const fs=require('node:fs');
const path=require('node:path');
const speakers=Object.fromEntries(require('./manifest.json').items.filter(i=>i.group==='portrait').map(i=>[i.id,i.label]));
const opening=choices=>'HX XR HR XR HX XR MX XR'.split(' ').map((pair,i)=>[pair,'ABCD'.indexOf(choices[i]),Service.office.invitations.includes(i+1)?'tea':null]);
function manuscript(){
  const scenes=new Map(),endings=new Map(),dinners=new Map(),paths=Object.keys(Saga.paths);
  let seed=813;
  const random=n=>{seed=seed*16807%2147483647;return seed%n};
  for(let i=0;i<256;i++){
    const route=paths[i%4];
    const first=['BABABDAA','BABABDDA','BADABCDA','BABABDCB'][i<5?0:i%4];
    let s=Saga.replay(opening(first),[0,4],[]).x;
    while(s.turn<=58){
      const t=s.turn;
      const keys=s.sheet.n<94?['R','H']:['R','X'];
      const q=Saga.prepare(s,keys);
      if(q.invite){
        const meal=q.invite;
        const key=meal.image==='flattery'||meal.image==='petition'?meal.title:t;
        if(!dinners.has(key))dinners.set(key,{meal,t,rank:s.rank});
      }
      if(!scenes.has(t))scenes.set(t,new Map());
      const branches=scenes.get(t);
      if(!branches.has(q.title))branches.set(q.title,{s,q,extra:new Map()});
      const branch=branches.get(q.title);
      for(const o of q.options){
        if(!branch.q.options.some(b=>b.id===o.id)&&!branch.extra.has(o.id))branch.extra.set(o.id,{o,s});
      }
      const legal=q.options.filter(o=>!o.disabled);
      const clean=legal.filter(o=>!o.take&&!o.spend);
      const pool=i%3===0&&clean.length?clean:legal;
      const selected=i<5?legal.find(o=>o.path===route||o.id==='project'||(i===4&&t===21&&o.id==='sign'))||legal[0]:pool[random(pool.length)];
      s=Saga.choose(s,selected.id,keys,q.invite?.drinks?'tea':null);
    }
    const e=Saga.retirement(s);
    endings.set(e.key,e);
  }
  const lines=['# Kịch bản đến ngày trả chìa khóa · Lượt 9–58',
    '[Chương 1](chuong-1.md) · [Đường rẽ, phí và điểm khóa](su-nghiep.md#nga-re) · [Xem các kết](#ket-doi)',
    'Bản đọc có tiết lộ nội dung. Cảnh chính đi từ ván C ở chương 1, giữ trà ở các bữa gặp, chọn chuyên môn khi có thể, học đến 94 nghiệp vụ rồi xử lý hồ sơ. Các cảnh riêng của từng hướng, các lần khóa sớm và phương án gặp ở những ván khác được ghi kèm. Lời thoại, mức tiền, khả năng dự xét và phản ứng thay đổi theo ván. Các con số sau lựa chọn chỉ là tác động trực tiếp trong tình huống được trích. Xếp lịch, lương, sinh hoạt, giới hạn chỉ số và kết luận thanh tra tính riêng.',
    'Chuyển nhanh tới '+[9,17,25,33,41,49,57].map(n=>'[lượt '+n+'](#canh-'+n+')').join(' · ')+'.'];
  const variant={
    9:'Nếu 3B hoặc 3D đi cùng 6C, đọc phần giải trình trước. Khi không có 7C, người gọi tùy vào khoản 3D và ai nhận chìa khóa.',
    10:'Chỉ mở lựa chọn đọc cả hai bản khi đã giữ 2B, 5A và dùng 8B.',
    12:'Để chia tuần với chị, cần từng xếp một kỳ lo việc nhà.',
    13:'Nếu đã hứa với anh Lộc ở 4A rồi bỏ họp ở 7B, anh gạch dòng giới thiệu.',
    14:'Người không chi ở 7C được hỏi với tư cách nhân chứng. Người nhận tiền ở 3D phải đối chiếu phiếu hẹn.',
    16:'Chỉ người chưa có tổ mới có thể tranh ghế. Tổ trưởng sẽ được Nam tìm đến.',
    18:'Tự tách hai hồ sơ để chuyển phần còn lại đúng hạn. Phiếu hẹn riêng xuất hiện ở lượt 22 và 23.',
    20:'Điều chuyển nhiệm vụ tự nguyện. Trả ghế và chờ chị An ở lượt 24. Người mất cơ hội sẽ đến gặp bạn ở 21.',
    21:'Tùy hướng, cam kết dài hạn là giữ kho, dẫn hai phòng, bảo lãnh nhóm hoặc trực tại chợ.',
    28:'Đã ký dài hạn sẽ chỉ còn quyết định ai đón mẹ. Nếu chưa chuẩn bị người thay, mất thêm sức.',
    30:'Chỉ người còn quyền đổi hướng mới thấy phương án ký bảo lãnh dài hạn.',
    32:'Thi nghiệp vụ tốn 4 triệu, 6 sức và một điểm gia đình. Lượt 38 có người dùng lại bộ đề. Lượt 40 mở vòng thi toàn ngành.',
    34:'Xe huyện chỉ nhận một phiếu chung. Nếu đã lập sổ chung ở lượt 27, chờ xe cứu được cả hai thùng. Giữ hai sổ riêng rồi chờ xe sẽ mất cả hai. Tình trạng thùng dãy C đi theo bạn đến lượt 43 và 50.',
    36:'Chọn giữ hay đổi đều khóa hướng. Đổi lần thứ ba tốn ít nhất 144 triệu. Phải chờ anh Lâm ở lượt 40.',
    38:'Bên hội đồng, đại diện dân và nhân chứng độc lập có quyền khác nhau ở lượt 50.',
    40:'Muốn dự vòng toàn ngành cần từng thi cấp tỉnh ở lượt 32. Ngày thi trùng lịch ứng cử. Yến dùng lại bài giải ở lượt 49 và 57.',
    41:'Bắt đầu một trong bốn việc dài hạn. Nếu đang từ phó giám đốc trở lên và không ghi đủ đơn ở lượt 30, còn có đề nghị của anh Tuấn.',
    42:'Người nhờ theo cấp bậc lần lượt là chị Oanh, Nam, anh Dũng, anh Đức xin ghế phó và anh Đức xin ghế giám đốc. Mức tiền tương ứng là 3, 36, 100, 360 và 750 triệu.',
    46:'Chọn đầu mối duy nhất đến ngày nghỉ. Ở lượt 49, lịch đầu tiên do đầu mối ấy định.',
    49:'Đầu mối ở lượt 46 quyết định nội dung giáo án. Tự kèm Yến vào buổi tối đánh đổi sức khỏe và thời gian gia đình.',
    50:'Lượt 34 quyết định tình trạng bản gốc. Lượt 38 quyết định quyền truy cập. Nếu dự án còn sống, có thể dùng kết quả ở lượt 41 và 44.',
    54:'Biên bản họp được lưu vĩnh viễn. Đóng phụ lục sẽ mất cách dựa vào bản công khai ở lượt 55.',
    58:'Chốt thêm sáu tháng công tác. Đọc cảnh cuối dưới đây cùng quyết định ở lượt 58, người giữ chìa khóa và hai ưu tiên đầu đời.'
  };
  function describe(o){
    const fx=Object.entries(o.effects).map(([k,v])=>(v>0?'+':'')+v+' '+Saga.labels[k]).join(', ');
    return '**'+o.label+'.** '+o.result+' '+[o.note,fx,o.seal,o.lock?'Khóa hướng đến ngày nghỉ.':'',o.disabled].filter(Boolean).map(v=>'_'+v+'_').join(' ');
  }
  for(const [t,branches] of scenes){
    if(t%8===1)lines.push('## '+Saga.chapters[Saga.chapter(t)-1]);
    const main=[...branches.values()][0];
    lines.push('<a id="canh-'+t+'"></a>\n### Lượt '+t+' · '+main.q.title);
    lines.push('*'+(24+main.s.time/12).toLocaleString('vi-VN')+' tuổi khi mở cảnh · '+Saga.duration(t)+' tháng · '+Saga.chair(t)+' chủ trì ban.*');
    if(variant[t])lines.push('**Theo hồ sơ.** '+variant[t]);
    for(const {s,q,extra} of branches.values()){
      if(branches.size>1)lines.push('#### '+([28,36].includes(t)?s.locked?'Đã khóa từ trước':'Còn quyền đổi':Saga.paths[s.path][0])+' · '+q.title);
      lines.push('> **'+speakers[q.who]+'** — '+q.quote,q.story);
      lines.push(q.options.map(o=>'- '+describe(o).trim()).join('\n'));
      for(const {o,s:other} of extra.values()){
        lines.push('**Một ván khác · '+Service.ranks[other.rank]+'.** '+describe(o).trim());
      }
      if([41,44,50,55].includes(t)){
        const other=paths.slice(1).map(key=>{
          const m=Saga.mission({...s,path:key});
          return '- '+m.title+' · '+describe(m.option).trim();
        });
        lines.push('**Ba việc dài hạn còn lại**\n\n'+other.join('\n'));
      }
    }
    for(const {meal,t:when,rank} of dinners.values()){
      if(when!==t)continue;
      lines.push('**Ngoài giờ · '+meal.title+'** _Một ván ở bậc '+Service.ranks[rank].toLowerCase()+'._ '+meal.text);
      lines.push(meal.options.map(o=>'- **'+o.label+'.** '+o.result+' _'+o.hint+'_').join('\n'));
    }
  }
  lines.push('<a id="ket-doi"></a>\n## Mười hai kết chính',
    'Nếu có dấu vết nhận tiền, xin ưu ái, hứa can thiệp hoặc đã có ít nhất hai kết luận sai phạm, còn nợ thu hồi hoặc thời hạn đình xét chạm lượt 58, đọc kết thứ ba. Nếu không, đọc kết đầu khi đã hoàn thành việc dài hạn hoặc đạt điều kiện riêng của hướng. Các trường hợp còn lại đọc kết thứ hai.');
  for(const key of paths){
    lines.push('### '+Saga.paths[key][0]);
    for(let i=0;i<3;i++){
      const e=endings.get(key+i);
      if(!e)throw new Error('Thiếu kết '+key+i);
      lines.push('**'+e.title+'.** '+e.story);
    }
    const project=Saga.mission({path:key,answers:{41:'project',44:'project',50:'project',55:'project'}});
    lines.push('**Đoạn sau nếu hoàn thành '+project.title+'.** '+project.ending);
  }
  return lines.join('\n\n')+'\n';
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../docs/government/kich-ban.md'),manuscript());
module.exports=manuscript;
