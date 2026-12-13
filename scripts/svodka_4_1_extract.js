// Chạy trong trang svodka.vsp/TauDauHangNgay.aspx (4.1) SAU KHI đã chọn kỳ và bấm Просмотр.
// Trả về JSON: {"2026-12-13": {"UBN_VSP02": t, "UBN_CHILINH": t}, ...}
// Nguồn: mục 1.2 Поступление нефти в УБН, тонн – cột "за 24 часа" (bảng 12 cột; lần xuất hiện ĐẦU TIÊN của mỗi cặp ngày/УБН).
(() => {
  const D = {}, seen = {};
  [...document.querySelectorAll('tr')].filter((tr) => tr.cells.length === 12 && /^\d\d\/\d\d\/\d{4}$/.test((tr.cells[0].innerText || '').trim())).forEach((r) => {
    const c = [...r.cells].map((x) => x.innerText.trim());
    const k = c[0] + '|' + c[1]; if (seen[k]) return; seen[k] = 1;
    const [dd, mm, yy] = c[0].split('/'); const d = `${yy}-${mm}-${dd}`;
    const v = c[10] === '' ? null : Number(c[10].replace(/,/g, ''));
    D[d] = D[d] || {};
    if (c[1] === 'VSP-02') D[d].UBN_VSP02 = v;
    if (c[1] === 'ChiLinh') D[d].UBN_CHILINH = v;
  });
  return JSON.stringify(D);
})()
