// Moves the review canon of a repo from the `Review canon` section of CLAUDE.md to a root REVIEW.md
// (ywr-harness ADR 0299). init.mjs imports it. `planCanonMove` reads only, and `applyCanonMove` writes the plan.
//
// The move copies text and rewords nothing. A shape that it cannot split with certainty is refused with a
// reason, and the member then moves the canon by hand.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/
// A fence on the line of a list marker or a quote. `scan` cannot pair it, so the move refuses the file.
const NESTED_FENCE = /^\s*(?:(?:[-*+]|\d{1,9}[.)]|>)[ \t]*)+(?:`{3,}[^`]*|~{3,}.*)$/
// A fence that only a list item can hold. Its content can stand less deep and look like a heading.
const DEEP_FENCE = /^(?: {4}| {0,3}\t)\s*(?:`{3,}[^`]*|~{3,}.*)$/
// An HTML block that runs to its own end mark, and any line that can start an HTML block. A heading-like line in such
// a block is no heading.
const RAW_HTML = /^\s*(?:(?:[-*+]|\d{1,9}[.)]|>)[ \t]*)*<(?:(?:pre|script|style|textarea)(?=[\s>]|$)|\?|![A-Z[])/i
const HTML_LINE = /^\s*(?:(?:[-*+]|\d{1,9}[.)]|>)[ \t]*)*<[a-z/]/i
const SETEXT = /^ {0,3}(?:=+|-+)[ \t]*$/
const SCAFFOLD_NOTE = /^<!--\r?\n[ \t]*Scaffolded by the ywr-harness plugin/m
// The intro that the scaffold seeded. It describes the section in CLAUDE.md, so it would be false in REVIEW.md.
const SEEDED_INTRO = 'The slice-close review, `/code-review`, reads this section because every session loads `CLAUDE.md` ' +
  '(ywr-harness ADR 0217). `.harness.json` `review.canon` names this file. The invariants also bind every change you ' +
  'write. The gotchas apply when you review. Keep the heading: the gate emitter warns when it is missing. Replace the ' +
  'two starters with this repo\'s own invariants, and keep the ones that still hold.'
const POINTER = [
  'These rules bind every change you write. The root `REVIEW.md` holds the review rule for each one, under the',
  'same number (ywr-harness ADR 0298). The slice-close review, `/code-review`, reads that file from the default',
  'branch.',
]

const squash = (s) => s.replace(/\s+/g, ' ').trim()

// The lines of `text` with the offset of each, its heading, and whether it stands in a fenced code block or
// starts inside an HTML comment. `open` is true when a fence or a comment is still open at the end.
// `loose` is true when a comment or a fence crosses lines in a form whose end is not certain. Two forms are certain:
// a comment whose only mark on its first line is `<!--` in column 0, and a fence whose lines all stand at least as deep
// as its opener. In any other form, a heading or the end of a list item can end the block early.
function scan(text) {
  const out = []
  let fence = ''
  let comment = false
  let loose = false
  let depth = 0
  // A BOM stays in front of the first line, so an edit at the first heading keeps it.
  let at = text.startsWith('\uFEFF') ? 1 : 0
  for (const raw of text.slice(at).split(/(?<=\n)/)) {
    const line = raw.replace(/\r?\n$/, '')
    const f = comment ? null : FENCE.exec(line)
    let code = Boolean(fence) || comment
    if (fence) {
      if (line.trim() && line.search(/[^ ]/) < depth) loose = true
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && !f[2].trim()) fence = ''
    } else if (f && !(f[1][0] === '`' && f[2].includes('`'))) {
      fence = f[1]
      depth = line.search(/[^ ]/)
      code = true
    }
    const fenced = Boolean(fence) || Boolean(f)
    if (!fenced) {
      // Code spans leave first, because `<!--` in one opens no comment.
      const marks = (comment ? line : line.replace(/`[^`]*`/g, ' ')).match(/<!--(?!-?>)|-->/g) ?? []
      if (marks.length) comment = marks.at(-1) === '<!--'
      if (comment && marks.length && !(marks.length === 1 && !code && line.startsWith('<!--'))) loose = true
    }
    const h = code ? null : HEADING.exec(line)
    out.push({ line, at, end: at + raw.length, code, fenced, level: h ? h[1].length : 0, title: h?.[2] ?? '' })
    at += raw.length
  }
  return { rows: out, open: Boolean(fence) || comment, loose }
}

// True when a heading row stands in the same block of lines as an HTML line above it.
function headingInHtml(rows) {
  return rows.some((r, i) => {
    if (!r.level) return false
    for (let k = i - 1; k >= 0 && rows[k].line.trim() && !rows[k].level; k--) if (!rows[k].code && HTML_LINE.test(rows[k].line)) return true
    return false
  })
}

// The part of `text` from heading `i` to the next heading of the same or a higher level.
function sectionOf(rows, i, size) {
  const next = rows.findIndex((r, k) => k > i && r.level && r.level <= rows[i].level)
  return { from: rows[i].at, body: rows[i].end, to: next < 0 ? size : rows[next].at }
}

function readExact(p) {
  const bytes = fs.readFileSync(p)
  const text = bytes.toString('utf8')
  return Buffer.from(text, 'utf8').equals(bytes) ? { bytes, text } : null
}

/** Plans the move. `state` is 'none' when `.harness.json` does not declare the root CLAUDE.md as the canon,
 * 'refused' with a `reason`, or 'ready' with the three new file contents and `leftOut`, the parts that CLAUDE.md loses.
 * @param {string} root @param {string} templates
 * @returns {{state: 'none'|'refused'|'ready', reason?: string, leftOut?: string[], files?: Array<{name: string, data: Buffer, old: Buffer|null}>}} */
export function planCanonMove(root, templates) {
  const refuse = (reason) => ({ state: 'refused', reason })
  const declPath = path.join(root, '.harness.json')
  let decl, data
  try {
    decl = readExact(declPath)
    data = JSON.parse(decl.text.replace(/^\uFEFF/, ''))
  } catch { return { state: 'none' } }
  const canon = data?.review?.canon
  if (typeof canon !== 'string' || path.relative(root, path.resolve(root, canon)) !== 'CLAUDE.md') return { state: 'none' }

  // lstat, so a folder or a broken link at the path also counts as taken.
  if (fs.lstatSync(path.join(root, 'REVIEW.md'), { throwIfNoEntry: false })) return refuse('a root REVIEW.md exists already')
  let memory
  try { memory = readExact(path.join(root, 'CLAUDE.md')) } catch { return refuse('the root CLAUDE.md cannot be read') }
  if (!memory) return refuse('the root CLAUDE.md is not valid UTF-8')
  const text = memory.text
  const { rows, open, loose } = scan(text)
  if (rows.some((r) => !r.code && (NESTED_FENCE.test(r.line) || DEEP_FENCE.test(r.line)))) {
    return refuse('CLAUDE.md opens a code fence on the line of a list marker or a quote, or four or more columns deep, so the end of the section is not certain')
  }
  if (rows.some((r) => !r.code && RAW_HTML.test(r.line)) || headingInHtml(rows)) {
    return refuse('CLAUDE.md holds an HTML block that can hide a heading, so the end of the section is not certain')
  }
  if (loose) return refuse('an HTML comment or a code fence in CLAUDE.md crosses lines in a form with no certain end')
  if (open) return refuse('a code fence or an HTML comment in CLAUDE.md is not closed')
  const heads = rows.flatMap((r, i) => (r.level && /^review canon$/i.test(r.title) ? [i] : []))
  if (heads.length !== 1) return refuse(`CLAUDE.md has ${heads.length} 'Review canon' headings, and the move needs exactly one`)

  const sec = sectionOf(rows, heads[0], text.length)
  // The closing note of the scaffold belongs to CLAUDE.md, and no heading separates it from the last section.
  const note = SCAFFOLD_NOTE.exec(text.slice(sec.body, sec.to))
  if (note) {
    const rest = text.slice(sec.body + note.index, sec.to)
    if (rest.slice(rest.indexOf('-->') + 3).trim()) return refuse('text stands below the closing note of the scaffold, so the end of the section is not certain')
    sec.to = sec.body + note.index
  }
  const inside = rows.filter((r) => r.at >= sec.body && r.at < sec.to)
  if (rows.some((r) => r.level && /^invariants$/i.test(r.title) && (r.at < sec.from || r.at >= sec.to))) {
    return refuse("CLAUDE.md has an 'Invariants' heading outside the section already")
  }
  const body = text.slice(sec.body, sec.to)
  if (body.split('<!--').length !== body.split('-->').length) return refuse('the section holds an unpaired HTML comment mark')
  if (inside.some((r, i) => !r.code && SETEXT.test(r.line) && i && inside[i - 1].line.trim() && !inside[i - 1].code && !inside[i - 1].level)) {
    return refuse('the section holds an underlined heading or a rule right below text, so its end is not certain')
  }
  // /code-review reads REVIEW.md alone from the commit, so an import there brings in nothing.
  // A sentence can end right after a token, and a token can name a heading with `#`, so the bare path is tried too.
  for (const r of inside.filter((x) => !x.fenced)) {
    for (const t of r.line.replace(/`[^`]*`/g, ' ').matchAll(/(?:^|\s)@((?:\\ |\S)+)/g)) {
      const token = t[1].replaceAll('\\ ', ' ').replace(/^~(?=$|[\\/])/, () => os.homedir())
      const bare = token.replace(/#.*$/, '').replace(/[.,;:!?)\]}*_"'>]+$/, '')
      if ([token, bare].some((x) => x && fs.existsSync(path.resolve(root, x)))) return refuse(`the section imports a file with @${t[1].slice(0, 80)}`)
    }
  }

  const lf = (s) => s.replaceAll('\r\n', '\n')
  let rules = lf(body).replace(/^\n+/, '').trimEnd()
  const first = rules.split('\n\n', 1)[0]
  if (squash(first) === squash(SEEDED_INTRO)) rules = rules.slice(first.length).replace(/^\n+/, '')
  if (!rules) return refuse('the section holds no rules')
  const seed = lf(fs.readFileSync(path.join(templates, 'REVIEW.md'), 'utf8'))
  const intro = seed.slice(0, seed.indexOf('\n## ')).trimEnd()

  // Only the rules stay in CLAUDE.md. A section without its own `Invariants` heading stays whole, because
  // nothing marks which part is a rule.
  const subs = rows.flatMap((r, i) => (r.at >= sec.body && r.at < sec.to && r.level && /^invariants$/i.test(r.title) ? [i] : []))
  if (subs.length > 1) return refuse(`the section has ${subs.length} 'Invariants' headings`)
  let kept = rules
  const leftOut = []
  if (subs.length) {
    const s = sectionOf(rows, subs[0], sec.to)
    for (const r of inside) if (r.level && (r.at < s.from || r.at >= s.to)) leftOut.push(r.title)
    const above = lf(text.slice(sec.body, s.from)).trim()
    if (above && squash(above) !== squash(SEEDED_INTRO)) leftOut.unshift('the text above the Invariants heading')
    kept = lf(text.slice(s.body, Math.min(s.to, sec.to))).trim()
  }
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  const heading = `${'#'.repeat(rows[heads[0]].level)} Invariants`
  const block = [heading, '', ...POINTER, '', kept, ''].join('\n') + (sec.to < text.length ? '\n' : '')
  const memoryNew = text.slice(0, sec.from) + block.replaceAll('\n', eol) + text.slice(sec.to)

  const want = JSON.stringify({ ...data, review: { ...data.review, canon: 'REVIEW.md' } })
  let declNew = null
  for (const x of decl.text.matchAll(/("canon"\s*:\s*)"(?:[^"\\]|\\.)*"/g)) {
    const t = decl.text.slice(0, x.index) + x[1] + '"REVIEW.md"' + decl.text.slice(x.index + x[0].length)
    if (JSON.stringify(JSON.parse(t.replace(/^\uFEFF/, ''))) === want) { declNew = t; break }
  }
  if (declNew === null) return refuse('the review.canon value in .harness.json cannot be replaced with certainty')

  return {
    state: 'ready',
    leftOut,
    files: [
      { name: 'REVIEW.md', data: Buffer.from(`${intro}\n\n${rules}\n`, 'utf8'), old: null },
      { name: 'CLAUDE.md', data: Buffer.from(memoryNew, 'utf8'), old: memory.bytes },
      { name: '.harness.json', data: Buffer.from(declNew, 'utf8'), old: decl.bytes },
    ],
  }
}

/** Writes the plan. A failed write restores the files written before it, so the repo never keeps half a move.
 * @param {string} root @param {{files: Array<{name: string, data: Buffer, old: Buffer|null}>}} plan
 * @returns {{ok: boolean, error: string, unrestored: string[]}} */
export function applyCanonMove(root, plan) {
  const touched = []
  for (const f of plan.files) {
    const p = path.join(root, f.name)
    try {
      // 'wx' refuses a REVIEW.md that appeared after the plan. That file is not this run's, so it stays out of `touched`.
      if (f.old === null) {
        const fd = fs.openSync(p, 'wx')
        touched.push(f)
        try { fs.writeFileSync(fd, f.data) } finally { fs.closeSync(fd) }
      } else {
        touched.push(f)
        fs.writeFileSync(p, f.data)
      }
    } catch (e) {
      const unrestored = []
      for (const t of touched.reverse()) {
        const q = path.join(root, t.name)
        try {
          if (t.old === null) fs.unlinkSync(q)
          else if (!fs.readFileSync(q).equals(t.old)) fs.writeFileSync(q, t.old)
        } catch { unrestored.push(t.name) }
      }
      return { ok: false, error: `${f.name} — ${e.message}`, unrestored }
    }
  }
  return { ok: true, error: '', unrestored: [] }
}
