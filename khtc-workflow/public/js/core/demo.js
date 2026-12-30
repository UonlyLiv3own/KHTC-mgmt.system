'use strict';
/* ---- dữ liệu mẫu ---- */
function demoPdf(title) {
  const t = `%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 100 Td (DEMO: ${title.replace(/[^\w ]/g, '')}) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  return new Blob([t], { type: 'application/pdf' });
}
async function seedDemo() {
  if (DB.documents.length) return toast('Đã có dữ liệu — dùng hồ sơ trình duyệt thử riêng nếu muốn nạp mẫu.', 'err');
  const U = n => DB.users.find(u => u.username === n).id, save0 = ME; const ql = userById(U('QL')), pc = userById(U('PC-VT'));
  const H = 3600e3, D = 864e5, N = Date.now(), iso = x => new Date(x).toISOString();
  const mkDoc = async (o) => {
    ME = pc; const dt = DB.docTypes[o.type], dep = DB.departments[o.dept];
    const d = { id: uid('d'), code: newCode('HS'), createdAt: iso(N - o.ago * D), createdBy: pc.id, deptId: dep.id, giver: o.giver, typeId: dt.id, summary: o.summary, sets: 1, docNo: o.docNo || '', refNo: o.refNo || '', amount: o.amount || '', docDate: '', projectId: o.prj != null ? DB.projects[o.prj].id : '', legalDeadline: '', note: '', status: 'moi', scan: 'chua_du_dk', internalNoScan: false, assigned: false, waitSince: null, holder: pc.id, scanFiles: [], checks: [{ lan: 1, receivedAt: iso(N - o.ago * D), giver: o.giver, receiver: pc.id, sets: 1, originals: 1, copies: 1, result: null, missing: [], checkedAt: null, note: '' }] };
    DB.documents.push(d);
    if (o.res === 'hop_le') { d.checks[0].result = 'hop_le'; d.checks[0].checkedAt = iso(N - o.ago * D + 2 * H); d.validAt = d.checks[0].checkedAt; d.status = 'hop_le'; d.scan = 'cho_scan'; }
    if (o.res === 'cho_bo_sung') { d.checks[0].result = 'cho_bo_sung'; d.checks[0].checkedAt = iso(N - o.ago * D + 2 * H); d.checks[0].missing = ['Hóa đơn']; d.status = 'cho_bo_sung'; }
    if (o.scan) { const id = uid('f'); await FDB.put(id, demoPdf(d.code)); DB.files[id] = { id, name: d.code + '-scan.pdf', size: 600, type: 'application/pdf', kind: 'scan', ref: d.id, ver: 1, by: pc.id, at: iso(N - o.ago * D + 6 * H), note: '' }; d.scanFiles.push(id); d.scan = 'da_scan'; d.scannedAt = iso(N - o.ago * D + 6 * H); d.waitSince = d.scannedAt; }
    if (o.nosc) { d.internalNoScan = true; d.waitSince = iso(N - 1.5 * D); }
    return d;
  };
  const d1 = await mkDoc({ ago: 9, type: 0, dept: 0, giver: 'Nguyễn Văn Kỹ', summary: 'Thanh toán đợt 3 – Đường vành đai Đông', docNo: 'TT-03/2026', refNo: 'HĐ-12/2026', amount: 1850000000, prj: 0, res: 'hop_le', scan: true });
  const d2 = await mkDoc({ ago: 2, type: 0, dept: 2, giver: 'Trần Thị Ban', summary: 'Thanh toán khối lượng cầu vượt đợt 1', docNo: 'TT-01/2026', refNo: 'HĐ-30/2026', amount: 920000000, prj: 1, res: 'cho_bo_sung' });
  await mkDoc({ ago: 3, type: 1, dept: 3, giver: 'Lê Văn Ban', summary: 'Tạm ứng hợp đồng thi công KDC số 5', docNo: 'TU-07/2026', refNo: 'HĐ-41/2026', amount: 400000000, prj: 2, res: 'hop_le', scan: true });
  await mkDoc({ ago: 2, type: 3, dept: 1, giver: 'Phạm Hành Chính', summary: 'Đề nghị chi mua sắm thiết bị văn phòng', amount: 85000000, res: 'hop_le', nosc: true });
  await mkDoc({ ago: 0.1, type: 2, dept: 0, giver: 'Nguyễn Văn Kỹ', summary: 'Quyết toán hoàn thành gói thầu số 2', docNo: 'QT-02/2026', amount: 12400000000, prj: 0 });
  const d6 = await mkDoc({ ago: 14, type: 3, dept: 4, giver: 'Hoàng Kinh Doanh', summary: 'Đề nghị chi hoa hồng quý III', amount: 56000000, res: 'hop_le', scan: true });
  d1.assigned = d6.assigned = true;
  DB.handovers.push({ id: uid('h'), docId: d1.id, from: pc.id, to: U('KT03'), qty: 1, condition: 'Nguyên vẹn', note: '', requestedAt: iso(N - 8 * D), confirmedAt: iso(N - 8 * D + H), status: 'da' }); d1.holder = U('KT03');
  ME = ql;
  const S = [
    ['Thanh toán RXT', 'KT01', 7, -72, 'dang_xu_ly', 'binh_thuong', 0, d1], ['Đối chiếu Kho bạc', 'KT02', 5, 20, 'dang_xu_ly', 'cao'], ['Thanh toán đợt 3 – Đường vành đai Đông', 'KT03', 8, -30, 'dang_xu_ly', 'khan', 0, d1, 1],
    ['Báo cáo giải ngân tuần', 'KT04', 6, -96, 'hoan_thanh', 'binh_thuong', 0, null], ['Rà soát tồn đọng', 'KT01', 3, null, 'cho_tiep_nhan', 'binh_thuong'], ['Tổng hợp số liệu họp giao ban', 'KT05', 2, 6, 'cho_duyet', 'khan'],
    ['Báo cáo kế hoạch vốn', 'KT02', 10, -30, 'hoan_thanh', 'binh_thuong', 1], ['Lập quyết toán TK 3741', 'KT03', 4, 72, 'lam_lai', 'cao', 0, null, 0, 2], ['Báo cáo đột xuất cho Ban', 'KT06', 1, 3, 'dang_xu_ly', 'khan'],
    ['Tổng hợp chi phí quản lý', 'KT04', 8, null, 'dang_xu_ly', 'binh_thuong'], ['Đối chiếu số liệu quý IV', 'KT05', 12, -200, 'hoan_thanh', 'binh_thuong', 0], ['Kiểm tra số liệu quyết toán', 'KT06', 3, 120, 'da_tiep_nhan', 'binh_thuong'],
    ['Soạn công văn đề nghị bổ sung kế hoạch', 'KT07', 20, null, 'dang_xu_ly', 'binh_thuong'], ['Rà soát chứng từ chi hoa hồng', 'KT08', 0.2, 30, 'cho_tiep_nhan', 'cao', 0, d6], ['Tổng hợp thu chi tháng', 'KT09', 9, -48, 'hoan_thanh', 'binh_thuong', 1, null]
  ];
  S.forEach(([title, un, ago, dl, st, pr, late, doc, , rounds]) => {
    const t = createTask({ title, content: 'Thực hiện theo chỉ đạo của lãnh đạo phòng.', expected: 'Báo cáo / số liệu đối chiếu', primary: U(un), priority: pr, deadline: dl == null ? null : iso(N + dl * H), docId: doc ? doc.id : null, projectId: doc ? doc.projectId : '', assigner: ql.id });
    t.assignedAt = iso(N - ago * D); t.history[0].at = t.assignedAt; t.origDeadline = t.deadline;
    if (st !== 'cho_tiep_nhan') { t.acceptedAt = iso(N - ago * D + H); t.history.push({ at: t.acceptedAt, by: U(un), act: 'Xác nhận tiếp nhận', text: '' }); }
    if (['dang_xu_ly', 'cho_duyet', 'hoan_thanh', 'lam_lai'].includes(st)) { t.startedAt = iso(N - ago * D + 2 * H); t.progress = 50; t.progressLog.push({ at: t.startedAt, by: U(un), status: 'dang_xu_ly', pc: 50, note: 'Đang đối chiếu số liệu' }); }
    t.status = st;
    if (st === 'cho_duyet') { t.submittedAt = iso(N - 3 * H); t.results.push({ round: 1, at: t.submittedAt, by: U(un), files: [], text: 'Đã tổng hợp xong, số liệu khớp với báo cáo kho bạc.', late: false, deadlineAt: t.deadline, decision: null }); t.progress = 90; }
    if (st === 'hoan_thanh') { const sub = N + dl * H + (late ? 20 : -5) * H; t.late = !!late; t.submittedAt = iso(sub); t.approvedAt = iso(sub + 4 * H); t.progress = 100; t.results.push({ round: 1, at: t.submittedAt, by: U(un), files: [], text: 'Đã hoàn thành theo yêu cầu.', late: !!late, deadlineAt: t.deadline, decision: 'dat', decidedBy: ql.id, decidedAt: t.approvedAt, feedback: '' }); }
    if (st === 'lam_lai') { t.round = 2; t.submittedAt = iso(N - 2 * D); t.results.push({ round: 1, at: t.submittedAt, by: U(un), files: [], text: 'Bản đầu.', late: false, decision: 'lam_lai', decidedBy: ql.id, decidedAt: iso(N - 1.5 * D), feedback: 'Yêu cầu điều chỉnh số liệu TK 3741.' }); }
    if (doc && doc.id === d1.id && title === 'Thanh toán RXT') { t.docId = null; t.source = 'truc_tiep'; }
  });
  const kt3 = DB.tasks.find(t => t.title.startsWith('Thanh toán đợt 3')); kt3.delay = { group: 'Khách quan', text: 'Chờ phòng ban bổ sung chứng từ', at: now(), by: kt3.primary, confirmed: false };
  DB.recurring.push({ id: uid('r'), title: 'Báo cáo giải ngân', content: 'Báo cáo giải ngân hằng tuần gửi lãnh đạo', freq: 'tuan', dow: 5, dom: 5, month: 12, primary: U('KT04'), coops: [], priority: 'binh_thuong', active: true, createdBy: ql.id });
  runRecurring();
  DB.posts.push({ id: uid('po'), by: ql.id, at: iso(N - 3 * H), title: 'Giao ban tiến độ và rà soát hồ sơ', body: 'Thời gian: 08:30 thứ Năm.\nNội dung chuẩn bị:\n- Kỹ thuật: nêu nguyên nhân các việc quá hạn.\n- Kế hoạch: cập nhật phiếu trình thẩm định.\n- Tổng hợp: ghi rõ những việc cần lãnh đạo cho ý kiến.', files: [], notice: true, likes: [U('KT01')], comments: [{ id: uid('c'), by: U('KT01'), at: iso(N - 2 * H), text: 'Đã chuẩn bị số liệu phần kỹ thuật.' }] });
  normalizePosts(DB); ME = save0;
  const sample=DB.posts.at(-1);
  notify(sample.audience.filter(id=>id!==sample.by),'Bảng tin · '+sample.title,'#/home?post='+sample.id,'post'); save(); log('Nạp dữ liệu mẫu', 'system', ''); toast('Đã nạp dữ liệu mẫu', 'ok'); route();
}
ACT.seeddemo = () => seedDemo();
