'use strict';
ACT.d_give = el => {
  const d = dctx(el);
  modal('Giao bản chính — ' + d.code, `<div class="field"><label>Người nhận *</label><select name="to">${userOpts(workers().filter(u => u.id !== d.holder), '', '— Chọn —')}</select></div>
  <div class="row2"><div class="field"><label>Số lượng</label><input type="number" min="1" name="qty" value="${lastCheck(d).originals || 1}"></div><div class="field"><label>Tình trạng chứng từ</label><input name="cond" value="Nguyên vẹn"></div></div><div class="field"><label>Ghi chú</label><input name="note"></div>`, {
    okText: 'Giao', onOk: m => {
      if (!fv(m, 'to')) throw new Error('Chọn người nhận.');
      reloadDB();
      if(DB.documents.find(x=>x.id===d.id)?.holder!==ME.id||DB.handovers.some(h=>h.docId===d.id&&h.status==='cho_xn')||!workers().some(u=>u.id===fv(m,'to')&&u.id!==ME.id)||!Number.isInteger(Number(fv(m,'qty')))||!(Number(fv(m,'qty'))>0))throw Error('Kiểm tra người giữ, số bộ và yêu cầu đang chờ.');
      DB.handovers.push({ id: uid('h'), docId: d.id, from: ME.id, to: fv(m, 'to'), qty: Number(fv(m, 'qty')), condition: fv(m, 'cond'), note: fv(m, 'note'), requestedAt: now(), confirmedAt: null, status: 'cho_xn' });
      log('Giao bản chính', 'doc', d.id, `${d.code} → ${uShort(fv(m, 'to'))}`); notify([fv(m, 'to')], `Cần xác nhận nhận bản chính: ${d.code}`, '#/docs/' + d.id, 'handover'); save(); route();
    }
  });
};
ACT.d_confirm = el => {
  const d = dctx(el);
  modal('Xác nhận nhận bản chính — ' + d.code, `<div class="field"><label>Kết quả</label><select name="r"><option value="da">Đã nhận đúng số lượng, tình trạng tốt</option><option value="sai_lech">Có sai lệch</option></select></div><div class="field"><label>Ghi chú (bắt buộc nếu sai lệch)</label><input name="note"></div>`, {
    okText: 'Xác nhận', onOk: m => {
      if (fv(m, 'r') === 'sai_lech' && !fv(m, 'note')) throw new Error('Hãy mô tả sai lệch.');
      reloadDB(); const dd = DB.documents.find(x => x.id === d.id), h = DB.handovers.find(x => x.docId === d.id && x.status === 'cho_xn' && x.to === ME.id); if (!h||dd.holder!==h.from) throw new Error('Không còn yêu cầu bàn giao chờ xác nhận.');
      h.status = fv(m, 'r'); h.confirmedAt = now(); if (fv(m, 'note')) h.note = (h.note ? h.note + '; ' : '') + fv(m, 'note'); if(h.status==='da'){dd.holder=ME.id;if(isPcvt()&&!readyDoc(dd))syncScans(dd);}
      log('Xác nhận nhận bản chính', 'doc', dd.id, dd.code); notify([h.from], `${uShort(ME.id)} ${h.status==='da'?'đã nhận':'báo sai lệch'} bản chính ${dd.code}`, '#/docs/' + dd.id); save(); route();
    }
  });
};
ACT.d_assign = el => { const d = dctx(el); taskForm({ docId: d.id }); };

/* ---- hàng chờ phân công ---- */
