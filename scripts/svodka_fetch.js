// Lấy số thô từ svodka.vsp cho một khoảng ngày (≤ 1 tháng), không cần bấm tay.
// Cách dùng (Claude in Chrome, javascript_tool) trên một trang tĩnh cùng miền, ví dụ http://svodka.vsp/favicon.ico:
//   1) dán toàn bộ file này để khai báo hàm;
//   2) svodkaFetch('12/12/2026', '13/12/2026')  -> chạy nền, kết quả ở window.__svodka và localStorage['svodka_fetch'];
//   3) đọc kết quả theo từng đoạn: window.__svodkaText.slice(0, 900), slice(900, 1800)...
// Kết quả: {"M15": {"YYYY-MM": [[dd/mm/yyyy, ГТС, направление, м3, т, обводн.%], ...]},
//           "M41": {"YYYY-MM": [[dd/mm/yyyy, УБН, т за 24 часа], ...]}}  -> dùng cho scripts/update_from_raw.py
(() => {
  const mkFrame = (src) => new Promise((res) => {
    const fr = document.createElement('iframe');
    fr.style.cssText = 'width:1200px;height:600px;position:fixed;left:-5000px;top:0';
    fr.onload = () => res(fr); fr.src = src; document.body.appendChild(fr);
  });
  const waitLoad = (fr, ms) => new Promise((res, rej) => {
    const t = setTimeout(() => rej('timeout'), ms); fr.onload = () => { clearTimeout(t); res(); };
  });
  // Chọn kỳ + danh sách (want = null: chọn tất cả), bấm Просмотр, trả về các dòng bảng có ncell ô.
  const runQ = async (src, from, to, want, ncell, ms) => {
    const fr = await mkFrame(src);
    try {
      const w = fr.contentWindow, c = w.ASPx.GetControlCollection();
      const [d1, m1, y1] = from.split('/').map(Number), [d2, m2, y2] = to.split('/').map(Number);
      c.Get('ctl00_MainContent_ngayNhapPicker').SetDate(new w.Date(y1, m1 - 1, d1));
      c.Get('ctl00_MainContent_todatePicker').SetDate(new w.Date(y2, m2 - 1, d2));
      const lb = c.Get('ctl00_MainContent_listGian_DDD_DDTC_listBox'); const names = [], idx = [];
      for (let i = 0; i < lb.GetItemCount(); i++) {
        const t = lb.GetItem(i).text;
        if (want ? want.includes(t) : !/select all|все/i.test(t)) { names.push(t); idx.push(i); }
      }
      lb.UnselectAll(); lb.SelectIndices(idx); c.Get('ctl00_MainContent_listGian').SetText(names.join(','));
      const p = waitLoad(fr, ms || 300000); c.Get('ctl00_MainContent_View_GiengBtn').DoClick(); await p;
      return [...fr.contentDocument.querySelectorAll('tr')]
        .filter((tr) => tr.cells.length === ncell && /^\d\d\/\d\d\/\d{4}$/.test((tr.cells[0].textContent || '').trim()))
        .map((r) => [...r.cells].map((x) => x.textContent.trim()));
    } finally { fr.remove(); }
  };
  const month = (d) => d.slice(6) + '-' + d.slice(3, 5);
  window.svodkaFetch = (from, to) => {
    window.__svodka = null; window.__svodkaText = '';
    return (async () => {
      const out = {M15: {}, M41: {}, err: []};
      try {   // 15.1 → 1.2 Откачка на УБН (bảng 20 cột; cột 4 = м3, 6 = т, 13 = % nước)
        const r = await runQ('/KhaiThacBomEps.aspx', from, to, ['ЦТП-2', 'ЦТК-3', 'RP-1', 'RP-2', 'RP-3'], 20);
        r.filter((c) => /^\d+\./.test(c[2])).forEach((c) => (out.M15[month(c[0])] = out.M15[month(c[0])] || []).push([c[0], c[1], c[2], c[3], c[5], c[12]]));
      } catch (e) { out.err.push('15.1: ' + e); }
      try {   // 4.1 Поступление нефти в УБН – cột "за 24 часа" (bảng 12 cột, lần xuất hiện đầu tiên mỗi ngày/УБН)
        const r = await runQ('/TauDauHangNgay.aspx', from, to, null, 12); const seen = {};
        r.forEach((c) => { const k = c[0] + '|' + c[1]; if (seen[k]) return; seen[k] = 1; (out.M41[month(c[0])] = out.M41[month(c[0])] || []).push([c[0], c[1], c[10]]); });
      } catch (e) { out.err.push('4.1: ' + e); }
      window.__svodka = out; window.__svodkaText = JSON.stringify(out);
      try { localStorage.setItem('svodka_fetch', window.__svodkaText); } catch (_) {}
      return out;
    })();
  };
  return 'svodkaFetch sẵn sàng';
})();
