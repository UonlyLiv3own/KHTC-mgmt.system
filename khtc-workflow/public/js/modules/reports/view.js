'use strict';
function pageReports(q) {
  if (q.id) repState = { id: q.id, f: {}, card: '' };
  if (!REPS.some(r => r[0] === repState.id && repScope(r[0]))) repState.id = (REPS.find(r => repScope(r[0])) || [])[0];
  const avail = REPS.filter(r => repScope(r[0])); if (!avail.length) return view('<div class="card pad">Tài khoản của bạn không có quyền xem báo cáo.</div>');
  const id = repState.id, g = REPS.find(r => r[0] === id)[1], f = repState.f;
  const tabs = REPS.filter(r => r[1] === g && repScope(r[0]));
  let body;
  if (id === 'W') body = weekHtml();
  else {
    const R = buildReport(id); window._rep = R;
    body = `${R.cards.length ? `<div class="cards c5">${R.cards.map(c => `<a class="stat ${c.cls || ''} ${repState.card === c.k ? 'sel' : ''}" ${c.k ? `data-act="repcard" data-k="${c.k}"` : ''}><b>${c.v}</b><span>${c.l}</span></a>`).join('')}</div>` : ''}
    ${R.note ? `<p class="muted small">${esc(R.note)}</p>` : ''}
    <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr>${R.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${R.rows.map(x => `<tr ${x.href ? `class="click" data-go="${x.href}"` : ''}>${x.r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${R.head.length}" class="empty">Chưa có dữ liệu</td></tr>`}</tbody></table></div></div>`;
  }
  const isTask = !['07', '08', '09', '13', '15', 'W', '10', '11', '14'].includes(id) || ['10', '11'].includes(id);
  view(`<div class="page-h"><h2>Báo cáo</h2>${canBrief()?'<a class="btn pri" href="#/brief">Báo cáo giao ban</a>':''}</div><div class="tabs">${Object.entries(REPG).filter(([k]) => REPS.some(r => r[1] == k && repScope(r[0]))).map(([k, n]) => `<a class="${k == g ? 'on' : ''}" data-act="repgrp" data-g="${k}">${n}</a>`).join('')}</div>
  <div class="subtabs">${tabs.map(r => `<a class="${r[0] === id ? 'on' : ''}" data-act="reptab" data-id="${r[0]}">${esc(r[2])}</a>`).join('')}</div>
  ${id === 'W' ? '' : `<div class="filters" id="rf"><label>Từ ngày <input type="date" name="from" value="${f.from || ''}"></label><label>Đến ngày <input type="date" name="to" value="${f.to || ''}"></label>
   ${repScope(id) === 'all' ? `<select name="u">${userOpts(workers(), f.u, 'Mọi cán bộ')}</select>` : ''}<select name="prj">${opts(DB.projects.map(p => [p.id, p.code]), f.prj, 'Mọi dự án')}</select>
   ${isTask ? `<select name="prio">${opts(Object.entries(PRIO), f.prio, 'Mọi ưu tiên')}</select><select name="st">${opts(Object.entries(TASK_ST), f.st, 'Mọi trạng thái')}</select>` : ''}
   <button class="btn pri" data-act="repfilter">🔍 Tìm kiếm</button><button class="btn" data-act="represet">🔄 Đặt lại</button>
   ${isAdmin()?'':`   <button class="btn" data-act="repexp" data-k="xls">📥 Xuất Excel</button><button class="btn" data-act="repexp" data-k="pdf">📄 Xuất PDF</button><button class="btn" data-act="repexp" data-k="pdf">🖨️ In</button>`}
   ${isMgr() && ['04', '01', '03'].includes(id) ? '<button class="btn" data-act="repremind">🔔 Nhắc nhở cán bộ</button>' : ''}</div>`}${body}`);
}
ACT.repgrp = el => { repState.id = REPS.find(r => r[1] == el.dataset.g && repScope(r[0]))[0]; repState.card = ''; pageReports({}); };
ACT.reptab = el => { repState.id = el.dataset.id; repState.card = ''; pageReports({}); };
ACT.repcard = el => { repState.card = repState.card === el.dataset.k ? '' : el.dataset.k; pageReports({}); };
ACT.repfilter = () => { repState.f = {}; $$('#rf [name]').forEach(e => { if (e.value) repState.f[e.name] = e.value; }); pageReports({}); };
ACT.represet = () => { repState.f = {}; repState.card = ''; pageReports({}); };
ACT.repexp = el => { if(isAdmin())return; const R = window._rep; if (!R) return; const title = 'Báo cáo ' + REPS.find(r => r[0] === repState.id)[2]; exportTable(title, R.head, R.rows.map(x => x.r), el.dataset.k); };
ACT.repremind = () => {
  const ids = [...new Set(repTasks(repState.id).filter(t => QF.qua_han[1](t) || QF.sap_han[1](t)).map(t => t.primary))];
  if (!ids.length) return toast('Không có cán bộ nào cần nhắc', 'ok');
  ids.forEach(u => notify([u], 'Nhắc nhở: bạn có công việc quá hạn / sắp đến hạn cần xử lý', '#/tasks?f=qua_han&u=' + u, 'remind')); log('Nhắc nhở cán bộ', 'report', '', ids.length + ' người'); toast(`Đã gửi nhắc nhở tới ${ids.length} cán bộ`, 'ok');
};
