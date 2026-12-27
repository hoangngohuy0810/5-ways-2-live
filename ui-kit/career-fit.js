'use strict';
// Match the five jobs depicted in the openings, not entire professions.
// Each task describes a demand in this scenario. Fairness is never a hiring criterion.
const CareerFit=(()=>{
  const roles=[
    {id:'office',name:'Làm nhà nước',role:'Chuyên viên xác minh',tasks:[
      ['check',1,'Đối chiếu sổ gốc trước khi chuyển hồ sơ.'],
      ['autonomy',-1,'Chờ ý kiến người có thẩm quyền khi gặp ngoại lệ.'],
      ['stakes',-1,'Theo lịch lương và quy trình xét bậc ổn định.'],
      ['lead',-1,'Chuẩn bị tài liệu để trưởng phòng trình ký.']
    ],question:'Nếu người khác thường xuyên trình bày phần việc bạn làm, điều gì khiến bạn muốn ở lại?'},
    {id:'company',name:'Làm công ty',role:'Kinh doanh phần mềm',tasks:[
      ['drive',1,'Theo chỉ tiêu ba hợp đồng trong kỳ thử việc.'],
      ['agree',1,'Thương lượng lịch hẹn và chia khách với đồng đội.'],
      ['explore',1,'Thử cách liên hệ khác khi khách cũ ngừng trả lời.'],
      ['autonomy',-1,'Làm theo quy trình chăm sóc khách của nhóm.']
    ],question:'Khi chỉ tiêu cá nhân và lịch chung của nhóm trùng nhau, bạn muốn được tự quyết tới đâu?'},
    {id:'business',name:'Làm chủ',role:'Chủ quầy ăn sáng',tasks:[
      ['stakes',1,'Ứng vốn nhập nguyên liệu khi chưa biết sức mua.'],
      ['autonomy',1,'Tự chốt giá bán và lượng hàng mỗi sáng.'],
      ['lead',1,'Phân việc cho người phụ quầy vào giờ cao điểm.'],
      ['drive',1,'Tìm cách tăng số suất bán sau khi đã hòa vốn.']
    ],question:'Sau một tuần bán chậm, bạn sẵn lòng bỏ thêm bao nhiêu vốn để giữ quầy?'},
    {id:'trade',name:'Học nghề rồi làm nghề',role:'Thợ học việc sửa xe',tasks:[
      ['check',1,'Tìm nguyên nhân hỏng trước khi thay phụ tùng.'],
      ['explore',1,'Thử cách đo khác khi chưa xác định được lỗi.'],
      ['autonomy',-1,'Để thợ chính duyệt các bước sửa trong thời gian học.'],
      ['lead',-1,'Phụ ca và quan sát trước khi nhận xe riêng.']
    ],question:'Bạn có muốn dành một ca ít tiền công để học cách tìm một lỗi khó?'},
    {id:'freelance',name:'Freelance',role:'Thiết kế bao bì tự do',tasks:[
      ['autonomy',1,'Tự chia thời gian thiết kế, sửa mẫu và giao bản in.'],
      ['agree',-1,'Giữ giới hạn về số lần sửa khi khách đòi làm thêm.'],
      ['explore',1,'Tạo hướng thiết kế riêng cho từng sản phẩm.'],
      ['stakes',1,'Nhận dự án có thu nhập và lịch thanh toán thay đổi.']
    ],question:'Nếu khách trả tiền trễ một tháng, bạn có còn muốn tự chọn dự án không?'}
  ];
  function compare(rows){
    const axes=new Map(rows.map(r=>[r.key,r]));
    return roles.map(({tasks,...role})=>{
      const points=tasks.map(([key,target,task])=>{
        const r=axes.get(key);
        const match=r?.direction==null?null:target*r.direction||0;
        return {key,task,match,axis:r?.name,result:r?.result};
      });
      const aligned=points.filter(p=>p.match===1).length;
      const different=points.filter(p=>p.match===-1).length;
      const net=aligned-different;
      const verdict=points.some(p=>p.match===null)?'Chưa đủ dữ liệu':
        net>=2?'Nhiều điểm hợp':net<=-2?'Cần cân nhắc':'Có thể thử';
      return {...role,points,aligned,different,verdict};
    });
  }
  return {compare};
})();
if(typeof module!=='undefined')module.exports=CareerFit;
