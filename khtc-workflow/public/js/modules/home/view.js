'use strict';
let newsFilter='';
function pageHome(){
 const q=canPost(),own=DB.tasks.filter(t=>involved(t,ME.id)&&!isDone(t));
 const items=(DB.posts||[]).filter(p=>(q||!p.archived)&&[p.title,p.body].join(' ').toLocaleLowerCase('vi').includes(newsFilter.toLocaleLowerCase('vi'))).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.at.localeCompare(a.at));
 const hot=own.filter(t=>isUrgent(t)||dlState(t)==='qua_han');
 const pending=DB.tasks.filter(t=>t.status==='cho_scan'&&canSeeTask(t));
 view(`<div class="welcome"><small>PHÒNG KẾ HOẠCH – TÀI CHÍNH</small><h2>Xin chào, ${esc(ME.nick||ME.username)}</h2><p>${esc(ROLES[ME.role])} · Bản thử cục bộ trên trình duyệt này</p><a class="btn" href="#/dashboard">Xem tổng quan →</a></div>
 <div class="homeGrid"><section><div class="page-h"><h2>Bảng tin chung</h2>${q?'<button class="btn pri" data-act="compose">＋ Đăng tin</button>':''}</div>
 <form id="searchNews" class="newsBar"><input aria-label="Tìm thông báo" placeholder="Tìm tiêu đề, nội dung…" value="${esc(newsFilter)}"><button class="btn">Tìm</button><button type="button" class="btn" data-act="clearNews">Tất cả</button></form>
 ${items.map(p=>postHtml(p,q)).join('')||'<div class="card pad">Chưa có thông báo phù hợp. Tin lãnh đạo đăng sẽ xuất hiện tại đây.</div>'}</section>
 <aside><h3>Truy cập nhanh</h3><div class="card pad quick">
 ${isMgr()?'<a href="#/brief">Báo cáo giao ban →</a><a href="#/queue">Chờ phân công · '+DB.documents.filter(docWaiting).length+'</a><a href="#/reviews">Có thể duyệt · '+DB.tasks.filter(canDecide).length+'</a>':''}
 ${isPcvt()?'<a href="#/docs">Sổ nhận giấy và số hóa →</a>':''}
 ${isAdmin()?'<a href="#/admin">Quản trị hệ thống →</a><a href="#/admin?tab=backup">Bản lưu và dữ liệu mẫu →</a>':''}
 ${workers().some(u=>u.id===ME.id)?`<a href="#/docs?inbox=1">Chờ tôi nhận giấy · ${DB.handovers.filter(h=>h.to===ME.id&&h.status==='cho_xn').length}</a><a href="#/docs?holder=${ME.id}">Bản chính tôi giữ · ${DB.documents.filter(d=>d.holder===ME.id).length}</a>`:''}
 <a href="#/tasks">Công việc →</a><a href="#/notifications">Thông báo →</a></div>
 <h3>Tin mới nhận</h3><div class="card pad quick">${inbox().filter(n=>!n.read).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,3).map(n=>'<a data-act="readn" data-id="'+n.id+'" href="#/notifications">'+esc(n.text)+'</a>').join('')||'Đã đọc hết thông báo'}</div>
 <h3>Khẩn hoặc quá hạn · ${hot.length}</h3>${linksFor(hot)}
 <h3>Chờ số hóa · ${pending.length}</h3>${linksFor(pending)}</aside></div>`);
 $$('.news[data-post]').forEach(bindPostReply);
 $('#searchNews').onsubmit=e=>{e.preventDefault();newsFilter=e.target.querySelector('input').value.trim();pageHome()};
}
function linksFor(ts){return '<div class="card pad quick">'+(ts.map(t=>'<a href="#/tasks/'+t.id+'">'+esc(t.title)+'</a>').join('')||'Không có việc cần xử lý')+'</div>'}
function postHtml(p,q){
 const liked=p.likes.includes(ME.id);
 return `<article id="post-${p.id}" class="card pad news" data-post="${p.id}" data-version="${p.version}">
 <div class="author">${avatar(p.by,36)}<b>${esc(p.by?uname(p.by):'Phòng KH–TC')}</b>
 ${q?`<button class="postMore" aria-label="Quản lý bài đăng" title="Quản lý bài đăng" data-act="postOptions">•••</button>`:''}</div>
 <small>${p.archived?'Đã lưu trữ':p.pinned?'📌 Ghim':'Thông báo'} · ${fmtDT(p.at)} · Bản ${p.version}</small>
 <h3>${esc(p.title)}</h3><div class="copy ${p.html?'styled':''}">${p.html?cleanPost(p.html):esc(p.body)}</div>${p.files.length?fileLinks(p.files):''}
 <div class="socialCount"><span title="${esc(p.likes.map(uname).join(', '))}"><i>♥</i> ${p.likes.length} lượt thích</span><span>${p.comments.length} bình luận</span></div>
 ${p.archived?'':`<div class="socialActions">
 <button type="button" data-act="likepost" aria-pressed="${liked}"><svg viewBox="0 0 24 24"><path d="M7 10H3v11h4zM7 10l5-8c2 0 3 2 2 5l-1 2h6q3 0 2 4l-2 7q0 1-2 1H7z"/></svg>${liked?'Đã thích':'Thích'}</button>
 <button type="button" data-act="focusReply"><svg viewBox="0 0 24 24"><path d="M4 3h16q2 0 2 2v10q0 2-2 2h-8l-6 5v-5H4q-2 0-2-2V5q0-2 2-2zM7 8h10M7 12h6"/></svg>Bình luận</button></div>`}
 ${p.comments.map(c=>`<div class="socialRow">${avatar(c.by,32)}<div class="socialBubble"><b>${esc(uname(c.by))}</b> <time>· ${fmtDT(c.at)}</time>
 <div>${mentionHTML(c.text)}</div></div>${!p.archived&&(isAdmin()||c.by===ME.id)?`<button title="Xóa bình luận" aria-label="Xóa bình luận" data-act="delcm" data-id="${c.id}">×</button>`:''}</div>`).join('')}
 ${p.archived?'':`<div class="socialRow">${avatar(ME.id,32)}<div class="replyField"><textarea name="text" rows="1" aria-label="Viết bình luận" placeholder="Viết bình luận… Gõ @ để nhắc tên"></textarea><button data-act="replyNews" title="Gửi bình luận" aria-label="Gửi bình luận"><svg viewBox="0 0 24 24"><path d="M3 3l19 9-19 9 3-9zM6 12h16"/></svg></button></div></div>`}</article>`;
}
function bindPostReply(card){
 const input=card.querySelector('.replyField textarea');if(!input)return;
 bindMentions(input);
 const key=draftKey('reply.'+card.dataset.post);
 try{input.value=JSON.parse(localStorage.getItem(key)||'null')?.data?.text||''}catch{}
 function fit(){input.style.height='auto';input.style.height=Math.min(150,input.scrollHeight+2)+'px'}
 fit();
 input.addEventListener('input',()=>{
  fit();
  try{if(input.value)localStorage.setItem(key,JSON.stringify({at:now(),data:{text:input.value}}));else localStorage.removeItem(key)}
  catch{toast('Không lưu được nháp bình luận','err')}
 });
 input.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.defaultPrevented&&!e.isComposing){
   e.preventDefault();card.querySelector('[data-act="replyNews"]').click();
  }
 });
}
ACT.clearNews=()=>{newsFilter='';pageHome()};
