# Record Hub development

Scope: independent static React/TypeScript application. Preserve MyTool and all original user data. No backend, login, cloud database, or paid core dependency. Target V1.0 is not yet accepted; see README for real completion boundaries.

Use transactional IndexedDB migrations. Never reset existing databases during updates. Sanitize imported rich text. Stable IDs and conflict copies must preserve user records and history. Backup/import and persistence require real isolated browser acceptance. Keep dependencies, runtime data, browser profiles and dist out of Git. Do not declare release until all requested features and critical migration scenarios pass.

Current implementation and verification: see README.md. Next work: complete missing editing controls and category ordering, strengthen validation and merge deduplication, exercise full browser acceptance, review licenses, then publish with authorized GitHub repository access.
