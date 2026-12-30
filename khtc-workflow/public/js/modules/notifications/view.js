'use strict';
function inbox(){
 return DB.notifications.filter(n=>n.to===ME.id && !(n.kind==='task'&&n.text.startsWith('Bạn có công việc mới:')&&!DB.tasks.some(t=>n.link==='#/tasks/'+t.id&&t.priority==='khan')))
 .sort((a,b)=>b.at.localeCompare(a.at));
}
function lateItems(){
 return visibleTasks().filter(QF.qua_han[1]).sort((a,b)=>a.deadline.localeCompare(b.deadline));
}
function pageNotifications(q={}){
 const list=inbox(),late=lateItems(),un=list.filter(n=>!n.read).length;
 const tabs=[['all','Tất cả',list.length],['late','Trễ hạn',late.length],['unread','Chưa đọc',un],['read','Đã đọc',list.length-un]];
 const tab=tabs.some(t=>t[0]===q.tab)?q.tab:'all';
 const rows=list.filter(n=>tab==='all'||(tab==='read'?n.read:!n.read));
 view(`<div class="page-h"><h2>Thông báo</h2><button class="btn" data-act="readall" ${un?'':'disabled'}>Đánh dấu tất cả đã đọc</button></div>
 <nav class="inTabs">${tabs.map(([k,l,c])=>`<a class="${tab===k?'selected':''}" href="#/notifications?tab=${k}">${l} <b>${c}</b></a>`).join('')}</nav>
 ${(tab==='late'||(tab==='all'&&late.length))?`<section class="card pad lateBox"><h3>Trễ hạn · ${late.length} việc chưa hoàn thành</h3>${late.map(t=>`<a class="item" href="#/tasks/${t.id}"><b>${esc(t.title)}</b><small>${esc(uname(t.primary))} · Hạn ${fmtDT(t.deadline)}</small></a>`).join('')||'Không có việc trễ hạn.'}</section>`:''}
 ${tab==='late'?'':`<section class="card pad"><h3>Hộp tin · ${rows.length}</h3>${rows.map(n=>`<a class="item ${n.read?'':'newItem'}" data-id="${n.id}" data-act="readn" href="${esc(n.link||'#/notifications')}"><b>${esc(n.text)}</b><small>${fmtDT(n.at)} · ${n.read?'Đã đọc':'Chưa đọc'}</small></a>`).join('')||'Chưa có thông báo trong mục này.'}</section>`}`);
}
ACT.readall=()=>{reloadDB();inbox().forEach(n=>n.read=true);save();route()};
ACT.readn=el=>{
 reloadDB();const n=inbox().find(n=>n.id===el.dataset.id);if(!n)return;
 n.read=true;save();clearUrgent();
 if(n.link?.startsWith('#/home'))newsFilter='';
 if(n.link&&location.hash!==n.link)location.hash=n.link;else route();
};
let alertTimer;
const shownUrgent=new Set();
function clearUrgent(){
 if(typeof clearTimeout==='function')clearTimeout(alertTimer);
 const box=document.querySelector('#urgentBox');if(box)box.hidden=true;
}
function showUrgent(){
 if(!document.createElement||document.querySelector('.modal-bg'))return;
 const box=$('#urgentBox');
 const urgent=inbox().filter(n=>!n.read&&ymd(n.at)===ymd(new Date())&&
  (n.kind==='urgent'||(n.kind==='task'&&n.text.startsWith('Bạn có công việc mới:')))&&
  DB.tasks.some(t=>n.link==='#/tasks/'+t.id&&isUrgent(t)&&involved(t,ME.id)));
 if(!box.hidden&&urgent.some(n=>n.id===box.dataset.current))return;
 clearUrgent();
 const n=urgent.find(x=>!shownUrgent.has(x.id));if(!n)return;
 shownUrgent.add(n.id);box.dataset.current=n.id;
 box.innerHTML=`<button data-act="hideUrgent" aria-label="Đóng">×</button><strong>Việc khẩn · Cần xử lý</strong><a data-act="readn" data-id="${n.id}" href="${esc(n.link)}">${esc(n.text)} →</a>`;
 box.hidden=false;
 alertTimer=setTimeout(ACT.hideUrgent,9000);
}
ACT.hideUrgent=()=>{clearUrgent();if(ME)showUrgent()};
