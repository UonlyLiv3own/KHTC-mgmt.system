'use strict';
function view(html) { $('#view').innerHTML = (ME?.pwDefault?'<div class="demoHint">Bản thử · Bạn đang dùng mật khẩu mặc định. <a href="#/account">Đổi mật khẩu</a></div>':'')+html; window.scrollTo(0, 0); }
const NAV = () => {
  const n = [['home','⌂','Trang chủ'],['dashboard', '🏠', 'Tổng quan'], ['docs', '📄', 'Hồ sơ chứng từ']];
  if (isMgr()) n.push(['queue', '⏳', 'Chờ phân công', DB.documents.filter(docWaiting).length]);
  n.push(['tasks', '✅', 'Công việc'], ['calendar', '📅', 'Lịch công việc']);
  if(isMgr()) n.push(['reviews','✔','Phê duyệt',DB.tasks.filter(canDecide).length]);
  if (isMgr()) n.push(['recurring', '🔁', 'Việc định kỳ']);
  if (REPS.some(r => repScope(r[0]))) n.push(['reports', '📊', 'Báo cáo']);
  n.push(['notifications', '🔔', 'Thông báo']);
  if (isAdmin() || (isMgr() && DB.settings.qlViewAudit)) n.push(['audit', '🧾', 'Nhật ký']);
  if (isAdmin()) n.push(['admin', '⚙️', 'Quản trị']);
  n.push(['account', '👤', 'Tài khoản']);
  return n;
};
function renderShell() {
  const cur = (location.hash.slice(2) || 'home').split(/[/?]/)[0];
  $('#side').innerHTML = NAV().map(([k, i, l, c]) => `<a href="#/${k}" class="${(cur === k||cur==='brief'&&k==='reports') ? 'on' : ''}" aria-current="${cur===k?'page':'false'}">${navIcon(k)} <span>${l}</span>${c ? `<em>${c}</em>` : ''}</a>`).join('');
  $('#meinfo').innerHTML = `${avatar(ME.id,34)}<span>${esc(ME.nick||ME.username)}<small>${ROLES[ME.role]}${isMgr() && ME.role !== 'ql' ? ' · ủy quyền QL' : ''}</small></span>`;
  $('#profileMenu').innerHTML=`<div>${avatar(ME.id,60)}<b>${esc(ME.nick||ME.username)}</b><small>${esc(ME.username)} · ${ROLES[ME.role]}</small></div><a href="#/account">Thiết lập tài khoản</a><button data-act="logout">Đăng xuất</button>`;
  const un=inbox().filter(n=>!n.read).length;
  showUrgent();
  const b = $('#bellcnt'); b.hidden = !un; b.textContent = un;
}
function route() {
  if (!ME) return;
  reloadDB(); ME = userById(ME.id); if (!ME || !ME.active) return logout();
  const [path, qs] = (location.hash.slice(1) || '/home').split('?'); const q = Object.fromEntries(new URLSearchParams(qs || '')); const p = path.split('/').filter(Boolean);
  $('#profile').open=false;
  const page = p[0] || 'dashboard'; renderShell(); $('#side').classList.remove('open');
  try {
    if(page==='home'){
      if(q.post)newsFilter='';
      pageHome();
      if(q.post&&document.getElementById){
        const item=document.getElementById('post-'+q.post);
        if(item){item.scrollIntoView({block:'center'});item.classList.add('spotlight')}
        else toast('Bài đăng đã được lưu trữ hoặc không còn hiển thị.');
      }
    }else if (page === 'dashboard') pageDashboard();
    else if (page === 'docs') p[1] ? pageDoc(p[1]) : pageDocs(q);
    else if (page === 'queue') isMgr() ? pageQueue() : denied();
    else if (page === 'tasks') p[1] ? pageTask(p[1]) : pageTasks(q);
    else if(page==='reviews')pageReviews(q);
    else if (page === 'calendar') pageCalendar();
    else if (page === 'recurring') isMgr() ? pageRecurring() : denied();
    else if(page==='search')pageSearch(q);
    else if(page==='brief')pageBrief(q);
    else if (page === 'reports') pageReports(q);
    else if (page === 'notifications') pageNotifications(q);
    else if (page === 'audit') (isAdmin() || (isMgr() && DB.settings.qlViewAudit)) ? pageAudit(q) : denied();
    else if (page === 'admin') isAdmin() ? pageAdmin(q) : denied();
    else if (page === 'account') pageAccount();
    else pageDashboard();
  } catch (e) { console.error(e); view(`<div class="card pad"><h3>Có lỗi khi hiển thị trang</h3><pre>${esc(e.stack || e.message)}</pre></div>`); }
}
const denied = () => view('<div class="card pad">Bạn không có quyền truy cập chức năng này.</div>');

