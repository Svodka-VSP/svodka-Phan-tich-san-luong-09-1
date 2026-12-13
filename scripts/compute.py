"""Tính 4 hệ số (ΔQинерт, ΔQабс, Kimb, ΔQотн) cho 9 lô từ data/input.json -> data/heso.json.
Công thức giống hệt sheet TÍNH TOÁN của file "He so can bang dau gian - FSO 09-1.xlsx".
Chạy: python scripts/compute.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V_RP2, V_RP1, V_CTP2, V_CTK3 = 644, 290, 726, 346   # thể tích ống, m3 (INPUT D4:D7)


def n(v):
    return 0.0 if v is None or v == '' else float(v)


def div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return 0.0


def lines(r):
    """Qж, Qн, T cho 5 đường ống."""
    g = lambda k: n(r.get(k))
    qzh3 = div(g('L') + g('M'), 1 - g('N') / 100) if (1 - g('N') / 100) != 0 else 0.0
    return {
        'L1': (g('J'), g('B'), div(V_RP2, g('J') + g('K'))),
        'L2': (g('K'), g('E'), div(V_RP2, g('J') + g('K'))),
        'L3': (qzh3, g('C') + g('D'), div(V_RP1, qzh3)),
        'L4': (g('W') + g('X'), g('O') + g('R'), div(V_CTP2, g('W') + g('X'))),
        'L5': (g('Y') + g('Z'), g('P') + g('S'), div(V_CTK3, g('Y') + g('Z'))),
    }


def dq_line(prev, cur):
    (qz0, qn0, _), (qz1, qn1, t1) = prev, cur
    if qz0 == 0:
        return 0.0
    return t1 * (qn0 * qz1 / qz0 - qn1)


def compute(rows):
    out, prev_l, prev_pu = [], None, {}
    for i, r in enumerate(rows):
        g = lambda k: n(r.get(k))
        L = lines(r)
        dq = {k: (dq_line(prev_l[k], L[k]) if prev_l else None) for k in L}
        sh = lambda a, b: div(a, b)
        if dq['L1'] is None:
            inr = {k: None for k in ['CT', 'NRDM', 'R091', 'RTOT', 'KNT', 'CNV', 'BH091', 'BHTOT', 'T091']}
        else:
            inr = {
                'CT': dq['L1'],
                'NRDM': dq['L3'] * sh(g('C'), g('C') + g('D')),
                'R091': dq['L2'] + dq['L3'] * sh(g('D'), g('C') + g('D')),
                'RTOT': dq['L1'] + dq['L2'] + dq['L3'],
                'KNT': dq['L4'] * sh(g('O'), g('O') + g('R')) + dq['L5'] * sh(g('P'), g('P') + g('S')),
                'CNV': 0.0,
                'BH091': dq['L4'] * sh(g('R'), g('O') + g('R')) + dq['L5'] * sh(g('S'), g('P') + g('S')),
                'BHTOT': dq['L4'] + dq['L5'],
            }
            inr['T091'] = inr['R091'] + inr['BH091']
        pu = {
            'CT': (g('B'), g('G')),
            'NRDM': (g('C'), g('H')),
            'R091': (g('D') + g('E') + g('F'), g('I') - g('G') - g('H')),
            'RTOT': (g('B') + g('C') + g('D') + g('E') + g('F'), g('I')),
            'KNT': (g('O') + g('P'), g('T')),
            'CNV': (g('Q'), g('U')),
            'BH091': (g('R') + g('S'), g('V') - g('T') - g('U')),
            'BHTOT': (g('O') + g('P') + g('Q') + g('R') + g('S'), g('V')),
        }
        # Thiếu số nhận vào tàu (I hoặc V) -> Q@УБН của các lô tính theo phần dư để trống
        if r.get('I') is None:
            for lo in ('R091', 'RTOT'):
                pu[lo] = (pu[lo][0], None)
        if r.get('V') is None:
            for lo in ('BH091', 'BHTOT'):
                pu[lo] = (pu[lo][0], None)
        u_t = None if pu['R091'][1] is None or pu['BH091'][1] is None else pu['R091'][1] + pu['BH091'][1]
        pu['T091'] = (pu['R091'][0] + pu['BH091'][0], u_t)
        for lo, (p, u) in pu.items():
            otn = None
            if prev_pu and u is not None and prev_pu[lo][1] is not None:
                p0, u0 = prev_pu[lo]
                otn = (u - u0) - (p - p0)
            rd = lambda v, k: None if v is None else round(v, k)
            out.append({'d': r['d'], 'lo': lo, 'otk': rd(p, 3), 'ubn': rd(u, 3), 'inr': rd(inr[lo], 3),
                        'abs': None if u is None else rd(u - p, 3),
                        'kimb': None if p == 0 or u is None else round(u / p, 4), 'otn': rd(otn, 3)})
        prev_l, prev_pu = L, pu
    return out


if __name__ == '__main__':
    rows = json.load(open(os.path.join(ROOT, 'data', 'input.json'), encoding='utf-8'))
    rows.sort(key=lambda r: r['d'])
    res = compute(rows)
    json.dump(res, open(os.path.join(ROOT, 'data', 'heso.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print(f'{len(rows)} ngày -> {len(res)} dòng, đến {rows[-1]["d"]}')
