"""Cập nhật data/input.json + data/heso.json từ số thô do scripts/svodka_fetch.js lấy về.

Dùng: python scripts/update_from_raw.py raw.json
- Dựng dòng INPUT bằng scripts/build_history.py (xác định tàu nhận dầu Rồng/Bạch Hổ theo từng ngày).
- Chỉ ghi những ngày có ĐỦ số bơm (15.1) và số nhận vào tàu (4.1); ngày đã có thì ghi đè
  (để sửa số của ngày trước nếu svodka đã bổ sung), trừ 01.01–02.09.2026 lấy từ file Excel gốc.
- In ra so sánh ngày chồng (nếu có) để kiểm tra trước khi commit.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_history import build
from compute import compute, ROOT

PROTECT = ('2026-01-01', '2026-09-02')   # giữ nguyên số từ file Excel gốc

if __name__ == '__main__':
    raw = json.load(open(sys.argv[1], encoding='utf-8'))
    if raw.get('err'):
        print('Lỗi khi lấy số:', raw['err'])
    new, stats, unknown = build(raw)
    if unknown:
        print('CẢNH BÁO – hướng bơm lạ (svodka đổi cấu trúc?):', unknown)
    p = os.path.join(ROOT, 'data', 'input.json')
    rows = {r['d']: r for r in json.load(open(p, encoding='utf-8'))}
    added, replaced, skipped = [], [], []
    for r in new:
        d = r['d']
        if PROTECT[0] <= d <= PROTECT[1]:
            continue
        if r['I'] is None and r['V'] is None:
            skipped.append(d); continue
        if d in rows:
            old = rows[d]
            diff = {k: (old.get(k), r.get(k)) for k in 'BCDEIRSV' if (old.get(k) or 0) != (r.get(k) or 0)}
            if diff:
                print('Ngày', d, 'thay đổi:', diff)
            replaced.append(d)
        else:
            added.append(d)
        rows[d] = r
    out = [rows[k] for k in sorted(rows)]
    json.dump(out, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    res = compute(out)
    json.dump(res, open(os.path.join(ROOT, 'data', 'heso.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print('Thêm:', added, '| Ghi đè:', replaced, '| Chưa đủ số (bỏ qua):', skipped)
    print('Dữ liệu đến', out[-1]['d'])
