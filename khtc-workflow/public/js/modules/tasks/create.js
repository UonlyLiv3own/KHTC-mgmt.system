'use strict';
/* Công việc: tạo/phân công, tiến độ, trình & duyệt, gia hạn, điều chuyển, lịch, công việc định kỳ */
const ACT = {};

function workload(id) {
  const ts = DB.tasks.filter(t => involved(t, id) && OPEN_ST.includes(t.status));
  return { open: ts.length, urgent: ts.filter(isUrgent).length, soon: ts.filter(t => ['sap_han', 'trong_ngay'].includes(dlState(t))).length, over: ts.filter(t => dlState(t) === 'qua_han').length };
}
const workerOpts = (sel, blank) => opts(workers().map(u => { const w = workload(u.id); return [u.id, `${uname(u.id)} · đang làm ${w.open}, khẩn ${w.urgent}, quá hạn ${w.over}`]; }), sel, blank);

function newCode(kind) {
  const y = new Date().getFullYear();
  if (kind === 'HS') return `KHTC-HS-${y}-${String(++DB.settings.docSeq).padStart(5, '0')}`;
  return `KHTC-CV-${y}-${String(++DB.settings.taskSeq).padStart(5, '0')}`;
}
function createTask(o) {
  if(!o.primary||(o.coops||[]).length>2||new Set([o.primary,...(o.coops||[])]).size!==1+(o.coops||[]).length)throw Error('Chọn một người chính và tối đa hai người phối hợp khác nhau.');
  const t = {
    id: uid('t'), code: newCode('CV'), title: o.title, source: o.docId ? 'chung_tu' : 'truc_tiep', docId: o.docId || null, content: o.content || '', expected: o.expected || '',
    assigner: o.assigner || ME.id, primary: o.primary, coops: o.coops || [], projectId: o.projectId || '', assignedAt: now(), deadline: o.deadline || null, origDeadline: o.deadline || null, extCount: 0,
    priority: o.priority || 'binh_thuong', status: 'cho_tiep_nhan', progress: 0, round: 1, parentId: o.parentId || null, recurringId: o.recurringId || null, periodKey: o.periodKey || null,
    files: o.files || [], note: o.note || '', acceptedAt: null, startedAt: null, lastUpdate: now(), submittedAt: null, approvedAt: null, late: false,
    results: [], progressLog: [], extensions: [], comments: [], history: [], delay: null, transferReq: null, rev: 1
  };
  DB.tasks.push(t);
  hist(t, 'Giao việc', `Giao cho ${uname(t.primary)}${t.coops.length ? ', phối hợp: ' + t.coops.map(uname).join(', ') : ''}`);
  if(t.priority==='khan')notify([t.primary,...t.coops], 'Giao việc khẩn · '+t.title,'#/tasks/'+t.id,'urgent');
  log('Giao việc', 'task', t.id, `${t.code} → ${uname(t.primary)}`);
  save(); return t;
}

/* ---- biểu mẫu tạo / phân công ---- */
function deadlineFields(def) {
  def = def || {};
  const h = pad(DB.settings.defaultDueHour);
  return `<div class="field"><label>Thời hạn</label><div class="radios">
  <label><input type="radio" name="dtype" value="none" ${def.none !== false ? 'checked' : ''}> Không thời hạn</label>
  <label><input type="radio" name="dtype" value="date"> Có thời hạn</label>
  <label><input type="radio" name="dtype" value="khan_ngay"> 🔥 Xử lý ngay</label>
  <label><input type="radio" name="dtype" value="khan_trong_ngay"> 🔥 Trong ngày</label>
  <label><input type="radio" name="dtype" value="khan_24h"> 🔥 Trong 24 giờ</label>
  <label><input type="radio" name="dtype" value="khan_tuychinh"> 🔥 Tùy chỉnh</label></div></div>
  <div class="row3 dl-sub">
   <div class="field"><label>Ngày hạn</label><input type="date" name="ddate" min="${ymd(new Date())}"></div>
   <div class="field"><label>Giờ hạn (mặc định ${h}:00)</label><input type="time" name="dtime" value="${h}:00"></div>
   <div class="field"><label>Nhanh: sau N ngày làm việc</label><input type="number" min="1" max="60" name="dwork" placeholder="VD: 3"></div>
  </div>
  <div class="row3 dl-sub"><div class="field"><label>Xử lý ngay: số phút</label><input type="number" min="5" name="dmin" value="120"></div>
   <div class="field"><label>Tùy chỉnh khẩn: ngày giờ</label><input type="datetime-local" name="dcustom"></div><div></div></div>
  <p class="muted small">Hạn tính theo ngày làm việc (không tính T7, CN, ngày lễ); giờ hết hạn mặc định ${h}:00. Giờ kết thúc làm việc cấu hình: ${DB.settings.endWorkHour}:00.</p>`;
}
function bindDeadline(m) {
  const w = m.querySelector('[name=dwork]'), d = m.querySelector('[name=ddate]');
  if (w) w.addEventListener('input', () => { if (w.value) { d.value = ymd(addWorkdays(new Date(), Number(w.value))); m.querySelector('[name=dtype][value=date]').checked = true; } });
  if (d) d.addEventListener('change', () => { if (d.value) m.querySelector('[name=dtype][value=date]').checked = true; });
}
function readDeadline(m) {
  const type = (m.querySelector('[name=dtype]:checked') || {}).value || 'none';
  if (type === 'none') return { deadline: null };
  if (type === 'date') {
    const d = fv(m, 'ddate'); if (!d) throw new Error('Hãy chọn ngày hạn.');
    const dt = new Date(d + 'T' + (fv(m, 'dtime') || pad(DB.settings.defaultDueHour) + ':00'));
    if (dt < new Date()) throw new Error('Thời hạn không được ở quá khứ.');
    return { deadline: dt.toISOString(), warnNonWork: !isWorkday(dt) };
  }
  let dt = null;
  if (type === 'khan_ngay') dt = urgentDeadline('ngay', fv(m, 'dmin')); else if (type === 'khan_trong_ngay') dt = urgentDeadline('trong_ngay'); else if (type === 'khan_24h') dt = urgentDeadline('24h'); else dt = urgentDeadline('tuychinh', fv(m, 'dcustom'));
  if (!dt) throw new Error('Hãy nhập ngày giờ tùy chỉnh.');
  if(dt&&!(dt>new Date()))throw Error('Chọn thời hạn trong tương lai.');
  return { deadline: dt.toISOString(), urgent: true };
}

function taskForm(o = {}) {
  if(!isMgr())throw Error('Chỉ quản lý được phân công.');
  const doc = o.docId ? DB.documents.find(d => d.id === o.docId) : null;
  const body = `${doc ? `<div class="info">Giao việc từ hồ sơ <b>${esc(doc.code)}</b> — ${esc(doc.summary)}</div>` : ''}
  <div class="field"><label>Tên công việc *</label><input name="title" value="${esc(o.title || (doc ? 'Xử lý ' + doc.summary : ''))}"></div>
  <div class="field"><label>Nội dung yêu cầu *</label><textarea name="content" rows="3">${esc(o.content || '')}</textarea></div>
  <div class="field"><label>Kết quả mong muốn (đầu ra) *</label><input name="expected" placeholder="VD: Báo cáo số liệu bằng Excel"></div>
  <div class="row2"><div class="field"><label>Người phụ trách chính * (một người)</label><select name="primary">${workerOpts('', '— Chọn —')}</select></div>
  <div class="field"><label>Mức độ ưu tiên *</label><select name="priority">${opts(Object.entries(PRIO), 'binh_thuong')}</select></div></div>
  <div class="row2"><div class="field"><label>Người phối hợp 1 (tối đa 2)</label><select name="coop1">${workerOpts('', '— Không —')}</select></div>
  <div class="field"><label>Người phối hợp 2</label><select name="coop2">${workerOpts('', '— Không —')}</select></div></div>
  <div class="field"><label>Dự án liên quan</label><select name="projectId">${opts(DB.projects.map(p => [p.id, p.code + ' – ' + p.name]), doc ? doc.projectId : '', '— Không —')}</select></div>
  ${deadlineFields()}
  <div class="field"><label>Tài liệu đính kèm (≤ ${DB.settings.maxFileMB} MB/tệp)</label><input type="file" name="files" multiple></div>
  <div class="field"><label>Ghi chú</label><input name="note"></div>`;
  modal(o.parentId ? 'Tạo công việc con' : (doc ? 'Phân công hồ sơ' : 'Tạo công việc trực tiếp'), body, {
    draft:'task.'+(o.docId||'')+'.'+(o.parentId||''),wide: true, okText: 'Giao việc', onOpen: bindDeadline,
    onOk: async m => {
      const title = fv(m, 'title'), content = fv(m, 'content'), expected = fv(m, 'expected'), primary = fv(m, 'primary');
      if (!title || !content || !expected || !primary) throw new Error('Hãy nhập đủ các trường bắt buộc (*).');
      const coops = [fv(m, 'coop1'), fv(m, 'coop2')].filter(Boolean);
      if (coops.includes(primary) || (coops.length === 2 && coops[0] === coops[1])) throw new Error('Người phối hợp không được trùng người phụ trách chính hoặc trùng nhau.');
      const dl = readDeadline(m);
      if (dl.warnNonWork && !confirm('Ngày hạn rơi vào ngày nghỉ/lễ. Vẫn giao việc?')) return false;
      let priority = fv(m, 'priority'); if (dl.urgent) priority = 'khan';
      const ids = await storeFiles(ffiles(m, 'files'), 'task', 'new');
      reloadDB();
      const current=doc&&DB.documents.find(d=>d.id===doc.id);
      if(doc&&(!current||current.status!=='hop_le'||(!doc.assigned&&!docWaiting(current))))throw Error('Hồ sơ đã thay đổi. Hãy mở lại để kiểm tra phân công.');
      const t = createTask({ title, content, expected, primary, coops, priority, deadline: dl.deadline, projectId: fv(m, 'projectId'), docId: o.docId, parentId: o.parentId, files: ids, note: fv(m, 'note') });
      ids.forEach(i => { DB.files[i].ref = t.id; });
      if (doc) { const d = DB.documents.find(x => x.id === doc.id); d.assigned = true; log('Phân công hồ sơ', 'doc', d.id, `${d.code} → ${t.code}`); }
      save(); toast('Đã giao việc ' + t.code, 'ok'); location.hash = '#/tasks/' + t.id; route();
    }
  });
}

/* ---- danh sách ---- */
