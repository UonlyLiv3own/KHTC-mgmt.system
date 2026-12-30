'use strict';
/* ---- nhật ký ---- */
function pageAudit(q) {
  let l = DB.audit.slice().reverse(); if (q.q) { const k = q.q.toLowerCase(); l = l.filter(a => [a.action, a.detail, uname(a.by), a.objType].join(' ').toLowerCase().includes(k)); }
  view(`<div class="page-h"><h2>Nhật ký hoạt động</h2></div><div class="filters" id="af"><input name="q" value="${esc(q.q || '')}" placeholder="Lọc theo hành động, người dùng, nội dung…"><button class="btn" data-act="afilter">Lọc</button></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th><th>Tài khoản</th><th>Hành động</th><th>Đối tượng</th><th>Nội dung</th></tr></thead><tbody>${l.slice(0, 400).map(a => `<tr><td>${fmtDT(a.at)}</td><td>${esc(uShort(a.by))}</td><td>${esc(a.action)}</td><td>${esc(a.objType)}</td><td>${esc(a.detail)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Chưa có nhật ký</td></tr>'}</tbody></table></div></div>
  <p class="muted small">Nhật ký chỉ ghi, không sửa/xóa. Công việc/hồ sơ không bị xóa vật lý — chỉ hủy hoặc ẩn để còn đối chiếu. Lượt mở file trực tiếp từ kho lưu trữ có thể không ghi được ở nhật ký ứng dụng.</p>`);
}
ACT.afilter = () => { const v = $('#af [name=q]').value; location.hash = '#/audit' + (v ? '?q=' + encodeURIComponent(v) : ''); };

/* ---- quản trị ---- */
