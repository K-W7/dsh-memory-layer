// dsh-memory-layer · 长期记忆（Markdown 知识库）
//
// 一条内容只存一处：SQLite 管短期/召回/计数，Markdown 管长期正文。
// 目录来源：DSH_MEMORY_KNOWLEDGE_DIR > config.knowledgeDir > ~/Agent-knowledge。
// 文件格式：<id>.md，frontmatter 存 title / tags / created / updated，
// 正文就是条目的 Markdown 内容。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const ENTRY_ID = /^[A-Za-z0-9._-]+$/

export function resolveKnowledgeDir(config = {}) {
  const raw = String(process.env.DSH_MEMORY_LAYER_KNOWLEDGE_DIR || process.env.DSH_MEMORY_KNOWLEDGE_DIR || config.knowledgeDir || '').trim()
  return raw !== '' ? raw : path.join(os.homedir(), 'Agent-knowledge')
}

export function parseKnowledge(raw, id) {
  const text = String(raw ?? '').replace(/\r\n/g, '\n')
  let body = text
  const meta = {}
  if (text.startsWith('---\n')) {
    const end = text.indexOf('\n---\n', 4)
    if (end > 0) {
      for (const line of text.slice(4, end).split('\n')) {
        const match = line.match(/^([A-Za-z_]+):\s*(.*)$/)
        if (match) meta[match[1]] = match[2].trim()
      }
      body = text.slice(end + 5)
    }
  }
  const content = body.trim()
  const title = String(meta.title || content.split('\n').find((line) => line.trim() !== '') || id).slice(0, 80)
  return {
    id,
    title,
    tags: String(meta.tags || '').split(',').map((item) => item.trim()).filter(Boolean),
    created: meta.created || '',
    updated: meta.updated || '',
    content,
    chars: content.length,
  }
}

export function listKnowledge(dir, { limit = 500 } = {}) {
  fs.mkdirSync(dir, { recursive: true })
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md') && !name.startsWith('.'))
    .map((name) => {
      const id = name.slice(0, -3)
      try {
        const item = parseKnowledge(fs.readFileSync(path.join(dir, name), 'utf8'), id)
        return { id: item.id, title: item.title, tags: item.tags, created: item.created, updated: item.updated, chars: item.chars, snippet: item.content.slice(0, 160) }
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => String(b.updated).localeCompare(String(a.updated)))
    .slice(0, Math.max(1, Math.min(2000, Number(limit) || 500)))
}

export function readKnowledge(dir, id) {
  if (!ENTRY_ID.test(id)) throw new Error('bad-entry')
  const file = path.join(dir, id + '.md')
  if (!fs.existsSync(file)) throw new Error('no-entry')
  return parseKnowledge(fs.readFileSync(file, 'utf8'), id)
}

export function writeKnowledge(dir, { id, title, tags, content, created = '', updated = '' }) {
  if (!ENTRY_ID.test(id)) throw new Error('bad-entry')
  const body = String(content ?? '').replace(/\r\n/g, '\n').trim()
  if (body === '') throw new Error('empty-entry')
  let existing = null
  try { existing = readKnowledge(dir, id) } catch { /* new entry */ }
  fs.mkdirSync(dir, { recursive: true })
  const now = new Date().toISOString()
  const lines = ['---']
  lines.push('title: ' + String(title || existing?.title || body.split('\n')[0]).slice(0, 80))
  const effectiveTags = Array.isArray(tags) ? tags : (existing?.tags ?? [])
  if (effectiveTags.length > 0) lines.push('tags: ' + effectiveTags.join(', '))
  lines.push('created: ' + (created || existing?.created || now))
  lines.push('updated: ' + (updated || now))
  lines.push('---', '')
  const file = path.join(dir, id + '.md')
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, lines.join('\n') + body + '\n', 'utf8')
  fs.renameSync(tmp, file)
  return readKnowledge(dir, id)
}

export function deleteKnowledge(dir, id) {
  if (!ENTRY_ID.test(id)) throw new Error('bad-entry')
  fs.rmSync(path.join(dir, id + '.md'), { force: true })
  return { removed: id }
}
