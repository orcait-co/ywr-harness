// Waits for all GitHub Actions runs of one commit (ywr-harness ADR 0171 decisions 12-19, ywr-harness ADR 0278).
// The plugin ships it and no scaffold copy exists: a session starts it by the plugin path, from its own work tree.
// Node built-ins only. It needs `git` and `gh` on PATH.
//
// It resolves <rev> to its full sha first, because `gh run list --commit` lists [] without an error
// for a short sha. It polls `gh run list` and is done when two polls in a row show the same run ids,
// all `completed`, because a second workflow can attach late. Conclusions success, skipped and
// neutral are green. A gh failure is retried, and the third in a row ends the script with exit 3.
// It prints a line for each change of state, never one for each poll, and ends in one verdict line
// and an exit code that a background task can act on (ywr-harness spec 0019 §3.3, §3.4, §3.6).
// Each child's stdout and stderr are read apart as bytes and decoded once as UTF-8.
//
// Usage: node <plugin root>/scripts/ci-wait.mjs [<rev>] [--repo <owner/name>] [--interval-sec 15] [--appear-sec 180] [--timeout-sec 1800]
//   <rev>          any git revision, default HEAD, resolved in the current directory
//   --repo         passed to gh as -R; without it gh uses the repository of the current directory
//   --interval-sec seconds between polls; --appear-sec seconds to wait for the FIRST run;
//   --timeout-sec  seconds to wait in all. Each must be a finite number above 0 and at most 86400 (one day:
//                  a longer delay overflows the timer, which then fires at once), fractions allowed.
// Exit codes: 0 every run green · 1 at least one run red · 2 timeout, no run appeared, or the 50-run list cap
// hid the verdict · 3 usage or tool error, or an interrupt (SIGINT).
// Limit: a workflow created later than the second settling poll (a `workflow_run` chain, a late-queued
// workflow) is not seen. The script proves "no run was visible on two polls in a row", never "no run will come".
//
// Test seams (ci-wait.selftest.mjs beside this file; not for normal use):
//   CI_WAIT_GH          a JSON array of strings that replaces the argv prefix ["gh"], such as ["node","fake-gh.mjs"].
//   CI_WAIT_GIT         the same for the argv prefix ["git"], used by both git calls.
//   CI_WAIT_STILL_SEC   seconds of silence before the still-waiting line, default 300.
// Spawns use shell:false, so libuv searches PATH. The only process this script kills is its own pending child.
import { spawn } from 'node:child_process'
import { performance } from 'node:perf_hooks'

const TAG = '[ci-wait]'
const FIELDS = 'databaseId,name,workflowName,status,conclusion,event,url'
const LIST_LIMIT = 50
const MAX_FAILS = 3
const CALL_CAP_MS = 60000
const GREEN = new Set(['success', 'skipped', 'neutral'])
const SKIP_MARK = /\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/i

function say(text) { process.stdout.write(`${TAG} ${text}\n`) }
// Control, C1, line and paragraph separators, built from char codes so that no raw separator sits in this file.
const CONTROL = new RegExp('[' + [[0, 31], [127, 159], [8232, 8233]].map(([a, b]) => String.fromCharCode(a) + '-' + String.fromCharCode(b)).join('') + ']+', 'g')
function clean(text, cap = 200) {
  return String(text).replace(CONTROL, ' ').trim().slice(0, cap)
}
function fail(code, text) { say(text); process.exitCode = code }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const now = () => performance.now()

let pending = null // the one child in flight, which is all a signal kills
process.on('SIGINT', () => { if (pending) pending.kill(); say('interrupted'); process.exit(3) })

/** Run argv[0] with the rest as arguments. Resolves { code, out, err, spawnError } and never rejects. */
function run(argv, timeoutMs) {
  return new Promise((resolve) => {
    const out = []
    const err = []
    let settled = false
    let timer = null
    let child
    const done = (extra) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      pending = null
      resolve({ code: null, spawnError: null, ...extra, out: Buffer.concat(out).toString('utf8'), err: Buffer.concat(err).toString('utf8') })
    }
    try {
      child = spawn(argv[0], argv.slice(1), { shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (e) { return done({ spawnError: e.message }) }
    pending = child
    child.stdout.on('data', (b) => out.push(b))
    child.stderr.on('data', (b) => err.push(b))
    child.on('error', (e) => done({ spawnError: e.message }))
    child.on('close', (code, signal) => done({ code: code === null ? -1 : code, spawnError: signal && code === null ? `killed by ${signal}` : null }))
    timer = setTimeout(() => { child.kill(); done({ spawnError: `no answer within ${Math.round(timeoutMs / 1000)} s` }) }, timeoutMs)
  })
}

const MAX_SEC = 86400 // setTimeout above 2^31-1 ms overflows and fires after 1 ms

function positiveNumber(name, text) {
  if (typeof text !== 'string' || !/^(\d+\.?\d*|\.\d+)$/.test(text)) return { error: `${name} needs a number above 0, got '${clean(text ?? '', 40)}'` }
  const n = Number(text)
  if (!Number.isFinite(n) || n <= 0 || n > MAX_SEC) return { error: `${name} needs a finite number above 0 and at most ${MAX_SEC}, got '${clean(text, 40)}'` }
  return { value: n }
}

function parseArgs(argv) {
  const o = { rev: 'HEAD', repo: '', interval: 15, appear: 180, timeout: 1800 }
  const numeric = { '--interval-sec': 'interval', '--appear-sec': 'appear', '--timeout-sec': 'timeout' }
  let revSeen = false
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i]
    let val
    const eq = a.startsWith('--') ? a.indexOf('=') : -1
    if (eq > 0) { val = a.slice(eq + 1); a = a.slice(0, eq) }
    if (a === '--repo' || a in numeric) {
      if (val === undefined) { val = argv[++i] }
      if (val === undefined) return { error: `${a} needs a value` }
      if (a === '--repo') {
        if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(val)) return { error: `--repo needs owner/name, got '${clean(val, 60)}'` }
        o.repo = val
      } else {
        const r = positiveNumber(a, val)
        if (r.error) return r
        o[numeric[a]] = r.value
      }
    } else if (a.startsWith('-')) {
      return { error: `unknown option '${clean(a, 40)}'` }
    } else {
      if (revSeen) return { error: `one revision only, got a second '${clean(a, 40)}'` }
      if (!a) return { error: 'the revision is empty' }
      o.rev = a
      revSeen = true
    }
  }
  return { o }
}

/** The argv prefix of a tool: the name itself, or the test seam's JSON array in env `seam`. */
function toolPrefix(tool, seam) {
  const raw = process.env[seam]
  if (raw === undefined || raw === '') return { argv: [tool] }
  let v
  try { v = JSON.parse(raw) } catch { return { error: `${seam} is not JSON` } }
  if (!Array.isArray(v) || v.length === 0 || v.some((x) => typeof x !== 'string' || x === '')) return { error: `${seam} must be a JSON array of non-empty strings` }
  return { argv: v }
}
// harness:git-boundary the default argv prefix of the CI_WAIT_GIT test seam, which a selftest replaces; run() starts it asynchronously under a timeout, which git_result does not offer
let GIT = ['git']

const label = (r) => `${clean(r.workflowName || r.name || 'run', 60)} [${r.databaseId}]`
const stateOf = (r) => (r.status === 'completed' ? `completed/${r.conclusion ?? 'none'}` : String(r.status))

function parseRuns(text) {
  let v
  try { v = JSON.parse(text) } catch { return { error: `gh output is not JSON: ${clean(text, 80)}` } }
  if (!Array.isArray(v)) return { error: 'gh output is not a JSON array' }
  for (const r of v) {
    if (r === null || typeof r !== 'object' || r.databaseId === undefined || typeof r.status !== 'string') return { error: 'a run in the gh output has no databaseId or status' }
  }
  return { runs: v.slice().sort((a, b) => (String(a.databaseId) < String(b.databaseId) ? -1 : String(a.databaseId) > String(b.databaseId) ? 1 : 0)) }
}

function summarize(runs) {
  if (runs.length === 0) return 'no runs yet'
  const cap = runs.length >= LIST_LIMIT ? ` (the list cap of ${LIST_LIMIT} is reached, more runs may exist)` : ''
  return `${runs.length} run${runs.length === 1 ? '' : 's'}: ${runs.map((r) => `${label(r)} ${stateOf(r)}`).join(' | ')}${cap}`
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2))
  if (parsed.error) return fail(3, `usage error: ${parsed.error}. Usage: node <plugin root>/scripts/ci-wait.mjs [<rev>] [--repo <owner/name>] [--interval-sec N] [--appear-sec N] [--timeout-sec N]`)
  const o = parsed.o
  const gh = toolPrefix('gh', 'CI_WAIT_GH')
  if (gh.error) return fail(3, `usage error: ${gh.error}`)
  // harness:git-boundary names git as a tool for the CI_WAIT_GIT test seam and starts nothing itself; run() starts the prefix asynchronously under a timeout
  const git = toolPrefix('git', 'CI_WAIT_GIT')
  if (git.error) return fail(3, `usage error: ${git.error}`)
  GIT = git.argv

  // No --end-of-options is needed, because parseArgs refuses a revision that starts with '-'.
  const rp = await run([...GIT, 'rev-parse', '--verify', `${o.rev}^{commit}`], 20000)
  const sha = rp.out.trim()
  if (rp.spawnError || rp.code !== 0 || !/^([0-9a-f]{40}|[0-9a-f]{64})$/.test(sha)) {
    return fail(3, `cannot resolve '${clean(o.rev, 60)}' to a commit: ${clean(rp.spawnError || rp.err || rp.out || `git exit ${rp.code}`)}`)
  }

  const t0 = now()
  const appearAt = t0 + o.appear * 1000
  const timeoutAt = t0 + o.timeout * 1000
  const stillMs = (() => { const n = Number(process.env.CI_WAIT_STILL_SEC); return Number.isFinite(n) && n > 0 ? n * 1000 : 300000 })()
  const repoArgs = o.repo ? ['-R', o.repo] : []
  const listArgv = [...gh.argv, 'run', 'list', '--commit', sha, ...repoArgs, '--json', FIELDS, '--limit', String(LIST_LIMIT)]
  say(`waiting for the CI runs of ${sha} · repo ${o.repo || 'gh default'} · interval ${o.interval} s · first run due within ${o.appear} s · timeout ${o.timeout} s`)

  let fails = 0
  let lastErr = ''
  let runs = []
  let settledIds = null // run ids of the previous poll, set only when every run had completed
  let lastSummary = null
  let lastPrint = t0
  for (;;) {
    const left = Math.max(1000, timeoutAt - now() + 1000)
    const r = await run([...listArgv], Math.min(CALL_CAP_MS, left))
    let polled = null
    if (r.spawnError) lastErr = `gh did not run: ${clean(r.spawnError)}`
    else if (r.code !== 0) lastErr = `gh exited ${r.code}: ${clean(r.err || r.out || 'no output')}`
    else {
      const p = parseRuns(r.out)
      if (p.error) lastErr = p.error
      else polled = p.runs
    }
    if (polled === null) {
      fails++
      settledIds = null
      say(`gh poll failed (${fails} of ${MAX_FAILS}): ${lastErr}`)
      lastPrint = now()
      if (fails >= MAX_FAILS) return fail(3, `ERROR: ${MAX_FAILS} gh polls failed in a row, last error: ${lastErr}`)
    } else {
      fails = 0
      runs = polled
      const summary = summarize(runs)
      if (summary !== lastSummary) { say(summary); lastSummary = summary; lastPrint = now() }
      else if (now() - lastPrint >= stillMs) { say(`still waiting, no change for ${Math.round((now() - lastPrint) / 1000)} s: ${summary}`); lastPrint = now() }
      const allDone = runs.length > 0 && runs.every((x) => x.status === 'completed')
      const ids = runs.map((x) => String(x.databaseId)).join(',')
      if (allDone && settledIds === ids) return verdict(runs, o)
      settledIds = allDone ? ids : null
    }
    const t = now()
    if (runs.length === 0 && polled !== null && t >= appearAt) return noRun(sha, o, 'appear')
    if (t >= timeoutAt) return runs.length === 0 ? noRun(sha, o, 'timeout') : timedOut(runs, o)
    const next = Math.min(t + o.interval * 1000, runs.length === 0 && polled !== null ? Math.min(appearAt, timeoutAt) : timeoutAt)
    await sleep(Math.max(0, next - t))
  }
}

function verdict(runs, o) {
  const red = runs.filter((r) => !GREEN.has(r.conclusion))
  const capped = runs.length >= LIST_LIMIT
  // At the list cap the commit may have more runs than gh listed, so a green verdict is never safe.
  // A listed red run is real and still ends in RED.
  if (capped && red.length === 0) {
    return fail(2, `LIST CAP: gh listed ${runs.length} runs, the list cap of ${LIST_LIMIT} is reached, so some runs may be unseen. The ${runs.length} listed runs are all green, and no green verdict is given`)
  }
  if (capped) say(`list cap of ${LIST_LIMIT} reached, so more red runs may be unseen`)
  if (red.length === 0) return fail(0, `GREEN: ${runs.length} run${runs.length === 1 ? '' : 's'} completed, all green: ${runs.map((r) => `${label(r)} ${r.conclusion}`).join(' | ')}`)
  const repo = o.repo ? ` -R ${o.repo}` : ''
  for (const r of red) say(`RED run: ${label(r)} concluded ${clean(r.conclusion ?? 'none', 40)}${r.url ? ` · ${clean(r.url, 200)}` : ''} · details: gh run view ${r.databaseId} --log-failed${repo}`)
  return fail(1, `RED: ${red.length} of ${runs.length} run${runs.length === 1 ? '' : 's'} not green`)
}

function timedOut(runs, o) {
  const open = runs.filter((r) => r.status !== 'completed')
  const why = open.length ? `still open: ${open.map((r) => `${label(r)} ${stateOf(r)}`).join(' | ')}` : 'every run completed, but the set had not settled over two polls'
  return fail(2, `TIMEOUT: ${o.timeout} s passed, ${why}`)
}

async function noRun(sha, o, kind) {
  const m = await run([...GIT, 'log', '-1', '--format=%B', sha], 20000)
  const msg = m.spawnError || m.code !== 0 ? null : m.out
  const hit = msg === null ? null : SKIP_MARK.exec(msg)
  const due = kind === 'appear' ? `${o.appear} s` : `${o.timeout} s`
  say(`NO RUNS: no workflow run appeared for ${sha} within ${due}`)
  if (hit) say(`likely reason: the commit message carries the skip marker ${hit[0]}, so GitHub starts no run`)
  else if (msg === null) say('the commit message could not be read, so a skip marker is not ruled out')
  else say('the commit message carries no skip marker')
  say('likely reason: runs attach only to the pushed tip commit of a push. Check that this commit was pushed and was the tip of that push')
  process.exitCode = 2
}

main().catch((e) => fail(3, `ERROR: ${clean(e && e.stack ? e.stack : e, 400)}`))
