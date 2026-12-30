'use strict';
const FREQ = { tuan: 'Hằng tuần', thang: 'Hằng tháng', quy: 'Hằng quý', nam: 'Hằng năm' };
function periodInfo(r, d) {
  const y = d.getFullYear(), m = d.getMonth(); let key, due;
  if (r.freq === 'tuan') {
    const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7)); key = 'W' + ymd(mon);
    due = new Date(mon); due.setDate(mon.getDate() + (Number(r.dow || 5) - 1));
  } else if (r.freq === 'thang') { key = `M${y}-${pad(m + 1)}`; due = Number(r.dom) === 0 ? new Date(y, m + 1, 0) : new Date(y, m, Math.min(Number(r.dom || 5), new Date(y, m + 1, 0).getDate())); }
  else if (r.freq === 'quy') { const q = Math.floor(m / 3); key = `Q${y}-${q + 1}`; due = new Date(y, q * 3 + 3, 0); }
  else { key = `Y${y}`; due = new Date(y, Number(r.month || 12) - 1, Number(r.dom || 31)); }
  while (!isWorkday(due)) due.setDate(due.getDate() - 1);
  due.setHours(DB.settings.defaultDueHour, 0, 0, 0); return { key, due };
}
/* Chạy khi mở ứng dụng: mỗi kỳ tạo đúng 1 việc (chống trùng bằng mã kỳ) */
function runRecurring() {
  let n = 0; const d = new Date();
  DB.recurring.filter(r => r.active).forEach(r => {
    const { key, due } = periodInfo(r, d); if (due < new Date(d.getFullYear(), d.getMonth(), d.getDate()) && r.freq !== 'tuan') { /* kỳ đã qua hạn vẫn tạo nếu chưa có */ }
    if (DB.tasks.some(t => t.recurringId === r.id && t.periodKey === key)) return;
    const pr = userById(r.primary); if (!pr || !pr.active) return;
    createTask({ title: `${r.title} (${key.slice(1)})`, content: r.content, expected: r.expected || 'Theo định kỳ', primary: r.primary, coops: r.coops || [], priority: r.priority, deadline: due.toISOString(), assigner: r.createdBy, recurringId: r.id, periodKey: key, projectId: r.projectId }); n++;
  });
  return n;
}
function pageRecurring() {
  view(`<div class="page-h"><h2>Công việc định kỳ</h2><div class="btns"><button class="btn" data-act="runrec">Tạo việc kỳ này ngay</button><button class="btn pri" data-act="newrec">＋ Thiết lập mới</button></div></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Công việc</th><th>Chu kỳ</th><th>Người phụ trách</th><th>Hạn kỳ này</th><th>Đã tạo</th><th>Trạng thái</th><th></th></tr></thead><tbody>${DB.recurring.map(r => `<tr><td><b>${esc(r.title)}</b><div class="muted small">${esc(r.content)}</div></td><td>${FREQ[r.freq]}</td><td>${esc(uname(r.primary))}</td><td>${fmtDT(periodInfo(r, new Date()).due)}</td><td>${DB.tasks.filter(t => t.recurringId === r.id).length} việc</td><td>${r.active ? badge('Đang chạy', 'green') : badge('Tạm tắt', 'gray')}</td><td><button class="btn sm" data-act="togrec" data-id="${r.id}">${r.active ? 'Tắt' : 'Bật'}</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">Chưa thiết lập công việc định kỳ</td></tr>'}</tbody></table></div></div>
  <p class="muted small">Thiết lập một lần; mỗi kỳ hệ thống tự tạo một công việc riêng, tự phân công và đặt hạn (lùi về ngày làm việc gần nhất). Mã kỳ chống tạo trùng khi chạy lại.</p>`);
}
ACT.runrec = () => { const n = runRecurring(); toast(n ? `Đã tạo ${n} công việc định kỳ` : 'Không có việc mới cần tạo', 'ok'); route(); };
ACT.togrec = el => { const r = DB.recurring.find(x => x.id === el.dataset.id); r.active = !r.active; save(); route(); };
ACT.newrec = () => modal('Thiết lập công việc định kỳ', `<div class="field"><label>Tên công việc *</label><input name="title" placeholder="Báo cáo giải ngân"></div><div class="field"><label>Nội dung *</label><textarea name="content" rows="2"></textarea></div>
  <div class="row3"><div class="field"><label>Chu kỳ</label><select name="freq">${opts(Object.entries(FREQ), 'tuan')}</select></div>
  <div class="field"><label>Thứ trong tuần (1=T2…5=T6) / Ngày trong tháng (0=cuối tháng) / Ngày hạn năm</label><input type="number" name="dd" value="5"></div><div class="field"><label>Tháng hạn (chu kỳ năm)</label><input type="number" name="month" value="12" min="1" max="12"></div></div>
  <div class="row2"><div class="field"><label>Người phụ trách *</label><select name="p">${workerOpts('', '— Chọn —')}</select></div><div class="field"><label>Ưu tiên</label><select name="pr">${opts(Object.entries(PRIO), 'binh_thuong')}</select></div></div>`, {
  onOk: m => {
    if (!fv(m, 'title') || !fv(m, 'content') || !fv(m, 'p')) throw new Error('Hãy nhập đủ thông tin bắt buộc.');
    const f = fv(m, 'freq'); DB.recurring.push({ id: uid('r'), title: fv(m, 'title'), content: fv(m, 'content'), freq: f, dow: f === 'tuan' ? fv(m, 'dd') : 5, dom: f === 'tuan' ? 5 : fv(m, 'dd'), month: fv(m, 'month'), primary: fv(m, 'p'), coops: [], priority: fv(m, 'pr'), active: true, createdBy: ME.id });
    save(); log('Tạo việc định kỳ', 'recurring', '', fv(m, 'title')); route();
  }
});
