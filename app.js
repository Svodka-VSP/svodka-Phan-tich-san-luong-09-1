// ---------- Hằng số dùng chung ----------
const ORDER = ['CT', 'NRDM', 'R091', 'RTOT', 'KNT', 'CNV', 'BH091', 'BHTOT', 'T091'];
const TEN = {CT: '09-3/12 (Cá Tầm)', NRDM: '09-3 (NRDM)', R091: '09-1 Rồng', RTOT: 'TỔNG mỏ Rồng', KNT: '09-2/09 (KNT)', CNV: 'CNV', BH091: '09-1 Bạch Hổ', BHTOT: 'TỔNG mỏ Bạch Hổ', T091: '09-1 TỔNG (Rồng + BH)'};
const METRICS = ['otk', 'ubn', 'inr', 'abs', 'kimb', 'otn'];
const MNAME = {otk: 'Q@откачка', ubn: 'Q@УБН', inr: 'ΔQинерт', abs: 'ΔQабс', kimb: 'Kimb', otn: 'ΔQотн'};
const DEC = {otk: 1, ubn: 1, inr: 2, abs: 1, kimb: 4, otn: 1};
const LOC = d3.formatLocale({decimal: ',', thousands: '.', grouping: [3], currency: ['', '']});
const fmt = (v, d) => (v === null || v === undefined || v === '' || !isFinite(+v)) ? '—' : LOC.format(',.' + d + 'f')(+v);
const fmtDate = (s) => !s ? '—' : s.length === 4 ? 'Năm ' + s : s.length === 7 ? 'Tháng ' + s.slice(5, 7) + '/' + s.slice(0, 4) : s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4);
window.HS = {ORDER, TEN, METRICS, MNAME, DEC, fmt, fmtDate};

// ---------- Tính toán theo bộ lọc ----------
dash.calc('ky', {
  inputs: ['heso'],
  title: 'Kỳ đang xem',
  description: 'Ngày đầu, ngày cuối và số ngày khớp bộ lọc năm/tháng/ngày; ngày mới nhất có số liệu.',
  fn: (heso) => {
    const p = dash.params(), y = p.y || [], m = p.m || [], dd = p.dd || [];
    const all = [...new Set(heso.map((r) => r.d))].sort();
    const ds = all.filter((d) => (!y.length || y.includes(+d.slice(0, 4))) && (!m.length || m.includes(+d.slice(5, 7))) && (!dd.length || dd.includes(+d.slice(8, 10))));
    return [{tu: ds[0] || null, den: ds[ds.length - 1] || null, songay: ds.length, moinhat: all[all.length - 1] || null}];
  },
});

dash.calc('summary', {
  inputs: ['heso'],
  title: 'Tổng hợp theo lô trong kỳ',
  description: 'Trung bình ngày (TB) và tích lũy của từng hệ số theo lô, trên các ngày khớp bộ lọc. Kimb TB = trung bình Kimb các ngày (như sheet TỔNG HỢP).',
  fn: (heso) => {
    const p = dash.params(), lo = p.lo || [], y = p.y || [], m = p.m || [], dd = p.dd || [];
    const ok = (d) => (!y.length || y.includes(+d.slice(0, 4))) && (!m.length || m.includes(+d.slice(5, 7))) && (!dd.length || dd.includes(+d.slice(8, 10)));
    const order = ['CT', 'NRDM', 'R091', 'RTOT', 'KNT', 'CNV', 'BH091', 'BHTOT', 'T091'];
    const ten = {CT: '09-3/12 (Cá Tầm)', NRDM: '09-3 (NRDM)', R091: '09-1 Rồng', RTOT: 'TỔNG mỏ Rồng', KNT: '09-2/09 (KNT)', CNV: 'CNV', BH091: '09-1 Bạch Hổ', BHTOT: 'TỔNG mỏ Bạch Hổ', T091: '09-1 TỔNG (Rồng + BH)'};
    const vals = (rs, f) => rs.map((r) => r[f]).filter((v) => v !== null && v !== undefined && v !== '' && isFinite(+v)).map(Number);
    const sum = (a) => a.length ? a.reduce((s, v) => s + v, 0) : null;
    const avg = (a) => a.length ? sum(a) / a.length : null;
    const rd = (v, n) => v === null ? null : Math.round(v * 10 ** n) / 10 ** n;
    return order.filter((c) => lo.includes(c)).map((c) => {
      const rs = heso.filter((r) => r.lo === c && ok(r.d));
      return {
        lo: c, ten: ten[c], n: rs.length,
        otk_avg: rd(avg(vals(rs, 'otk')), 1), otk_sum: rd(sum(vals(rs, 'otk')), 1),
        ubn_avg: rd(avg(vals(rs, 'ubn')), 1), ubn_sum: rd(sum(vals(rs, 'ubn')), 1),
        inr_avg: rd(avg(vals(rs, 'inr')), 2), inr_sum: rd(sum(vals(rs, 'inr')), 1),
        abs_avg: rd(avg(vals(rs, 'abs')), 1), abs_sum: rd(sum(vals(rs, 'abs')), 1),
        kimb_avg: rd(avg(vals(rs, 'kimb')), 4),
        otn_avg: rd(avg(vals(rs, 'otn')), 1), otn_sum: rd(sum(vals(rs, 'otn')), 1),
      };
    });
  },
});

dash.calc('view', {
  inputs: ['heso'],
  title: 'Số liệu theo kỳ đã chọn',
  description: 'Các lô và ngày khớp bộ lọc, gộp theo ngày/tháng/năm. Gộp “Trung bình ngày”: TB các ngày (Kimb = TB Kimb ngày); “Tổng”: cộng dồn (Kimb = ΣQ@УБН/ΣQ@откачка).',
  fn: (heso) => {
    const p = dash.params(), lo = p.lo || [], y = p.y || [], m = p.m || [], dd = p.dd || [];
    const g = p.g || 'day', agg = g === 'day' ? 'avg' : (p.agg || 'avg');
    const order = ['CT', 'NRDM', 'R091', 'RTOT', 'KNT', 'CNV', 'BH091', 'BHTOT', 'T091'];
    const ten = {CT: '09-3/12 (Cá Tầm)', NRDM: '09-3 (NRDM)', R091: '09-1 Rồng', RTOT: 'TỔNG mỏ Rồng', KNT: '09-2/09 (KNT)', CNV: 'CNV', BH091: '09-1 Bạch Hổ', BHTOT: 'TỔNG mỏ Bạch Hổ', T091: '09-1 TỔNG (Rồng + BH)'};
    const keep = heso.filter((r) => lo.includes(r.lo) && (!y.length || y.includes(+r.d.slice(0, 4))) && (!m.length || m.includes(+r.d.slice(5, 7))) && (!dd.length || dd.includes(+r.d.slice(8, 10))));
    const key = (d) => g === 'year' ? d.slice(0, 4) : g === 'month' ? d.slice(0, 7) : d;
    const groups = new Map();
    for (const r of keep) {
      const k = key(r.d) + '|' + r.lo;
      if (!groups.has(k)) groups.set(k, {p: key(r.d), lo: r.lo, rows: []});
      groups.get(k).rows.push(r);
    }
    const vals = (rs, f) => rs.map((r) => r[f]).filter((v) => v !== null && v !== undefined && v !== '' && isFinite(+v)).map(Number);
    const red = (rs, f, how) => { const a = vals(rs, f); if (!a.length) return null; const s = a.reduce((x, v) => x + v, 0); return how === 'sum' ? s : s / a.length; };
    const rd = (v, n) => v === null ? null : Math.round(v * 10 ** n) / 10 ** n;
    const out = [...groups.values()].map((o) => {
      const otk = red(o.rows, 'otk', agg), ubn = red(o.rows, 'ubn', agg);
      const kimb = agg === 'sum' ? (otk ? ubn / otk : null) : red(o.rows, 'kimb', 'avg');
      return {p: o.p, lo: o.lo, ten: ten[o.lo], n: o.rows.length,
        otk: rd(otk, 1), ubn: rd(ubn, 1), inr: rd(red(o.rows, 'inr', agg), 2), abs: rd(red(o.rows, 'abs', agg), 1),
        kimb: rd(kimb, 4), otn: rd(red(o.rows, 'otn', agg), 1)};
    });
    out.sort((a, b) => a.p < b.p ? -1 : a.p > b.p ? 1 : order.indexOf(a.lo) - order.indexOf(b.lo));
    return out;
  },
});

// ---------- Điều khiển bộ lọc ----------
window.hsMsg = (k) => document.querySelectorAll('.hs [data-msg]').forEach((el) => { el.hidden = el.dataset.msg !== k; });

document.querySelectorAll('.hs').forEach((root) => root.addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || !root.contains(b)) return;
  const p = dash.params(), k = b.dataset.p, act = b.dataset.act;
  if (act === 'reset') { dash.resetParams(); return; }
  if (act === 'export') { if (window.hsExport) window.hsExport(); return; }
  if (act === 'latest') {
    const h = dash.data('heso');
    if (h.status !== 'ok' || !h.data.length) return;
    const last = h.data.reduce((a, r) => (r.d > a ? r.d : a), '');
    dash.setParams({y: [+last.slice(0, 4)], m: [+last.slice(5, 7)], dd: []});
    return;
  }
  if (!k) return;
  const isNum = ['y', 'm', 'dd'].includes(k);
  if (act === 'all') { dash.setParams({[k]: isNum ? [] : (k === 'lo' ? ORDER.slice() : METRICS.slice())}); return; }
  if (act === 'none') { dash.setParams({[k]: []}); return; }
  if (k === 'g' || k === 'agg') { dash.setParams({[k]: b.dataset.v}); return; }
  const v = isNum ? +b.dataset.v : b.dataset.v;
  const cur = (p[k] || []).slice();
  const i = cur.indexOf(v);
  if (i >= 0) cur.splice(i, 1); else cur.push(v);
  if (isNum) cur.sort((a, c) => a - c);
  else { const ref = k === 'lo' ? ORDER : METRICS; cur.sort((a, c) => ref.indexOf(a) - ref.indexOf(c)); }
  dash.setParams({[k]: cur});
}));

dash.onData(() => {
  const p = dash.params();
  const L = {lo: p.lo || [], metric: p.metric || [], y: p.y || [], m: p.m || [], dd: p.dd || []};
  const g = p.g || 'day', agg = p.agg || 'avg';
  document.querySelectorAll('.hs button[data-p]').forEach((b) => {
    const k = b.dataset.p;
    if (b.dataset.act === 'all') { if (['y', 'm', 'dd'].includes(k)) b.setAttribute('aria-pressed', String(!L[k].length)); return; }
    if (b.dataset.act) return;
    if (k === 'g') b.setAttribute('aria-pressed', String(g === b.dataset.v));
    else if (k === 'agg') { b.setAttribute('aria-pressed', String(agg === b.dataset.v)); b.disabled = g === 'day'; }
    else b.setAttribute('aria-pressed', String(L[k].map(String).includes(b.dataset.v)));
  });
  document.querySelectorAll('.hs [data-m]').forEach((el) => { el.hidden = !el.dataset.m.split(' ').some((x) => L.metric.includes(x)); });
  document.querySelectorAll('#hint-lo').forEach((el) => { el.hidden = L.lo.length > 0; });
  document.querySelectorAll('#hint-m').forEach((el) => { el.hidden = L.metric.length > 0; });
  dash.data('input'); // tải sẵn cho nút Xuất Excel
});

// ---------- Drawings ----------
const pending = (el, st) => st === 'loading' || st === 'connect' || st === 'declined' || st === 'missing';

dash.draw('nam', (el) => {
  const h = dash.data('heso');
  if (h.status !== 'ok') { el.replaceChildren(); return; }
  const ys = [...new Set(h.data.map((r) => +String(r.d).slice(0, 4)))].sort();
  const sel = dash.params().y || [];
  el.replaceChildren(...ys.map((y) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hs-chip'; b.dataset.p = 'y'; b.dataset.v = String(y);
    b.textContent = String(y); b.setAttribute('aria-pressed', String(sel.includes(y)));
    return b;
  }));
});

dash.draw('ky', (el) => {
  const k = dash.data('ky');
  const r = k.status === 'ok' && k.data && k.data[0];
  el.textContent = r && r.tu ? (r.tu === r.den ? fmtDate(r.tu) : fmtDate(r.tu) + ' – ' + fmtDate(r.den)) : '—';
});
dash.draw('songay', (el) => {
  const k = dash.data('ky');
  el.textContent = k.status === 'ok' && k.data && k.data[0] ? String(k.data[0].songay) : '—';
});
dash.draw('moinhat', (el) => {
  const k = dash.data('ky');
  el.textContent = k.status === 'ok' && k.data && k.data[0] ? fmtDate(k.data[0].moinhat) : '—';
});
dash.draw('donvi', (el) => {
  const p = dash.params();
  el.textContent = (p.g || 'day') !== 'day' && p.agg === 'sum' ? 'т, tổng theo kỳ' : 'т/сут';
});

dash.draw('nhanxet', (el) => {
  const s = dash.data('summary');
  if (s.status !== 'ok' || !s.data || !s.data.length) { el.replaceChildren(); return; }
  const r = s.data.find((x) => x.lo === 'T091') || s.data[0];
  if (!r.n) { el.replaceChildren(document.createTextNode('Không có số liệu trong kỳ này.')); return; }
  const num = (f, d) => {
    const b = document.createElement('b');
    b.dataset.source = 'summary'; b.dataset.where = 'lo=' + r.lo; b.dataset.field = f;
    b.textContent = fmt(r[f], d);
    if (+r[f] < 0) b.className = 'hs-neg';
    return b;
  };
  const t = (x) => document.createTextNode(x);
  el.replaceChildren(t(r.ten + ': ΔQабс trung bình '), num('abs_avg', 1), t(' т/сут, Kimb TB '), num('kimb_avg', 4),
    t(', ΔQотн tích lũy '), num('otn_sum', 1), t(' т, ΔQинерт tích lũy '), num('inr_sum', 1), t(' т.'));
});

const cell = (txt, cls) => { const td = document.createElement('td'); td.textContent = txt; if (cls) td.className = cls; return td; };

dash.draw('tonghop', (el) => {
  const s = dash.data('summary'), sel = dash.params().metric || [];
  const tr0 = (txt) => { const tr = document.createElement('tr'); const td = cell(txt, 'hs-l'); td.colSpan = 10; tr.append(td); return tr; };
  if (pending(el, s.status)) { el.replaceChildren(tr0('Đang tải…')); return; }
  if (s.status !== 'ok') { el.replaceChildren(tr0('Không tải được số liệu.')); return; }
  if (!s.data.length) { el.replaceChildren(tr0('Chưa chọn lô nào.')); return; }
  const cols = [['otk_avg', 'otk', 1], ['ubn_avg', 'ubn', 1], ['inr_avg', 'inr', 2], ['inr_sum', 'inr', 1], ['abs_avg', 'abs', 1], ['kimb_avg', 'kimb', 4], ['otn_avg', 'otn', 1], ['otn_sum', 'otn', 1]];
  el.replaceChildren(...s.data.map((r) => {
    const tr = document.createElement('tr');
    tr.dataset.key = encodeURIComponent(r.lo);
    tr.append(cell(r.ten), cell(String(r.n)));
    for (const [f, mk, d] of cols) {
      const td = cell(fmt(r[f], d), +r[f] < 0 && mk !== 'kimb' ? 'hs-neg' : '');
      td.hidden = !sel.includes(mk);
      tr.append(td);
    }
    return tr;
  }));
});

dash.draw('chitiet', (el) => {
  const v = dash.data('view'), sel = dash.params().metric || [];
  const tr0 = (txt) => { const tr = document.createElement('tr'); const td = cell(txt, 'hs-l'); td.colSpan = 8; tr.append(td); return tr; };
  if (pending(el, v.status)) { el.replaceChildren(tr0('Đang tải…')); return; }
  if (v.status !== 'ok') { el.replaceChildren(tr0('Không tải được số liệu.')); return; }
  if (!v.data.length) { el.replaceChildren(tr0('Không có số liệu cho bộ lọc đang chọn.')); return; }
  const rows = v.data.slice().sort((a, b) => a.p < b.p ? 1 : a.p > b.p ? -1 : ORDER.indexOf(a.lo) - ORDER.indexOf(b.lo));
  el.replaceChildren(...rows.map((r) => {
    const tr = document.createElement('tr');
    tr.dataset.key = encodeURIComponent(r.p) + ',' + encodeURIComponent(r.lo);
    tr.append(cell(fmtDate(r.p)), cell(r.ten, 'hs-l'));
    for (const mk of METRICS) {
      const td = cell(fmt(r[mk], DEC[mk]), +r[mk] < 0 && mk !== 'kimb' ? 'hs-neg' : '');
      td.hidden = !sel.includes(mk);
      tr.append(td);
    }
    return tr;
  }));
});

// ---------- Biểu đồ ----------
const toDate = (s) => s.length === 4 ? new Date(Date.UTC(+s, 0, 1)) : s.length === 7 ? new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, 1)) : new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));

dash.draw('chart', (el) => {
  const mk = el.dataset.metric, v = dash.data('view'), p = dash.params(), g = p.g || 'day';
  const sel = p.metric || [];
  const mks = mk === 'q' ? ['otk', 'ubn'].filter((x) => sel.includes(x)) : [mk];
  const isQ = mk === 'q' || mk === 'otk' || mk === 'ubn';
  const label = mks.map((x) => MNAME[x]).join(' và ');
  const msg = (t) => { const e = document.createElement('p'); e.className = 'hs-empty'; e.textContent = t; return e; };
  if (pending(el, v.status)) { el.replaceChildren(); el.classList.add('dash-skeleton'); return; }
  el.classList.remove('dash-skeleton');
  if (v.status !== 'ok') { el.replaceChildren(msg('Không tải được số liệu.')); return; }
  const rows = v.data || [];
  const los = ORDER.filter((c) => rows.some((r) => r.lo === c));
  if (!los.length || !mks.length) { el.replaceChildren(msg('Không có số liệu cho bộ lọc đang chọn.')); return; }
  const C = (dash.colors && dash.colors.length) ? dash.colors : ['var(--color-fg)'];
  const color = (i) => C[i % C.length];
  const DASH = {otk: null, ubn: '6 3'};
  const dashOf = (s) => (mk === 'q' ? DASH[s.m] : (s.i >= C.length ? '5 3' : null));
  const series = [];
  los.forEach((c, i) => mks.forEach((m) => series.push({c, i, m, pts: rows.filter((r) => r.lo === c && r[m] !== null && r[m] !== undefined).map((r) => ({p: r.p, x: toDate(r.p), y: +r[m]}))})));
  const periods = [...new Set(rows.map((r) => r.p))].sort();
  const dates = periods.map(toDate);
  const byKey = new Map(rows.map((r) => [r.p + '|' + r.lo, r]));

  // legend: màu = lô; kiểu nét = thông số (khi gộp)
  const leg = document.createElement('div'); leg.className = 'hs-legend';
  const item = (col, dashStyle, text) => {
    const it = document.createElement('span'); it.style.color = col;
    const sw = document.createElement('i'); sw.className = 'hs-sw'; if (dashStyle) sw.style.borderTopStyle = 'dashed';
    const tx = document.createElement('span'); tx.textContent = text; tx.style.color = 'var(--cds-text-secondary)';
    it.append(sw, tx); return it;
  };
  los.forEach((c, i) => leg.append(item(color(i), mk !== 'q' && i >= C.length, TEN[c])));
  if (mk === 'q' && mks.length > 1) {
    leg.append(item('var(--cds-text-secondary)', false, 'nét liền: Q@откачка'), item('var(--cds-text-secondary)', true, 'nét đứt: Q@УБН'));
  }
  const box = document.createElement('div'); box.style.position = 'relative';
  el.replaceChildren(leg, box);

  const W = Math.max(260, el.clientWidth || 600), H = 240, mb = 26, mt = 10, mr = 14;
  const vs = series.flatMap((s) => s.pts.map((q) => q.y));
  if (!vs.length) { box.append(msg('Không có giá trị ' + label + ' trong kỳ này.')); return; }
  const ref = mk === 'kimb' ? 1 : 0;
  let lo = Math.min(d3.min(vs), ref), hi = Math.max(d3.max(vs), ref);
  if (isQ) { lo = d3.min(vs); hi = d3.max(vs); }
  if (lo === hi) { lo -= 1; hi += 1; }
  const y = d3.scaleLinear().domain([lo, hi]).nice().range([H - mb, mt]);
  const span = Math.abs(y.domain()[1] - y.domain()[0]);
  const yf = mk === 'kimb' ? LOC.format(span < 0.2 ? '.3f' : '.2f') : span < 10 ? LOC.format(',.1f') : LOC.format(',.0f');

  const svg = d3.create('svg').attr('width', W).attr('height', H).attr('role', 'img')
    .attr('aria-label', label + ' theo ' + (g === 'day' ? 'ngày' : g === 'month' ? 'tháng' : 'năm') + ' cho ' + los.map((c) => TEN[c]).join(', '));
  box.append(svg.node());
  const gy = svg.append('g').attr('class', 'hs-axis').call(d3.axisLeft(y).ticks(5).tickFormat(yf).tickSize(0));
  gy.select('.domain').remove();
  const ml = Math.ceil(gy.node().getBBox().width) + 12;
  gy.attr('transform', `translate(${ml - 6},0)`);

  let [x0, x1] = d3.extent(dates);
  if (+x0 === +x1) {
    const pad = g === 'year' ? 180 : g === 'month' ? 15 : 1;
    x0 = new Date(+x0 - pad * 864e5); x1 = new Date(+x1 + pad * 864e5);
  }
  const x = d3.scaleUtc().domain([x0, x1]).range([ml, W - mr]);
  const xfmt = g === 'year' ? d3.utcFormat('%Y') : g === 'month' ? d3.utcFormat('%m/%Y') : d3.utcFormat('%d.%m');
  const nt = Math.max(2, Math.floor((W - ml) / (g === 'month' ? 80 : 70)));
  let xticks = x.ticks(g === 'year' ? d3.utcYear.every(1) : g === 'month' ? d3.utcMonth.every(Math.max(1, Math.ceil(dates.length / nt))) : nt);
  if (g !== 'day') xticks = xticks.filter((t) => t >= x0 && t <= x1);

  svg.insert('g', ':first-child').selectAll('line').data(y.ticks(5)).join('line')
    .attr('x1', ml).attr('x2', W - mr).attr('y1', (d) => y(d)).attr('y2', (d) => y(d))
    .style('stroke', 'var(--cds-chart-grid)');
  if (ref >= y.domain()[0] && ref <= y.domain()[1] && !isQ) {
    svg.append('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y(ref)).attr('y2', y(ref))
      .style('stroke', 'var(--cds-chart-reference)').style('stroke-width', 1.2);
  }
  svg.append('g').attr('class', 'hs-axis').attr('transform', `translate(0,${H - mb})`)
    .call(d3.axisBottom(x).tickValues(xticks).tickFormat(xfmt).tickSizeOuter(0).tickSize(4));

  const line = d3.line().x((d) => x(d.x)).y((d) => y(d.y));
  const showDots = g !== 'day' || dates.length <= 45;
  for (const s of series) {
    if (!s.pts.length) continue;
    svg.append('path').datum(s.pts).attr('d', line).attr('fill', 'none')
      .style('stroke', color(s.i)).style('stroke-width', 1.6).style('stroke-dasharray', dashOf(s));
    if (showDots || s.pts.length === 1) {
      svg.append('g').selectAll('circle').data(s.pts).join('circle')
        .attr('cx', (d) => x(d.x)).attr('cy', (d) => y(d.y)).attr('r', s.m === 'ubn' && mk === 'q' ? 2.2 : 2.8)
        .style('fill', s.m === 'ubn' && mk === 'q' ? 'var(--color-panel)' : color(s.i)).style('stroke', color(s.i));
    }
  }

  // tooltip
  const focus = svg.append('line').attr('y1', mt).attr('y2', H - mb).style('stroke', 'var(--cds-chart-reference)').style('opacity', 0);
  const tip = document.createElement('div'); tip.className = 'hs-tip'; tip.hidden = true; box.append(tip);
  const bis = d3.bisector((d) => d).center;
  svg.append('rect').attr('x', ml).attr('y', 0).attr('width', Math.max(0, W - mr - ml)).attr('height', H - mb)
    .attr('fill', 'transparent').style('cursor', 'crosshair')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const i = bis(dates, x.invert(mx)), pp = periods[i], xx = x(dates[i]);
      focus.attr('x1', xx).attr('x2', xx).style('opacity', 1);
      const head = document.createElement('div'); head.className = 'hs-tiph';
      head.textContent = fmtDate(pp) + (mks.length > 1 ? ' · откачка / УБН' : '');
      const lines = los.map((c, li) => {
        const r = byKey.get(pp + '|' + c);
        const row = document.createElement('div');
        const a = document.createElement('span'); const sw = document.createElement('i'); sw.className = 'hs-sw'; sw.style.color = color(li);
        a.append(sw, document.createTextNode(TEN[c]));
        const b = document.createElement('span');
        b.textContent = r ? mks.map((m) => fmt(r[m], DEC[m])).join(' / ') : '—';
        row.append(a, b); return row;
      });
      tip.replaceChildren(head, ...lines);
      tip.hidden = false;
      const tw = tip.offsetWidth || 200;
      tip.style.left = (xx + 12 + tw > W ? Math.max(0, xx - tw - 12) : xx + 12) + 'px';
    })
    .on('pointerleave', () => { tip.hidden = true; focus.style('opacity', 0); });
});
