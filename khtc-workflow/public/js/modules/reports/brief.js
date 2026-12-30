'use strict';
const canBrief=()=>isMgr()&&!isAdmin();
function meetingData(from,to,project='',owner=''){
 const inRange=d=>d&&ymd(d)>=from&&ymd(d)<=to;
 const tasks=DB.tasks.filter(t=>t.status!=='da_huy'&&(!project||t.projectId===project)&&(!owner||owner===t.primary));
 const docs=DB.documents.filter(d=>(!project||d.projectId===project)&&(!owner||tasks.some(t=>t.docId===d.id)));
 const open=tasks.filter(t=>!isDone(t)),done=tasks.filter(t=>inRange(t.approvedAt)&&t.status==='hoan_thanh');
 const next=new Date();next.setDate(next.getDate()+7);
 const sections=[
 ['Giao trong kỳ',tasks.filter(t=>inRange(t.assignedAt))],
 ['Đã duyệt trong kỳ',done],
 ['Quá hạn còn tồn',open.filter(QF.qua_han[1])],
 ['Chờ phê duyệt',open.filter(QF.cho_duyet[1])],
 ['Đề nghị gia hạn',open.filter(QF.gia_han[1])],
 ['Chờ số hóa',open.filter(QF.cho_scan[1])],
 ['Cần ưu tiên trong 7 ngày tới',open.filter(t=>isUrgent(t)||(t.deadline&&new Date(t.deadline)>=new Date()&&new Date(t.deadline)<=next&&!['cho_duyet','tam_dung'].includes(t.status)))],
 ['Toàn bộ việc đang mở',open]
 ];
 const papers=[['Hồ sơ nhận trong kỳ',docs.filter(d=>inRange(d.checks[0]?.receivedAt||d.createdAt))],['Chờ bổ sung',docs.filter(d=>d.status==='cho_bo_sung')],['Chờ phân công',docs.filter(docWaiting)]];
 return {sections,papers,open,done};
}
function pageBrief(q={}){
 if(!canBrief())return denied();
 const start=new Date();start.setDate(start.getDate()-(start.getDay()+6)%7);
 const from=q.from||ymd(start),to=q.to||ymd(new Date());
 const {sections,papers,open,done}=meetingData(from,to,q.project,q.owner);
 const byOwner=[...new Set([...open,...done,...sections[0][1]].map(t=>t.primary))].map(id=>{
  const count=list=>list.filter(t=>t.primary===id).length;
  return [uname(id),count(sections[0][1]),count(done),count(open),count(sections[2][1]),count(sections[3][1])];
 }).sort((a,b)=>b[4]-a[4]||b[3]-a[3]);
 const groupHTML=(groups,paper=false)=>groups.map(([name,list],i)=>`<details class="card pad meeting" ${!paper&&i===2?'open':''}><summary>${name} <b>${list.length}</b></summary>
 ${list.length?`<table class="tbl"><thead><tr><th>Mã</th><th>Nội dung</th><th>${paper?'Người giữ':'Chủ trì'}</th><th>${paper?'Tiếp nhận':'Hạn'}</th><th>Trạng thái / Vướng mắc</th></tr></thead><tbody>${list.map(x=>`<tr><td><a href="#/${paper?'docs':'tasks'}/${x.id}">${esc(x.code)}</a></td><td>${esc(x.title||x.summary)}<br><small>${esc(projectLabel(x.projectId))}</small></td><td>${esc(uname(x.primary||x.holder))}</td><td>${fmtDT(paper?x.createdAt:x.deadline)}</td><td>${esc(paper?DOC_ST[x.status]:TASK_ST[x.status])} ${esc(paper?lastCheck(x).missing?.join(', '):x.delay?.text||'')}</td></tr>`).join('')}</tbody></table>`:'Không có dữ liệu.'}</details>`).join('');
 view(`<div class="page-h"><h2>Báo cáo giao ban</h2><div class="btns"><button class="btn" data-act="briefExcel">Xuất Excel</button><button class="btn pri" data-act="briefPrint">In / PDF</button></div></div>
 <div class="filters" id="briefFilters"><label>Từ <input type="date" name="from" value="${esc(from)}"></label><label>Đến <input type="date" name="to" value="${esc(to)}"></label><select name="project">${opts(DB.projects.map(p=>[p.id,p.name]),q.project,'Tất cả dự án')}</select><select name="owner">${userOpts(workers(),q.owner,'Tất cả chủ trì')}</select><button class="btn pri" data-act="briefApply">Tổng hợp</button><a href="#/brief">Tuần này</a></div>
 <div id="meetingReport"><h3>Phòng Kế hoạch – Tài chính · ${fmtD(from)} – ${fmtD(to)}</h3>
 <p>${esc(projectLabel(q.project)||'Tất cả dự án')} · ${q.owner?esc(uname(q.owner)):'Toàn phòng'} · Lập lúc ${fmtDT(now())}</p>
 <div class="notice">Trong kỳ giao ${sections[0][1].length} việc, duyệt ${done.length} việc (${done.filter(t=>t.late).length} trễ hạn), nhận ${papers[0][1].length} hồ sơ. Hiện còn ${open.length} việc mở, gồm ${sections[2][1].length} việc quá hạn và ${sections[3][1].length} việc chờ duyệt.</div>
 <p class="muted">Các nhóm tồn và ưu tiên tính tại lúc lập, có thể trùng nhau. Lọc chủ trì chỉ tính hồ sơ liên kết với việc người đó chủ trì.</p>
 <h3>Tiến độ theo cán bộ chủ trì</h3><div class="card tbl-wrap"><table class="tbl" id="byOwner"><thead><tr><th>Cán bộ</th><th>Giao trong kỳ</th><th>Duyệt trong kỳ</th><th>Đang mở</th><th>Quá hạn</th><th>Chờ duyệt</th></tr></thead><tbody>${byOwner.map(line=>'<tr>'+line.map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <h3>Công việc</h3>${groupHTML(sections)}<h3>Chứng từ</h3>${groupHTML(papers,true)}</div>`);
}
ACT.briefApply=()=>{
 const m=$('#briefFilters'),from=fv(m,'from'),to=fv(m,'to');
 if(!from||!to||from>to)return toast('Kiểm tra khoảng ngày','err');
 location.hash='#/brief?'+new URLSearchParams({from,to,project:fv(m,'project'),owner:fv(m,'owner')});
};
ACT.briefPrint=()=>{
 if(!canBrief())return;
 const w=window.open('','_blank');if(!w)return toast('Hãy cho phép mở cửa sổ in','err');
 const copy=$('#meetingReport').cloneNode(true);
 copy.querySelectorAll('details').forEach(e=>e.open=true);
 w.document.write('<!doctype html><meta charset="utf-8"><title>Báo cáo giao ban</title><style>body{font:13px Arial;color:#123}table{width:100%;border-collapse:collapse}td,th{padding:6px;border:1px solid #999}tr{break-inside:avoid}summary{font-weight:bold;margin:12px 0}a{color:inherit;text-decoration:none}</style><h1>Báo cáo giao ban</h1>'+copy.innerHTML);
 w.document.close();w.print();
};
ACT.briefExcel=()=>{
 if(!canBrief())return;
 const rows=[['Tổng hợp',$('#meetingReport .notice').textContent,'','','',''],...$$('#byOwner tr').map(tr=>Array.from(tr.cells,c=>c.textContent)),['Nhóm','Mã','Nội dung','Phụ trách','Hạn / Ngày nhận','Tình trạng']];
 $$('#meetingReport details').forEach(d=>{
  const group=d.querySelector('summary').textContent;
  const lines=d.querySelectorAll('tbody tr');if(!lines.length)rows.push([group,'','','','','']);
  lines.forEach(tr=>rows.push([group,...Array.from(tr.cells,c=>c.innerText||c.textContent)]));
 });
 exportTable('Giao ban '+$('#meetingReport h3').textContent+' '+$('#meetingReport p').textContent,['Báo cáo giao ban','Tổng hợp và chi tiết','','','',''],rows,'xls');
};
