'use strict';
ACT.t_extreq = el => {
  const { id, rev } = tctx(el), t = getT(id);
  modal('Đề nghị gia hạn', `<div class="field"><label>Hạn hiện tại</label><input disabled value="${t.deadline ? fmtDT(t.deadline) : 'Không thời hạn'}"></div>
  <div class="row2"><div class="field"><label>Ngày hạn đề xuất *</label><input type="date" name="d" min="${ymd(new Date())}"></div><div class="field"><label>Giờ</label><input type="time" name="tm" value="${pad(DB.settings.defaultDueHour)}:00"></div></div>
  <div class="field"><label>Nguyên nhân *</label><textarea name="reason" rows="3"></textarea></div><div class="field"><label>Tài liệu chứng minh (nếu có)</label><input type="file" name="files" multiple></div>`, {
    draft:'extension.'+id,onOk: async m => {
      if (!fv(m, 'd') || !fv(m, 'reason')) throw new Error('Hãy nhập hạn đề xuất và nguyên nhân.');
      if(t.primary!==ME.id||t.extensions.some(e=>e.status==='cho'))throw Error('Kiểm tra quyền và đề nghị đang chờ.');
      const end=new Date(fv(m,'d')+'T'+(fv(m,'tm')||'22:00'));
      if(!(end>new Date())||(t.deadline&&end<=new Date(t.deadline)))throw Error('Hạn đề xuất phải sau hiện tại và hạn cũ.');
      const ids = await storeFiles(ffiles(m, 'files'), 'ext', id);
      mutate(id, rev, t => { t.extensions.push({ id: uid('e'), at: now(), by: ME.id, oldDeadline: t.deadline, proposed: new Date(fv(m, 'd') + 'T' + (fv(m, 'tm') || '22:00')).toISOString(), reason: fv(m, 'reason'), files: ids, status: 'cho' }); hist(t, 'Đề nghị gia hạn', fv(m, 'reason')); notify(mgrIds(), `Đề nghị gia hạn: ${t.title}`, '#/tasks/' + t.id, 'ext'); });
      afterT('Đã gửi đề nghị gia hạn');
    }
  });
};
ACT.t_extdecide = el => {
  const { id, rev } = tctx(el), t = getT(id), e = t.extensions.find(x => x.status === 'cho');
  modal('Xử lý đề nghị gia hạn', `<p>${esc(uname(e.by))} đề nghị gia hạn đến <b>${fmtDT(e.proposed)}</b>.<br>Lý do: ${esc(e.reason)}</p><div>${fileLinks(e.files)}</div>
  <div class="field"><label>Quyết định</label><select name="dec"><option value="dong_y">Đồng ý theo đề xuất</option><option value="dieu_chinh">Điều chỉnh hạn</option><option value="tu_choi">Từ chối</option></select></div>
  <div class="row2"><div class="field"><label>Hạn mới (khi điều chỉnh)</label><input type="datetime-local" name="nd"></div><div class="field"><label>Ghi chú</label><input name="note"></div></div>`, {
    onOk: m => {
      const dec = fv(m, 'dec'); let nd = null;
      if (dec === 'dieu_chinh') { if (!fv(m, 'nd')) throw new Error('Hãy chọn hạn mới.'); nd = new Date(fv(m, 'nd')).toISOString(); }
      mutate(id, rev, t => {
        const e = t.extensions.find(x => x.status === 'cho'); if(!isMgr()||t.primary===ME.id||!e||isDone(t))throw Error('Đề nghị không còn khả dụng.');
        const end=new Date(dec==='dong_y'?e.proposed:nd);
        if(dec!=='tu_choi'&&(!(end>new Date())||(t.deadline&&end<=new Date(t.deadline))))throw Error('Chọn hạn mới sau hiện tại và hạn cũ.');
        e.status = dec; e.decidedBy = ME.id; e.decidedAt = now(); e.note = fv(m, 'note');
        if (dec !== 'tu_choi') { e.newDeadline = dec === 'dong_y' ? e.proposed : nd; t.deadline = e.newDeadline; t.extCount++; }
        hist(t, 'Xử lý gia hạn', { dong_y: 'Đồng ý', dieu_chinh: 'Điều chỉnh hạn', tu_choi: 'Từ chối' }[dec] + (e.newDeadline ? ' → ' + fmtDT(e.newDeadline) : ''));
        notify([t.primary], `Đề nghị gia hạn đã được xử lý: ${t.title}`, '#/tasks/' + t.id);
      });
      afterT('Đã xử lý gia hạn');
    }
  });
};
ACT.t_trreq = el => {
  const { id, rev } = tctx(el);
  modal('Đề nghị điều chuyển công việc', `<div class="field"><label>Lý do *</label><textarea name="reason" rows="3" placeholder="Nghỉ phép, quá tải, đi công tác…"></textarea></div>`, {
    onOk: m => { if (!fv(m, 'reason')) throw new Error('Hãy nhập lý do.'); mutate(id, rev, t => { t.transferReq = { at: now(), by: ME.id, reason: fv(m, 'reason'), status: 'cho' }; hist(t, 'Đề nghị điều chuyển', fv(m, 'reason')); notify(mgrIds(), `Đề nghị điều chuyển: ${t.title}`, '#/tasks/' + t.id); }); afterT('Đã gửi đề nghị'); }
  });
};
ACT.t_delay = el => {
  const { id, rev } = tctx(el);
  modal('Giải trình nguyên nhân chậm tiến độ', `<div class="field"><label>Nguyên nhân</label><select name="c">${opts(DB.delayCauses.map(c => [c.id, c.group + ' – ' + c.name]), '')}</select></div><div class="field"><label>Nội dung cụ thể</label><textarea name="text" rows="3"></textarea></div>`, {
    onOk: m => { const c = DB.delayCauses.find(x => x.id === fv(m, 'c')); mutate(id, rev, t => { t.delay = { group: c.group, text: c.name + (fv(m, 'text') ? ': ' + fv(m, 'text') : ''), at: now(), by: ME.id, confirmed: false }; hist(t, 'Giải trình chậm', t.delay.text); notify(mgrIds(), `Giải trình chậm tiến độ: ${t.title}`, '#/tasks/' + t.id); }); afterT('Đã gửi giải trình'); }
  });
};
ACT.t_delayconf = el => { const { id, rev } = tctx(el); mutate(id, rev, t => { t.delay.confirmed = true; t.delay.confirmedBy = ME.id; hist(t, 'Xác nhận nguyên nhân chậm', t.delay.text); }); afterT('Đã xác nhận'); };
ACT.t_comment = el => {
  const { id } = tctx(el), txt = $('#cmtext').value.trim(); if (!txt) return;
  const t = mutate(id, null, t => { if(!canSeeTask(t))throw Error("Bạn không còn quyền trao đổi về công việc này."); t.comments.push({ at: now(), by: ME.id, text: txt }); t.lastUpdate = now(); const tags=mentionAlerts(txt,t.title,'#/tasks/'+id,t);notify([t.primary,...t.coops,t.assigner].filter(u=>!tags.includes(u)), `Trao đổi mới: ${t.title}`, '#/tasks/' + t.id); });
  $('#cmtext').closest('.cmform').finishDraft?.();log('Bình luận', 'task', id, t.code); route();
};
ACT.t_part=el=>{
 const {id,rev}=tctx(el);
 modal('Tiến độ phối hợp','<textarea name="note" rows="4"></textarea>',{onOk:m=>{
 const text=fv(m,'note');if(!text)throw Error('Nhập phần việc đã thực hiện');
 mutate(id,rev,t=>{
 if(!t.coops.includes(ME.id)||isDone(t))throw Error('Không còn quyền phối hợp');
 t.progressLog.push({at:now(),by:ME.id,status:t.status,pc:t.progress,note:text,text,progress:t.progress});
 hist(t,'Phối hợp',text);notify([t.primary,t.assigner],'Cập nhật phối hợp: '+t.title,'#/tasks/'+id);
 });route();
 }});
};
