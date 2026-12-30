'use strict';
/* Hồ sơ chứng từ: ghi sổ nhận giấy, kiểm tra hợp lệ, số hóa, bàn giao bản chính, hàng chờ phân công */

function pageDocs(q) {
  let list = DB.documents.filter(d => canSeeDoc(d));
  if(q.holder)list=list.filter(d=>d.holder===q.holder);
  if(q.inbox)list=list.filter(d=>DB.handovers.some(h=>h.docId===d.id&&h.status==='cho_xn'&&h.to===ME.id));
  if (q.st) list = list.filter(d => d.status === q.st);
  if (q.scan) list = list.filter(d => d.scan === q.scan);
  if (q.hand) list = list.filter(d => handState(d) === q.hand);
  if (q.dept) list = list.filter(d => d.deptId === q.dept);
  if (q.q) { const k = q.q.toLowerCase(); list = list.filter(d => [d.code, d.docNo, d.refNo, d.summary, d.giver, d.amount, deptName(d.deptId), (DB.projects.find(p => p.id === d.projectId) || {}).name, uname(d.holder), ...DB.tasks.filter(t => t.docId === d.id).map(t => t.title)].join(' ').toLowerCase().includes(k)); }
  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  view(`<div class="page-h"><h2>Hồ sơ chứng từ</h2><div class="btns">${isPcvt() ? '<button class="btn pri" data-act="newdoc">＋ Ghi sổ nhận giấy</button>' : ''}</div></div>
  <div class="filters" id="df"><input name="q" placeholder="Tìm mã, số hợp đồng/quyết định, nội dung, người giao, số tiền, tên công việc…" value="${esc(q.q || '')}" style="min-width:280px">
   <select name="st">${opts(Object.entries(DOC_ST), q.st, 'Mọi tình trạng')}</select><select name="scan">${opts(Object.entries(SCAN_ST), q.scan, 'Mọi số hóa')}</select>
   <select name="holder">${userOpts(workers(),q.holder,'Người giữ bản chính')}</select>
   <label><input type="checkbox" name="inbox" value="1" ${q.inbox?'checked':''}>Chờ tôi xác nhận</label>
   <select name="hand">${opts(Object.entries(HAND_ST), q.hand, 'Mọi bàn giao')}</select><select name="dept">${opts(DB.departments.map(d => [d.id, d.name]), q.dept, 'Mọi đơn vị')}</select>
   <button class="btn" data-act="dfilter">Lọc</button><button class="btn" data-act="dreset">Đặt lại</button></div>
  <div class="card"><div class="muted small" style="padding:8px 12px">${list.length} hồ sơ ${isAdmin() ? '· Admin chỉ được xem, không tải lên/tải xuống' : ''}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Nhận lúc</th><th>Đơn vị giao</th><th>Loại</th><th>Nội dung</th><th>Hồ sơ / Số hóa</th><th>Bàn giao</th><th>Người giữ bản chính</th><th>Công việc</th></tr></thead><tbody>
  ${list.map(d => { const ts = DB.tasks.filter(t => t.docId === d.id); return `<tr tabindex="0" class="click" data-go="#/docs/${d.id}"><td><b>${esc(d.code)}</b></td><td>${fmtDT(d.checks[0].receivedAt)}</td><td>${esc(deptName(d.deptId))}</td><td>${esc(docType(d.typeId).name)}</td><td>${esc(d.summary)}</td><td>${docBadges(d)}</td><td>${badge(HAND_ST[handState(d)], 'gray')}</td><td>${esc(uShort(d.holder))}</td><td>${ts.length ? ts.map(t => esc(uShort(t.primary))).join(', ') : (docWaiting(d) ? badge('Chờ phân công', 'orange') : '—')}</td></tr>`; }).join('') || '<tr><td colspan="9" class="empty">Không có hồ sơ</td></tr>'}</tbody></table></div></div>`);
}
ACT.dfilter = () => { const p = new URLSearchParams(); $$('#df [name]').forEach(e => { if (e.value&&(e.type!=="checkbox"||e.checked)) p.set(e.name, e.value); }); location.hash = '#/docs' + (p.toString() ? '?' + p : ''); };
ACT.dreset = () => { location.hash = '#/docs'; };

