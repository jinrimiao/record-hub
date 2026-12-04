# Record Hub development

Scope: independent static Record Hub V1.1.1. Preserve MyTool and all original user data. No backend, login, cloud database, or paid core dependency. Changes stay within record-hub.

Use transactional IndexedDB migrations. Never reset existing databases during updates. Sanitize imported rich text; retain stable IDs and deterministic conflict copies. Preserve category/history links and embedded attachments. Backups require validation before a write transaction; failed import must leave existing data intact.

Use isolated browser contexts for acceptance. Run npm run build and npm test after relevant changes. Keep dependencies, runtime data, backups, screenshots/test-results and dist out of Git. The standalone repository must include only this directory's history, never the parent MyTool repository.

V1.1.0 implementation and operating limits: README.md and USAGE.md. Actual acceptance evidence and remaining boundaries: TESTING.md. GitHub Pages workflow lives in .github/workflows/pages.yml for the independent repository.

Capacity changes stay in DataCapacity/capacity worker and backup guards. Preserve legacy import compatibility. Do not treat logical UTF-8 estimates as physical IndexedDB bytes. Keep heavy scans off the editor thread and on demand only. Export must validate JSON and actual ZIP limits before download, and failures must not advance successful-backup metadata.

V1.1.1：分类操作改为可点击菜单与网页内弹窗；记录支持编辑区选择、拖拽、列表菜单移动（含未分类）。记录移动仅更新 category/updated，按现有保存队列顺序写入，不改正文与历史。分类路径显示完整层级。数据库与备份格式不变。
