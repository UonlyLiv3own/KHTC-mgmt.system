'use strict';
/* Khởi động, đăng nhập, bố cục, điều hướng */

document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('#side').classList.remove('open');$('#profile').open=false;}
 if(e.key==='Enter'&&e.target.matches('tr[data-go]'))location.hash=e.target.dataset.go;
});
document.addEventListener('click',e=>{
 if(!e.target.closest('#profile')||e.target.closest('#profileMenu'))$('#profile').open=false;
 if(!e.target.closest('#side,.burger'))$('#side').classList.remove('open');
});
/* ---- sự kiện chung ---- */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a) { const fn = ACT[a.dataset.act]; if (fn) { if (a.tagName === 'A') e.preventDefault(); try { const r = fn(a); if (r && r.catch) r.catch(x => toast(x.message || String(x), 'err')); } catch (x) { toast(x.message || String(x), 'err'); } } return; }
  const g = e.target.closest('[data-go]'); if (g && !e.target.closest('a,button')) location.hash = g.dataset.go;
  if (e.target.closest('a[data-close]')) { const m = e.target.closest('.modal-bg'); if (m) m.remove(); }
});
ACT.openfile = el => openFile(el.dataset.id, false);
ACT.dlfile = el => openFile(el.dataset.id, true);
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.filters') && e.target.tagName === 'INPUT') { const b = e.target.closest('.filters').querySelector('.btn'); if (b) b.click(); } });
setInterval(() => { if (ME && !document.querySelector('.modal-bg')) { reloadDB(); ME=userById(ME.id);if(!ME?.active)return logout();runJobs();renderShell(); } }, 30000);
window.addEventListener('storage', ev => { if (ev.key === LS_KEY && ME && !document.querySelector('.modal-bg')) route(); });

(async function boot() {
  await initDB();
  const sid = sessionStorage.getItem('khtc_uid'); const u = sid && userById(sid);
  if (u && u.active) { ME = u; startApp(false); } else showLogin();
})();
