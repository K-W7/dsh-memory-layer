# dsh-memory-layer

> **A memory layer for DeepSeek Harness**: working memory, long-term memory, and a private journal — in one local plugin.

**v0.12.8** · MIT · DSH 0.3.x (`^0.3.0-rc.1`) · Node `^24.22.3 || >=26.13.1`

---

## What it is

One plugin, no services:

- **Working memory** lives in SQLite, with weight, hits, decay/compact/chains. It is injected through trigger signals.
- **Long-term memory** is Markdown, one file per entry — human-readable, editable, copyable.
- **Journal** is a single JSONL file, newest first.
- **The UI is a bookshelf**: spines on the left, a Reader on the right; read, edit, or append.

No account, no cloud, no background daemon. Copy `memory.db` plus the two directories and the whole memory moves with you.

## Where the data lives

| Data | Location |
|---|---|
| Working memory / recall index / counters | `~/.dsh/memory-layer/memory.db` |
| Long-term memory | `~/Agent-knowledge` by default (`config.knowledgeDir`); one `<id>.md` per entry |
| Journal | `~/.dsh/memory-layer/journal/journal.jsonl` |
| Config | `~/.dsh/memory-layer/config.json` |

**One fact lives in one place**: SQLite for hot data, Markdown for long-form text. Old paths are migration
sources only: the first boot copies `~/.dsh/biomemory/memory.db` and the old journal directory, and falls
back to `biomemory.config.json` when the new config is absent.

## Shelf and Reader

- Twelve slots per shelf (Now + 10 long-term + Journal); **Expand** fills the rest at four per row and scrolls.
- Spines show at most **7 characters**, upright, with the full title on hover.
- Reader:
  - **Now** — working-memory entries (type / weight / hits);
  - **Long-term** — Markdown rendered as an article; **Edit** changes title and body and saves;
  - **Journal** — list, read, and **Write one**.
- Search filters long-term memory by title, tags, and body.

## Install

Desktop: **Plugins → Add plugin**, enter `dsh-memory-layer`. Local build:

```bash
dsh plugin --profile desktop add file:/path/to/dsh-memory-layer-0.12.2.tgz
```

Restart DSH after installing. No data directory needs to be created by hand.

## Tools

| Tool | What it does |
|---|---|
| `memory` | Working memory: add / query / used / list / update / remove / purge / restore / pin / unpin / stats / compact … |
| `knowledge` | Long-term memory: `search` / `read` / `write` |
| `journal` | Journal: `list` / `read` / `write` |

Command: `/memory list|query|add|edit|remove|purge|undo|used|pin|unpin|entries|stats|why|compact|dump|help`.

There is **no recall tool and no recall UI**: the shelf is the way to browse memory.

## Configuration

`~/.dsh/memory-layer/config.json` (written by the settings surface, safe to edit by hand):

| Key | Default | Meaning |
|---|---|---|
| `knowledgeDir` | empty → `~/Agent-knowledge` | Long-term memory directory |
| `journalDir` | empty → `~/.dsh/memory-layer/journal` | Journal directory |
| `injectSnapshot` / `injectRecall` / `injectSummary` / `injectKnowledge` | `true` | Prompt-section switches |
| `hotTokenLimit` / `maxQueryResults` | 2000 / 20 | Snapshot budget / query cap |
| `decayThreshold` / `weightCap` | 3 / 20 | Cleanup threshold / weight cap |

Environment overrides: `DSH_MEMORY_LAYER_DIR`, `_KNOWLEDGE_DIR`, `_JOURNAL_DIR`, `_BODY_LIMIT`.

## HTTP (same-origin, optional)

Under `/memory-layer/api`: `status`, `entries`, `knowledge`, `knowledge/read`, `knowledge/save`,
`journal`, `journal/read`, `journal/save`, `config`. Origin checks accept same-origin or local-host requests only.

## Development

```
src/host/knowledge.mjs   long-term memory: dir resolution / frontmatter / list / read / write / delete
src/host/journal.mjs     journal: list / read / appendJournal
index.mjs                wiring: tools / command / system prompt / HTTP
client.js                browser half: shelf + Reader (slots, --dsw-alias-* tokens)
db.mjs                   SQLite: schema / migrations / CRUD / backup / chains
store.mjs retrieve.mjs recall.mjs snapshot.mjs compact.mjs gate.mjs …
tests/                   node --test tests/*.test.mjs
```

```bash
node --test tests/*.test.mjs
```

## License

MIT.

## Version History

- v0.12.8 — 2026-12-17: mobile layout (≤768px shelf becomes a horizontally scrolling spine strip above a full-width Reader, 16px inputs avoid WebView zoom, touch-sized targets; ≤560px short-height support); desktop unchanged; 93 tests. The initial patch tarball was labelled `0.12.7+mobile.1`; npm strips build metadata, so the release is numbered `0.12.8`.
- v0.12.7 — 2026-12-12: adapted to DSH 0.3.0-rc.1 (engines widened to `^0.3.0-rc.1`, memory API explicitly requires auth); 92 tests.
- v0.12.6 — 2026-12-12: merged long-term memory + journal, shelf Reader, single agent, zh/en labels; 92 tests.
