'use strict';
const draftKey=(name,user=ME.id)=>'khtc.draft.'+user+'.'+name;
function attachDraft(root,name){
 if(!name||!root?.querySelectorAll)return;
 const key=draftKey(name),status=document.createElement('div');
 status.className='draftBar';
 const container=root.querySelector('.modal-b')||root;
 container.prepend(status);
 const fields=[...root.querySelectorAll('input[name],textarea[name],select[name],.richText,#cmtext')].filter(e=>!['password','file','hidden'].includes(e.type));
 const ident=e=>(e.name||e.id||'editor')+(e.type==='radio'?'.'+e.value:'');
 function values(){
  return Object.fromEntries(fields.map(e=>[ident(e),e.isContentEditable?cleanPost(e.innerHTML):['checkbox','radio'].includes(e.type)?e.checked:e.value]));
 }
 const initial=values();
 if(root.classList?.contains('modal-bg')){const close=root.querySelector('.modal-f [data-close]');if(close)close.textContent='Đóng, giữ nháp'}
 function restore(data){
  for(const e of fields){
   const val=data[ident(e)];if(val===undefined)continue;
   if(e.isContentEditable)e.innerHTML=cleanPost(val);
   else if(['checkbox','radio'].includes(e.type))e.checked=!!val;
   else if(e.tagName!=='SELECT'||[...e.options].some(o=>o.value===val))e.value=val;
  }
 }
 function label(text,exists){
  status.innerHTML='<span>'+esc(text)+'</span>'+(exists?'<button type="button" class="btn sm">Bỏ nháp</button>':'');
  if(exists)status.querySelector('button').onclick=()=>{
   if(!confirm('Xóa nháp và đặt lại nội dung?'))return;
   localStorage.removeItem(key);restore(initial);label('Đã bỏ nháp');
  };
 }
 function write(){
  try{
   const at=now();localStorage.setItem(key,JSON.stringify({at,data:values()}));
   label('Đã lưu nháp '+fmtDT(at)+' · Không lưu tệp đính kèm',true);
  }catch{label('Chưa lưu được nháp. Kiểm tra bộ nhớ trình duyệt.')}
 }
 try{
  const old=JSON.parse(localStorage.getItem(key)||'null');
  if(old){restore(old.data);label('Đã khôi phục nháp '+fmtDT(old.at)+' · Hãy chọn lại tệp nếu có',true)}
  else label('Tự lưu nội dung trên máy này · Không lưu tệp đính kèm');
 }catch{label('Không thể khôi phục nháp.')}
 root.addEventListener('input',write);root.addEventListener('change',write);
 root.finishDraft=()=>{try{localStorage.removeItem(key)}catch{}};
}
