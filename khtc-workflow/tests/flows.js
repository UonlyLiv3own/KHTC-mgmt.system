(async()=>{
 DB=seedDB();ME=DB.users[0];toast=route=()=>{};
 const mem=new Map();FDB.put=async(k,b)=>mem.set(k,b);FDB.get=async k=>mem.get(k);
 await seedDemo();let html;view=h=>{html=h};
 assert.equal(DB.users.length,14);
 for(ME of DB.users.slice(0,4)){
   const pages=[pageHome,pageDashboard,pageDocs,pageTasks,pageCalendar,pageNotifications,pageAccount,...(isMgr()?[pageQueue,pageRecurring,pageReviews]:[]),...(isAdmin()?[pageAdmin,pageAudit]:[])];
   for(const f of pages){html='';f({});assert.ok(html.length>20,f.name)}
   for(const d of DB.documents.filter(d=>canSeeDoc(d)))pageDoc(d.id)
   for(const t of visibleTasks())pageTask(t.id)
   for(const [id] of REPS)if(repScope(id)){pageReports({id});assert.equal(repState.id,id)}
   console.log('OK',ME.username,NAV().map(x=>x[0]).join(','))
 }
 const t=DB.tasks[0],d=DB.documents[0];ME=userById(t.primary);
 Object.assign(d,{scan:'cho_scan',holder:ME.id,status:'hop_le',internalNoScan:true,scanFiles:[]});
 Object.assign(t,{docId:d.id,status:'dang_xu_ly',results:[],parentId:null});
 let cb;modal=(a,b,o)=>cb=o.onOk;
 const el={closest:()=>({dataset:{id:t.id,rev:t.rev}})}
 const form=(values={})=>({querySelector:q=>({value:values[q.split('"')[1]]||'',files:[]})})
 pageDoc(d.id);assert.ok(html.includes('data-act="d_scan"'))
 ACT.t_submit(el);await assert.rejects(cb(form({text:'  '})));await cb(form({text:'Đã kiểm tra'}));
 assert.equal(t.status,'cho_scan');ME=DB.users[1];assert.throws(()=>requireReview(t));assert.equal(mayScan(d),false)
 const pc=DB.users[2],paper={closest:()=>({dataset:{id:d.id}})};
 DB.handovers=DB.handovers.filter(h=>h.docId!==d.id);
 for(const r of ['sai_lech','da']){
  ME=userById(t.primary);ACT.d_give(paper);cb(form({to:pc.id,qty:'1'}));assert.equal(d.holder,t.primary);
  ME=pc;ACT.d_confirm(paper);cb(form({r,note:'Kiểm tra'}));assert.equal(d.holder,r==='da'?pc.id:t.primary)
 }
 ME=DB.users[1];
 syncScans(d);assert.ok(lastResult(t).staffAt);assert.equal(t.status,'cho_scan')
 ME=pc;ACT.d_scan(paper);await cb({querySelector:()=>({value:'ok',files:[{name:'ban.pdf',size:100}]})});ME=DB.users[1];assert.equal(t.status,'cho_duyet')
 ACT.t_rework(el);assert.throws(()=>cb(form()));cb(form({fb:'Thiếu phụ lục',pr:t.priority}));
 assert.equal(t.status,'lam_lai');assert.ok(Date.parse(t.deadline)>Date.now());
 ME=userById(t.primary);ACT.t_submit(el);await cb(form({text:'Đã bổ sung'}));
 assert.equal(t.results.length,2);assert.equal(t.results[0].decision,'lam_lai');
 ME=DB.users[1];ACT.t_approve(el);cb(form());assert.equal(t.status,'hoan_thanh')
 assert.throws(()=>requireReview(t));console.log('OK scan/approve')
 ACT.compose();await cb(form({title:'Tin thử',body:'Thông báo'}));assert.equal(DB.posts.length,2)
 ME=DB.users[3];pageHome();assert.ok(html.includes('Tin thử'))
 const post={closest:()=>({dataset:{post:DB.posts.at(-1).id}})}
 ACT.likepost(post);ACT.likepost(post);assert.ok(DB.posts.at(-1).read[ME.id])
 assert.throws(()=>ACT.editNews(post))
 await assert.rejects(storeFiles([{name:'a.pdf',size:15000001}],'result',1))
 await assert.rejects(storeFiles(Array(14).fill({name:'a.pdf',size:15000000}),'result',1))
 assert.equal(QF.chua_lam[1]({status:'da_tiep_nhan'}),true)
 assert.equal(urgentDeadline('trong_ngay').getHours(),22)
 assert.equal(startWeek(new Date(2026,11,27,22)).getDate(),27)
 assert.equal(startWeek(new Date(2026,11,27,21)).getDate(),20)
 ACT.likepost(post);assert.ok(DB.posts.at(-1).likes.includes(ME.id));
 assert.throws(()=>checkPaper(form({sets:"1",originals:"1"})));
 ME=DB.users[2];assert.throws(()=>checkPaper(form({sets:"1",originals:"-1",copies:"2"})));checkPaper(form({sets:"1",originals:"1"}));
 ME=userById(t.primary);t.status="dang_xu_ly";t.extensions=[];ACT.t_extreq(el);await assert.rejects(cb(form({d:"2020-01-01",reason:"Chờ"})));
 t.extensions=[{status:"cho"}];await assert.rejects(cb(form({d:"2099-01-01",reason:"Chờ"})));
 const coop=DB.users[4].id;t.coops=[coop];assert.equal(applyTaskFilters([t],{member:coop}).length,1);assert.equal(applyTaskFilters([t],{u:coop}).length,0);
 console.log('OK news, sizes, deadline & weekly cutoff')
})()
