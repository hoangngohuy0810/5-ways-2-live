'use strict';
const StyleView=(()=>{
  const shortNames={lead:'Dẫn dắt',stakes:'Mạo hiểm',drive:'Thành tựu',autonomy:'Tự chủ'};
  // Use one set of coordinates for both the polygon and its numerical vertices.
  function radar(rows){
    const point=(i,score)=>[50-Math.sin(i*Math.PI/4)*score/2,50-Math.cos(i*Math.PI/4)*score/2].map(v=>+v.toFixed(3));
    const vertices=rows.map((r,i)=>r.score==null?null:point(i,r.score));
    const ring=n=>rows.map((_,i)=>point(i,n)).join(' ');
    const complete=vertices.every(Boolean);
    const grid=[20,40,60,80,100].map(v=>`<polygon points="${ring(v)}"/>`).join('');
    const spokes=rows.map((_,i)=>{
      const [x,y]=point(i,100);
      return `<line x1="50" y1="50" x2="${x}" y2="${y}"/>`;
    }).join('');
    const labels=rows.map((r,i)=>{
      const [x,y]=point(i,100);
      const label=shortNames[r.key]||r.name;
      const description=r.score===null?'Chưa đủ dữ liệu':r.score+'% · '+r.result;
      return `<span data-axis="${r.key}" class="radar-label" role="img" aria-label="${r.name} · ${description}" style="left:${x}%;top:${y}%;">${label}</span>`;
    }).join('');
    const seen=new Set();
    const badges=vertices.map((p,i)=>{
      // Two zero values occupy exactly the same pixel at the origin.
      if(!p||seen.has(p.join()))return '';
      seen.add(p.join());
      const [x,y]=p;
      const distances=vertices.filter(Boolean).map(([u,v])=>Math.hypot(u-x,v-y)).filter(d=>d>0);
      const gap=Math.min(100,...distances).toFixed(3);
      const score=rows[i].score;
      return `<strong class="radar-node" aria-hidden="true" style="left:${x}%;top:${y}%;--gap:${gap}cqw;--digits:${String(score).length}">${score}</strong>`;
    }).join('');
    return `<div class="style-radar" role="group" aria-label="Tám trục hành vi, đơn vị phần trăm">
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d="M${ring(60)}Z M${ring(40)}Z" fill-rule="evenodd" class="radar-band"/>
        <g class="radar-grid">${grid}${spokes}</g>
        ${complete?`<polygon class="radar-area" points="${vertices.join(' ')}"/>`:''}
      </svg>
      <div class="radar-points">${badges}</div>
      ${labels}
    </div>
    <p class="radar-key">Tỷ lệ (%) <i></i> Linh hoạt 40–60%${complete?'':'<br>Thiếu dữ liệu · '+rows.filter(r=>r.score===null).map(r=>r.name).join(', ')}</p>`;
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
      <div class="work-header">${art('book')}<h2>Phong cách làm việc</h2></div>
      <div class="work-panes">
        <input type="radio" id="${prefix}-axes" name="${prefix}-pane" class="choose-axes" checked>
        <input type="radio" id="${prefix}-jobs" name="${prefix}-pane" class="choose-jobs">
        <div class="work-tabs"><label for="${prefix}-axes">8 trục hành vi</label><label for="${prefix}-jobs">5 hướng nghề</label></div>
        <div class="axis-panel">
          ${radar(report.rows)}
          <p class="takeaway">${report.takeaway}</p>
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
      <small class="work-foot">Kết quả chỉ mô tả phong cách trong ván này.</small>
    </section>`;
  }
  function retirement(first,game,prefix='retired'){
    const report=CareerStyle.atRetirement(first,game);
    return report?render(report,prefix):'';
  }
  return {retirement};
})();
