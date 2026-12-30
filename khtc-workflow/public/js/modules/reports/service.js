'use strict';
/* ================= TRUNG TÂM BÁO CÁO ================= */
const REPG = { 1: '📊 Tổng hợp công việc', 2: '👥 Tiến độ cán bộ', 3: '📂 Quản lý chứng từ', 4: '📋 Dự án và nhiệm vụ định kỳ' };
const REPS = [
  ['01', 1, 'Tổng quan tình hình'], ['03', 1, 'Chưa thực hiện'], ['04', 1, 'Quá hạn'], ['05', 1, 'Hoàn thành trễ hạn'], ['06', 1, 'Yêu cầu làm lại'], ['14', 1, 'Không thời hạn tồn đọng'], ['15', 1, 'Chờ lãnh đạo xử lý'], ['W', 1, 'Báo cáo tuần'],
  ['02', 2, 'Tiến độ cá nhân'], ['12', 2, 'Nguyên nhân chậm'], ['13', 3, 'Thời gian từng công đoạn'],
  ['07', 3, 'Tiếp nhận chứng từ'], ['08', 3, 'Hồ sơ chờ bổ sung'], ['09', 3, 'Bàn giao bản chính'],
  ['10', 4, 'Tồn đọng theo dự án'], ['11', 4, 'Công việc định kỳ']
];
function repScope(id) {
  if (ME.role === 'ql' || (isMgr() && ME.role !== 'admin' && ME.role !== 'cb')) return 'all';
  if (isAdmin()) return DB.settings.adminReportAccess ? 'all' : null;
  const cb = ME.role === 'cb', pc = isPcvt();
  if (isMgr() && cb) return ['02', '03', '04', '05', '06', '12', '13', '14'].includes(id) ? 'self' : ['07', '08', '09', '10', '11', '01', '15', 'W'].includes(id) ? 'all' : 'self';
  if (cb) return { '02': 'self', '03': 'self', '04': 'self', '05': 'self', '06': 'self', '12': 'self', '13': 'self', '14': 'self', '07': 'duty', '08': 'duty', '09': 'self', '10': 'duty', '11': 'self' }[id] || null;
  if (pc) return { '07': 'all', '08': 'all', '09': 'all', '10': 'self', '11': 'duty', '13': 'self', '02':'self','03':'self','04':'self','05':'self','06':'self','12':'self','14':'self' }[id] || null;
  return null;
}
let repState = { id: '01', f: {}, card: '' };
const repTasks = id => {
  const sc = repScope(id); let l = DB.tasks.filter(t => t.status !== 'da_huy');
  if (sc === 'self' || sc === 'duty') l = l.filter(t => involved(t, ME.id));
  const f = repState.f;
  if (f.from) l = l.filter(t => ymd(t.assignedAt) >= f.from); if (f.to) l = l.filter(t => ymd(t.assignedAt) <= f.to);
  if (f.u) l = l.filter(t => involved(t, f.u)); if (f.prj) l = l.filter(t => t.projectId === f.prj); if (f.prio) l = l.filter(t => t.priority === f.prio); if (f.st) l = l.filter(t => t.status === f.st);
  return l;
};
const repDocs = id => {
  const sc = repScope(id); let l = DB.documents.filter(d => canSeeDoc(d)); if (sc === 'duty') l = l.filter(d => isPcvt() || DB.tasks.some(t => t.docId === d.id && involved(t, ME.id)));
  const f = repState.f; const rd = d => ymd(d.checks[0].receivedAt);
  if (f.from) l = l.filter(d => rd(d) >= f.from); if (f.to) l = l.filter(d => rd(d) <= f.to); if (f.prj) l = l.filter(d => d.projectId === f.prj);
  return l;
};
const trow = (t, i) => [i + 1, `${isUrgent(t) ? '🔥 ' : ''}${t.title}`, uname(t.primary), t.deadline ? fmtDT(t.deadline) : '—', `${STATE_META[dlState(t)][0]} / ${TASK_ST[t.status]}`];
const THEAD = ['STT', 'Công việc', 'Người thực hiện', 'Hạn xử lý', 'Trạng thái'];
function buildReport(id) {
  const L = repTasks(id), R = { cards: [], head: THEAD, rows: [], note: '' };
  const lst = (list) => { R.rows = sortTasks(list.slice()).map((t, i) => ({ r: trow(t, i), href: '#/tasks/' + t.id })); };
  const card = (k, l, cls) => R.cards.push({ k, l: l || QF[k][0], v: L.filter(QF[k][1]).length, cls });
  if (id === '01') {
    ['tong', 'hoan_thanh', 'dang_xu_ly', 'qua_han', 'lam_lai'].forEach(k => card(k, null, { qua_han: 'red', hoan_thanh: 'green' }[k]));
    let l = L; if (repState.card && QF[repState.card]) l = L.filter(QF[repState.card][1]); lst(l);
    const dn = L.filter(t => t.status === 'hoan_thanh'), dl = dn.filter(t => t.deadline);
    R.note = `Tỷ lệ hoàn thành: ${pct(dn.length, L.length)} · Hoàn thành đúng hạn: ${pct(dl.filter(t => !t.late).length, dl.length)} · Phải thực hiện lại: ${pct(L.filter(t => t.round > 1).length, L.filter(t => t.results.some(r => r.decision)).length)}`;
  } else if (id === '03') { card('chua_lam'); card('chua_tiep_nhan'); lst(L.filter(QF[repState.card||'chua_lam'][1])); }
  else if (id === '04') { card('qua_han', null, 'red'); card('khan'); lst(L.filter(QF.qua_han[1])); }
  else if (id === '05') { card('tre_han'); lst(L.filter(QF.tre_han[1])); }
  else if (id === '06') { card('lam_lai'); card('tung_lam_lai'); lst(L.filter(QF.tung_lam_lai[1])); }
  else if (id === '14') {
    const open = L.filter(QF.khong_han[1]), age = t => (Date.now() - new Date(t.assignedAt)) / 864e5;
    R.head = ['Cán bộ', 'Dưới 7 ngày', '7–14 ngày', '15–29 ngày', 'Từ 30 ngày'];
    const us = [...new Set(open.map(t => t.primary))];
    R.rows = us.map(u => { const m = open.filter(t => t.primary === u); return { r: [uname(u), m.filter(t => age(t) < 7).length, m.filter(t => age(t) >= 7 && age(t) < 15).length, m.filter(t => age(t) >= 15 && age(t) < 30).length, m.filter(t => age(t) >= 30).length], href: '#/tasks?f=khong_han&u=' + u }; });
    R.cards.push({ l: 'Việc không hạn tồn đọng', v: open.length });
  } else if (id === '15') {
    const T = DB.tasks, sc = repScope(id);
    const rows = [['Hồ sơ chờ phân công', DB.documents.filter(docWaiting).length, '#/queue'], ['Công việc chờ phê duyệt', T.filter(t => t.status === 'cho_duyet').length, '#/tasks?f=cho_duyet'], ['Đề nghị gia hạn', T.filter(t => t.extensions.some(e => e.status === 'cho')).length, '#/tasks'], ['Đề nghị điều chuyển', T.filter(t => t.transferReq && t.transferReq.status === 'cho').length, '#/tasks'], ['Giải trình chậm chờ xác nhận', T.filter(t => t.delay && !t.delay.confirmed).length, '#/tasks']];
    R.head = ['Nội dung', 'Số lượng']; R.rows = rows.map(r => ({ r: [r[0], r[1]], href: r[2] })); R.note = 'Báo cáo cho biết lãnh đạo đang có những việc gì cần giải quyết.';
  } else if (id === '02') {
    const ws = DB.users.filter(u => u.active && (repScope(id) === 'all' ? (u.role === 'cb' || DB.tasks.some(t => t.primary === u.id)) : u.id === ME.id));
    R.head = ['Cán bộ', 'Tổng giao', 'Chưa làm', 'Đang làm', 'Chờ duyệt', 'Hoàn thành', 'Quá hạn còn tồn', 'Đã xong trễ', '% hoàn thành', '% đúng hạn', '% làm lại'];
    R.rows = ws.map(u => { const m = L.filter(t => t.primary===u.id), n = k => m.filter(QF[k][1]).length, dl = m.filter(t => t.status === 'hoan_thanh' && t.deadline); return { r: [uname(u.id), n('tong'), n('chua_lam'), n('dang_xu_ly'), n('cho_duyet'), n('hoan_thanh'), n('qua_han'), n('tre_han'), pct(n('hoan_thanh'), n('tong')), pct(dl.filter(t => !t.late).length, dl.length), pct(m.filter(t => t.round > 1).length, m.filter(t => t.results.some(r => r.decision)).length)], href: '#/tasks?u=' + u.id }; });
    R.note = 'Tỷ lệ hoàn thành = việc đã duyệt ÷ tổng việc còn hiệu lực. Đúng hạn = hoàn thành đúng hạn ÷ việc hoàn thành có thời hạn. Mẫu số bằng 0 hiển thị “Chưa có dữ liệu”. Việc hủy được loại trừ.';
  } else if (id === '12') {
    const late = L.filter(t => t.delay || (dlState(t) === 'qua_han') || t.late); const m = {};
    late.forEach(t => { const k = t.delay ? `${t.delay.group} – ${t.delay.text.split(':')[0]}` : 'Chưa giải trình'; (m[k] = m[k] || []).push(t); });
    R.head = ['Nguyên nhân', 'Số việc', 'Xác nhận bởi QL']; R.rows = Object.entries(m).map(([k, a]) => ({ r: [k, a.length, a.filter(t => t.delay && t.delay.confirmed).length], href: '#/tasks/' + a[0].id }));
    R.cards.push({ l: 'Việc chậm / trễ', v: late.length, cls: 'red' });
  } else if (id === '13') {
    const D = repDocs('07'), avg = a => { a = a.filter(x => x != null && x >= 0); return a.length ? { v: a.reduce((s, x) => s + x, 0) / a.length, n: a.length } : { v: null, n: 0 }; };
    const diff = (a, b) => a && b ? new Date(a) - new Date(b) : null; const first = t => t.results[0];
    const st = [['Tiếp nhận → Kiểm tra hợp lệ', D.map(d => diff(d.validAt, d.checks[0].receivedAt))], ['Hợp lệ → Số hóa', D.map(d => diff(d.scannedAt, d.validAt))],
    ['Chờ phân công → Phân công', D.map(d => { const t = DB.tasks.filter(x => x.docId === d.id).sort((a, b) => new Date(a.assignedAt) - new Date(b.assignedAt))[0]; return t ? diff(t.assignedAt, d.waitSince) : null; })],
    ['Phân công → Cán bộ tiếp nhận', L.map(t => diff(t.acceptedAt, t.assignedAt))], ['Tiếp nhận → Trình kết quả', L.map(t => first(t) ? diff(first(t).at, t.acceptedAt) : null)],
    ['Trình kết quả → Phê duyệt', L.flatMap(t => t.results.filter(r => r.decidedAt).map(r => diff(r.decidedAt, r.at)))]];
    R.head = ['Công đoạn', 'Thời gian xử lý trung bình', 'Số mẫu']; R.rows = st.map(([n, a]) => { const x = avg(a); return { r: [n, fmtDur(x.v), x.n] }; });
    R.note = 'Tính theo thời gian thực (liên tục). Công đoạn có thời gian lớn bất thường cho thấy điểm nghẽn trong khâu điều hành.';
  } else if (id === '07') {
    const D = repDocs(id), all = DB.documents.filter(d=>canSeeDoc(d)), f = repState.f;
    const inP = c => { const d = ymd(c.receivedAt); return (!f.from || d >= f.from) && (!f.to || d <= f.to); };
    const visit = all.flatMap(d => d.checks).filter(inP).length, valid = D.filter(d => d.status === 'hop_le'), sc = valid.filter(d => d.scan === 'da_scan');
    R.cards.push({ l: 'Hồ sơ mới', v: D.length }, { l: 'Lượt nhận giấy (kể cả bổ sung)', v: visit }, { l: 'Chờ bổ sung', v: D.filter(d => d.status === 'cho_bo_sung').length, cls: 'yellow' }, { l: 'Hợp lệ chờ scan', v: valid.length - sc.length, cls: 'orange' }, { l: 'Đã scan', v: sc.length, cls: 'green' }, { l: 'Tỷ lệ số hóa', v: pct(sc.length, valid.length) });
    R.head = ['Mã', 'Nhận lúc', 'Đơn vị giao', 'Nội dung', 'Hồ sơ', 'Số hóa', 'Lượt nhận']; R.rows = D.map(d => ({ r: [d.code, fmtDT(d.checks[0].receivedAt), deptName(d.deptId), d.summary, DOC_ST[d.status], SCAN_ST[d.scan], d.checks.length], href: '#/docs/' + d.id }));
    R.note = 'Đếm hồ sơ theo mã; đếm lượt nhận bổ sung theo từng lần. Số lần văn thư trả giấy không được thống kê. Số liệu theo trạng thái hiện tại (bản demo chưa lưu ảnh chụp trạng thái theo ngày chốt).';
  } else if (id === '08') {
    const D = repDocs(id).filter(d => d.status === 'cho_bo_sung'); R.head = ['Mã', 'Đơn vị giao', 'Người giao', 'Thiếu sót', 'Ngày kiểm tra']; R.cards.push({ l: 'Hồ sơ chờ bổ sung', v: D.length, cls: 'yellow' });
    R.rows = D.map(d => { const c = lastCheck(d); return { r: [d.code, deptName(d.deptId), d.giver, (c.missing || []).join('; ') || c.note, fmtDT(c.checkedAt)], href: '#/docs/' + d.id }; });
  } else if (id === '09') {
    const D = repDocs(id).filter(d => d.status === 'hop_le' || DB.handovers.some(h => h.docId === d.id)); R.head = ['Mã', 'Nội dung', 'Người đang giữ', 'Số lần bàn giao', 'Chờ xác nhận'];
    R.rows = D.map(d => ({ r: [d.code, d.summary, historicalHolder(d,repState.f.to), DB.handovers.filter(h => h.docId===d.id&&h.status==='da'&&(!repState.f.to||ymd(h.confirmedAt)<=repState.f.to)).length, handState(d) === 'cho_xn' ? 'Có' : 'Không'], href: '#/docs/' + d.id })); R.cards.push({ l: 'Chờ xác nhận bàn giao', v: D.filter(d => handState(d) === 'cho_xn').length, cls: 'purple' });
  } else if (id === '10') {
    R.head = ['Dự án', 'Việc đang mở', 'Quá hạn', 'Chờ duyệt', 'Hoàn thành'];
    R.rows = DB.projects.map(p => { const m = L.filter(t => t.projectId === p.id); return { r: [p.code + ' – ' + p.name, m.filter(t => OPEN_ST.includes(t.status)).length, m.filter(QF.qua_han[1]).length, m.filter(QF.cho_duyet[1]).length, m.filter(QF.hoan_thanh[1]).length], href: '#/tasks?prj=' + p.id }; });
  } else if (id === '11') {
    const m = L.filter(t => t.recurringId); R.head = ['Công việc', 'Kỳ', 'Phụ trách', 'Hạn', 'Trạng thái']; R.cards.push({ l: 'Việc định kỳ', v: m.length });
    R.rows = m.map(t => ({ r: [t.title, (t.periodKey || '').slice(1), uname(t.primary), fmtDT(t.deadline), STATE_META[dlState(t)][0] + ' / ' + TASK_ST[t.status]], href: '#/tasks/' + t.id }));
    if(repScope(id)==='all'){
      for(const template of DB.recurring.filter(x=>x.active)){
        const key=periodInfo(template,new Date()).key;
        if(!DB.tasks.some(t=>t.recurringId===template.id&&t.periodKey===key)&&!repState.f.from&&!repState.f.to&&!repState.f.u&&!repState.f.prj)
          R.rows.push({r:[template.title,key.slice(1),uname(template.primary),'—','Kỳ hiện tại chưa tạo']});
      }
    }
  }
  return R;
}
