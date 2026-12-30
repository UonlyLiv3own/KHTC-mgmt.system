'use strict';
/* Dashboard (lãnh đạo, cán bộ, PC–VT, Admin) và trung tâm báo cáo */

const statCard = (label, val, href, cls) => `<a class="stat ${cls || ''}" ${href ? `href="${href}"` : ''}><b>${val}</b><span>${label}</span></a>`;
const taskLink = (f, extra) => `#/tasks?f=${f}${extra || ''}`;
function hbars(items, fmt) {
  const max = Math.max(1, ...items.map(i => i.v));
  return items.map(i => `<div class="hb"><span class="hl" title="${esc(i.l)}">${esc(i.l)}</span><div class="hbar"><i style="width:${i.v / max * 100}%;background:${i.c || '#3b6fd8'}"></i></div><span class="hv">${i.t ?? i.v}</span></div>`).join('') || '<div class="muted">Chưa có dữ liệu</div>';
}
const ratio = (a, b) => b ? Math.round(a * 1000 / b) / 10 : null;

function pageDashboard() {
  const me = ME;
  if (isAdmin()) return dashAdmin();
  let h = `<div class="page-h"><h2>Tổng quan — ${esc(uname(me.id))}</h2><div class="muted">${ROLES[me.role]}${isMgr() && me.role !== 'ql' ? ' (đang được ủy quyền quản lý)' : ''}</div></div>`;
  if (isMgr()) h += dashMgr();
  if (isPcvt()) h += dashPcvt();
  const mine = DB.tasks.filter(t => involved(t, me.id));
  if (!isMgr() || mine.length) {
    h += `<h3 class="sec">Công việc của tôi</h3><div class="cards c5">${[['tong', 'Tổng số được giao'], ['chua_tiep_nhan', 'Chưa tiếp nhận'], ['dang_xu_ly', 'Đang thực hiện'], ['cho_duyet', 'Chờ phê duyệt'], ['hoan_thanh', 'Đã hoàn thành'], ['dung_han', 'Hoàn thành đúng hạn'], ['tre_han', 'Hoàn thành trễ hạn'], ['qua_han', 'Quá hạn chưa xong'], ['khan', 'Công việc khẩn'], ['hom_nay', 'Cần hoàn thành hôm nay']].map(([k, l]) => statCard(l, mine.filter(QF[k][1]).length, taskLink(k, '&member=' + me.id), { qua_han: 'red', khan: 'red', hom_nay: 'orange', cho_duyet: 'purple', hoan_thanh: 'green', dung_han: 'green', tre_han: 'green2' }[k])).join('')}</div>
    <h3 class="sec">Việc cần xử lý trước</h3><div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mã</th><th>Công việc</th><th>Nguồn</th><th>Phụ trách</th><th>Hạn</th><th>Tình trạng</th><th>Trạng thái</th></tr></thead><tbody>${taskRows(sortTasks(mine.filter(t => OPEN_ST.includes(t.status) || t.status === 'cho_duyet')).slice(0, 15))}</tbody></table></div></div>`;
  }
  view(h);
}
function dashPcvt() {
  const D = DB.documents, c = f => D.filter(f).length;
  return `<h3 class="sec">Tiếp nhận & số hóa chứng từ</h3><div class="cards c5">
  ${statCard('Chưa kiểm tra', c(d => lastCheck(d).result === null), '#/docs?st=moi')}${statCard('Chờ bổ sung', c(d => d.status === 'cho_bo_sung'), '#/docs?st=cho_bo_sung', 'yellow')}
  ${statCard('Hợp lệ chờ scan', c(d => d.status === 'hop_le' && d.scan !== 'da_scan'), '#/docs?scan=cho_scan', 'orange')}${statCard('Đã scan', c(d => d.scan === 'da_scan'), '#/docs?scan=da_scan', 'green')}
  ${statCard('Bàn giao chờ xác nhận', c(d => handState(d) === 'cho_xn'), '#/docs?hand=cho_xn', 'purple')}</div>`;
}
function alertsMgr() {
  const s = DB.settings, A = [];
  DB.documents.filter(docWaiting).forEach(d => { if (Date.now() - new Date(d.waitSince) > s.warnWaitAssignDays * 864e5) A.push(['Chưa phân công', `${d.code} chờ ${fmtDur(Date.now() - new Date(d.waitSince))}`, '#/docs/' + d.id]); });
  DB.tasks.filter(t => t.status === 'cho_duyet').forEach(t => { if (Date.now() - new Date(t.submittedAt) > s.warnWaitApproveDays * 864e5) A.push(['Chưa phê duyệt', `${t.code} đã trình ${fmtDur(Date.now() - new Date(t.submittedAt))}`, '#/tasks/' + t.id]); });
  DB.tasks.filter(t => t.extensions.some(e => e.status === 'cho')).forEach(t => A.push(['Chưa xử lý gia hạn', t.code + ' – ' + t.title, '#/tasks/' + t.id]));
  DB.handovers.filter(h => h.status === 'cho_xn').forEach(h => { const d = DB.documents.find(x => x.id === h.docId); A.push(['Bàn giao chưa xong', `${d.code}: ${uShort(h.from)} → ${uShort(h.to)}`, '#/docs/' + d.id]); });
  return A;
}
function roomProgress(count){
 const total=count('tong'),groups=[['chua_lam','Chưa làm','#94a3b8'],['dang_xu_ly','Đang làm','#2563eb'],['cho_duyet','Chờ duyệt','#8654cf'],['hoan_thanh','Hoàn thành','#15803d']];
 const percent=total?Math.round(100*count('hoan_thanh')/total)+'%':'—';
 return `<section class="card pad room"><div class="roomHead"><h3>Tình hình toàn phòng</h3><a href="${taskLink('tong')}">${total} công việc</a></div>
 <div class="roomBody"><div><b class="rate">${percent}</b><small>Hoàn thành</small></div><div>
 <div class="segments">${groups.map(([k,l,color])=>`<span style="width:${total?100*count(k)/total:0}%;background:${color}"></span>`).join('')}</div>
 <div class="keys">${groups.map(([k,l,color])=>`<a href="${taskLink(k)}"><i style="background:${color}"></i>${l} <b>${count(k)}</b></a>`).join('')}</div></div></div>
 <div class="riskRow">${[['qua_han','Quá hạn'],['sap_han','Sắp đến hạn'],['khan','Khẩn'],['lam_lai','Làm lại']].map(([k,l])=>`<a class="${count(k)?k:''}" href="${taskLink(k)}">${l} <b>${count(k)}</b></a>`).join('')}<small>Một việc có thể có nhiều cảnh báo.</small></div></section>`;
}
function dashMgr() {
  const T = DB.tasks, ws = workers().filter(u => u.role === 'cb' || DB.tasks.some(t => t.primary === u.id));
  const c = k => T.filter(QF[k][1]).length, al = alertsMgr();
  const pendingExt = c('gia_han');
  let h = `<div class="cards c4">${statCard('Hồ sơ chờ phân công', DB.documents.filter(docWaiting).length, '#/queue', 'orange')}${statCard('Việc chờ phê duyệt', c('cho_duyet'), taskLink('cho_duyet'), 'purple')}${statCard('Đề nghị gia hạn', pendingExt, '#/tasks?f=gia_han' )}${statCard('Hồ sơ chờ bổ sung', DB.documents.filter(d => d.status === 'cho_bo_sung').length, '#/docs?st=cho_bo_sung', 'yellow')}</div>
  ${roomProgress(c)}
  ${al.length ? `<div class="card pad"><h3>⚠ Tồn đọng tại khâu quản lý (${al.length})</h3>${al.slice(0, 10).map(a => `<div><b>${a[0]}:</b> <a href="${a[2]}">${esc(a[1])}</a></div>`).join('')}</div>` : ''}
  <h3 class="sec">Tiến độ theo cán bộ</h3><div class="card"><div class="tbl-wrap"><table class="tbl num"><thead><tr><th>Cán bộ</th><th>Tổng giao</th><th>Chưa làm</th><th>Đang làm</th><th>Chờ duyệt</th><th>Hoàn thành</th><th>Quá hạn còn tồn</th><th>Đã xong trễ</th><th>Khẩn</th></tr></thead><tbody>
  ${ws.map(u => { const m = T.filter(t => t.primary===u.id), n = k => m.filter(QF[k][1]).length, a = (k, l) => `<td><a href="${taskLink(k, '&u=' + u.id)}">${n(k)}</a></td>`; return `<tr><td>${esc(uname(u.id))}</td>${a('tong')}${a('chua_lam')}${a('dang_xu_ly')}${a('cho_duyet')}${a('hoan_thanh')}${a('qua_han')}${a('tre_han')}${a('khan')}</tr>`; }).join('')}</tbody></table></div></div>`;
  /* 7 biểu đồ */
  const ok = T.filter(QF.tong[1]);
  const done = T.filter(t => t.status === 'hoan_thanh' && t.deadline), onT = done.filter(t => !t.late).length;
  const wk = []; for (let i = 7; i >= 0; i--) { const s = new Date(); s.setDate(s.getDate() - s.getDay() + 1 - i * 7); s.setHours(0, 0, 0, 0); const e = new Date(s); e.setDate(s.getDate() + 7); wk.push({ l: 'Tuần ' + fmtD(s).slice(0, 5), v: T.filter(t => t.deadline && new Date(t.deadline) >= s && new Date(t.deadline) < e && (dlState(t) === 'qua_han' || t.late)).length, c: '#d64545' }); }
  const mo = []; for (let i = 5; i >= 0; i--) { const s = new Date(); s.setDate(1); s.setMonth(s.getMonth() - i); const k = `${s.getFullYear()}-${pad(s.getMonth() + 1)}`; mo.push({ l: 'T' + k.slice(5) + '/' + k.slice(2, 4), v: DB.documents.filter(d => ymd(d.checks[0].receivedAt).slice(0, 7) === k).length }); }
  const causes = {}; T.filter(t => t.delay).forEach(t => { causes[t.delay.group] = (causes[t.delay.group] || 0) + 1; });
  const rv = T.filter(t => t.round > 1).length, rvd = T.filter(t => t.results.some(r => r.decision)).length;
  h += `<h3 class="sec">Biểu đồ</h3><div class="grid2">
  <div class="card pad"><h4>1. Khối lượng theo cán bộ</h4>${hbars(ws.map(u => ({ l: uShort(u.id), v: T.filter(t => involved(t, u.id) && OPEN_ST.includes(t.status)).length })))}</div>
  <div class="card pad"><h4>2. Tỷ lệ hoàn thành đúng hạn</h4><div class="big">${ratio(onT, done.length) ?? '—'}${done.length ? '%' : ''}</div><div class="bar lg"><i style="width:${ratio(onT, done.length) || 0}%;background:#2e9e5b"></i></div><div class="muted small">${onT}/${done.length} việc có thời hạn đã hoàn thành</div></div>
  <div class="card pad"><h4>3. Việc quá hạn theo tuần (theo hạn xử lý)</h4>${hbars(wk)}</div>
  <div class="card pad"><h4>4. Hồ sơ tiếp nhận theo tháng</h4>${hbars(mo)}</div>
  <div class="card pad"><h4>5. Công việc theo dự án</h4>${hbars(DB.projects.map(p => ({ l: p.code, v: ok.filter(t => t.projectId === p.id).length })).concat([{ l: 'Không gắn dự án', v: ok.filter(t => !t.projectId).length, c: '#9aa5b8' }]))}</div>
  <div class="card pad"><h4>6. Nguyên nhân chậm tiến độ</h4>${hbars(Object.entries(causes).map(([l, v]) => ({ l, v, c: '#e08a1e' })))}</div>
  <div class="card pad"><h4>7. Tỷ lệ phải làm lại</h4><div class="big">${rvd ? ratio(rv, rvd) + '%' : '—'}</div><div class="bar lg"><i style="width:${ratio(rv, rvd) || 0}%;background:#c77d1a"></i></div><div class="muted small">${rv}/${rvd} việc đã được quản lý xem xét</div></div></div>`;
  return h;
}
function dashAdmin() {
  const T = DB.tasks, bytes = Object.values(DB.files).reduce((s, f) => s + f.size, 0), dbKB = Math.round(JSON.stringify(DB).length / 1024);
  view(`<div class="page-h"><h2>Quản trị hệ thống</h2></div><div class="cards c4">${statCard('Tài khoản hoạt động', DB.users.filter(u => u.active).length + '/' + DB.users.length, '#/admin?tab=users')}${statCard('Hồ sơ', DB.documents.length, '#/docs')}${statCard('Công việc', T.length, '#/tasks')}${statCard('Dung lượng tệp', fmtSize(bytes), '#/admin?tab=usage')}</div>
  <div class="card pad"><h3>Tình trạng tài nguyên</h3><p>Dữ liệu nghiệp vụ (ước tính): <b>${dbKB} KB</b> · Kho file: <b>${fmtSize(bytes)}</b> (${Object.keys(DB.files).length} tệp). Cập nhật số liệu thật từ trang quản trị dịch vụ tại mục <a href="#/admin?tab=usage">Tài nguyên</a>.</p>
  <p class="muted">Admin được xem chứng từ trong ứng dụng nhưng không có quyền tải lên/tải xuống. Nhật ký hoạt động: <a href="#/admin?tab=audit">xem</a>.</p></div>
  <div class="card pad"><h3>Tài khoản dùng mật khẩu mặc định</h3>${DB.users.filter(u => u.pwDefault).map(u => esc(u.username)).join(', ') || 'Không có'}</div>`);
}

