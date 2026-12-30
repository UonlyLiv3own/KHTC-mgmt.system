'use strict';
ACT.t_approve = el => {
  const { id, rev } = tctx(el);
  modal('Phê duyệt kết quả', `<div class="field"><label>Nhận xét (không bắt buộc)</label><textarea name="fb" rows="2"></textarea></div>`, {
    okText: 'Phê duyệt', onOk: m => {
      mutate(id, rev, t => {
        requireReview(t);
        const r = t.results[t.results.length - 1]; r.decision = 'dat'; r.decidedBy = ME.id; r.decidedAt = now(); r.feedback = fv(m, 'fb');
        for(const e of t.extensions.filter(e=>e.status==='cho')){
          Object.assign(e,{status:'tu_choi',decidedBy:ME.id,decidedAt:now(),note:'Đóng do công việc đã được duyệt.'});
        }
        t.status = 'hoan_thanh'; t.approvedAt = now(); t.progress = 100; t.late = !!r.late;
        hist(t, 'Phê duyệt', `Vòng ${t.round}${t.late ? ' – hoàn thành trễ hạn' : ''}`); notify([t.primary, ...t.coops], `Công việc đã được phê duyệt: ${t.title}`, '#/tasks/' + t.id);
      }); log('Phê duyệt', 'task', id); afterT('Đã phê duyệt');
    }
  });
};
ACT.t_rework = el => {
  const { id, rev } = tctx(el), def = addWorkdays(new Date(), DB.settings.reworkDays);
  modal('Yêu cầu làm lại', `<div class="field"><label>Nội dung chưa đạt / yêu cầu điều chỉnh *</label><textarea name="fb" rows="3"></textarea></div>
  <div class="row2"><div class="field"><label>Hạn mới (mặc định +${DB.settings.reworkDays} ngày làm việc)</label><input type="datetime-local" name="nd" value="${ymd(def)}T${pad(def.getHours())}:00"></div>
  <div class="field"><label>Mức ưu tiên</label><select name="pr">${opts(Object.entries(PRIO), getT(id).priority)}</select></div></div>`, {
    okText: 'Trả về làm lại', onOk: m => {
      if (!fv(m, 'fb')) throw new Error('Bắt buộc nêu nội dung chưa đạt.');
      mutate(id, rev, t => {
        requireReview(t);if(fv(m,'nd')&&!(new Date(fv(m,'nd'))>new Date()))throw Error('Hạn làm lại phải ở tương lai');
        const r = t.results[t.results.length - 1]; r.decision = 'lam_lai'; r.decidedBy = ME.id; r.decidedAt = now(); r.feedback = fv(m, 'fb');
        t.status = 'lam_lai'; t.round++; t.priority = fv(m, 'pr'); t.deadline = fv(m, 'nd') ? new Date(fv(m, 'nd')).toISOString() : def.toISOString(); t.progress = 50;
        hist(t, 'Yêu cầu làm lại', `Vòng ${t.round}, hạn mới ${fmtDT(t.deadline)} – ${fv(m, 'fb')}`); notify([t.primary], `Yêu cầu làm lại: ${t.title}`, '#/tasks/' + t.id, t.priority==='khan'?'urgent':'task');
      }); afterT('Đã trả về làm lại');
    }
  });
};
