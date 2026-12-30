'use strict';
/* thực thi thao tác trên công việc: nạp lại DB, kiểm tra phiên bản để tránh ghi đè */
function mutate(id, rev, fn) {
  reloadDB(); const t = DB.tasks.find(x => x.id === id); if (!t) throw new Error('Công việc không tồn tại.');
  if (rev != null && t.rev !== rev) throw new Error('Công việc vừa được người khác cập nhật. Hãy tải lại trang rồi thao tác lại.');
  fn(t); save(); return t;
}
const tctx = el => { const b = el.closest('[data-id]'); return { id: b.dataset.id, rev: Number(b.dataset.rev) }; };
const getT = id => DB.tasks.find(x => x.id === id);
const afterT = msg => { toast(msg, 'ok'); route(); };

ACT.t_accept = el => { const { id, rev } = tctx(el); const t = mutate(id, rev, t => { if(t.status!=='cho_tiep_nhan'||t.primary!==ME.id)throw Error('Không thể tiếp nhận công việc này'); t.status = 'da_tiep_nhan'; t.acceptedAt = now(); hist(t, 'Xác nhận tiếp nhận'); notify([t.assigner], `${uShort(ME.id)} đã tiếp nhận: ${t.title}`, '#/tasks/' + t.id); }); log('Tiếp nhận việc', 'task', id, t.code); afterT('Đã xác nhận tiếp nhận'); };
ACT.t_progress = el => {
  const { id, rev } = tctx(el), t = getT(id);
  modal('Cập nhật tiến độ', `<div class="field"><label>Trạng thái</label><select name="st">${opts(['dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung'].map(k => [k, TASK_ST[k]]), t.status === 'lam_lai' || t.status === 'da_tiep_nhan' ? 'dang_xu_ly' : t.status)}</select></div>
  <div class="field"><label>Tỷ lệ (tùy chọn, dùng cho việc kéo dài nhiều ngày)</label><select name="pc">${opts([0, 25, 50, 75, 90].map(v => [v, v + '%' + { 0: ' – chưa thực hiện', 25: ' – đang thu thập dữ liệu', 50: ' – đang xử lý', 75: ' – đang rà soát', 90: ' – chuẩn bị trình' }[v]]), t.progress)}</select></div>
  <div class="field"><label>Nội dung đã thực hiện *</label><textarea name="note" rows="3"></textarea></div>`, {
    draft:'progress.'+id+'.'+t.round,onOk: m => {
      const note = fv(m, 'note'); if (!note) throw new Error('Hãy nhập nội dung đã thực hiện.');
      mutate(id, rev, t => { t.status = fv(m, 'st'); t.progress = Number(fv(m, 'pc')); if (!t.startedAt) t.startedAt = now(); t.progressLog.push({ at: now(), by: ME.id, status: t.status, pc: t.progress, note }); hist(t, 'Cập nhật tiến độ', `${TASK_ST[t.status]} – ${note}`); });
      afterT('Đã cập nhật tiến độ');
    }
  });
};
