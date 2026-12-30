(async()=>{
 let raw;
 localStorage.getItem=()=>raw;localStorage.setItem=(k,v)=>raw=v;
 const old=seedDB();old.version=1;
 old.users[0].avatar='data:image/jpeg;base64,YQ==';
 old.posts=[{id:'old',title:'Văn bản cũ',body:'Nội dung',notice:true,likes:['u1'],comments:[{text:'Ok'}]}];
 raw=JSON.stringify(old);
 await initDB();
 assert.equal(DB.posts[0].likes[0],'u1');assert.ok(DB.posts[0].pinned);
 assert.equal(DB.posts[0].comments[0].text,'Ok');assert.equal(DB.users[0].avatar,old.users[0].avatar);
 ME=DB.users[0];save();
 FDB.put=async()=>{};toast=()=>{};
 await seedDemo();startApp(false);
 const snapshot={};document.querySelector=s=>snapshot[s]??={classList:{remove(){}},addEventListener(){}};
 let count=0;
 for(const u of DB.users){
   ME=u;assert.ok(ME.pwDefault);
   for(const [path] of NAV()){
     location.hash='#/'+path;route();
     const html=snapshot['#view'].innerHTML;
     assert.ok(!html.includes('Có lỗi khi hiển thị trang'),path);
     assert.equal(html.includes('Thiết lập tài khoản</h2>'),path==='account',path);
     if(path==='tasks')assert.ok(html.includes('id="tf"'));
     if(path==='home')assert.ok(html.includes('Văn bản cũ'));
     count++;
   }
 }
 console.log('OK migration and default passwords:',count,'menu routes');
})()
