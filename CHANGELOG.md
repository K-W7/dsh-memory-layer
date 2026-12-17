# Changelog

All notable changes to dsh-memory-layer. The canonical history also lives in the README
version-history table; this file exists so the changes are visible on npm and in the tarball.

## v0.12.8 — 2026-12-17（手机端适配）

> 初版补丁包标为 `0.12.7+mobile.1`；npm 发布时会清理 semver 构建元数据，正式发布号顺延为 `0.12.8`。

### Changed

- 手机端适配（≤768px，与宿主侧栏抽屉断点一致）：书架从左侧 240px 栏改为顶部横向滚动书脊条，
  Reader 占满宽度；隐藏纸张装订阴影；搜索框独占一行，统计行单独显示。
- 移动端书脊高度与触控热区、按钮/正文/标题字号按手机调整；输入框和正文编辑区使用 16px 字号，
  避免 WebView 聚焦缩放；编辑区缩短高度并适配底部安全区。
- 移动端直接展示全部书脊（横向滚动），不再显示「展开/收起」；桌面端保持 0.12.7 原样。
- 移动端书架顺序改为「现在、日志、长期记忆…」；选中书脊自动滚入视口；切换条目时 Reader 回到顶部。
- 短高度（≤560px，横屏/小窗/软键盘）时书脊缩小、隐藏统计行、根容器可纵向滚动，避免阅读区被压成 0。
- 触屏取消粘性 hover 并补 `:active` 按压反馈；正文长词可断行、图片不超宽。
- 客户端 inject 增加 `uiResponsive`，用标准 prop `useMediaQuery('(max-width: 768px)')` 判断窄屏。

## v0.12.7 — 2026-12-12

### Changed

- 适配 DSH 0.3.0-rc.1：`engines.dsh` 由 `>=0.2.0-rc.2 <0.3.0-0` 放宽到 `^0.3.0-rc.1`，
  `peerDependencies` 的 `@deepseek-ai/dsh-session` / `@deepseek-ai/dsh-tools` 同步更新。
  Node 要求对齐宿主：`^24.22.3 || >=26.13.1`。
- 核对 0.3.0-rc.1 实际接口后未发现契约断裂：`systemPrompt.context` / `systemPrompt.section`、
  `tools.register`（parameters 仍是原始 JSON Schema、output 仍需 schema+render）、
  `commands.register`、`session/event`、`webServer.register` 的 kind=prefix 路由、
  客户端 `__ModuleLoader__` 加载与 `sidebar.panellist` + `main` slot 注册均可继续使用。
- `/memory-layer/api` 路由显式声明 `auth: 'required'`：DSH 0.2.2-rc.2 起 WebServer 路由默认要求认证，
  浏览器端 fetch 走同源签名 Cookie，第三方网页/进程不再能直接读写记忆接口。

### Fixed

- `memory` 工具的 list / query 渲染：旧 render 读的是条目上不存在的 `source` / `title` 字段，
  列表输出成了「- [undefined] undefined」。改为按真实字段输出 `[类型] 正文（fp …/权重/命中）`，
  指纹直接可见，`update` / `remove` / `pin` 才有法接上。

## v0.12.6 — 2026-12-12

### Fixed

- 书脊改用固定中间调色板（蓝/绿/赭/朱砂/灰），不再用主题 token——暗色主题下 danger/secondary 会接近黑，书架出现一半亮一半黑。
## v0.12.5 — 2026-12-12

### Fixed

- 恢复书脊配色：0.12.3 客户端重写时把每本书的 5 色轮换背景弄丢了，书架变成清一色灰。
## v0.12.4 — 2026-12-12

### Fixed

- 恢复 `knowledgeIndexText`：删回忆块时把长期记忆索引的求值函数一起删掉了，导致 prompt 组装报
  `knowledgeIndexText is not defined`。
- 新增「每个 context 求值都不抛错」的懒求值回归测试，防止注入段再次引用不存在的函数。

## v0.12.3 — 2026-12-12

### Added

- **长期记忆新建 / 删除 / 标签编辑**：书架「新建」、Reader 里「编辑」可改标题、标签、正文，「删除」带确认。
- **设置页**：可在界面里改 `knowledgeDir` 与 `journalDir`，走 `/memory-layer/api/config`。
- **中英双语**：客户端按 shell locale 切换 zh/en 文案。

### Changed

- 新增 `POST /memory-layer/api/knowledge/delete`；`/config` 接受 `journalDir`。

## v0.12.2 — 2026-12-12

### Changed

- **单智能体**：日志不再按 agent 分文件，统一写 `journal.jsonl`（读取时兼容旧文件）；工具与 API 移除了 agent 参数。
- **英文 README 重写**：按 0.12.x 的实际结构、工具与数据路径重写。

## v0.12.1 — 2026-12-12

### Changed

- **移除回忆功能**：删除 `memory_recall` 工具与 recall-all 模块；书架已能直接翻阅记忆。
- **长期记忆索引注入**：新增 `injectKnowledge`（默认开），每轮只列最近 12 个标题，正文用 `knowledge` 工具读。

### Fixed

- 编辑长期记忆保留 tags 与 created。
- 日志写入自动落到已有 agent 文件（不再固定 `default`）。
- 书架底部「还有 N 本」按过滤结果计数。

## v0.12.0-dev.4 — 2026-12-12

### Changed

- **合并长期记忆与日志**：SQLite 工作记忆 + Markdown 长期记忆（`src/host/knowledge.mjs`）+
  JSONL 日志（`src/host/journal.mjs`），一条内容只存一处。
- **重命名**：API 前缀 `/memory-layer/api`；配置 `~/.dsh/memory-layer/config.json`；
  DB `~/.dsh/memory-layer/memory.db`；日志 `~/.dsh/memory-layer/journal`；
  环境变量 `DSH_MEMORY_LAYER_*`。旧路径只作首次迁移来源。
- **界面**：书架 12 格 + 展开滚动、7 字 upright 书脊、Markdown Reader、长期记忆编辑、
  日志写入。
- **工具**：新增 `knowledge`（search/read/write）与 `journal`（list/read/write）。

### Fixed

- 长期记忆编辑不再清空 tags、不再重置 created。
- 日志写入自动落到已有 agent 文件（不再固定 `default`）。
- 书架底部「还有 N 本」按过滤结果计数。

### Tests

- `tests/knowledge.test.mjs`、`tests/journal.test.mjs`。

## v0.11.3 — 2026-10-31

### Added

- **Host-injection switches** `injectSnapshot` / `injectRecall` / `injectSummary` (default `true`,
  behaviour unchanged). `false` means the corresponding prompt section is **not registered at all**
  (no empty placeholder), so the plugin can run as a pure data layer: store and query only, nothing
  enters the system prompt. They are read in `apply`, so a host restart or plugin reload is required.
  Motivated by the 2026-10-31 decision to let a second memory plugin own prompt injection and keep
  this one as the structured data layer.
- **Absolute-date reminder on writes** (`time.mjs`): when `add` / `update` text contains a relative
  time word (今天/昨天/明天/后天/前天/本周/这周/上周/下周/这个月/上个月/下个月/今年/去年/明年) and no
  date anchor (`YYYY-MM-DD`, `M月D日`, `20xx年`), the successful result's `note` gets one reminder
  line. The write still succeeds — rejecting it would lose information. 最近/目前/现在 deliberately do
  not trigger. Idea borrowed from dsh-agent-vault's `time.js`.

### Fixed

- Booleans in `biomemory.config.json` now round-trip: `loadConfig` handles the three switches
  explicitly (the generic numeric branch dropped `false` and silently re-enabled them), and the
  `/config` endpoint stores them via `toBoolean` instead of `Number()`.

## v0.11.2 — 2026-10-31

### Changed (repository re-baselined; no functional change)

- The repository was restored from the released 0.11.1 tarball: the 0.11.0/0.11.1 source tree was lost,
  and the published package was the only surviving copy. Module code is byte-identical to 0.11.1; only
  version metadata and dev-side files changed, hence the version bump (never ship different content
  under an already published version).
- `README.md` / `README.en.md` version banner → v0.11.2; the English history gains the missing v0.11.1
  row; both histories gain this entry.
- `ARCHITECTURE.md` now points at `tests/core.test.mjs` (it referenced a non-existent
  `tests/v011.test.mjs`).
- `SECURITY.md`: supported versions 0.9.x → 0.11.x; removed the false `audit.log` claim (there has been
  no audit writer since v0.10.0 — deletion is a tombstone, `purge` is the only irreversible operation).
- CI matrix covers the declared Node floor 22.19.x alongside 24.x; stale onnxruntime/sharp comment removed.
- `.gitignore` now ignores `*.tgz`, `*.log`, `backups/` and `dump-*.md`.
- `pnpm-lock.yaml` deleted (stale 0.1.1-rc.2-era lock; CI uses npm and `package-lock.json`, regenerated).

### Removed / adjusted (tests encoding pre-0.11 semantics)

- `tests/memory.test.mjs`: "removeEntry：删除条目并自动备份数据库（v0.5：SQLite）" removed — since
  v0.11.0 `remove` is a tombstone and writes no backup; covered by `tests/core.test.mjs`
  ("remove 是墓碑：行仍在库里，restore 能复活" and "purge 是真删，且不落备份副本").
- `tests/v05.test.mjs`: "restoreEntry：从备份回滚单条目，保留元数据" removed — `restore` now revives
  the tombstoned row instead of reading a backup; covered by `tests/core.test.mjs`
  ("remove 是墓碑：行仍在库里，restore 能复活").
- `tests/v2-core.test.mjs`: the same-key overwrite case now uses exactly equal `mkey`s (v0.11.0 replaced
  prefix matching with exact matching); the assertion itself is unchanged.

## v0.11.1 — 2026-10-28

### Changed (no automatic DB copies on any write path)

- `compact` no longer takes a full backup. It only flips `status` to `deleted` and tombstones are
  revived by `restore`, so a copy is pure redundancy; this also made the previous release
  inconsistent (the fingerprint migration never backed up either).
- `purge` (the one truly destructive action) no longer backs up first: the backup dir sits next to
  the database, so a copy would keep exactly the content purge is supposed to erase.
- `backupDb()` stays exported as a manual / tooling entry point; `restore` still reads any backups
  that already exist.
- Docs corrected where they claimed automatic backups (`README.md` §3, action table, data section,
  version-history row, `db.mjs` header).

### Added (tests are shipped)

- `tests/core.test.mjs` (zero dependencies, `npm test`). The manifest declared a test script while
  the tarball carried no tests, so `npm test` failed for anyone who installed the package. It now
  runs against a temp `DSH_BIOMEMORY_DIR` and covers tombstone semantics, purge/compact producing
  no backup files, the one-shot fingerprint migration and the deleted-never-surfaces retrieval rule.

## v0.11.0 — 2026-10-27

### Fixed (correctness)

- `includeArchived=true` no longer returns **deleted (tombstoned)** entries. The "keep exact
  keyword hits that fell outside top-N" path skipped status filtering entirely, so removed
  memories could re-enter the model's context. `archived` is now visible only when explicitly
  requested; `deleted` never is.
- `remove` is now a real tombstone. It used to `DELETE` the row, contradicting both the README
  ("deletion is a tombstone, never physical") and the v0.10.1 tombstone-restore fix, which
  therefore only ever worked for `compact`. Irreversible removal moved to a separate `purge`
  action that backs the database up first.
- Fingerprints are now full-text SHA-1 instead of a djb2 over the first 20 characters. The old
  hash collided on any two memories sharing a 20-character prefix, and a collision silently
  discarded the second memory. A one-shot migration recomputes existing fingerprints (and
  tombstones entries whose content is byte-identical).
- Same-key overwrite is now an **exact** `mkey` match. It used bidirectional prefix matching, so
  a short key tombstoned any longer key that merely started with it.
- Injection and real usage are counted separately. Injection only refreshes `last_accessed`;
  only keyword-query hits and `memory action=used` advance `hits` / `last_used`. Previously every
  prompt assembly counted as "used", so anything ever recalled stayed perpetually fresh and the
  30/90-day cleanup rules never fired.
- `stats().total` counts only active entries (it used to include tombstones and archived rows).
- `selfHeal()` can no longer throw and take the whole plugin down with it.
- `compact` backs up the database before writing — it is the only operation that changes many
  rows at once, yet it was the one operation without a backup.

### Fixed (multi-session / security)

- Session signals and the "pending summary" flag are per-session instead of a single module-level
  global: one session's files no longer leak into another session's recall, and a write in one
  session no longer clears another session's pending-settle marker.
- Realm is now inferred from the session working directory on write. Previously every memory was
  written with `realm='user'`, so the documented `project:<cwd>` isolation never existed.
- Local HTTP endpoints validate request origin/host; cross-site requests get 403. They previously
  had no check at all.
- Approval-service absence is reported once with an actionable hint instead of failing silently
  under the default `approvalFallback=deny`.
- The trigger-recall signal path warns once when no `session/event` has ever been received,
  instead of silently doing nothing.

### Added

- **Preference/decision channel**: decisions and preferences are pure natural language and
  usually carry no trigger (6 of 8 samples had none), so they could only ride the always-on
  snapshot. They now get a small independent budget (≤3 items / ≤400 chars by default).
- **Cold-start fallback**: when the store is still small and nothing was triggered, recent
  memories are injected instead of nothing.
- **`/memory stats`** — health incl. **trigger coverage**: how many memories can never be
  proactively recalled.
- **`/memory why <fp>`** — why a memory is (not) being injected.
- **`/memory preview`** — what would be injected right now.
- **`/memory used <fp>`**, **`purge <fp>`**, **`unarchive <fp>`**, **`help`**.
- Snapshot caching (it was recomputed on every prompt assembly despite being documented as
  "frozen"), dump-file rotation (keeps the latest 10), length pre-filter for near-duplicate
  comparison.

### Changed

- `hotTokenLimit` default 5000 → 2000, so trigger-driven recall — not the always-on snapshot —
  is the main channel.
- The `memory` tool description was cut from 14 lines to 7: it is injected into every prompt,
  and ~300 tokens per turn is a poor fit for a plugin that advertises token savings.

### Docs / housekeeping

- SECURITY.md updated (supported versions were stuck at 0.9.x; the audit-log claim was false
  since v0.10.0). README config table completed and the config path corrected
  (`~/.dsh/memory/`, not `~/.dsh/biomemory/`). Stale comments fixed (0.1.x runtime, vector
  column, removed embedding model, "bio-mimetic" name). Stale `pnpm-lock.yaml` removed.
  CI matrix now covers the declared Node floor 22.19.x.

## v0.10.2 — 2026-10-25

Intro line rewritten; tested desktop version bumped to 0.2.1-rc.3. No functional change.

## v0.10.1 — 2026-10-25

Plugin card copy rewritten (localized `meta`); `description` no longer carries a version or a
feature dump. Pinned entries are exempt from cleanup; tombstones can be revived. No other
functional change.

## v0.10.0 — 2026-10-05

Rebuilt as a memory layer: trigger-driven recall (`trigger`/`realm`/`mtype`/`mkey`), type-priority
ordering, five cleanup rules with tombstones and `compact.log`, workflow promotion and chains,
injection budget, `compact`/`dump`. Removed dream/reflect/conflict adjudication/audit and the
automatic Markdown mirror.
