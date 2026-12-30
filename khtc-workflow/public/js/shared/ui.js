'use strict';
function toast(msg, type) {
  const el = document.createElement('div'); el.className = 'toast ' + (type || ''); el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), type === 'err' ? 6000 : 3200);
}
function modal(title, body, o = {}) {
  const m = document.createElement('div'); m.className = 'modal-bg';
  m.innerHTML = `<div role="dialog" aria-modal="true" class="modal ${o.wide ? 'wide' : ''}"><div class="modal-h"><b>${title}</b><button class="x" data-close>✕</button></div><div class="modal-b">${body}</div>${o.noOk ? '' : `<div class="modal-f"><button class="btn" data-close>Hủy</button><button class="btn pri" data-ok>${o.okText || 'Lưu'}</button></div>`}</div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => { if (e.target === m && !o.sticky) return; if (e.target.closest('[data-close]')) m.remove(); });
  const ok = m.querySelector('[data-ok]');
  if (ok) ok.addEventListener('click', async () => {
    ok.disabled = true;
    try { const r = await o.onOk(m); if (r !== false){m.finishDraft?.();m.remove()} } catch (e) { toast(e.message || String(e), 'err'); }
    ok.disabled = false;
  });
  if (o.onOpen) o.onOpen(m);
  if(o.draft)attachDraft(m,o.draft);
  const previous=document.activeElement;
  m.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!o.sticky&&!ok?.disabled){m.remove();previous?.focus();return}
    if(e.key!=='Tab')return;
    const controls=[...m.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.offsetWidth);
    const first=controls[0],last=controls.at(-1);
    if(e.shiftKey&&e.target===first){e.preventDefault();last?.focus()}
    else if(!e.shiftKey&&e.target===last){e.preventDefault();first?.focus()}
  });
  m.querySelector('button.x')?.focus();
  return m;
}
const fv = (m, n) => { const e = m.querySelector(`[name="${n}"]`); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
const ffiles = (m, n) => { const e = m.querySelector(`[name="${n}"]`); return e && e.files ? [...e.files] : []; };
function confirmBox(text, onYes) { modal('Xác nhận', `<p>${text}</p>`, { okText: 'Đồng ý', onOk: onYes }); }
function opts(list, sel, blank) { return (blank ? `<option value="">${blank}</option>` : '') + list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(l)}</option>`).join(''); }
const userOpts = (list, sel, blank) => opts(list.map(u => [u.id, uname(u.id)]), sel, blank);
const badge = (txt, cls) => `<span class="badge ${cls || 'gray'}">${txt}</span>`;
function taskBadges(t) {
  const s = dlState(t), m = STATE_META[s]; let h = '';
  if (isUrgent(t)) h += badge('🔥 Khẩn', 'red') + ' ';
  if (t.status === 'lam_lai') h += badge('🔄 Làm lại', s === 'qua_han' ? 'red' : 'blue') + ' ';
  h += badge(m[0], m[1]);
  return h;
}
const stBadge = t => badge(TASK_ST[t.status], { hoan_thanh: 'green', cho_duyet: 'purple', da_huy: 'gray', cho_tiep_nhan: 'gray', lam_lai: 'orange', tam_dung: 'gray' }[t.status] || 'blue');
function exportTable(title, head, rows, kind) {
  const tb = `<table border="1" cellspacing="0" cellpadding="4"><tr>${head.map(h => `<th style="background:#e8eefc">${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(String(c).replace(/<[^>]+>/g, ''))}</td>`).join('')}</tr>`).join('')}</table>`;
  const meta = `<p>Xuất bởi ${esc(uname(ME.id))} lúc ${fmtDT(now())}</p>`;
  if (kind === 'xls') {
    const blob = new Blob([`\ufeff<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><h3>${esc(title)}</h3>${meta}${tb}</body></html>`], { type: 'application/vnd.ms-excel' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = title.replace(/[^\w\u00C0-\u1EF9]+/g, '_') + '.xls'; a.click();
  } else {
    const w = window.open('', '_blank'); if (!w) return toast('Trình duyệt chặn cửa sổ in. Hãy cho phép cửa sổ bật lên.', 'err');
    w.document.write(`<html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:13px Arial;padding:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:4px 6px;text-align:left}</style></head><body><h2>${esc(title)}</h2>${meta}${tb}<script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }
  log('Xuất báo cáo', 'report', '', title + ' (' + kind + ', ' + rows.length + ' dòng)');
}
