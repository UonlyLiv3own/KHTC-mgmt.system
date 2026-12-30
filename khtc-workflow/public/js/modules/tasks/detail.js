'use strict';
function pageTask(id) {
  const t = DB.tasks.find(x => x.id === id);
  if (!t || !canSeeTask(t)) return view('<div class="card pad">Không tìm thấy công việc hoặc bạn không có quyền xem.</div>');
  const doc = t.docId ? DB.documents.find(d => d.id === t.docId) : null;
  const mgr = isMgr() && t.primary !== ME.id;           // người duyệt không được duyệt việc của chính mình
  const prim = t.primary === ME.id;
  const children = DB.tasks.filter(c => c.parentId === t.id), parent = t.parentId ? DB.tasks.find(x => x.id === t.parentId) : null;
  const act = [];
  if (prim && t.status === 'cho_tiep_nhan') act.push(['accept', '✔ Xác nhận tiếp nhận', 'pri']);
  if (prim && ['da_tiep_nhan', 'dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung', 'lam_lai'].includes(t.status)) {
    act.push(['progress', '📝 Cập nhật tiến độ'], ['submit', '📤 Trình hoàn thành', 'pri'], ['extreq', '⏳ Đề nghị gia hạn'], ['trreq', '⇄ Đề nghị điều chuyển']);
  }
  if (prim && t.status === 'tam_dung') act.push(['trreq', '⇄ Đề nghị điều chuyển']);
  if (mgr && reviewable(t)&&lastResult(t)?.by!==ME.id) act.push(['approve', '✅ Phê duyệt', 'pri'], ['rework', '🔄 Yêu cầu làm lại']);
  if(t.coops.includes(ME.id)&&!isDone(t)&&!['cho_duyet','cho_scan','tam_dung'].includes(t.status))act.push(['part','Ghi tiến độ phối hợp']);
  if (mgr && !isDone(t)&&!['cho_duyet','cho_scan'].includes(t.status)) act.push(['reassign', '⇄ Điều chuyển'], ['editdl', '🕒 Sửa hạn'], [t.status === 'tam_dung' ? 'resume' : 'pause', t.status === 'tam_dung' ? '▶ Tiếp tục' : '⏸ Tạm dừng'], ['cancel', '✖ Hủy việc'], ['subtask', '＋ Việc con']);
  if (mgr && t.status === 'hoan_thanh') act.push(['reopen', '↩ Mở lại']);
  if (mgr && t.status === 'da_huy') act.push(['restore', '↩ Khôi phục']);
  const pendingExt = t.extensions.find(e => e.status === 'cho');
  if (mgr && pendingExt && !isDone(t)) act.push(['extdecide', '⏳ Xử lý đề nghị gia hạn', 'pri']);
  const late = (!isDone(t) && dlState(t) === 'qua_han') || (t.status === 'hoan_thanh' && t.late);
  if (prim && late && !isDone(t)) act.push(['delay', '⚠ Giải trình chậm tiến độ']);
  if (mgr && t.delay && !t.delay.confirmed) act.push(['delayconf', '✔ Xác nhận nguyên nhân chậm']);
  const pr = children.length ? Math.round(children.reduce((s, c) => s + (c.status === 'hoan_thanh' ? 100 : c.progress || 0), 0) / children.length) : t.progress;
  view(`<div class="page-h"><div><a href="#/tasks" class="muted">← Công việc</a><h2>${isUrgent(t) ? '🔥 ' : ''}${esc(t.title)}</h2><div>${esc(t.code)} · ${taskBadges(t)} ${stBadge(t)}</div></div>
  <div class="btns" data-id="${t.id}" data-rev="${t.rev}">${act.map(a => `<button class="btn ${a[2] || ''}" data-act="t_${a[0]}">${a[1]}</button>`).join('')}</div></div>
  ${scanBanner(t)}
  ${t.status==='cho_duyet'&&!reviewable(t)?'<div class="warn">Chưa thể duyệt. Kiểm tra bản scan và việc con chưa đóng.</div>':''}
  ${lastResult(t)?.staffAt?'<p class="muted">Vòng '+lastResult(t).round+' · Mốc hoàn tất cá nhân: '+fmtDT(lastResult(t).staffAt)+'</p>':''}
  ${prim && t.status === 'lam_lai' ? `<div class="warn">🔄 Công việc bị yêu cầu làm lại (vòng ${t.round}). Xem phản hồi của quản lý ở mục “Các lần trình”.</div>` : ''}
  ${t.transferReq && t.transferReq.status === 'cho' ? `<div class="warn">⇄ ${esc(uname(t.transferReq.by))} đề nghị điều chuyển: ${esc(t.transferReq.reason)}</div>` : ''}
  ${isMgr() && t.primary === ME.id ? '<div class="info">Bạn được ủy quyền quản lý nhưng đây là việc của chính bạn — cần quản lý khác phê duyệt.</div>' : ''}
  <div class="grid2"><div class="card pad"><h3>Thông tin</h3><dl class="dl">
   <dt>Nguồn</dt><dd>${doc ? `Từ hồ sơ <a href="#/docs/${doc.id}">${esc(doc.code)}</a>` : 'Lãnh đạo giao trực tiếp'}</dd>
   ${parent ? `<dt>Việc cha</dt><dd><a href="#/tasks/${parent.id}">${esc(parent.title)}</a></dd>` : ''}
   <dt>Nội dung</dt><dd>${esc(t.content).replace(/\n/g, '<br>')}</dd><dt>Kết quả mong muốn</dt><dd>${esc(t.expected)}</dd>
   <dt>Người giao</dt><dd>${esc(uname(t.assigner))}</dd><dt>Phụ trách chính</dt><dd><b>${esc(uname(t.primary))}</b></dd>
   <dt>Phối hợp</dt><dd>${t.coops.map(uname).map(esc).join(', ') || '—'}</dd>
   <dt>Dự án</dt><dd>${esc((DB.projects.find(p => p.id === t.projectId) || {}).name || '—')}</dd>
   <dt>Ưu tiên</dt><dd>${PRIO[t.priority]}</dd><dt>Vòng xử lý</dt><dd>${t.round}</dd>
   <dt>Tiến độ</dt><dd><div class="bar"><i style="width:${pr}%"></i></div> ${pr}%${children.length ? ' (tổng hợp từ việc con)' : ''}</dd>
   <dt>Tệp đính kèm</dt><dd>${fileLinks(t.files)}</dd>${t.note ? `<dt>Ghi chú</dt><dd>${esc(t.note)}</dd>` : ''}</dl></div>
  <div class="card pad"><h3>Mốc thời gian</h3><dl class="dl">
   <dt>Giao việc</dt><dd>${fmtDT(t.assignedAt)}</dd><dt>Hạn hiện tại</dt><dd><b>${t.deadline ? fmtDT(t.deadline) : 'Không thời hạn'}</b></dd>
   ${t.origDeadline && t.origDeadline !== t.deadline ? `<dt>Hạn gốc</dt><dd>${fmtDT(t.origDeadline)} <span class="muted">(gia hạn ${t.extCount} lần)</span></dd>` : ''}
   <dt>Xác nhận tiếp nhận</dt><dd>${fmtDT(t.acceptedAt)}</dd><dt>Bắt đầu xử lý</dt><dd>${fmtDT(t.startedAt)}</dd><dt>Cập nhật gần nhất</dt><dd>${fmtDT(t.lastUpdate)}</dd>
   <dt>Nộp kết quả</dt><dd>${fmtDT(t.submittedAt)}</dd><dt>Phê duyệt</dt><dd>${fmtDT(t.approvedAt)}</dd>
   ${t.delay ? `<dt>Nguyên nhân chậm</dt><dd>${esc(t.delay.group)} – ${esc(t.delay.text)} ${t.delay.confirmed ? badge('QL đã xác nhận', 'green') : badge('Chờ QL xác nhận', 'yellow')}</dd>` : ''}</dl></div></div>
  ${children.length ? `<div class="card"><h3 class="pad">Công việc con (${children.length})</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Công việc</th><th>Nguồn</th><th>Phụ trách</th><th>Hạn</th><th>Tình trạng</th><th>Trạng thái</th></tr></thead><tbody>${taskRows(children)}</tbody></table></div></div>` : ''}
  <div class="card pad"><h3>Các lần trình kết quả</h3>${t.results.map(r => `<div class="res"><b>Lần ${r.round}</b> · ${fmtDT(r.at)} · ${r.late ? badge('Nộp trễ', 'red') : badge('Nộp đúng hạn', 'green')}
   <div>${r.text ? '<i>Giải trình:</i> ' + esc(r.text) : ''}</div><div>${fileLinks(r.files)}</div>
   ${r.decision ? `<div class="fb ${r.decision === 'dat' ? 'ok' : 'no'}"><b>${r.decision === 'dat' ? '✅ Đã phê duyệt' : '🔄 Yêu cầu làm lại'}</b> bởi ${esc(uname(r.decidedBy))} lúc ${fmtDT(r.decidedAt)}${r.feedback ? '<br>' + esc(r.feedback) : ''}</div>` : '<div class="muted">Chờ quản lý xem xét…</div>'}</div>`).join('') || '<span class="muted">Chưa có lần trình nào.</span>'}</div>
  ${t.extensions.length ? `<div class="card pad"><h3>Gia hạn</h3><table class="tbl"><thead><tr><th>Ngày đề nghị</th><th>Hạn cũ</th><th>Đề xuất</th><th>Lý do</th><th>Kết quả</th></tr></thead><tbody>${t.extensions.map(e => `<tr><td>${fmtDT(e.at)}</td><td>${fmtDT(e.oldDeadline)}</td><td>${fmtDT(e.proposed)}</td><td>${esc(e.reason)}</td><td>${e.status === 'cho' ? badge('Chờ duyệt', 'yellow') : badge({ dong_y: 'Đồng ý', tu_choi: 'Từ chối', dieu_chinh: 'Điều chỉnh' }[e.status], e.status === 'tu_choi' ? 'red' : 'green')} ${e.newDeadline ? fmtDT(e.newDeadline) : ''}<br><span class="muted">${esc(e.note || '')}</span></td></tr>`).join('')}</tbody></table></div>` : ''}
  <div class="grid2"><div class="card pad"><h3>Trao đổi</h3><div class="comments">${t.comments.map(c => `<div class="cm"><b>${esc(uname(c.by))}</b> <span class="muted">${fmtDT(c.at)}</span><div>${mentionHTML(c.text).replace(/\n/g, '<br>')}</div></div>`).join('') || '<span class="muted">Chưa có trao đổi.</span>'}</div>
   <div class="cmform" data-id="${t.id}"><textarea id="cmtext" rows="2" placeholder="Trao đổi · Gõ @ để nhắc tên…"></textarea><button class="btn pri" data-act="t_comment">Gửi</button></div></div>
  <div class="card pad"><h3>Lịch sử xử lý</h3><div class="timeline">${[...t.history].reverse().map(h => `<div><span class="muted">${fmtDT(h.at)}</span> <b>${esc(uShort(h.by))}</b> · ${esc(h.act)}${h.text ? ' — ' + esc(h.text) : ''}</div>`).join('')}</div></div></div>`);

 const box=$('#cmtext');
 if(box?.closest){bindMentions(box,t);attachDraft(box.closest('.cmform'),'comment.'+id)}
}
