'use strict';
function allowedMentions(task=null){
 return DB.users.filter(u=>u.active&&u.id!==ME.id&&(!task||canSeeTask(task,u)));
}
function mentioned(text,task=null){
 const tags=[...text.matchAll(/(?:^|[^\p{L}\p{N}_@])@([\p{L}\p{N}_-]+)/gu)].map(m=>m[1].toLowerCase());
 return allowedMentions(task).filter(u=>tags.includes(u.username.toLowerCase())).map(u=>u.id);
}
function mentionHTML(text){
 return esc(text).replace(/(^|[^\p{L}\p{N}_@])@([\p{L}\p{N}_-]+)/gu,(all,prefix,tag)=>DB.users.some(u=>u.username.toLowerCase()===tag.toLowerCase())?prefix+'<mark>@'+tag+'</mark>':all);
}
function mentionAlerts(text,title,link,task=null){
 const ids=mentioned(text,task);
 if(ids.length)notify(ids,uname(ME.id)+' đã nhắc đến bạn · '+title,link,'mention');
 return ids;
}
function bindMentions(input,task=null){
 if(!input?.insertAdjacentElement)return;
 const box=document.createElement('div');box.className='mentionBox';input.insertAdjacentElement('afterend',box);
 const people=allowedMentions(task);
 if(input.isContentEditable)input.setAttribute('title','Gõ @ để nhắc cán bộ');
 const rich=input.isContentEditable;
 let current;
 function update(){
  const sel=rich?getSelection():null,node=sel?.anchorNode;
  if(rich&&(!node||node.nodeType!==3||!input.contains(node)))return box.hidden=true;
  const end=rich?sel.anchorOffset:input.selectionStart;
  const prefix=(rich?node.data:input.value).slice(0,end);
  const m=prefix.match(/(?:^|\s)@([^@\s]*)$/u);
  if(!m)return box.hidden=true;
  current={end,start:end-m[1].length-1,node};
  const matches=people.filter(u=>foldWords(uname(u.id)).includes(foldWords(m[1])));
  box.hidden=false;box.innerHTML=matches.map(u=>`<button type="button" data-user="${u.id}">@${esc(u.username)} · ${esc(u.nick)}</button>`).join('')||'<small>Không có người phù hợp trong phạm vi được xem.</small>';
 }
 box.onmousedown=e=>e.preventDefault();
 box.onclick=e=>{
  const u=people.find(u=>u.id===e.target.dataset.user);if(!u||!current)return;
  const {node,start,end}=current,tag='@'+u.username+' ';input.focus();
  if(rich){
   const r=document.createRange();r.setStart(node,start);r.setEnd(node,end);
   const sel=getSelection();sel.removeAllRanges();sel.addRange(r);document.execCommand('insertText',false,tag);
  }else input.setRangeText(tag,start,end,'end');
  box.hidden=true;input.dispatchEvent(new Event('input',{bubbles:true}));
 };
 input.addEventListener('input',update);
 input.addEventListener('keydown',e=>{
  if(box.hidden||!box.childElementCount)return;
  if(e.key==='Escape'){box.hidden=true;e.stopPropagation()}
  if(e.key==='Enter'&&box.querySelector('button')){e.preventDefault();box.querySelector('button').click()}
 });
}
