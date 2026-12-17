// SessionStart git-hooks wiring nudge, suggest-only (ywr-harness ADR 0029). It writes nothing,
// not git config and not files (ywr-harness ADR 0015). One exception: in a cloud session, where
// `CLAUDE_CODE_REMOTE` is exactly `true` and no scope sets `core.hooksPath` or another scope sets `.githooks`, it
// prepares the clone itself: `core.fileMode`, the executable bit of the scaffold hooks and `core.hooksPath`
// (ywr-harness ADR 0250, ywr-harness ADR 0271).
//
// It registers WITHOUT a matcher on purpose. The event fires at startup and again on
// resume, clear, compact and fork. A wired clone is silent on every source, and speaking again
// after `compact` re-injects a fact that summaries lose.
//
// Output: `additionalContext` joins the model's context and `systemMessage` shows to the user.
// In a cloud session emit() also relays the `systemMessage` through `additionalContext` (ywr-harness ADR 0248).
// Plain stdout on exit 0 also becomes context, so every non-speaking path prints nothing.
// SessionStart cannot block. The hook exits 0 always and fails open.
//
// It speaks ONLY when the work tree root carries `.githooks/` and `core.hooksPath` is unset in
// this clone. A foreign --local value stays silent by design (ywr-harness ADR 0029). In a cloud session
// it also speaks when another scope sets the key to a value other than `.githooks` (ywr-harness ADR 0250).
// A failed cloud step falls back to the nudge and names the step, never silence.
//
// A payload with no `cwd` emits a SCHEMA-DRIFT banner with the keys received, never silence:
// a guard that cannot report its own drift looks like an absent guard.
//
// Each git call follows the git subprocess boundary (ywr-harness ADR 0223): `-c core.quotepath=false`,
// a bytes pipe, one explicit UTF-8 decode, no shell. The hook never exits the process, so stdout
// drains and the exit code stays 0.
import fs from 'node:fs'
import path from 'node:path'
import { readStdin, parseJson, isObject, getProp, psString, ieq, netTrim, inline, emit, gitRun, gitPrefetch, driftKeys, markerAbove } from './hook-lib.mjs'

// Every failure, such as a root that does not exist on this platform or an illegal path, reads as "not there".
function isDir(p) {
  try { return fs.statSync(p).isDirectory() } catch { return false }
}

const git = gitRun

// The first output line, trimmed ('' when there is none).
function firstLine(text) {
  const i = text.indexOf('\n')
  return netTrim(i < 0 ? text : text.slice(0, i))
}

function drift(payload) {
  const keys = driftKeys(payload)
  emit({ systemMessage: `[hook:githooks-nudge] SCHEMA DRIFT — SessionStart 페이로드에 'cwd' 필드가 없어, 이 클론의 git 훅이 연결되어 있는지 확인할 수 없습니다. 수신된 키: ${keys}. hooks 레퍼런스의 SessionStart 입력 형식이 바뀌었을 수 있습니다 — 플러그인 쪽 문제이니 /ywr-harness:report-issue 로 알려 주세요 (ywr-harness ADR 0029).` })
}

// The scaffold hooks that git runs (ywr-harness ADR 0056). A hook file without an executable bit is skipped.
const SCAFFOLD_HOOKS = ['pre-commit', 'pre-push', 'post-commit']

// True for a regular file. Any failure reads as not there.
function isFile(p) {
  try { return fs.statSync(p).isFile() } catch { return false }
}

// Adds an executable bit wherever the file has a read bit, then reads the mode back.
// Returns 'set', 'kept' (already executable), '' (no such file) or a failure reason with an error code.
function addExecBit(file) {
  try {
    const mode = fs.statSync(file).mode & 0o7777
    if (mode & 0o111) return 'kept'
    fs.chmodSync(file, mode | ((mode & 0o444) >> 2))
    return fs.statSync(file).mode & 0o111 ? 'set' : 'mode unchanged after chmod'
  } catch (e) {
    return e && (e.code === 'ENOENT' || e.code === 'ENOTDIR') ? '' : String(e && e.code ? e.code : 'ERROR')
  }
}

async function main(payload) {
  const cwd = netTrim(psString(getProp(payload, 'cwd')))
  if (!cwd) return drift(payload)
  // No `.githooks/` from cwd upward: nothing to say, and no git starts.
  if (!markerAbove(cwd, '.githooks')) return
  // The root read and the clone's config read start at once (ywr-harness ADR 0236). Both name the same repo.
  const topArgs = ['-C', cwd, 'rev-parse', '--show-toplevel']
  const cfgArgs = ['-C', cwd, 'config', '--local', '--get', 'core.hooksPath']
  await gitPrefetch([topArgs, cfgArgs])

  // Resolve the work tree root from cwd so a subdirectory session finds the repo. A failed
  // resolution (not a work tree, vanished cwd) is silent. With no git, `.githooks/` at the cwd
  // marks a repo that expects hooks, so the verdict is reported as UNKNOWN, never passed silently.
  const top = git(topArgs)
  if (top.absent) {
    if (isDir(path.join(cwd, '.githooks'))) {
      emit({ systemMessage: '[hook:githooks-nudge] .githooks/ 는 있지만 이 환경에서 git을 실행할 수 없어, 이 클론에 core.hooksPath가 연결되어 있는지는 UNKNOWN, 확인되지 않았습니다.' })
    }
    return
  }
  const root = firstLine(top.text)
  if (top.status !== 0 || !root) return

  if (!isDir(path.join(root, '.githooks'))) return
  // A cloned repo's directory name is attacker-authorable and a model reads this output: echo it flattened.
  const rootShow = inline(root, 300)

  // `--local` on purpose: the per-clone value decides whether hooks run HERE (ywr-harness ADR 0015).
  // Any non-empty value, wired or foreign, is silent. Only a clean unset verdict nudges, and
  // exit 1 is git's not-found code. Any other outcome is UNKNOWN, reported as such and never
  // turned into a nudge. That covers a non-0/non-1 exit and an empty value at exit 0.
  const cfg = git(cfgArgs)
  const cfgExit = cfg.status === null ? -1 : cfg.status
  if (firstLine(cfg.text)) return
  if (cfgExit !== 1) {
    emit({ systemMessage: `[hook:githooks-nudge] ${rootShow} 에는 .githooks/ 가 있지만 이 클론의 core.hooksPath를 정상적으로 읽을 수 없습니다 (git config exit ${cfgExit}, 값 없음) — 연결 여부 UNKNOWN, 확인되지 않았습니다.` })
    return
  }

  const cmd = 'git config core.hooksPath .githooks'
  const cloud = process.env.CLAUDE_CODE_REMOTE === 'true'
  const onWindows = process.platform === 'win32'
  const execSet = []
  const execKept = []
  const execFail = []
  const present = SCAFFOLD_HOOKS.filter((n) => isFile(path.join(root, '.githooks', n)))
  const applied = []
  let wireFail = ''
  let oursScope = ''
  if (cloud) {
    // The cloud clone is new in each session, so its --local config holds no user value (ywr-harness ADR 0250).
    // Another scope's `.githooks` gets the full --local wiring, so the chmod step runs (ywr-harness ADR 0271).
    // Any other value of another scope is not ours to override: the hook writes nothing and names the scope.
    // A worktree value also outranks the --local write.
    const sc = git(['-C', root, 'config', '--show-scope', '--get', 'core.hooksPath'])
    const scExit = sc.status === null ? -1 : sc.status
    const scLine = sc.text.split('\n')[0].replace(/\r$/u, '')
    const scTab = scLine.indexOf('\t')
    const scRaw = scTab < 0 ? '' : scLine.slice(scTab + 1)
    const scScope = inline(scTab < 0 ? scLine : scLine.slice(0, scTab), 40)
    const ours = scExit === 0 && scRaw === '.githooks'
    if (ours) oursScope = scScope
    if (scExit === 0 && scLine.trim() && !ours) {
      const scope = scScope
      const value = inline(scRaw, 300) || '(빈 값)'
      emit({
        systemMessage: `[hook:githooks-nudge] ${rootShow} 에는 .githooks/ 가 있고 이 클론의 --local core.hooksPath 값은 없지만, ${scope} 범위가 core.hooksPath=${value} 를 설정하고 있습니다. 클라우드 세션이어도 그 값을 덮어쓰지 않도록 이 훅은 아무것도 쓰지 않았습니다. 그 값이 .githooks 를 가리키지 않으면 이 클론에서 .githooks/ 의 git 훅은 실행되지 않습니다 (ywr-harness ADR 0250).`,
        hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: `The repo at ${rootShow} ships .githooks/ (pre-commit gates, pre-push secret scan). This cloud clone holds no --local core.hooksPath entry, but the ${scope} scope sets core.hooksPath=${value}. The hook wrote nothing, so it does not override a value of another scope (ywr-harness ADR 0250). Unless that value points at .githooks, no .githooks/ hook runs in this clone. A push to a branch other than main or master runs no CI until a pull request opens, so a secret in that push reaches the remote unscanned unless a pre-push hook runs.` },
      })
      return
    }
    if (scExit !== 1 && !ours) {
      emit({ systemMessage: `[hook:githooks-nudge] ${rootShow} 에는 .githooks/ 가 있지만 클라우드 세션에서 core.hooksPath의 범위별 값을 정상적으로 읽을 수 없습니다 (git config exit ${scExit}) — 연결 여부 UNKNOWN, 아무것도 쓰지 않았습니다 (ywr-harness ADR 0250).` })
      return
    }
    // Order: fileMode first, so a mode change never reaches `git status`. Hook files next. The path last. A failed
    // config write stops the later writes. A failed chmod is reported and the other hooks still get wired.
    const mode = git(['-C', root, 'config', '--local', 'core.fileMode', 'false'])
    if (mode.status !== 0) {
      wireFail = `core.fileMode (git config exit ${mode.status === null ? -1 : mode.status})`
    } else {
      applied.push('core.fileMode=false')
      // Git for Windows runs a hook through sh whatever its mode, so the step is skipped there (ywr-harness ADR 0056).
      if (!onWindows) {
        for (const name of present) {
          const r = addExecBit(path.join(root, '.githooks', name))
          if (r === 'set') execSet.push(name)
          else if (r === 'kept') execKept.push(name)
          else if (r) execFail.push(`${name} (${r})`)
        }
      }
      if (execSet.length) applied.push(`+x ${execSet.join(', ')}`)
      const wire = git(['-C', root, 'config', '--local', 'core.hooksPath', '.githooks'])
      if (wire.status !== 0) {
        wireFail = `core.hooksPath (git config exit ${wire.status === null ? -1 : wire.status})`
      } else {
        const koExec = onWindows ? 'Windows 라 실행 권한 설정은 필요 없음' : execSet.length ? `${execSet.join(', ')} 에 실행 권한(+x)` : '실행 권한을 새로 준 훅 없음'
        const koSet = ['core.fileMode=false (실행 권한 변경이 git status와 커밋에 나타나지 않음)', koExec, 'core.hooksPath=.githooks'].join(', ')
        const koKept = execKept.length ? ` 이미 실행 가능했던 훅: ${execKept.join(', ')}.` : ''
        const koFail = execFail.length ? ` 실행 권한을 주지 못한 훅은 실행되지 않습니다: ${execFail.join(', ')}.` : ''
        const koWas = ours ? `이 클론의 --local core.hooksPath 값은 없고 ${scScope} 범위만 core.hooksPath=.githooks 를 설정하고 있었습니다` : '이 클론의 core.hooksPath가 어느 범위에도 설정되어 있지 않았습니다'
        const koWhy = ours ? '--local 값은 git 이 이미 읽는 값과 같고, 실행 권한 단계가 없으면 실행 권한이 없는 git 훅은 실행되지 않습니다 (ywr-harness ADR 0271).' : '클라우드 클론은 세션마다 새로 만들어져 덮어쓸 설정이 없고, 연결하지 않으면 pre-push secret scan이 실행되지 않습니다 (ywr-harness ADR 0250).'
        const wsys = `[hook:githooks-nudge] ${rootShow} 에는 .githooks/ 가 있고 ${koWas}. 클라우드 세션이라 이 훅이 이 클론에 다음을 직접 설정했습니다 (--local): ${koSet}.${koKept}${koFail} ${koWhy}`
        const enExec = onWindows ? 'no executable bit (Windows runs hooks through sh whatever the mode)' : execSet.length ? `+x on ${execSet.join(', ')}` : 'no hook file needed a new executable bit'
        const enKept = execKept.length ? ` Already executable: ${execKept.join(', ')}.` : ''
        const enFail = execFail.length ? ` The executable bit failed on ${execFail.join(', ')}, so git does not run them.` : ''
        const enWas = ours ? `This cloud clone held no --local core.hooksPath entry, and only the ${scScope} scope set core.hooksPath=.githooks, so the hook set, all with --local:` : "This cloud clone's core.hooksPath was set in no scope, so the hook set, all with --local:"
        const wctx = `The repo at ${rootShow} ships .githooks/ (pre-commit gates, pre-push secret scan). ${enWas} core.fileMode=false (a mode change stays out of git status and out of any commit in this clone), ${enExec}, and core.hooksPath=.githooks.${enKept}${enFail} Reason: ${ours ? 'the --local value repeats the value that git already reads, and without the chmod step a hook file that lacks the executable bit does not run (ywr-harness ADR 0271)' : 'a cloud clone is new in each session and holds no value to overwrite in any scope (ywr-harness ADR 0250)'}. A push to a branch other than main or master runs no CI until a pull request opens, so a secret in that push reaches the remote unscanned unless the pre-push hook runs.`
        // A completed wiring needs no person, so a cloud session records it. A failed chmod keeps the push (ywr-harness ADR 0262).
        emit({ systemMessage: wsys, hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: wctx } }, { recordOnly: execFail.length === 0 })
        return
      }
    }
  }
  // The fallback names exactly the steps that are not applied yet.
  const todo = []
  if (!applied.includes('core.fileMode=false')) todo.push('git config core.fileMode false')
  const needBit = applied.includes('core.fileMode=false') ? execFail.map((f) => f.split(' ')[0]) : present
  if (cloud && !onWindows && needBit.length) todo.push(`chmod +x ${needBit.map((n) => `.githooks/${n}`).join(' ')}`)
  todo.push(cmd)
  const wiring = wireFail ? todo.join(' && ') : cmd
  const doneKo = applied.length ? `이미 적용된 것: ${applied.join(', ')}. ` : '아무것도 변경되지 않았습니다; '
  const failSys = wireFail ? `클라우드 세션이라 이 훅이 클론을 직접 연결하려 했지만 ${wireFail} 단계에서 실패했습니다. ${doneKo}직접 실행하세요 (ywr-harness ADR 0250).` : '아무것도 변경되지 않았습니다; 이 훅은 제안만 합니다 (ywr-harness ADR 0029).'
  // Another scope's `.githooks` still runs every hook file with the executable bit, so the head never says UNSET then.
  const headKo = oursScope ? `${oursScope} 범위가 core.hooksPath=.githooks 를 설정하지만 이 클론의 --local 연결이 끝나지 않았습니다 — 실행 권한이 없는 git 훅은 실행되지 않습니다 (pre-commit 게이트, pre-push secret scan)` : '이 클론의 core.hooksPath가 UNSET입니다 — 이 환경에서는 어떤 git 훅도 실행되지 않습니다 (pre-commit 게이트, pre-push secret scan)'
  const sys = `[hook:githooks-nudge] ${rootShow} 에는 .githooks/ 가 있지만 ${headKo}. 연결하려면: ${wiring} — 또는 조건부로 연결하는 /ywr-harness:harness-init을 다시 실행하세요 (ywr-harness ADR 0015). ${failSys}`
  const failCtx = wireFail ? ` The hook tried to wire this cloud clone itself and failed at ${wireFail} (ywr-harness ADR 0250). ${applied.length ? `Already applied: ${applied.join(', ')}.` : 'It changed nothing.'}` : ''
  const headEn = oursScope ? `the ${oursScope} scope sets core.hooksPath=.githooks and the --local wiring of this clone did not complete, so a hook file without the executable bit does not run` : "this clone's core.hooksPath is unset, so none of it runs locally"
  const ctx = `The repo at ${rootShow} ships .githooks/ (pre-commit gates, pre-push secret scan) but ${headEn}. CI runs on a push to main or master and on a pull request. A push to any other branch runs no CI until a pull request opens, so a secret in that push reaches the remote unscanned (ywr-harness ADR 0015).${failCtx} When the work turns commit-shaped, offer the user the wiring one-liner: ${wiring}. Do not run it unasked — this surface is suggest-only (ywr-harness ADR 0029).`
  emit({ systemMessage: sys, hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: ctx } })
}

try {
  const payload = parseJson(readStdin())
  if (isObject(payload) && ieq(psString(getProp(payload, 'hook_event_name')), 'SessionStart')) await main(payload)
} catch { /* fail-open: a hook defect is never a blocked session */ }
