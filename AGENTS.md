# Record Hub development

Scope: independent static Record Hub V1.0.0. Preserve MyTool and all original user data. No backend, login, cloud database, or paid core dependency. Changes stay within record-hub.

Use transactional IndexedDB migrations. Never reset existing databases during updates. Sanitize imported rich text; retain stable IDs and deterministic conflict copies. Preserve category/history links and embedded attachments. Backups require validation before a write transaction; failed import must leave existing data intact.

Use isolated browser contexts for acceptance. Run npm run build and npm test after relevant changes. Keep dependencies, runtime data, backups, screenshots/test-results and dist out of Git. The standalone repository must include only this directory's history, never the parent MyTool repository.

V1.0.0 implementation and operating limits: README.md and USAGE.md. Actual acceptance evidence and remaining boundaries: TESTING.md. GitHub Pages workflow lives in .github/workflows/pages.yml for the independent repository.
