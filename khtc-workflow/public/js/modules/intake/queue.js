'use strict';
function pageQueue() {
  const list = DB.documents.filter(docWaiting).sort((a, b) => new Date(a.waitSince) - new Date(b.waitSince));
  view(`<div class="page-h"><h2>Hồ sơ chờ phân công (${list.length})</h2></div><div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Ngày nhận</th><th>Đơn vị gửi</th><th>Nội dung</th><th>Dự án</th><th>Giá trị</th><th>Số hóa</th><th>Bàn giao</th><th>Chờ</th><th>Người tiếp nhận</th><th></th></tr></thead><tbody>
  ${list.map(d => { const w = Date.now() - new Date(d.waitSince); return `<tr><td><a href="#/docs/${d.id}"><b>${esc(d.code)}</b></a></td><td>${fmtD(d.checks[0].receivedAt)}</td><td>${esc(deptName(d.deptId))}</td><td>${esc(d.summary)}</td><td>${esc((DB.projects.find(p => p.id === d.projectId) || {}).code || '—')}</td><td>${fmtMoney(d.amount)}</td><td>${docBadges(d)}</td><td>${esc(HAND_ST[handState(d)])}</td><td>${w > DB.settings.warnWaitAssignDays * 864e5 ? badge(fmtDur(w), 'red') : fmtDur(w)}</td><td>${esc(uShort(d.createdBy))}</td><td data-id="${d.id}"><button class="btn pri sm" data-act="d_assign">Phân công</button></td></tr>`; }).join('') || '<tr><td colspan="11" class="empty">Không có hồ sơ chờ phân công 🎉</td></tr>'}</tbody></table></div></div>
  <p class="muted small">Quản lý xem hồ sơ và bản scan ở chế độ chỉ đọc để phân công; không xác nhận tính hợp lệ đầu vào.</p>`);
}
