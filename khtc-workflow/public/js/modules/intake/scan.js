'use strict';
function scanDialog(d, replace) {
  if(!mayScan(d))throw Error('Kiểm tra quyền và người giữ bản chính');
  modal('Tải bản scan — ' + d.code, `<div class="info">Kiểm tra số trang, độ rõ và đúng mã hồ sơ trước khi lưu. Chấp nhận PDF/ảnh, ≤ ${DB.settings.maxFileMB} MB/tệp, ≤ ${DB.settings.maxBatchMB} MB/lượt. Chỉ đánh dấu “Đã scan” sau khi lưu thành công.</div>
  <div class="field"><label>Tệp scan *</label><input type="file" name="files" multiple accept=".pdf,.jpg,.jpeg,.png"></div><div class="field"><label><input type="checkbox" name="checked"> Đủ trang, đúng mã và đọc rõ</label><label>Ghi chú (số trang, phụ lục…)</label><input name="note"></div>`, {
    okText: 'Lưu bản scan', onOk: async m => {
      if(!fv(m,'checked'))throw Error('Xác nhận kiểm tra bản quét trước khi lưu');
      const files = ffiles(m, 'files'); if (!files.length) throw new Error('Hãy chọn tệp scan.');
      const ids = await storeFiles(files, 'scan', d.id, { scan: true, note: fv(m, 'note') });
      reloadDB(); const dd = DB.documents.find(x => x.id === d.id); if(!mayScan(dd))throw Error("Quyền giữ giấy đã thay đổi"); dd.scanFiles.push(...ids); dd.scan = 'da_scan'; dd.scannedAt = now(); dd.waitSince = dd.waitSince || now();
      syncScans(dd);
      log('Tải bản scan', 'doc', dd.id, `${dd.code}: ${ids.length} tệp`); save();
      if (!dd.assigned) notify(mgrIds(), `Hồ sơ mới chờ phân công: ${dd.code}`, '#/queue', 'queue');
      toast('Đã lưu và xác nhận bản scan', 'ok'); route();
    }
  });
}
ACT.d_scan = el => scanDialog(dctx(el));
ACT.d_rescan = el => scanDialog(dctx(el), true);
ACT.d_noscan = el => {
  const d = dctx(el);
  confirmBox(`Giao nội bộ hồ sơ <b>${esc(d.code)}</b> khi chưa scan? Hồ sơ vào hàng chờ phân công với nhãn “Chờ scan”.`, () => {
    reloadDB(); const dd = DB.documents.find(x => x.id === d.id); if(!isPcvt()||!DB.settings.allowUnscannedHandover||dd.status!=='hop_le'||dd.internalNoScan||readyDoc(dd))throw Error('Kiểm tra điều kiện bàn giao chưa scan.'); dd.internalNoScan = true; dd.waitSince = now(); log('Giao nội bộ chưa scan', 'doc', dd.id, dd.code); save(); notify(mgrIds(), `Hồ sơ chờ phân công (chưa scan): ${dd.code}`, '#/queue', 'queue'); route();
  });
};
