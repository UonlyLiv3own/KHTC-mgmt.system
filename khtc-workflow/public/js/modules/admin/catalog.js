'use strict';
/* danh mục */
const CAT = [['docTypes', 'Loại chứng từ', [['name', 'Tên'], ['checklist', 'Danh mục kiểm tra (mỗi dòng một thành phần)', 'area']]], ['departments', 'Phòng ban giao hồ sơ', [['name', 'Tên']]], ['projects', 'Dự án, công trình', [['code', 'Mã'], ['name', 'Tên']]], ['delayCauses', 'Nguyên nhân chậm tiến độ', [['group', 'Nhóm'], ['name', 'Nguyên nhân']]], ['holidays', 'Ngày nghỉ, lễ hằng năm', [['date', 'Ngày (yyyy-mm-dd)'], ['name', 'Tên']]]];
// Danh mục mở độc quyền, giữ lựa chọn khi route() dựng lại giao diện.
let openCatalog = CAT[0][0];

function catalogHtml() {
  return '<div data-catalog-list>' + CAT.map(([k, t, f]) => {
    const expanded = openCatalog === k;
    return `<section class="card pad">
      <div style="display:flex;align-items:center;gap:12px">
        <h3 style="flex:1;min-width:0;margin:0">
          <button type="button" id="catalog-title-${k}" data-act="catToggle" data-k="${k}"
            aria-expanded="${expanded}" aria-controls="catalog-panel-${k}"
            style="display:flex;align-items:center;gap:10px;width:100%;padding:6px 0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer">
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20"
              style="flex:none;color:var(--pri);transition:transform .18s;transform:rotate(${expanded?90:0}deg)">
              <path d="M7 4l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            ${esc(t)}
          </button>
        </h3>
        <button type="button" class="btn sm pri" data-act="catadd" data-k="${k}">＋ Thêm</button>
      </div>
      <div role="region" aria-labelledby="catalog-title-${k}" id="catalog-panel-${k}" ${expanded?'':'hidden'} style="margin-top:10px;overflow-x:auto">
        <table class="tbl"><tbody>${DB[k].map(it => `<tr><td>${f.map(([n]) => esc(Array.isArray(it[n]) ? it[n].join('; ') : it[n])).join(' – ')}</td><td style="width:130px"><button class="btn sm" data-act="catedit" data-k="${k}" data-id="${it.id}">Sửa</button> <button class="btn sm" data-act="catdel" data-k="${k}" data-id="${it.id}">Xóa</button></td></tr>`).join('') || '<tr><td class="empty">Trống</td></tr>'}</tbody></table>
      </div>
    </section>`;
  }).join('') + '</div>';
}

ACT.catToggle = el => {
  openCatalog = openCatalog === el.dataset.k ? null : el.dataset.k;
  const list = el.closest('[data-catalog-list]');
  for (const button of list.querySelectorAll('[data-act="catToggle"]')) {
    const expanded = button.dataset.k === openCatalog;
    button.setAttribute('aria-expanded', String(expanded));
    button.querySelector('svg').style.transform = expanded ? 'rotate(90deg)' : 'rotate(0deg)';
    list.querySelector('#' + button.getAttribute('aria-controls')).hidden = !expanded;
  }
};

function catForm(k, it) {
  const f = CAT.find(c => c[0] === k)[2];
  return f.map(([n, l, t]) => `<div class="field"><label>${l}</label>${t === 'area' ? `<textarea name="${n}" rows="5">${esc(it ? (it[n] || []).join('\n') : '')}</textarea>` : `<input name="${n}" value="${esc(it ? it[n] : '')}">`}</div>`).join('');
}
function catSave(k, m, it) {
  const f = CAT.find(c => c[0] === k)[2], o = it || { id: uid('x') };
  f.forEach(([n, , t]) => { o[n] = t === 'area' ? fv(m, n).split('\n').map(s => s.trim()).filter(Boolean) : fv(m, n); });
  if (!f.every(([n, , t]) => t === 'area' || o[n])) throw new Error('Hãy nhập đủ thông tin.');
  if (k === 'holidays' && !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) throw new Error('Ngày phải có dạng yyyy-mm-dd');
  if (!it) DB[k].push(o); save(); log('Sửa danh mục', k, o.id); route();
}
ACT.catadd = el => { const k = el.dataset.k; modal('Thêm', catForm(k), { onOk: m => { if (openCatalog !== k) ACT.catToggle(el); return catSave(k, m); } }); };
ACT.catedit = el => { const k = el.dataset.k, it = DB[k].find(x => x.id === el.dataset.id); modal('Sửa', catForm(k, it), { onOk: m => catSave(k, m, it) }); };
ACT.catdel = el => { const k = el.dataset.k; confirmBox('Xóa mục danh mục này? (Dữ liệu đã phát sinh không bị xóa)', () => { DB[k] = DB[k].filter(x => x.id !== el.dataset.id); save(); log('Xóa mục danh mục', k, el.dataset.id); route(); }); };

