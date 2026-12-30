'use strict';
function taskRows(list) {
  return list.map(t => `<tr tabindex="0" class="click ${isUrgent(t) ? 'urgent' : ''}" data-go="#/tasks/${t.id}">
  <td><b>${esc(t.code)}</b></td><td>${isUrgent(t) ? '🔥 ' : ''}${t.status === 'lam_lai' ? '🔄 ' : ''}${esc(t.title)}${t.parentId ? ' <span class="muted">(việc con)</span>' : ''}</td>
  <td>${t.source === 'chung_tu' ? 'Chứng từ' : 'Giao trực tiếp'}</td><td>${esc(uShort(t.primary))}${t.coops.length ? ' <span class="muted">+' + t.coops.length + '</span>' : ''}</td>
  <td>${t.deadline ? fmtDT(t.deadline) : '—'}${t.extCount ? ' <span class="muted" title="Đã gia hạn">⏳' + t.extCount + '</span>' : ''}</td><td>${taskBadges(t)}</td><td>${stBadge(t)}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Không có công việc nào</td></tr>';
}
function pageTasks(q) {
  let list = sortTasks(applyTaskFilters(visibleTasks(), q));
  const mine = !isMgr() && !isAdmin();
  view(`<div class="page-h"><h2>Công việc ${q.f && QF[q.f] ? '— ' + QF[q.f][0] : ''}</h2><div class="btns">
   ${isMgr() ? `<button class="btn pri" data-act="newtask">＋ Tạo việc trực tiếp</button>` : ''}</div></div>
  <div class="filters" id="tf">
   <label>Từ ngày<input name="from" type="date" value="${esc(q.from||'')}"></label><label>Đến ngày<input name="to" type="date" value="${esc(q.to||'')}"></label>
   ${q.member?'<input type="hidden" name="member" value="'+esc(q.member)+'">':''}
   <input name="q"  placeholder="Tìm mã, tên, nội dung…" value="${esc(q.q || '')}">
   <select name="f"><option value="">— Nhóm nhanh —</option>${Object.entries(QF).map(([k, v]) => `<option value="${k}" ${q.f === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
   <select name="st">${opts(Object.entries(TASK_ST), q.st, 'Mọi trạng thái')}</select>
   <select name="state">${opts(Object.entries(STATE_META).map(([k, v]) => [k, v[0]]), q.state, 'Mọi tình trạng hạn')}</select>
   ${mine ? '' : `<select name="u">${userOpts(workers(), q.u, 'Mọi cán bộ')}</select>`}
   <select name="prj">${opts(DB.projects.map(p => [p.id, p.code]), q.prj, 'Mọi dự án')}</select>
   <select name="prio">${opts(Object.entries(PRIO), q.prio, 'Mọi mức ưu tiên')}</select>
   <select name="src">${opts([['chung_tu', 'Từ chứng từ'], ['truc_tiep', 'Giao trực tiếp']], q.src, 'Mọi nguồn')}</select>
   <button class="btn" data-act="tfilter">Lọc</button><button class="btn" data-act="treset">Đặt lại</button></div>
  <div class="card"><div class="muted small" style="padding:8px 12px">${list.length} công việc</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Công việc</th><th>Nguồn</th><th>Phụ trách</th><th>Hạn</th><th>Tình trạng</th><th>Trạng thái</th></tr></thead><tbody>${taskRows(list)}</tbody></table></div></div>`);
}
ACT.newtask = () => taskForm();
ACT.tfilter = () => {
  const p = new URLSearchParams(); $$('#tf [name]').forEach(e => { if (e.value) p.set(e.name, e.value); });
  if(p.get('from')&&p.get('to')&&p.get('from')>p.get('to'))return toast('Ngày bắt đầu sau ngày kết thúc','err');
  location.hash = '#/tasks' + (p.toString() ? '?' + p : '');
};
ACT.treset = () => { location.hash = '#/tasks'; };

/* ---- chi tiết ---- */
