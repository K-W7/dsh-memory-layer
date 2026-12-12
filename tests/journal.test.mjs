import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { listJournal, readJournal } from '../src/host/journal.mjs'

function scratch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'memory-layer-journal-'))
  fs.writeFileSync(
    path.join(dir, 'agent-a.jsonl'),
    [
      JSON.stringify({ id: 'j-1', at: '2026-12-11T00:00:00.000Z', kind: 'note', title: '第一条', text: '正文一' }),
      JSON.stringify({ id: 'j-2', at: '2026-12-12T00:00:00.000Z', kind: 'checkpoint', title: '检查点', text: '交接' }),
      JSON.stringify({ id: 'j-3', at: '2026-12-12T01:00:00.000Z', kind: 'note', title: '第三条', text: '正文三' }),
    ].join('\n') + '\n',
    'utf8',
  )
  return dir
}

test('lists notes newest-first and hides checkpoints', () => {
  const dir = scratch()
  const rows = listJournal(dir)
  assert.deepEqual(rows.map((row) => row.id), ['j-3', 'j-1'])
  fs.rmSync(dir, { recursive: true, force: true })
})

test('reads one entry with full text', () => {
  const dir = scratch()
  const entry = readJournal(dir, 'j-1')
  assert.equal(entry.title, '第一条')
  assert.equal(entry.text, '正文一')
  fs.rmSync(dir, { recursive: true, force: true })
})

test('rejects unsafe ids and missing entries', () => {
  const dir = scratch()
  assert.throws(() => readJournal(dir, '../x'), /bad-entry/)
  assert.throws(() => readJournal(dir, 'nope'), /no-entry/)
  fs.rmSync(dir, { recursive: true, force: true })
})
