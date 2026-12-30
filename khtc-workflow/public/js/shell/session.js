'use strict';
/* ---- đăng nhập ---- */
function showLogin() {
  $('#app').hidden = true; const el = $('#login'); el.hidden = false;
  el.innerHTML = `<form class="login" id="lf"><h1>KHTC<b>·WorkFlow</b></h1><p>Hệ thống quản lý và theo dõi tiến độ công việc<br>Phòng Kế hoạch – Tài chính</p>
  <div class="field"><label>Tên đăng nhập</label><input name="u" autocomplete="username" autofocus placeholder="Admin, QL, PC-VT, KT01…"></div>
  <div class="field"><label>Mật khẩu</label><input type="password" name="p" autocomplete="current-password"></div><div id="lerr" class="err"></div>
  <button class="btn pri block">Đăng nhập</button><p class="muted small">Mật khẩu mặc định lần đầu: <b>123456</b> — có thể đổi tại mục Tài khoản trong bản thử. Quên mật khẩu: liên hệ Admin.</p></form>`;
  $('#lf').onsubmit = e => {
    e.preventDefault(); reloadDB();
    const norm = s => s.toLowerCase().replace(/[-\s_]/g, ''), un = norm($('#lf [name=u]').value.trim());
    const u = DB.users.find(x => norm(x.username) === un);
    if (!u || !u.active || hashPw($('#lf [name=p]').value, u.salt) !== u.pw) { $('#lerr').textContent = 'Sai tên đăng nhập hoặc mật khẩu (hoặc tài khoản bị khóa).'; return; }
    sessionStorage.setItem('khtc_uid', u.id); ME = u; log('Đăng nhập', 'user', u.id); startApp(true);
  };
}
function logout() { $('#globalQuery').value=''; clearUrgent();shownUrgent.clear(); newsFilter='';repState={id:'01',f:{},card:''};document.querySelectorAll('.modal-bg').forEach(m=>m.remove()); if (ME) log('Đăng xuất', 'user', ME.id); sessionStorage.removeItem('khtc_uid'); ME = null; showLogin(); }
ACT.logout = logout;
ACT.menu = () => $('#side').classList.toggle('open');

function startApp(fresh) {
  $('#login').hidden = true; $('#app').hidden = false;
  reloadDB(); ME = userById(ME.id);
  runJobs();
  if (!location.hash || fresh) location.hash = '#/home';
  route();
}

