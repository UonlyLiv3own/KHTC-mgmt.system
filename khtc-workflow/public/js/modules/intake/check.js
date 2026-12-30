'use strict';
ACT.d_check = el => {
  const d = dctx(el), items = docType(d.typeId).checklist;
  modal('Kiểm tra tính hợp lệ — ' + d.code, `<p class="muted">Chỉ PC–VT được kết luận hồ sơ hợp lệ.</p>
  ${items.length ? `<table class="tbl"><thead><tr><th>Thành phần</th><th>Đã có</th><th>Còn thiếu</th></tr></thead><tbody>${items.map((it, i) => `<tr><td>${esc(it)}</td><td><input type="radio" name="ck${i}" value="1"></td><td><input type="radio" name="ck${i}" value="0"></td></tr>`).join('')}</tbody></table>` : '<div class="muted">Loại chứng từ này chưa có danh mục kiểm tra.</div>'}
  <div class="field"><label>Thiếu sót khác</label><input name="other"></div><div class="field"><label>Kết luận *</label><select name="res"><option value="hop_le">Hợp lệ</option><option value="cho_bo_sung">Chờ bổ sung (văn thư trả giấy ngoài hệ thống)</option></select></div><div class="field"><label>Ghi chú</label><input name="note"></div>`, {
    wide: true, onOk: m => {
      if(!isPcvt()||items.some((_,i)=>!m.querySelector(`[name=ck${i}]:checked`)))throw Error('Vui lòng đánh dấu từng thành phần đã kiểm tra.');
      const missing = items.filter((_, i) => (m.querySelector(`[name=ck${i}]:checked`) || {}).value === '0'); if (fv(m, 'other')) missing.push(fv(m, 'other'));
      const res = fv(m, 'res');
      if (res === 'hop_le' && missing.length) throw new Error('Còn thành phần thiếu nên không thể kết luận hợp lệ. Hãy chọn “Chờ bổ sung”.');
      if (res === 'cho_bo_sung' && !missing.length && !fv(m, 'note')) throw new Error('Hãy ghi rõ thiếu sót.');
      reloadDB(); const dd = DB.documents.find(x => x.id === d.id), c = lastCheck(dd);
      if(c.result!=null||dd.checks.length!==d.checks.length)throw Error('Lượt kiểm tra đã thay đổi.');
      c.result = res; c.missing = missing; c.checkedAt = now(); c.note = fv(m, 'note');
      if (res === 'hop_le') { dd.status = 'hop_le'; dd.scan = dd.scan === 'da_scan' ? 'da_scan' : 'cho_scan'; dd.validAt = dd.validAt || now(); } else { dd.status = 'cho_bo_sung'; dd.scan = 'chua_du_dk'; }
      log('Kiểm tra hồ sơ', 'doc', dd.id, `${dd.code}: ${res}`); save(); toast('Đã ghi kết quả kiểm tra', 'ok'); route();
    }
  });
};
ACT.d_supp = el => {
  const d = dctx(el);
  modal('Nhận bổ sung — ' + d.code, `<div class="info">Ghi thêm lượt nhận trên mã cũ; hồ sơ chuyển về kiểm tra lại, kết quả các lần trước được giữ nguyên.</div>${receiptFields({ giver: d.giver, deptId: d.deptId })}<div class="field"><label>Ghi chú</label><input name="note"></div>`, {
    onOk: m => {
      if (!fv(m, 'giver') || !(Number(fv(m, 'sets')) >= 1)) throw new Error('Nhập người giao và số bộ hồ sơ.');
      reloadDB(); const dd = DB.documents.find(x => x.id === d.id);
      checkPaper(m);
      if(dd.status!=='cho_bo_sung'||fv(m,'deptId')!==dd.deptId)throw Error('Kiểm tra trạng thái và phòng ban giao hồ sơ gốc.');
      if(fv(m,'recv')&&new Date(fv(m,'recv')).getTime()+59999<Date.parse(lastCheck(dd).receivedAt))throw Error('Ngày bổ sung trước ngày tiếp nhận.');
      dd.checks.push({ lan: dd.checks.length + 1, receivedAt: fv(m, 'recv') ? new Date(fv(m, 'recv')).toISOString() : now(), giver: fv(m, 'giver'), receiver: ME.id, sets: Number(fv(m, 'sets')), originals: Number(fv(m, 'originals')), copies: Number(fv(m, 'copies')), result: null, missing: [], checkedAt: null, note: fv(m, 'note') });
      dd.status = 'dang_kiem_tra'; dd.holder = ME.id; log('Nhận bổ sung', 'doc', dd.id, dd.code + ' lần ' + dd.checks.length); save(); route();
    }
  });
};
