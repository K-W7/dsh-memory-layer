# 记忆书架（dsh-memory-layer）

一个只做记忆的 DSH 插件：短期/工作记忆、长期记忆（Markdown 知识库）、私有日志、，
以及一个左书架、右书页的阅读界面。数据全部留在本机。

## 它做什么

- **工作记忆**：SQLite 里的条目，带权重、命中次数、decay/compact/chains；注入走触发召回。
- **长期记忆**：`~/Agent-knowledge`（或 `config.knowledgeDir`）里的 Markdown 条目，一条一个
  `<id>.md`，正面是 frontmatter（title/tags/created/updated），正文原样保留。
- **日志**：`~/.dsh/memory-layer/journal/journal.jsonl`，按时间倒序，checkpoint 默认隐藏。
- **书架**：长期记忆按时间上架，最多 7 字书脊、全部直立；「现在」是工作记忆，「日志」是私有记录。
  点书翻开正文；「展开」后书架可向下滚动。

## 数据与隐私

| 数据 | 位置 |
|---|---|
| 工作记忆 / 召回索引 / 计数 | `~/.dsh/memory-layer/memory.db` |
| 长期记忆正文 | `~/Agent-knowledge` 或 `config.knowledgeDir`，一条一个 `.md` |
| 日志 | `~/.dsh/memory-layer/journal/journal.jsonl` |

一条内容只存一处：SQLite 管热数据，Markdown 管长期正文。没有账号、没有云同步、没有后台服务；
换机时拷贝 DB 与两个目录即可带走全部记忆。

## 常用操作

- 点书脊翻开长期记忆；顶部搜索框按标题、标签、正文过滤。
- 「现在」看工作记忆；「日志」看私有记录。
- 「展开 / 收起」切换书架容量；展开后书架区域可上下滚动。
