'use strict';

/* ---- lịch công việc ---- */
let calMonth = new Date(); calMonth.setDate(1);
function pageCalendar() {
  const y = calMonth.getFullYear(), mo = calMonth.getMonth(), first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0);
  const tasks = visibleTasks().filter(t => t.deadline && !['da_huy'].includes(t.status));
  const byDay = {}; tasks.forEach(t => { const k = ymd(t.deadline); (byDay[k] = byDay[k] || []).push(t); });
  let cells = ''; const lead = (first.getDay() + 6) % 7;
  for (let i = 0; i < lead; i++) cells += '<div class="cal-c off"></div>';
  for (let d = 1; d <= last.getDate(); d++) {
    const dt = new Date(y, mo, d), k = ymd(dt), arr = byDay[k] || [];
    cells += `<div class="cal-c ${k === ymd(new Date()) ? 'today' : ''} ${isWorkday(dt) ? '' : 'rest'} ${arr.length >= 5 ? 'busy' : ''}"><div class="cd">${d}${arr.length ? `<span class="cnt">${arr.length}</span>` : ''}</div>
    ${arr.slice(0, 4).map(t => `<a class="chip ${STATE_META[dlState(t)][1]}" href="#/tasks/${t.id}" title="${esc(t.title)}">${isUrgent(t) ? '🔥' : ''}${esc(t.title)}</a>`).join('')}${arr.length > 4 ? `<button class="moreDay" data-act="showDate" data-all="1" data-date="${k}">+${arr.length - 4} việc…</button>` : ''}</div>`;
  }
  const td = ymd(new Date());
  const today = tasks.filter(t => ymd(t.deadline) === td && !isDone(t)).length, tom = tasks.filter(t => ymd(t.deadline) === ymd(new Date(Date.now() + 864e5)) && !isDone(t)).length;
  view(`<div class="page-h"><h2>Lịch công việc</h2><div class="btns"><button class="btn" data-act="calprev">‹</button><b style="margin:0 10px">Tháng ${mo + 1}/${y}</b><button class="btn" data-act="calnext">›</button><button class="btn" data-act="caltoday">Hôm nay</button></div></div>
  <div class="dueRow"><span>Đến hạn</span><button data-act="showDate" data-date="${td}">Hôm nay <b>${today}</b></button><button data-act="showDate" data-date="${ymd(new Date(Date.now()+864e5))}">Ngày mai <b>${tom}</b></button></div>
  <div class="cal"><div class="cal-h">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<div>${d}</div>`).join('')}</div><div class="cal-g">${cells}</div></div><p class="muted small">Ô đậm: ngày có từ 5 việc đến hạn trở lên. Ô xám: ngày nghỉ/lễ.</p>`);
}
ACT.showDate=el=>{
 const day=el.dataset.date;
 const list=visibleTasks().filter(t=>t.deadline&&ymd(t.deadline)===day&&t.status!=='da_huy'&&(el.dataset.all||!isDone(t))).sort((a,b)=>a.deadline.localeCompare(b.deadline));
 modal('Đến hạn ngày '+fmtD(day),list.map(t=>`<a data-close class="item" href="#/tasks/${t.id}"><b>${esc(t.title)}</b><small>${fmtDT(t.deadline)} · ${esc(uname(t.primary))}</small></a>`).join('')||'Không có công việc đến hạn.',{noOk:true});
};
ACT.calprev = () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); pageCalendar(); };
ACT.calnext = () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); pageCalendar(); };
ACT.caltoday = () => { calMonth = new Date(); calMonth.setDate(1); pageCalendar(); };

/* ---- công việc định kỳ ---- */
