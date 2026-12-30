'use strict';
/* ---------- IndexedDB cho tệp ---------- */
const FDB = {
  _db: null,
  open() { return this._db ? Promise.resolve(this._db) : new Promise((res, rej) => { const r = indexedDB.open('khtc_files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { this._db = r.result; res(r.result); }; r.onerror = () => rej(r.error); }); },
  async put(id, blob) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); },
  async get(id) { const db = await this.open(); return new Promise((res, rej) => { const q = db.transaction('f').objectStore('f').get(id); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async del(id) { const db = await this.open(); return new Promise(res => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').delete(id); t.oncomplete = res; }); }
};
const EXT_OK = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];
/* Lưu danh sách File → trả về mảng id. Kiểm tra giới hạn, rồi đọc lại để xác nhận đã lưu đúng. */
async function storeFiles(fileList, kind, ref, opts = {}) {
  if(isAdmin()&&kind!=="post"&&fileList?.length) throw Error('Admin không tải tệp lên.');
  const arr = [...fileList || []]; if (!arr.length) return [];
  const s = DB.settings; let total = 0;
  for (const f of arr) {
    const ext = f.name.split('.').pop().toLowerCase();
    if (!EXT_OK.includes(ext)) throw new Error(`Tệp "${f.name}" không đúng định dạng (${EXT_OK.join(', ')}).`);
    if (opts.scan && !['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) throw new Error('Bản scan chỉ nhận PDF hoặc ảnh.');
    if(!f.size)throw Error('Tệp rỗng');
    if (f.size > s.maxFileMB * 1000000) throw new Error(`Tệp "${f.name}" vượt ${s.maxFileMB} MB.`);
    total += f.size;
  }
  if (total > s.maxBatchMB * 1000000) throw new Error(`Tổng dung lượng một lượt tải lên vượt ${s.maxBatchMB} MB.`);
  const ids = [];
  try {
    for (const f of arr) {
      const id = uid('f'); await FDB.put(id, f);
      const back = await FDB.get(id);
      if (!back || back.size !== f.size) throw new Error(`Không xác nhận được tệp "${f.name}" đã lưu thành công. Vui lòng thử lại.`);
      reloadDB();
      const ver = Object.values(DB.files).filter(x => x.kind === kind && x.ref === ref).length + 1;
      DB.files[id] = { id, name: f.name, size: f.size, type: f.type, kind, ref, ver, by: ME.id, at: now(), note: opts.note || '' };
      save(); ids.push(id);
    }
  } catch (e) { for (const id of ids) { await FDB.del(id); delete DB.files[id]; } save(); throw e; }
  return ids;
}
function canDownload(f) {
  if (isAdmin()) return false;
  if (f.kind === 'scan') return isPcvt();
  return true;
}
function fileLinks(ids) {
  return (ids || []).map(id => { const f = DB.files[id]; if (!f) return ''; return `<div class="fileline">📎 <a title="Xem trước" href="#" data-act="openfile" data-id="${id}">${esc(f.name)}</a> <span class="muted">v${f.ver} · ${fmtSize(f.size)} · ${esc(uname(f.by))} · ${fmtDT(f.at)}</span>${canDownload(f) ? ` <a href="#" data-act="dlfile" data-id="${id}" title="Tải xuống">⬇</a>` : ''}</div>`; }).join('') || '<span class="muted">Chưa có tệp</span>';
}

