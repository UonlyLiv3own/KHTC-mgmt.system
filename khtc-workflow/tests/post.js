(async()=>{
 DB=seedDB();ME=DB.users[3];const p={id:'p',title:'Test',version:1,body:'body',at:now(),read:{},by:DB.users[1].id,files:[],audience:DB.users.map(u=>u.id),likes:[],comments:[]};DB.posts=[p];
 const input={value:'   ',focus(){}},el={dataset:{post:'p',version:'1'},closest:()=>el,querySelector:()=>input};
 ACT.replyNews(el);assert.equal(p.comments.length,0);assert.ok(!p.read[ME.id]);
 input.value='Đã nhận';ACT.replyNews(el);assert.equal(p.comments.length,1);const first=p.read[ME.id];assert.ok(first);
 ACT.likepost(el);ACT.likepost(el);assert.equal(first,p.read[ME.id]);
 ME=DB.users[4];ACT.likepost(el);assert.ok(p.read[ME.id]);assert.equal(p.likes.length,1);
 assert.ok(!/Xác nhận đã đọc|Chia sẻ|Thảo luận/.test(postHtml(p,true)));
 el.dataset.version='0';assert.throws(()=>ACT.likepost(el));console.log('OK interaction tests');
})()
