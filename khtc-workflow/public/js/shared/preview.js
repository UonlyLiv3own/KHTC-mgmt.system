'use strict';
function fileSource(id){
 const f=DB.files[id];if(!f)return null;
 if(f.kind==='post'){
  const p=DB.posts.find(p=>p.files.includes(id)&&(!p.archived||canPost()));
  return p?{title:p.title,link:'#/home?post='+p.id}:null;
 }
 if(f.kind==='scan'){
  const d=DB.documents.find(d=>d.scanFiles.includes(id)&&canSeeDoc(d));
  return d?{title:d.code,link:'#/docs/'+d.id}:null;
 }
 const t=DB.tasks.find(t=>canSeeTask(t)&&(t.files?.includes(id)||[...t.results,...t.extensions].some(r=>r.files?.includes(id))));
 return t?{title:t.code+' · '+t.title,link:'#/tasks/'+t.id}:null;
}
async function openFile(id,download){
 const user=ME.id,f=DB.files[id];
 if(!fileSource(id)||download&&!canDownload(f))throw Error('Bạn không có quyền mở tệp này.');
 const blob=await FDB.get(id);
 if(!blob)throw Error('Không tìm thấy tệp trong trình duyệt này.');
 if(ME?.id!==user||!fileSource(id))return;
 if(download){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  log('Tải tệp','file',id,f.name);return;
 }
 const ext=f.name.split('.').pop().toLowerCase();
 let content,src;
 if(['pdf','jpg','jpeg','png'].includes(ext)){
  src=URL.createObjectURL(new Blob([blob],{type:ext==='pdf'?'application/pdf':ext==='png'?'image/png':'image/jpeg'}));
  content=ext==='pdf'?'<iframe title="Nội dung PDF" src="'+src+'#toolbar=0"></iframe>':'<img alt="Bản quét" src="'+src+'">';
 }else if(['docx','xlsx'].includes(ext)){
  try{content=await officeSummary(blob,ext)}catch{content='Không thể đọc bản xem nhanh. Kiểm tra định dạng, mật khẩu hoặc dung lượng tệp.'}
 }else content='Tệp Word/Excel đời cũ cần ứng dụng phù hợp. Bản xem nhanh hỗ trợ PDF, ảnh, DOCX và XLSX.';
 if(ME?.id!==user||!fileSource(id)){if(src)URL.revokeObjectURL(src);return}
 const m=modal('Xem trước · '+esc(f.name),'<div class="preview">'+content+'</div><p>'+esc(uname(ME.id))+' · '+fmtSize(f.size)+' '+(canDownload(f)?'<button class="btn sm" data-act="dlfile" data-id="'+id+'">Tải xuống</button>':'Chỉ xem')+'</p>',{noOk:true,wide:true});
 if(src){const observer=new MutationObserver(()=>{if(!m.isConnected){URL.revokeObjectURL(src);observer.disconnect()}});observer.observe(document.body,{childList:true})}
 log('Xem trước','file',id,f.name);
}
// Read selected Open XML parts in memory. No macros, remote viewers or embedded links.
async function officeSummary(blob,ext){
 const data=new DataView(await blob.arrayBuffer()),u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true);
 let pos=data.byteLength-22;
 while(pos>=0&&pos>data.byteLength-65600&&u32(pos)!==0x06054b50)pos--;
 if(pos<0||u32(pos)!==0x06054b50)throw Error();
 const entries=new Map(),decode=b=>new TextDecoder().decode(b);
 let p=u32(pos+16);
 for(let i=0;i<Math.min(u16(pos+10),4096);i++){
  if(u32(p)!==0x02014b50)throw Error();
  const n=u16(p+28),name=decode(data.buffer.slice(p+46,p+46+n));
  entries.set(name,{size:u32(p+20),method:u16(p+10),offset:u32(p+42)});
  p+=46+n+u16(p+30)+u16(p+32);
 }
 async function xml(name){
  const {size,method,offset:o}=entries.get(name);
  const start=o+30+u16(o+26)+u16(o+28);
  let stream=blob.slice(start,start+size).stream();
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));else if(method!==0)throw Error();
  const reader=stream.getReader(),chunks=[];let length=0;
  while(true){const {done,value}=await reader.read();if(done)break;
   if((length+=value.length)>8000000){await reader.cancel();throw Error()}chunks.push(value)}
  const raw=await new Blob(chunks).text();if(/<!DOCTYPE/i.test(raw))throw Error();
  const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.querySelector('parsererror'))throw Error();return doc;
 }
 const nodes=(x,k)=>Array.from(x.getElementsByTagNameNS('*',k)),text=x=>nodes(x,'t').map(n=>n.textContent).join('');
 if(ext==='docx'){
  const rows=nodes(await xml('word/document.xml'),'p').slice(0,250).map(p=>'<p>'+esc(text(p))+'</p>').join('');
  return '<small>Văn bản thuần · tối đa 250 đoạn đầu, không gồm hình và bố cục gốc</small>'+rows;
 }
 const strings=entries.has('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(text):[];
 const sheet=[...entries.keys()].filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))[0];
 const rows=nodes(await xml(sheet),'row').slice(0,100).map(row=>{
  const cells=Array(16).fill('');
  for(const cell of nodes(row,'c')){
   const col=(cell.getAttribute('r')||'').match(/^([A-P])\d+$/);if(!col)continue;
   const v=nodes(cell,'v')[0]?.textContent||'',t=cell.getAttribute('t');
   cells[col[1].charCodeAt(0)-65]=t==='s'?strings[Number(v)]:t==='inlineStr'?text(cell):v;
  }
  return '<tr><th>'+esc(row.getAttribute('r'))+'</th>'+cells.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>';
 }).join('');
 return '<small>'+esc(sheet.split('/').pop())+' · tối đa 100 hàng, cột A–P · giá trị lưu sẵn, không tính lại công thức</small><table class="tbl"><tr><th></th>'+[...'ABCDEFGHIJKLMNOP'].map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows+'</table>';
}
