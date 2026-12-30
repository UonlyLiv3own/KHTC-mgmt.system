'use strict';
function historicalHolder(d,to){
 if(!to)return uname(d.holder);
 const last=DB.handovers.filter(h=>h.docId===d.id&&h.status==='da'&&ymd(h.confirmedAt)<=to)
   .sort((a,b)=>b.confirmedAt.localeCompare(a.confirmedAt))[0];
 return uname(last?.to||d.checks[0]?.receiver);
}
let lastTick='';
function runJobs(){
 const d=new Date(),key=ymd(d)+'-'+d.getHours();
 if(lastTick===key)return;
 lastTick=key;runRecurring();autoWeekly();
 for(const t of DB.tasks.filter(t=>!isDone(t)&&!['tam_dung','cho_duyet'].includes(t.status))){
   const state=dlState(t);
   if(t.priority!=='khan'&&state!=='qua_han')continue;
   const msg={qua_han:'Việc quá hạn',sap_han:'Sắp đến hạn',trong_ngay:'Đến hạn hôm nay',
     khong_han:d.getDay()===1&&d.getHours()>=8?'Nhắc việc không hạn':''}[state];
   if(!msg)continue;
   const ids=[...new Set([t.primary,...t.coops,...(state==='qua_han'?mgrIds():[])])];
   for(const to of ids){
     const token=[to,t.id,t.round,state,ymd(d)].join(':');
     if(DB.notifications.some(n=>n.token===token))continue;
     DB.notifications.push({token,to,id:uid('n'),at:now(),text:msg+': '+t.title,link:'#/tasks/'+t.id,kind:state,read:false});
   }
 }
 save();
}
ACT.checkpoint=async()=>{
 if(!isAdmin())return;
 const snapshot=structuredClone(DB),files={};
 for(const id of Object.keys(snapshot.files)){
   const b=await FDB.get(id);if(!b)throw Error('Thiếu tệp '+snapshot.files[id].name);files[id]=b;
 }
 await FDB.put('snapshot-v2',{snapshot,files,at:now()});
 log('Tạo bản lưu cục bộ','system','');toast('Đã lưu bản sao trong trình duyệt','ok');
};
ACT.restoreCheckpoint=async()=>{
 if(!isAdmin())return;
 const data=await FDB.get('snapshot-v2');if(!data)throw Error('Chưa tạo bản lưu.');
 if(!confirm('Khôi phục cả tài khoản và dữ liệu lúc '+fmtDT(data.at)+'? Những sửa đổi sau thời điểm này sẽ mất.'))return;
 for(const [id,b] of Object.entries(data.files))await FDB.put(id,b);
 DB=data.snapshot;normalizePosts(DB);save();log('Khôi phục bản lưu','system','');logout();location.reload();
};
