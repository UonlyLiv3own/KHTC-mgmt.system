'use strict';
const canDecide=t=>reviewable(t)&&t.primary!==ME.id&&lastResult(t).by!==ME.id;
function pageReviews(q={}){
 if(!isMgr())return denied();
 const groups=[
  ['ready','Có thể duyệt',canDecide],
  ['scan','Chờ số hóa',QF.cho_scan[1]],
  ['blocked','Chưa thể duyệt',t=>t.status==='cho_duyet'&&!canDecide(t)],
  ['extend','Xin gia hạn',QF.gia_han[1]],
  ['again','Đang làm lại',QF.lam_lai[1]],
  ['done','Đã duyệt',QF.hoan_thanh[1]]
 ];
 const selected=groups.find(g=>g[0]===q.tab)||groups[0];
 const rows=visibleTasks().filter(selected[2]).sort((a,b)=>(a.submittedAt||a.assignedAt).localeCompare(b.submittedAt||b.assignedAt));
 view(`<div class="page-h"><h2>Phê duyệt công việc</h2></div>
 <div class="btns">${groups.map(g=>`<a class="btn ${selected===g?'pri':''}" href="#/reviews?tab=${g[0]}">${g[1]} · ${DB.tasks.filter(g[2]).length}</a>`).join('')}</div>
 <p class="info">Mở từng công việc để xem kết quả, chứng từ và các vòng xử lý. Chỉ người quản lý khác người trình và người chủ trì mới được duyệt.</p>
 <div class="card" style="overflow:auto"><table class="tbl"><thead><tr><th>Mã</th><th>Công việc</th><th>Nguồn</th><th>Chủ trì</th><th>Hạn</th><th>Cảnh báo</th><th>Trạng thái</th></tr></thead><tbody>${taskRows(rows)}</tbody></table></div>`);
}
