# Record Hub development

Scope: independent static 个人记录中心 V1.1.7. Preserve MyTool and all original user data. No backend, login, cloud database, or paid core dependency. Changes stay within record-hub.

Use transactional IndexedDB migrations. Never reset existing databases during updates. Sanitize imported rich text; retain stable IDs and deterministic conflict copies. Preserve category/history links and embedded attachments. Backups require validation before a write transaction; failed import must leave existing data intact.

Use isolated browser contexts for acceptance. Run npm run build and npm test after relevant changes. Keep dependencies, runtime data, backups, screenshots/test-results and dist out of Git. The standalone repository must include only this directory's history, never the parent MyTool repository.

V1.1.0 implementation and operating limits: README.md and USAGE.md. Actual acceptance evidence and remaining boundaries: TESTING.md. GitHub Pages workflow lives in .github/workflows/pages.yml for the independent repository.

Capacity changes stay in DataCapacity/capacity worker and backup guards. Preserve legacy import compatibility. Do not treat logical UTF-8 estimates as physical IndexedDB bytes. Keep heavy scans off the editor thread and on demand only. Export must validate JSON and actual ZIP limits before download, and failures must not advance successful-backup metadata.

V1.1.1：分类操作改为可点击菜单与网页内弹窗；记录支持编辑区选择、拖拽、列表菜单移动（含未分类）。记录移动仅更新 category/updated，按现有保存队列顺序写入，不改正文与历史。分类路径显示完整层级。数据库与备份格式不变。

V1.1.2：文字字号支持常用值与 8–96px 自定义值；段落面板支持行距、0–200px 自定义段前/后间距、对齐、24px 步进缩进、全文选择及清除格式。自定义输入离开输入框后应用。新建空白记录默认 16px/1.5倍/段前0/段后8px，可在偏好设置独立保存。模板、复制及已有记录保持原格式；排版以 HTML 样式存入正文，不变更数据库与 ZIP 格式。


V1.1.3：网页非模态 details 菜单统一支持外部点击、切换菜单、操作后及 Esc 关闭；内部输入不在 pointerdown 时关闭。原生 select/颜色选择器沿用浏览器自身关闭行为，选择提交后关闭其网页父菜单；模态对话框不使用外部点击关闭。编辑器及模板编辑共用 RichEditor 扩展与工具栏，保留 V1.1.2 排版。

内置模板共19种，分日常办公、游戏运营、项目开发、资料与个人四组。模板中心支持内容搜索、分组预览、收藏、最近使用、复制、恢复默认、一键创建；自定义模板支持可视化编辑、分组和删除。顶部“模板”入口用于新建时选择，原新建按钮继续创建空白记录。

模板增量升级由稳定 builtinKey/id 识别。可确认未改的旧五种占位模板原地升级并保留旧 ID；无法确认是系统默认的同名/修改内容保留为自定义，不猜测覆盖。用户改过的新内置模板按 baseHtml 比对后保留；恢复默认必须主动确认。初始化可重复运行而不增加内置项。新增模板属性为可选字段，无数据库结构和 ZIP 格式变化，旧备份仍可加载，分组/收藏/最近使用信息随 templates 导出恢复。

V1.1.4：数据管理顶部提供完整备份、分类导出、合并加载和完整恢复入口；容量卡片、低比例精细展示、KiB/MiB/GiB 自适应单位及可折叠详情。网页展示名称统一为个人记录中心；RecordHub 数据库、内部标识、ZIP 格式、仓库和访问地址保持不变。本轮只调整 UI/格式化显示，未修改备份算法及容量阈值。

V1.1.5：顶部搜索为独立全局视图，不叠加分类、标签、状态、收藏或置顶筛选；按标题、正文、完整分类路径和标签进行不区分大小写的子串匹配，默认排除回收站及历史。清空恢复原视图，关键词安全高亮，空结果不展示旧记录。切换搜索等待保存队列，保存失败时阻止切换。表格操作保留选区，提供上下加行/左右加列、删行列/整表，表格外禁用。数据库和备份格式未改。


## V1.1.6（2026-12-09）
- 修复回收站与编辑状态联动：删除/恢复按保存队列仅更新状态，立即清空当前编辑选择；正文写回保留数据库中的删除状态，永久删除后不再由旧保存重建记录。清空回收站等待待保存操作。
- 记录卡片菜单复用移动、复制、收藏、置顶及移至回收站操作；回收站菜单提供恢复。
- 右侧完整富文本工具栏吸顶，标题及元信息随正文滚动；菜单保持可操作，模态窗口位于工具栏上方。
- 偏好设置提供独立默认正文排版、对齐、实时预览、自动保存及恢复系统默认。系统默认为16px、1倍行距、段前0px、段后8px、左对齐。旧版显式保存的行距继续保留；只影响新空白记录，已有记录与模板不改写。
- 沿用 recordLayout 偏好和 HTML 样式，无数据库结构、ZIP 格式或访问地址变更。

## V1.1.7（2026-12-23）
- 富文本工具栏共享 ToolbarSelection：保护完整/局部选区，原生控件仍可获得焦点，排版命令同步执行并恢复焦点；不跨文档复用旧选区。表格上下文命令、菜单关闭、吸顶及自动保存不变。
