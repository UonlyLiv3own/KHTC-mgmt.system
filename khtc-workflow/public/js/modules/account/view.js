'use strict';
/* ---- tài khoản cá nhân ---- */
function pageAccount() {
  view(`<div class="page-h"><h2>Thiết lập tài khoản</h2><button class="btn danger" data-act="logout">Đăng xuất</button></div><div class="grid2"><div class="card pad"><h3>Thông tin</h3>  <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">${avatar(ME.id, 72)}<div><label class="btn sm">Đổi avatar<input type="file" id="avf" accept="image/*" hidden></label> ${ME.avatar ? '<button class="btn sm" data-act="delavatar">Xóa avatar</button>' : ''}<div class="muted small">Ảnh được cắt vuông và thu nhỏ tự động.</div></div></div>

  <div class="field"><label>Tên đăng nhập</label><input disabled value="${esc(ME.username)}"></div><div class="field"><label>Vai trò</label><input disabled value="${ROLES[ME.role]}"></div>
  <div class="field"><label>Họ tên hiển thị</label><input id="nick" value="${esc(ME.nick)}"></div><button class="btn pri" data-act="savenick">Lưu</button></div>
  <div class="card pad"><h3>Đổi mật khẩu</h3>${ME.pwDefault ? '<div class="warn">Bạn đang dùng mật khẩu mặc định. Hãy đổi ngay.</div>' : ''}
  <div class="field"><label>Mật khẩu hiện tại</label><input type="password" id="pw0"></div><div class="field"><label>Mật khẩu mới (≥ 6 ký tự)</label><input type="password" id="pw1"></div><div class="field"><label>Nhập lại</label><input type="password" id="pw2"></div><button class="btn pri" data-act="savepw">Đổi mật khẩu</button>
  <p class="muted small">Mật khẩu được băm SHA-256 kèm muối riêng; không lưu dạng văn bản gốc. Quên mật khẩu: nhờ Admin đặt lại.</p></div></div>`);
  bindAvatar();
}
ACT.savenick = () => { const v = $('#nick').value.trim(); if(!v)return toast('Hãy nhập họ tên','err');ME.nick = v; userById(ME.id).nick = v; save(); log('Đổi nickname', 'user', ME.id, v); toast('Đã lưu', 'ok'); renderShell(); };
ACT.savepw = () => {
  const u = userById(ME.id); if (hashPw($('#pw0').value, u.salt) !== u.pw) return toast('Mật khẩu hiện tại không đúng', 'err');
  if(!$('#nick').value.trim()||$('#pw1').value===$('#pw0').value||$('#pw1').value==='123456')return toast('Nhập họ tên và chọn mật khẩu mới khác mặc định','err');
  if ($('#pw1').value.length < 6) return toast('Mật khẩu mới tối thiểu 6 ký tự', 'err'); if ($('#pw1').value !== $('#pw2').value) return toast('Nhập lại không khớp', 'err');
  u.nick=$('#nick').value.trim();u.salt = uid('s'); u.pw = hashPw($('#pw1').value, u.salt); u.pwDefault = false; save(); log('Đổi mật khẩu', 'user', u.id); toast('Đã đổi mật khẩu', 'ok'); location.hash='#/home';route();
};

