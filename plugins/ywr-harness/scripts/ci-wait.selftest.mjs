// Self-test for ci-wait.mjs, the wait for the CI runs of one commit (ywr-harness ADR 0171
// decisions 12-19, ywr-harness spec 0019). Offline.
// Usage: node --test-reporter=<file URL of plugins/ywr-harness/lib/selftest-reporter.mjs> --test-reporter-destination=stdout plugins/ywr-harness/scripts/ci-wait.selftest.mjs
//
// The script runs as a real child inside a real temp git repo, so rev resolution and commit-message
// reads are real. Only `gh` is faked: CI_WAIT_GH replaces its argv prefix with `node fake-gh.mjs`.
// The fake answers poll N with response N of the case's responses.json, and the last response
// repeats. It logs every argv as one JSON line, so the argv assertions read what the script asked.
// The intervals are tiny so the suite stays fast. Every case starts its child at load and a test
// reads it later, because process starts dominate a serial run. No assertion reads a wall-clock
// threshold below the script's own deadlines, so machine load cannot flip a verdict.
// `node --test-name-pattern` selects cases, and the children of the other cases still start.
// A pattern follows toRx in lib/selftest-lib.mjs. Every pattern here matches case-sensitively,
// because the verdict words (GREEN, TIMEOUT, RED) also appear in lower case in other lines. cs() adds that flag.
// The fake git of CW14 runs real git through harness_git.mjs beside this file.

import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { fixtureRoot, removeFixtureRoot, assertMatch } from '../lib/selftest-lib.mjs'
import { git_run, which_on_path, _real_git } from './harness_git.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const script = path.join(here, 'ci-wait.mjs')
const nodeExe = process.execPath
const fx = fixtureRoot('ci-wait-selftest')
after(() => removeFixtureRoot(fx))

// On Windows the PATH git is a launcher that costs a second process per git call, so the children get
// the real git's directory first on PATH (ADR 0111). The key keeps the environment's spelling ('Path' on Windows).
function childEnv(extra) {
  const env = { ...process.env }
  delete env.NODE_TEST_CONTEXT
  const key = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'PATH'
  const onPath = which_on_path('git')
  const real = _real_git(onPath)
  if (real && real !== onPath) env[key] = path.dirname(real) + path.delimiter + (env[key] ?? '')
  return { ...env, ...extra }
}

// --- the fake gh ------------------------------------------------------------------------------------
const fake = path.join(fx, 'fake-gh.mjs')
fs.writeFileSync(fake, `import fs from 'node:fs'
import path from 'node:path'
const d = process.env.FAKE_DIR
fs.appendFileSync(path.join(d, 'calls.log'), JSON.stringify(process.argv.slice(2)) + '\\n')
const resp = JSON.parse(fs.readFileSync(path.join(d, 'responses.json'), 'utf8'))
let n = 0
try { n = Number(fs.readFileSync(path.join(d, 'n.txt'), 'utf8')) } catch {}
fs.writeFileSync(path.join(d, 'n.txt'), String(n + 1))
const r = resp[Math.min(n, resp.length - 1)]
if (r.err) process.stderr.write(r.err)
if (r.out !== undefined) process.stdout.write(typeof r.out === 'string' ? r.out : JSON.stringify(r.out))
process.exit(r.exit ?? 0)
`)
const ghSeam = JSON.stringify([nodeExe, fake])
// A git that answers like the real one, except that `log` fails, so the commit message cannot be read.
const fakeGit = path.join(fx, 'fake-git.mjs')
fs.writeFileSync(fakeGit, `import { git_result } from ${JSON.stringify(pathToFileURL(path.join(here, 'harness_git.mjs')).href)}
const a = process.argv.slice(2)
if (a[0] === 'log') { process.stderr.write('fatal: simulated unreadable commit message'); process.exit(128) }
const r = git_result(process.cwd(), a)
process.stdout.write(r.stdout)
process.stderr.write(r.stderr)
process.exit(r.status)
`)
const gitSeam = JSON.stringify([nodeExe, fakeGit])

// --- the git fixture: three commits, one plain, one with a skip marker in a different case -----------
const repo = path.join(fx, 'repo')
fs.mkdirSync(repo, { recursive: true })
const fxGit = (...args) => git_run(repo, ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...args])
const rev = (...args) => git_run(repo, ['rev-parse', ...args]).trim()
fxGit('init', '-q')
fxGit('commit', '-q', '--allow-empty', '-m', 'feat: plain commit')
const plainSha = rev('HEAD')
fxGit('commit', '-q', '--allow-empty', '-m', 'docs: handoff [CI Skip]')
const skipSha = rev('HEAD')
fxGit('commit', '-q', '--allow-empty', '-m', 'feat: tip commit')
const headSha = rev('HEAD')
const shortSha = rev('--short=7', 'HEAD')
if (![plainSha, headSha, skipSha].every((s) => /^[0-9a-f]{40}$/u.test(s))) throw new Error('fixture shas are not 40 hex')

// --- helpers -------------------------------------------------------------------------------------------
let caseNo = 0
const Mk = (id, name, status, conclusion = '') => ({ databaseId: id, name, workflowName: name, status, conclusion, event: 'push', url: `https://example.invalid/runs/${id}` })
const Ok = (runs) => ({ out: runs })
const Err = (text = 'boom') => ({ exit: 1, err: text })
// Starts ci-wait once. `responses` is the fake's script and `ciArgs` the argv after the script path.
// The promise settles when the child closes, with the time of the exit, not of the read.
function startCiWait(responses, ciArgs, extraEnv = {}, seam = ghSeam) {
  caseNo += 1
  const dir = path.join(fx, `case${caseNo}`)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'responses.json'), JSON.stringify(responses))
  const t0 = performance.now()
  const child = spawn(nodeExe, [script, ...ciArgs], {
    cwd: repo, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: childEnv({ FAKE_DIR: dir, CI_WAIT_GH: seam, ...extraEnv }),
  })
  const bufs = []
  child.stdout.on('data', (b) => bufs.push(b))
  const errs = []
  child.stderr.on('data', (b) => errs.push(b))
  const done = new Promise((resolve) => {
    child.on('error', (e) => resolve({ code: -1, out: `spawn failed: ${e.message}`, sec: 0 }))
    child.on('close', (code) => resolve({
      code: code ?? -1, sec: (performance.now() - t0) / 1000,
      out: Buffer.concat(bufs).toString('utf8') + Buffer.concat(errs).toString('utf8'),
    }))
  })
  return { child, dir, done, read: null }
}
// The wait for a child starts at the read, so a late read never shortens it. A child that passes it
// is killed and reads as exit -1.
function readCiWait(h) {
  h.read ??= (async () => {
    let timer
    const r = await Promise.race([
      h.done,
      new Promise((resolve) => { timer = setTimeout(() => { h.child.kill(); resolve(h.done.then((x) => ({ ...x, code: -1 }))) }, 120000) }),
    ])
    clearTimeout(timer)
    const log = path.join(h.dir, 'calls.log')
    const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split(/\r?\n/u).filter(Boolean).map((l) => JSON.parse(l)) : []
    return { code: r.code, out: r.out, calls, sec: r.sec }
  })()
  return h.read
}
// Case-sensitive patterns. A leading `(?m)` joins the flag group, because toRx reads one leading group only.
const cs = (p) => (p.startsWith('(?m)') ? `(?m-i)${p.slice(4)}` : `(?-i)${p}`)
function caseCheck(res, code, must, mustNot, extra = []) {
  const preFail = []
  if (res.code !== code) preFail.push(`exit ${res.code}, want ${code}`)
  preFail.push(...extra)
  assertMatch(res.out, { mustMatch: must.map(cs), mustNotMatch: mustNot.map(cs), preFail })
}
const countMatches = (text, rx) => (text.match(rx) ?? []).length
const raw = String.raw

const fast = ['--interval-sec', '0.05', '--appear-sec', '30', '--timeout-sec', '60']
const green = Ok([Mk(101, 'CI', 'completed', 'success')])
const noneYet = Ok([])
const quick = ['--interval-sec', '0.05', '--appear-sec', '0.3', '--timeout-sec', '60']
const bad = [['--interval-sec', '0'], ['--interval-sec', 'abc'], ['--appear-sec', '-1'], ['--timeout-sec', 'Infinity'],
  ['--interval-sec'], ['--bogus'], ['--repo', 'nope'], ['HEAD', 'HEAD~1'], ['--timeout-sec', '1e3'],
  ['--interval-sec', '86401'], ['--appear-sec', '99999999999'], ['--timeout-sec', '86400.5'], ['-HEAD'], ['--upload-pack=x']]
const a = Mk(101, 'CI', 'completed', 'success')
const cap = 50   // the list cap of ci-wait.mjs
const capGreen = Ok(Array.from({ length: cap }, (_, i) => Mk(101 + i, 'Wf', 'completed', 'success')))
const capRed = Ok([...Array.from({ length: cap - 1 }, (_, i) => Mk(101 + i, 'Wf', 'completed', 'success')), Mk(999, 'Broken', 'completed', 'failure')])
// 120 polls, each with one more completed run id: the set never settles.
const drift = Array.from({ length: 120 }, (_, i) => Ok([Mk(1, 'CI', 'completed', 'success'), Mk(1001 + i, 'Late', 'completed', 'success')]))
const badSeams = ['"gh"', '[]', '[""]', '[1]']

// --- start every case's child ------------------------------------------------------------------------------
const H = {}
H.CW1 = startCiWait([green], [shortSha, ...fast])
H.CW2 = startCiWait([Ok([Mk(101, 'CI', 'queued')]), Ok([Mk(101, 'CI', 'in_progress')]), green], fast)
H.CW3 = startCiWait([Ok([Mk(101, 'CI', 'completed', 'success'), Mk(202, 'Docs', 'completed', 'failure'), Mk(303, 'Deploy', 'completed', 'cancelled'), Mk(404, 'Lint', 'completed', 'skipped'), Mk(505, 'Misc', 'completed', 'neutral')])], ['--repo', 'o/r', ...fast])
H.CW4 = startCiWait([Ok([Mk(1, 'A', 'completed', 'skipped'), Mk(2, 'B', 'completed', 'neutral'), Mk(3, 'C', 'completed', 'success')])], fast)
H.CW5a = startCiWait([noneYet], [skipSha, ...quick])
H.CW5b = startCiWait([noneYet], [plainSha, ...quick])
H.CW6 = startCiWait([Ok([Mk(7, 'CI', 'in_progress'), Mk(8, 'Docs', 'completed', 'success')])], ['--interval-sec', '0.1', '--appear-sec', '30', '--timeout-sec', '3'])
H.CW7a = startCiWait([Err('boom'), green], fast)
H.CW7b = startCiWait([Err('boom'), Err('boom'), Ok([Mk(101, 'CI', 'in_progress')]), Err('boom'), Err('boom'), green], fast)
H.CW7c = startCiWait([Err('first'), Err('second'), Err('third'), green], fast)
H.CW7d = startCiWait([{ out: 'garbage, not json' }], fast)
H.CW7e = startCiWait([{ out: '{"a":1}' }], fast)
H.CW7f = startCiWait([green], fast, {}, JSON.stringify([path.join(fx, 'no-such-program-xyz')]))
H.CW8 = startCiWait([Ok([Mk(101, 'CI', 'in_progress')]), Ok([a]), Ok([a, Mk(202, 'Docs', 'queued')]), Ok([a, Mk(202, 'Docs', 'completed', 'failure')])], fast)
H.CW9 = startCiWait([Ok([Mk(7, 'CI', 'in_progress')])], ['--interval-sec', '0.1', '--appear-sec', '30', '--timeout-sec', '3'], { CI_WAIT_STILL_SEC: '0.3' })
H.CW10 = bad.map((b) => [b, startCiWait([green], b)])
H.CW10b = startCiWait([green], fast, {}, 'not json')
H.CW10c = badSeams.map((sm) => [sm, startCiWait([green], fast, {}, sm)])
H.CW10d = startCiWait([green], fast, { CI_WAIT_GIT: 'not json' })
H.CW10e = badSeams.map((sm) => [sm, startCiWait([green], fast, { CI_WAIT_GIT: sm })])
// The documented maximum itself is accepted: 86400 on the two deadlines, green at once.
H.CW10f = startCiWait([green], ['--interval-sec', '0.05', '--appear-sec', '86400', '--timeout-sec', '86400'])
H.CW11 = startCiWait([green], ['no-such-rev-xyz', ...fast])
H.CW12a = startCiWait([capGreen], fast)
H.CW12b = startCiWait([capRed], fast)
H.CW13 = startCiWait([noneYet], ['--interval-sec', '0.05', '--appear-sec', '30', '--timeout-sec', '3'])
H.CW14 = startCiWait([noneYet], [plainSha, ...quick], { CI_WAIT_GIT: gitSeam })
H.CW15 = startCiWait(drift, ['--interval-sec', '0.1', '--appear-sec', '30', '--timeout-sec', '3'])

// --- CW1 a short sha reaches gh as the full 40-hex sha ---------------------------------------------------
test('CW1 short sha resolves to the full sha before gh runs', async () => {
  const r = await readCiWait(H.CW1)
  const argv = r.calls.length ? r.calls[0] : []
  const i = argv.indexOf('--commit')
  const pre = []
  if (argv.length < 2) pre.push('gh was never called')
  else {
    if (i < 0 || argv[i + 1] !== headSha) pre.push(`gh got '${i >= 0 ? argv[i + 1] : ''}', want ${headSha}`)
    if (argv.includes('-R')) pre.push('no --repo given, yet gh got -R')
    if (argv[0] !== 'run' || argv[1] !== 'list') pre.push(`argv does not start with run list: ${argv.join(' ')}`)
  }
  caseCheck(r, 0, [`(?m)^\\[ci-wait\\] waiting for the CI runs of ${headSha} `, 'GREEN'], ['ERROR'], pre)
})

// --- CW2 queued, in_progress, completed: one line for each change, two settled polls --------------------
test('CW2 HEAD default, change lines only, green after two settled polls', async () => {
  const r = await readCiWait(H.CW2)
  const lines = countMatches(r.out, /^\[ci-wait\] 1 run: /gmu)
  const pre = []
  if (r.calls.length !== 4) pre.push(`polls: ${r.calls.length}, want 4 (queued, in_progress, completed, completed again)`)
  if (lines !== 3) pre.push(`state lines: ${lines}, want 3 (one for each change, none for the repeated poll)`)
  caseCheck(r, 0, [`waiting for the CI runs of ${headSha}`, raw`CI \[101\] queued`, raw`CI \[101\] in_progress`, raw`CI \[101\] completed/success`, 'GREEN: 1 run completed'], ['RED', 'TIMEOUT'], pre)
})

// --- CW3 red runs: each red run named with its --log-failed hint, green ones not ---------------------------
test('CW3 failure and cancelled are red, success skipped neutral are green', async () => {
  const r = await readCiWait(H.CW3)
  const argv = r.calls[0] ?? []
  const pre = []
  const i = argv.indexOf('-R')
  if (i < 0 || argv[i + 1] !== 'o/r') pre.push('gh did not get -R o/r')
  caseCheck(r, 1, [raw`(?m)^\[ci-wait\] RED run: Docs \[202\] concluded failure .*gh run view 202 --log-failed -R o/r`, raw`RED run: Deploy \[303\] concluded cancelled .*gh run view 303 --log-failed`, 'RED: 2 of 5 runs not green'],
    ['gh run view 101', 'gh run view 404', 'gh run view 505', 'GREEN'], pre)
})

// --- CW4 neutral and skipped only: green ------------------------------------------------------------------
test('CW4 skipped, neutral and success together are green', async () => {
  caseCheck(await readCiWait(H.CW4), 0, ['GREEN: 3 runs'], ['RED'])
})

// --- CW5 never appears: exit 2 with the skip-marker reason (any case) and the pushed-tip reason -------------
test('CW5a no run, skip marker in the message: reason named, exit 2', async () => {
  caseCheck(await readCiWait(H.CW5a), 2, [`NO RUNS: no workflow run appeared for ${skipSha} within 0.3 s`, raw`carries the skip marker \[CI Skip\]`, 'pushed tip commit', 'was pushed'], ['GREEN', 'ERROR', 'no skip marker'])
})
test('CW5b no run, no marker: the pushed-tip reason alone', async () => {
  caseCheck(await readCiWait(H.CW5b), 2, ['NO RUNS', 'carries no skip marker', 'pushed tip commit', 'was pushed'], ['carries the skip marker', 'GREEN'])
})
test('CW5c the appear deadline ended the wait, not the 60 s timeout', async () => {
  const r = await readCiWait(H.CW5b)
  assert.ok(r.sec < 50, `took ${r.sec} s`)
})

// --- CW6 timeout with an open run ----------------------------------------------------------------------------
test('CW6 timeout lists the open run and not the finished one', async () => {
  caseCheck(await readCiWait(H.CW6), 2, [raw`(?m)^\[ci-wait\] TIMEOUT: 3 s passed, still open: CI \[7\] in_progress`], ['(?m)still open:.*Docs', 'GREEN', 'NO RUNS'])
})

// --- CW7 transient gh errors ---------------------------------------------------------------------------------
test('CW7a one gh error is retried, then green', async () => {
  caseCheck(await readCiWait(H.CW7a), 0, [raw`gh poll failed \(1 of 3\): gh exited 1: boom`, 'GREEN'], ['ERROR'])
})
test('CW7b the error count resets on a good poll', async () => {
  caseCheck(await readCiWait(H.CW7b), 0, [raw`\(2 of 3\)`, 'GREEN'], ['ERROR'])
})
test('CW7c three errors in a row end with exit 3 naming the last error', async () => {
  const r = await readCiWait(H.CW7c)
  const pre = []
  if (r.calls.length !== 3) pre.push(`polls: ${r.calls.length}, want 3`)
  caseCheck(r, 3, ['ERROR: 3 gh polls failed in a row, last error: gh exited 1: third'], ['GREEN'], pre)
})
test('CW7d output that is not JSON counts as a gh failure', async () => {
  caseCheck(await readCiWait(H.CW7d), 3, ['gh output is not JSON: garbage', 'ERROR: 3 gh polls failed'], ['GREEN'])
})
test('CW7e JSON that is not an array counts as a gh failure', async () => {
  caseCheck(await readCiWait(H.CW7e), 3, ['gh output is not a JSON array', 'ERROR: 3 gh polls failed'], ['GREEN'])
})
test('CW7f a gh that cannot start counts as a gh failure', async () => {
  caseCheck(await readCiWait(H.CW7f), 3, ['gh did not run: ', 'ERROR: 3 gh polls failed'], ['GREEN'])
})

// --- CW8 the settle rule: a second run that appears after the first completed is waited for ---------------------
test('CW8 one complete poll is not enough, the late second run decides the verdict', async () => {
  const r = await readCiWait(H.CW8)
  const pre = []
  if (r.calls.length !== 5) pre.push(`polls: ${r.calls.length}, want 5 (a verdict on poll 2 would be the settle defect)`)
  caseCheck(r, 1, [raw`Docs \[202\] queued`, raw`RED run: Docs \[202\] concluded failure`, 'RED: 1 of 2 runs not green'], ['GREEN'], pre)
})

// --- CW9 the still-waiting line -----------------------------------------------------------------------------------
test('CW9 silence for the still-waiting interval prints a still-waiting line', async () => {
  const r = await readCiWait(H.CW9)
  const changes = countMatches(r.out, /^\[ci-wait\] 1 run: /gmu)
  const pre = []
  if (changes !== 1) pre.push(`state change lines: ${changes}, want 1 (the repeated poll prints none)`)
  caseCheck(r, 2, [raw`(?m)^\[ci-wait\] still waiting, no change for \d+ s: 1 run: CI \[7\] in_progress`, 'TIMEOUT'], ['GREEN'], pre)
})

// --- CW10 usage errors: exit 3, one line, gh never called ------------------------------------------------------------
for (const [b, h] of H.CW10) {
  test(`CW10 usage error for: ${b.join(' ')}`, async () => {
    const r = await readCiWait(h)
    const lines = r.out.split(/\r?\n/u).filter(Boolean).length
    const pre = []
    if (r.calls.length) pre.push('gh was called')
    if (lines !== 1) pre.push(`output lines: ${lines}, want 1`)
    caseCheck(r, 3, [raw`(?m)^\[ci-wait\] usage error: `], ['GREEN', 'waiting for'], pre)
  })
}
test('CW10b a bad CI_WAIT_GH is a usage error', async () => {
  caseCheck(await readCiWait(H.CW10b), 3, ['usage error: CI_WAIT_GH is not JSON'], ['GREEN'])
})
for (const [sm, h] of H.CW10c) {
  test(`CW10c CI_WAIT_GH ${sm} is valid JSON but no usable argv prefix`, async () => {
    const r = await readCiWait(h)
    caseCheck(r, 3, [raw`(?m)^\[ci-wait\] usage error: CI_WAIT_GH must be a JSON array of non-empty strings`], ['GREEN', 'waiting for'], r.calls.length ? ['gh was called'] : [])
  })
}
test('CW10d a bad CI_WAIT_GIT is a usage error', async () => {
  const r = await readCiWait(H.CW10d)
  caseCheck(r, 3, ['usage error: CI_WAIT_GIT is not JSON'], ['GREEN', 'waiting for'], r.calls.length ? ['gh was called'] : [])
})
for (const [sm, h] of H.CW10e) {
  test(`CW10e CI_WAIT_GIT ${sm} is valid JSON but no usable argv prefix`, async () => {
    const r = await readCiWait(h)
    caseCheck(r, 3, [raw`(?m)^\[ci-wait\] usage error: CI_WAIT_GIT must be a JSON array of non-empty strings`], ['GREEN', 'waiting for'], r.calls.length ? ['gh was called'] : [])
  })
}
test('CW10f the documented maximum 86400 is accepted', async () => {
  caseCheck(await readCiWait(H.CW10f), 0, ['GREEN'], ['usage error'])
})

// --- CW11 an unknown rev --------------------------------------------------------------------------------------------------
test('CW11 unknown rev is a tool error, gh never called', async () => {
  const r = await readCiWait(H.CW11)
  caseCheck(r, 3, ["cannot resolve 'no-such-rev-xyz' to a commit"], ['GREEN', 'waiting for'], r.calls.length ? ['gh was called'] : [])
})

// --- CW12 the list cap: 50 listed runs never end green --------------------------------------------------------------------
test('CW12a at the list cap an all-green list ends with code 2 and no green verdict', async () => {
  caseCheck(await readCiWait(H.CW12a), 2, [raw`(?m)^\[ci-wait\] LIST CAP: gh listed 50 runs, the list cap of 50 is reached, so some runs may be unseen`], ['GREEN:', 'RED'])
})
test('CW12b at the list cap a listed red run still ends RED, with the cap named', async () => {
  caseCheck(await readCiWait(H.CW12b), 1, ['list cap of 50 reached, so more red runs may be unseen', raw`RED run: Broken \[999\]`, 'RED: 1 of 50 runs not green'], ['GREEN:', 'LIST CAP:'])
})

// --- CW13 the timeout comes before the appear deadline, and no run exists ----------------------------------------------------
test('CW13 a timeout with no run at all is the NO RUNS verdict, worded with the timeout', async () => {
  caseCheck(await readCiWait(H.CW13), 2, [`NO RUNS: no workflow run appeared for ${headSha} within 3 s`, 'carries no skip marker', 'pushed tip commit'], ['TIMEOUT:', 'GREEN'])
})

// --- CW14 NO RUNS when the commit message cannot be read -----------------------------------------------------------------------
test('CW14 an unreadable message does not rule out a skip marker, the pushed-tip reason stays', async () => {
  caseCheck(await readCiWait(H.CW14), 2, ['NO RUNS: no workflow run appeared', 'the commit message could not be read, so a skip marker is not ruled out', 'pushed tip commit'],
    ['carries the skip marker', 'carries no skip marker', 'ERROR'])
})

// --- CW15 every run completed, but the set never settled before the timeout ---------------------------------------------------
test('CW15 a set that keeps changing ends in TIMEOUT with the settle wording', async () => {
  caseCheck(await readCiWait(H.CW15), 2, [raw`(?m)^\[ci-wait\] TIMEOUT: 3 s passed, every run completed, but the set had not settled over two polls`], ['GREEN:', 'RED', 'NO RUNS'])
})
