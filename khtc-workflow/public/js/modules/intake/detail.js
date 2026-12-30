'use strict';
function pageDoc(id) {
  const d = DB.documents.find(x => x.id === id);
  if (!d || !canSeeDoc(d)) return view('<div class="card pad">Không tìm thấy hồ sơ hoặc bạn không có quyền xem.</div>');
  const tasks = DB.tasks.filter(t => t.docId === d.id), lc = lastCheck(d), hs = DB.handovers.filter(h => h.docId === d.id);
  const pend = hs.find(h => h.status === 'cho_xn');
  const A = [];
  if (isPcvt()) {
    if (lc.result === null) A.push(['d_check', '🔎 Kiểm tra hợp lệ', 'pri']);
    if (d.status === 'cho_bo_sung') A.push(['d_supp', '📥 Nhận bổ sung', 'pri']);
    if (mayScan(d) && d.status === 'hop_le' && d.scan !== 'da_scan') A.push(['d_scan', '🖨 Tải bản scan', 'pri']);
    if (d.status === 'hop_le' && d.scan !== 'da_scan' && !d.internalNoScan && DB.settings.allowUnscannedHandover) A.push(['d_noscan', '➡ Giao nội bộ khi chưa scan']);
    if (mayScan(d) && d.status === 'hop_le' && d.scan === 'da_scan') A.push(['d_rescan', '＋ Thêm/thay bản scan']);
  }
  if(!isPcvt()&&mayScan(d))A.push(['d_scan','Số hóa bản chính','pri']);
  if (!isAdmin() && d.holder === ME.id && !pend && d.status === 'hop_le') A.push(['d_give', '⇄ Giao bản chính']);
  if (pend && pend.to === ME.id) A.push(['d_confirm', '✔ Xác nhận đã nhận bản chính', 'pri']);
  if (isMgr() && docWaiting(d)) A.push(['d_assign', '👤 Phân công', 'pri']);
  else if (isMgr() && d.status === 'hop_le' && d.assigned) A.push(['d_assign', '＋ Giao thêm việc']);
  view(`<div class="page-h"><div><a href="#/docs" class="muted">← Hồ sơ</a><h2>${esc(d.code)}</h2><div>${docBadges(d)} ${badge('Bàn giao: ' + HAND_ST[handState(d)], 'gray')} ${docWaiting(d) ? badge('Chờ phân công', 'orange') : ''}</div></div>
   <div class="btns" data-id="${d.id}">${A.map(a => `<button class="btn ${a[2] || ''}" data-act="${a[0]}">${a[1]}</button>`).join('')}</div></div>
  ${d.status === 'cho_bo_sung' ? `<div class="warn">Hồ sơ còn thiếu: ${(lc.missing || []).map(esc).join('; ') || '(xem ghi chú)'}. Văn thư trả giấy cho phòng gửi ngoài hệ thống; không có thao tác chuyển trả điện tử.</div>` : ''}
  ${d.internalNoScan && d.scan !== 'da_scan' ? '<div class="info">📄 Hồ sơ đã giao nội bộ khi chưa scan — gắn nhãn “Chờ scan” đến khi người giữ bản chính hoàn tất số hóa.</div>' : ''}
  <div class="grid2"><div class="card pad"><h3>Phiếu tiếp nhận</h3><dl class="dl">
   <dt>Đơn vị giao</dt><dd>${esc(deptName(d.deptId))}</dd><dt>Người giao</dt><dd>${esc(d.giver)}</dd><dt>Người tiếp nhận</dt><dd>${esc(uname(d.createdBy))}</dd>
   <dt>Loại chứng từ</dt><dd>${esc(docType(d.typeId).name)}</dd><dt>Số, ký hiệu / ngày</dt><dd>${esc(d.docNo || '—')} / ${fmtD(d.docDate)}</dd><dt>Hợp đồng / quyết định</dt><dd>${esc(d.refNo || '—')}</dd>
   <dt>Dự án</dt><dd>${esc((DB.projects.find(p => p.id === d.projectId) || {}).name || '—')}</dd><dt>Nội dung</dt><dd>${esc(d.summary)}</dd>
   <dt>Giá trị</dt><dd>${fmtMoney(d.amount)}</dd><dt>Hạn theo văn bản</dt><dd>${fmtD(d.legalDeadline)}</dd><dt>Ghi chú</dt><dd>${esc(d.note || '—')}</dd></dl></div>
  <div class="card pad"><h3>Bản scan & bản chính</h3>
   <p><b>Bản scan đầu vào</b> ${d.status !== 'hop_le' ? '<span class="muted">(🔒 khóa đến khi kiểm tra đạt)</span>' : ''}</p>${fileLinks(d.scanFiles)}
   <p style="margin-top:12px"><b>Người đang giữ bản chính:</b> ${esc(uname(d.holder))}</p>
   ${hs.length ? `<table class="tbl"><thead><tr><th>Yêu cầu</th><th>Người giao</th><th>Người nhận</th><th>SL</th><th>Tình trạng</th><th>Xác nhận</th></tr></thead><tbody>${hs.map(h => `<tr><td>${fmtDT(h.requestedAt)}</td><td>${esc(uShort(h.from))}</td><td>${esc(uShort(h.to))}</td><td>${h.qty}</td><td>${esc(h.condition || '')} ${esc(h.note || '')}</td><td>${h.status === 'cho_xn' ? badge('Chờ xác nhận', 'yellow') : fmtDT(h.confirmedAt) + (h.status === 'sai_lech' ? ' ' + badge('Sai lệch', 'red') : '')}</td></tr>`).join('')}</tbody></table>` : '<span class="muted">Chưa có lần bàn giao nội bộ.</span>'}</div></div>
  <div class="card pad"><h3>Các lượt nhận giấy & kiểm tra</h3><table class="tbl"><thead><tr><th>Lần</th><th>Nhận lúc</th><th>Người giao</th><th>Số bộ</th><th>Bản chính/sao</th><th>Kết quả kiểm tra</th><th>Thiếu sót / ghi chú</th></tr></thead><tbody>
   ${d.checks.map(c => `<tr><td>${c.lan}</td><td>${fmtDT(c.receivedAt)}</td><td>${esc(c.giver)}</td><td>${c.sets}</td><td>${c.originals}/${c.copies}</td><td>${c.result ? badge(c.result === 'hop_le' ? 'Hợp lệ' : 'Chờ bổ sung', c.result === 'hop_le' ? 'green' : 'yellow') + ' ' + fmtDT(c.checkedAt) : badge('Chưa kiểm tra', 'gray')}</td><td>${(c.missing || []).map(esc).join('; ')} ${esc(c.note || '')}</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h3 class="pad">Công việc phát sinh (${tasks.length})</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Công việc</th><th>Nguồn</th><th>Phụ trách</th><th>Hạn</th><th>Tình trạng</th><th>Trạng thái</th></tr></thead><tbody>${taskRows(sortTasks(tasks.filter(t => canSeeTask(t))))}</tbody></table></div></div>`);
}
const dctx = el => DB.documents.find(x => x.id === el.closest('[data-id]').dataset.id);

