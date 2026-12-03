---
name: modern-web-guidance
description: |
  Tra cứu best practices web hiện đại TRƯỚC khi viết/sửa HTML, CSS, JS phía client trong dự án Pixel Normal Edit. MANDATORY cho: dialog/modal/popover, animation/chuyển trang, layout CSS, canvas + DOM, forms, accessibility, performance (INP/LCP/CLS), image optimization, dates/timezone, sanitization. KHÔNG dùng cho backend, CI/CD, Git, dependency/tooling, hoặc task chỉ đọc/giải thích.
---

# Modern Web Guidance — Pixel Normal Edit

Nguồn: https://github.com/googlechrome/modern-web-guidance. Ưu tiên API nền tảng có sẵn thay vì thêm dependency. Trả lời tiếng Việt.

## Quy trình bắt buộc

1. `search` với query 2–5 từ tiếng Anh, mô tả capability/UI pattern, không tên framework hay app:
   ```sh
   npx -y modern-web-guidance@latest search "<query>" --skill-version 2026_11_10-47b4c80e
   ```
2. Đọc `description` trong kết quả. Có match → `retrieve` id đó (không gọi `list`). Không match → đổi từ khóa 1 lần rồi mới `list`.
   ```sh
   npx -y modern-web-guidance@latest retrieve "<id>"
   ```
3. Cross-check code trước khi kết thúc; nếu `retrieve` ghi file tạm > 9.5 KB, đọc toàn bộ file đó bằng file reader.
4. Với guide dùng feature chưa Baseline Widely: **phải** làm theo fallback của guide. Không tự polyfill nặng.

`legacy-scan` chỉ dùng khi người dùng yêu cầu quét hiện đại hóa toàn codebase, không dùng cho task sửa 1 component.

## Rule riêng của dự án này

- Project là React 19 + Vite; guide viết bằng vanilla HTML/CSS/JS → adapt vào JSX nhưng giữ nguyên tính năng nền tảng (không bỏ `popover`, `anchor-name`, `view-transition-name`, v.v.).
- Hệ animation tự làm: `src/shared/styles/animation-manager.css` + `src/shared/dom/animation-utils.js`. Luôn gọi `areAnimationsEnabled()` / giữ class `html.animations-enabled` khi thêm animation; không thay thế bằng dependency animation khác.
- Cấm dùng `impeccable` live mode (`.agents/AGENTS.md`).
- Không AI-generated image làm background canvas (`set-background` phải verify ảnh do user upload).
- Không tự chạy build toàn bộ / E2E / cài dependency khi đang lập kế hoạch.