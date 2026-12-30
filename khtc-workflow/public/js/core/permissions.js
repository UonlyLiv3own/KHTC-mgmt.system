'use strict';
/* ---------- người dùng và phân quyền ---------- */
const userById = id => DB.users.find(u => u.id === id);
const uname = id => { const u = userById(id); return u ? (u.nick ? `${u.nick} (${u.username})` : u.username) : '—'; };
const uShort = id => { const u = userById(id); return u ? u.username : '—'; };
const isAdmin = (u = ME) => !!u && u.role === 'admin';
const isPcvt = (u = ME) => !!u && u.role === 'pcvt';
function isMgr(u = ME) {
  if (!u) return false; if (u.role === 'ql') return true; const n = new Date();
  return !!DB.settings.enableDelegation && DB.delegations.some(d => d.userId === u.id && !d.revoked && new Date(d.from) <= n && new Date(d.to) >= n);
}
const workers = () => DB.users.filter(u => u.active && (u.role === 'cb' || u.role === 'pcvt'));
const involved = (t, id) => t.primary === id || (t.coops || []).includes(id);
function canSeeTask(t, u = ME) { if (isAdmin(u) || isMgr(u)) return true; return involved(t, u.id) || t.assigner === u.id; }
function canSeeDoc(d, u = ME) {
  if (isAdmin(u) || isMgr(u) || isPcvt(u)) return true;
  if (d.holder === u.id) return true;
  if (DB.handovers.some(h => h.docId === d.id && (h.status==='cho_xn' && h.to===u.id))) return true;
  return DB.tasks.some(t => t.docId === d.id && involved(t, u.id));
}
const visibleTasks = () => DB.tasks.filter(t => canSeeTask(t));

/* ---------- nhật ký, thông báo ---------- */
function log(action, objType, objId, detail) {
  DB.audit.push({ id: uid('a'), at: now(), by: ME ? ME.id : null, action, objType, objId, detail: detail || '' });

  save();
}
function notify(userIds, text, link, kind) {
  [...new Set(userIds)].filter(id => id && (!ME || id !== ME.id)).forEach(id => DB.notifications.push({ id: uid('n'), to: id, at: now(), text, link: link || '', kind: kind || 'info', read: false }));
  save();
}
const mgrIds = () => DB.users.filter(u => u.active && (u.role === 'ql' || isMgr(u))).map(u => u.id);
function hist(t, act, text) { t.history.push({ at: now(), by: ME ? ME.id : null, act, text: text || '' }); t.lastUpdate = now(); t.rev = (t.rev || 1) + 1; }

