'use strict';
function avatar(id, size) {
  const u = userById(id); size = size || 32; if (!u) return '';
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px`;
  if (/^data:image\/(jpeg|png|webp);base64,/.test(u.avatar)) return `<img class="av" style="${st}" src="${esc(u.avatar)}" alt="">`;
  const name = (u.nick || u.username).trim().split(/\s+/), ini = (name.length > 1 ? name[name.length - 2][0] + name[name.length - 1][0] : name[0].slice(0, 2)).toUpperCase();
  let h = 0; for (const c of u.username) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<span class="av" style="${st};background:hsl(${h},50%,45%)">${esc(ini)}</span>`;
}
const canPost = () => isAdmin() || ME.role === 'ql';
function bindAvatar() {
  const f = $('#avf'); if (!f) return;
  f.onchange = () => {
    const file = f.files[0]; if (!file) return; if (!file.type.startsWith('image/')) return toast('Hãy chọn tệp ảnh', 'err');
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement('canvas'), S = 160; c.width = c.height = S; const s = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
      reloadDB(); const u = userById(ME.id); u.avatar = c.toDataURL('image/jpeg', 0.85); ME.avatar = u.avatar; save(); log('Đổi avatar', 'user', u.id); URL.revokeObjectURL(url); toast('Đã đổi avatar', 'ok'); route();
    };
    img.onerror = () => {URL.revokeObjectURL(url);toast('Không đọc được ảnh', 'err')}; img.src = url;
  };
}
ACT.delavatar = () => { const u = userById(ME.id); delete u.avatar; ME.avatar = null; save(); route(); };
