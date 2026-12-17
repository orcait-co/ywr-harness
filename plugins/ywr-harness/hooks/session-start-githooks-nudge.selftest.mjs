// Self-test for session-start-githooks-nudge.mjs (ADR 0029; Node since ADR 0116).
// Usage: node --test-reporter=<file URL of ../lib/selftest-reporter.mjs> --test-reporter-destination=stdout hooks/session-start-githooks-nudge.selftest.mjs
//
// The payload shape is the SessionStart contract of the official hooks reference: cwd and source.
// The event supports a `source` matcher, which this hook registers without on purpose. The hook
// consumes additionalContext and systemMessage. An invented shape once kept a sibling hook green
// while it was inert. Every match-based case carries mustNotMatch as well as mustMatch, which
// matchFailures of lib/selftest-lib.mjs enforces.
//
// The git-dependent cases build real repos with `git init`, because the hook reads its verdict from
// `git rev-parse` and `git config --local`, and a faked .git directory would test the fake. Without
// git (the Linux container) those cases are a reported SKIP, never a silent pass. The no-git branch
// runs anyway, by clearing PATH for the child.
//
// Each test is `GN<n> <name>`, and the parity check of ADR 0227 decision 8 matches the names.
// Patterns follow toRx in lib/selftest-lib.mjs and match case-insensitively. Git runs through
// scripts/harness_git.mjs for the fixtures too.
//
// Every special character is built from a code point. The class under test is C0, DEL, NEL, LS and
// PS, and escape text for those can materialize as the literal character through an editor, so no
// such character, and no escape for one, appears in this source.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { fixtureRoot, removeFixtureRoot, matchFailures } from '../lib/selftest-lib.mjs'
import { git_absent, git_result, git_run } from '../scripts/harness_git.mjs'
import { RELAY_SESSION_START, RELAY_RECORD_ONLY } from './hook-lib.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const hook = path.join(here, 'session-start-githooks-nudge.mjs')
const ch = (...c) => String.fromCharCode(...c)
// The child keeps its own slashes, so a fixture path has the mixed shape that a Windows hook sees.
const J = (a, b) => a.replace(/[\\/]+$/u, '') + path.sep + b
const win = process.platform === 'win32'
const gitOk = !git_absent()

// The stdin is the text plus one newline. The result joins stdout and stderr.
// A host cloud session must not change any expected output, so CLAUDE_CODE_REMOTE reaches the child only through `remote` (ywr-harness ADR 0248).
// A cloud run reads no global or system config of the host, so a value there cannot change an expectation.
function hookEnv(env, remote) {
  const childEnv = {}
  if (remote === 'true' && env === process.env) env = { ...env, GIT_CONFIG_GLOBAL: emptyGlobal, GIT_CONFIG_NOSYSTEM: '1' }
  for (const [k, v] of Object.entries(env)) if (k.toUpperCase() !== 'CLAUDE_CODE_REMOTE') childEnv[k] = v
  if (remote !== undefined) childEnv.CLAUDE_CODE_REMOTE = remote
  return childEnv
}
function invokeHook(stdin, { nodeArgs = [], env = process.env, remote } = {}) {
  const r = spawnSync(process.execPath, [...nodeArgs, hook], { input: Buffer.from(stdin + '\n', 'utf8'), env: hookEnv(env, remote), windowsHide: true })
  return { out: (r.stdout?.toString('utf8') ?? '') + (r.stderr?.toString('utf8') ?? ''), exit: r.status }
}
// The child environment with PATH emptied. The node that runs the hook starts by its absolute path,
// so only the hook's own git lookup sees the empty PATH.
function envWithoutPath() {
  const e = {}
  for (const [k, v] of Object.entries(process.env)) if (k.toUpperCase() !== 'PATH') e[k] = v
  e.PATH = ''
  return e
}

// The nudge speaks through two fields, so the matched text joins systemMessage and additionalContext.
// A pattern that lives only in the context half, such as 'Do not run it unasked', still gets asserted.
// A present additionalContext needs hookEventName SessionStart, or the runtime drops it.
function nudgeFailures({ out, exit }, mustMatch, mustNotMatch, noNegative = '') {
  const pre = []
  if (exit !== 0) pre.push(`exit ${exit} (want 0 — fail-open contract; SessionStart blocks nothing)`)
  let sys = ''; let ctx = ''; let evName = ''
  try {
    const j = JSON.parse(out.trim())
    sys = String(j.systemMessage ?? '')
    ctx = String(j.hookSpecificOutput?.additionalContext ?? '')
    evName = String(j.hookSpecificOutput?.hookEventName ?? '')
  } catch { pre.push('stdout is not valid JSON') }
  if (!sys) pre.push('no systemMessage')
  if (ctx && evName !== 'SessionStart') pre.push(`hookSpecificOutput.hookEventName is '${evName}' (want SessionStart — the runtime drops the context otherwise)`)
  return matchFailures(`${sys}\n${ctx}`, { mustMatch, mustNotMatch, noNegative, preFail: pre, label: 'output' })
}
function assertNudge(r, mustMatch, mustNotMatch) {
  const f = nudgeFailures(r, mustMatch, mustNotMatch)
  assert.deepEqual(f, [], `${f.join(' · ')}\n--- output ---\n${r.out}`)
}
function assertEmptyStdout({ out, exit }) {
  const f = []
  if (exit !== 0) f.push(`exit ${exit} (want 0 — fail-open contract)`)
  // Plain stdout on exit 0 becomes session context for this event, so silent means byte-silent.
  // A stray warning line would enter every session's context.
  if (out.trim()) f.push(`expected empty stdout, got: ${out.trim()}`)
  assert.deepEqual(f, [], f.join(' · '))
}
// The characters that inline() flattens, built from code points: C0 except the tab, DEL, NEL, LS and PS.
const separatorClass = '[' + ch(0) + '-' + ch(9) + ch(0x0b) + '-' + ch(0x1f) + ch(0x7f, 0x85, 0x2028, 0x2029) + ']'
const payload = (fields) => JSON.stringify({ hook_event_name: 'SessionStart', session_id: 'selftest', source: 'startup', ...fields })

const fx = fixtureRoot('ssghn-selftest')
process.on('exit', () => removeFixtureRoot(fx))
const mk = (p) => { fs.mkdirSync(p, { recursive: true }); return p }
const emptyGlobal = path.join(fx, 'empty-global-gitconfig')
fs.writeFileSync(emptyGlobal, '')
const gitInit = (p) => git_result(fx, ['-c', 'init.defaultBranch=main', 'init', '-q', p])
// The git-dependent cases are a reported SKIP without git, never a silent pass.
const gtest = gitOk ? test : (name, fn) => test(name, { skip: 'git not on PATH — git-dependent case not run (reported, not silent)' }, fn)

// --- fixtures --------------------------------------------------------------------------------
const plain = mk(path.join(fx, 'plain-dir'))                  // no repo, no .githooks
const unknownDir = path.join(fx, 'unknown-dir')               // no repo, WITH .githooks (no-git branch)
mk(path.join(unknownDir, '.githooks'))

// A `node -r` preload wraps spawnSync and spawn and logs each git start, so a case observes that no git ran.
const spyLog = path.join(fx, 'git-spy.log')
const spyPre = path.join(fx, 'git-spy.cjs')
fs.writeFileSync(spyPre, `const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path')
const isGit = (cmd) => ['git', 'git.exe'].includes(path.basename(String(cmd)).toLowerCase())
for (const name of ['spawnSync', 'spawn']) {
  const real = cp[name]
  cp[name] = function (cmd) {
    if (isGit(cmd)) fs.appendFileSync(process.env.YWR_SPY_LOG, 'git\\n')
    return real.apply(this, arguments)
  }
}
`)
function invokeSpied(cwd) {
  fs.rmSync(spyLog, { force: true })
  const r = invokeHook(payload({ cwd }), { nodeArgs: ['-r', spyPre], env: { ...process.env, YWR_SPY_LOG: spyLog } })
  const gitCalls = fs.existsSync(spyLog) ? fs.readFileSync(spyLog, 'utf8').split('\n').filter(Boolean).length : 0
  return { ...r, gitCalls }
}
const lazy = (fn) => { let v; return () => (v ??= fn()) }

// One repo per shape is built once and each clone is a copy of it. A copy costs far less than a `git init`.
const HOOKS = ['pre-commit', 'pre-push', 'post-commit']
const emptyTpl = mk(path.join(fx, 'empty-git-template'))
// One `git init` builds the bare shape. The other two shapes are copies of it plus files.
const templates = {}
const template = (kind) => {
  if (templates[kind]) return templates[kind]
  const r = path.join(fx, `template-${kind}`)
  if (kind === 'bare') {
    git_result(fx, ['-c', 'init.defaultBranch=main', 'init', '-q', `--template=${emptyTpl}`, r])
  } else {
    fs.cpSync(template('bare'), r, { recursive: true })
    mk(path.join(r, '.githooks'))
    if (kind === 'hooks') for (const h of HOOKS) fs.writeFileSync(path.join(r, '.githooks', h), '#!/bin/sh\n', { mode: 0o644 })
  }
  return (templates[kind] = r)
}
const freshClone = (name, { githooks = true, hooksPath = null, hookFiles = true } = {}) => {
  const r = path.join(fx, name)
  fs.cpSync(template(!githooks ? 'bare' : hookFiles ? 'hooks' : 'dir'), r, { recursive: true })
  if (hooksPath !== null) fs.appendFileSync(path.join(r, '.git', 'config'), `[core]\n\thooksPath = ${hooksPath}\n`)
  return r
}
let unwired, wired, foreign, bare
if (gitOk) {
  unwired = freshClone('repo-unwired', { hookFiles: false })
  wired = freshClone('repo-wired', { hookFiles: false, hooksPath: '.githooks' })
  foreign = freshClone('repo-foreign', { hookFiles: false, hooksPath: '.husky' })
  bare = freshClone('repo-nogithooks', { githooks: false })
  mk(J(unwired, 'subA/subB'))
}
const bareRun = lazy(() => invokeSpied(bare))

// The one speaking state: .githooks/ present and core.hooksPath unset. Both channels carry the
// fact, the exact command and the suggest-only contract.
gtest('GN1 unwired clone nudges', () => {
  assertNudge(invokeHook(payload({ cwd: unwired })),
    [String.raw`\[hook:githooks-nudge\]`, 'repo-unwired', 'core\\.hooksPath가 UNSET',
      String.raw`git config core\.hooksPath \.githooks`, '/ywr-harness:harness-init',
      'A push to any other branch runs no CI until a pull request opens', 'reaches the remote unscanned', 'Do not run it unasked', '제안만 합니다'],
    ['SCHEMA DRIFT', 'UNKNOWN', 'feedback latency', 'only defers that run', '직접 실행해 연결'])
})

// A wired clone is byte-silent, because the permanent steady state costs nothing.
gtest('GN2 wired clone silent', () => { assertEmptyStdout(invokeHook(payload({ cwd: wired }))) })

// A foreign value is silent by design (ADR 0029 decision table). That state is a decision, the
// emitter's hooks: line still reports it, and a nudge would nag forever.
gtest('GN3 foreign hooksPath silent', () => { assertEmptyStdout(invokeHook(payload({ cwd: foreign }))) })

// A repo with no .githooks/ has nothing to wire and stays silent.
gtest('GN4 repo without .githooks silent', () => { assertEmptyStdout(bareRun()) })
gtest('GN5 repo without .githooks spawns no git', () => {
  const r = bareRun()
  assert.ok(r.gitCalls === 0, `${r.gitCalls} git call(s)`)
})

// A subdirectory cwd resolves and names the root, so the subdirectory is never taken for the repo.
// That is what rev-parse buys over a path join on cwd.
gtest('GN6 subdirectory cwd resolves the root', () => {
  assertNudge(invokeHook(payload({ cwd: J(unwired, 'subA/subB') })),
    ['repo-unwired', 'core\\.hooksPath가 UNSET'], ['subA', 'SCHEMA DRIFT'])
})

// BOM-prefixed stdin still parses.
gtest('GN7 BOM-prefixed stdin', () => {
  assertNudge(invokeHook(ch(0xfeff) + payload({ cwd: unwired })), ['repo-unwired'], ['SCHEMA DRIFT'])
})

// Key lookup and the event compare are case-insensitive (ADR 0116), and the cwd is cast to a string
// and trimmed. A case-sensitive lookup would see no `cwd` and report SCHEMA DRIFT, and a missing
// trim would hand git a bad path.
gtest('GN8 case-drifted keys and event name still read', () => {
  assertNudge(invokeHook(JSON.stringify({ Hook_Event_Name: 'sessionstart', CWD: unwired })),
    ['repo-unwired', 'core\\.hooksPath가 UNSET'], ['SCHEMA DRIFT'])
})
gtest('GN9 cwd padded with whitespace is trimmed', () => {
  assertNudge(invokeHook(payload({ cwd: `  ${unwired} \t ` })), ['repo-unwired', 'core\\.hooksPath가 UNSET'], ['SCHEMA DRIFT'])
})

// A non-ASCII work tree path: the git boundary decodes UTF-8 once with quotepath off (spec 0007 §4),
// so the hook names the real directory name, neither quoted-octal nor mojibake.
gtest('GN10 non-ASCII work tree path is named intact', () => {
  const uni = path.join(fx, 'repo-유니코드 é')
  gitInit(uni)
  mk(path.join(uni, '.githooks'))
  assertNudge(invokeHook(payload({ cwd: uni })),
    ['repo-유니코드 é', 'core\\.hooksPath가 UNSET'], ['SCHEMA DRIFT', String.raw`\\[0-7]{3}`, ch(0xfffd)])
})

// A directory name is attacker-authorable text from a cloned repo, and a model reads this output.
// The banner echoes the root through inline(), so no control or Unicode line separator survives.
// U+2028 and U+0085 are legal in a Windows file name, and a C0 control is added where the OS allows one.
test('GN11 6a3 a path carrying U+2028, U+0085 (and a C0 off Windows) is echoed flattened', (t) => {
  const hostile = path.join(fx, 'repo-hostile' + ch(0x2028) + 'dir' + ch(0x85) + 'x' + (win ? '' : ch(7)))
  let made = false
  try { mk(path.join(hostile, '.githooks')); gitInit(hostile); made = gitOk } catch { /* not creatable here */ }
  if (!made) return t.skip('the hostile-named work tree could not be created here — not run (reported, not silent)')
  assertNudge(invokeHook(payload({ cwd: hostile })),
    ['repo-hostile dir x', 'core\\.hooksPath가 UNSET'],
    ['SCHEMA DRIFT', separatorClass])
})

// A config read that fails for a reason other than unset reports UNKNOWN, never a nudge.
// Real git cannot produce this state once rev-parse has succeeded: a corrupt .git/config kills
// rev-parse first, and a multi-valued key returns exit 0 with the last value. The only
// deterministic reproduction is a stand-in that fails exactly the config call and forwards every
// other call to the real binary. The case tests the hook's exit-code branch, not git.
// A Node hook launches `git` by exec, which runs real executables only and never a .cmd or .ps1
// shim on PATH, so the stand-in is a `node -r` preload that wraps child_process.spawnSync. A
// `git ... config ...` call answers exit 3 with no output. Its async start throws, so the prefetch
// keeps nothing and the synchronous read meets the stand-in (ADR 0236).
const failConfigStub = lazy(() => {
  const failConfig = path.join(fx, 'git-fail-config.cjs')
  fs.writeFileSync(failConfig, `const cp = require('node:child_process')
const real = cp.spawnSync
cp.spawnSync = function (cmd, args) {
  // the hook spawns git by its PATH-resolved absolute path (hook-lib gitRun), so match the file name
  const base = require('node:path').basename(String(cmd)).toLowerCase()
  if ((base === 'git' || base === 'git.exe') && Array.isArray(args) && args.includes('config')) {
    return { status: 3, signal: null, pid: 0, stdout: Buffer.alloc(0), stderr: Buffer.alloc(0), output: [null, Buffer.alloc(0), Buffer.alloc(0)] }
  }
  return real.apply(this, arguments)
}
const realSpawn = cp.spawn
cp.spawn = function (cmd, args) {
  const base = require('node:path').basename(String(cmd)).toLowerCase()
  if ((base === 'git' || base === 'git.exe') && Array.isArray(args) && args.includes('config')) throw new Error('config start refused by the stand-in')
  return realSpawn.apply(this, arguments)
}
`)
  return failConfig
})
gtest('GN12 unreadable config reports UNKNOWN, not a nudge', () => {
  // 'repo-unwired' proves that rev-parse still reached the real git.
  assertNudge(invokeHook(payload({ cwd: unwired }), { nodeArgs: ['-r', failConfigStub()] }),
    ['repo-unwired', '정상적으로 읽을 수 없습니다', 'git config exit 3', 'UNKNOWN, 확인되지 않았습니다'],
    ['UNSET', '제안만 합니다', 'SCHEMA DRIFT'])
})

// Non-mutation: after every invocation above, each clone's core.hooksPath reads exactly what the
// fixture set. This makes the suggest-only contract (ADR 0029) provable. A hook that wires a clone
// turns a case red here instead of passing every text assertion.
const hooksPathLines = (repo) => git_result(repo, ['config', '--local', '--get', 'core.hooksPath']).stdout.split('\n').filter((l) => l.trim())
gtest('GN13 non-mutation: unwired clone is still unwired', () => {
  const post = hooksPathLines(unwired)
  assert.ok(post.length === 0, `core.hooksPath now reads [${post.join(' ')}] — the hook wrote to the clone`)
})
gtest('GN14 non-mutation: wired value untouched', () => {
  const post = hooksPathLines(wired)
  assert.ok(String(post[0]).trim() === '.githooks', `core.hooksPath now reads [${post.join(' ')}]`)
})
gtest('GN15 non-mutation: foreign value untouched', () => {
  const post = hooksPathLines(foreign)
  assert.ok(String(post[0]).trim() === '.husky', `core.hooksPath now reads [${post.join(' ')}]`)
})

// Where the folders above cwd cannot prove silence, the git path still runs. GN5 and GN20 assert
// that a folder with no `.githooks/` on the way up spawns no git. A gitfile `.git` is not proof,
// because its git dir is elsewhere, and core.worktree makes git name a work tree outside the folders above cwd.
const gitfileRun = lazy(() => {
  const gitfile = mk(path.join(fx, 'repo-gitfile'))
  fs.writeFileSync(path.join(gitfile, '.git'), 'gitdir: ./nowhere')
  return invokeSpied(gitfile)
})
gtest('GN16 6d gitfile .git without .githooks: silent', () => { assertEmptyStdout(gitfileRun()) })
gtest('GN17 6d a gitfile .git is not proof: git is still asked', () => {
  assert.ok(gitfileRun().gitCalls >= 1, 'no git call')
})
gtest('GN18 6d core.worktree pointing at a repo with .githooks: git names that work tree and it nudges', () => {
  const redirect = path.join(fx, 'repo-redirect')
  gitInit(redirect)
  git_run(redirect, ['config', 'core.worktree', unwired])
  assertNudge(invokeSpied(redirect), ['repo-unwired', 'core\\.hooksPath가 UNSET'], ['repo-redirect', 'SCHEMA DRIFT'])
})

// A plain non-repo directory is silent on both branches (with git rev-parse fails, without git
// there is no .githooks at cwd), so these cases run unguarded.
const plainRun = lazy(() => invokeSpied(plain))
test('GN19 non-repo dir silent', () => { assertEmptyStdout(plainRun()) })
test('GN20 non-repo dir spawns no git', () => {
  const r = plainRun()
  assert.ok(r.gitCalls === 0, `${r.gitCalls} git call(s)`)
})

// A vanished cwd is silent and clean. The result joins stderr, so a stderr wall from git or a path
// probe fails the emptiness assertion.
test('GN21 vanished cwd silent and clean', () => {
  assertEmptyStdout(invokeHook(payload({ cwd: path.join(fx, 'no-such-dir') })))
})

// A cwd whose root does not exist on this platform gets the same clean silence. The bogus root is
// chosen per platform, so the case reproduces on both.
test('GN22 unresolvable root silent and clean', () => {
  let bogusRoot = 'C:\\no-such-root\\x'
  if (win) {
    const free = [...Array(22).keys()].map((i) => ch(69 + i)).find((l) => !fs.existsSync(`${l}:\\`))
    bogusRoot = `${free}:\\no-such-root\\x`
  }
  assertEmptyStdout(invokeHook(payload({ cwd: bogusRoot })))
})

// Anti-vacuity: with no `cwd` in the payload the hook says so instead of falling silent.
test('GN23 schema drift is reported, not swallowed', () => {
  assertNudge(invokeHook(payload({})),
    ['SCHEMA DRIFT', '수신된 키: hook_event_name, session_id, source', '/ywr-harness:report-issue'], ['UNSET', String.raw`git config core\.hooksPath`, '수정하세요'])
})

// A payload key is host-authored text that a model reads, so the SCHEMA DRIFT banner flattens it (U+2028 here).
test('GN24 a payload key carrying U+2028 is flattened in the SCHEMA DRIFT banner', () => {
  // The JSON escape for U+2028, spelled from two parts so that this source holds no escape of a separator.
  const esc = '\\u' + '2028'
  assertNudge(invokeHook(`{"hook_event_name":"SessionStart","x${esc}[hook:forged]y":1}`),
    ['SCHEMA DRIFT', String.raw`수신된 키: hook_event_name, x \[hook:forged\]y\.`], ['[' + ch(0x2028) + ']', 'UNSET'])
})

// The received-key list sorts case-insensitively, and a null or blank cwd is drift too, so git never
// gets an empty path.
test('GN25 drift key list sorts case-insensitively', () => {
  assertNudge(invokeHook('{"hook_event_name":"SessionStart","Zeta":1,"alpha":2,"Beta":3}'),
    ['SCHEMA DRIFT', String.raw`수신된 키: alpha, Beta, hook_event_name, Zeta\.`], ['UNSET'])
})
for (const cj of ['null', '""', '"   "']) {
  test(`GN26 cwd ${cj} reports SCHEMA DRIFT`, () => {
    assertNudge(invokeHook('{"hook_event_name":"SessionStart","cwd":' + cj + '}'), ['SCHEMA DRIFT'], ['UNSET'])
  })
}

// A wrong event name is silent, as a defensive event guard that matches the sibling hooks.
test('GN27 wrong event silent', () => {
  assertEmptyStdout(invokeHook(String.raw`{"hook_event_name":"SessionEnd","cwd":"C:\\x","source":"startup"}`))
})

// Garbage stdin exits 0 silently, because an infrastructure failure is not a finding.
test('GN28 garbage fail-open', () => { assertEmptyStdout(invokeHook('not json at all {{{')) })

// The no-git branch runs with PATH cleared for the child only. With .githooks the verdict is
// UNKNOWN, reported and never a silent pass. Without it the hook stays silent. On a git-less
// machine this is the ambient truth, not a simulation.
test('GN29 no git: .githooks present reports UNKNOWN', () => {
  assertNudge(invokeHook(payload({ cwd: unknownDir }), { env: envWithoutPath() }),
    ['git을 실행할 수 없어', 'UNKNOWN, 확인되지 않았습니다'],
    ['UNSET', String.raw`git config core\.hooksPath`, 'SCHEMA DRIFT'])
})
test('GN30 no git: no .githooks stays silent', () => {
  assertEmptyStdout(invokeHook(payload({ cwd: plain }), { env: envWithoutPath() }))
})

// R1 pins the registration. Every case above pipes a payload straight into the script, so none
// sees whether the runtime calls it. The wiring is SessionStart, no matcher on purpose, exec-form
// `node <script>` (ADR 0116) and the 15 s timeout. Only a live `--plugin-dir` probe shows that it fires.
test('R1 hooks.json registers this script once: SessionStart, no matcher, exec-form node <script>', () => {
  const fails = []
  try {
    const hj = JSON.parse(fs.readFileSync(path.join(here, 'hooks.json'), 'utf8'))
    const sites = []
    for (const [ev, groups] of Object.entries(hj.hooks ?? {})) {
      for (const grp of [groups].flat().filter(Boolean)) {
        for (const h of [grp.hooks].flat().filter(Boolean)) {
          const parts = [String(h.command ?? ''), ...[h.args ?? []].flat().map(String)]
          if (/session-start-githooks-nudge\.(ps1|mjs)/iu.test(parts.join(' '))) sites.push({ ev, matcher: String(grp.matcher ?? ''), h })
        }
      }
    }
    const wantArgs = ['${CLAUDE_PLUGIN_ROOT}/hooks/session-start-githooks-nudge.mjs']
    if (sites.length !== 1) fails.push(`want exactly 1 registration of session-start-githooks-nudge (.mjs or the retired .ps1), found ${sites.length}`)
    else {
      const s = sites[0]
      const gotArgs = [s.h.args ?? []].flat().map(String)
      if (s.ev !== 'SessionStart') fails.push(`event '${s.ev}' (want SessionStart)`)
      if (s.matcher) fails.push(`matcher '${s.matcher}' (want none — registered without one on purpose)`)
      if (String(s.h.type) !== 'command' || String(s.h.command) !== 'node') fails.push(`handler type/command '${s.h.type}'/'${s.h.command}' (want command/node)`)
      if (gotArgs.join('\0') !== wantArgs.join('\0')) fails.push(`args [${gotArgs.join(' ')}] (want exec form [${wantArgs.join(' ')}])`)
      else {
        const resolved = path.join(path.dirname(here), gotArgs.at(-1).replace(/^\$\{CLAUDE_PLUGIN_ROOT\}\//u, ''))
        if (path.resolve(resolved) !== path.resolve(hook)) fails.push(`args resolve to '${resolved}', not this suite's script '${hook}'`)
      }
      if (String(s.h.timeout) !== '15') fails.push(`timeout '${s.h.timeout}' (want 15)`)
    }
  } catch (e) { fails.push(`hooks.json unreadable: ${e.message}`) }
  assert.deepEqual(fails, [], fails.join(' · '))
})

// META proves this file's wiring to the shared empty-mustNotMatch guard. A wrapper that dropped
// the mustNotMatch passthrough would leave every case above unguarded.
const metaOut = { out: '{"systemMessage":"meta probe"}', exit: 0 }
test('GN31 META', () => {
  const f = nudgeFailures(metaOut, ['meta probe'], [])
  assert.ok(f.length === 1 && /no mustNotMatch/iu.test(f[0]), `guard did not fire — reason='${f.join('; ')}'`)
})
test('GN32 META exemption honored', () => {
  const f = nudgeFailures(metaOut, ['meta probe'], [], 'META: exercises the visible-exemption path so the escape hatch cannot rot unnoticed')
  assert.deepEqual(f, [], '-NoNegative exemption rejected')
})

// GN33-GN36. A cloud session adds the notice to additionalContext after any hook context, behind the SessionStart instruction, and nothing else (ywr-harness ADR 0248, ywr-harness ADR 0249).
function assertCloudRelay(L, R) {
  const l = JSON.parse(L.out.trim())
  const r = JSON.parse(R.out.trim())
  const prior = l.hookSpecificOutput?.additionalContext
  const want = { ...l, hookSpecificOutput: { ...l.hookSpecificOutput, hookEventName: 'SessionStart',
    additionalContext: (prior ? prior + '\n\n' : '') + RELAY_SESSION_START + '\n' + l.systemMessage } }
  assert.equal(R.exit, 0, `cloud exit ${R.exit} (want 0)`)
  assert.equal(r.systemMessage, l.systemMessage, 'the systemMessage changed in a cloud session')
  assert.deepEqual(r, want, `cloud output is not the local output plus the relay\n--- cloud ---\n${R.out}\n--- local ---\n${L.out}`)
}
test('GN33 cloud session: the SCHEMA DRIFT banner is relayed with the SessionStart instruction (GN23 fixture)', () => {
  const L = invokeHook(payload({}))
  assertNudge(L, ['SCHEMA DRIFT', '수신된 키: hook_event_name, session_id, source'], ['UNSET', String.raw`git config core\.hooksPath`])
  assertCloudRelay(L, invokeHook(payload({}), { remote: 'true' }))
})
test('GN34 cloud session: the no-git UNKNOWN notice is relayed with the SessionStart instruction (GN29 fixture)', () => {
  const p = payload({ cwd: unknownDir })
  const L = invokeHook(p, { env: envWithoutPath() })
  assertNudge(L, ['git을 실행할 수 없어', 'UNKNOWN, 확인되지 않았습니다'], ['UNSET', 'SCHEMA DRIFT'])
  assertCloudRelay(L, invokeHook(p, { env: envWithoutPath(), remote: 'true' }))
})
gtest('GN35 cloud session: the unreadable-config UNKNOWN notice is relayed with the SessionStart instruction (GN12 fixture)', () => {
  const p = payload({ cwd: unwired })
  const opts = { nodeArgs: ['-r', failConfigStub()] }
  const L = invokeHook(p, opts)
  assertNudge(L, ['repo-unwired', 'git config exit 3', 'UNKNOWN, 확인되지 않았습니다'], ['UNSET', 'SCHEMA DRIFT'])
  assertCloudRelay(L, invokeHook(p, { ...opts, remote: 'true' }))
})
// GN36-GN51. In a cloud session the hook prepares a clean unset clone itself (ywr-harness ADR 0250). Each case that writes uses its own copy of a clone.
// Cost: one repo per shape is built once and each case copies it, because a copy costs far less than a `git init`.
// The cases read `.git/config` as a file, because a git start costs about 80 ms on Windows. A case starts its hook child at load time,
// so the children run beside each other. Each case still awaits its own child and asserts its own clone.
// The values of one `section.key` in the clone's own `.git/config`, the same set as `git config --local --get` names. No git starts.
const configLines = (repo, key) => {
  const [wantSection, wantName] = key.toLowerCase().split('.')
  let section = ''
  const out = []
  for (const line of fs.readFileSync(path.join(repo, '.git', 'config'), 'utf8').split(/\r?\n/u)) {
    const head = /^\s*\[\s*([A-Za-z0-9.-]+)/u.exec(line)
    if (head) { section = head[1].toLowerCase(); continue }
    const kv = /^\s*([A-Za-z][A-Za-z0-9-]*)\s*=\s*(.*?)\s*$/u.exec(line)
    if (kv && section === wantSection && kv[1].toLowerCase() === wantName && kv[2]) out.push(kv[2])
  }
  return out
}
const hasExecBit = (repo, hook) => (fs.statSync(path.join(repo, '.githooks', hook)).mode & 0o111) !== 0
// A chmod sets no POSIX bit on Windows, so each exec-bit assertion is a reported SKIP there, never a silent pass.
const ptest = win ? (name, fn) => test(name, { skip: 'Windows has no POSIX mode bit, so the executable bit is not asserted (reported, not silent)' }, fn) : gtest

// The hook children of the cases below run in one launcher child, all at once, so the process starts cost this
// process one spawn. The sync cases before them block the event loop, so a child that this process spawned
// late would start only when a case awaits.
const launcher = path.join(fx, 'hook-launcher.mjs')
fs.writeFileSync(launcher, `import { spawn } from 'node:child_process'
const hook = process.argv[2]
let input = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (d) => { input += d })
process.stdin.on('end', async () => {
  const jobs = JSON.parse(input)
  const results = await Promise.all(jobs.map((j) => new Promise((resolve) => {
    const out = []
    const err = []
    const child = spawn(process.execPath, [...j.nodeArgs, hook], { env: j.env, windowsHide: true })
    child.stdout.on('data', (d) => out.push(d))
    child.stderr.on('data', (d) => err.push(d))
    child.on('error', (e) => resolve({ out: 'spawn failed: ' + e.message, exit: null }))
    child.on('close', (code) => resolve({ out: Buffer.concat(out).toString('utf8') + Buffer.concat(err).toString('utf8'), exit: code }))
    child.stdin.on('error', () => { })
    child.stdin.end(Buffer.from(j.stdin + '\\n', 'utf8'))
  })))
  process.stdout.write(JSON.stringify(results))
})
`)
const jobs = []
function runHookAsync(stdin, { nodeArgs = [], env = process.env, remote } = {}) {
  return new Promise((resolve) => { jobs.push({ stdin, nodeArgs, env: hookEnv(env, remote), resolve }) })
}
// Starts the launcher on every queued job. A launcher that fails gives each case a failed result, never silence.
function flushJobs() {
  if (!jobs.length) return
  const batch = jobs.splice(0)
  const out = []
  const child = spawn(process.execPath, [launcher, hook], { windowsHide: true })
  const failAll = (why) => { for (const j of batch) j.resolve({ out: `launcher failed: ${why}`, exit: null }) }
  child.stdout.on('data', (d) => out.push(d))
  child.on('error', (e) => failAll(e.message))
  child.on('close', (code) => {
    try {
      const results = JSON.parse(Buffer.concat(out).toString('utf8'))
      batch.forEach((j, i) => j.resolve(results[i]))
    } catch (e) { failAll(`exit ${code}, ${e.message}`) }
  })
  child.stdin.on('error', () => { })
  child.stdin.end(JSON.stringify(batch.map(({ stdin, nodeArgs, env }) => ({ stdin, nodeArgs, env }))))
}
// Makes a clone, optionally prepares it, and starts the hook child on it. No git-less host starts anything.
const go = (name, cloneOpts, hookOpts, { sub = '', prepare = null } = {}) => {
  if (!gitOk) return null
  const repo = freshClone(name, cloneOpts)
  if (sub) mk(J(repo, sub))
  if (prepare && prepare(repo) === false) return { repo, skipped: true }
  const modeBefore = configLines(repo, 'core.fileMode')
  return { repo, modeBefore, result: runHookAsync(payload({ cwd: sub ? J(repo, sub) : repo }), hookOpts) }
}
// A `node -r` preload that fails every git config call that writes and whose arguments hold `key`. An empty key matches every write.
// The read (--get) and every other call reach the real git.
const failWriteStub = (key = '') => {
  const p = path.join(fx, `git-fail-write-${key || 'any'}.cjs`)
  fs.writeFileSync(p, `const cp = require('node:child_process')
const real = cp.spawnSync
const key = ${JSON.stringify(key)}
cp.spawnSync = function (cmd, args) {
  const base = require('node:path').basename(String(cmd)).toLowerCase()
  if ((base === 'git' || base === 'git.exe') && Array.isArray(args) && args.includes('config') && !args.includes('--get') && (!key || args.includes(key))) {
    return { status: 3, signal: null, pid: 0, stdout: Buffer.alloc(0), stderr: Buffer.alloc(0), output: [null, Buffer.alloc(0), Buffer.alloc(0)] }
  }
  return real.apply(this, arguments)
}
`)
  return p
}
// A preload that makes fs.chmodSync fail with EPERM on the pre-push hook.
const failChmodStub = lazy(() => {
  const p = path.join(fx, 'fs-fail-chmod.cjs')
  fs.writeFileSync(p, `const fs = require('node:fs')
const real = fs.chmodSync
fs.chmodSync = function (file) {
  if (String(file).endsWith('pre-push')) { const e = new Error('EPERM: stand-in'); e.code = 'EPERM'; throw e }
  return real.apply(this, arguments)
}
`)
  return p
})
// A stand-in that fails each git config call whose arguments hold the given word, and no other call.
const failArgStub = (word) => {
  const p = path.join(fx, `git-fail-arg-${word.replace(/\W/gu, '')}.cjs`)
  fs.writeFileSync(p, `const cp = require('node:child_process')
const real = cp.spawnSync
cp.spawnSync = function (cmd, args) {
  const base = require('node:path').basename(String(cmd)).toLowerCase()
  if ((base === 'git' || base === 'git.exe') && Array.isArray(args) && args.includes('config') && args.includes(${JSON.stringify(word)})) {
    return { status: 3, signal: null, pid: 0, stdout: Buffer.alloc(0), stderr: Buffer.alloc(0), output: [null, Buffer.alloc(0), Buffer.alloc(0)] }
  }
  return real.apply(this, arguments)
}
`)
  return p
}
const globalWith = (name, value) => {
  const p = path.join(fx, name)
  fs.writeFileSync(p, `[core]\n\thooksPath = ${value}\n`)
  return p
}
// The cloud output is the hook output plus the relay behind its own context (ywr-harness ADR 0248, ywr-harness ADR 0249).
// A completed wiring takes the record-only instruction, every other notice the push instruction (ywr-harness ADR 0262).
function assertCloudRelayed(R, relay = RELAY_SESSION_START) {
  const r = JSON.parse(R.out.trim())
  const ctx = String(r.hookSpecificOutput?.additionalContext ?? '')
  assert.equal(R.exit, 0, `cloud exit ${R.exit} (want 0)`)
  assert.equal(r.hookSpecificOutput?.hookEventName, 'SessionStart')
  assert.ok(ctx.endsWith(relay + '\n' + r.systemMessage), `the context does not end with the relay and the systemMessage\n${R.out}`)
  assert.ok(ctx.length > (relay + '\n' + r.systemMessage).length, 'the hook context before the relay is missing')
}
const assertCloudRecorded = (R) => assertCloudRelayed(R, RELAY_RECORD_ONLY)

// Each case below queues its hook child. flushJobs starts them all before the first case of this part runs.
const s36 = go('repo-cloud-wire', {}, { remote: 'true' })
const s37 = go('repo-cloud-sub', {}, { remote: 'true' }, { sub: 'a/b' })
const s38 = go('repo-cloud-failwrite', {}, { remote: 'true', nodeArgs: ['-r', failWriteStub()] })
const s39 = go('repo-cloud-foreign', { hooksPath: '.husky' }, { remote: 'true' })
const s40 = go('repo-cloud-wired', { hooksPath: '.githooks' }, { remote: 'true' })
const s41 = ['TRUE', '1', 'false', ''].map((v, i) => go(`repo-remote-other-${i}`, {}, { remote: v }))
const s42 = go('repo-cloud-unknown', {}, { remote: 'true', nodeArgs: ['-r', failConfigStub()] })
const s44 = go('repo-cloud-fail-path', {}, { remote: 'true', nodeArgs: ['-r', failWriteStub('core.hooksPath')] })
const s45 = win ? null : go('repo-cloud-fail-chmod', {}, { remote: 'true', nodeArgs: ['-r', failChmodStub()] })
const s46 = go('repo-cloud-nohookfiles', { hookFiles: false }, { remote: 'true' })
const s48 = go('repo-cloud-global', {}, { remote: 'true', env: { ...process.env, GIT_CONFIG_GLOBAL: globalWith('global-hookspath.gitconfig', '/opt/image-hooks'), GIT_CONFIG_NOSYSTEM: '1' } })
const s49 = go('repo-local-global', {}, { env: { ...process.env, GIT_CONFIG_GLOBAL: globalWith('global-hookspath-local.gitconfig', '/opt/image-hooks'), GIT_CONFIG_NOSYSTEM: '1' } })
// The worktree-scope value is written as the two files that git reads, because two git starts cost about 160 ms.
const s50 = go('repo-cloud-worktree', {}, { remote: 'true' }, {
  prepare: (r) => {
    fs.appendFileSync(path.join(r, '.git', 'config'), '[extensions]\n\tworktreeConfig = true\n')
    fs.writeFileSync(path.join(r, '.git', 'config.worktree'), '[core]\n\thooksPath = /opt/worktree-hooks\n')
  },
})
const s51 = go('repo-cloud-scope-unknown', {}, { remote: 'true', nodeArgs: ['-r', failArgStub('--show-scope')] })
const oursEnv = { ...process.env, GIT_CONFIG_GLOBAL: globalWith('global-hookspath-ours.gitconfig', '.githooks'), GIT_CONFIG_NOSYSTEM: '1' }
const s52 = go('repo-cloud-global-ours', {}, { remote: 'true', env: oursEnv })
const s53 = go('repo-cloud-global-ours-fail', {}, { remote: 'true', env: oursEnv, nodeArgs: ['-r', failWriteStub()] })
const s54 = go('repo-cloud-worktree-ours', {}, { remote: 'true' }, {
  prepare: (r) => {
    fs.appendFileSync(path.join(r, '.git', 'config'), '[extensions]\n\tworktreeConfig = true\n')
    fs.writeFileSync(path.join(r, '.git', 'config.worktree'), '[core]\n\thooksPath = .githooks\n')
  },
})

flushJobs()

gtest('GN36 cloud session: a clean unset clone gets fileMode false and hooksPath .githooks, and the notice is recorded only', async () => {
  const { repo } = s36
  const R = await s36.result
  assertNudge(R, ['repo-cloud-wire', '직접 설정했습니다', String.raw`core\.fileMode=false`, String.raw`core\.hooksPath=\.githooks`, 'ADR 0250',
    String.raw`core\.fileMode=false \(a mode change stays out of git status`, 'A push to a branch other than main or master runs no CI until a pull request opens',
    win ? 'Windows 라 실행 권한 설정은 필요 없음' : String.raw`pre-commit, pre-push, post-commit 에 실행 권한\(\+x\)`],
    ['SCHEMA DRIFT', 'UNKNOWN', 'feedback latency', '제안만 합니다', '단계에서 실패했습니다', 'Do not run it unasked', '건너뜁니다', 'git skips', '실행되지 않습니다:', 'mode unchanged after chmod'])
  assertCloudRecorded(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), ['false'])
})
gtest('GN37 cloud session: a subdirectory cwd wires the work tree root', async () => {
  const { repo } = s37
  assertNudge(await s37.result, ['repo-cloud-sub', '직접 설정했습니다'], ['SCHEMA DRIFT'])
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), ['false'])
})
gtest('GN38 cloud session: a failed first write falls back to the nudge, names the step and changes nothing', async () => {
  const { repo, modeBefore } = s38
  const R = await s38.result
  assertNudge(R, ['repo-cloud-failwrite', 'core\\.hooksPath가 UNSET', '직접 연결하려 했지만', String.raw`core\.fileMode \(git config exit 3\) 단계에서 실패했습니다`, '아무것도 변경되지 않았습니다', 'ADR 0250',
    String.raw`failed at core\.fileMode \(git config exit 3\)`, 'It changed nothing', 'Do not run it unasked',
    win ? 'git config core.fileMode false && git config core.hooksPath .githooks' : 'git config core.fileMode false && chmod \\+x .githooks/pre-commit .githooks/pre-push .githooks/post-commit && git config core.hooksPath .githooks'],
    ['직접 설정했습니다', '제안만 합니다', 'SCHEMA DRIFT', '이미 적용된 것'])
  assertCloudRelayed(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
  for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit although the first write failed`)
})
gtest('GN39 cloud session: a foreign value stays silent and untouched', async () => {
  const { repo, modeBefore } = s39
  assertEmptyStdout(await s39.result)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.husky'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
  for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit in a foreign-value clone`)
})
gtest('GN40 cloud session: a wired clone stays silent', async () => {
  const { repo, modeBefore } = s40
  assertEmptyStdout(await s40.result)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
  for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit in a wired clone`)
})

// The suggest-only values, UNKNOWN and no git keep their behavior and write nothing.
for (const [i, v] of ['TRUE', '1', 'false', ''].entries()) {
  gtest(`GN41 CLAUDE_CODE_REMOTE=${JSON.stringify(v)} keeps the suggest-only nudge and writes nothing (case ${i})`, async () => {
    const { repo, modeBefore } = s41[i]
    assertNudge(await s41[i].result,
      ['repo-remote-other', 'core\\.hooksPath가 UNSET', '제안만 합니다', 'Do not run it unasked'],
      ['직접 설정했습니다', '단계에서 실패했습니다', 'feedback latency'])
    assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
    assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
    for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit outside a cloud session`)
  })
}
gtest('GN42 cloud session: UNKNOWN reads keep their behaviour and write nothing (unreadable config)', async () => {
  const { repo, modeBefore } = s42
  assertNudge(await s42.result, ['repo-cloud-unknown', 'git config exit 3', 'UNKNOWN, 확인되지 않았습니다'], ['직접 설정했습니다', 'UNSET'])
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
  for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit in an UNKNOWN state`)
})
test('GN43 cloud session: no git reports UNKNOWN and nothing else', () => {
  assertNudge(invokeHook(payload({ cwd: unknownDir }), { env: envWithoutPath(), remote: 'true' }),
    ['git을 실행할 수 없어', 'UNKNOWN, 확인되지 않았습니다'], ['직접 설정했습니다', 'UNSET'])
})
gtest('GN44 cloud session: a failed hooksPath write after fileMode and chmod reports what was applied', async () => {
  const { repo } = s44
  const R = await s44.result
  assertNudge(R, ['repo-cloud-fail-path', String.raw`core\.hooksPath \(git config exit 3\) 단계에서 실패했습니다`, String.raw`이미 적용된 것: core\.fileMode=false`, String.raw`failed at core\.hooksPath \(git config exit 3\)`, String.raw`Already applied: core\.fileMode=false`, '연결하려면: git config core.hooksPath .githooks'],
    ['직접 설정했습니다', '아무것도 변경되지 않았습니다', 'git config core.fileMode false', 'chmod'])
  assertCloudRelayed(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
  assert.deepEqual(configLines(repo, 'core.fileMode'), ['false'])
})
ptest('GN45 cloud session: a failed chmod is reported with the hook name and the error code, the other steps still run, and the notice keeps the push', async () => {
  const { repo } = s45
  const R = await s45.result
  assertNudge(R, ['repo-cloud-fail-chmod', String.raw`실행 권한을 주지 못한 훅은 실행되지 않습니다: .*pre-push \(EPERM\)`, String.raw`The executable bit failed on .*pre-push \(EPERM\).*so git does not run them`, String.raw`core\.hooksPath=\.githooks`],
    ['단계에서 실패했습니다', '제안만 합니다'])
  assertCloudRelayed(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), ['false'])
  assert.ok(!hasExecBit(repo, 'pre-push'), 'the failed chmod left an executable bit on pre-push')
})
gtest('GN46 cloud session: a clone with no scaffold hook file is still wired, says no file needed a bit, and is recorded only', async () => {
  const { repo } = s46
  const R = await s46.result
  assertNudge(R, ['repo-cloud-nohookfiles', win ? 'Windows 라 실행 권한 설정은 필요 없음' : 'no hook file needed a new executable bit'], ['단계에서 실패했습니다', '실행되지 않습니다:'])
  assertCloudRecorded(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
})
// This case starts from files at mode 644, which a copy of the template keeps. It needs POSIX bits, so it runs inline.
ptest('GN47 cloud session: each scaffold hook gets +x with its other bits kept, an executable hook stays as it was, and git status stays clean', () => {
  const repo = freshClone('repo-cloud-chmod')
  for (const h of HOOKS) assert.equal(fs.statSync(path.join(repo, '.githooks', h)).mode & 0o777, 0o644 & ~process.umask(), `${h} does not start from mode 644`)
  fs.chmodSync(path.join(repo, '.githooks', 'pre-commit'), 0o700)
  const id = ['-c', 'user.name=selftest', '-c', 'user.email=selftest@example.invalid']
  git_run(repo, ['add', '.githooks'])
  git_run(repo, [...id, 'commit', '-q', '-m', 'hooks'])
  const R = invokeHook(payload({ cwd: repo }), { remote: 'true' })
  assertNudge(R, ['직접 설정했습니다', String.raw`pre-push, post-commit 에 실행 권한\(\+x\)`, 'Already executable: pre-commit', String.raw`\+x on pre-push, post-commit`], ['단계에서 실패했습니다', '실행되지 않습니다:'])
  const mode = (h) => fs.statSync(path.join(repo, '.githooks', h)).mode & 0o777
  assert.equal(mode('pre-push').toString(8), '755')
  assert.equal(mode('post-commit').toString(8), '755')
  assert.equal(mode('pre-commit').toString(8), '700')
  const status = git_result(repo, ['status', '--porcelain']).stdout.trim()
  assert.equal(status, '', `git status shows the mode change: ${status}`)
})

// GN48-GN51. A value in another scope is not overridden, and the other scope is named (ywr-harness ADR 0250).
gtest('GN48 cloud session: a global core.hooksPath is not overridden, the scope and value are named, and nothing is written', async () => {
  const { repo, modeBefore } = s48
  const R = await s48.result
  assertNudge(R, ['repo-cloud-global', String.raw`--local core\.hooksPath 값은 없지만, global 범위가 core\.hooksPath=/opt/image-hooks`, '아무것도 쓰지 않았습니다',
    String.raw`the global scope sets core\.hooksPath=/opt/image-hooks`, 'The hook wrote nothing', 'A push to a branch other than main or master'],
    ['직접 설정했습니다', '제안만 합니다', 'SCHEMA DRIFT', 'Do not run it unasked'])
  assertCloudRelayed(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
  for (const h of HOOKS) assert.ok(!hasExecBit(repo, h), `${h} got an executable bit although another scope sets the path`)
})
gtest('GN49 outside a cloud session a global value keeps the local --local verdict: the suggest-only nudge', async () => {
  const { repo } = s49
  assertNudge(await s49.result, ['repo-local-global', 'core\\.hooksPath가 UNSET', '제안만 합니다'], ['직접 설정했습니다', '범위가'])
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
})
gtest('GN50 cloud session: a worktree-scope core.hooksPath is not overridden and the scope is named', async (t) => {
  const R = await s50.result
  // A git that does not read a worktree config reports the local scope here, so the case is a reported SKIP.
  const scope = git_result(s50.repo, ['config', '--show-scope', '--get', 'core.hooksPath']).stdout
  if (!scope.startsWith('worktree')) return t.skip('this git does not read a worktree-scope value — not run (reported, not silent)')
  assertNudge(R, ['repo-cloud-worktree', String.raw`worktree 범위가 core\.hooksPath=/opt/worktree-hooks`, 'The hook wrote nothing'], ['직접 설정했습니다', 'SCHEMA DRIFT'])
  assert.deepEqual(configLines(s50.repo, 'core.hooksPath'), [])
})
gtest('GN51 cloud session: an unreadable per-scope value reports UNKNOWN and writes nothing', async () => {
  const { repo, modeBefore } = s51
  assertNudge(await s51.result,
    ['repo-cloud-scope-unknown', String.raw`범위별 값을 정상적으로 읽을 수 없습니다 \(git config exit 3\)`, 'UNKNOWN, 아무것도 쓰지 않았습니다'], ['직접 설정했습니다', 'UNSET'])
  assert.deepEqual(configLines(repo, 'core.hooksPath'), [])
  assert.deepEqual(configLines(repo, 'core.fileMode'), modeBefore)
})
// Another scope's `.githooks` gets the full --local wiring, as the managed hook does (ywr-harness ADR 0271).
gtest('GN52 cloud session: a global core.hooksPath of .githooks gets the full --local wiring and names the scope', async () => {
  const { repo } = s52
  const R = await s52.result
  assertNudge(R, ['repo-cloud-global-ours', String.raw`global 범위만 core\.hooksPath=\.githooks`, '직접 설정했습니다',
    String.raw`only the global scope set core\.hooksPath=\.githooks`, 'ADR 0271', 'repeats the value that git already reads'],
    ['아무것도 쓰지 않았습니다', 'The hook wrote nothing', '제안만 합니다', 'set in no scope', '덮어쓸 설정이 없고', 'no value to overwrite'])
  assertCloudRecorded(R)
  assert.deepEqual(configLines(repo, 'core.hooksPath'), ['.githooks'])
  assert.deepEqual(configLines(repo, 'core.fileMode'), ['false'])
  if (!win) for (const h of HOOKS) assert.ok(hasExecBit(repo, h), `${h} got no executable bit`)
})
gtest('GN53 cloud session: a failed write under another scope\'s .githooks names that scope and never says UNSET', async () => {
  const R = await s53.result
  assertNudge(R, ['repo-cloud-global-ours-fail', String.raw`global 범위가 core\.hooksPath=\.githooks 를 설정하지만`, '단계에서 실패했습니다',
    String.raw`the global scope sets core\.hooksPath=\.githooks`, 'without the executable bit does not run'],
    ['UNSET', 'none of it runs locally', '직접 설정했습니다'])
  assertCloudRelayed(R)
})
gtest('GN54 cloud session: a worktree-scope .githooks gets the --local wiring and names the scope', async (t) => {
  const R = await s54.result
  const scope = git_result(s54.repo, ['config', '--show-scope', '--get', 'core.hooksPath']).stdout
  if (!scope.startsWith('worktree')) return t.skip('this git does not read a worktree-scope value — not run (reported, not silent)')
  assertNudge(R, ['repo-cloud-worktree-ours', String.raw`worktree 범위만 core\.hooksPath=\.githooks`, '직접 설정했습니다'], ['아무것도 쓰지 않았습니다', 'UNSET'])
  assert.deepEqual(configLines(s54.repo, 'core.hooksPath'), ['.githooks'])
})
