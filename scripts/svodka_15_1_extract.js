// Chạy trong trang svodka.vsp/KhaiThacBomEps.aspx (15.1) SAU KHI đã chọn kỳ + МСП (ЦТП-2, ЦТК-3, RP-1, RP-2, RP-3) và bấm Просмотр.
// Trả về JSON: {"2026-12-13": {"R2C":[m3,t], "R1N":[m3,t], "R1V":[m3,t,wc], "R2V":[m3,t], "P2K":[m3,t], "P2V":[m3,t], "K3K":[m3,t], "K3C":[m3,t], "K3V":[m3,t]}, ...}
// Nguồn: mục 1.2 Откачка на УБН (bảng 20 cột: Дата, ГТС, Направление, м3/сут, баррель/сут, т/сут, ..., Обводненность (cột 13)).
(() => {
  const ab = {'RP-1 > 7.VSP-02(ВСП)': 'R1V', 'RP-1 > 9.Vietsovpetro-2(VRJ)': 'R1N', 'RP-2 > 12.VSP-02(CTC)': 'R2C', 'RP-2 > 7.VSP-02(ВСП)': 'R2V',
    'ЦТК-3 > 1.ChiLinh(ВСП)': 'K3V', 'ЦТК-3 > 13.ChiLinh(KNT)': 'K3K', 'ЦТК-3 > 3.ChiLinh(CNV)': 'K3C', 'ЦТП-2 > 1.ChiLinh(ВСП)': 'P2V', 'ЦТП-2 > 13.ChiLinh(KNT)': 'P2K'};
  const num = (s) => (s === '' ? null : Number(s.replace(/,/g, '')));
  const D = {}, unknown = {};
  [...document.querySelectorAll('tr')].filter((tr) => tr.cells.length === 20 && /^\d\d\/\d\d\/\d{4}$/.test((tr.cells[0].innerText || '').trim())).forEach((r) => {
    const c = [...r.cells].map((x) => x.innerText.trim());
    if (!/^\d+\./.test(c[2])) return;
    const key = c[1] + ' > ' + c[2], k = ab[key];
    if (!k) { unknown[key] = 1; return; }
    const [dd, mm, yy] = c[0].split('/'); const d = `${yy}-${mm}-${dd}`;
    D[d] = D[d] || {};
    D[d][k] = k === 'R1V' ? [num(c[3]), num(c[5]), num(c[12])] : [num(c[3]), num(c[5])];
  });
  return JSON.stringify({data: D, unknown_directions: Object.keys(unknown)});
})()
