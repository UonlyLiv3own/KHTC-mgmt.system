'use strict';
function normalizePosts(db){
 db.posts??=[];
 for(const p of db.posts){
  p.version??=1;
  p.at??=now();
  p.pinned??=!!p.notice;
  p.audience??=db.users.filter(u=>u.active).map(u=>u.id);
  p.title||='Tin nội bộ';
  p.body??='';
  p.read??={};
  for(const key of ['likes','files','comments','history'])p[key]??=[];
  for(const c of p.comments)c.id??=uid('c');
 }
}
