// dsh-memory-layer · 日志（私有记录）
//
// 单智能体：一个 journal.jsonl；读取时兼容目录里旧的 <agent>.jsonl。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const ENTRY_ID = /^[A-Za-z0-9._-]+$/

export function resolveJournalDir(config = {}) {
  const raw = String(process.env.DSH_MEMORY_LAYER_JOURNAL_DIR || process.env.DSH_MEMORY_JOURNAL_DIR || config.journalDir || '').trim()
  if (raw !== '') return raw
  const home = path.join(os.homedir(), '.dsh')
  const next = path.join(home, 'memory-layer', 'journal')
  const legacy = path.join(home, 'agent-memory', 'journal')
  try {
    if (!fs.existsSync(next) && fs.existsSync(legacy)) {
      fs.mkdirSync(path.dirname(next), { recursive: true })
      fs.cpSync(legacy, next, { recursive: true })
    }
  } catch { /* copy is best-effort */ }
  return next
}

function records(dir) {
  let names = []
  try {
    names = fs.readdirSync(dir).filter((name) => name.endsWith('.jsonl') && !name.startsWith('.'))
  } catch {
    return []
  }
  const out = []
  for (const name of names) {
    const agent = name.slice(0, -6)
    let text = ''
    try {
      text = fs.readFileSync(path.join(dir, name), 'utf8')
    } catch {
      continue
    }
    for (const line of text.split('\n')) {
      const trimmed = line.trim()
      if (trimmed === '') continue
      try {
        const entry = JSON.parse(trimmed)
        if (entry && typeof entry.id === 'string') out.push({ agent, ...entry })
      } catch {
        /* a half-written line must not hide the rest */
      }
    }
  }
  return out
}

export function listJournal(dir, { limit = 200 } = {}) {
  return records(dir)
    .filter((entry) => (entry.kind ?? 'note') !== 'checkpoint')
    .map((entry) => ({
      id: entry.id,
      at: entry.at ?? '',
      kind: entry.kind ?? 'note',
      title: entry.title ?? '',
      text: String(entry.text ?? '').slice(0, 240),
      chars: String(entry.text ?? '').length,
    }))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, Math.max(1, Math.min(2000, Number(limit) || 200)))
}

export function readJournal(dir, id) {
  if (!ENTRY_ID.test(id)) throw new Error('bad-entry')
  const found = records(dir).find((entry) => entry.id === id)
  if (!found) throw new Error('no-entry')
  return {
    id: found.id,
    at: found.at ?? '',
    kind: found.kind ?? 'note',
    title: found.title ?? '',
    text: found.text ?? '',
    meta: found.meta ?? null,
  }
}

export function appendJournal(dir, { kind = 'note', title = '', text = '', meta = null } = {}) {
  const body = String(text ?? '').trim()
  if (body === '') throw new Error('empty-entry')
  fs.mkdirSync(dir, { recursive: true })
  const id = 'j-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const line = JSON.stringify({ id, at: new Date().toISOString(), kind, title: String(title || body.split('\n')[0]).slice(0, 80), text: body, meta })
  fs.appendFileSync(path.join(dir, 'journal.jsonl'), line + '\n', 'utf8')
  return { id, at: JSON.parse(line).at, kind, title: JSON.parse(line).title }
}
