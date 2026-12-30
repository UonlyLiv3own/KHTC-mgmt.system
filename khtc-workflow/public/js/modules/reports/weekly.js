'use strict';
function weekStats(start) {
  const s = new Date(start); s.setHours(22, 0, 0, 0); const e = new Date(s); e.setDate(s.getDate() + 7); const T = DB.tasks.filter(t => t.status !== 'da_huy');
  const before = T.filter(t => new Date(t.assignedAt) < s && !(t.approvedAt && new Date(t.approvedAt) < s)).length;
  const born = T.filter(t => new Date(t.assignedAt) >= s && new Date(t.assignedAt) < e).length, fin = T.filter(t => t.approvedAt && new Date(t.approvedAt) >= s && new Date(t.approvedAt) < e).length;
  return { from: ymd(s), to: ymd(e), before, born, fin, after: before + born - fin, over: T.filter(QF.qua_han[1]).length, wait: T.filter(QF.cho_duyet[1]).length, docs: DB.documents.filter(d => d.status === 'cho_bo_sung').length };
}
const mondayOf = d => { d = new Date(d); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(0, 0, 0, 0); return d; };
/* Tự tổng hợp báo cáo tuần: mỗi tuần đã kết thúc (22h Chủ nhật) được chụp lại 1 bản */
function startWeek(date=new Date()){
 const day=new Date(date);day.setDate(day.getDate()-day.getDay());day.setHours(22,0,0,0);
 if(day>date)day.setDate(day.getDate()-7);
 return day;
}
function autoWeekly(){
 const end=startWeek(),prev=new Date(end-7*864e5),key=ymd(prev);
 if(!DB.weeklyReports.some(w=>w.from===key)){
  DB.weeklyReports.push({...weekStats(prev),at:now()});notify(mgrIds(),'Đã tổng hợp tuần '+key,'#/reports?id=W');save();
 }
}



function weekHtml() {
  const cur = weekStats(startWeek()), arr = [{ ...cur, at: null, cur: true }, ...DB.weeklyReports.slice().reverse()];
  return arr.map(w => `<div class="card pad"><h4>BÁO CÁO TÌNH HÌNH THỰC HIỆN CÔNG VIỆC TRONG TUẦN · 22h → 22h · ${fmtD(w.from)} – ${fmtD(w.to)} ${w.cur ? badge('đang diễn ra', 'blue') : ''}</h4><table class="tbl"><tbody>
  <tr><td>Tồn đầu tuần</td><td>${w.before} công việc</td></tr><tr><td>Phát sinh trong tuần</td><td>${w.born} công việc</td></tr><tr><td>Đã hoàn thành</td><td>${w.fin} công việc</td></tr>
  <tr><td><b>Tồn cuối tuần</b> (${w.before} + ${w.born} − ${w.fin})</td><td><b>${w.after} công việc</b></td></tr><tr><td>Quá hạn khi tổng hợp</td><td>${w.over}</td></tr><tr><td>Chờ duyệt khi tổng hợp</td><td>${w.wait}</td></tr><tr><td>Hồ sơ chờ bổ sung khi tổng hợp</td><td>${w.docs}</td></tr></tbody></table></div>`).join('');
}

