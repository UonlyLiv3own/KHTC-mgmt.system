'use strict';
function checkPaper(m){
 if(!isPcvt())throw Error('Chỉ PC–VT được tiếp nhận.');
 const [sets,orig,copies]=['sets','originals','copies'].map(k=>Number(fv(m,k)));
 if(![sets,orig,copies].every(n=>Number.isInteger(n)&&n>=0)||sets<1||orig+copies<1)throw Error('Nhập số bộ nguyên dương và ít nhất một bản chính hoặc bản sao.');
 if(fv(m,'recv')&&new Date(fv(m,'recv'))>new Date())throw Error('Giờ nhận không thể ở tương lai.');
}
function receiptFields(d) {
  d = d || {};
  return `<div class="row2"><div class="field"><label>Phòng ban giao *</label><select name="deptId">${opts(DB.departments.map(x => [x.id, x.name]), d.deptId, '— Chọn —')}</select></div>
  <div class="field"><label>Họ tên người giao *</label><input name="giver" value="${esc(d.giver || '')}"></div></div>
  <div class="row2"><div class="field"><label>Số bộ hồ sơ * (mỗi lượt nhận giấy)</label><input type="number" min="1" name="sets" value="${d.sets || 1}"></div>
  <div class="field"><label>Giờ nhận thực tế</label><input type="datetime-local" name="recv" value="${ymd(new Date())}T${pad(new Date().getHours())}:${pad(new Date().getMinutes())}"></div></div>
  <div class="row2"><div class="field"><label>Bản chính (số lượng)</label><input type="number" min="0" name="originals" value="${d.originals ?? 1}"></div><div class="field"><label>Bản sao (số lượng)</label><input type="number" min="0" name="copies" value="${d.copies ?? 0}"></div></div>`;
}
ACT.newdoc = () => {
  modal('Ghi sổ nhận giấy', `<div class="info">Mã tiếp nhận do hệ thống tự tạo. Bản scan bị khóa cho đến khi hồ sơ được kiểm tra hợp lệ.</div>
  ${receiptFields()}
  <div class="row2"><div class="field"><label>Loại chứng từ *</label><select name="typeId">${opts(DB.docTypes.map(x => [x.id, x.name]), '', '— Chọn —')}</select></div>
  <div class="field"><label>Dự án, công trình</label><select name="projectId">${opts(DB.projects.map(p => [p.id, p.code + ' – ' + p.name]), '', '— Không —')}</select></div></div>
  <div class="row3"><div class="field"><label>Số, ký hiệu chứng từ</label><input name="docNo"></div><div class="field"><label>Ngày chứng từ</label><input type="date" name="docDate"></div><div class="field"><label>Số hợp đồng / quyết định</label><input name="refNo"></div></div>
  <div class="field"><label>Nội dung tóm tắt *</label><textarea name="summary" rows="2"></textarea></div>
  <div class="row3"><div class="field"><label>Giá trị đề nghị thanh toán (đ)</label><input type="number" min="0" name="amount"></div><div class="field"><label>Hạn theo văn bản</label><input type="date" name="legalDeadline"></div><div class="field"><label>Ghi chú</label><input name="note"></div></div>`, {
    draft:'receipt',wide: true, okText: 'Ghi sổ', onOk: m => {
      checkPaper(m);
      if(Number(fv(m,'amount'))<0)throw Error('Giá trị không thể âm.');
      const f = { deptId: fv(m, 'deptId'), giver: fv(m, 'giver'), typeId: fv(m, 'typeId'), summary: fv(m, 'summary'), sets: Number(fv(m, 'sets')), docNo: fv(m, 'docNo'), refNo: fv(m, 'refNo'), amount: fv(m, 'amount') };
      if (!f.deptId || !f.giver || !f.typeId || !f.summary || !(f.sets >= 1)) throw new Error('Hãy nhập đủ các trường bắt buộc (*).');
      const dup = findDuplicates(f);
      if (dup.length && !confirm('⚠ Phát hiện hồ sơ tương tự đã nhận:\n' + dup.join('\n') + '\n\nVẫn tạo hồ sơ mới? (Nếu là nhận bổ sung, hãy mở hồ sơ cũ và dùng "Nhận bổ sung")')) return false;
      reloadDB();
      const d = {
        id: uid('d'), code: newCode('HS'), createdAt: now(), createdBy: ME.id, ...f, docDate: fv(m, 'docDate'), projectId: fv(m, 'projectId'), amount: f.amount, legalDeadline: fv(m, 'legalDeadline'), note: fv(m, 'note'),
        status: 'moi', scan: 'chua_du_dk', internalNoScan: false, assigned: false, waitSince: null, holder: ME.id, scanFiles: [],
        checks: [{ lan: 1, receivedAt: fv(m, 'recv') ? new Date(fv(m, 'recv')).toISOString() : now(), giver: f.giver, receiver: ME.id, sets: f.sets, originals: Number(fv(m, 'originals')), copies: Number(fv(m, 'copies')), result: null, missing: [], checkedAt: null, note: '' }]
      };
      DB.documents.push(d); log('Ghi sổ nhận giấy', 'doc', d.id, d.code); save(); toast('Đã ghi sổ ' + d.code, 'ok'); location.hash = '#/docs/' + d.id;
    }
  });
};

