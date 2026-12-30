'use strict';
function savePost(p,action){
 save();log(action,'post',p.id,p.title);newsFilter='';route();
}
function findPost(el,manage=false){
 const id=el.closest('[data-post]').dataset.post;
 reloadDB();const p=DB.posts.find(p=>p.id===id);
 if(!p||((manage||p.archived)&&!canPost()))throw Error('Tin không còn khả dụng');
 return p;
}
function compose(p){
 if(!canPost())return;
 modal(p?'Sửa thông báo':'Đăng thông báo',`<div class="field"><label>Tiêu đề</label><input name="title" maxlength="180" value="${esc(p?.title||'')}"></div><div class="field"><label>Nội dung</label>${editorMarkup(p)}</div><div class="field"><label>Tệp đính kèm (chọn để thay mới)</label><input type="file" multiple name="files"></div><label><input name="pin" type="checkbox" ${p?.pinned?'checked':''}> Ghim lên đầu</label>`,{wide:true,draft:"post."+(p?p.id+"."+p.version:"new"),onOpen:m=>{bindEditor(m);bindMentions(m.querySelector(".richText"))},okText:p?'Lưu thay đổi':'Đăng tin',onOk:async m=>{
 const editor=m.querySelector('.richText'),html=editor?.innerHTML?cleanPost(editor.innerHTML):'';
 const title=fv(m,'title'),body=editor?.innerText?.trim()??fv(m,'body'),id=p?.id||uid('post');
 if(!title||!body)throw Error('Nhập tiêu đề và nội dung');
 const files=await storeFiles(ffiles(m,'files'),'post',id);
 reloadDB();const old=DB.posts.find(x=>x.id===id);
 if(p&&old?.version!==p.version)throw Error('Tin đã thay đổi, vui lòng mở lại');
 const audience=DB.users.filter(u=>u.active).map(u=>u.id);
 const data={id,by:old?.by||ME.id,likes:[],title,body,html,at:now(),pinned:fv(m,'pin'),audience,read:{},version:(old?.version||0)+1,comments:old?.comments||[],files:files.length?files:old?.files||[],history:old?.history||[]};
 if(old){data.history.push({...old,history:undefined});Object.assign(old,data,{archived:false})}else DB.posts.push(data);
 const tags=mentionAlerts(body,title,'#/home?post='+id);notify(audience.filter(u=>!tags.includes(u)),'Bảng tin · '+title,'#/home?post='+id,'post');savePost(data,'Đăng bản tin');
 }});
}
ACT.compose=()=>compose();
ACT.editNews=el=>compose(findPost(el,true));
ACT.pinNews=el=>{const p=findPost(el,true);p.pinned=!p.pinned;savePost(p,'Đổi ghim')};
ACT.archiveNews=el=>{const p=findPost(el,true);p.archived=!p.archived;savePost(p,'Đổi lưu trữ')};
// Only an actual positive interaction acknowledges this revision.
function acknowledgePost(p){
 if(p.audience.includes(ME.id))p.read[ME.id]??=now();
}
function activePost(el){
 const p=findPost(el),v=el.closest('[data-post]').dataset.version;
 if(p.archived||v&&String(p.version)!==v)throw Error('Bài đã thay đổi. Hãy mở lại trước khi tương tác.');
 return p;
}
function updateCard(el,p,action,focus=false){
 save();log(action,'post',p.id,p.title);
 const card=el.closest('[data-post]');
 if(!card.isConnected)return;
 const next=document.createElement('template');next.innerHTML=postHtml(p,canPost()).trim();
 const article=next.content.firstElementChild;
 card.replaceWith(article);bindPostReply(article);
 if(focus)article.querySelector('.replyField textarea')?.focus();
}
ACT.likepost=el=>{
 const p=activePost(el),liked=p.likes.includes(ME.id);
 if(liked)p.likes=p.likes.filter(id=>id!==ME.id);
 else{p.likes.push(ME.id);acknowledgePost(p)}
 updateCard(el,p,liked?'Bỏ thích':'Thích');
};
ACT.focusReply=el=>el.closest('[data-post]').querySelector('.replyField textarea').focus();
ACT.replyNews=el=>{
 const p=activePost(el),input=el.closest('[data-post]').querySelector('.replyField textarea'),text=input.value.trim();
 if(!text){input.focus();return}
 p.comments.push({id:uid('c'),by:ME.id,text,at:now()});
 acknowledgePost(p);
 const tags=mentionAlerts(text,p.title,'#/home?post='+p.id);
 notify([...new Set([p.by,...p.comments.map(c=>c.by)])].filter(id=>id&&id!==ME.id&&!tags.includes(id)),'Bình luận mới · '+p.title,'#/home?post='+p.id,'post');
 try{localStorage.removeItem(draftKey('reply.'+p.id))}catch{}
 updateCard(el,p,'Bình luận',true);
};
ACT.delcm=el=>confirmBox('Xóa bình luận này?',()=>{
 const p=activePost(el),c=p.comments.find(c=>c.id===el.dataset.id);
 if(!c||(!isAdmin()&&c.by!==ME.id))return;
 p.comments=p.comments.filter(x=>x!==c);updateCard(el,p,'Xóa bình luận');
});
ACT.postOptions=el=>{
 const p=findPost(el,true);
 const count=p.audience.filter(id=>p.read[id]).length;
 modal('Quản lý bài đăng',`<div class="btns" data-post="${p.id}">
 <button data-act="pinNews" data-close class="btn">${p.pinned?'Bỏ ghim':'Ghim'}</button>
 <button data-act="editNews" data-close class="btn">Sửa tin</button>
 <button data-act="archiveNews" data-close class="btn">${p.archived?'Khôi phục':'Lưu trữ'}</button></div>
 <h3 class="sec">Đã nhận tin · ${count}/${p.audience.length}</h3>
 ${p.audience.map(id=>'<p>'+esc(uname(id))+' · '+(p.read[id]?fmtDT(p.read[id]):'Chưa xác nhận')+'</p>').join('')}`,{noOk:true});
};
