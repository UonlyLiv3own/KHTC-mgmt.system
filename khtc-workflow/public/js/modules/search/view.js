'use strict';
const foldWords=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').trim();
const projectLabel=id=>{const p=DB.projects.find(p=>p.id===id);return p?p.code+' · '+p.name:''};
function searchData(term,group=''){
 const words=foldWords(term).split(/\s+/).filter(Boolean),hits=[];
 if(!words.length)return hits;
 function add(type,title,detail,link,fields=[],file=''){
  if(group&&type!==group)return;
  const hay=foldWords([title,detail,...fields].join(' '));
  if(words.every(w=>hay.includes(w)))hits.push({type,title,detail,link,file,rank:foldWords(title).startsWith(words[0])?0:1});
 }
 for(const t of visibleTasks()){
  add('Công việc',t.code+' · '+t.title,[uname(t.primary),TASK_ST[t.status],projectLabel(t.projectId)].filter(Boolean).join(' · '),'#/tasks/'+t.id,
  [t.content,t.expected,...t.coops.map(uname),...t.progressLog.map(r=>r.note),...t.comments.map(c=>c.text),...t.results.map(r=>r.text)]);
 }
 for(const p of DB.projects){
  const count=visibleTasks().filter(t=>t.projectId===p.id).length;
  if(count)add('Dự án',projectLabel(p.id),count+' công việc trong phạm vi xem','#/tasks?prj='+p.id);
 }
 for(const d of DB.documents.filter(d=>canSeeDoc(d)))add('Chứng từ',d.code+' · '+d.summary,[deptName(d.deptId),d.docNo,projectLabel(d.projectId)].filter(Boolean).join(' · '),'#/docs/'+d.id,[d.refNo,d.giver,d.amount,uname(d.holder),docType(d.typeId).name]);
 for(const p of DB.posts.filter(p=>!p.archived||canPost()))add('Bảng tin',p.title,fmtDT(p.at)+' · '+uname(p.by),'#/home?post='+p.id,[p.body,...p.comments.map(c=>c.text)]);
 for(const n of inbox().filter(n=>{
  if(n.link?.startsWith('#/tasks/'))return visibleTasks().some(t=>n.link==='#/tasks/'+t.id);
  if(n.link?.startsWith('#/docs/'))return DB.documents.some(d=>n.link==='#/docs/'+d.id&&canSeeDoc(d));
  if(n.link?.startsWith('#/home?post='))return DB.posts.some(p=>n.link==='#/home?post='+p.id&&(!p.archived||canPost()));
  return true;
 }))add('Thông báo',n.text,fmtDT(n.at),n.link||'#/notifications');
 for(const [id,f] of Object.entries(DB.files)){
  const source=fileSource(id);if(source)add('Tệp',f.name,source.title+' · '+fmtSize(f.size),source.link,[f.note],id);
 }
 for(const [id,,label] of REPS)if(repScope(id))add('Báo cáo',label,id,'#/reports?id='+id);
 if(canBrief())add('Báo cáo','Báo cáo giao ban','Công việc và chứng từ','#/brief');
 return hits.sort((a,b)=>a.rank-b.rank);
}
function pageSearch(q){
 const results=searchData(q.q),groups=[...new Set(results.map(x=>x.type))];
 const filter=groups.includes(q.type)?q.type:'',list=results.filter(x=>!filter||x.type===filter);
 const link=type=>'#/search?q='+encodeURIComponent(q.q||'')+'&type='+encodeURIComponent(type);
 view(`<div class="page-h"><h2>Tìm kiếm toàn hệ thống</h2></div>
 <form class="filters" data-global><input name="q" aria-label="Từ khóa" value="${esc(q.q)}" placeholder="Tên cán bộ, dự án, mã hồ sơ, từ khóa…" maxlength="160"><button class="btn pri">Tìm kiếm</button></form>
 <nav class="inTabs">${['',...groups].map(g=>`<a class="${filter===g?'selected':''}" href="${link(g)}">${g||'Tất cả'} <b>${results.filter(x=>!g||x.type===g).length}</b></a>`).join('')}</nav>
 <div class="card pad">${list.map(r=>`<a class="item" href="${esc(r.link)}" ${r.file?'data-act="openfile" data-id="'+r.file+'"':''}><small>${r.type}</small><b>${esc(r.title)}</b><small>${esc(r.detail)}</small></a>`).join('')||(q.q?'Không tìm thấy kết quả trong phạm vi bạn được xem.':'Tìm không dấu theo tên, mã, nội dung hoặc tên tệp.')}</div>`);
}
document.addEventListener('submit',e=>{
 if(!e.target.matches('[data-global]'))return;
 e.preventDefault();location.hash='#/search?q='+encodeURIComponent(e.target.elements.q.value.trim());
});
document.addEventListener('keydown',e=>{
 if(ME&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('.modal-bg')){
  e.preventDefault();$('#globalQuery').focus();$('#globalQuery').select();
 }
});
