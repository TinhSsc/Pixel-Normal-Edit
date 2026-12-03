---
name: i18n
description: |
  Skill đa ngôn ngữ riêng cho dự án Pixel Normal Edit (Vite + React). Dùng khi thêm/sửa chuỗi hiển thị, aria-label, tooltip, alert, hoặc khi chạy audit ngôn ngữ. Đây là nguồn duy nhất cho luồng i18n của repo: src/i18n/convert.js (MASTER) → en/vi/id/ru/th.js. Không dùng cho backend, CI, hoặc thay đổi logic không có chuỗi hiển thị.
---

# i18n — Pixel Normal Edit

Mọi chuỗi hiển thị phải đi qua `t(key)` của `src/i18n/i18n.js`. Tiếng Việt là ngôn ngữ chính; 5 ngôn ngữ: `vi`, `en`, `id`, `ru`, `th`.

## Nguồn sự thật duy nhất

`src/i18n/convert.js` — object `MASTER` ở khối `[GENERATED MASTER]`. Không mở `en.js/vi.js/id.js/ru.js/th.js` để sửa tay: các file này là generated, sẽ bị ghi đè.

## Tra cứu

```sh
node src/i18n/convert.js --lookup <key>   # key → EN/VI + nơi dùng trong source
node src/i18n/convert.js --search <text>  # tìm key theo text EN hoặc VI
node src/i18n/convert.js --list           # thống kê key theo module/prefix
```

## Thêm/sửa key (bắt buộc)

1. Thêm/sửa 1 dòng trong `MASTER`: `"module.keyName": { en: "English", vi: "Tiếng Việt" }`.
   - Phải có ít nhất `en` và `vi`; `id/ru/th` có thể thêm nếu biết chắc.
2. Chạy `node src/i18n/convert.js --sync`.
3. Chạy `node src/i18n/convert.js --audit`, đảm bảo không báo key thiếu/lệch.
4. Dùng `t('module.keyName')` trong JSX. Truyền fallback chuỗi thứ 2 nếu cần: `t(key, 'Fallback')`.

## Lệnh khác

| Lệnh | Khi nào dùng |
|---|---|
| `--refresh` | Chỉ khi người khác sửa trực tiếp `en/vi/id/ru/th.js`; tái tạo MASTER từ các file đó |
| `--sync --force` | Ghi đè giá trị lệch, MASTER là chuẩn |
| `--sync --prune` | Xóa key có trong generated nhưng không có trong MASTER |

## Luật dự án

- Không hardcode text tiếng Việt trong JSX; mọi text đi qua `t()`.
- Không dùng `alert('...')` với chuỗi cố định; thêm key rồi `t()`.
- Chạy audit sau mỗi lần đổi giao diện (theo `.agents/AGENTS.md`).
- `src/i18n/i18n.js` tự đổi URL theo ngôn ngữ (`/vi/...`, `/en/...`); không tự chuyển bằng tay.
- Môi trường path: chạy lệnh từ thư mục gốc dự án.