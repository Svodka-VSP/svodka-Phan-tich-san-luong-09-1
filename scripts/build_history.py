"""Dựng INPUT các năm trước 2026 từ số thô svodka (15.1 mục 1.2 Откачка на УБН + 4.1 Поступление в УБН).

Dùng: python scripts/build_history.py svodka_raw.json
  svodka_raw.json = {"M15": {"YYYY-MM": [[dd/mm/yyyy, ГТС, направление, м3, т, обводн.%], ...]}, "M15b": {...},
                     "M41": {"YYYY-MM": [[dd/mm/yyyy, УБН, т за 24 часа], ...]}}

Tàu chứa (УБН) nhận dầu Rồng hay Bạch Hổ thay đổi theo thời gian (ChiLinh, VSP-01, VSP-02, BaVi),
nên xác định THEO TỪNG NGÀY từ hướng bơm trong 15.1:
  - tàu được RP-1/RP-2/RP-3 bơm tới  -> tàu nhận dầu Rồng  (I = tổng nhận các tàu này)
  - tàu được ЦТП-2/ЦТК-3 bơm tới     -> tàu nhận dầu Bạch Hổ (V = tổng nhận các tàu này)
Kiểm tra lại bằng Kimb; nếu nhãn hướng bơm không khớp số nhận (vd. tên tàu cũ còn ghi trong 15.1),
thử mọi cách gán tàu và chọn cách khớp nhất. Ngày một tàu nhận cả hai mỏ -> I, V để trống.
"""
import itertools, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from add_days import K_CTC, K_KNT, R_NRDM, R_CNV

ROONG = {'RP-1', 'RP-2', 'RP-3'}
BH = {'ЦТП-2', 'ЦТК-3'}
# (ГТС, chủ dầu) -> (cột tấn, cột м3)
MAP = {('RP-2', 'CTC'): ('B', 'J'), ('RP-1', 'VRJ'): ('C', 'L'), ('RP-1', 'ВСП'): ('D', 'M'),
       ('RP-2', 'ВСП'): ('E', 'K'), ('RP-3', 'ВСП'): ('F', None),
       ('ЦТП-2', 'KNT'): ('O', 'W'), ('ЦТК-3', 'KNT'): ('P', 'Y'), ('ЦТК-3', 'CNV'): ('Q', None),
       ('ЦТП-2', 'ВСП'): ('R', 'X'), ('ЦТК-3', 'ВСП'): ('S', 'Z')}


def num(s):
    s = str(s).replace(',', '').strip()
    return None if s == '' else float(s)


def iso(d):
    dd, mm, yy = d.split('/')
    return f'{yy}-{mm}-{dd}'


def build(raw):
    days, unknown = {}, {}
    for src in ('M15', 'M15b'):
        for mon, rows in raw.get(src, {}).items():
            for d, gts, dirn, m3, t, wc in rows:
                if not iso(d).startswith(mon):
                    continue                      # chống lẫn số của truy vấn khác
                m = re.match(r'^\d+\.\s*([^()]+?)\s*\(([^)]+)\)', dirn)
                if not m:
                    unknown[gts + ' > ' + dirn] = 1; continue
                fso, owner = m.group(1).strip(), m.group(2).strip()
                if fso.startswith('Vietsovpetro-2'):
                    fso = 'VSP-02'
                key = MAP.get((gts, owner))
                if not key:
                    unknown[gts + ' > ' + dirn] = 1; continue
                day = days.setdefault(iso(d), {'cols': {}, 'fso': {}, 'wc': None, 'seen': set(), 'gapR': False, 'gapB': False})
                sig = (gts, dirn)
                if sig in day['seen']:
                    continue
                day['seen'].add(sig)
                tv, mv = num(t), num(m3)
                if tv is None and owner == 'ВСП' and gts != 'RP-3':   # tuyến chính 09-1 để trống = thiếu số
                    day['gapR' if gts in ROONG else 'gapB'] = True
                c = day['cols']
                c[key[0]] = (c.get(key[0]) or 0) + (tv or 0)
                if key[1]:
                    c[key[1]] = (c.get(key[1]) or 0) + (mv or 0)
                if (gts, owner) == ('RP-1', 'ВСП') and num(wc) is not None:
                    day['wc'] = num(wc)
                if (tv or 0) > 0:
                    day['fso'].setdefault(fso, set()).add('R' if gts in ROONG else 'B')
    ubn = {}
    for mon, rows in raw.get('M41', {}).items():
        if not re.match(r'^\d{4}-\d\d$', mon):
            continue
        for d, u, t in rows:
            if iso(d).startswith(mon) and num(t) is not None:
                ubn.setdefault(iso(d), {})[u.strip()] = num(t)

    last_wc = None
    out, stats = [], {'label': 0, 'refit': 0, 'mixed': 0, 'no_ubn': 0, 'gap': 0}
    for d in sorted(days):
        day, c = days[d], days[d]['cols']
        g = lambda k: c.get(k) or 0
        otkR = g('B') + g('C') + g('D') + g('E') + g('F')
        otkB = g('O') + g('P') + g('Q') + g('R') + g('S')
        rec = {k: v for k, v in ubn.get(d, {}).items() if v and v > 0}
        lab = {f: next(iter(s)) for f, s in day['fso'].items() if len(s) == 1}
        I = V = None
        if not rec:
            stats['no_ubn'] += 1
        elif any(len(s) > 1 for s in day['fso'].values()):
            stats['mixed'] += 1
        else:
            tot = lambda a, side: sum(v for f, v in rec.items() if a.get(f) == side)
            if set(rec) <= set(lab):
                a = lab; stats['label'] += 1
            else:   # tên tàu trong 15.1 không khớp tàu thực nhận -> chọn cách gán khớp nhất
                free = [f for f in rec if f not in lab]
                best = None
                for combo in itertools.product('RB', repeat=len(free)):
                    a2 = dict(lab); a2.update(zip(free, combo))
                    i2, v2 = tot(a2, 'R'), tot(a2, 'B')
                    sc = (abs(i2 / otkR - 1) if otkR else (1 if i2 else 0)) + (abs(v2 / otkB - 1) if otkB else (1 if v2 else 0))
                    if best is None or sc < best[0]:
                        best = (sc, a2)
                a = best[1]; stats['refit'] += 1
            I, V = tot(a, 'R'), tot(a, 'B')
            if otkR and not I:
                I = None
            if otkB and not V:
                V = None
        # svodka để trống số bơm của một giàn -> không tính cân bằng phía đó
        if day['gapR']:
            I = None; stats['gap'] += 1
        if day['gapB']:
            V = None; stats['gap'] += 1
        row = {'d': d}
        for k in 'BCDEFJKLMOPQRSWXYZ':
            row[k] = c.get(k)
        row['N'] = day['wc'] if day['wc'] is not None else last_wc   # thiếu % nước RP-1 -> lấy ngày trước
        last_wc = row['N']
        row['I'], row['V'] = I, V
        z = lambda t: t or 0
        row['G'] = round(z(row['B']) * K_CTC)
        row['H'] = round(z(row['C']) * R_NRDM)
        row['T'] = round((z(row['O']) + z(row['P'])) * K_KNT)
        row['U'] = round(z(row['Q']) * R_CNV)
        out.append(row)
    # Lọc số nhập sai trên svodka: giá trị > 3 lần trung vị ±15 ngày của chính cột đó (và > 1000)
    import statistics
    side = {k: 'I' for k in 'BCDEF'}; side.update({k: 'V' for k in 'OPQRS'})
    outliers = []
    for k in list(side) + list('JKLMWXYZ'):
        vals = [r.get(k) or 0 for r in out]
        for i, r in enumerate(out):
            v = r.get(k) or 0
            if v <= 1000:
                continue
            win = [x for x in vals[max(0, i - 15):i] + vals[i + 1:i + 16] if x > 0]
            if len(win) >= 5 and v > 3 * statistics.median(win):
                outliers.append((r['d'], k, v))
                r[k] = None
                if k in side:
                    r[side[k]] = None
                    if k == 'B': r['G'] = 0
                    if k == 'C': r['H'] = 0
                    if k in 'OP': r['T'] = round(((r.get('O') or 0) + (r.get('P') or 0)) * K_KNT)
                    if k == 'Q': r['U'] = 0
    stats['outlier'] = len(outliers)
    stats['outliers'] = outliers
    return out, stats, sorted(unknown)


if __name__ == '__main__':
    raw = json.load(open(sys.argv[1], encoding='utf-8'))
    rows, stats, unknown = build(raw)
    print('ngày:', len(rows), rows[0]['d'] if rows else '', '->', rows[-1]['d'] if rows else '')
    print('gán tàu:', stats)
    print('hướng bơm không nhận ra:', unknown)
    json.dump(rows, open(sys.argv[2] if len(sys.argv) > 2 else 'history_input.json', 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
