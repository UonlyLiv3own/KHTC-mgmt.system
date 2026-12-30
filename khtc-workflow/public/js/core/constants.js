'use strict';
/* KHTC-WorkFlow — lõi dữ liệu, quy tắc thời gian, phân quyền, tệp, nhật ký.
   Dữ liệu demo lưu trong localStorage (siêu dữ liệu) và IndexedDB (tệp).
   Khi triển khai thật: thay lớp lưu trữ (load/save/FDB) bằng Supabase (PostgreSQL + Auth + Storage + RLS). */

const LS_KEY = 'khtc_workflow_db_v1';
const ROLES = { admin: 'Admin', ql: 'Quản lý', pcvt: 'Pháp chế – Văn thư', cb: 'Cán bộ nghiệp vụ' };
const TASK_ST = { cho_scan:'Chờ số hóa', cho_tiep_nhan: 'Chờ tiếp nhận', da_tiep_nhan: 'Đã tiếp nhận', dang_xu_ly: 'Đang xử lý', cho_phoi_hop: 'Chờ phối hợp', cho_bo_sung: 'Chờ bổ sung', tam_dung: 'Tạm dừng', cho_duyet: 'Chờ duyệt', lam_lai: 'Yêu cầu làm lại', hoan_thanh: 'Hoàn thành', da_huy: 'Đã hủy' };
const PRIO = { binh_thuong: 'Bình thường', cao: 'Ưu tiên cao', khan: 'Khẩn' };
const DOC_ST = { moi: 'Mới tiếp nhận', dang_kiem_tra: 'Đang kiểm tra', cho_bo_sung: 'Chờ bổ sung', hop_le: 'Hợp lệ' };
const SCAN_ST = { chua_du_dk: 'Chưa đủ điều kiện', cho_scan: 'Hợp lệ chờ scan', dang_so_hoa: 'Đang số hóa', da_scan: 'Đã scan' };
const HAND_ST = { khong: 'Không yêu cầu', chua: 'Chưa bàn giao', cho_xn: 'Chờ xác nhận', da: 'Đã bàn giao', sai_lech: 'Có sai lệch' };
const STATE_META = {
  khong_han: ['Không thời hạn', 'gray'], con_han: ['Còn hạn', 'blue'], sap_han: ['Sắp đến hạn', 'yellow'],
  trong_ngay: ['Đến hạn hôm nay', 'orange'], qua_han: ['Quá hạn', 'red'], cho_duyet: ['Chờ duyệt', 'purple'],
  xong: ['Hoàn thành', 'green'], xong_dung: ['Hoàn thành đúng hạn', 'green'], xong_tre: ['Hoàn thành trễ hạn', 'green2'],
  tam_dung: ['Tạm dừng', 'gray'], huy: ['Đã hủy', 'gray']
};
STATE_META.cho_scan=['Chờ PC–VT scan','purple'];
const ACTIVE_ST = ['cho_scan','cho_tiep_nhan', 'da_tiep_nhan', 'dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung', 'tam_dung', 'cho_duyet', 'lam_lai'];
const OPEN_ST = ['cho_scan','cho_tiep_nhan', 'da_tiep_nhan', 'dang_xu_ly', 'cho_phoi_hop', 'cho_bo_sung', 'tam_dung', 'lam_lai'];

let DB = null, ME = null;

/* ---------- tiện ích ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const now = () => new Date().toISOString();
const pad = n => String(n).padStart(2, '0');
const ymd = d => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtD = i => { if (!i) return '—'; const d = new Date(i); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const fmtDT = i => { if (!i) return '—'; const d = new Date(i); return `${pad(d.getHours())}:${pad(d.getMinutes())} ${fmtD(i)}`; };
const fmtMoney = n => (n || n === 0) && n !== '' ? Number(n).toLocaleString('vi-VN') + ' đ' : '—';
const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.ceil(b / 1024) + ' KB';
const fmtDur = ms => { if (ms == null || isNaN(ms)) return '—'; const h = ms / 3600e3; if (h < 1) return Math.round(ms / 60000) + ' phút'; if (h < 48) return h.toFixed(1).replace('.', ',') + ' giờ'; return (h / 24).toFixed(1).replace('.', ',') + ' ngày'; };
const pct = (a, b) => b ? Math.round(a * 1000 / b) / 10 + '%' : 'Chưa có dữ liệu';

function sha256(msg) {
  const utf = unescape(encodeURIComponent(msg)), K = [], H = [];
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let p = 2, n = 0; n < 64; p++) {
    let ok = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; }
    if (ok) { if (n < 8) H[n] = frac(Math.pow(p, 1 / 2)); K[n] = frac(Math.pow(p, 1 / 3)); n++; }
  }
  const l = utf.length, w = new Array((((l + 64) >> 6) << 4) + 16).fill(0);
  for (let i = 0; i < l; i++) w[i >> 2] |= utf.charCodeAt(i) << (24 - (i % 4) * 8);
  w[l >> 2] |= 0x80 << (24 - (l % 4) * 8); w[(((l + 64) >> 6) << 4) + 15] = l * 8;
  const rr = (x, n) => (x >>> n) | (x << (32 - n)); const st = H.slice();
  for (let j = 0; j < w.length; j += 16) {
    const W = w.slice(j, j + 16);
    for (let t = 16; t < 64; t++) {
      const s0 = rr(W[t - 15], 7) ^ rr(W[t - 15], 18) ^ (W[t - 15] >>> 3), s1 = rr(W[t - 2], 17) ^ rr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = st;
    for (let t = 0; t < 64; t++) {
      const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[t] + W[t]) | 0;
      const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => st[i] = (st[i] + v) | 0);
  }
  return st.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const hashPw = (pw, salt) => sha256(salt + '|' + pw);

