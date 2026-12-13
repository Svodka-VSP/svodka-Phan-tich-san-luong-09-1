"""Gộp kết quả 2 đoạn JS (15.1 và 4.1) thành data/new_days.json rồi chạy add_days.
Dùng: python scripts/merge_svodka.py ket_qua_15_1.json ket_qua_4_1.json
Chỉ lấy những ngày có ĐỦ cả số bơm đi (15.1) và tổng nhận УБН (4.1)."""
import json, os, sys, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = json.load(open(sys.argv[1], encoding='utf-8')); a = a.get('data', a)
b = json.load(open(sys.argv[2], encoding='utf-8'))
days = []
for d in sorted(a):
    u = b.get(d, {})
    if u.get('UBN_VSP02') is None or u.get('UBN_CHILINH') is None:
        print('Bỏ qua', d, '- chưa có số УБН'); continue
    days.append(dict(d=d, **a[d], **u))
p = os.path.join(ROOT, 'data', 'new_days.json')
json.dump(days, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('Ngày hợp lệ:', [x['d'] for x in days])
if days:
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'scripts', 'add_days.py'), p])
