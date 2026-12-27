'use strict';
const StyleView=(()=>{
  function axis(r){
    const value=r.score===null?'—':r.score+'%';
    const explain=r.direction===null?'Cần thêm '+(WorkStyle.minimum-r.n)+' tình huống liên quan.':
      r.direction===0?'Tùy tình huống, bạn đã dùng cả hai cách.':r.direction>0?r.high:r.low;
    return `<details class="work-axis" data-axis="${r.key}">
      <summary><span class="axis-title"><b>${r.name}</b><strong>${value}</strong></span>
        <span class="axis-track" aria-hidden="true">${r.score===null?'':`<i style="left:${r.score}%"></i>`}</span>
        <span class="axis-endpoints"><span>${r.left}</span><span>${r.right}</span></span>
        <span class="axis-trace">${r.result} · ${r.n} lượt</span>
      </summary>
      <div class="axis-story"><p>${explain}</p>
      ${r.n?`<p><b>${r.left}</b> · ${r.leftCount} lần<br><b>${r.right}</b> · ${r.rightCount} lần</p>
      <ol>${r.examples.map(e=>`<li><b>${e.at} · ${e.side>0?r.right:r.left}</b><br>${e.label}</li>`).join('')}</ol>`:''}</div>
    </details>`;
  }
  function matchCard(role){
    const labels={'1':'Hợp','0':'Linh hoạt','-1':'Khác','null':'Chưa rõ'};
    return `<details class="fit-role">
      <summary>
        <span class="fit-name"><b>${role.name}</b><small>${role.role}</small></span>
        <span class="fit-result">${role.verdict}</span>
      </summary>
      <ul>${role.points.map(p=>`<li><b class="fit-${p.match}">${labels[p.match]} · ${p.axis}</b><br>${p.task} <small>Trong ván · ${p.result}</small></li>`).join('')}</ul>
      <p class="fit-question">${role.question}</p></details>`;
  }
  function render(report,prefix){
    if(!report.count)return '';
    return `<section class="work-style" aria-label="Phong cách làm việc">
      <div class="work-header">${art('book')}<div><small>${report.count} QUYẾT ĐỊNH</small><h2>Phong cách làm việc</h2></div></div>
      <p class="takeaway">${report.takeaway}</p>
      <div class="work-panes">
        <input type="radio" id="${prefix}-axes" name="${prefix}-pane" class="choose-axes" checked>
        <input type="radio" id="${prefix}-jobs" name="${prefix}-pane" class="choose-jobs">
        <div class="work-tabs"><label for="${prefix}-axes">8 trục hành vi</label><label for="${prefix}-jobs">5 hướng nghề</label></div>
        <div class="axis-panel">
          <p class="axis-help">Điểm là tỷ lệ chọn phía bên phải. Mở từng dòng để xem các quyết định đã tính.</p>
          ${report.rows.map(axis).join('')}
        </div>
        <div class="fit-panel">
          <p class="axis-help">Mỗi nghề lấy một công việc từ cảnh mở đầu. Mở từng nghề để xem bốn yêu cầu và điều bạn có thể cân nhắc.</p>
          ${CareerFit.compare(report.rows).map(matchCard).join('')}
          <details class="work-guide"><summary>Cách đối chiếu nghề</summary>
            <p>Mỗi yêu cầu cùng hướng được tính +1, khác hướng −1, linh hoạt 0. Từ +2 có nhiều điểm hợp, từ −2 trở xuống cần cân nhắc. Ở giữa là có thể thử.</p>
            <p>Công bằng là điều cần suy ngẫm ở cả năm nghề, không dùng để xếp nghề. Thiếu điểm của một trục cần thiết thì chưa đưa ra gợi ý.</p>
          </details>
        </div>
      </div>
      <details class="work-guide"><summary>Cách tính điểm</summary>
        <p>Mỗi quyết định chính tính tối đa một lần trên mỗi trục có liên quan. Chỉ tính hành vi thể hiện rõ một xu hướng. Bỏ qua lịch, bữa gặp, lựa chọn bắt buộc, tiền kiếm được và kết quả xét chức.</p>
        <p>Chọn phía phải 3 trong 5 lần thì được 60%. Từ 40% đến 60% là linh hoạt hai phía. Dưới 3 lần, bảng để trống điểm. Điểm cao hơn chỉ cho biết bạn chọn phía phải thường xuyên hơn.</p>
      </details>
      <small class="work-foot">Năm trục đầu tham khảo HEXACO. Ba trục sau mô tả lựa chọn trong công việc. Kết quả mô tả ván chơi này. Bộ câu hỏi chưa được chuẩn hóa thành trắc nghiệm tâm lý.</small>
    </section>`;
  }
  function retirement(first,game,prefix='retired'){
    const report=CareerStyle.atRetirement(first,game,chapter);
    return report?render(report,prefix):'';
  }
  return {retirement};
})();
