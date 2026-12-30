'use strict';
ACT.t_reassign = el => {
  const { id, rev } = tctx(el), t = getT(id);
  modal('Điều chuyển công việc', `<div class="row2"><div class="field"><label>Người phụ trách chính mới *</label><select name="p">${workerOpts(t.primary)}</select></div>
  <div class="field"><label>Phối hợp 1 (tối đa 2)</label><select name="c1">${workerOpts(t.coops[0] || '', '— Không —')}</select></div></div>
  <div class="field"><label>Phối hợp 2</label><select name="c2">${workerOpts(t.coops[1] || '', '— Không —')}</select></div>
  <div class="field"><label>Lý do (bắt buộc) *</label><input name="reason" placeholder="Nghỉ phép, đi công tác, quá tải, đổi người phụ trách dự án…"></div>
  <p class="muted small">Lịch sử xử lý, thời hạn và tài liệu được giữ nguyên.</p>`, {
    onOk: m => {
      const p = fv(m, 'p'), c = [fv(m, 'c1'), fv(m, 'c2')].filter(Boolean).filter(x => x !== p); if (!fv(m, 'reason')) throw new Error('Phải ghi lý do điều chuyển.');
      mutate(id, rev, t => {
        if(!p||new Set(c).size!==c.length||[fv(m,'c1'),fv(m,'c2')].includes(p))throw Error('Không được trùng người');
        const old = t.primary; t.primary = p; t.coops = [...new Set(c)]; if (t.transferReq) t.transferReq.status = 'xong';
        if (['da_tiep_nhan', 'dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung'].includes(t.status) && old !== p) t.status = 'cho_tiep_nhan';
        hist(t, 'Điều chuyển', `${uShort(old)} → ${uShort(p)}. Lý do: ${fv(m, 'reason')}`); notify([p, old, ...t.coops], `Công việc được điều chuyển: ${t.title}`, '#/tasks/' + t.id, t.priority==='khan'?'urgent':'task');
      }); log('Điều chuyển việc', 'task', id); afterT('Đã điều chuyển');
    }
  });
};
ACT.t_editdl = el => {
  const { id, rev } = tctx(el);
  modal('Sửa thời hạn', `<div class="field"><label>Hạn mới (để trống = không thời hạn)</label><input type="datetime-local" name="nd"></div><div class="field"><label>Lý do *</label><input name="reason"></div>`, {
    onOk: m => { if (!fv(m, 'reason')) throw new Error('Mọi thay đổi hạn phải ghi lý do.'); mutate(id, rev, t => { const o = t.deadline; t.deadline = fv(m, 'nd') ? new Date(fv(m, 'nd')).toISOString() : null; hist(t, 'Sửa hạn', `${fmtDT(o)} → ${fmtDT(t.deadline)}. ${fv(m, 'reason')}`); notify([t.primary], `Thay đổi hạn: ${t.title}`, '#/tasks/' + t.id); }); afterT('Đã cập nhật hạn'); }
  });
};
ACT.t_pause = el => { const { id, rev } = tctx(el); modal('Tạm dừng công việc', `<div class="field"><label>Lý do *</label><input name="r"></div>`, { onOk: m => { if (!fv(m, 'r')) throw new Error('Hãy ghi lý do.'); mutate(id, rev, t => { t.prevStatus = t.status; t.status = 'tam_dung'; hist(t, 'Tạm dừng', fv(m, 'r')); notify([t.primary], `Công việc tạm dừng: ${t.title}`, '#/tasks/' + t.id); }); afterT('Đã tạm dừng'); } }); };
ACT.t_resume = el => { const { id, rev } = tctx(el); mutate(id, rev, t => { t.status = t.prevStatus || 'dang_xu_ly'; hist(t, 'Tiếp tục'); notify([t.primary], `Công việc tiếp tục: ${t.title}`, '#/tasks/' + t.id); }); afterT('Đã tiếp tục'); };
ACT.t_cancel = el => { const { id, rev } = tctx(el); modal('Hủy công việc', `<p class="muted">Công việc và lịch sử vẫn được lưu để đối chiếu; không xóa dữ liệu.</p><div class="field"><label>Lý do *</label><input name="r"></div>`, { okText: 'Hủy việc', onOk: m => { if (!fv(m, 'r')) throw new Error('Hãy ghi lý do.'); mutate(id, rev, t => { t.prevStatus = t.status; t.status = 'da_huy'; hist(t, 'Hủy việc', fv(m, 'r')); notify([t.primary], `Công việc bị hủy: ${t.title}`, '#/tasks/' + t.id); }); log('Hủy việc', 'task', id, fv(m, 'r')); afterT('Đã hủy'); } }); };
ACT.t_restore = el => { const { id, rev } = tctx(el); mutate(id, rev, t => { t.status = t.prevStatus && t.prevStatus !== 'da_huy' ? t.prevStatus : 'dang_xu_ly'; hist(t, 'Khôi phục'); }); afterT('Đã khôi phục'); };
ACT.t_reopen = el => { const { id, rev } = tctx(el); modal('Mở lại công việc đã hoàn thành', `<div class="field"><label>Lý do mở lại *</label><input name="r"></div>`, { onOk: m => { if (!fv(m, 'r')) throw new Error('Phải ghi lý do mở lại.'); mutate(id, rev, t => { t.status = 'dang_xu_ly'; t.round++; t.approvedAt = null; t.late = false; hist(t, 'Mở lại', fv(m, 'r')); notify([t.primary], `Công việc được mở lại: ${t.title}`, '#/tasks/' + t.id); }); log('Mở lại việc', 'task', id, fv(m, 'r')); afterT('Đã mở lại'); } }); };
ACT.t_subtask = el => { const { id } = tctx(el), t = getT(id); taskForm({ parentId: id, docId: t.docId, projectId: t.projectId }); };
