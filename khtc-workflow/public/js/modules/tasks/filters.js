'use strict';
function applyTaskFilters(list, q) {
  if (q.f && QF[q.f]) list = list.filter(QF[q.f][1]);
  if(q.member)list=list.filter(t=>involved(t,q.member));
  if (q.u) list = list.filter(t => t.primary===q.u);
  if (q.st) list = list.filter(t => t.status === q.st);
  if (q.state) list = list.filter(t => dlState(t) === q.state);
  if (q.prj) list = list.filter(t => t.projectId === q.prj);
  if (q.prio) list = list.filter(t => t.priority === q.prio);
  if (q.src) list = list.filter(t => t.source === q.src);
  if (q.from) list = list.filter(t => ymd(t.assignedAt) >= q.from);
  if (q.to) list = list.filter(t => ymd(t.assignedAt) <= q.to);
  if (q.q) { const k = q.q.toLowerCase(); list = list.filter(t => [t.code, t.title, t.content, uname(t.primary)].join(' ').toLowerCase().includes(k)); }
  return list;
}
