'use strict';
ACT.t_submit = el => {
  const { id, rev } = tctx(el), t = getT(id);
  modal('Trình hoàn thành', `<div class="info">Phải có ít nhất một tệp kết quả hoặc nội dung giải trình. Bản scan đầu vào không thay thế kết quả.</div>
  <div class="field"><label>Tệp kết quả (Word, Excel, PDF… ≤ ${DB.settings.maxFileMB} MB/tệp, ≤ ${DB.settings.maxBatchMB} MB/lượt)</label><input type="file" name="files" multiple></div>
  <div class="field"><label>Nội dung giải trình (bắt buộc nếu không có tệp)</label><textarea name="text" rows="4" placeholder="VD: Đã liên hệ Kho bạc và hoàn tất đối chiếu qua điện thoại lúc 15h30, không phát sinh chênh lệch."></textarea></div>`, {
    draft:'submit.'+id+'.'+t.round,okText: 'Trình kết quả', onOk: async m => {
      const files = ffiles(m, 'files'), text = fv(m, 'text').replace(/\s+/g, ' ').trim();
      if (!files.length && !text) throw new Error('Cần có ít nhất tệp kết quả hoặc nội dung giải trình.');
      const ids = await storeFiles(files, 'result', id);
      mutate(id, rev, t => {
        if(t.primary!==ME.id||!['da_tiep_nhan','dang_xu_ly','cho_phoi_hop','cho_bo_sung','lam_lai'].includes(t.status))throw Error('Không thể trình ở bước này');
        const late = !!t.deadline && new Date() > new Date(t.deadline);
        t.results.push({ round: t.round, at: now(), by: ME.id, files: ids, text, late, deadlineAt: t.deadline, decision: null });
        t.submittedAt=now();t.progress=90;updateReview(t);hist(t,'Nộp kết quả','Vòng '+t.round+' · '+TASK_ST[t.status]);
        if(t.status==='cho_scan')notify([docOf(t)?.holder],'Cần scan bản chính: '+t.title,'#/docs/'+t.docId);
      });
      afterT('Đã lưu kết quả · '+TASK_ST[getT(id).status]);
    }
  });
};
