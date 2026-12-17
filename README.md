# dsh-memory-layer

> **给 DeepSeek Harness 的记忆层**：短期/工作记忆、长期记忆、私有日志，一个插件；数据只在本机。

**v0.12.8** · MIT · DSH 0.3.x（`^0.3.0-rc.1`）· Node `^24.22.3 || >=26.13.1`

---

## 它是什么

一句话：**只做记忆，不做记忆平台。**

- 短期/工作记忆在 SQLite 里，带权重、命中、decay/compact/chains，靠触发信号召回注入；
- 长期记忆是 Markdown 文件（一条一个 `.md`），人能读、能手改、能拷走；
- 日志是单个 JSONL，按时间倒序；
- 界面是一张书架：左边书脊、右边 Reader，读完可以直接编辑或追加。

没有账号、没有云同步、没有后台服务；装完就是一个插件，拷走 `memory.db` 与两个目录就是迁移。

## 数据放在哪

| 数据 | 位置 |
|---|---|
| 工作记忆 / 召回索引 / 计数 | `~/.dsh/memory-layer/memory.db` |
| 长期记忆正文 | `~/Agent-knowledge`（`config.knowledgeDir` 可改），一条一个 `<id>.md` |
| 日志 | `~/.dsh/memory-layer/journal/journal.jsonl` |
| 配置 | `~/.dsh/memory-layer/config.json` |

**一条内容只存一处**：SQLite 管热数据（短期、召回、计数），Markdown 管长期正文。
旧版路径只作迁移来源：首次启动会从 `~/.dsh/biomemory/` 复制 `memory.db`、从
`~/.dsh/agent-memory/journal` 复制日志、读不到新配置时回退旧 `biomemory.config.json`。

## 界面：书架 + Reader

- 书架每次上架 **12 本**（现在 1 + 长期 10 + 日志 1）；「展开」后剩余按 4 本一排、可向下滚动。
- 书脊最多 **7 个字**、全部 upright（不侧躺），悬停看完整标题。
- 右边 Reader 三种内容：
  - **现在**：工作记忆列表（类型 / 权重 / 命中）；
  - **长期记忆**：Markdown 排版阅读，「编辑」可改标题与正文并保存；
  - **日志**：列表、阅读、「写一条」追加。
- 顶部搜索按标题、标签、正文过滤长期记忆。

## 安装

桌面版：**插件 → 加插件**，包名填 `dsh-memory-layer`（发布后）；本地开发用 tgz：

```bash
dsh plugin --profile desktop add file:E:/DE/_upgrade/.../dsh-memory-layer-0.12.0.tgz
```

装完完整重启 DSH 生效。数据目录不需要手动建。

## 工具

| 工具 | 说明 |
|---|---|
| `memory` | 工作记忆：add / query / used / list / update / remove / purge / restore / pin / unpin / stats / compact … |
| `knowledge` | 长期记忆：`search` / `read` / `write` |
| `journal` | 日志：`list` / `read` / `write` |

命令：`/memory list|query|add|edit|remove|purge|undo|used|pin|unpin|entries|stats|why|compact|dump|help`。

## 配置

`~/.dsh/memory-layer/config.json`（设置页写入，也可手改）：

| 键 | 默认 | 说明 |
|---|---|---|
| `knowledgeDir` | 空 → `~/Agent-knowledge` | 长期记忆目录 |
| `journalDir` | 空 → `~/.dsh/memory-layer/journal` | 日志目录 |
| `injectSnapshot` / `injectRecall` / `injectSummary` / `injectKnowledge` | `true` | 四段注入的总开关 |
| `hotTokenLimit` / `maxQueryResults` | 2000 / 20 | 快照预算 / 查询上限 |
| `decayThreshold` / `weightCap` | 3 / 20 | 清理阈值 / 权重上限 |

环境变量优先：`DSH_MEMORY_LAYER_DIR`、`_KNOWLEDGE_DIR`、`_JOURNAL_DIR`、`_BODY_LIMIT`。

## HTTP（同源，可选）

`/memory-layer/api` 下：`status`、`entries`、`knowledge`、`knowledge/read`、`knowledge/save`、
`journal`、`journal/read`、`journal/save`、`config`。来源校验只接受同源或本机 Host。

## 开发

```
src/host/knowledge.mjs   长期记忆：目录解析 / frontmatter / list / read / write / delete
src/host/journal.mjs     日志：list / read / appendJournal
index.mjs                接线：工具 / 命令 / 系统提示 / HTTP
client.js                浏览器半：书架 + Reader（slots、--dsw-alias-* token）
db.mjs                   SQLite：schema / 迁移 / CRUD / 备份 / chains
store.mjs retrieve.mjs recall.mjs snapshot.mjs compact.mjs gate.mjs …
tests/                   node --test tests/*.test.mjs
```

```bash
node --test tests/*.test.mjs
```

## License

MIT。

## 版本历史

- v0.12.8 — 2026-12-17：手机端适配（≤768px 书架改顶部横向滚动书脊条、Reader 占满宽度、16px 输入防缩放、触控热区；≤560px 矮屏适配）；桌面端保持原样；93 项测试。初版补丁包标为 `0.12.7+mobile.1`，npm 不保留构建元数据，正式发布号顺延为 `0.12.8`。
- v0.12.7 — 2026-12-12：适配 DSH 0.3.0-rc.1（engines 放宽到 `^0.3.0-rc.1`，记忆接口显式要求认证）；92 项测试。
- v0.12.6 — 2026-12-12：合并长期记忆与日志、书架 Reader、单智能体、中英双语；92 项测试。
