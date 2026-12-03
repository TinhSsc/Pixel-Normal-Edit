# Project Rules for Pixel Normal Edit

This file contains custom behavior and constraints for AI agents working on this workspace.

## Core Rules

1. **Disable Impeccable Live Mode**: Do not use the `impeccable` live mode or suggest running it. The project handles its own React state and styling and live mode causes unexpected issues with the canvas logic.
2. **Background Image Restrictions**: Do NOT allow AI-generated images to be set directly as the canvas background. Ensure that any `set-background` logic verifies that the image source is a user-uploaded image, not an AI generation block.
3. **Vietnamese Language Support**: The project uses Vietnamese as the primary language (configured in `src/js/lang/i18n.js`). Maintain Vietnamese translations for all user-facing UI elements, tooltips, and alerts.
4. **Legacy JS to React Integration**: Keep in mind that legacy vanilla JS logic (previously in `js/`) has been ported to interact with React components. When fixing bugs, ensure React component state stays in sync with vanilla JS canvas event listeners.
5. **STRICT ENFORCEMENT - NEVER HACK THE WORKFLOW ENGINE**: You are STRICTLY FORBIDDEN from using `node -e`, bash scripts, or any other terminal commands to manually mutate the state of the workflow engine (`workflow.js`), override properties like `DISABLE_ALL`, or inject mock data into Firebase. If you hit a roadblock in the workflow, YOU MUST use the provided MCP tools (e.g., `workflow_create_input_request`) and wait for the user to respond or for the 30-second auto-fallback to trigger. Bypassing the engine will cause catastrophic UI failures and is considered a severe violation of these rules.
6. **CHỈ PUSH KHI NGƯỜI DÙNG BẢO**: Không tự động `git push` (kể cả lên `main`) dù đã commit xong hoặc pipeline đang chờ. Chỉ push khi người dùng nói rõ "push", "đẩy code" hoặc yêu cầu tường đương. Vẫn được commit và kiểm chứng ở local bình thường.
7. **LUÔN CẬP NHẬT VERSION SAU MỖI COMMIT**: Sau khi commit (và trước khi báo xong), chạy `node scripts/write-version.mjs` để ghi sha HEAD mới vào `dist/version.json`, rồi kiểm tra `sha` trong file khớp `git rev-parse HEAD`. Nếu build trước khi commit thì vẫn phải chạy lại script này sau commit — không được báo hoàn tất khi `version.json` còn sha cũ.

## Default AI Skills
Always assume and utilize the following skills by default when working on this project:
- **`check-syntax`**: Tự động kiểm tra và sửa lỗi cú pháp sau khi viết hoặc sửa code.
- **`sync-i18n`**: Tự động đồng bộ và kiểm tra key đa ngôn ngữ mỗi khi có cập nhật giao diện.
- **`redesign`**: Dành cho các tác vụ thay đổi, thiết kế lại giao diện (redesign).
