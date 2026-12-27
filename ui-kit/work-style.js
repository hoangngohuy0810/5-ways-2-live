'use strict';
// Shared across careers. Each entry represents ONE committed decision, regardless
// of how many prompts it took. A missing signal means no observation on that axis.
const WorkStyle=(()=>{
  const axes=[
    {key:'fair',name:'Công bằng',left:'Ưu tiên riêng',right:'Áp dụng tiêu chí chung',
      low:'Bạn thường dành ưu tiên cho mình hoặc người quen. Người ngoài nhóm dễ mất cơ hội dù đủ điều kiện.',
      high:'Bạn thường đặt tiêu chí chung lên trước. Hãy để ý lúc người từng giúp mình cảm thấy bị gạt ra ngoài.'},
    {key:'check',name:'Cẩn trọng',left:'Quyết nhanh',right:'Kiểm tra kỹ',
      low:'Bạn thường chốt việc sớm. Một lần đối chiếu trước khi ký có thể tránh phải làm lại.',
      high:'Bạn thường tìm căn cứ trước khi quyết định. Hãy hẹn rõ giờ trả lời để người khác biết họ cần đợi bao lâu.'},
    {key:'lead',name:'Chủ động dẫn dắt',left:'Hỗ trợ phía sau',right:'Đứng ra chủ trì',
      low:'Bạn thường nhường phần trình bày cho người khác. Hãy để lại dấu vết về phần việc mình đã làm.',
      high:'Bạn thường đứng ra nhận việc chung. Cần phân quyền để nhóm tự xử lý được khi bạn vắng mặt.'},
    {key:'agree',name:'Dung hòa',left:'Giữ lập trường',right:'Tìm thỏa thuận',
      low:'Bạn thường nói rõ giới hạn của mình. Hỏi thêm điều bên kia đang vướng có thể mở ra cách giải quyết khác.',
      high:'Bạn thường tìm cách để hai bên cùng làm tiếp. Hãy thống nhất trước ai sẽ gánh phần việc phát sinh.'},
    {key:'explore',name:'Khám phá',left:'Dùng cách quen',right:'Thử cách mới',
      low:'Bạn thường chọn cách đã quen tay. Khi hoàn cảnh đổi, thử một phương án nhỏ giúp kiểm tra lại thói quen cũ.',
      high:'Bạn sẵn lòng thử cách làm mới. Nên ghi lại cách nào hiệu quả để đồng nghiệp có thể dùng tiếp.'},
    {key:'stakes',name:'Chấp nhận rủi ro',left:'Chọn an toàn',right:'Chấp nhận mạo hiểm',
      low:'Bạn hay giữ chắc phần đã có. Khi một cơ hội đáng thử xuất hiện, bạn có thể giới hạn trước khoản mình chấp nhận mất.',
      high:'Bạn thường chấp nhận khả năng mất một phần lợi ích để đổi lấy kết quả lớn hơn. Hãy tính cả phần thiệt mà người khác có thể phải gánh.'},
    {key:'drive',name:'Động lực thành tựu',left:'Biết đủ',right:'Đặt đích cao hơn',
      low:'Bạn thường chọn mức việc mình có thể duy trì lâu dài. Nên hẹn một dịp nhìn lại xem mục tiêu hiện tại còn đủ sức hấp dẫn không.',
      high:'Bạn thường tự nâng mục tiêu, qua một kỳ thi, một dự án hoặc một chức vụ. Hãy tính cả những buổi tối phải đánh đổi để theo đến cùng.'},
    {key:'autonomy',name:'Tính tự chủ',left:'Ưa chỉ dẫn',right:'Tự quyết cách làm',
      low:'Bạn hay tìm chỉ dẫn rõ ràng trước khi bắt tay vào việc. Có thể thử tự chốt một phần nhỏ khi người hướng dẫn vắng mặt.',
      high:'Bạn thường tự chọn cách làm ngay cả khi chưa có tiền lệ. Nói rõ ranh giới trách nhiệm từ đầu sẽ giúp người khác phối hợp với bạn.'}
  ];
  const minimum=3;
  function analyse(entries){
    const rows=axes.map(axis=>({...axis,examples:[]}));
    const seen=new Set();
    for(const {id,at,label,signals} of entries){
      if(!id||seen.has(id))throw Error('Mỗi quyết định phải có mã riêng');
      seen.add(id);
      for(const [key,side] of Object.entries(signals)){
        const row=rows.find(r=>r.key===key);
        if(!row||![1,-1].includes(side))throw Error('Tín hiệu không hợp lệ '+key);
        row.examples.push({at,label,side});
      }
    }
    for(const row of rows){
      const n=row.examples.length;
      const right=row.examples.filter(e=>e.side>0).length;
      const score=n<minimum?null:Math.round(100*right/n);
      const direction=score===null?null:score<40?-1:score>60?1:0;
      const result=direction===null?'Chưa đủ dữ liệu':direction<0?row.left:direction>0?row.right:'Linh hoạt hai phía';
      Object.assign(row,{n,rightCount:right,leftCount:n-right,score,direction,result});
    }
    // Prefer the strongest repeated tendency. Use more evidence to break ties.
    const focus=rows.filter(r=>r.direction).sort((a,b)=>Math.abs(b.score-50)-Math.abs(a.score-50)||b.n-a.n)[0];
    const takeaway=focus?(focus.direction>0?focus.high:focus.low):
      rows.some(r=>r.score!==null)?'Bạn đã dùng cả hai cách ở những tình huống khác nhau. Mở từng dòng để xem khi nào bạn đổi cách làm.':
      'Cần ít nhất ba quyết định liên quan trên cùng một trục để nhận xét.';
    return {count:entries.length,rows,takeaway,focus:focus?.key};
  }
  return {axes,minimum,analyse};
})();
if(typeof module!=='undefined')module.exports=WorkStyle;
