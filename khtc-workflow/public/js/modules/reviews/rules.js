'use strict';
const lastResult=t=>t.results.at(-1);
const docOf=t=>DB.documents.find(d=>d.id===t.docId);
const readyDoc=d=>d?.status==='hop_le' && d.scan==='da_scan' && d.scanFiles?.some(id=>DB.files[id]);
function mayScan(d){
 if(!d || d.status!=='hop_le'|| isAdmin()|| ME.role==='ql')return false;
 if(isPcvt())return !d.holder || d.holder===ME.id;
 return d.internalNoScan && !readyDoc(d) && d.holder===ME.id &&
 DB.tasks.some(t=>t.docId===d.id && !isDone(t) && involved(t,ME.id));
}
function reviewable(t){
 return t.status==='cho_duyet' && (!t.docId||readyDoc(docOf(t))) &&
 !lastResult(t)?.decision && !!lastResult(t) && !DB.tasks.some(c=>c.parentId===t.id&&!isDone(c));
}
function requireReview(t){
 if(!isMgr()||t.primary===ME.id||lastResult(t)?.by===ME.id||!reviewable(t))
 throw Error('Chưa đủ điều kiện duyệt. Kiểm tra bản scan, kết quả, quyền duyệt và việc con.');
}
function updateReview(t){
 const r=lastResult(t),d=docOf(t);
 if(!r||r.decision)return;
 const needs=t.docId&&!readyDoc(d);
 const last=d&&DB.handovers.filter(h=>h.docId===d.id&&h.status==='da').at(-1);
 const back=last&&last.to===d.holder&&userById(last.to)?.role==='pcvt'&&last.confirmedAt>=t.assignedAt?last:null;
 if(!r.staffAt && (!needs||back)){
   const end=back?.confirmedAt||d?.scannedAt||r.at;
   r.staffAt=end>r.at?end:r.at;
   r.late=!!r.deadlineAt&&new Date(r.staffAt)>new Date(r.deadlineAt);
 }
 t.status=needs?'cho_scan':'cho_duyet';
 if(!needs){
   r.readyAt=now();t.submittedAt=r.readyAt;
   notify(mgrIds(),'Kết quả chờ duyệt: '+t.title,'#/tasks/'+t.id,'approve');
 }
}
function syncScans(d){
 for(const t of DB.tasks.filter(t=>t.docId===d.id&&t.status==='cho_scan')){
   updateReview(t);
   hist(t,'Số hóa',readyDoc(d)?'Đã đủ bản scan, chuyển duyệt':'PC–VT đã nhận lại bản chính');
 }
 save();
}
function scanBanner(t){
 const d=docOf(t),r=lastResult(t);
 if(!d||!canSeeDoc(d))return '';
 return '<div class="notice"><b>'+esc(d.code)+' · '+(readyDoc(d)?'Đã số hóa':'Chờ số hóa')+'</b> · Đang giữ: '+esc(uname(d.holder))+
 (t.status==='cho_scan'?'<p>Đã lưu kết quả. '+(r?.staffAt?'Đã chốt mốc cá nhân, chờ PC–VT scan.':'Người giữ giấy cần tải bản scan hoặc giao lại cho PC–VT. Không cần nộp lại.')+'</p>':'')+
 ' <a href="#/docs/'+d.id+'">Mở hồ sơ và bàn giao →</a></div>';
}
