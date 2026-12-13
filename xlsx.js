// Xuất Excel theo mẫu "He so can bang dau gian - FSO 09-1.xlsx" (giá trị, không kèm công thức)
(function () {
  const enc = new TextEncoder();
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const parts = [], central = []; let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), d = enc.encode(f.text), crc = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + d.length;
    }
    const cs = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)]);
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const colL = (n) => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const serial = (s) => (Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5;

  // style ids
  const S = {n: 0, title: 1, head: 2, sub: 3, inNum: 4, num: 5, date: 6, kimb: 7, note: 8, txt: 9, bold: 10, dr: 11, bh: 12, tot: 13, num2: 14, inDate: 15, fx: 16, bblue: 17};
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="4"><numFmt numFmtId="164" formatCode="#,##0.0;-#,##0.0;0.0"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy"/><numFmt numFmtId="166" formatCode="0.0000"/><numFmt numFmtId="167" formatCode="#,##0.00;-#,##0.00;0.00"/></numFmts>
<fonts count="7"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="13"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF0000FF"/><name val="Arial"/></font><font><i/><sz val="10"/><color rgb="FF595959"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF1F4E78"/><name val="Consolas"/></font></fonts>
<fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFCE4D6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2EFDA"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="18">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="165" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
<xf numFmtId="0" fontId="6" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="4" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  class Sheet {
    constructor(name) { this.name = name; this.rows = new Map(); this.merges = []; this.widths = {}; this.heights = {}; this.freeze = null; }
    set(r, c, v, s = 0) { if (!this.rows.has(r)) this.rows.set(r, new Map()); this.rows.get(r).set(c, {v, s}); }
    merge(r1, c1, r2, c2) { if (r1 !== r2 || c1 !== c2) this.merges.push(`${colL(c1)}${r1}:${colL(c2)}${r2}`); }
    xml() {
      let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
      x += '<sheetViews><sheetView workbookViewId="0">';
      if (this.freeze) { const [r, c] = this.freeze; x += `<pane xSplit="${c}" ySplit="${r - 1}" topLeftCell="${colL(c)}${r}" activePane="bottomRight" state="frozen"/>`; }
      x += '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="13.2"/>';
      const ws = Object.keys(this.widths).map(Number).sort((a, b) => a - b);
      if (ws.length) x += '<cols>' + ws.map((c) => `<col min="${c + 1}" max="${c + 1}" width="${this.widths[c]}" customWidth="1"/>`).join('') + '</cols>';
      x += '<sheetData>';
      for (const r of [...this.rows.keys()].sort((a, b) => a - b)) {
        const ht = this.heights[r] ? ` ht="${this.heights[r]}" customHeight="1"` : '';
        x += `<row r="${r}"${ht}>`;
        const cells = this.rows.get(r);
        for (const c of [...cells.keys()].sort((a, b) => a - b)) {
          const {v, s} = cells.get(c), ref = colL(c) + r, st = s ? ` s="${s}"` : '';
          if (v === null || v === undefined || v === '' || (typeof v === 'number' && !isFinite(v))) { if (s) x += `<c r="${ref}"${st}/>`; }
          else if (typeof v === 'number') x += `<c r="${ref}"${st}><v>${v}</v></c>`;
          else x += `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
        }
        x += '</row>';
      }
      x += '</sheetData>';
      if (this.merges.length) x += `<mergeCells count="${this.merges.length}">` + this.merges.map((m) => `<mergeCell ref="${m}"/>`).join('') + '</mergeCells>';
      return x + '</worksheet>';
    }
  }

  function book(sheets) {
    const files = [];
    files.push({name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'});
    files.push({name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'});
    files.push({name: 'xl/workbook.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'});
    files.push({name: 'xl/_rels/workbook.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`});
    files.push({name: 'xl/styles.xml', text: STYLES});
    sheets.forEach((s, i) => files.push({name: `xl/worksheets/sheet${i + 1}.xml`, text: s.xml()}));
    return zip(files);
  }

  // INPUT: 25 cột như file mẫu
  const INCOLS = [
    ['B', 'RỒNG – Dầu bơm đi (откачка)', 'Qн 09-3/12 (CTC) từ RP-2', 'т/сут', 'CPP_Proccessed data!AG'],
    ['C', 'RỒNG – Dầu bơm đi (откачка)', 'Qн 09-3 (NRDM) từ RP-1', 'т/сут', 'CPP_Proccessed data!F'],
    ['D', 'RỒNG – Dầu bơm đi (откачка)', 'Qн 09-1 từ RP-1', 'т/сут', 'CPP_Proccessed data!I'],
    ['E', 'RỒNG – Dầu bơm đi (откачка)', 'Qн 09-1 từ RP-2', 'т/сут', 'CPP_Proccessed data!L'],
    ['F', 'RỒNG – Dầu bơm đi (откачка)', 'Qн 09-1 từ RP-3', 'т/сут', 'CPP_Proccessed data!O'],
    ['G', 'RỒNG – Dầu đến УБН (поступление)', 'Qн 09-3/12 @УБН', 'т/сут', 'FSO_Processed data!K'],
    ['H', 'RỒNG – Dầu đến УБН (поступление)', 'Qн 09-3 @УБН', 'т/сут', 'FSO_Processed data!L'],
    ['I', 'RỒNG – Dầu đến УБН (поступление)', 'Qн TỔNG @УБН Rồng', 'т/сут', 'FSO_Processed data!Q'],
    ['J', 'RỒNG – Chất lỏng (cho ΔQинерт)', 'Qж CTC bơm từ RP-2', 'м³/сут', 'CPP_Proccessed data!AF'],
    ['K', 'RỒNG – Chất lỏng (cho ΔQинерт)', 'Qж 09-1 bơm từ RP-2', 'м³/сут', 'CPP_Proccessed data!K'],
    ['L', 'RỒNG – Chất lỏng (cho ΔQинерт)', 'Số đọc "Qж" NRDM RP-1', 'м³/сут', 'CPP_Proccessed data!E'],
    ['M', 'RỒNG – Chất lỏng (cho ΔQинерт)', 'Số đọc "Qж" 09-1 RP-1', 'м³/сут', 'CPP_Proccessed data!H'],
    ['N', 'RỒNG – Chất lỏng (cho ΔQинерт)', 'Обв-ть RP-1', '%', 'CPP_Proccessed data!G'],
    ['O', 'BẠCH HỔ – Dầu bơm đi (откачка)', 'Qн 09-2/09 (KNT) từ ЦТП-2', 'т/сут', 'CPP_Proccessed data!AA'],
    ['P', 'BẠCH HỔ – Dầu bơm đi (откачка)', 'Qн 09-2/09 (KNT) từ ЦТК-3', 'т/сут', 'CPP_Proccessed data!U'],
    ['Q', 'BẠCH HỔ – Dầu bơm đi (откачка)', 'Qн CNV từ ЦТК-3', 'т/сут', 'CPP_Proccessed data!R'],
    ['R', 'BẠCH HỔ – Dầu bơm đi (откачка)', 'Qн 09-1 từ ЦТП-2', 'т/сут', 'CPP_Proccessed data!AD'],
    ['S', 'BẠCH HỔ – Dầu bơm đi (откачка)', 'Qн 09-1 từ ЦТК-3', 'т/сут', 'CPP_Proccessed data!X'],
    ['T', 'BẠCH HỔ – Dầu đến УБН (поступление)', 'Qн 09-2/09 (KNT) @УБН', 'т/сут', 'FSO_Processed data!J'],
    ['U', 'BẠCH HỔ – Dầu đến УБН (поступление)', 'Qн CNV @УБН', 'т/сут', 'FSO_Processed data!M'],
    ['V', 'BẠCH HỔ – Dầu đến УБН (поступление)', 'Qн TỔNG @УБН BH', 'т/сут', 'FSO_Processed data!R'],
    ['W', 'BẠCH HỔ – Chất lỏng (cho ΔQинерт)', 'Qж KNT bơm từ ЦТП-2', 'м³/сут', 'CPP_Proccessed data!Z'],
    ['X', 'BẠCH HỔ – Chất lỏng (cho ΔQинерт)', 'Qж 09-1 bơm từ ЦТП-2', 'м³/сут', 'CPP_Proccessed data!AC'],
    ['Y', 'BẠCH HỔ – Chất lỏng (cho ΔQинерт)', 'Qж KNT bơm từ ЦТК-3', 'м³/сут', 'CPP_Proccessed data!T'],
    ['Z', 'BẠCH HỔ – Chất lỏng (cho ΔQинерт)', 'Qж 09-1 bơm từ ЦТК-3', 'м³/сут', 'CPP_Proccessed data!W'],
  ];
  // Thể tích đường ống – tham số cố định của file mẫu (sheet INPUT, D4:D7)
  const VONG = [['V ống RP-2 → УБН Rồng (VSP-02)', 644, 'CPP_Proccessed data, cột AR'], ['V ống RP-1 → УБН Rồng (VSP-02)', 290, 'CPP_Proccessed data, cột BN'], ['V ống ЦТП-2 → FSO BH (10+380+336)', 726, 'CPP_Proccessed data, cột DE'], ['V ống ЦТК-3 → FSO BH (10+336)', 346, 'CPP_Proccessed data, cột DP']];
  const UNIT = {otk: 'т/сут', ubn: 'т/сут', inr: 'т/сут', abs: 'т/сут', kimb: '—', otn: 'т/сут'};
  const FILL = {CT: S.dr, NRDM: S.dr, R091: S.dr, RTOT: S.tot, KNT: S.bh, CNV: S.bh, BH091: S.bh, BHTOT: S.tot, T091: S.tot};
  const groupHeader = (sh, row, c1, c2, txt) => { for (let c = c1; c <= c2; c++) sh.set(row, c, c === c1 ? txt : null, S.head); sh.merge(row, c1, row, c2); };

  function filterText(p, HS) {
    const L = (a) => (a && a.length ? a.join(', ') : 'Tất cả');
    return 'Lô: ' + (p.lo || []).map((c) => HS.TEN[c]).join('; ') + '  |  Thông số: ' + (p.metric || []).map((m) => HS.MNAME[m]).join(', ') +
      '  |  Năm: ' + L(p.y) + '  |  Tháng: ' + L(p.m) + '  |  Ngày: ' + L(p.dd) +
      '  |  Gộp theo: ' + ({day: 'Ngày', month: 'Tháng', year: 'Năm'}[p.g || 'day']) + ((p.g || 'day') !== 'day' ? ' (' + (p.agg === 'sum' ? 'Tổng' : 'Trung bình ngày') + ')' : '');
  }

  window.hsBuildWorkbook = function (p, view, summary, input, ky, HS) {
    const g = p.g || 'day', sumMode = g !== 'day' && p.agg === 'sum';
    const los = HS.ORDER.filter((c) => (p.lo || []).includes(c));
    const mets = HS.METRICS.filter((m) => (p.metric || []).includes(m));
    const fdesc = filterText(p, HS);
    const k = (ky && ky[0]) || {};

    // HƯỚNG DẪN
    const hd = new Sheet('HƯỚNG DẪN');
    hd.set(1, 0, '4 HỆ SỐ PHÂN TÍCH CHÊNH LỆCH DẦU: ĐIỂM BƠM TRÊN GIÀN → TÀU CHỨA (УБН/FSO)', S.title);
    hd.set(2, 0, 'Phạm vi: chỉ đoạn giàn (ЦТП/RP/ЦТК) → УБН/FSO, không tính từ giếng. File xuất từ trang theo dõi, chứa giá trị (không kèm công thức).', S.note);
    hd.set(3, 0, 'Bộ lọc khi xuất: ' + fdesc, S.note);
    ['#', 'Hệ số', 'Ý nghĩa', 'Công thức (rút gọn)', 'Đơn vị', 'Cách đọc'].forEach((h, i) => hd.set(5, i, h, S.head));
    const defs = [
      [1, 'ΔQинерт\n(инертность)', 'Chênh lệch do độ trễ dòng chảy trong ống: hôm nay УБН vẫn nhận một phần dầu “cũ” của hôm qua.', 'ΔQинерт = T × Qж(t) × [Qн(t−1)/Qж(t−1) − Qн(t)/Qж(t)]\nT = Vống / Qж tổng trên ống (phần của ngày)', 'т/сут', '> 0: dầu thực đến УБН nhiều hơn số tính theo điểm bơm; < 0: ít hơn. Cộng dồn dài ngày ≈ 0.'],
      [2, 'ΔQабс\n(абсолютное расхождение)', 'Chênh lệch tuyệt đối giữa dầu nhận tại УБН và dầu bơm đi từ giàn trong cùng ngày.', 'ΔQабс = Q@УБН − Q@откачка', 'т/сут', '< 0: hụt (hao hụt + sai số đo).'],
      [3, 'Kimb\n(коэффициент дисбаланса)', 'Tỷ số cân bằng giữa dầu nhận và dầu bơm.', 'Kimb = Q@УБН / Q@откачка', '—', 'Kimb = 1: cân bằng; < 1: УБН nhận ít hơn; > 1: nhận nhiều hơn.'],
      [4, 'ΔQотн\n(относительное отклонение)', 'Lệch pha giữa biến động ngày của УБН và của điểm bơm.', 'ΔQотн = [Q@УБН(t) − Q@УБН(t−1)] − [Q@откачка(t) − Q@откачка(t−1)]\n= ΔQабс(t) − ΔQабс(t−1)', 'т/сут', '≈ 0: hai điểm đo biến động cùng nhịp; lớn: sai số đo.'],
    ];
    defs.forEach((r, i) => { r.forEach((v, j) => hd.set(6 + i, j, v, j === 3 ? S.fx : S.txt)); hd.heights[6 + i] = 66; });
    Object.assign(hd.widths, {0: 5, 1: 24, 2: 42, 3: 58, 4: 10, 5: 46});

    // INPUT
    const ip = new Sheet('INPUT');
    ip.set(1, 0, 'THÔNG SỐ ĐẦU VÀO – ĐIỂM BƠM TỪ GIÀN (ЦТП/RP) → TÀU CHỨA (УБН/FSO)', S.title);
    ip.set(2, 0, 'Chữ xanh = số nhập tay. Ô trống = không bơm (tính như 0). Chỉ gồm các ngày khớp bộ lọc năm/tháng/ngày khi xuất.', S.note);
    ip.set(3, 0, 'THAM SỐ CỐ ĐỊNH – thể tích đường ống (dùng tính thời gian trễ T)', S.bold);
    VONG.forEach(([a, v, s], i) => { ip.set(4 + i, 0, a); ip.set(4 + i, 3, v, S.bblue); ip.set(4 + i, 4, 'm³'); ip.set(4 + i, 5, 'Nguồn: ' + s, S.note); ip.merge(4 + i, 0, 4 + i, 2); });
    ip.set(9, 0, 'Ngày', S.head); ip.set(10, 0, 'Дата', S.sub); ip.set(11, 0, null, S.sub); ip.set(12, 0, 'Nguồn →', S.sub);
    let gs = 1;
    INCOLS.forEach((c, i) => {
      const j = i + 1, fill = c[1].startsWith('RỒNG') ? S.dr : S.bh;
      ip.set(9, j, i === 0 || INCOLS[i - 1][1] !== c[1] ? c[1] : null, S.head);
      ip.set(10, j, c[2], fill); ip.set(11, j, c[3], S.sub); ip.set(12, j, c[4], S.sub);
      if (i === INCOLS.length - 1 || INCOLS[i + 1][1] !== c[1]) { ip.merge(9, gs, 9, j); gs = j + 1; }
      ip.widths[j] = 13;
    });
    ip.widths[0] = 12; ip.heights[10] = 42; ip.freeze = [13, 1];
    (input || []).forEach((r, i) => {
      ip.set(13 + i, 0, serial(r.d), S.inDate);
      INCOLS.forEach((c, j) => { const v = r[c[0]]; ip.set(13 + i, j + 1, v === null || v === undefined || v === '' ? null : +v, S.inNum); });
    });

    // TÍNH TOÁN
    const tt = new Sheet('TÍNH TOÁN');
    tt.set(1, 0, 'TÍNH 4 HỆ SỐ THEO ' + ({day: 'NGÀY', month: 'THÁNG', year: 'NĂM'}[g]) + ' – từ điểm bơm trên giàn đến УБН/FSO', S.title);
    ['ΔQинерт = T × [ Qн(t−1) × Qж(t)/Qж(t−1) − Qн(t) ]   (T = Vống / Qж tổng trên ống, ngày)', 'ΔQабс = Q@УБН − Q@откачка', 'Kimb = Q@УБН / Q@откачка',
      'ΔQотн = [Q@УБН(t) − Q@УБН(t−1)] − [Q@откачка(t) − Q@откачка(t−1)]', 'Đường ống chung nhiều lô (RP-1, ЦТП-2, ЦТК-3): ΔQинерт của lô = ΔQинерт đường ống × tỷ lệ Qн của lô trên ống đó.'].forEach((t, i) => tt.set(3 + i, 0, t, S.note));
    tt.set(8, 0, 'Bộ lọc: ' + fdesc, S.note);
    tt.set(9, 1, 'KẾT QUẢ THEO LÔ', S.bold);
    tt.set(10, 0, g === 'day' ? 'Ngày' : 'Kỳ', S.sub); tt.set(11, 0, g === 'day' ? 'Дата' : 'Период', S.sub); tt.set(12, 0, null, S.sub);
    const byKey = new Map(view.map((r) => [r.p + '|' + r.lo, r]));
    const periods = [...new Set(view.map((r) => r.p))].sort();
    los.forEach((lo, li) => {
      const c0 = 1 + li * mets.length;
      mets.forEach((m, mi) => {
        tt.set(10, c0 + mi, mi === 0 ? HS.TEN[lo] : null, FILL[lo]);
        tt.set(11, c0 + mi, HS.MNAME[m], FILL[lo]);
        tt.set(12, c0 + mi, sumMode && m !== 'kimb' ? 'т' : UNIT[m], FILL[lo]);
        tt.widths[c0 + mi] = 11;
      });
      tt.merge(10, c0, 10, c0 + mets.length - 1);
    });
    tt.widths[0] = 12; tt.heights[10] = 30; tt.freeze = [13, 1];
    periods.forEach((pp, i) => {
      const r = 13 + i;
      if (pp.length === 10) tt.set(r, 0, serial(pp), S.date); else tt.set(r, 0, pp.length === 7 ? pp.slice(5, 7) + '/' + pp.slice(0, 4) : pp, S.txt);
      los.forEach((lo, li) => {
        const row = byKey.get(pp + '|' + lo) || {};
        mets.forEach((m, mi) => tt.set(r, 1 + li * mets.length + mi, row[m] === null || row[m] === undefined ? null : +row[m], m === 'kimb' ? S.kimb : m === 'inr' ? S.num2 : S.num));
      });
    });

    // TỔNG HỢP
    const th = new Sheet('TỔNG HỢP');
    th.set(1, 0, 'TỔNG HỢP 4 HỆ SỐ THEO KỲ', S.title);
    th.set(3, 0, 'Từ ngày'); th.set(3, 1, k.tu ? serial(k.tu) : null, S.inDate);
    th.set(4, 0, 'Đến ngày'); th.set(4, 1, k.den ? serial(k.den) : null, S.inDate);
    th.set(5, 0, 'Số ngày'); th.set(5, 1, k.songay ?? null);
    th.set(6, 0, 'Bộ lọc: ' + fdesc, S.note);
    const hdr = [['Lô / khu vực', 'ten'], ['ΔQинерт\nTB ngày (т/сут)', 'inr_avg'], ['ΔQинерт\ntích lũy (т)', 'inr_sum'], ['ΔQабс\nTB ngày (т/сут)', 'abs_avg'], ['Kimb\nTB', 'kimb_avg'],
      ['ΔQотн\nTB ngày (т/сут)', 'otn_avg'], ['ΔQотн\ntích lũy (т)', 'otn_sum'], ['Q@откачка\nTB ngày (т/сут)', 'otk_avg'], ['Q@УБН\nTB ngày (т/сут)', 'ubn_avg'], ['Số ngày', 'n']];
    hdr.forEach(([h], j) => th.set(8, j, h, S.head)); th.heights[8] = 32;
    summary.forEach((r, i) => {
      hdr.forEach(([, f], j) => {
        const v = r[f];
        th.set(9 + i, j, f === 'ten' ? v : (v === null || v === undefined ? null : +v), f === 'ten' ? FILL[r.lo] : f === 'kimb_avg' ? S.kimb : f === 'inr_avg' ? S.num2 : f === 'n' ? S.txt : S.num);
      });
    });
    Object.assign(th.widths, {0: 30, 1: 14, 2: 14, 3: 14, 4: 12, 5: 14, 6: 14, 7: 15, 8: 15, 9: 9});

    return book([hd, ip, tt, th]);
  };

  window.hsExport = async function () {
    const HS = window.HS, p = dash.params();
    const v = dash.data('view'), s = dash.data('summary'), inp = dash.data('input'), ky = dash.data('ky');
    if ([v, s, inp, ky].some((x) => x.status === 'loading')) { window.hsMsg('wait'); return; }
    if (v.status !== 'ok' || !v.data || !v.data.length || !(p.metric || []).length) { window.hsMsg('empty'); return; }
    window.hsMsg('busy');
    let dl = null;
    try { dl = await claude.use('downloads'); } catch (e) { dl = null; }
    if (!dl) { window.hsMsg('na'); return; }
    let blob;
    try {
      const y = p.y || [], m = p.m || [], dd = p.dd || [];
      const ok = (d) => (!y.length || y.includes(+d.slice(0, 4))) && (!m.length || m.includes(+d.slice(5, 7))) && (!dd.length || dd.includes(+d.slice(8, 10)));
      const input = inp.status === 'ok' ? (inp.data || []).filter((r) => ok(String(r.d))) : [];
      blob = window.hsBuildWorkbook(p, v.data, s.status === 'ok' ? s.data : [], input, ky.status === 'ok' ? ky.data : [], HS);
    } catch (e) { window.hsMsg('err'); return; }
    const k = ky.status === 'ok' && ky.data && ky.data[0] ? ky.data[0] : {};
    const tag = k.tu ? (k.tu.replace(/-/g, '') + '-' + String(k.den).replace(/-/g, '')) : 'xuat';
    try {
      await dl.save({filename: `He so can bang dau gian - FSO 09-1_${tag}.xlsx`, data: blob});
      window.hsMsg('ok');
    } catch (e) {
      window.hsMsg(e && e.code === 'declined' ? 'declined' : (e && (e.code === 'unavailable' || e.code === 'host_unavailable' || e.code === 'not_granted')) ? 'na' : 'err');
    }
  };
})();
