'use strict';
// One button per action, with a second question only when the terms differ.
// Positions and stable IDs in the simulation (including old saves) stay untouched.
const Choices=(()=>{
  const queue={
    pair:[1,3],label:'Gọi chị Oanh trước',hint:'Làm theo lời anh Lộc · Số 41 mất lượt',
    title:'Phong bì dưới bìa hồ sơ',question:'Nếu gọi chị Oanh trước, người số 41 phải nghỉ thêm một buổi chợ. Chị Oanh đẩy sang 3 triệu. Bạn xử lý thế nào?',
    labels:['Trả lại phong bì','Nhận 3 triệu'],
    notes:['Anh Lộc ghi nhận. Ngày hẹn của số 41 vẫn lệch sổ.','Chị Vân thấy bạn cất tiền. Người số 41 giữ bản sao giấy hẹn.']
  };
  const bid={
    pair:['run','pay'],label:'Ứng cử vào ghế trống',hint:'Chọn cách trình hồ sơ',
    title:'Trình hồ sơ thế nào?',question:'Cùng một ghế, cùng một lần đề cử. Nếu chi xin ưu ái, bạn mất tiền cả khi trượt và phải chịu rủi ro về sau.'
  };
  const prefer=(label,question)=>({
    pair:['favor','take'],label,hint:'Một người khác sẽ mất cơ hội',
    title:'Lời cảm ơn',question,labels:['Nhận lời, trả lại tiền',null]
  });
  function rule(t){
    if(t===3)return queue;
    if(t===19)return prefer('Giới thiệu người quen của Khang','Bạn sẽ xác nhận kinh nghiệm cho người chưa từng đi cơ sở. Gia đình ứng viên gửi kèm một khoản tiền.');
    if(t===42)return prefer('Đồng ý cho ưu tiên','Người nhờ bạn vừa hứa sẽ giúp lại, vừa đặt tiền lên bàn. Bạn sẽ nhận lời theo cách nào?');
    return bid;
  }
  function compact(s,offer){
    if(s.phase==='vacancy')return {...bid,pair:['apply','pay'],question:bid.question+' Bạn quyết định ngay khi chọn.'};
    if(s.phase==='offer'){
      const data=offer(s);
      return {...prefer(data.prefer,'Người được ưu tiên có thể đáp lại bằng quan hệ hoặc tiền. Bạn quyết định ngay khi chọn.'),pair:['favor','accept']};
    }
  }
  function group(ids,spec){
    const pair=spec?.pair;
    const both=pair?.every(key=>ids.includes(key));
    const rows=[];
    ids.forEach((id,i)=>{
      if(both&&id===pair[1])return;
      const terms=both&&id===pair[0]?spec:null;
      rows.push({i,terms,indices:terms?pair.map(k=>ids.indexOf(k)):[i]});
    });
    return rows;
  }
  function code({turn,choice}){
    const row=group([0,1,2,3],turn===3?queue:null);
    const pos=row.findIndex(r=>r.indices.includes(choice));
    const sub=row[pos].indices;
    return turn+'ABCD'[pos]+(sub.length>1?'.'+(sub.indexOf(choice)+1):'');
  }
  let pending=null;
  function ask(row,items,done,back='close'){
    const spec=row.terms;
    const options=row.indices.map((index,i)=>{
      const o=items[index];
      const text=spec.labels?.[i]||o.label;
      return `<button data-act="terms-${i}" ${o.disabled?'disabled':''}>
        <span class="key ${i?'gold':'jade'}">${i+1}</span><span><b>${text}</b>
        <small>${spec.notes?.[i]||o.note||''}</small>${o.effects||''}
        ${o.disabled?`<small class="danger">${o.disabled}</small>`:''}</span></button>`;
    });
    pending={row,items,done};
    showDialog(spec.title,`<div class="report terms-box"><b>${spec.label}</b>
      <p>${spec.question}</p><div class="life-options">${options.join('')}</div>
      ${btn('Quay lại',back)}</div>`,'wide terms-modal');
  }
  function select(i){
    if(!pending||!cover.open||!cover.querySelector('.terms-box'))return;
    const {row,items,done}=pending,index=row.indices[i];
    if(!items[index]||items[index].disabled)return;
    pending=null;
    closeDialog();
    done(index);
  }
  return {rule,compact,group,code,ask,select};
})();
if(typeof module!=='undefined')module.exports=Choices;
