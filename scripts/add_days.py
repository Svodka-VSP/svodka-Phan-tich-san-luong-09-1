"""Thêm (hoặc ghi đè) ngày mới vào data/input.json từ số liệu thô svodka.vsp, rồi tính lại data/heso.json.

Đầu vào: file JSON (mặc định data/new_days.json) dạng danh sách, mỗi phần tử một ngày:
{
  "d": "2026-12-13",
  "R2C": [m3, t],        # RP-2 -> VSP-02 (CTC)        (15.1 -> 1.2 Откачка на УБН)
  "R1N": [m3, t],        # RP-1 -> VRJ (NRDM)
  "R1V": [m3, t, wc],    # RP-1 -> VSP-02 (09-1), wc = Обводненность %
  "R2V": [m3, t],        # RP-2 -> VSP-02 (09-1)
  "P2K": [m3, t],        # ЦТП-2 -> ChiLinh (KNT)  (có thể bỏ trống)
  "P2V": [m3, t],        # ЦТП-2 -> ChiLinh (09-1)
  "K3K": [m3, t],        # ЦТК-3 -> ChiLinh (KNT)
  "K3C": [m3, t],        # ЦТК-3 -> ChiLinh (CNV)
  "K3V": [m3, t],        # ЦТК-3 -> ChiLinh (09-1)
  "UBN_VSP02": t,        # 4.1 Поступление за 24 часа, VSP-02 (Rồng)
  "UBN_CHILINH": t       # 4.1 Поступление за 24 часа, ChiLinh (Bạch Hổ)
}
Q@УБН của 09-3/12, 09-3, KNT, CNV là ƯỚC TÍNH (svodka không tách theo lô):
  09-3/12 = откачка × 0.99254 ; KNT = откачка × 0.99265 ; 09-3 = откачка × 0.9488 ; CNV = откачка × 0.9395
Nếu có số chính thức, thêm "G","H","T","U" (tấn) vào phần tử để ghi đè ước tính.
Chạy: python scripts/add_days.py [đường_dẫn_file]
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compute import compute, ROOT

K_CTC, K_KNT, R_NRDM, R_CNV = 0.99254, 0.99265, 0.948821161587119, 0.9394736842105263


def to_input(x):
    def v(k, i):
        a = x.get(k)
        return None if not a or len(a) <= i or a[i] in (None, '') else float(a[i])
    z = lambda t: t or 0
    row = {'d': x['d'], 'B': v('R2C', 1), 'C': v('R1N', 1), 'D': v('R1V', 1), 'E': v('R2V', 1), 'F': None,
           'I': x.get('UBN_VSP02'), 'J': v('R2C', 0), 'K': v('R2V', 0), 'L': v('R1N', 0), 'M': v('R1V', 0), 'N': v('R1V', 2),
           'O': v('P2K', 1), 'P': v('K3K', 1), 'Q': v('K3C', 1), 'R': v('P2V', 1), 'S': v('K3V', 1),
           'V': x.get('UBN_CHILINH'), 'W': v('P2K', 0), 'X': v('P2V', 0), 'Y': v('K3K', 0), 'Z': v('K3V', 0)}
    row['G'] = x.get('G', round(z(row['B']) * K_CTC))
    row['H'] = x.get('H', round(z(row['C']) * R_NRDM))
    row['T'] = x.get('T', round((z(row['O']) + z(row['P'])) * K_KNT))
    row['U'] = x.get('U', round(z(row['Q']) * R_CNV))
    return row


if __name__ == '__main__':
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'data', 'new_days.json')
    new = [to_input(x) for x in json.load(open(src, encoding='utf-8'))]
    p = os.path.join(ROOT, 'data', 'input.json')
    rows = {r['d']: r for r in json.load(open(p, encoding='utf-8'))}
    for r in new:
        rows[r['d']] = r
    rows = [rows[k] for k in sorted(rows)]
    json.dump(rows, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    res = compute(rows)
    json.dump(res, open(os.path.join(ROOT, 'data', 'heso.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print(f'Đã thêm/ghi đè {len(new)} ngày; dữ liệu đến {rows[-1]["d"]}')
