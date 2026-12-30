'use strict';
/* ---------- lưu trữ ---------- */
function save() { localStorage.setItem(LS_KEY, JSON.stringify(DB)); }
function reloadDB() { const s = localStorage.getItem(LS_KEY); if (s) DB = JSON.parse(s); }
function seedDB() {
  const mk = (username, role, nick) => { const salt = uid('s'); return { id: uid('u'), username, role, nick: nick || '', active: true, salt, pw: hashPw('123456', salt), pwDefault: true }; };
  const users = [mk('Admin', 'admin', 'Quản trị hệ thống'), mk('QL', 'ql', 'Lãnh đạo phòng'), mk('PC-VT', 'pcvt', 'Pháp chế – Văn thư')];
  for (let i = 1; i <= 11; i++) users.push(mk('KT' + pad(i), 'cb'));
  return {
    version: 2, posts: [], users,
    departments: ['Phòng Kỹ thuật', 'Phòng Tổ chức – Hành chính', 'Ban QLDA 1', 'Ban QLDA 2', 'Phòng Kinh doanh'].map(n => ({ id: uid('d'), name: n })),
    projects: [['DA-001', 'Đường vành đai phía Đông'], ['DA-002', 'Cầu vượt sông Hồng'], ['DA-003', 'Khu dân cư số 5']].map(([c, n]) => ({ id: uid('p'), code: c, name: n })),
    docTypes: [
      { id: uid('dt'), name: 'Hồ sơ thanh toán xây dựng', checklist: ['Giấy đề nghị thanh toán', 'Hợp đồng', 'Phụ lục hợp đồng', 'Biên bản nghiệm thu', 'Hóa đơn', 'Bảng xác định giá trị thanh toán'] },
      { id: uid('dt'), name: 'Hồ sơ tạm ứng', checklist: ['Giấy đề nghị tạm ứng', 'Hợp đồng', 'Bảo lãnh tạm ứng', 'Dự toán'] },
      { id: uid('dt'), name: 'Hồ sơ quyết toán', checklist: ['Báo cáo quyết toán', 'Biên bản nghiệm thu hoàn thành', 'Hồ sơ hoàn công'] },
      { id: uid('dt'), name: 'Đề nghị chi', checklist: ['Tờ trình', 'Dự toán được duyệt', 'Chứng từ liên quan'] },
      { id: uid('dt'), name: 'Chứng từ khác', checklist: [] }
    ],
    delayCauses: [['Khách quan', 'Chờ phòng ban bổ sung chứng từ'], ['Khách quan', 'Chờ chủ đầu tư cung cấp thông tin'], ['Khách quan', 'Chờ phản hồi của Kho bạc'], ['Khách quan', 'Chờ lãnh đạo phê duyệt'], ['Khách quan', 'Chờ điều chỉnh quyết định'], ['Nội bộ', 'Khối lượng công việc quá tải'], ['Chủ quan', 'Chưa chủ động thực hiện'], ['Chủ quan', 'Sai sót phải thực hiện lại'], ['Khác', 'Khác (nhập nội dung cụ thể)']].map(([g, n]) => ({ id: uid('c'), group: g, name: n })),
    holidays: ['2027-01-01', '2027-04-30', '2027-05-01', '2027-09-02'].map(d => ({ id: uid('h'), date: d, name: 'Ngày lễ' })),
    documents: [], handovers: [], tasks: [], recurring: [], notifications: [], audit: [], files: {}, delegations: [], weeklyReports: [], usage: [],
    settings: { endWorkHour: 22, defaultDueHour: 22, reworkDays: 3, soonDays: 3, remindUnlimitedDay: 'T2', allowUnscannedHandover: true, maxFileMB: 15, maxBatchMB: 200, docSeq: 0, taskSeq: 0, qlViewAudit: false, adminReportAccess: false, warnWaitAssignDays: 1, warnWaitApproveDays: 2 }
  };
}
async function initDB() {
  const s = localStorage.getItem(LS_KEY);
  DB = s ? JSON.parse(s) : seedDB();
  if(DB.version===1){
    DB.version=2; DB.settings={endWorkHour:22,soonDays:3,qlViewAudit:false,adminReportAccess:false,...DB.settings};
    for(const t of DB.tasks) if(t.status==='cho_duyet'&&t.docId&&!readyDoc(docOf(t))) t.status='cho_scan';
  }
  normalizePosts(DB); save();
}

