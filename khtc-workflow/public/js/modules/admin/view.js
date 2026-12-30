'use strict';
let admTab = 'users';
function pageAdmin(q) {
  if (q.tab) admTab = q.tab;
  const tabs = [['users', 'Tài khoản'], ['catalog', 'Danh mục'], ['settings', 'Cấu hình'], ['deleg', 'Ủy quyền tạm thời'], ['usage', 'Tài nguyên'], ['backup', 'Bản lưu & dữ liệu mẫu']];
  if(admTab==='audit'){admTab='users';location.hash='#/audit';return}
  let b = '';
  if (admTab === 'users') b = `<div class="btns" style="margin-bottom:10px"><button class="btn pri" data-act="adduser">＋ Thêm tài khoản</button></div><div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tên đăng nhập</th><th>Nickname / tên thật</th><th>Vai trò</th><th>Trạng thái</th><th>Mật khẩu</th><th></th></tr></thead><tbody>
   ${DB.users.map(u => `<tr><td><b>${esc(u.username)}</b></td><td>${esc(u.nick || '—')}</td><td>${ROLES[u.role]}</td><td>${u.active ? badge('Hoạt động', 'green') : badge('Khóa', 'gray')}</td><td>${u.pwDefault ? badge('Mặc định', 'yellow') : 'Đã đổi'}</td><td data-id="${u.id}"><button class="btn sm" data-act="edituser">Sửa</button> <button class="btn sm" data-act="resetpw">Đặt lại MK</button></td></tr>`).join('')}</tbody></table></div></div>
   <p class="muted small">Chỉ định duy nhất một PC–VT đang hoạt động. Tên đăng nhập mặc định: Admin, QL, PC-VT, KT01…KT11; mật khẩu mặc định 123456.</p>`;
  else if (admTab === 'catalog') b = catalogHtml();
  else if (admTab === 'settings') { const s = DB.settings; b = `<div class="card pad" style="max-width:720px"><div class="row2">
   ${[['endWorkHour', 'Giờ kết thúc làm việc (cho việc khẩn “trong ngày”)'], ['defaultDueHour', 'Giờ hết hạn mặc định của ngày đến hạn'], ['reworkDays', 'Hạn làm lại mặc định (ngày làm việc)'], ['soonDays', 'Cảnh báo “sắp đến hạn” trước (ngày làm việc)'], ['warnWaitAssignDays', 'Nhắc: hồ sơ chờ phân công quá (ngày)'], ['warnWaitApproveDays', 'Nhắc: chưa phê duyệt quá (ngày)'], ['maxFileMB', 'Dung lượng tối đa mỗi tệp (MB)'], ['maxBatchMB', 'Tối đa mỗi lượt tải lên/xuống (MB)']].map(([k, l]) => `<div class="field"><label>${l}</label><input type="number" data-set="${k}" value="${s[k]}"></div>`).join('')}</div>
   ${[['enableDelegation','Cho phép ủy quyền khi đã có chấp thuận'],['allowUnscannedHandover', 'Cho phép giao nội bộ khi chưa scan (ngoại lệ)'], ['qlViewAudit', 'Cho phép Quản lý xem nhật ký hoạt động'], ['adminReportAccess', 'Cho phép Admin xem báo cáo (chỉ đọc)']].map(([k, l]) => `<label class="chk"><input type="checkbox" data-setb="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`).join('')}
   <p><button class="btn pri" data-act="saveset">Lưu cấu hình</button></p><p class="muted small">Múi giờ: Việt Nam (UTC+7). Nhắc việc không thời hạn: thứ Hai hằng tuần.</p></div>`; }
  else if (admTab === 'deleg') {
    b = `<div class="card pad"><div class="info">Khi lãnh đạo vắng, Admin cấp quyền quản lý tạm thời cho một cán bộ; hệ thống tự thu hồi khi hết thời hạn và giữ lịch sử.</div><div class="row3"><div class="field"><label>Cán bộ</label><select id="dl_u">${userOpts(DB.users.filter(u => u.active && u.role === 'cb'), '')}</select></div><div class="field"><label>Từ</label><input type="datetime-local" id="dl_f" value="${ymd(new Date())}T08:00"></div><div class="field"><label>Đến</label><input type="datetime-local" id="dl_t"></div></div><button class="btn pri" data-act="adddeleg">Cấp quyền</button></div>
    <div class="card"><table class="tbl"><thead><tr><th>Cán bộ</th><th>Từ</th><th>Đến</th><th>Trạng thái</th><th></th></tr></thead><tbody>${DB.delegations.slice().reverse().map(d => { const act = !d.revoked && new Date(d.from) <= new Date() && new Date(d.to) >= new Date(); return `<tr><td>${esc(uname(d.userId))}</td><td>${fmtDT(d.from)}</td><td>${fmtDT(d.to)}</td><td>${d.revoked ? badge('Đã thu hồi', 'gray') : act ? badge('Đang hiệu lực', 'green') : new Date(d.to) < new Date() ? badge('Hết hạn', 'gray') : badge('Chưa tới', 'blue')}</td><td>${!d.revoked && new Date(d.to) >= new Date() ? `<button class="btn sm" data-act="revoke" data-id="${d.id}">Thu hồi</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">Chưa có ủy quyền</td></tr>'}</tbody></table></div>`;
  } else if (admTab === 'usage') b = usageHtml();
  else if(admTab==='backup') b=`<div class="card pad"><h3>Bản lưu thử nghiệm</h3><div class="btns"><button class="btn" data-act="checkpoint">Tạo bản lưu cục bộ</button><button class="btn" data-act="restoreCheckpoint">Khôi phục bản lưu</button></div><p>Bản lưu gồm dữ liệu và tệp trên cùng trình duyệt. Không thay thế sao lưu độc lập.</p>Không dùng hồ sơ thật. Dữ liệu chỉ nằm trong hồ sơ trình duyệt này. Không xóa dữ liệu trình duyệt khi cần giữ bản thử.</div>
   <div class="card pad"><h3>Dữ liệu mẫu</h3><p>Nạp hồ sơ, công việc giả định để thử đủ bốn vai trò (không dùng cho dữ liệu thật).</p><button class="btn pri" data-act="seeddemo">Nạp dữ liệu mẫu</button></div>`;
  view(`<div class="page-h"><h2>Quản trị</h2></div><div class="tabs">${tabs.map(t => `<a class="${admTab === t[0] ? 'on' : ''}" data-act="admtab" data-t="${t[0]}">${t[1]}</a>`).join('')}</div>${b}`);

}
ACT.admtab = el => { admTab = el.dataset.t; location.hash = '#/admin?tab=' + admTab; if (location.hash === '#/admin?tab=' + admTab) route(); };

const userForm = u => `<div class="row2"><div class="field"><label>Tên đăng nhập *</label><input name="un" value="${esc(u ? u.username : '')}" ${u ? 'disabled' : ''}></div><div class="field"><label>Nickname</label><input name="nick" value="${esc(u ? u.nick : '')}"></div></div>
 <div class="row2"><div class="field"><label>Vai trò</label><select name="role">${opts(Object.entries(ROLES), u ? u.role : 'cb')}</select></div><div class="field"><label>Trạng thái</label><select name="act">${opts([['1', 'Hoạt động'], ['0', 'Khóa']], u && !u.active ? '0' : '1')}</select></div></div>`;
ACT.adduser = () => modal('Thêm tài khoản', userForm(), { onOk: m => { const un = fv(m, 'un'); if (!un) throw new Error('Nhập tên đăng nhập'); if (DB.users.some(u => u.username.toLowerCase() === un.toLowerCase())) throw new Error('Tên đăng nhập đã tồn tại'); const salt = uid('s'); DB.users.push({ id: uid('u'), username: un, role: fv(m, 'role'), nick: fv(m, 'nick'), active: fv(m, 'act') === '1', salt, pw: hashPw('123456', salt), pwDefault: true }); save(); log('Thêm tài khoản', 'user', '', un); route(); } });
ACT.edituser = el => {
  const u = userById(el.closest('[data-id]').dataset.id);
  modal('Sửa tài khoản ' + u.username, userForm(u), {
    onOk: m => {
      const role = fv(m, 'role'), act = fv(m, 'act') === '1';
      if (role === 'pcvt' && act && DB.users.some(x => x.id !== u.id && x.role === 'pcvt' && x.active)) throw new Error('Chỉ được chỉ định duy nhất một PC–VT đang hoạt động. Hãy khóa hoặc đổi vai trò PC–VT hiện tại trước.');
      if (u.id === ME.id && (role !== u.role || !act)) throw new Error('Không thể tự đổi vai trò hoặc khóa chính mình.');
      const before = u.role; u.nick = fv(m, 'nick'); u.role = role; u.active = act; save(); log('Sửa tài khoản', 'user', u.id, `${u.username}: ${ROLES[before]} → ${ROLES[role]}, ${act ? 'hoạt động' : 'khóa'}`); route();
    }
  });
};
ACT.resetpw = el => { const u = userById(el.closest('[data-id]').dataset.id); confirmBox(`Đặt lại mật khẩu <b>${esc(u.username)}</b> về 123456?`, () => { u.salt = uid('s'); u.pw = hashPw('123456', u.salt); u.pwDefault = true; save(); log('Đặt lại mật khẩu', 'user', u.id, u.username); toast('Đã đặt lại', 'ok'); route(); }); };
ACT.saveset = () => { for(const e of $$('[data-set]')){
const k=e.dataset.set,v=Number(e.value),hour=k.endsWith('Hour');
if(!Number.isInteger(v)||v<1||v>(hour?23:k==='maxFileMB'?15:k==='maxBatchMB'?200:365))return toast('Thông số ngoài giới hạn: '+k,'err');
} $$('[data-set]').forEach(e => DB.settings[e.dataset.set] = Number(e.value)); $$('[data-setb]').forEach(e => DB.settings[e.dataset.setb] = e.checked); save(); log('Đổi cấu hình', 'settings', ''); toast('Đã lưu cấu hình', 'ok'); };
ACT.adddeleg = () => { if(!DB.settings.enableDelegation)return toast('Cần bật ủy quyền ở Cấu hình sau khi được chấp thuận','err');if(new Date($('#dl_t').value)<=new Date())return toast('Kiểm tra thời hạn','err');if (!$('#dl_t').value) return toast('Chọn thời điểm kết thúc', 'err'); DB.delegations.push({ id: uid('g'), userId: $('#dl_u').value, from: new Date($('#dl_f').value).toISOString(), to: new Date($('#dl_t').value).toISOString(), by: ME.id }); save(); log('Cấp ủy quyền', 'user', $('#dl_u').value); route(); };
ACT.revoke = el => { DB.delegations.find(d => d.id === el.dataset.id).revoked = true; save(); log('Thu hồi ủy quyền', 'user', ''); route(); };

