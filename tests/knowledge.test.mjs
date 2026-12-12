import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { parseKnowledge, listKnowledge, readKnowledge, writeKnowledge, deleteKnowledge } from '../src/host/knowledge.mjs'

function scratch() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'memory-layer-knowledge-'))
}

test('parseKnowledge reads frontmatter and keeps body', () => {
  const item = parseKnowledge('---\ntitle: 测试条目\ntags: a, b\nupdated: 2026-12-12T00:00:00.000Z\n---\n\n正文第一段\n\n第二段\n', 'k-1')
  assert.equal(item.title, '测试条目')
  assert.deepEqual(item.tags, ['a', 'b'])
  assert.equal(item.updated, '2026-12-12T00:00:00.000Z')
  assert.equal(item.content, '正文第一段\n\n第二段')
  assert.equal(item.chars, 10)
})

test('write / list / read / delete round-trip', () => {
  const dir = scratch()
  const saved = writeKnowledge(dir, { id: 'k-1', title: '标题', tags: ['x'], content: '第一行\n\n正文' })
  assert.equal(saved.title, '标题')
  assert.deepEqual(saved.tags, ['x'])
  const list = listKnowledge(dir)
  assert.equal(list.length, 1)
  assert.equal(list[0].id, 'k-1')
  const full = readKnowledge(dir, 'k-1')
  assert.match(full.content, /第一行/)
  deleteKnowledge(dir, 'k-1')
  assert.equal(listKnowledge(dir).length, 0)
  fs.rmSync(dir, { recursive: true, force: true })
})

test('rejects unsafe ids and empty content', () => {
  const dir = scratch()
  assert.throws(() => writeKnowledge(dir, { id: '../evil', content: 'x' }), /bad-entry/)
  assert.throws(() => writeKnowledge(dir, { id: 'ok', content: '   ' }), /empty-entry/)
  fs.rmSync(dir, { recursive: true, force: true })
})
