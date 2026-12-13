# svodka - Phân tích sản lượng 09-1

Trang tĩnh theo dõi 4 hệ số ΔQинерт, ΔQабс, Kimb, ΔQотн và Q@откачка, Q@УБН cho 9 lô/khu vực:
09-3/12 (Cá Tầm), 09-3 (NRDM), 09-1 Rồng, TỔNG mỏ Rồng, 09-2/09 (KNT), CNV, 09-1 Bạch Hổ, TỔNG mỏ Bạch Hổ, 09-1 TỔNG.

- Lọc theo lô, thông số, năm, tháng, ngày trong tháng; gộp theo ngày/tháng/năm (trung bình ngày hoặc tổng).
- Biểu đồ cho từng thông số (Q@откачка và Q@УБН chung một biểu đồ), bảng tổng hợp, bảng chi tiết.
- Nút **Xuất Excel (theo mẫu)**: 4 sheet HƯỚNG DẪN, INPUT, TÍNH TOÁN, TỔNG HỢP theo bộ lọc đang chọn.

## Cấu trúc

| Tệp | Nội dung |
|---|---|
| `index.html`, `app.js`, `xlsx.js` | Trang web (không cần build; d3 tải từ cdn.jsdelivr.net) |
| `data/input.json` | Số liệu đầu vào theo ngày (25 cột như sheet INPUT) |
| `data/heso.json` | Kết quả tính 4 hệ số theo ngày × lô (sinh tự động) |
| `scripts/compute.py` | Tính `heso.json` từ `input.json` – công thức giống hệt sheet TÍNH TOÁN |
| `scripts/add_days.py` | Thêm ngày mới từ số liệu thô svodka.vsp rồi tính lại |

## Cập nhật hằng ngày

Nguồn số liệu là trang nội bộ svodka.vsp, chỉ truy cập được trong mạng VSP, nên GitHub không tự lấy được.
Quy trình mỗi ngày (chạy trên máy trong mạng VSP):

1. svodka.vsp → **15.1 Суточный рапорт ГТС ПДНГ**, chọn ngày, МСП = RP-1, RP-2, ЦТП-2, ЦТК-3 → mục **1.2 Откачка на УБН**: lấy m3/сут, т/сут, обводненность theo từng hướng bơm.
2. svodka.vsp → **4.1 Суточный рапорт УБН** → mục 1.2 Поступление нефти в УБН, **за 24 часа** của VSP-02 và ChiLinh.
3. Trên mỗi trang (sau khi bấm Просмотр) chạy đoạn JS `scripts/svodka_15_1_extract.js` / `scripts/svodka_4_1_extract.js`
   trong console trình duyệt, lưu kết quả ra 2 file JSON, rồi chạy `python scripts/merge_svodka.py kq_15_1.json kq_4_1.json`
   (hoặc tự ghi `data/new_days.json` theo định dạng ở đầu `scripts/add_days.py` rồi chạy `python scripts/add_days.py`).
4. `git add data && git commit -m "Cập nhật dd.mm.yyyy" && git push`.

Lưu ý: Q@УБН của 09-3/12, 09-3, KNT, CNV từ 03.09.2026 là **ước tính** (svodka không tách theo lô);
có số chính thức thì thêm khóa `G`, `H`, `T`, `U` để ghi đè.

## Xem trên máy

```
python -m http.server 8000
```
rồi mở http://localhost:8000

## Số liệu các năm trước 2026 (23.10.2014 – 31.12.2025)

Lấy từ svodka.vsp theo từng tháng: 15.1 → 1.2 Откачка на УБН (RP-1, RP-2, RP-3, ЦТП-2, ЦТК-3) và 4.1 Поступление за 24 часа (mọi tàu).
Mục 4.1 chỉ có số từ 23.10.2014.
`python scripts/build_history.py svodka_raw.json history_input.json` dựng các dòng INPUT:
tàu nhận dầu Rồng / Bạch Hổ (ChiLinh, VSP-01, VSP-02) xác định theo từng ngày từ hướng bơm 15.1;
ngày một tàu nhận cả hai mỏ, hoặc svodka để trống số bơm tuyến chính 09-1, thì Q@УБН để trống.
Q@УБН của 09-3/12, 09-3, KNT, CNV là ước tính theo hệ số trong `scripts/add_days.py`.
Số nhập sai rõ ràng trên svodka (> 3 lần trung vị ±15 ngày của cùng cột) bị bỏ, cân bằng phía đó để trống.

## Cập nhật hằng ngày (tác vụ tự động, sau 19h giờ Việt Nam)

1. Trên Chrome (máy vào được svodka.vsp), mở một trang tĩnh cùng miền (vd. http://svodka.vsp/favicon.ico),
   dán `scripts/svodka_fetch.js`, gọi `svodkaFetch('dd/mm/yyyy', 'dd/mm/yyyy')` từ ngày cuối đang có đến hôm nay.
2. Đọc `window.__svodkaText` theo từng đoạn, lưu thành raw.json.
3. `python scripts/update_from_raw.py raw.json` – thêm ngày mới, ghi đè ngày trước nếu svodka đã sửa, tính lại hệ số.
