/**
 * dsh-memory-layer — browser half (v0.12 书架 + Reader).
 *
 * One shelf, one Reader, single agent. Long-term memory is Markdown, the
 * journal is one JSONL, working memory is SQLite. Labels switch between
 * Chinese and English from the shell locale.
 *
 * Hand-written ModuleLoader bundle: no build step, no dependency beyond the
 * `react` the shell already provides.
 */

window.__ModuleLoader__.load({
  id: 'dsh-memory-layer',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef } = React

    const TEXT = {
      zh: {
        shelf: '书架',
        books: (n) => `${n} 本`,
        newEntry: '新建',
        more: (n) => `还有 ${n} 本 · 展开`,
        collapse: '收起',
        refresh: '刷新',
        settings: '设置',
        search: '搜索长期记忆…',
        now: '现在',
        working: '工作记忆 · SQLite',
        journal: '日志',
        writeOne: '写一条',
        back: '返回列表',
        save: '保存',
        cancel: '取消',
        edit: '编辑',
        remove: '删除',
        titlePh: '标题',
        contentPh: '正文（Markdown）…',
        tagsPh: '标签，用逗号分隔',
        dirLabel: '长期记忆目录',
        journalDirLabel: '日志目录',
        saved: '已保存',
        emptyLog: '还没有日志。',
        emptyMemory: '还没有工作记忆。',
        loading: '读取中…',
        confirmRemove: '删除这条长期记忆？',
        count: (n) => `库内 ${n} 条`,
        chars: (n) => `${n} 字`,
        created: '创建',
        updated: '更新',
        total: 'SQLite',
        longterm: '长期',
        journalCount: '日志',
      },
      en: {
        shelf: 'Shelf',
        books: (n) => (n === 1 ? '1 book' : `${n} books`),
        newEntry: 'New',
        more: (n) => `${n} more · expand`,
        collapse: 'Collapse',
        refresh: 'Refresh',
        settings: 'Settings',
        search: 'Search long-term memory…',
        now: 'Now',
        working: 'Working memory · SQLite',
        journal: 'Journal',
        writeOne: 'Write',
        back: 'Back',
        save: 'Save',
        cancel: 'Cancel',
        edit: 'Edit',
        remove: 'Delete',
        titlePh: 'Title',
        contentPh: 'Body (Markdown)…',
        tagsPh: 'Tags, comma separated',
        dirLabel: 'Long-term memory directory',
        journalDirLabel: 'Journal directory',
        saved: 'Saved',
        emptyLog: 'No journal entries yet.',
        emptyMemory: 'No working memory yet.',
        loading: 'Loading…',
        confirmRemove: 'Delete this long-term memory?',
        count: (n) => `${n} entries`,
        chars: (n) => `${n} chars`,
        created: 'Created',
        updated: 'Updated',
        total: 'SQLite',
        longterm: 'Long-term',
        journalCount: 'Journal',
      },
    }

    const CSS = `
      .mls-root{position:relative;height:100%;min-height:0;display:flex;gap:16px;padding:16px;box-sizing:border-box;
        color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55;overflow:hidden}
      .mls-shelf{width:240px;flex:none;min-height:0;display:flex;flex-direction:column;padding:12px 10px 8px;
        border:.5px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
      .mls-shelf-head{display:flex;align-items:center;gap:6px;justify-content:space-between;padding:0 4px 10px;
        font-size:11px;letter-spacing:.16em;color:var(--dsw-alias-label-tertiary)}
      .mls-shelf-head .mls-link{letter-spacing:0}
      .mls-books-area{flex:1;min-height:0;overflow-y:auto;padding-right:2px}
      .mls-row{display:flex;align-items:flex-end;padding:0 4px 10px}
      .mls-books{display:flex;align-items:flex-end;gap:8px;width:100%;padding-bottom:8px}
      .mls-book{position:relative;width:40px;flex:none;border-radius:3px 4px 4px 3px;cursor:pointer;overflow:hidden;
        background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-label-primary) 52%,var(--dsw-alias-bg-layer-1)),
          color-mix(in srgb,var(--dsw-alias-label-primary) 74%,var(--dsw-alias-bg-layer-1)));
        box-shadow:inset 2px 0 0 rgba(255,255,255,.12),inset -1px 0 0 rgba(0,0,0,.3),0 4px 10px rgba(0,0,0,.28);
        transition:transform .15s ease}
      .mls-book:hover{transform:translateY(-4px)}
      .mls-book.is-sel{outline:1.5px solid var(--dsw-alias-state-business-primary);outline-offset:1px;transform:translateY(-4px)}
      .mls-book.is-now{background:color-mix(in srgb,var(--dsw-alias-state-danger-primary) 34%,var(--dsw-alias-bg-layer-1))}
      .mls-book.is-journal{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,var(--dsw-alias-bg-layer-1))}
      .mls-book .spine{position:absolute;left:50%;top:9px;transform:translateX(-50%);writing-mode:vertical-rl;
        text-orientation:upright;font-size:11px;line-height:1.3;letter-spacing:.04em;color:rgba(255,255,255,.94);
        height:calc(100% - 18px);overflow:hidden;text-align:center;white-space:nowrap}
      .mls-ribbon{position:absolute;left:50%;top:-3px;width:6px;height:16px;transform:translateX(-50%);
        border-radius:0 0 3px 3px;background:var(--dsw-alias-state-danger-primary)}
      .mls-shelf-foot{display:flex;justify-content:space-between;padding:10px 4px 0;
        border-top:.5px solid var(--dsw-alias-border-l1);font-size:11px;color:var(--dsw-alias-label-tertiary)}
      .mls-link{cursor:pointer;color:var(--dsw-alias-label-secondary);background:none;border:0;padding:0;font:inherit}
      .mls-link:hover{color:var(--dsw-alias-label-primary)}
      .mls-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:10px}
      .mls-top{display:flex;align-items:center;gap:10px;flex:none}
      .mls-search{flex:1;height:34px;display:flex;align-items:center;padding:0 12px;border-radius:9px;
        border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
      .mls-search input{width:100%;border:0;outline:0;background:none;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px}
      .mls-search input::placeholder{color:var(--dsw-alias-label-tertiary)}
      .mls-paper{flex:1;min-height:0;background:#f6f0e4;color:#2b251d;border-radius:4px 12px 12px 4px;
        box-shadow:0 18px 46px rgba(0,0,0,.28),inset 14px 0 22px -18px rgba(0,0,0,.55);display:flex;overflow:auto}
      .mls-binding{width:12px;flex:none;background:linear-gradient(90deg,rgba(0,0,0,.14),rgba(0,0,0,.01))}
      .mls-leaf{flex:1;min-width:0;padding:34px 46px 24px;display:flex;flex-direction:column}
      .mls-kicker{font-size:10px;letter-spacing:.2em;color:#7a6f5d;margin-bottom:12px}
      .mls-h1{font-family:"Songti SC","SimSun",serif;font-size:25px;line-height:1.45;margin:0 0 10px;font-weight:600}
      .mls-meta{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:#7a6f5d;margin-bottom:14px;align-items:center}
      .mls-body{font-family:"Songti SC","SimSun",serif;font-size:13.5px;line-height:1.95;color:#3a3329;max-width:46em}
      .mls-body p{margin:0 0 14px}
      .mls-body h2,.mls-body h3,.mls-body h4{margin:20px 0 10px;font-family:inherit}
      .mls-body ul,.mls-body ol{margin:0 0 14px;padding-left:22px}
      .mls-body pre{background:rgba(43,37,29,.06);border-radius:6px;padding:10px 12px;overflow:auto;font-size:12px}
      .mls-body code{font-family:Consolas,monospace;font-size:12px;background:rgba(43,37,29,.07);border-radius:3px;padding:1px 4px}
      .mls-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
      .mls-tag{font-size:10.5px;color:#6b5f4c;border:.5px solid rgba(43,37,29,.25);border-radius:999px;padding:3px 10px}
      .mls-item{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:8px;border:.5px solid rgba(43,37,29,.12);cursor:pointer;margin-bottom:8px}
      .mls-item:hover{background:rgba(43,37,29,.05)}
      .mls-item b{font-size:13px;font-weight:600}
      .mls-item span{font-size:11px;color:#7a6f5d}
      .mls-edit-input{width:100%;box-sizing:border-box;font-family:"Songti SC","SimSun",serif;font-size:24px;line-height:1.4;
        color:#2b251d;background:none;border:0;border-bottom:1px solid rgba(43,37,29,.18);outline:none;padding:4px 0 8px;margin-bottom:16px}
      .mls-edit-sm{width:100%;box-sizing:border-box;font:inherit;font-size:12px;color:#3a3329;background:rgba(255,255,255,.35);
        border:.5px solid rgba(43,37,29,.18);border-radius:7px;padding:8px 10px;outline:none;margin-bottom:12px}
      .mls-edit-area{width:100%;min-height:320px;box-sizing:border-box;font-family:"Songti SC","SimSun",serif;font-size:13.5px;
        line-height:1.95;color:#3a3329;background:rgba(255,255,255,.35);border:.5px solid rgba(43,37,29,.18);border-radius:8px;
        padding:14px 16px;outline:none;resize:vertical}
      .mls-actions{display:flex;gap:10px;align-items:center;margin-top:12px}
      .mls-btn{font:inherit;font-size:12px;padding:5px 14px;border-radius:7px;cursor:pointer;border:.5px solid rgba(43,37,29,.25);background:rgba(43,37,29,.06);color:#2b251d}
      .mls-btn.primary{background:#2b251d;border-color:#2b251d;color:#f6f0e4}
      .mls-btn.danger{color:#a33b2a;border-color:rgba(163,59,42,.35)}
      .mls-form-row{display:flex;flex-direction:column;gap:6px;margin-bottom:18px}
      .mls-form-row label{font-size:11px;color:#7a6f5d}
      .mls-empty{padding:24px 4px;color:#7a6f5d;font-size:12px}
      .mls-note{font-size:11px;color:#7a6f5d}
      .mls-glyph{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;
        font-size:14px;line-height:1;color:var(--dsw-alias-label-secondary)}
      @media (max-width: 768px) {
        .mls-root{flex-direction:column;gap:10px;padding:10px calc(10px + env(safe-area-inset-right, 0px)) calc(10px + env(safe-area-inset-bottom, 0px)) calc(10px + env(safe-area-inset-left, 0px));font-size:14px}
        .mls-shelf{width:auto;flex:none;padding:8px 8px 6px;border-radius:12px}
        .mls-shelf-head{padding:0 2px 6px;font-size:12px}
        .mls-shelf-head .mls-link{min-height:44px;min-width:44px;padding:6px 8px}
        .mls-books-area{flex:none;display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;padding:4px 4px 8px;
          scrollbar-width:thin;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
        .mls-row{display:flex;flex:none;padding:0}
        .mls-books{width:auto;gap:6px;padding-bottom:2px}
        .mls-book{width:44px;height:104px !important;border-radius:3px 4px 4px 3px}
        .mls-book:hover,.mls-book.is-sel{transform:none}
        .mls-book.is-sel{outline-offset:2px}
        .mls-book .spine{font-size:10px;line-height:1.2;letter-spacing:.02em}
        .mls-shelf-foot{padding:6px 2px 0;font-size:12px}
        .mls-shelf-foot .mls-link{min-height:44px;min-width:44px;padding:8px 6px}
        .mls-main{gap:8px}
        .mls-top{gap:6px;flex-wrap:wrap}
        .mls-search{flex:1 1 100%;height:42px;border-radius:10px}
        .mls-search input{font-size:16px}
        .mls-note.mls-stats{width:100%;padding:0 2px;font-size:10.5px}
        .mls-paper{border-radius:12px}
        .mls-binding{display:none}
        .mls-leaf{padding:18px 16px 24px}
        .mls-kicker{margin-bottom:8px}
        .mls-h1{font-size:21px;line-height:1.4;margin-bottom:8px}
        .mls-meta{gap:8px 12px;margin-bottom:12px;font-size:12px}
        .mls-meta .mls-h1{flex:1 1 100%;font-size:20px}
        .mls-meta .mls-link{min-height:44px;padding:6px 4px;display:inline-flex;align-items:center}
        .mls-body{font-size:15px;line-height:1.85;max-width:none;overflow-wrap:anywhere}
        .mls-body img{max-width:100%}
        .mls-body p{margin-bottom:12px}
        .mls-body h2,.mls-body h3,.mls-body h4{margin:16px 0 8px}
        .mls-body ul,.mls-body ol{padding-left:20px}
        .mls-body pre{font-size:12px;padding:9px 10px}
        .mls-body code{font-size:12.5px}
        .mls-tags{gap:6px}
        .mls-tag{font-size:11px;padding:4px 10px}
        .mls-item{padding:12px;margin-bottom:8px}
        .mls-item b{font-size:14px}
        .mls-item span{font-size:12px}
        .mls-edit-input{font-size:20px;margin-bottom:12px}
        .mls-edit-sm{font-size:16px;padding:10px 12px;margin-bottom:10px;background:rgba(255,255,255,.55)}
        .mls-edit-area{min-height:240px;font-size:16px;line-height:1.8;padding:12px;resize:none;background:rgba(255,255,255,.55)}
        .mls-actions{flex-wrap:wrap;gap:10px;margin-top:14px}
        .mls-btn{font-size:14px;padding:10px 18px;min-height:44px;border-radius:9px}
        .mls-form-row{margin-bottom:14px}
        .mls-form-row label{font-size:12px}
        .mls-empty{padding:20px 4px;font-size:13px}
        .mls-note{font-size:12px}
      }
      @media (max-width: 768px) and (max-height: 560px) {
        .mls-root{overflow-y:auto;gap:8px;padding-top:6px}
        .mls-book{width:38px;height:82px !important}
        .mls-book .spine{font-size:9px;line-height:1.1;top:6px;height:calc(100% - 12px)}
        .mls-shelf{padding:4px 8px 4px}
        .mls-shelf-head{padding-bottom:2px}
        .mls-shelf-foot{padding-top:4px}
        .mls-books-area{padding:4px 4px 4px}
        .mls-note.mls-stats{display:none}
        .mls-search{height:38px}
        .mls-main{flex:none}
        .mls-paper{overflow:visible;min-height:300px}
        .mls-leaf{padding-top:14px}
      }
      @media (hover: none) {
        .mls-link:hover{color:var(--dsw-alias-label-secondary)}
        .mls-item:hover{background:transparent}
        .mls-link:active{color:var(--dsw-alias-label-primary)}
        .mls-item:active{background:rgba(43,37,29,.08)}
        .mls-book:active{filter:brightness(1.1)}
        .mls-btn:active{filter:brightness(.95)}
      }
    `

    function renderMarkdown(text) {
      const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n')
      const out = []
      let list = null
      let code = null
      const inline = value => {
        const parts = []
        const re = /(\u0060[^\u0060]+\u0060|\*\*[^*]+\*\*)/g
        let last = 0
        let match
        while ((match = re.exec(value))) {
          if (match.index > last) parts.push(value.slice(last, match.index))
          const token = match[0]
          if (token.startsWith('\u0060')) parts.push(h('code', { key: parts.length }, token.slice(1, -1)))
          else parts.push(h('strong', { key: parts.length }, token.slice(2, -2)))
          last = match.index + token.length
        }
        if (last < value.length) parts.push(value.slice(last))
        return parts.length > 0 ? parts : value
      }
      const flush = () => {
        if (list === null) return
        out.push(h(list.type, { key: 'l' + out.length }, list.items.map((item, index) => h('li', { key: index }, inline(item)))))
        list = null
      }
      for (const line of lines) {
        if (code !== null) {
          if (line.trim().startsWith('\u0060\u0060\u0060')) {
            out.push(h('pre', { key: 'c' + out.length }, h('code', null, code.join('\n'))))
            code = null
          } else {
            code.push(line)
          }
          continue
        }
        const fence = line.match(/^\u0060\u0060\u0060(\w*)/)
        if (fence) { flush(); code = []; continue }
        if (line.trim() === '') { flush(); continue }
        const heading = line.match(/^(#{1,4})\s+(.*)$/)
        if (heading) {
          flush()
          out.push(h('h' + Math.min(5, heading[1].length + 1), { key: 'h' + out.length }, inline(heading[2])))
          continue
        }
        const bullet = line.match(/^\s*[-*]\s+(.*)$/)
        if (bullet) {
          if (list === null || list.type !== 'ul') { flush(); list = { type: 'ul', items: [] } }
          list.items.push(bullet[1])
          continue
        }
        const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/)
        if (ordered) {
          if (list === null || list.type !== 'ol') { flush(); list = { type: 'ol', items: [] } }
          list.items.push(ordered[1])
          continue
        }
        flush()
        out.push(h('p', { key: 'p' + out.length }, inline(line)))
      }
      if (code !== null) out.push(h('pre', { key: 'c' + out.length }, h('code', null, code.join('\n'))))
      flush()
      return out
    }

    function Icon() {
      return h(
        'svg',
        { viewBox: '0 0 32 32', width: 18, height: 18, fill: 'none', 'aria-hidden': true },
        h('rect', { x: 6, y: 5, width: 20, height: 22, rx: 2.5, stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', { d: 'M10.5 5v22', stroke: 'currentColor', strokeWidth: 1.3, opacity: 0.5 }),
        h('path', { d: 'M14 10h7.5M14 15h7.5M14 20h4.5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M17.5 5h4.5v7l-2.25-1.8L17.5 12V5z', stroke: 'currentColor', strokeWidth: 1.3, strokeLinejoin: 'round' }),
      )
    }

    function ShelfPanel(props) {
      const lang = String(props?.getLocale?.() ?? (typeof navigator !== 'undefined' ? navigator.language : 'zh')).toLowerCase().startsWith('en') ? 'en' : 'zh'
      const t = (key, ...args) => {
        const value = TEXT[lang][key] ?? TEXT.zh[key] ?? key
        return typeof value === 'function' ? value(...args) : value
      }
      const narrow = props.useMediaQuery('(max-width: 768px)')

      const [working, setWorking] = useState([])
      const [knowledge, setKnowledge] = useState([])
      const [journal, setJournal] = useState([])
      const [stats, setStats] = useState(null)
      const [config, setConfig] = useState(null)
      const [failure, setFailure] = useState('')
      const [sel, setSel] = useState('now')
      const [mdDetail, setMdDetail] = useState(null)
      const [journalSel, setJournalSel] = useState(null)
      const [query, setQuery] = useState('')
      const [expanded, setExpanded] = useState(false)
      const [editing, setEditing] = useState(false)
      const [creating, setCreating] = useState(false)
      const [mdTitle, setMdTitle] = useState('')
      const [mdDraft, setMdDraft] = useState('')
      const [mdTags, setMdTags] = useState('')
      const [writing, setWriting] = useState(false)
      const [journalTitle, setJournalTitle] = useState('')
      const [journalText, setJournalText] = useState('')
      const [dirDraft, setDirDraft] = useState('')
      const [journalDirDraft, setJournalDirDraft] = useState('')
      const [notice, setNotice] = useState('')
      const alive = useRef(true)
      const paperRef = useRef(null)
      const selectedBookRef = useRef(null)

      const load = () => {
        Promise.all([
          fetch('/memory-layer/api/entries?limit=20').then(r => r.json()),
          fetch('/memory-layer/api/knowledge').then(r => r.json()),
          fetch('/memory-layer/api/journal').then(r => r.json()),
          fetch('/memory-layer/api/status').then(r => r.json()),
        ])
          .then(([entries, md, jr, status]) => {
            if (!alive.current) return
            if (!entries?.ok) throw new Error(entries?.error ?? 'entries request failed')
            setWorking(entries.entries ?? [])
            setKnowledge(md?.entries ?? [])
            setJournal(jr?.entries ?? [])
            setStats(status?.stats ?? null)
            setConfig(status?.config ?? null)
          })
          .catch(error => { if (alive.current) setFailure(String(error?.message ?? error)) })
      }

      useEffect(() => {
        alive.current = true
        load()
        return () => { alive.current = false }
      }, [])

      useEffect(() => {
        if (paperRef.current !== null) paperRef.current.scrollTop = 0
      }, [sel, journalSel])

      useEffect(() => {
        if (narrow && selectedBookRef.current !== null) {
          selectedBookRef.current.scrollIntoView({ inline: 'nearest', block: 'nearest' })
        }
      }, [sel, narrow])

      const q = query.trim().toLowerCase()
      const books = useMemo(
        () => (q === '' ? knowledge : knowledge.filter(item => `${item.title} ${(item.tags ?? []).join(' ')} ${item.snippet ?? ''}`.toLowerCase().includes(q))),
        [knowledge, query],
      )

      const select = item => {
        setSel(item.key)
        setJournalSel(null)
        setEditing(false)
        setCreating(false)
        setNotice('')
        if (item.source === 'md') {
          setMdDetail(null)
          fetch(`/memory-layer/api/knowledge/read?entry=${encodeURIComponent(item.id)}`)
            .then(r => r.json())
            .then(payload => { if (alive.current && payload?.ok) setMdDetail(payload.entry) })
            .catch(error => { if (alive.current) setFailure(String(error?.message ?? error)) })
        }
      }

      const startCreate = () => {
        setCreating(true)
        setEditing(true)
        setSel('new')
        setMdDetail(null)
        setMdTitle('')
        setMdDraft('')
        setMdTags('')
        setNotice('')
      }

      const startEdit = () => {
        if (mdDetail === null) return
        setEditing(true)
        setCreating(false)
        setMdTitle(mdDetail.title ?? '')
        setMdDraft(mdDetail.content ?? '')
        setMdTags((mdDetail.tags ?? []).join(', '))
      }

      const saveKnowledge = () => {
        const payload = {
          title: mdTitle.trim(),
          content: mdDraft,
          tags: mdTags.split(',').map(item => item.trim()).filter(Boolean),
        }
        if (!creating && mdDetail !== null) payload.id = mdDetail.id
        fetch('/memory-layer/api/knowledge/save', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        })
          .then(r => r.json())
          .then(result => {
            if (!result?.ok) throw new Error(result?.error ?? 'save failed')
            setMdDetail(result.entry)
            setSel('md:' + result.entry.id)
            setEditing(false)
            setCreating(false)
            setNotice(t('saved'))
            load()
          })
          .catch(error => setFailure(String(error?.message ?? error)))
      }

      const removeKnowledge = () => {
        if (mdDetail === null || !window.confirm(t('confirmRemove'))) return
        fetch('/memory-layer/api/knowledge/delete', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ entry: mdDetail.id }),
        })
          .then(r => r.json())
          .then(result => {
            if (!result?.ok) throw new Error(result?.error ?? 'delete failed')
            setMdDetail(null)
            setSel('now')
            setNotice(t('saved'))
            load()
          })
          .catch(error => setFailure(String(error?.message ?? error)))
      }

      const saveJournal = () => {
        if (journalText.trim() === '') return
        fetch('/memory-layer/api/journal/save', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ title: journalTitle.trim(), text: journalText }),
        })
          .then(r => r.json())
          .then(result => {
            if (!result?.ok) throw new Error(result?.error ?? 'save failed')
            setWriting(false)
            setJournalTitle('')
            setJournalText('')
            setNotice(t('saved'))
            load()
          })
          .catch(error => setFailure(String(error?.message ?? error)))
      }

      const openSettings = () => {
        setSel('settings')
        setEditing(false)
        setCreating(false)
        setDirDraft(String(config?.knowledgeDir ?? ''))
        setJournalDirDraft(String(config?.journalDir ?? ''))
        setNotice('')
      }

      const saveSettings = () => {
        fetch('/memory-layer/api/config', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ knowledgeDir: dirDraft.trim(), journalDir: journalDirDraft.trim() }),
        })
          .then(r => r.json())
          .then(result => {
            if (!result?.ok) throw new Error(result?.error ?? 'save failed')
            setConfig(result.config)
            setNotice(t('saved'))
            load()
          })
          .catch(error => setFailure(String(error?.message ?? error)))
      }

      const spine = title => {
        const chars = Array.from(String(title ?? ''))
        return chars.length > 7 ? chars.slice(0, 7).join('') + '…' : String(title ?? '')
      }
      // 固定中间调色板：不依赖主题 token（暗色主题里 danger/secondary 会接近黑）
      const TONES = ['#5b7080', '#5f7a5a', '#b08a3e', '#a8543f', '#7a6f5d']
      const spineBg = index => {
        const color = TONES[index % TONES.length]
        return 'linear-gradient(180deg, ' + color + ', color-mix(in srgb, ' + color + ' 78%, #000))'
      }
      const bookEl = (item, index) =>
        h(
          'div',
          {
            key: item.key,
            className: 'mls-book' + (item.key === sel ? ' is-sel' : '') + (item.kind === 'now' ? ' is-now' : '') + (item.kind === 'journal' ? ' is-journal' : ''),
            style: { height: (item.kind === 'now' ? 190 : 122 + ((index * 53) % 68)) + 'px', background: item.kind === 'now' ? 'linear-gradient(180deg, #b05a46, #8f3f30)' : item.kind === 'journal' ? 'linear-gradient(180deg, #6a7570, #4f5955)' : spineBg(index) },
            title: item.title,
            onClick: () => select(item),
            ref: item.key === sel ? selectedBookRef : undefined,
          },
          item.kind === 'now' ? h('span', { className: 'mls-ribbon' }) : null,
          h('span', { className: 'spine' }, spine(item.title)),
        )

      const nowBook = { key: 'now', kind: 'now', title: t('now') }
      const journalBook = { key: 'journal', kind: 'journal', title: t('journal') }
      const bookItems = books.map(item => ({ key: 'md:' + item.id, kind: 'md', source: 'md', id: item.id, title: item.title }))
      const shelfList = narrow ? [nowBook, journalBook, ...bookItems] : [nowBook, ...bookItems, journalBook]
      const visible = expanded || narrow ? shelfList : shelfList.slice(0, 12)
      const rows = []
      for (let i = 0; i < visible.length; i += 4) rows.push(visible.slice(i, i + 4))

      let page
      if (sel === 'settings') {
        page = h(
          'div',
          { className: 'mls-leaf' },
          h('div', { className: 'mls-kicker' }, t('settings')),
          h('h2', { className: 'mls-h1' }, t('settings')),
          h('div', { className: 'mls-form-row' },
            h('label', null, t('dirLabel')),
            h('input', { className: 'mls-edit-sm', value: dirDraft, onChange: e => setDirDraft(e.target.value) }),
          ),
          h('div', { className: 'mls-form-row' },
            h('label', null, t('journalDirLabel')),
            h('input', { className: 'mls-edit-sm', value: journalDirDraft, onChange: e => setJournalDirDraft(e.target.value) }),
          ),
          h('div', { className: 'mls-actions' },
            h('button', { className: 'mls-btn primary', onClick: () => saveSettings() }, t('save')),
            h('button', { className: 'mls-btn', onClick: () => { setSel('now'); setNotice('') } }, t('cancel')),
          ),
          notice !== '' ? h('p', { className: 'mls-note' }, notice) : null,
        )
      } else if (sel === 'now') {
        page = h(
          'div',
          { className: 'mls-leaf' },
          h('div', { className: 'mls-kicker' }, t('working')),
          h('h2', { className: 'mls-h1' }, t('now')),
          h('div', { className: 'mls-meta' },
            h('span', null, stats ? t('count', stats.total ?? 0) : ''),
          ),
          working.length === 0
            ? h('p', { className: 'mls-empty' }, t('emptyMemory'))
            : h('div', null, working.map((item, index) =>
                h('div', { key: item.fp ?? index, className: 'mls-item' },
                  h('b', null, String(item.text ?? '').split('\n').find(line => line.trim() !== '') ?? '—'),
                  h('span', null, `${item.fragment_type ?? item.kind ?? 'fragment'} · ${item.weight ?? '-'} · ${item.hits ?? 0}`),
                ),
              )),
        )
      } else if (sel === 'journal') {
        page = h(
          'div',
          { className: 'mls-leaf' },
          h('div', { className: 'mls-kicker' }, t('journal')),
          h('div', { className: 'mls-meta' },
            h('h2', { className: 'mls-h1', style: { margin: 0 } }, journalSel === null ? t('journal') : (journalSel.title || '—')),
            h('span', { style: { flex: 1 } }),
            journalSel === null
              ? h('button', { className: 'mls-link', onClick: () => { setWriting(true); setJournalTitle(''); setJournalText('') } }, t('writeOne'))
              : h('button', { className: 'mls-link', onClick: () => { setJournalSel(null); setWriting(false) } }, t('back')),
          ),
          journalSel === null
            ? writing
              ? h('div', null,
                  h('input', { className: 'mls-edit-input', value: journalTitle, placeholder: t('titlePh'), onChange: e => setJournalTitle(e.target.value) }),
                  h('textarea', { className: 'mls-edit-area', value: journalText, placeholder: t('contentPh'), onChange: e => setJournalText(e.target.value) }),
                  h('div', { className: 'mls-actions' },
                    h('button', { className: 'mls-btn primary', onClick: () => saveJournal() }, t('save')),
                    h('button', { className: 'mls-btn', onClick: () => setWriting(false) }, t('cancel')),
                  ),
                )
              : h('div', null,
                  journal.length === 0 ? h('p', { className: 'mls-empty' }, t('emptyLog')) : null,
                  journal.map(item => h('div', {
                    key: item.id,
                    className: 'mls-item',
                    onClick: () => {
                      fetch(`/memory-layer/api/journal/read?entry=${encodeURIComponent(item.id)}`)
                        .then(r => r.json())
                        .then(payload => { if (alive.current && payload?.ok) setJournalSel(payload.entry) })
                        .catch(error => { if (alive.current) setFailure(String(error?.message ?? error)) })
                    },
                  },
                    h('b', null, item.title || '—'),
                    h('span', null, item.at ? new Date(item.at).toLocaleString() : ''),
                  )),
                )
            : h('div', { className: 'mls-body' }, renderMarkdown(journalSel.text)),
        )
      } else {
        const md = mdDetail
        page = h(
          'div',
          { className: 'mls-leaf' },
          editing
            ? h('div', null,
                h('input', { className: 'mls-edit-input', value: mdTitle, placeholder: t('titlePh'), onChange: e => setMdTitle(e.target.value) }),
                h('input', { className: 'mls-edit-sm', value: mdTags, placeholder: t('tagsPh'), onChange: e => setMdTags(e.target.value) }),
                h('textarea', { className: 'mls-edit-area', value: mdDraft, placeholder: t('contentPh'), onChange: e => setMdDraft(e.target.value) }),
                h('div', { className: 'mls-actions' },
                  h('button', { className: 'mls-btn primary', onClick: () => saveKnowledge() }, t('save')),
                  h('button', { className: 'mls-btn', onClick: () => { setEditing(false); setCreating(false); if (creating) setSel('now') } }, t('cancel')),
                ),
              )
            : h('div', null,
                h('div', { className: 'mls-kicker' }, md?.updated ? t('updated') + ' · ' + new Date(md.updated).toLocaleString() : ''),
                h('h2', { className: 'mls-h1' }, md?.title ?? t('loading')),
                h('div', { className: 'mls-meta' },
                  h('span', null, md ? t('chars', md.chars) : ''),
                  h('span', { style: { flex: 1 } }),
                  md === null ? null : h('button', { className: 'mls-link', onClick: () => startEdit() }, t('edit')),
                  md === null ? null : h('button', { className: 'mls-link', onClick: () => removeKnowledge() }, t('remove')),
                ),
                h('div', { className: 'mls-body' }, md === null ? h('p', { className: 'mls-note' }, t('loading')) : renderMarkdown(md.content)),
                md?.tags?.length ? h('div', { className: 'mls-tags' }, md.tags.map(tag => h('span', { key: tag, className: 'mls-tag' }, tag))) : null,
                notice !== '' ? h('p', { className: 'mls-note' }, notice) : null,
              ),
        )
      }

      return h(
        'div',
        { className: 'mls-root' },
        h('style', null, CSS),
        h(
          'aside',
          { className: 'mls-shelf' },
          h('div', { className: 'mls-shelf-head' },
            h('span', null, t('shelf')),
            h('button', { className: 'mls-link', onClick: () => startCreate() }, t('newEntry')),
            h('span', null, t('books', knowledge.length)),
          ),
          h('div', { className: 'mls-books-area' }, rows.map((row, ri) => h('div', { className: 'mls-row', key: ri }, h('div', { className: 'mls-books' }, row.map(bookEl))))),
          h(
            'div',
            { className: 'mls-shelf-foot' },
            narrow
              ? null
              : h('button', { className: 'mls-link', onClick: () => setExpanded(value => !value) }, expanded ? t('collapse') : t('more', Math.max(0, books.length - 10))),
            h('button', { className: 'mls-link', onClick: () => openSettings() }, t('settings')),
            h('button', { className: 'mls-link', onClick: () => load() }, t('refresh')),
          ),
        ),
        h(
          'main',
          { className: 'mls-main' },
          h(
            'div',
            { className: 'mls-top' },
            h('label', { className: 'mls-search' }, h('input', {
              value: query,
              placeholder: t('search'),
              onChange: event => setQuery(event.target.value),
            })),
            h('span', { className: 'mls-note mls-stats' }, stats ? `${t('total')} ${stats.total ?? 0} · ${t('longterm')} ${knowledge.length} · ${t('journalCount')} ${journal.length}` : ''),
          ),
          h('div', { className: 'mls-paper', ref: paperRef }, h('div', { className: 'mls-binding' }), page),
          failure !== '' ? h('p', { className: 'mls-note' }, failure) : null,
        ),
      )
    }

    function apply(ctx) {
      ctx.effect(() => {
        const dispose = ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: 'dsh-memory-layer', order: 20, label: () => '记忆' },
            () => h(Icon),
          ),
        )
        return dispose
      }, 'dsh-memory-layer: sidebar entry')

      ctx.effect(() => {
        const dispose = ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: 'dsh-memory-layer' }, (props) => h(ShelfPanel, props)),
        )
        return dispose
      }, 'dsh-memory-layer: panel')
    }

    return { inject: ['slots', 'locale', 'uiResponsive'], name: 'dsh-memory-layer', apply }
  },
})
