# V1.0.0 验收记录

2026-12-04，使用 Playwright 驱动真实 Microsoft Edge，独立临时浏览器上下文，未触及用户浏览器记录库。4 组测试通过（约16秒）。

- acceptance.spec.ts：创建、编辑、刷新持久化、回收站恢复、ZIP 导出和独立上下文导入。
- features.spec.ts：标题、颜色、高亮、截图粘贴事件、图片宽度与预览、模板保存与使用、历史恢复、深色刷新保留、永久删除。
- migration.spec.ts：通过 UI 创建父子分类、富文本表格、提示词说明、标签、状态、收藏、置顶、图片、附件、自定义模板、历史与回收站记录；UI ZIP 导出与独立上下文完整恢复后逐项比较 records/categories/templates/history；重复合并、修改冲突稳定去重、无效 ZIP 恢复保持原数据、关闭页面重新打开。
- upgrade.spec.ts：隔离浏览器预置旧版本数据库，打开应用自动升级，UI 验证原分类及正文保留。预置数据库仅为迁移测试准备，不替代业务操作验收。

已修复：附件 data URL 被链接过滤器删除；连续文件插入覆盖选中图片；失败保存状态被后续成功误覆盖；分类删除后历史分类悬空；跨记录撤销栈混用；重复冲突导入不断生成副本。生产构建通过，存在非阻塞包体积提示。

边界：截图测试模拟浏览器 ClipboardEvent 文件输入，未控制系统剪贴板；模板 HTML 编辑、分类上下区域拖拽所有排列组合、浏览器真实存储配额耗尽没有穷举。外部网页远程图片需截图或上传以确保离线持久化。正式站点验收另行记录。

补充验收：损坏 ZIP、SHA-256 校验失败、分类关联缺失、非法附件编码均通过 UI 导入并验证原记录保持不变。生产站点 HTTP 200，隔离 Edge 创建记录、正文编辑、刷新持久化、ZIP 下载通过，无页面异常。生产检查脚本 production-check.mjs。云端首次构建发现 peer 依赖锁文件缺失，显式锁定 @floating-ui/dom 后 npm ci 与 Actions 构建部署通过。


## V1.1.0 针对性验收（2026-12-04）

- capacity.spec.ts：真实 Edge 数据管理界面；已存记录、图片/附件及历史预置，独立按 JSON UTF-8 字节核对总量、分项和完整备份估算，验证各分项合计不重复；实际 ZIP 导出大小与保存元数据一致，重新加载成功；浅深色截图检查。
- 模拟浏览器配额偏紧、持久化拒绝、API 缺失及大容量统计结果，验证相应警告与降级界面。
- 检查 JSON 300 MiB、ZIP 200 MiB 恰好边界和超出一个字节的分支；模拟超限 ZIP 生成结果，确认不下载且不更新备份元数据。模拟仅用于容量边界，不声称实际填满过浏览器磁盘。
- migration.spec.ts 和 upgrade.spec.ts 针对性回归通过，覆盖完整迁移、重复/冲突导入、异常回滚和既有数据库读取。没有重复执行无关功能全量验收。
- TypeScript 与生产构建通过。数据库版本仍为 2，备份格式仍为 2；仅应用版本升至 1.1.0。保留原有非阻塞包体积提示。

## V1.1.1
category.spec.ts 在隔离 Edge 上验证分类菜单、子分类新建、重命名、颜色、移动、上下移、移至根目录、删除；三种记录归属修改、未分类切换、刷新持久化，以及移动前后正文、图片、附件、标签、收藏等其他字段和历史完全一致。分类拖拽仍可操作。TypeScript 与生产构建通过。未使用用户记录库。

## V1.1.2
真实 Edge typography.spec.ts 两项通过：多段字号及行距/段间距、居中和缩进，刷新后样式保持；光标字号切换及后续输入；历史恢复前后格式保留；ZIP 导出后独立上下文加载格式一致。自定义字号和间距、清除格式、新建默认值及已有记录逐字段不变均验证。DOMPurify 清理后样式由实际保存和恢复流程验证。自定义字号范围8–96px，间距0–200px。

## V1.1.3
真实隔离 Edge templates.spec.ts 三项验收：外部点击、菜单切换、Esc、内部输入、操作后关闭，以及字号/颜色选区保留；旧模板原地升级、反复刷新无重复、自定义内容保留；模板富文本编辑、分组、搜索、收藏、最近使用、创建记录、复制、删除、内置修改保留及恢复默认；ZIP 完整恢复后分组、收藏和内容保留。typography.spec.ts 两项原有排版回归通过，已适配操作后自动关闭。原生系统颜色选择窗口的具体外观由浏览器控制，自动化验证使用浏览器输入事件。

## V1.1.4（2026-12-07）
一次针对性隔离 Edge 浏览器验收通过：中文产品名称与浏览器标题、顶部完整及分类导出实际下载、合并加载与完整恢复文件选择及成功提示、容量刷新、GiB 单位、低比例“小于0.01%”、折叠详情和分布条。小比例通过模拟 StorageManager 数据验证。默认折叠视图截图检查通过。TypeScript 与生产构建通过。未更改原始数据库和备份逻辑。

## V1.1.5（2026-12-07）
隔离 Edge 使用虚拟记录验收通过：在收藏视图同时启用状态与标签过滤时，标题/正文/父子分类/标签仍可全局匹配，高亮及计数正确；空结果清除旧编辑视图，清空恢复先前筛选。表格上下加行、左右加列、删行列、删整表、禁用状态、撤销重做、刷新持久化及 ZIP 独立上下文恢复通过，并核对未删除单元格内容保留。问题来源：搜索原先与本地过滤条件求交且未同步选中项；表格工具栏缺少选区保护及表格上下文判断，失去单元格上下文时命令无效且无提示。


## V1.1.6 targeted acceptance — 2026-12-09
- TypeScript + production build passed. Existing Tiptap module-directive and bundle-size warnings remain non-blocking.
- Isolated real Microsoft Edge (Playwright), virtual data: 7 targeted cases passed across v116.spec.ts, typography.spec.ts and search-table.spec.ts (sticky assertion corrected for the existing 18px article padding and rerun passed).
- Verified card favorite/pin toggles, duplicate, both trash entry points, immediate edit/delete, cleared editor/list, reload, restore with final edit intact, confirmed permanent delete.
- Verified sticky toolbar geometry after long-document scroll, scrolled title, font/paragraph controls, table insert/add-row, dark mode and 900px viewport.
- Verified new blank 16px/line1; legacy saved 20px/1.75 retained; default spacing/alignment autosave, preview, reload, reset; ZIP import into independent browser context retained defaults; existing note unchanged.
- Relevant regressions: global search, table directions/delete/undo/redo/reload/ZIP; typography selection, history restoration and ZIP.
- No production user data used; browser contexts disposed. No schema or backup-format migration introduced.

## V1.1.7 targeted acceptance — 2026-12-23

本次使用隔离 Chromium（当前环境无 Edge 可执行程序），真实浏览器 UI 操作，不使用用户记录库。TypeScript/生产构建通过，保留原有体积提示。12 项通过：selection.spec.ts（2）、typography.spec.ts（2）、search-table.spec.ts（2）、templates.spec.ts（3）、v116.spec.ts（3）。新增测试覆盖全文按钮、Ctrl+A、鼠标局部拖选、连续字号/段落/颜色/高亮与加粗、清除格式、刷新持久化及切换记录；旧测试覆盖表格、吸顶、默认设置、历史及 ZIP 恢复。原生颜色值通过浏览器输入控件设置进行验证。
