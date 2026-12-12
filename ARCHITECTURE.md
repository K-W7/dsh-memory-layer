# Architecture

v0.12 起，这个插件不再只是「SQLite 记忆层」：它要和长期记忆（Markdown 知识库）与
日志合并成一个插件，所以原来的「SQLite 是唯一真源」被替换成下面三条新不变量。

## Three invariants

1. **一条内容只存一处。** SQLite 管短期/工作记忆、召回索引、访问计数、decay/compact/chains；
   Markdown 管长期记忆正文与日志。两边不互相同步同一份内容。
2. **删除留痕迹。** SQLite 条目 `remove` 翻 `status`，`purge` 才物理删除且先备份；
   Markdown 删除走 `deleteKnowledge`（未来加回收站）。
3. **检索确定性。** 词法与触发召回仍是确定性路径；向量是可选增强，缺模型时自动退回。

## Layers

```
src/host/
  knowledge.mjs   长期记忆（Markdown）：resolve dir / parse frontmatter / list / read / write / delete
  journal.mjs     日志（JSONL）：读 ~/.dsh/memory-layer/journal，按时间倒序，隐藏 checkpoint
index.mjs         接线：工具/命令/系统提示/HTTP；/memory-layer/api 下挂 state/entries/knowledge/journal
client.js        浏览器半：书架 + 摊开的书（slots、--dsw-alias-* token、zh/en）
db.mjs            SQLite：schema、迁移、CRUD、备份、chains、trigger counts
shared.mjs       配置默认值与持久化、路径、指纹、token 估算、bigram 相似度
store.mjs        写路径：去重、同 key 覆盖、工作流提升、pin/remove/restore
retrieve.mjs     确定性关键词检索与评分
trigger.mjs      file:/tool:/err: 触发串抽取
recall.mjs       当前该注入什么：触发命中、偏好/决定通道、冷启动、why
snapshot.mjs     常驻快照渲染 + 会话沉淀提醒
compact.mjs      五条清理规则、compact.log、dump 导出
gate.mjs         写入审批门（fail-closed）+ 启动自愈
session-state.mjs 每会话「待沉淀」标记
```

## Data rules (merge)

| 数据 | 位置 | 谁写 |
|---|---|---|
| 短期/工作记忆、召回索引、计数 | `~/.dsh/memory-layer/memory.db` | store/compact |
| 长期记忆正文 | `DSH_MEMORY_LAYER_KNOWLEDGE_DIR` 或 `config.knowledgeDir` 或 `~/Agent-knowledge`，一条一个 `<id>.md` | knowledge.mjs / 用户手改 |
| 日志 | `DSH_MEMORY_LAYER_JOURNAL_DIR` 或 `config.journalDir` 或 `~/.dsh/memory-layer/journal/journal.jsonl` | 日志工具 / 旧 vault 数据 |

`knowledgeDir` / `journalDir` 是 `shared.mjs` 的字符串配置项；配置文件仍是
`~/.dsh/memory-layer/config.json`。

## HTTP surface

所有端点挂在 `/memory-layer/api` 下，来源校验沿用 `requestAllowed`（同源或本机 Host；
`DSH_MEMORY_API_NOAUTH=1` 可关）。

| Method | Path | 作用 |
|---|---|---|
| GET | `/status` | 统计、dbPath、config |
| GET | `/entries?q=&layer=&limit=` | SQLite 条目 |
| GET | `/knowledge` / `/knowledge/read?entry=` | 长期记忆列表 / 读一条 |
| POST | `/knowledge/save` | 写一条长期记忆 |
| GET | `/journal` / `/journal/read?entry=` | 日志列表 / 读一条 |
| GET/POST | `/config` | 查看/更新配置 |

## Tests

`node --test tests/*.test.mjs`；`tests/knowledge.test.mjs` 与 `tests/journal.test.mjs` 覆盖
frontmatter、安全 id、空内容、日志倒序与 checkpoint 过滤。
