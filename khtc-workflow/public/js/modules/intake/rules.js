'use strict';
const docType = id => DB.docTypes.find(x => x.id === id) || { name: '—', checklist: [] };
const deptName = id => (DB.departments.find(x => x.id === id) || {}).name || '—';
const lastCheck = d => d.checks[d.checks.length - 1];
function handState(d) {
  const hs = DB.handovers.filter(h => h.docId === d.id);
  if (!hs.length) return 'chua';
  if (hs.some(h => h.status === 'cho_xn')) return 'cho_xn';
  return hs[hs.length - 1].status === 'sai_lech' ? 'sai_lech' : 'da';
}
const docWaiting = d => d.status === 'hop_le' && !d.assigned && (d.scan === 'da_scan' || d.internalNoScan);
const docBadges = d => badge(DOC_ST[d.status], { hop_le: 'green', cho_bo_sung: 'yellow', dang_kiem_tra: 'blue', moi: 'gray' }[d.status]) + ' ' +
  badge(d.scan === 'cho_scan' && d.internalNoScan ? 'Chờ scan (luân chuyển nội bộ)' : SCAN_ST[d.scan], { da_scan: 'green', cho_scan: 'orange', chua_du_dk: 'gray', dang_so_hoa: 'blue' }[d.scan]);

function findDuplicates(f, ignoreId) {
  const out = [];
  DB.documents.forEach(d => {
    if (d.id === ignoreId) return; let why = [];
    if (f.docNo && d.docNo && d.docNo.toLowerCase() === f.docNo.toLowerCase() && d.deptId === f.deptId) why.push('cùng số/ký hiệu & đơn vị giao');
    if (f.refNo && d.refNo && d.refNo.toLowerCase() === f.refNo.toLowerCase()) why.push('cùng số hợp đồng/quyết định');
    if (f.amount && d.amount && Number(d.amount) === Number(f.amount) && d.deptId === f.deptId && d.giver.toLowerCase() === f.giver.toLowerCase()) why.push('cùng số tiền, đơn vị và người giao');
    if (why.length) out.push(`${d.code} (${why.join('; ')})`);
  });
  return out;
}

