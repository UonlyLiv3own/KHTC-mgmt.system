'use strict';
/* tài nguyên */
function usageHtml() {
  const bytes = Object.values(DB.files).reduce((s, f) => s + f.size, 0), dbMB = JSON.stringify(DB).length / 1048576;
  const lvl = p => p >= 85 ? ['red', 'Báo quản lý, kiểm tra bản sao, chốt phương án'] : p >= 70 ? ['yellow', 'Dự báo ngày chạm hạn mức, chuẩn bị phương án'] : ['green', 'Theo dõi định kỳ'];
  const latest = {}; DB.usage.forEach(u => latest[u.name] = u);
  const rows = Object.values(latest).map(u => { const p = Math.round(u.used / u.limit * 100), l = lvl(p); return `<tr><td>${esc(u.name)}</td><td>${u.used} / ${u.limit} ${esc(u.unit)}</td><td>${badge(p + '%', l[0])}</td><td>${l[1]}</td><td>${fmtD(u.at)}</td></tr>`; }).join('');
  return `<div class="card pad"><h3>Ước tính từ bản chạy này</h3><p>Dữ liệu nghiệp vụ: <b>${dbMB.toFixed(2)} MB</b> · Kho file: <b>${fmtSize(bytes)}</b> (${Object.keys(DB.files).length} tệp)</p></div>
  <div class="card pad"><div class="page-h" style="margin:0"><h3>Số liệu thực tế từ trang quản trị dịch vụ</h3><button class="btn pri sm" data-act="addusage">＋ Ghi số liệu</button></div><table class="tbl"><thead><tr><th>Chỉ tiêu</th><th>Sử dụng</th><th>Tỷ lệ</th><th>Hành động đề xuất</th><th>Ngày ghi</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="empty">Chưa có số liệu. Ví dụ: PostgreSQL 70/500 MB, Kho file 820/1000 MB, Lưu lượng ra 4/5 GB.</td></tr>'}</tbody></table>
  <p class="muted small">Ngưỡng: &lt;70% theo dõi; 70–85% dự báo; ≥85% báo quản lý. Nhớ thử phục hồi sao lưu trước khi dùng chứng từ thật; sao lưu CSDL không bao gồm nội dung file Storage.</p></div>`;
}
ACT.addusage = () => modal('Ghi số liệu sử dụng', `<div class="field"><label>Chỉ tiêu</label><select name="n"><option>Dữ liệu PostgreSQL</option><option>Kho file</option><option>Lưu lượng ra</option></select></div><div class="row3"><div class="field"><label>Đã dùng</label><input type="number" name="u" step="any"></div><div class="field"><label>Hạn mức</label><input type="number" name="l" step="any"></div><div class="field"><label>Đơn vị</label><select name="un"><option>MB</option><option>GB</option></select></div></div>`, { onOk: m => { if (!(Number(fv(m, 'u')) >= 0) || !(Number(fv(m, 'l')) > 0)) throw new Error('Nhập số hợp lệ'); DB.usage.push({ id: uid('us'), name: fv(m, 'n'), used: Number(fv(m, 'u')), limit: Number(fv(m, 'l')), unit: fv(m, 'un'), at: now() }); save(); route(); } });




