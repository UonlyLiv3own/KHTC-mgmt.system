'use strict';
/* ---------- quy tắc thời gian ---------- */
const isWorkday = d => { const g = d.getDay(); return g !== 0 && g !== 6 && !DB.holidays.some(h => h.date === ymd(d)); };
function addWorkdays(from, n, hour) {
  const d = new Date(from); let c = 0;
  while (c < n) { d.setDate(d.getDate() + 1); if (isWorkday(d)) c++; }
  d.setHours(hour == null ? DB.settings.defaultDueHour : hour, 0, 0, 0); return d;
}
function urgentDeadline(mode, val) {
  const n = new Date(), s = DB.settings;
  if (mode === 'ngay') return new Date(n.getTime() + Number(val || 120) * 60000);
  if (mode === 'trong_ngay') { const d = new Date(n); d.setHours(s.endWorkHour, 0, 0, 0); return d; }
  if (mode === '24h') return new Date(n.getTime() + 24 * 3600e3);
  return val ? new Date(val) : null;
}
const isDone = t => t.status === 'hoan_thanh' || t.status === 'da_huy';
function dlState(t) {
  if (t.status === 'da_huy') return 'huy';
  if(t.status==='cho_scan'&&lastResult(t)?.staffAt)return 'cho_scan';
  if (t.status === 'hoan_thanh') return !t.deadline ? 'xong' : (t.late ? 'xong_tre' : 'xong_dung');
  if (t.status === 'cho_duyet') return 'cho_duyet';
  if (t.status === 'tam_dung') return 'tam_dung';
  if (!t.deadline) return 'khong_han';
  const d = new Date(t.deadline), n = new Date();
  if (n > d) return 'qua_han';
  if (ymd(d) === ymd(n)) return 'trong_ngay';
  if (d <= addWorkdays(n,DB.settings.soonDays??3,23)) return 'sap_han';
  return 'con_han';
}
const isUrgent = t => t.priority === 'khan' && !isDone(t) && !['cho_duyet','tam_dung'].includes(t.status) && !(t.status==='cho_scan'&&lastResult(t)?.staffAt);
function rank(t) {
  const s = dlState(t); if (isUrgent(t)) return 0;
  return { qua_han: 1, trong_ngay: 2, sap_han: 3, con_han: t.status === 'lam_lai' ? 4 : 5, khong_han: 6, cho_duyet: 7, tam_dung: 8 }[s] ?? 9;
}
const sortTasks = a => a.sort((x, y) => rank(x) - rank(y) || (new Date(x.deadline || '2999-01-01') - new Date(y.deadline || '2999-01-01')));

/* bộ lọc nhanh dùng chung cho dashboard, danh sách và báo cáo */
const QF = {
  gia_han:['Đề nghị gia hạn', t=>!isDone(t)&&t.extensions.some(e=>e.status==='cho')],
  tong: ['Tổng số', t => t.status !== 'da_huy'],
  cho_scan:['Chờ số hóa',t=>t.status==='cho_scan'],
  chua_lam: ['Chưa làm', t => ['cho_tiep_nhan','da_tiep_nhan'].includes(t.status)],
  chua_tiep_nhan: ['Chưa tiếp nhận', t => t.status === 'cho_tiep_nhan'],
  dang_xu_ly: ['Đang xử lý', t => ['cho_scan', 'dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung', 'tam_dung', 'lam_lai'].includes(t.status)],
  cho_duyet: ['Chờ duyệt', t => t.status === 'cho_duyet'],
  hoan_thanh: ['Hoàn thành', t => t.status === 'hoan_thanh'],
  dung_han: ['Hoàn thành đúng hạn', t => t.status === 'hoan_thanh' && !!t.deadline && !t.late],
  tre_han: ['Hoàn thành trễ hạn', t => t.status === 'hoan_thanh' && !!t.late],
  qua_han: ['Quá hạn chưa xong', t => dlState(t) === 'qua_han'],
  sap_han: ['Sắp đến hạn', t => dlState(t) === 'sap_han' || dlState(t) === 'trong_ngay'],
  hom_nay: ['Cần hoàn thành hôm nay', t => dlState(t) === 'trong_ngay'],
  khan: ['Việc khẩn', t => isUrgent(t)],
  lam_lai: ['Yêu cầu làm lại', t => t.status === 'lam_lai'],
  tung_lam_lai: ['Từng bị yêu cầu làm lại', t => t.round > 1],
  khong_han: ['Không thời hạn chưa xong', t => !t.deadline && OPEN_ST.includes(t.status)]
};

/* ---------- giao diện dùng chung ---------- */
