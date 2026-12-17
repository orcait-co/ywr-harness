# ywr-harness 릴리스 노트

> 멤버용 변경 이력입니다 — 새 버전이 처음 로드된 세션이 시작될 때, 세션 시작 훅이 이 파일의
> 해당 버전 항목을 요약해 한 번 안내합니다 (ADR 0030). 새 항목은 이 파일에 먼저 실립니다. 온보딩
> 가이드의 릴리스 노트 탭에서도 볼 수 있지만, 그 탭은 하네스 관리자가 재발행할 때만 갱신되므로
> (ADR 0224) 최신 몇 항목은 이 파일에만 있을 수 있습니다 (claude.ai **Team 좌석 로그인 필요**):
>
> https://claude.ai/code/artifact/a4387fdf-63d1-4a3d-9c8e-c362c9215a54#rn
>
> 형식 계약: 항목은 최신순, 제목은 `## vX.Y.Z — YYYY-MM-DD`, 본문은 `- ` 불릿. 이 중 게이트
> (`manifest-gate.mjs`)가 강제하는 것은 두 가지뿐입니다 — 맨 위 항목의 버전이 `plugin.json`과
> 일치할 것, 위 링크가 안내 훅이 인쇄하는 링크와 일치할 것. 정렬·날짜·불릿 형식은 검사되지
> 않는 컨벤션이며, 깨지면 세션 시작 안내가 불릿 없는 형태로 조용히 저하됩니다.
>
> 수동 조치 표시: 멤버가 저장소에서 직접 해야 할 일을 적은 불릿은 `- **수동 조치:** ` 로 시작합니다.
> 클라우드 세션에서는 저장소의 `.harness-version` 스탬프보다 새 버전 항목의 이 불릿만 Claude 를 거쳐
> 전달됩니다 (ywr-harness ADR 0253). 철자가 다르거나 불릿 중간에 있으면 표시로 읽지 않습니다.

## v0.101.8 — 2026-12-17

- 멤버가 쓰는 기능의 동작은 바뀌지 않습니다. 자율 모드(`/ywr-harness:auto on`)에서 쓰는 프롬프트 템플릿 하나를 고쳤습니다.
- 자율 모드가 켜져 있으면 슬라이스 마감이 도는 중에도 마감 준비 보고용 프롬프트(`docs/prompts/ready-report.md`)가 다시 들어올 수 있습니다. 마감이 작업 트리를 확인하려고 `harness_gates.mjs --tree` 를 실행하기 때문입니다. 이 프롬프트에는 커밋하지 말라는 줄이 있어 마감의 커밋 단계와 어긋납니다. 이제 템플릿이 첫머리에서, 지금 도는 마감의 한 단계로 이 명령을 실행한 때에만 아래 항목을 무시하고 마감을 계속하라고 말합니다.
- **기존 저장소가 할 일(선택)**: 이 파일은 처음 한 번만 놓이므로 이미 있는 저장소의 파일은 그대로입니다. 자율 모드를 쓰는 저장소라면 플러그인 템플릿의 `Exception:` 문단을 `docs/prompts/ready-report.md` 첫 문단 아래에 옮겨 적으세요.
- `scripts/harness/harness_config.mjs` 의 주석 한 줄이 바뀌어, `/ywr-harness:harness-init` 을 다시 실행하기 전까지 세션 시작 때 갱신 안내가 나올 수 있습니다. 주석만 다르므로 급하지 않습니다.
- `node` 가 없는 PC 에서 Claude 에게 전달되는 안내가 "질문할 때마다" 훅 오류가 난다고 더는 말하지 않습니다. 그 훅은 이미 빠졌습니다. 또 일부 스킬만 적는 대신, `node` 를 실행하는 모든 스킬 단계가 실패하고 커밋 전후 훅은 검사를 건너뛴다고 말합니다.

## v0.101.7 — 2026-12-17

- 멤버가 쓰는 기능의 동작은 바뀌지 않습니다. 실제 동작과 어긋난 안내와 설명을 바로잡았습니다.
- 훅 세 개의 `SCHEMA DRIFT` 안내가 이제 `/ywr-harness:report-issue` 로 알려 달라고 합니다. 이 안내는 Claude Code 가 훅에 넘기는 입력 형식이 바뀌었을 때만 나옵니다. 예전에는 두 훅이 설치된 플러그인 파일을 직접 고치라고 했고, 하나는 알릴 곳을 적지 않았습니다. 플러그인 결함은 멤버가 고치지 않고 정본에서 고칩니다. 설치된 플러그인 파일이 서로 맞지 않을 때 나오는 `EXTRACTION DRIFT` 안내도 같은 곳을 알려 줍니다.
- `worker` 에이전트의 ADR 규칙이 분명해졌습니다. 옛 ADR 의 본문은 고치지 않고, 새 ADR 로 대체할 때 옛 ADR 의 `status` 와 `superseded_by` 값만 바꿉니다. 예전 문구("never editing the old")를 글자 그대로 따르면 대체된 ADR 이 `accepted` 로 남을 수 있었습니다. 조직 가이드 v1.31 도 같은 문구로 바뀝니다.
- `/ywr-harness:update` 가 자동 업데이트만 믿고 기다리라고 안내하지 않습니다. 환경 변수가 업데이트 확인을 껐거나, 갱신이 실패했거나, 확인이 돌기 전에 세션이 끝나면 설치가 아무 신호 없이 옛 버전에 머물 수 있습니다. 새 버전이 며칠째 보이지 않으면 이 명령을 직접 실행하세요. 업데이트 절차는 그대로입니다.
- 플러그인 `README.md` 의 클라우드 루프 설명을 고쳤습니다. `/ywr-harness:loop-start` 는 켜기와 끄기를 먼저 묻고 실행 간격은 묻지 않습니다. 새 루프 PR 이 열리면 다음 실행이 시작됩니다. 큐가 끝나면 댓글 하나를 남기고, 스킬은 알림을 따로 보내지 않습니다 (ywr-harness ADR 0285).
- `scripts/harness/harness_retro.mjs` 의 주석 두 줄이 바뀌어, `/ywr-harness:harness-init` 을 다시 실행하기 전까지 세션 시작 때 갱신 안내가 나올 수 있습니다. 주석만 다르므로 급하지 않습니다. 꺼져 있는 검사의 목록은 슬라이스 마감이 아니라, PR 이 아닌 CI 실행에서 게이트 작업이 돌 때 그 로그에 나옵니다. PR 에서 이미 전체 검사를 통과한 커밋을 그대로 올린 푸시는 게이트 작업을 건너뛰므로 목록이 나오지 않습니다. CI 생략 표시가 있는 푸시와 기본 브랜치가 `main` 이나 `master` 가 아닌 저장소의 푸시도 마찬가지입니다. 그럴 때는 `node scripts/harness/harness_retro.mjs --coverage` 를 직접 실행하세요.

## v0.101.6 — 2026-12-16

- 슬라이스 마감 리뷰가 **이번 변경 전부터 있던 버그**를 다시 보고합니다 (ywr-harness ADR 0297). Claude Code 2.1.348 부터 `/code-review` 는 Opus 5.5 와 Fable 에서 `max` 미만일 때 사소한 지적(nit)과 기존 버그를 기본으로 숨깁니다. `/ywr-harness:slice-close` 와 `/ywr-harness:loop-run` 은 이제 리뷰를 `--include-pre-existing` 과 함께 부릅니다. 기존 버그는 전처럼 마감에서 고치거나, 읽어 보니 사실이 아니라고 기록합니다.
- 사소한 지적은 숨긴 채로 둡니다. 보안 문제이거나 `REVIEW.md` 규칙을 어긴 것이면 사소해도 계속 나옵니다. `CLAUDE.md` 규칙을 어긴 것은 사소한 지적으로 분류되어 숨겨질 수 있습니다. 그래서 아래처럼 리뷰 기준의 기본 위치도 바뀝니다.
- `/ywr-harness:harness-init` 이 **새 저장소**의 리뷰 기준을 루트 `REVIEW.md` 에 만듭니다 (ywr-harness ADR 0298). `CLAUDE.md` 에는 같은 번호의 짧은 규칙 목록(`## Invariants`)이 들어가고, `.harness.json` 의 `review.canon` 은 `REVIEW.md` 를 가리킵니다. 이미 `.harness.json` 이 있는 저장소에는 다시 실행해도 `REVIEW.md` 를 만들지 않습니다.
- **수동 조치:** `.harness.json` 의 `review.canon` 이 `CLAUDE.md` 인 저장소만 해당합니다. `/ywr-harness:harness-init` 을 실행하면 리뷰 기준을 루트 `REVIEW.md` 로 옮길지 한 번 묻습니다 (ywr-harness ADR 0299). 동의하면 `## Review canon` 섹션의 규칙과 주의점을 `REVIEW.md` 로 그대로 옮기고, `CLAUDE.md` 에는 규칙을 `## Invariants` 로 남기고, `review.canon` 을 바꿉니다. 동의하지 않으면 아무것도 옮기지 않습니다. 자동으로 나눌 수 없는 모양이면 이유를 알려 주고 멈춥니다. 옮긴 `REVIEW.md` 는 기본 브랜치에 올라간 뒤부터 리뷰에 적용됩니다.
- 리뷰 기준 파일을 `CLAUDE.md` 가 import 하지 않을 때 나오는 세션 시작 안내는 이제 옮길 곳으로 루트 `REVIEW.md` 만 권합니다. 예전에는 `CLAUDE.md` 의 `## Review canon` 섹션도 함께 권했습니다. import 줄을 추가하는 방법은 그대로 쓸 수 있습니다. Windows 에서 `review.canon` 이 `review.md` 처럼 대소문자만 다르면 같은 파일을 지우라고 안내하던 버그도 고쳤습니다.
- 이전 버전의 수동 조치 안내 여섯 개를 바로잡았습니다. 다섯 개는 저장소 파일을 바꾸는 명령을 `/ywr-harness:update` 로 잘못 적었습니다. 그 명령은 플러그인만 갱신하고, 저장소 파일은 `/ywr-harness:harness-init` 이 바꿉니다. 나머지 하나는 v0.101.0 에서 지운 상태바 설치 스크립트를 실행하라고 안내했습니다.
- `--include-pre-existing` 플래그는 Claude Code 2.1.339 이상에서 동작합니다. 그보다 낮은 버전은 플래그를 리뷰 대상으로 잘못 읽을 수 있으니 Claude Code 를 최신으로 유지하세요.

## v0.101.5 — 2026-12-15

- `docs/check_docs.mjs` 가 문서의 제어 문자를 그대로 터미널에 찍지 않습니다 (dist #22). 예전에는 비 ASCII 문자만 이스케이프해서, spec 이나 ADR 의 제목, 문장 일부, placeholder, 파일 경로에 숨은 ESC 같은 제어 문자가 그대로 출력됐습니다. 그런 문자는 앞의 판정 줄을 덮어쓰거나 가짜 OK 줄을 만들거나 창 제목을 바꿀 수 있었습니다. 이제 각 제어 문자(C0 · C1)와 DEL 은 `\x1b` 처럼 찍힙니다. 탭도 `\x09` 로 찍힙니다. 종료 코드는 그대로입니다. 문서 빌드(`node docs/build.mjs`)가 찍는 줄과 거부 메시지도 같은 규칙을 따르고, `--check` 모드에서는 빌드가 찍는 모든 줄이 ASCII 입니다.
- 백슬래시는 그대로 찍힙니다. 그래서 문서에 글자 그대로 `\x1b` 라고 쓴 부분은 이스케이프된 ESC 와 똑같이 보입니다. 판정 줄은 여전히 파일과 줄 번호를 알려 줍니다.
- STE-lite 게이트가 `ste` 로 시작하는 알 수 없는 `docs` 키를 대소문자와 상관없이 알려 줍니다. 예를 들어 `STE_LITE` 도 이제 `WARN` 줄을 받습니다.
- **수동 조치:** 이 버전 이상의 플러그인이 로드된 세션에서 `/ywr-harness:harness-init` 을 실행하고 결과를 커밋하세요. `docs/check_docs.mjs` 와 `docs/build_docs.mjs` 가 새 템플릿으로 바뀝니다. 이 파일을 손으로 고친 저장소는 그 수정이 새 템플릿으로 대체됩니다.

## v0.101.4 — 2026-12-10

- 하네스의 최소 Node 버전이 24.22.3 에서 **24.24.0** 으로 올라갔습니다 (ywr-harness ADR 0295). 24.24.0 은 TLS · HTTP/2 · HTTPS 취약점 16건과 OpenSSL 3.5.10 을 담은 보안 릴리스입니다. 세션을 시작할 때 `node --version` 이 24.24.0 보다 낮으면 프롬프트 위의 안내 띠가 버전과 `/ywr-harness:setup` 을 알려 줍니다. 기능은 막히지 않습니다. Windows 에서는 `/ywr-harness:setup` 이 `winget` 으로 Node LTS 를 설치합니다.
- 클라우드 세션은 Claude 클라우드 기본 이미지에 Node 24.24.0 이상이 들어올 때까지 Node 24.22.3 으로 돕니다. 그동안 클라우드 세션마다 같은 안내 띠가 뜨는 것은 예상된 동작이며, 아무것도 막지 않고 조치할 것도 없습니다.
- **수동 조치:** 이 버전 이상의 플러그인이 로드된 세션에서 `/ywr-harness:harness-init` 을 실행하고 결과를 커밋하세요. CI 워크플로가 하네스 스크립트용 Node 를 `24.22.3` 대신 `24.24.0` 으로 설치하게 바뀝니다.

## v0.101.3 — 2026-12-10

- `/ywr-harness:slice-close` 가 리뷰 답변에서 `REVIEW.md` 를 따랐는지 읽습니다 (ywr-harness ADR 0294). 클라우드 세션에서는 게이트 에미터가 `(read by /code-review from origin/HEAD)` 를 인쇄해도 `/code-review` 가 "REVIEW.md wasn't followed" 라고 답할 수 있습니다. 그 경우 close 기록에 그 줄을 인용하고 "리뷰가 canon 없이 돌았다"고 적으며, ready report 에서 알립니다. close 는 그대로 진행됩니다.
- scaffold 가 새로 놓는 `docs/prompts/review-start.md` 와 `docs/prompts/ready-report.md` 에도 같은 규칙이 각각 한 항목으로 추가됩니다. 이미 scaffold 된 저장소의 사본은 바뀌지 않으며, 규칙은 `/ywr-harness:slice-close` 가 직접 적용합니다.

## v0.101.2 — 2026-12-09

- 멤버에게 보이는 변화는 없습니다. 에이전트 모델 경고 훅(`hooks/agent-model-warn.mjs`)의 주석 한 줄을 보강했습니다. effort 경고가 모델을 읽지 않는다는 점과, Haiku 4.5 는 effort 를 받지 않고 Haiku 5.5 는 받는다는 점을 적었습니다. 훅의 동작은 그대로입니다.

## v0.101.1 — 2026-12-07

- 멤버에게 보이는 변화는 없습니다. 플러그인 자체 검사(`hooks/prerequisites.selftest.mjs`)의 Node 버전 고정 확인이 더 엄격해졌습니다. 따옴표로 감싼 `uses` 값도 `setup-node` 단계로 읽고, 단계의 `env:` 아래 `node-version` 은 고정값으로 세지 않으며, `node-version-file` 단계 앞에 `id: node` 단계가 있는지 확인합니다.

## v0.101.0 — 2026-12-04

- 상태바를 더 이상 설치하지 않습니다. 조직 관리 설정이 모든 멤버에게 상태바를 적용합니다. 관리자가 새 설정을 반영한 뒤 시작하는 세션부터 적용됩니다. 상태바는 설치된 플러그인의 `statusline/harness-statusline.js` 를 직접 찾아 실행하므로, 플러그인이 업데이트되면 상태바도 함께 바뀝니다. 예전처럼 설치본이 옛 버전으로 남지 않습니다.
- `statusline/install.mjs` 를 지웠습니다. 예전에 설치하면서 `settings.json` 에 들어간 `statusLine` 값은 이제 쓰이지 않습니다. 지우지 않아도 됩니다.
- 조직 상태바가 개인 상태바보다 우선합니다. 직접 만든 상태바를 쓰고 있었다면 조직 상태바로 바뀝니다. 멤버가 상태바를 끌 수도 없습니다. 상태바 때문에 세션이 멈추는 것으로 보이면 하네스 관리자에게 알려 주세요. 관리자가 조직 전체에서 상태바를 끌 수 있습니다.
- 상태바를 그리려면 PATH 에 `node` 가 있어야 합니다. 클라우드 세션에서는 상태바 명령이 파일을 읽지 않고 바로 끝납니다.

## v0.100.5 — 2026-12-04

- 상태바의 컨텍스트 표시가 바뀌었습니다. Claude Code 2.1.336 부터 컨텍스트 퍼센트는 모델 창(1M)이 아니라 auto-compact 창(조직 설정 400K)에 대한 비율입니다. 그런데 상태바는 그 뒤에 모델 창을 붙여 `ctx 41%/1M` 처럼 보여 줬습니다. 실제로는 400K 의 41%, 약 164K 토큰입니다. 이제 상태바는 auto-compact 창을 계산해 `ctx 41%/400k` 처럼 보여 줍니다. 창 크기는 퍼센트가 20% 이상일 때만 붙고, 반올림 때문에 `390k` 나 `410k` 로 보일 수 있습니다. 2.1.336 이전 Claude Code 에서는 예전처럼 `/1M` 을 붙입니다.
- 클라우드 세션의 `/ywr-harness:slice-close` 는 close 중에 SessionStart 알림이 요청한 push 를 보내도 됩니다. 예전 문구는 close 중에 마지막 알림 외의 push 를 모두 막아서, 알림의 요청과 부딪혔습니다.
- 이 버전의 상태바 설치본은 플러그인 업데이트로 바뀌지 않았습니다. v0.101.0 부터는 조직 관리 설정이 상태바를 적용하므로 할 일은 없습니다.

## v0.100.4 — 2026-12-04

- seed `docs/prompts/review-start.md` 가 리뷰 canon 상태를 기록하는 기준이 바뀌었습니다. 예전 문구는 게이트 에미터의 `review canon:` 줄이 `NOT IMPORTED` 이면 "리뷰가 canon 없이 돌았다"고 기록하라고 했습니다. v0.97.0 부터의 문구는 `NOT ON origin/HEAD`, `NO origin/HEAD` 도 같이 적었습니다. 그런데 `/ywr-harness:slice-close` 는 이 세 상태에서 리뷰 전에 import 를 추가하고 에미터를 다시 돌립니다. 그래서 canon 을 읽은 리뷰가 "없이 돌았다"고 기록될 수 있었습니다. 새 문구는 리뷰 직전에 에미터가 마지막으로 찍은 줄을 기록하라고 합니다. 그 줄이 `NOT FOUND` 이거나 import 단계 뒤에도 세 상태 중 하나로 남아 있을 때만 "없이 돌았다"고 기록합니다.
- **수동 조치:** 저장소의 `docs/prompts/review-start.md` 가 예전 문구를 담고 있으면 직접 고치세요. `/ywr-harness:harness-init` 은 seed 파일을 덮어쓰지 않습니다. 현재 문구는 설치된 플러그인의 `skills/harness-init/templates/docs/prompts/review-start.md` 에 있습니다. 고칠 때까지 세션을 시작할 때마다 scaffold 안내가 이 파일을 알립니다.

## v0.100.3 — 2026-12-04

- `/ywr-harness:auto` 가 켜져 있을 때 `.harness.json` 이나 선언된 stage prompt 파일의 편집이 거부되면, Claude 가 받는 거부 문구가 바뀌었습니다. 예전 문구는 "사람에게 물어보라"고만 해서, 아무도 없는 클라우드 루프 실행에서도 답을 기다릴 수 있었습니다. 새 문구는 파일을 그대로 두라고 하고, 스위치는 사람이 `/ywr-harness:auto off` 로만 끌 수 있다고 알립니다. subagent 는 막힌 변경을 자신을 부른 쪽에 보고하고, 사람이 있는 메인 세션에서는 그 명령이 필요하다고 사람에게 말하고, 무인 실행에서는 기다리지 말고 막힌 변경을 보고하라고 말합니다. 막는 범위는 그대로입니다. 멤버가 할 일은 없습니다.

## v0.100.2 — 2026-12-03

- 하네스 자체 테스트만 바뀌었습니다. 멤버가 할 일은 없습니다. CI 템플릿(`harness-gates.yml`)이 `actions/setup-node` 에 넘기는 `node-version` 값이 하네스가 요구하는 최소 Node 버전과 같은지 테스트가 확인합니다. 둘 중 하나만 바뀌면 테스트가 실패합니다.

## v0.100.1 — 2026-12-03

- 하네스 CI 템플릿(`.github/workflows/harness-gates.yml`)의 `actions/setup-node` 고정 버전을 v7.1.0에서 v7.2.0으로 올렸습니다. 같은 v7 안의 갱신입니다.
- **수동 조치:** 이 버전 이상의 플러그인이 로드된 세션에서 `/ywr-harness:harness-init` 을 실행하고 결과를 커밋하세요. 바뀐 `harness-gates.yml` 은 그때 저장소에 들어갑니다.

## v0.100.0 — 2026-12-03

- `/ywr-harness:auto` 의 side check 를 없앴습니다 (ywr-harness ADR 0289). `.harness.json` 의 `decision_prompts` 항목에 `"check": true` 를 적으면 stage 마다 모델을 한 번 더 불러 그 답을 prompt 옆에 붙이던 기능입니다. 그 호출은 대화를 읽지 못하고 prompt 파일과 stage 데이터(리뷰 수준 한 줄이나 `--tree` 한 줄)만 읽어서 판단할 거리가 없었습니다. 이제 stage 는 선언한 prompt 만 넣고 모델을 부르지 않습니다. 멤버가 할 일은 없습니다. 남아 있는 `"check": true` 는 무시되고, `/ywr-harness:auto status` 와 `/ywr-harness:loop-start` 가 그 줄을 알려 줍니다. 지워도 되고 그대로 두어도 됩니다. 단계 기록(`auto-stages.jsonl`)의 새 줄에는 `check` 필드가 없고, 예전 줄은 그대로 읽힙니다.
- 하네스 자체 테스트만 바뀌었습니다. 멤버가 할 일은 없습니다. 클라우드 루프 실행(`/ywr-harness:loop-run`)이 브랜치 이름을 검사하는 정규식과 `.harness.json` 의 `loop.base` 를 검사하는 규칙이 같은 이름을 받아들이는지 테스트가 확인합니다. 둘 중 하나만 바뀌면 테스트가 실패합니다.

## v0.99.6 — 2026-12-03

- **수동 조치:** 이미 스캐폴드한 저장소에서 클라우드 루프를 쓰려면 `.harness.json` 에 `"loop": { "base": "main", "landing": "merge", "docs_only_skip_ci": false, "depth_cap": 3 }` 키를 추가하세요. `base` 는 저장소의 기본 브랜치여야 하므로 `main` 이 아니면 바꿉니다. 그리고 `handoff` 에 인계 파일 경로(예: `"handoff": "docs/handoff.md"`)를 적고, 그 파일에 `## Open items` 섹션을 만드세요. 항목은 `- **O<n>** <할 일>. Trigger: <언제>.` 형식이고, 다음 번호는 `Next ID: O<n>` 줄에 적습니다. 빠진 것이 있으면 `/ywr-harness:loop-start` 가 멈추고 추가할 내용을 그대로 보여 줍니다.
- 새 저장소에서 `/ywr-harness:harness-init` 를 처음 실행하면 `docs/handoff.md` 와 `.harness.json` 의 `loop` 키가 함께 만들어집니다 (ywr-harness ADR 0287). `handoff` 는 `docs/handoff.md` 를 가리키고, 이 파일에는 `## Current state` 와 `## Open items` 섹션이 있습니다. 그래서 새 저장소는 손으로 고치지 않고 `/ywr-harness:loop-start` 를 쓸 수 있습니다. `loop` 키를 선언해도 아무것도 시작되지 않으며, 사람이 `/ywr-harness:loop-start` 를 입력해야 시작됩니다.
- `.harness.json` 이 이미 있는 저장소에서 다시 실행하면 `docs/handoff.md` 를 만들지 않습니다. 그 저장소가 인계 파일을 다른 곳에 둘 수 있기 때문입니다. 루프는 여전히 `gh` 로그인과 Claude GitHub App 설치가 필요하고, 기본 `base: main` 은 기본 브랜치가 다른 저장소에서는 맞지 않습니다.
- `/ywr-harness:loop-start` 는 `loop` 키가 없거나 `handoff` 가 비어 있으면 멈추고 추가할 내용을 그대로 출력합니다. 인계 파일이 없거나, `## Open items` 섹션이 없거나, 섹션에 항목이 없으면 큐가 비었다고 보고 on/off 선택 전에 멈추며 섹션 형태를 출력합니다. 큐가 비어도 기존 루프 트리거가 있으면 off 만 고를 수 있어, 끄거나 열린 PR 스택을 착륙할 수 있습니다. 트리거 조회는 읽기만 하므로 큐가 없는 저장소에는 트리거가 만들어지지 않습니다.

## v0.99.5 — 2026-12-03

- **수동 조치:** 클라우드 루프를 쓰는 저장소는 `/ywr-harness:loop-start` 를 다시 실행해 주세요. 트리거가 매시간 cron 대신 새 루프 PR 이벤트로 실행되도록 바뀝니다. 다시 실행하기 전까지는 기존 트리거가 예전처럼 매시간 돕니다.
- 클라우드 루프가 시계 대신 이벤트로 돕니다 (ywr-harness ADR 0285). 루프 PR(`claude/loop-run-*`)이 열리면 GitHub 트리거가 다음 실행을 시작합니다. `/ywr-harness:loop-start` 는 간격 대신 on/off 를 묻고, 트리거를 쓴 직후 첫 실행을 시작합니다. 스택이 depth cap 에 닿으면 실행 한 번이 알림 한 번을 보내고, 그 뒤로는 착륙한 다음 `/ywr-harness:loop-start` 로 다시 시작할 때까지 실행이 없습니다. 지금까지는 스택이 찬 동안 매시간 실행과 알림이 반복됐습니다.
- 큐 끝 요약은 PR 댓글로만 남기고 별도 push 는 보내지 않습니다. 실행이 끝날 때 호스트가 요약 첫 문장을 휴대폰으로 보내기 때문입니다. 그래서 요약 첫 문장에 멈춘 이유와 PR 번호가 들어갑니다. 요약에는 `/ywr-harness:auto` 단계 기록(`auto-stages.jsonl`)도 모두 인용되어, 클라우드 실행에서 side check 가 돌았는지 남습니다. `done` 으로 끝난 실행마다 오는 호스트 알림 한 번은 끌 수 있는 설정이 없어서 그대로 남습니다.
- 문서 빌더의 `--customer` 모드(`docs/customer.html`)에 빌드 테스트가 생겨, `audience: customer` 문서만 들어가고 결정자와 구현 경로가 빠지는지, 고객 문서가 하나도 없으면 파일 없이 멈추는지를 검사합니다.

## v0.99.4 — 2026-12-02

- 클라우드 루프 실행(`/ywr-harness:loop-run`)이 `/ywr-harness:auto` 스위치 상태를 첫 메시지 글자가 아니라 스위치 파일(`git rev-parse --git-path ywr-harness/auto.json`)에서 읽습니다 (ywr-harness ADR 0284). 실측에서 트리거의 첫 메시지 `/ywr-harness:auto on` 은 모델에게 인자가 빈 명령 블록으로 보였고, 그래서 0.99.3 의 "정확히 같은 문자열" 판정은 스위치를 켠 실행을 모두 첫 단계에서 멈추게 할 수 있었습니다. 이제 첫 단계는 평문과 명령 블록 두 형태를 다 받아들이고, 큐 블록은 그대로 요구합니다.
- 루프 실행은 오래된 스캐폴드 스탬프의 수동 조치 같은 훅 알림 push(ywr-harness ADR 0255)를 다음 commit 전에 한 번 보냅니다. 실행이 멈출 때마다 push 하라는 알림은 지금처럼 루프의 push 규칙을 따릅니다.
- `/ywr-harness:loop-start` 에서 off 를 고르면 트리거를 먼저 끈 다음, 열린 루프 PR 스택을 보여 주고 착륙할지 묻습니다. 착륙이 끝나면 큐를 묻지 않고 끝납니다. 지금까지는 off 를 고르면 착륙 전에 끝났습니다.

## v0.99.3 — 2026-12-02

- 클라우드 루프 실행에서도 `/ywr-harness:auto` 의 stage 프롬프트와 side check 가 동작합니다 (ywr-harness ADR 0283). `/ywr-harness:loop-start` 는 `.harness.json` 에 `decision_prompts` stage 가 선언된 저장소에서, 각 실행이 스위치를 켤지 묻습니다(권장: 예). 예를 고르면 트리거가 첫 메시지로 `/ywr-harness:auto on` 을 보내고, 호스트는 이를 직접 입력한 명령처럼 실행합니다. 트리거 텍스트는 루프가 고칠 수 없으므로, 사람이 입력한 명령과 같은 신뢰로 다룹니다. side check 한 번은 약 3초가 걸리고 트리거 주인 계정에 청구됩니다. 스위치가 켜진 실행은 `.harness.json` 과 선언된 프롬프트 파일을 고치지 않으며, 그 변경이 필요한 항목은 `failure` 로 멈춥니다. 앞선 루프 PR 이 이 파일들을 바꿨다면 그 실행의 stage 는 보류되고, 실행 요약이 보류된 stage 를 알립니다.
- **수동 조치:** 이미 루프를 쓰는 저장소는 `/ywr-harness:loop-start` 를 다시 실행해야 트리거에 이 메시지가 들어갑니다.

## v0.99.2 — 2026-12-02

- 위임 에이전트 `ywr-harness:worker` 의 설명문에서 `(Opus included)` 를 지웠습니다 (ywr-harness ADR 0282). 이 괄호는 예전에 Opus 세션이 쓰던 별도 에이전트 `worker-opus` 와 비교하는 문구였고, 그 에이전트는 v0.60.0 에서 없어졌습니다. 설명문은 이제 "every session model" 만 말합니다. `worker` 는 그대로 모든 세션 모델에서 sonnet · effort high 로 돌고, 멤버가 할 일은 없습니다.
- `/ywr-harness:auto` 의 side check 가 텍스트 없는 답을 받으면 이제 stage 기록(`auto-stages.jsonl`)에 `none` 으로 남깁니다 (ywr-harness spec 0006 §3.7). 지금까지는 같은 경우를 `timeout` 으로 남겨, 시간 초과나 실패한 호출과 구별되지 않았습니다. side check 의 출력 상한 1024 는 그대로입니다. 측정에서 긴 답은 상한에 2048 을 더한 3072 토큰에서 잘렸고, side check 답은 230–548 토큰으로 상한에 닿지 않았습니다.

## v0.99.1 — 2026-12-02

- `.harness.json` 의 맨 위, `docs`, `verify`, `review`, `retro`, `groups` 항목에 하네스가 모르는 키가 있으면 이제 경고를 냅니다. `loop`, `artifacts`, `review.derived` 는 전부터 경고했습니다 (ywr-harness spec 0007 §3.1). 예를 들어 `review.critcal` 처럼 철자가 틀린 키는 지금까지 아무 말 없이 무시되어 critical 목록이 비었습니다. 이제 게이트 에미터가 `review: unknown key 'critcal' ignored (known: …)` 줄을 인쇄합니다. `docs.ste_lite` 처럼 STE-lite 모드 키의 철자가 틀리면 `docs/check_docs.mjs` 도 그 경고를 인쇄합니다. `//` 로 시작하는 주석 키는 그대로 조용합니다. 경고만 늘었고 읽는 값은 바뀌지 않습니다.
- 클라우드 세션의 `/ywr-harness:slice-close` 는 `origin/<기본 브랜치>` 를 새로 받은 뒤 리뷰 기준을 확인합니다 (ywr-harness ADR 0281). `git merge-base HEAD origin/<기본 브랜치>` 가 공통 조상을 찾지 못하면(shallow 클론에서 흔합니다), `git fetch --deepen=200 origin +refs/heads/<기본 브랜치>:refs/remotes/origin/<기본 브랜치>` 를 한 번만 실행하고 merge base 를 다시 찾습니다. 지금까지는 shallow 클론에서 `/code-review` 의 기준 diff 가 실패할 수 있다고 기록만 했습니다. 전체 unshallow 는 하지 않으며, 200 커밋 안에서도 기준을 못 찾으면 전처럼 기준을 쓸 수 없다고 기록하고 알립니다. 로컬 세션은 달라지지 않습니다.

## v0.99.0 — 2026-12-02

- 새 스킬 `/ywr-harness:loop-start` 로 저장소의 클라우드 루프를 시작하고, 바꾸고, 끕니다 (ywr-harness ADR 0278, ywr-harness ADR 0280). `.harness.json` 에 `loop` 키가 있는 저장소에서 직접 입력하세요. 열린 루프 풀 리퀘스트가 있으면 먼저 확인을 받고 착지시킨 뒤, handoff 의 open item 중 루프에 맡길 항목과 순서, 실행 간격(1·2·4·12시간, 직접 쓴 cron, 끄기)을 묻고, 본인 claude.ai 계정의 트리거 `ywr-harness loop · <owner>/<repo>` 를 만들거나 고칩니다. 큐는 트리거 프롬프트에 들어가므로 요청에 커밋이 필요 없습니다. 새 트리거를 만들 때는 클라우드 환경 ID 가 필요하고, 실행 비용은 트리거 주인 계정에 청구됩니다.
- 플러그인이 이제 `scripts/ci-wait.mjs` 를 함께 배포합니다. 한 커밋의 GitHub Actions 런이 모두 끝날 때까지 기다린 뒤 결과를 한 줄과 종료 코드로 알려 주는 스크립트이며, `/ywr-harness:loop-start` 의 바탕이 됩니다 (ywr-harness ADR 0278). 저장소에는 복사본이 들어가지 않습니다. 실행할 때는 자기 저장소의 작업 폴더에 머문 채 플러그인 경로로 시작합니다(예: `node <플러그인 경로>/scripts/ci-wait.mjs`). 스크립트가 현재 폴더의 커밋과 저장소를 읽기 때문에, 플러그인 폴더로 이동해서 실행하면 엉뚱한 커밋을 기다립니다.
- `.harness.json` 에 선택 키 `loop` 가 생겼습니다 (ywr-harness ADR 0279). `base`(루프 풀 리퀘스트의 대상 브랜치, 기본 `main`), `landing`(`ff-push` 또는 `merge`, 기본 `merge`), `docs_only_skip_ci`(`true` 또는 `false`, 기본 `false`), `depth_cap`(한 번에 쌓아 둘 수 있는 열린 루프 풀 리퀘스트 수, 1 이상 10 이하 정수, 기본 3)를 적을 수 있습니다. 잘못된 값은 경고를 내고 그 필드만 기본값으로 읽습니다. 키가 없으면 루프를 선언하지 않은 저장소입니다.
- 루프 한 번의 실행 절차가 스킬 `/ywr-harness:loop-run` 으로 배포됩니다. 이 스킬은 루프 트리거의 프롬프트가 부를 때만 쓰는 스킬이라, 직접 부르지 마세요. 큐가 없는 세션에서 부르면 첫 단계에서 멈춥니다. 큐 끝의 요약 댓글은 저장소 협업자(소유자, 멤버, collaborator)가 쓴 것만 "이미 보냄"으로 셉니다 (ywr-harness ADR 0280).

## v0.98.1 — 2026-12-02

- CI 워크플로 `harness-gates.yml` 의 중복 실행 방지(`dedupe`)가 이제 같은 커밋의 **pull request 런만** 인정합니다 (ywr-harness ADR 0277). 지금까지는 수동 실행(`workflow_dispatch`) 런도 인정했는데, 그 런의 시크릿 스캔은 검사할 커밋 범위가 없습니다. 그래서 그 커밋으로 `main` 을 fast-forward 하면 push 런의 게이트와 시크릿 스캔이 건너뛰어져, 어느 CI 런도 그 커밋들을 스캔하지 않았습니다. 런 목록은 이제 모든 페이지를 읽고, 게이트를 건너뛸 때는 근거가 된 런 번호를 런 요약에 `notice` 로 남깁니다.
- `.harness.json` 의 `handoff` 가 공백뿐이면 이제 경고를 내고, 게이트 에미터는 `handoff: none declared` 대신 `handoff: rejected` 줄을 인쇄합니다 (ywr-harness ADR 0251).
- **수동 조치:** 이 버전 이상의 플러그인이 로드된 세션에서 `/ywr-harness:harness-init` 을 실행하고 결과를 커밋하세요. 바뀐 `harness-gates.yml` 과 `scripts/harness/harness_config.mjs` 는 그때 저장소에 들어갑니다.
- `.harness.json` 의 주석(`//runner` 등)에 아직 `pwsh` 가 보이면, v0.93.0 에서 없어진 runner 입니다. `harness-init` 은 이 파일을 덮어쓰지 않으니 주석을 직접 고치세요.

## v0.98.0 — 2026-12-02

- 하네스의 최소 Node 버전이 22.0 에서 **24.22.3** 으로 올라갔습니다 (ywr-harness ADR 0275). 세션을 시작할 때 `node --version` 이 24.22.3 보다 낮으면 프롬프트 위의 안내 띠가 버전과 `/ywr-harness:setup` 을 알려 줍니다. Windows 에서는 `/ywr-harness:setup` 이 `winget` 으로 Node LTS 를 설치합니다. 하네스의 CI 와 클라우드 환경은 모두 Node 24.22.3 에서 돕니다.
- **수동 조치:** 이 버전 이상의 플러그인이 로드된 세션에서 `/ywr-harness:harness-init` 을 실행하고 결과를 커밋하세요. CI 워크플로가 하네스 스크립트용 Node 를 `22` 대신 `24.22.3` 으로 설치하게 바뀝니다. 그 전까지 저장소의 CI 는 최소 버전보다 낮은 Node 22 로 하네스를 돌립니다.
- `/ywr-harness:slice-close` 가 `CLAUDE.md` 에 붙이는 `## Review canon` 섹션의 첫 문장을 고쳤습니다. 리뷰가 canon 을 import 로만 읽는다고 했지만, import 가 없어도 기본 브랜치의 root `REVIEW.md` 는 읽습니다 (ywr-harness ADR 0274). 이미 붙은 섹션은 바뀌지 않으며, 그대로 써도 됩니다.
- scaffold 가 새로 놓는 `docs/prompts/review-start.md` 는 게이트 에미터의 `review canon:` 줄이 `NO HEADING` 일 때 "리뷰가 canon 없이 돌았을 수 있다"고 기록하게 합니다. 지금까지는 "canon 없이 돌았다"고 단정했고, `/ywr-harness:slice-close` 와 문구가 달랐습니다. `harness-init` 은 이미 있는 사본을 덮어쓰지 않으니, 맞추려면 그 줄을 직접 고치세요.

## v0.97.0 — 2026-12-02

- Claude Code 2.1.333 부터 로컬 `/code-review` 는 기본 브랜치(`origin/HEAD` 가 가리키는 커밋)의 root `REVIEW.md` 를 스스로 읽습니다. 그래서 review canon 이 root `REVIEW.md` 이면 이제 `CLAUDE.md` 의 `@REVIEW.md` import 가 필요 없습니다. 세션 시작 훅은 그 경우 import 누락을 더 이상 알리지 않습니다 (ywr-harness ADR 0274).
- 게이트 에미터의 `review canon:` 줄이 root `REVIEW.md` 에 대해 세 상태를 알립니다: `read by /code-review from origin/HEAD`(기본 브랜치에 있음), `NOT ON origin/HEAD`(아직 기본 브랜치에 없음, 올라간 뒤부터 리뷰가 읽음), `NO origin/HEAD`(git 이 기본 브랜치를 모름). 뒤의 두 경우 리뷰는 스스로 `REVIEW.md` 를 읽지 않으므로, `/ywr-harness:slice-close` 가 리뷰 전에 `CLAUDE.md` 에 `@REVIEW.md` import 를 추가합니다(지금까지와 같은 동작). 기본 브랜치를 모르는 경우는 저장소에서 `git remote set-head origin --auto` 를 직접 실행하면 기록됩니다.
- 작업 트리에서 고친 `REVIEW.md` 는 리뷰 대상 코드로 읽히고, 규칙으로는 기본 브랜치에 올라간 뒤부터 적용됩니다. `/ywr-harness:slice-close` 는 그 사실을 종료 기록에 남깁니다.
- `/ywr-harness:harness-init` 은 예전 scaffold 가 남긴 root `REVIEW.md` 를 무조건 지우라고 안내하지 않고, 두 방법 중 하나를 고르게 안내합니다. 하나는 root `REVIEW.md` 를 canon 으로 두고 `CLAUDE.md` 의 `## Review canon` 섹션을 지우는 방법입니다(기본 브랜치를 git 이 알아야 하며, `git remote set-head origin --auto` 로 기록합니다). 다른 하나는 내용을 그 섹션으로 옮기고 `REVIEW.md` 를 지우는 방법입니다.

## v0.96.2 — 2026-12-01

- scaffold 가 새로 놓는 `docs/prompts/ready-report.md` 에서, 열린 owner 질문을 AskUserQuestion 으로 묻는다는 규칙이 두 줄에 겹쳐 있던 것을 한 줄로 합쳤습니다. 규칙은 그대로입니다. 이미 scaffold 된 저장소의 사본은 바뀌지 않으며, 그대로 써도 됩니다.

## v0.96.1 — 2026-12-01

- 클라우드 세션에서 git 훅 연결 훅(`session-start-githooks-nudge`)이, 이 클론의 `--local` 값은 없고 다른 범위(전역 설정 등)만 `core.hooksPath=.githooks` 를 설정한 경우에도 이제 클론을 직접 연결합니다(`core.fileMode=false`, 훅 파일 실행 권한, `--local core.hooksPath=.githooks`). 조직 관리 설정의 SessionStart 훅과 같은 동작입니다. 다른 범위의 그 밖의 값은 지금처럼 바꾸지 않고 이름만 알립니다 (ywr-harness ADR 0271).

## v0.96.0 — 2026-12-01

- 클라우드 세션에서 `/ywr-harness:slice-close` 가 끝날 때, 종료 커밋과 브랜치 push 와 종료 보고 뒤에 휴대폰 푸시(`PushNotification`)를 한 번 보냅니다. 종료 도중에는 푸시를 보내지 않습니다. 전에는 세션이 종료를 직접 부를 때도 준비 보고 시점에 푸시를 보내서, verify 가 돌기 전에 "준비됨" 푸시가 갈 수 있었습니다 (ywr-harness ADR 0268).
- 푸시 시점의 나머지 규칙(완료된 준비 보고의 정의 포함)은 조직 관리 설정의 SessionStart 훅이 클라우드 세션에 말합니다. 그 문구는 하네스 관리자가 관리 설정을 다시 붙여 넣은 뒤에 바뀝니다.

## v0.95.0 — 2026-12-01

- scaffold 가 배치하는 CI `harness-gates.yml` 에서, 기본 브랜치(`main` 등)를 겨냥한 pull request 런이 이제 변경 범위가 아니라 저장소 전체 트리를 감사합니다(`--all`). 그 PR 런은 이제 범위 밖의 파일도 검사하므로, 그룹이 청구하지 않은 파일(`ungrouped`)이나 아티팩트 규칙 위반이 PR 에서 바로 실패로 드러납니다. 다른 브랜치를 겨냥한 PR 은 지금처럼 변경 범위만 봅니다 (ywr-harness ADR 0267).
- 같은 워크플로의 `dedupe` 작업이 이제 전체 트리 감사를 통과한 런이 있을 때만 push 런의 게이트를 건너뜁니다. 전에는 변경 범위만 본 PR 런이나, 게이트를 건너뛰고 성공으로 끝난 런도 통과로 세어, PR 을 fast-forward 로 `main` 에 올리면 전체 트리 감사가 한 번도 돌지 않을 수 있었습니다. 런 마지막의 `Full-tree audit passed` 스텝이 그 표지입니다. 소비 저장소는 `/ywr-harness:harness-init` 을 다시 실행할 때 받습니다 (ywr-harness ADR 0267, dist #19).

## v0.94.0 — 2026-12-01

- 플러그인의 세션 시작 훅(`session-start-scaffold-refresh-nudge`)이 더 이상 slice 규칙(리뷰, 한 번만 도는 리뷰, 종료, handoff, Artifact), slice 노트 규칙, 클라우드 세션의 푸시 규칙을 말하지 않습니다. 같은 규칙은 조직 관리 설정의 SessionStart 훅이 모든 세션에서 말합니다. Claude Code 의 Projects 스레드는 플러그인의 SessionStart 훅을 돌리지 않아서, 플러그인이 말하던 규칙은 그 스레드에 닿지 않았습니다 (ywr-harness ADR 0266).
- 조직 관리 설정 밖에서 플러그인을 쓰는 사람은 이제 slice 규칙을 받지 않습니다. 하네스가 설치된 저장소에 drift 도, 낡은 seed 문구도, review canon import 누락도 없으면 이 훅은 아무것도 출력하지 않습니다. 이 세 가지 안내는 지금처럼 옵니다.
- seed `CLAUDE.md` 의 Working principles 첫 불릿이 이제 조직의 관리 SessionStart 훅이 규칙을 말한다고 적습니다. 이미 scaffold 된 저장소의 `CLAUDE.md` 는 바뀌지 않습니다. harness-init 은 seed 파일을 덮어쓰지 않습니다.
- 버전 안내 훅이 첫 안내를 "이 머신" 대신 "이 Claude Code 설정 디렉터리"의 첫 안내라고 말합니다. 안내 상태는 설정 디렉터리마다 따로 저장됩니다 (ywr-harness ADR 0136).

## v0.93.1 — 2026-12-01

- 플러그인 동작은 바뀌지 않았습니다. 플러그인 안의 테스트가 더 이상 Windows PowerShell 5.1 을 띄우지 않습니다. 잠긴 파일을 다루는 검사(`harness-init` 의 잠긴 seed 파일, 버전 안내 훅의 상태 파일 쓰기 재시도)는 이제 실제 잠금 대신 Node 에서 잠금 오류를 흉내 내며, Windows 뿐 아니라 모든 OS 에서 돕니다. 이제 하네스의 어떤 훅, 스크립트, 테스트도 PowerShell 을 띄우지 않습니다 (ywr-harness ADR 0264).

## v0.93.0 — 2026-12-01

- `.harness.json` 에서 고를 수 있는 runner 목록에서 `pwsh` 를 뺐습니다. 이제 목록은 `python-uv`, `python`, `poetry`, `node` 넷입니다. 플러그인은 더 이상 PowerShell 7 을 띄우지 않습니다. `pwsh` 를 선언한 script gate 는 경고와 함께 빠지고, artifact check 는 `artifact: VIOLATION` 으로 보고되며 실행되지 않고, `verify.runner` 가 `pwsh` 이면 경고와 함께 `python` 으로 바뀝니다. `.ps1` gate 나 verify 스크립트를 쓰는 저장소는 그 스크립트를 목록에 있는 runner(보통 `node` 의 `.mjs`)로 옮기고 `.harness.json` 의 `runner` 를 바꾸세요. 두 조직에서 `pwsh` 를 선언한 저장소는 `orcait-co/oexp` 하나였습니다 (ywr-harness ADR 0263).
- 클라우드 세션(`CLAUDE_CODE_REMOTE=true`)에서 githooks 연결을 끝까지 마쳤다는 안내는 더 이상 휴대폰 푸시로 오지 않고, Claude 의 컨텍스트에만 남습니다. 클라우드 클론은 세션마다 새로 만들어져서, 이 안내가 거의 모든 클라우드 세션에서 할 일 없는 푸시를 보냈습니다. 단계 실패, 실행 권한(chmod) 실패, UNKNOWN, 다른 범위의 `core.hooksPath` 값 안내는 지금처럼 푸시로 옵니다. 로컬 터미널 세션의 출력은 그대로입니다 (ywr-harness ADR 0262).
- 하네스가 설치된 저장소(`.harness.json` 과 `scripts/harness/` 가 있는 저장소)의 클라우드 세션은 시작할 때 푸시 규칙을 함께 받습니다. 세션 시작 훅이 drift 배너로 끝나면 이 규칙은 오지 않습니다. 슬라이스의 ready report 를 마치면 휴대폰 푸시를 한 번 보내고, 질문(`AskUserQuestion`)이 기다리는 동안에는 Claude 가 푸시를 따로 보내지 않습니다. 질문은 Claude Code 자체 푸시가 이미 휴대폰으로 알려서, 둘 다 보내면 한 질문에 휴대폰이 두 번 울렸습니다. auto 모드의 무인 loop 는 질문하지 않고 추천안을 고른 뒤 슬라이스 노트(없으면 close 기록)에 남기고, close 때 그 선택들을 handoff 의 open item 하나로 모읍니다. 클라우드 세션은 매번 새 설정 디렉터리로 시작해 개인 메모리를 읽지 못하므로, 이 규칙을 플러그인이 전달합니다 (ywr-harness ADR 0262).

## v0.92.0 — 2026-11-30

- Windows 의 질문 토스트(`question-notify` 훅)를 없앴습니다. 이제 기다리는 질문의 신호는 Claude Code 자체의 모바일 푸시 하나입니다. 조직 관리 설정이 `CLAUDE_CODE_DISABLE_NOTIFICATION_PRESENCE_CHECK` 를 `1` 로 두어, 터미널에 포커스가 있거나 키보드 입력이 있어도 푸시가 휴대폰으로 갑니다. 그래서 자리에 있을 때도 질문마다 휴대폰이 울립니다. 단, 입력한 직후 바로 나온 질문은 서버가 푸시를 보내지 않을 수 있습니다. 권한 확인 창이 뜰 때도 울립니다. auto 모드에서는 ask 규칙에 걸린 명령, 연속 차단 뒤의 확인 같은 일부 경우에만 확인 창이 뜨고, manual 모드에서는 확인 창마다 울립니다. Claude 가 스스로 판단해 보내는 푸시도 자리에서 받습니다. 개인 설정으로는 끌 수 없고, 휴대폰이나 앱의 알림 설정에서만 끌 수 있습니다. 클라우드 세션은 달라지지 않습니다 (ywr-harness ADR 0261, ywr-harness ADR 0257).
- 푸시를 받으려면 휴대폰에 Claude 앱(iOS 또는 Android)을 설치하고, Claude Code 와 같은 계정·같은 조직으로 로그인한 다음, 앱의 알림을 허용하세요. Claude Code 의 `/config` 에서 **Push when actions required** 와 **Push when Claude decides** 가 켜져 있는지 확인할 수 있습니다. 앱이 없으면 질문 신호는 터미널 화면뿐입니다. 저장소의 프로젝트 설정이나 로컬 설정에서 `remoteControlAtStartup` 을 `false` 로 두면 그 저장소에서는 푸시가 꺼집니다 (ywr-harness ADR 0261).

## v0.91.0 — 2026-11-30

- 기다리는 질문을 휴대폰으로도 받을 수 있습니다. 조직 관리 설정이 반영되면 Claude Code 자체의 모바일 푸시가 켜집니다: `inputNeededNotifEnabled`(질문·권한 요청 대기 시 푸시), `agentPushNotifEnabled`(Claude 가 판단해 푸시), `remoteControlAtStartup`(세션 시작 시 Remote Control 연결). 로컬 세션은 Remote Control 이 연결되어 있을 때만 푸시를 보내므로, 모든 세션이 시작할 때 Remote Control 에 연결됩니다. 연결된 세션은 본인 계정의 Claude 앱에만 보입니다. 푸시를 받으려면(선택) 휴대폰에 Claude 앱(iOS 또는 Android)을 설치하고, Claude Code 와 같은 계정·같은 조직으로 로그인한 다음, 앱의 알림을 허용하세요. Claude Code 는 터미널에 포커스가 있거나 최근에 키보드 입력이 있으면 푸시를 보내지 않으므로, 자리에 있을 때는 푸시가 오지 않을 수 있습니다. Windows 의 질문 토스트(`question-notify`)는 그대로 남습니다. 저장소의 프로젝트 설정이나 로컬 설정에서 `remoteControlAtStartup` 을 `false` 로 두면 그 저장소에서는 자동 연결과 푸시가 꺼집니다 (ywr-harness ADR 0257, ywr-harness ADR 0259).
- 클라우드 세션(`CLAUDE_CODE_REMOTE=true`)에서 세션 시작 훅의 안내를 Claude 가 채팅에 옮겨 적지 않고, 다음 커밋 전에(또는 하네스·설정에 대해 물을 때) 휴대폰 푸시 한 번으로 보냅니다. 채팅으로 옮긴 안내는 클라우드 화면에서 잘 읽히지 않았습니다. 푸시는 `[hook:githooks-nudge]` 같은 훅 표시로 시작하고, 안내에 있는 명령을 담으며, 한 줄 200자 안쪽입니다. 새 버전의 수동 조치 안내도 같은 방식으로 옵니다 (ywr-harness ADR 0253). 그 밖의 훅 안내(에이전트 호출 직전의 `agent-model-warn` 등)는 Claude 의 컨텍스트에만 남고 채팅이나 푸시로 전하지 않습니다. 로컬 터미널 세션의 출력은 그대로입니다 (ywr-harness ADR 0255).
- scaffold 가 배치하는 CI `harness-gates.yml` 에 `dedupe` 작업을 더했습니다. `main`/`master` 로의 push 런은 같은 커밋(SHA)에서 같은 워크플로가 이미 성공했으면 게이트 작업을 건너뜁니다. pull request 에서 통과한 커밋을 fast-forward 로 올리면 같은 게이트가 두 번 돌아 Actions 사용량을 두 배로 썼습니다. 조회가 실패하면 게이트를 그대로 실행합니다. 이 작업의 토큰 권한은 `actions: read` 뿐입니다. 소비 저장소는 `/ywr-harness:harness-init` 을 다시 실행할 때 받습니다 (ywr-harness ADR 0258).

## v0.90.1 — 2026-11-30

- `/ywr-harness:slice-close` 의 안내문이 gate emitter 출력의 한 부분을 `ungrouped:` 라는 라벨로 불렀지만, emitter 가 실제로 찍는 줄은 `ungrouped (N file(s) — ...` 입니다. 문구를 그대로 읽으면 "`ungrouped:` 줄이 없으니 gate 없이 지나간 파일도 없다"고 잘못 기록할 수 있었습니다. 안내문의 라벨을 실제 출력과 같은 `ungrouped (` 로 고쳤습니다. emitter 출력은 바뀌지 않았고, CI 와 pre-commit 훅의 파싱도 그대로입니다 (2026-11-30 prompt audit finding 1).

## v0.90.0 — 2026-11-30

- 클라우드 세션에서도 멤버가 직접 해야 할 조치를 놓치지 않도록 했습니다. 클라우드 세션에서는 버전 안내가 나오지 않아서(ywr-harness ADR 0247) 클라우드에서만 작업하는 멤버는 CHANGELOG 의 수동 조치 안내를 볼 수 없었습니다. 이제 플러그인의 `CHANGELOG.md` 에서 `- **수동 조치:** ` 로 시작하는 불릿이 수동 조치 표시입니다. 클라우드 세션(`CLAUDE_CODE_REMOTE=true`)에서 버전 안내 훅은 저장소의 `.harness-version` 스탬프보다 새롭고 로드된 버전보다 새롭지 않은 항목에서 이 불릿만 골라 안내합니다. 최대 3건을 버전과 함께 보여 주고 나머지는 건수로 알립니다. 안내는 다른 세션 시작 안내처럼 다음 커밋 전에, 또는 하네스에 대해 물을 때 Claude 가 전합니다 (ywr-harness ADR 0249). 훅은 아무 파일도 쓰지 않습니다 (ywr-harness ADR 0253).
- 스탬프는 `/ywr-harness:harness-init` 을 실행할 때만 바뀝니다. 조치를 직접 마쳐도 harness-init 을 다시 실행하기 전에는 클라우드 세션마다 같은 안내가 나옵니다. 스탬프가 없는 저장소와 로컬 PC 세션은 달라지지 않습니다. 이전 버전 항목에는 표시를 붙이지 않았습니다. v0.89.15 의 문장 수정은 scaffold-refresh 안내가 계속 알려 줍니다.

## v0.89.19 — 2026-11-30

- 클라우드 세션(`CLAUDE_CODE_REMOTE=true`)에서는 githooks-nudge 훅이 `.githooks/` 가 있고 `core.hooksPath` 가 비어 있는 클론을 직접 준비합니다. 순서대로 `core.fileMode` 를 `false` 로 설정하고, `.githooks/` 의 `pre-commit`·`pre-push`·`post-commit` 에 실행 권한을 더한 다음, `core.hooksPath` 를 `.githooks` 로 설정합니다. 클라우드 클론은 세션마다 새로 만들어지므로 덮어쓸 사용자 설정이 없고, 연결되지 않으면 pre-push secret scan 이 실행되지 않았습니다. 훅이 무엇을 설정했는지는 안내로 알립니다. Windows 에서는 git 이 훅을 sh 로 실행하므로 이 단계를 건너뜁니다. 실행 권한을 주지 못한 훅은 이름과 오류 코드를 알리고 그 훅은 실행되지 않는다고 말합니다. 설정 쓰기가 실패하면 그 단계 이름과 exit 코드, 그때까지 적용한 것을 알리고, 아직 적용하지 못한 단계만 명령으로 제안합니다. 다른 범위(global, system, worktree)가 `core.hooksPath` 를 이미 설정하고 있으면 아무것도 쓰지 않고 그 범위와 값을 알립니다. 값이 이미 있거나 다른 값이 들어 있는 클론, 로컬 세션, `true` 가 아닌 `CLAUDE_CODE_REMOTE` 값은 지금처럼 제안만 합니다 (ywr-harness ADR 0250).
- 이 변경으로 클라우드 세션에서는 pre-push secret scan 뿐 아니라 pre-commit 게이트도 실행됩니다. 게이트가 실패하면 클라우드에서 Claude 의 커밋이 막히고, 로컬과 마찬가지로 실패를 고친 뒤 다시 커밋해야 합니다. `--no-verify` 로 건너뛰지 마세요 (ywr-harness ADR 0250).
- git 은 실행 권한이 없는 훅 파일을 건너뜁니다. Windows 에서 scaffold 한 저장소는 훅을 100644 로 커밋하므로, 연결만으로는 클라우드 클론에서 훅이 실행되지 않았습니다. 그래서 위 훅이 실행 권한도 직접 더하고, 그 모드 변경이 `git status` 와 커밋에 나타나지 않도록 그 클론의 `core.fileMode` 를 `false` 로 둡니다. 부작용으로 그 클라우드 클론에서는 의도한 파일 모드 변경도 커밋에 담기지 않습니다. 커밋된 모드(100644) 자체는 고치지 않았고, 클라우드 세션마다 같은 작업을 반복합니다.
- githooks-nudge 안내가 연결되지 않은 클론의 비용을 "피드백 지연"이라고 적은 것은 틀렸습니다. CI 는 `main`/`master` push 와 pull request 에서만 돌므로, 다른 브랜치로 push 하면 pull request 를 열 때까지 CI 가 돌지 않고 그 안의 secret 이 검사 없이 원격에 올라갑니다. 안내가 이 사실을 말하도록 고쳤습니다.
- 클라우드 세션의 `/ywr-harness:slice-close` 는 시작할 때 `git ls-remote --symref origin HEAD` 로 기본 브랜치 이름을 읽고, `git fetch origin +refs/heads/<기본 브랜치>:refs/remotes/origin/<기본 브랜치>` 와 `git remote set-head origin <기본 브랜치>` 를 먼저 실행합니다. 클라우드 클론에는 `origin/HEAD` 가 없고 `origin/<기본 브랜치>` 가 뒤처져 있거나(기능 브랜치만 받은 single-branch 클론에서는 아예 없어) 커밋 목록 명령이 실패하거나 리뷰 대상에 이미 머지된 커밋이 들어갈 수 있었습니다. 명령이 실패하면 기록하고 알리며, 기준을 알 수 없다는 기존 처리는 그대로입니다. shallow 클론에서는 커밋 목록이 불완전할 수 있고 리뷰 기준(`origin/<기본 브랜치>`와의 merge base)을 쓸 수 없을 수 있으므로, 마감이 이를 마감 기록에 적고 알립니다. 로컬 세션은 달라지지 않습니다 (ywr-harness ADR 0251).
- 게이트 emitter 는 `.harness.json` 의 `handoff` 가 비어 있으면 `handoff: none declared — the close writes no resume doc` 줄을 인쇄합니다. 전에는 아무것도 인쇄하지 않았습니다. 선언한 값이 안전하지 않은 경로라서 거부되면 `handoff: rejected (unsafe path, see the handoff warning) — the close writes no resume doc` 줄을 인쇄하고 값은 그대로 보여 주지 않습니다. handoff 가 없으면 열린 사실·위험·`open item:` 메모는 마감 기록(커밋 본문)에 적습니다. 클라우드 세션에서는 슬라이스 노트가 VM 과 함께 사라지므로, 슬라이스 마감이 다음 세션에 넘길 자료가 없다는 사실을 마감 기록과 마감 보고에 적습니다. 질문은 하지 않으므로 사람이 없는 클라우드 loop 도 멈추지 않습니다 (ywr-harness ADR 0251).

## v0.89.18 — 2026-11-30

- 클라우드 세션에서 세션 시작 훅의 안내를 Claude 가 첫 답변마다 반복하지 않습니다. 클라우드 세션은 매번 새로 시작하므로 scaffold-refresh 안내(옛 문장, drift, canon import), 모델 route guard 경고, SCHEMA DRIFT 배너가 세션마다 첫 답변에 다시 나와 소음이 되었습니다. 이제 세션 시작(SessionStart) 훅의 안내는 이 세션의 다음 커밋 전에, 또는 사람이 하네스나 설정에 대해 물을 때 전합니다. Claude 가 직접 커밋하는 경우도, 그 커밋이 첫 답변에 있더라도 커밋 전에 전합니다. 컨텍스트 압축(compaction) 뒤에 새로 나온 안내도 다음 커밋 전에 전합니다. 안내에 명령이 들어 있으면 그 명령도 함께 전합니다 (ywr-harness ADR 0249).
- 에이전트 호출 직전에 나오는 `agent-model-warn` 안내는 지금처럼 다음 답변에서 바로 전합니다.
- 커밋도 하지 않고 하네스에 대해 묻지도 않는 클라우드 세션에서는 세션 시작 안내가 사람에게 전해지지 않습니다. 터미널 세션의 출력은 그대로입니다.

## v0.89.17 — 2026-11-30

- 클라우드 세션에서는 훅의 안내 줄(`systemMessage`)이 화면에 보이지 않습니다. v0.89.16 에서 "아직 확인하지 않았다"고 적은 부분을 2026-11-30 데스크톱 앱의 클라우드 세션에서 확인했습니다. 훅은 실행되고 Claude 는 `additionalContext` 를 받았지만, 화면에는 안내 줄이 없었습니다. 그래서 안내 줄만 내보내는 출력은 사람에게도 Claude 에게도 전달되지 않았습니다. 이제 `CLAUDE_CODE_REMOTE=true` 인 클라우드 세션에서는 훅이 같은 안내 원문을 Claude 에게도 넘기고, Claude 가 다음 답변에서 그대로 전합니다 (ywr-harness ADR 0248). 터미널 세션의 출력은 그대로입니다.
- git 훅이 연결되지 않았다는 githooks-nudge 안내는 클라우드 세션마다 생기므로 첫 답변에서 전하지 않습니다. 커밋하기 전에 연결 명령(`git config core.hooksPath .githooks`)과 함께 전합니다. Claude 가 직접 커밋하는 경우도 같습니다.
- 훅 레퍼런스에 따르면 ConfigChange 이벤트는 `systemMessage` 를 버립니다. 그래서 설정 변경 감사 훅(`[hook:config-audit]`)의 안내는 클라우드뿐 아니라 로컬 PC 에서도 아무에게도 보이지 않았을 수 있습니다. 이번 버전에서는 이 훅을 바꾸지 않았고, 다른 전달 방법은 확인한 뒤에 정합니다.
- 웹(claude.ai/code)과 모바일 앱 화면은 아직 확인하지 않았습니다. SessionStart 가 아닌 이벤트의 안내 줄이 클라우드 화면에 보이는지도 확인하지 않았습니다. 보인다면 같은 안내를 두 번 보게 됩니다.

## v0.89.16 — 2026-11-30

- v0.89.15 에서 고친 `docs/prompts/review-start.md` 의 옛 문장("No fix gets a re-review in this slice, a patch or a new mechanism")이 repo 에 남아 있으면, 이제 세션을 시작할 때마다 scaffold-refresh-nudge 훅이 그 파일과 문장을 알려 줍니다 (ywr-harness ADR 0207). 클라우드 세션에서는 버전 안내가 나오지 않아서(ywr-harness ADR 0247) 클라우드에서만 작업하는 멤버는 v0.89.15 의 수동 수정 안내를 볼 수 없었습니다. 이 훅은 클라우드 세션에서도 돌아가므로 Claude 는 그곳에서도 이 알림을 받습니다. 클라우드 세션 화면(웹·앱)에 훅의 안내 줄이 직접 보이는지는 아직 확인하지 않았습니다. 규칙은 그대로이고, 문장을 고치면 알림이 멈춥니다.

## v0.89.15 — 2026-11-30

- `harness-init` 이 설치하는 리뷰 단계 프롬프트(`docs/prompts/review-start.md`)의 문장 하나를 고쳤습니다. "No fix gets a re-review in this slice, a patch or a new mechanism" 은 "fix 에 patch 도 붙이지 않는다" 로 잘못 읽힐 수 있었습니다. 이제 "whether the fix is a patch or a new mechanism" 으로 적어, "patch 든 새 mechanism 이든 fix 는 다시 리뷰하지 않는다" 로만 읽힙니다 (ywr-harness ADR 0200). 규칙 자체는 바뀌지 않았습니다. 새로 설치하는 repo 에만 자동으로 들어갑니다. 이 파일은 repo 가 직접 고쳐 쓰는 seed 라서 harness-init 을 다시 실행해도 덮어쓰지 않습니다. 이미 설치된 repo 는 자기 `docs/prompts/review-start.md` 의 같은 문장을 직접 고치세요.

## v0.89.14 — 2026-11-30

- 클라우드 세션에서는 버전 안내가 나오지 않습니다. 클라우드 세션은 매번 새 VM 에서 시작해서 "이미 안내한 버전" 기록이 다음 세션까지 남지 않습니다. 그래서 세션마다 첫 실행 환영 안내가 반복되고, 버전이 바뀔 때의 변경 요약은 한 번도 보이지 않았습니다. 이제 `CLAUDE_CODE_REMOTE=true` 인 클라우드 세션에서는 이 훅이 아무것도 출력하지 않고 기록 파일도 쓰지 않습니다 (ywr-harness ADR 0247). 변경 이력은 로컬 PC 세션의 안내나 플러그인의 CHANGELOG.md 에서 보세요.

## v0.89.13 — 2026-11-30

- 상태바는 터미널에서만 표시됩니다. Claude 앱/웹의 클라우드 세션 화면에는 표시되지 않습니다. 그런데 클라우드 세션에서 `statusline/install.mjs` 를 실행하면 설치에 성공했다고 보고해서 "설치했는데 안 보인다"는 혼란이 생겼습니다. 이제 `CLAUDE_CODE_REMOTE=true` 인 클라우드 세션에서는 아무것도 쓰지 않고 이 안내만 출력한 뒤 종료 코드 3 으로 끝납니다 (ywr-harness ADR 0246). 상태바는 로컬 PC 터미널 세션에서 설치하세요. README 의 status line 섹션에도 같은 내용을 적었습니다.

## v0.89.12 — 2026-11-30

- statusline 이 Windows 가 아닌 OS(macOS, Linux)에서 작업 폴더에 `\\.\CONOUT$` 라는 파일을 만들던 문제를 고쳤습니다. 탭 제목을 쓰는 이 장치 이름은 Windows 에만 있고, 다른 OS 에서는 일반 파일 이름이 됩니다. 이제 그 쓰기는 Windows 에서만 일어납니다. 이미 생긴 `\\.\CONOUT$` 파일은 지워도 됩니다. repo 안에 생겼다면 `git add -A` 로 커밋에 섞이지 않았는지 확인하세요. selftest 에 렌더 뒤 작업 폴더가 비어 있는지 보는 검사를 넣었습니다.
- 설치된 플러그인 폴더에서 `node selftest.mjs` 를 돌리면, Claude Code 가 그 폴더에 만드는 관리용 항목(`.in_use/`, `.links_materialized`, `.orphaned_at`) 때문에 read-set 검사가 실패하던 문제를 고쳤습니다. 설정 폴더를 git 으로 관리하는 경우에도 같습니다. 이제 설치본에서도 selftest 로 설치 상태를 직접 점검할 수 있습니다.
- `report-issue` selftest 가 클라우드 세션에서 실패하던 두 가지를 고쳤습니다. fixture git 이 환경 변수나 전역·시스템 설정의 `url.<base>.insteadOf` 를 더는 읽지 않습니다. `claude` 가 `node` 나 `git` 과 같은 폴더에 있으면 그 도구만 든 임시 폴더를 PATH 에 씁니다. 테스트만 바뀌었고 `/ywr-harness:report-issue` 의 동작은 그대로입니다.

## v0.89.11 — 2026-11-29

- `/ywr-harness:verify` 지침의 문구를 정리했습니다. `verifier` 에이전트용 절차의 1절 제목에서 "advisory"를 지웠습니다. mapper 가 출력한 명령만 실행한다는 3절 규칙과 어긋나게 읽힐 수 있었기 때문입니다. 인자를 읽는 토큰 규칙은 라우터와 에이전트 절차 두 곳에 있습니다. 첫 규칙 줄부터 토큰 거절 문장까지를 두 곳에서 글자 그대로 맞췄고, 이제 selftest 가 그 범위가 같은지 검사합니다. 동작은 바뀌지 않았습니다.

## v0.89.10 — 2026-11-29

- `/ywr-harness:report-issue` 초안의 "Scaffold drift — refresh-nudge verdict" 칸이 drift 가 없는 레포에서 판정 대신 세션 시작 hook 의 규칙 문장 전체를 "hook spoke without a systemMessage" 로 붙여 넣던 문제를 고쳤습니다. 이제 그 칸에 "no drift" 판정이 한 줄로 들어갑니다. 클라우드 세션 보고에서 나온 문제지만 모든 환경에서 같았습니다.
- 같은 skill 의 지침이 이제 세션에 scratchpad 디렉터리가 있으면 Claude 에게 그 경로를 `--out-dir` 로 넘기라고 말합니다. 스크립트의 기본값은 여전히 OS 임시 디렉터리(`/tmp`)이고, 클라우드 세션에서는 그곳의 초안 파일을 열 수 없었습니다.

## v0.89.9 — 2026-11-29

- `/ywr-harness:slice-close` 지침에서 "auto switch 가 필요 없다"는 문장을 지웠습니다. 예전 규칙과 비교해야만 뜻이 통하는 문장이라, 지금 규칙만 아는 Claude 에게는 없는 전제 조건을 떠올리게 할 수 있었습니다. close 를 부르는 조건은 그대로입니다. auto switch 없이도 부를 수 있습니다.

## v0.89.8 — 2026-11-29

- 세션 시작 시 안내되는 slice 규칙의 close 문장을 바로잡았습니다. ready report 뒤에 `--tree` 줄이 바뀌면 이전 문장은 report 를 버리는 것처럼 읽혔습니다. 실제 close 는 게이트와 verify 를 다시 돌리고, 리뷰는 두 tree 사이에 바뀐 파일에만 다시 겁니다. 이제 문장이 그 동작을 그대로 말합니다. 줄이 그대로여도 emitter 는 다시 돌고, snapshot 이 실패하면 모든 단계를 다시 돌린다는 점도 함께 적었습니다. 동작 자체는 바뀌지 않았습니다.
- `/ywr-harness:verify a..b` 처럼 범위를 맨 토큰 하나로 넘기면, `verifier` 에이전트가 그 범위를 파일 이름으로 읽어 엉뚱한 scope 를 기록할 수 있었습니다. 이제 에이전트도 라우터와 같은 규칙으로 인자를 읽어 `--range` 를 붙입니다 (ywr-harness ADR 0244).

## v0.89.7 — 2026-11-29

- `/ywr-harness:verify` 가 `verifier` 에이전트를 포그라운드로 띄우라고 요구하지 않습니다. 대화형 세션에서 Claude Code 는 기본적으로 서브에이전트를 백그라운드로 띄우고, 기본 설정에서는 Claude 가 서브에이전트를 기다릴 수 없습니다. `CLAUDE_CODE_FORK_SUBAGENT=0` 이나 `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` 을 설정했거나 `claude -p` 로 실행하면 포그라운드로 돌 수 있습니다. 그래서 이전 문구 때문에 `run:` 줄이 있는 verify 호출마다 "계약 위반"이라는 보고가 붙었습니다. 이제 라우터는 결과가 바로 오면 그대로 전달하고, 백그라운드로 시작되면 완료 알림이 올 때까지 다른 도구를 쓰지 않고 기다렸다가 전달합니다. 검증 결과와 기록 형식은 그대로입니다.
- `/ywr-harness:slice-close` 의 fix check 레그도 같은 방식입니다. 다음 단계로 가기 전에 모든 레그의 완료 알림을 기다립니다.

## v0.89.6 — 2026-11-28

- `/ywr-harness:verify` 가 매핑 스크립트 `verify_map.mjs` 를 먼저 직접 돌립니다. 이 단계는 모델 토큰을 쓰지 않습니다. 등록된 verify 스크립트가 바뀐 파일에 연결될 때(`run:` 줄)나 문서 색인이 낡았을 때(`index: STALE`)만 `verifier` 에이전트를 띄웁니다. 매핑 스크립트가 실패하면 "아무것도 검증되지 않았다"고 알리고 멈춥니다. 연결된 스크립트가 없으면 매핑 결과를 그대로 기록으로 보여 주고 에이전트를 띄우지 않습니다. 이 결과는 통과가 아니라 "검증할 대상이 없다"는 범위 안내입니다.
- verify 스크립트를 등록한 repo 는 이전과 같이 `verifier` 에이전트가 스크립트를 돌립니다. 결과 형식과 스킬 이름은 그대로입니다.

## v0.89.5 — 2026-11-28

- `/ywr-harness:update` 안내가 `managed` 범위를 이름으로 적습니다. managed settings 가 플러그인을 강제 설치하므로 보통 모든 멤버에게 이 범위의 설치가 있습니다. 목록에 없으면 보이는 범위만 갱신합니다. 이 범위도 `-s managed` 로 같은 방식으로 갱신하며, 실패해도 다른 범위의 갱신은 막지 않습니다.
- `/ywr-harness:artifact-publish` 가 선언된 Artifact 목록을 repo 에 복사된 `scripts/harness/harness_gates.mjs` 대신 플러그인의 같은 스크립트로 읽습니다. `slice-close` 와 `verify` 와 같은 방식입니다. 출력 형식은 설치된 플러그인 버전이 정합니다. republish 뒤 lockstep 확인 식도 Python 대신 Node `Buffer` 식으로 적습니다.
- `docs/prompts/ready-report.md` 템플릿의 문구가 "열린 owner 질문은 모두 보고서에 적는다" 로 바뀌었습니다. 이미 이 파일이 있는 멤버 repo 는 그대로 두며, 새로 놓이는 파일에만 반영됩니다.
- `docs/spec/README.md` 템플릿은 스펙을 쓴 뒤 ADR 의 `related_spec` 에 다시 등록하라는 안내를 뺐습니다. ADR 은 수락 뒤 고치지 않으며, 링크는 스펙의 `based_on_adr` 만 기록합니다. `harness-gates.yml` 템플릿은 주석만 바뀌어, 액션 핀 갱신은 정본의 스윕에서 하고 릴리스는 핀을 다시 보지 않는다고 적습니다. 이 두 파일이 바뀌어 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜰 수 있습니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.
- 플러그인 README 의 `agent-model-warn` 설명은 모델 전체 id 예시를 자리표시 형식으로 바꿨습니다. 동작은 같습니다.
- 하네스 자체 selftest 만 바뀐 내용입니다. 에이전트 정의 검사가 `mech` 와 `verifier` 도 `Agent` 도구를 막는지, `mech` 가 CLAUDE.md 없이 도는지 확인합니다.

## v0.89.4 — 2026-11-28

- 플러그인 동작은 바뀌지 않았습니다. 플러그인 안의 테스트 두 개가 pwsh 7 대신 Windows에 기본으로 들어 있는 Windows PowerShell 5.1을 씁니다. 질문 알림 토스트 스크립트의 문법 검사와, `harness-init`의 잠긴 파일 처리 검사입니다. 이 두 검사는 Windows에서만 돕니다. 하네스는 이제 테스트에도 pwsh 7이 필요 없습니다 (ywr-harness ADR 0240).

## v0.89.3 — 2026-11-28

- 어느 그룹에도 속하지 않은 파일을 알리는 줄이 이제 "CI's harness-gates run FAILS on this, and a push that skips CI only defers that failure" 로 나옵니다. 게이트 출력과 pre-commit 훅 모두 같습니다. 0.89.2 의 "unless the push skips CI" 는 skip-ci push 로 실패를 피할 수 있는 것처럼 읽혔습니다. 실제로는 다음 push 런이 전체 트리를 검사하므로 같은 파일에서 실패합니다. 게이트 동작은 그대로입니다. 이 파일이 바뀌어 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜰 수 있습니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.
- `.githooks/` 가 연결되지 않은 클론에서 세션 시작 훅이 모델에게 주는 안내도 "CI gates the content at its next run, and a push that skips CI only defers that run" 으로 바뀌었습니다. 화면에 보이는 한국어 안내는 바뀌지 않았습니다.
- `worker` 에이전트 설명은 이제 Workflow 경로를 "사용자가 workflow 사용에 동의했을 때" 쓰라고 말합니다. 본문은 fan-out 을 orchestrator 의 몫이라고만 하고 Workflow 경로를 지목하지 않습니다. Claude Code 의 Workflow 도구는 사용자의 명시적인 동의가 있어야 실행되기 때문입니다.

## v0.89.2 — 2026-11-28

- pre-commit 훅의 안내 문구가 바뀌었습니다. 게이트를 건너뛸 때의 "CI still gates this commit" 은 이제 "CI gates this commit unless its push skips CI" 로 나옵니다. 어느 그룹에도 속하지 않은 파일을 알릴 때도 같은 조건을 붙입니다. skip-ci 표시가 붙은 push 는 CI 를 돌리지 않기 때문입니다. 게이트 동작은 그대로입니다. 이 파일이 바뀌어 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜰 수 있습니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.

## v0.89.1 — 2026-11-28

- `docs/check_docs.mjs` 가 `scripts/harness/harness_config.mjs` 는 있는데 그 파일을 불러오지 못할 때(예: 그 파일이 불러오는 `harness_git.mjs` 가 없을 때), Node 스택 트레이스 대신 `[ste-lite] FAIL (...failed to load...)` 한 줄을 출력합니다. spec 이나 ADR 을 넘긴 커밋을 막는 동작은 그대로입니다. 이 파일이 바뀌어 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜰 수 있습니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.
- 하네스 자체 selftest runner 만 바뀐 내용입니다. 앞의 두 게이트가 도는 동안 Ctrl-C 같은 신호를 받아도 게이트 프로세스를 정리하고 끝납니다. 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다.

## v0.89.0 — 2026-11-28

- 새 선택 키 `.harness.json` 의 `docs.ste_files` 를 추가했습니다. 여기에 Markdown 파일 경로를 적으면 `docs/check_docs.mjs` 가 그 파일을 spec 처럼 읽고, 바뀐 섹션을 통째로 STE-lite 규칙 R3, R5, R8 로 검사합니다. R7 단어와 선택지 수는 spec 과 ADR 에만 적용됩니다.
- 이 키를 선언하지 않은 repo 는 동작이 달라지지 않습니다. 다만 `docs/check_docs.mjs`, `docs/README.md`, `scripts/harness/harness_config.mjs` 가 바뀌어, 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜰 수 있습니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.

## v0.88.1 — 2026-11-28

- `docs/prompts/review-start.md` 템플릿이 `/code-review` 를 백그라운드에서 기다리라는 지시를 대화형 세션에만 적용하도록 고쳤습니다. 이미 이 파일이 있는 멤버 repo 는 그대로 두며, 새로 놓이는 파일에만 반영됩니다.
- `/ywr-harness:artifact-publish` 와 eval 설명 한 곳에서 지금 host 에 더는 없는 도구·hook 을 가리키던 문장을 지웠습니다. 동작은 같습니다.
- 하네스 자체 게이트와 selftest 만 바뀐 내용입니다. sh 주석 검사가 `<<\EOF` heredoc 을 읽고, 닫히지 않은 `((` 를 조용히 넘기지 않고 NOT CHECKED 로 알립니다. selftest runner 는 시간 초과로 끝난 게이트 뒤에 기다리지 않습니다. Windows 에서 selftest 가 PowerShell 과 Git Bash 어느 쪽에서 돌려도 같은 결과를 냅니다. 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다.

## v0.88.0 — 2026-11-28

- 커밋마다 도는 하네스 스크립트가 서로 의존하지 않는 git 읽기를 한꺼번에 실행합니다 (ywr-harness ADR 0236). 이 저장소의 Windows 측정에서 gate emitter 는 약 0.51초에서 0.29초로, 커밋 후 retro 는 약 0.37초에서 0.25초로 줄었습니다. 출력은 그대로라 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다.
- `scripts/harness/` 의 vendored 스크립트(`harness_git.mjs`, `harness_config.mjs`, `harness_gates.mjs`, `harness_retro.mjs`, `verify_map.mjs`)가 바뀌었습니다. 그래서 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜹니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라집니다.
- 세션 시작의 git hook 연결 확인도 git 읽기 두 개를 동시에 실행해 조금 빨라졌습니다.

## v0.87.3 — 2026-11-28

- `/ywr-harness:artifact-publish` 안내문에서 하네스 repo에만 해당하던 온보딩 페이지 문단을 뺐습니다. 멤버 repo에서 이 skill이 하는 일은 같습니다.
- `ywr-harness:worker` 에이전트 지침의 "Advisor checkpoint" 를 "Decision checkpoint" 로 이름만 바꿨습니다. Claude Code 의 advisor 기능과 헷갈리지 않게 하려는 것이며, 동작은 같습니다. 설계·트레이드오프 결정은 여전히 호출한 세션에 질문으로 돌려보냅니다.

## v0.87.2 — 2026-11-28

- 하네스 코드의 주석을 정리했습니다. 주석에는 코드만으로 알 수 없는 제약을 짧게 적고, 이유는 해당 ADR·spec 번호로 가리킵니다. slice 번호·open item 번호 같은 작업 경위와 코드를 되풀이한 설명은 지웠습니다 (ywr-harness ADR 0234). 주석만 바뀌었고 동작은 같습니다.
- `scripts/harness/` 의 vendored 스크립트와 git hook·docs 템플릿도 주석만 바뀌었습니다. 그래서 업데이트 뒤 세션 시작 때 scaffold 갱신 안내가 뜹니다. 다음 `/ywr-harness:harness-init` 재실행 때 함께 갱신되면 사라지며, 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다.
- 하네스 자체 게이트가 코드 주석에 slice 번호나 open item 번호가 들어오면 실패합니다. 하네스 repo 안에서만 도는 검사라 멤버 repo 에는 적용되지 않습니다.

## v0.87.1 — 2026-11-28

- `scripts/harness/harness_git.mjs` 에 `git_result_async` 를 추가했습니다. `git_result` 와 같은 결과를 Promise 로 돌려주므로, `git fetch` 처럼 느린 네트워크 git 호출이 실행되는 동안 다른 작업을 함께 진행할 수 있습니다 (ywr-harness ADR 0233). 기존 함수는 그대로라 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다. 다음 `/ywr-harness:harness-init` 재실행 때 이 파일이 함께 갱신됩니다.
- 하네스 릴리스 스크립트가 서로 의존하지 않는 느린 단계를 동시에 실행합니다. 네트워크 git 호출과 config dir 별 플러그인 업데이트가 대상입니다. 하네스 repo 안에서만 쓰는 스크립트라 멤버 repo 는 달라지지 않습니다.

## v0.87.0 — 2026-11-28

- 하네스 자체 selftest 실행기를 Node 로 옮겼습니다. `plugins/ywr-harness/selftest.mjs` 와 `scripts/canon-selftest.mjs` 가 PowerShell 실행기 `selftest.ps1`, `canon-selftest.ps1` 을 대신하며, 하네스 repo 에는 PowerShell 파일이 남지 않습니다 (ywr-harness ADR 0231). 하네스 개발용 변경이라 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다.

## v0.86.1 — 2026-11-28

- Windows 에서 저장소를 8.3 짧은 이름이 섞인 경로(예: `C:\Users\RUNNER~1\...`)로 지정해 `/ywr-harness:harness-init` 을 실행하면, git 이 알려 주는 긴 경로와 글자가 달라 "저장소 루트가 아님"으로 판단하고 `core.hooksPath` 를 설정하지 않던 문제를 고쳤습니다. 이제 두 경로를 실제 경로로 풀어 비교합니다.
- 리뷰 canon import 판정(게이트의 `review canon:` 줄과 세션 시작 안내)이 8.3 짧은 이름이나 링크를 거친 절대 경로 `@` import 도 같은 파일로 인정합니다. 전에는 이런 import 를 `NOT IMPORTED` 로 잘못 표시했습니다.
- 0.86.0 은 태그만 만들어졌고 배포되지 않았습니다(Windows 태그 CI 실패). 0.85.1 에서 바로 올라오면 아래 v0.86.0 항목의 변경도 이 버전에 함께 들어 있습니다. 모두 하네스 개발용 변경이라 멤버의 사용 방법은 같습니다.
- 하네스 릴리스 스크립트가 skip-ci 마커가 붙은 커밋에는 태그를 붙이지 않습니다. 그런 태그는 태그 CI 를 시작하지 않기 때문입니다 (ywr-harness ADR 0230). 하네스 repo 안에서만 쓰는 스크립트라 멤버 repo 는 달라지지 않습니다.

## v0.86.0 — 2026-11-27

- `manifest-gate.mjs` 가 `.mjs`, `.js`, `.cjs` 파일에서 `harness_git.mjs` 를 거치지 않고 git 을 직접 띄우는 줄도 `FAIL` 로 잡습니다(ywr-harness ADR 0228). `git` 문자열을 첫 항목으로 가진 배열, 프로세스 시작·PATH 조회 함수의 첫 인자 `git`, `git ` 로 시작하는 `exec` 명령이 대상입니다. 호출은 `harness_git.mjs` 로 옮기거나 같은 줄 또는 바로 윗 줄에 `// harness:git-boundary <이유>` 를 적어 예외로 표시합니다. 이유가 비면 `FAIL` 입니다. `harness_git.mjs` 와 `*.selftest.mjs` 는 읽지 않고, 게이트가 매번 읽지 않은 `*.selftest.mjs` 파일 수를 출력합니다. 하네스 repo 안에서만 도는 검사라 멤버 repo 의 게이트 결과는 달라지지 않습니다.
- 하네스 selftest 를 Node 로 옮길 준비를 했습니다. `plugins/ywr-harness/selftest.ps1` 과 `scripts/canon-selftest.ps1` 이 `*.selftest.ps1` 옆의 `*.selftest.mjs` 도 찾아 `node` 로 실행하고, 두 파일 형식을 같은 규칙으로 셉니다. 새 `plugins/ywr-harness/node-selftest.mjs` 는 manifest gate 를 먼저 돌린 뒤 `*.selftest.mjs` 를 `node --test` 로 실행합니다. 읽기 집합 선택과 suite 시간 제한은 아직 없으며, 마지막 단계까지 pwsh 실행기가 맡습니다. 처음 옮긴 suite 는 `agents`, `hook-lib`, `config-change-audit` 입니다. 멤버의 사용 방법은 달라지지 않습니다 (ywr-harness ADR 0227).
- 하네스 자체 selftest 를 거의 모두 Node 로 옮겼습니다. 플러그인과 하네스 repo 의 suite 39개가 `*.selftest.mjs` 가 됐고, 각 suite 는 옛 PowerShell suite 와 같은 검사를 하는지 확인한 뒤 옛 파일을 지웠습니다. 남은 PowerShell suite 는 실행기 자신을 검사하는 두 개뿐입니다. 하네스 개발용 변경이라 멤버 repo 의 게이트와 사용 방법은 달라지지 않습니다 (ywr-harness ADR 0229).

## v0.85.1 — 2026-11-26

- 커밋 뒤 slice retro 가 빨라졌습니다. 문서 여러 개의 frontmatter 를 비교할 때 문서마다 git 을 두 번씩 띄우던 것을 `git cat-file --batch` 한 번으로 묶었고, 같은 커밋이 `docs/index.json` 을 함께 고쳤으면 비교를 건너뜁니다. 이 repo 에서 문서가 많이 바뀐 커밋 하나의 retro 가 약 6.5초(0.84.0)에서 약 0.5초로 줄었습니다. 찾아내는 항목은 전과 같습니다. 다만 `docs/index.json` 을 함께 고친 커밋에서는 frontmatter 를 읽지 않으므로, shallow clone 처럼 이전 문서 내용이 없는 경우에도 더 이상 `FAILED` 로 멈추지 않습니다.
- Windows 에서 하네스 스크립트가 git 을 Git for Windows 의 `cmd\git.exe` 런처를 거치지 않고 설치 폴더의 `mingw64\bin\git.exe` 로 바로 띄웁니다. 창을 숨긴 채 런처를 거치면 git 호출마다 약 26ms 가 더 들어 0.85.0 의 게이트·retro 가 0.84.0 보다 10~35% 느렸습니다. 이제 게이트 실행은 0.84.0 과 비슷한 속도이고, 콘솔 창은 여전히 뜨지 않습니다. 다른 위치에 설치된 git 은 전처럼 PATH 의 것을 씁니다.
- `/ywr-harness:slice-close` 가 리뷰를 `/code-review medium --max-findings default` 로 부릅니다. `/code-review` 는 전에 준 `--max-findings` 값을 기억하므로, 직접 바꿔 둔 값이 슬라이스 마감 리뷰에 섞이지 않게 기본값으로 되돌립니다. 이 호출은 직접 `/code-review` 를 쓸 때 저장해 둔 값도 기본값으로 되돌립니다.
- 온보딩 가이드의 릴리스 노트 탭은 이제 하네스 관리자가 다시 발행할 때만 갱신됩니다(ywr-harness ADR 0224). 새 버전 항목은 언제나 이 파일과 세션 시작 안내에 먼저 실립니다. 안내 문구도 그렇게 바뀌었습니다.

## v0.85.0 — 2026-11-26

- 게이트·문서 스크립트가 모두 Node 22 로 바뀌었습니다(ywr-harness ADR 0220 2단계, ywr-harness ADR 0223). `scripts/harness/` 의 `harness_gates`, `harness_retro`, `verify_map`, `slice_note` 와 `docs/` 의 `build_docs`, `check_docs` 가 `.mjs` 가 됐고, 공용 라이브러리 `harness_config.mjs` 와 git 호출을 맡는 `harness_git.mjs` 가 같이 배치됩니다. 하는 일, 옵션, 출력, 종료 코드는 전과 같습니다. 명령은 `node scripts/harness/slice_note.mjs add …` 처럼 `node` 로 실행합니다. 이제 `python` 은 멤버 머신에서도 repo 의 CI 에서도 하네스에 필요하지 않습니다. 전제 조건 검사와 `/ywr-harness:setup` 은 `node` 22 이상만 확인하고 Python 설치를 권하지 않습니다.
- `/ywr-harness:harness-init` 을 다시 돌리면 `.mjs` 파일과 새 CI 워크플로(`actions/setup-node` 로 Node 22 를 먼저 깔고 그 `node` 로 하네스 단계를 실행합니다)와 `node` 로 도는 git hook 이 배치됩니다. 예전 `scripts/harness/*.py` 5개와 `docs/build_docs.py`, `docs/check_docs.py` 는 지우지 않고 `retired: <경로> — …` 한 줄씩 알려 줍니다. 아무 일도 하지 않는 파일이니 `git rm` 으로 지우세요.
- `.harness.json` 에 `{"runner": "python", "script": "docs/check_docs.py"}` 로 선언한 게이트는, `docs/check_docs.mjs` 가 있으면 게이트가 `node docs/check_docs.mjs` 로 번역해 실행하고 경고 한 줄로 알립니다. 선언 파일은 고치지 않으니 `{"runner": "node", "script": "docs/check_docs.mjs"}` 로 직접 바꾸세요. 번역은 이 한 경로만 합니다.
- `docs.customer.panels` 의 모듈은 `.mjs` 만 받습니다. `render_panel(repoRoot)` 를 내보내고 `CSS`, `UPDATED`, `TAB_CHIPS` 는 선택입니다. `.py` 모듈을 선언하면 문서 빌드가 경고 뒤에 exit 1 로 거절하고 아무 산출물도 쓰지 않습니다. 패널을 쓰는 repo 는 `/ywr-harness:harness-init` 으로 올린 뒤 첫 빌드 전에 패널을 `.mjs` 로 옮겨야 합니다.
- `.harness.json` 의 정규식은 Node 에서도 Python 처럼 읽습니다. `\w`, `\d`, `\b` 는 한글 같은 유니코드 글자를 포함하고, `.` 은 줄바꿈 하나만 빼며, `$` 는 마지막 줄바꿈 앞에서도 맞습니다. Unicode 모드가 거절하는 패턴은 ASCII 로 읽고 경고 한 줄을 냅니다. `(?P<이름>…)`, 인라인 플래그, `\A`, `\Z` 는 읽지 못하니 경고가 나오면 패턴을 고치세요.
- 옛 scaffold 가 만든 `docs/prompts/ready-report.md`, `docs/prompts/review-start.md`, `CLAUDE.md` 에는 `python scripts/harness/…py` 명령이 남아 있습니다. 시드라 덮어쓰지 않으니 `node scripts/harness/….mjs` 로 직접 고치세요.

## v0.84.0 — 2026-11-26

- 멤버가 실행하는 스크립트가 모두 Node 로 바뀌었습니다(ywr-harness ADR 0220 1단계). `/ywr-harness:harness-init` 은 `skills/harness-init/init.mjs`, `/ywr-harness:report-issue` 는 `skills/report-issue/report-issue.mjs`, 상태 줄 설치는 `statusline/install.mjs` 를 `node` 로 실행합니다. 하는 일과 출력, 종료 코드는 전과 같습니다. 옵션 이름은 Node 형식입니다: `--target`, `--dry-run`, `--force`, `--allow-upstream-ahead`, `--description=…`, `--file --body-path=…`, `--claude-dir`. 안내 문구도 같은 이름(`--force` 등)을 씁니다.
- PowerShell(`pwsh`)은 이제 전제 조건이 아닙니다. 세션 시작 검사와 `/ywr-harness:setup` 은 `node` 22 이상과 `python` 3.9 이상만 확인하고, PowerShell 설치를 권하지 않습니다. Node 가 없으면 hook 뿐 아니라 위 세 스크립트도 실패합니다.
- 문서 빌드 래퍼가 `docs/build.ps1` 에서 `docs/build.mjs` 로 바뀌었습니다. 이제 `node docs/build.mjs` 로 재생성합니다(`bash docs/build.sh` 는 그대로입니다). `/ywr-harness:harness-init` 을 다시 돌리면 `docs/build.mjs` 가 배치됩니다. 이미 있는 `docs/build.ps1` 은 지우지 않고 `retired: docs/build.ps1 — …` 한 줄로 알려 줍니다. 더 관리되지 않는 파일이니 `git rm docs/build.ps1` 로 지우세요.
- `CLAUDE.md` 시드는 `/ywr-harness:harness-init` 이 덮어쓰지 않으므로, 예전에 scaffold 한 repo 의 `CLAUDE.md` 에는 `pwsh docs/build.ps1` 이 남아 있습니다. 세션 시작 scaffold 안내가 이 문구를 옛 규칙으로 알려 줍니다. `node docs/build.mjs` 로 직접 고치세요.
- `/ywr-harness:artifact-publish` 가 라이브 상태 확인과 발행 후 해시 증명에 `Artifact action: read` 에 `path: "index.html"` 을 준 호출을 씁니다. 지금의 Artifact 도구에는 전에 쓰던 `read_file` 이 없습니다. 또 Claude Code 2.1.332 에서는 첫 발행 거절이 라이브 페이지와의 줄 diff 를 보여 주고 Read 를 요구하지 않으므로, 저장본을 줄 단위로 읽는 단계는 거절이 Read 를 요구할 때만 합니다.
- scaffold 안내 hook 과 `manifest-gate.mjs` 는 이제 배치 목록을 `skills/harness-init/placement.mjs` 에서 읽습니다. 목록은 여전히 한 곳에만 있습니다.
- `.harness.json` 의 그룹 `match` 에 조건부 정규식 `(?(1)…)` 을 쓰면, `/ywr-harness:harness-init` 이 그 패턴을 읽지 못해 그 그룹이 아무 파일도 맡지 않는다고 봅니다. 그래서 안내 줄이 그 그룹의 파일을 "scaffold gate 를 선언한 그룹이 없다" 고 잘못 알릴 수 있습니다. 실제 게이트(`harness_gates.py`)는 Python 이라 그 패턴을 그대로 읽으며 영향이 없습니다.

## v0.83.0 — 2026-11-26

- 하네스는 앞으로 Node 하나로만 돕니다(ywr-harness ADR 0220). PowerShell 과 Python 스크립트는 세 단계에 걸쳐 Node 로 옮겨지고, 단계가 끝날 때마다 그 도구가 전제 조건 목록에서 빠집니다. 이번 버전에서는 아직 아무 스크립트도 바뀌지 않았습니다.
- 전제 조건 검사가 이제 Node 22.0 이상을 요구합니다. 세션을 시작할 때 `node --version` 이 22.0 보다 낮으면, 프롬프트 위의 안내 띠에 Node 버전과 `22.0 이상 필요` 가 나오고, 다음 릴리스부터 필요한 버전보다 낮다고 알리며 `/ywr-harness:setup` 을 권합니다. 이 버전의 hook 을 Node 22 미만에서 시험하지는 않았습니다. Windows 에서 `/ywr-harness:setup` 은 `winget` 으로 Node LTS 를 설치합니다. 다른 OS 에서는 설치 명령만 보여 줍니다. Linux 에서는 배포판의 `nodejs` 패키지가 22 보다 낮을 수 있으니 nodejs.org 의 LTS 나 nvm 같은 버전 관리자를 쓰세요. macOS 에서 Homebrew 로 깐 Node 가 낮으면 `brew upgrade node` 를 쓰세요. 다음 단계부터 Node 로 옮겨지는 스크립트는 Node 22 이상을 전제로 합니다.

## v0.82.2 — 2026-11-25

- `harness_gates.py` 의 `review canon:` 줄과 세션 시작 scaffold 안내가, 0열에서 시작하는 닫는 코드 펜스, `#` 헤딩, `***`/`---` 구분선, `===` 밑줄 바로 다음 줄에 4칸 들여 쓴 `@path` 를 이제 import 로 세지 않습니다(dist #18). 이 줄들은 그 앞의 문단을 끝내므로, 빈 줄이 없어도 다음 줄은 들여쓰기 코드 블록이고 Claude Code 2.1.332 는 그 import 를 로드하지 않습니다(probe 로 확인). 전에는 이 줄을 import 로 읽어 `(imported by CLAUDE.md)` 를 출력했습니다. 이제는 `(NOT IMPORTED …)` 가 붙으니, 그 `@path` 줄을 들여쓰기 없이 다시 쓰세요. 리스트 항목 안의 펜스 뒤에 오는 들여쓴 줄은 항목 본문이라 지금처럼 import 로 셉니다.
- `harness_retro.py --class-message` 에 `--repo` 를 함께 주면 다시 "takes no other argument" 로 거부합니다(dist #18). 남아 있는 `.githooks/commit-msg` hook 은 메시지 파일만 넘기므로 영향이 없습니다.

## v0.82.1 — 2026-11-25

- `subagent-telemetry` hook 을 지웠습니다(ywr-harness ADR 0219). 이 hook 은 서브에이전트가 끝날 때마다 `.claude/telemetry/subagent-stops.jsonl` 에 한 줄을 남겼지만, v0.82.0 에서 그 기록을 읽던 eval case 가 빠진 뒤로 이 파일을 읽는 곳이 없습니다. 이제 플러그인은 `SubagentStop` 이벤트에 hook 을 등록하지 않고, `/reload-plugins` 의 hook 수는 11 에서 10 으로 줄어듭니다.
- 이미 있는 `.claude/telemetry/subagent-stops.jsonl` 과, 쓰기가 겹쳤을 때 생긴 `subagent-stops-spill-<pid>.jsonl` 파일은 플러그인이 지우지 않습니다. `.gitignore` 시드가 `.claude/telemetry/` 를 제외하므로 커밋되지 않으며, 필요 없으면 지워도 됩니다. 같은 폴더의 `delegations/` 위임 기록은 그대로 남습니다.

## v0.82.0 — 2026-11-25

- 슬라이스 close 의 리뷰가 Claude Code 기본 명령 `/code-review` 로 바뀌었습니다(ywr-harness ADR 0215). `ywr-harness:adversarial-review` workflow 와 `ywr-harness:reviewer` 에이전트는 플러그인에서 빠졌습니다. 이 workflow 를 이름으로 부르면 이제 오류가 납니다. `/ywr-harness:slice-close` 는 게이트 tier 가 `small` 이든 `full` 이든 `/code-review medium` 을 세션 모델로 실행합니다. `skip` 이면 지금처럼 리뷰를 건너뜁니다. 결함을 심어 둔 fixture 두 개(심은 결함 11개, 각 10회 실행)에서 `medium` 은 `high` 와 똑같이 매 실행 11개를 모두 찾았고(110/110), 같이 돌린 20쌍 모두에서 더 빨랐습니다(wall 중앙값 약 30 % 단축, ywr-harness ADR 0218).
- 리뷰가 낸 지적은 등급(`important`, `nit` 등)과 상관없이 모두 세 가지 처분 중 하나를 받습니다: 고침, 사실이지만 조치 없음, 읽어 보니 틀림. 고친 지적은 `nit` 을 빼고 모두 `ywr-harness:worker` 의 fix check 를 받습니다. 등급이 처분을 제한합니다(ywr-harness ADR 0216). `important`, `pre_existing`, 등급 없는 지적은 그 close 에서 고치거나 '읽어 보니 틀림' 으로 끝나고, 미루지 않습니다. '사실이지만 조치 없음' 은 고치면 설계나 coverage 가 바뀌는 `nit` 만 받으며, 그때는 open item 을 남깁니다. 테스트되지 않은 Claude Code 동작에 기대는 fix 는 먼저 실제 사용 경로에서 probe 합니다.
- `fix_proof.py`, close 기록의 `class:` 줄, `harness_retro.py --coverage` 의 class 집계, `.githooks/commit-msg` hook 이 없어졌습니다. `/ywr-harness:harness-init` 을 다시 돌리면 새 파일이 반영됩니다. 이미 설치된 `.githooks/commit-msg` 는 scaffold 가 지우지 않습니다. 새 `harness_retro.py` 는 그 hook 이 부르는 `--class-message` 를 받아 아무것도 검사하지 않고 통과시키므로, hook 이 남아 있어도 커밋을 막지 않습니다. 이제 아무 일도 하지 않는 파일이니 지워도 됩니다.
- `/code-review` 는 별도의 `REVIEW.md` 를 읽지 않고 `CLAUDE.md` 와 그 import 만 읽습니다. 그래서 리뷰 규칙은 이제 `CLAUDE.md` 의 `## Review canon` 섹션에 둡니다(ywr-harness ADR 0217). 새로 scaffold 하는 repo 는 `REVIEW.md` 를 받지 않고, `CLAUDE.md` 시드의 `## Review canon` 섹션에 starter invariant 2개가 들어 있으며, `.harness.json` 시드의 `review.canon` 은 `CLAUDE.md` 입니다. `harness_gates.py` 의 `review canon:` 줄은 canon 이 `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md` 중 하나이면 `(loaded at session start)` 로 통과하고, 그 파일에 `Review canon` 헤딩이 없으면 `NO HEADING` 경고를 붙입니다. 경고가 있어도 close 는 멈추지 않고, 리뷰 규칙 없이 리뷰했을 수 있다고 기록합니다. `.harness.json` 이 canon 을 선언하지 않으면 기본값은 `CLAUDE.md` 이고, 루트에 `REVIEW.md` 가 있으면 `REVIEW.md` 입니다.
- 기존 repo 는 `.harness.json` 에 `review.canon: "REVIEW.md"` 가 있으므로 그대로 동작합니다. 다만 리뷰가 그 파일을 읽으려면 `CLAUDE.md` 에 `@REVIEW.md` 한 줄이 있어야 합니다. 세션을 시작할 때 scaffold 안내가 import 없는 repo 를 알려 주고, `review canon:` 줄 끝에 `(NOT IMPORTED …)` 가 붙으며, `/ywr-harness:slice-close` 는 리뷰 전에 그 import 줄을 추가합니다. 권장하는 정리 방법은 세 단계입니다. (1) `REVIEW.md` 의 invariant 와 gotcha 를 `CLAUDE.md` 의 `## Review canon` 섹션으로 옮깁니다(현재 `CLAUDE.md` 시드의 섹션이 형식 예시입니다). (2) `.harness.json` 의 `review.canon` 을 `CLAUDE.md` 로 바꿉니다. (3) `REVIEW.md` 와 `@REVIEW.md` 줄을 지웁니다. `/ywr-harness:harness-init` 은 이미 있는 `CLAUDE.md`, `.harness.json`, `REVIEW.md` 를 덮어쓰거나 지우지 않으므로 이 이동은 직접 해야 합니다. import 든 섹션이든 모든 세션 시작 때 전부 읽히므로 토큰 비용은 같습니다. 리뷰 규칙은 짧게, 리뷰가 확인할 규칙만 남기세요.
- `CLAUDE.md` 시드의 `## Review canon` 섹션과 `/ywr-harness:slice-close` 가 추가하는 import 섹션에 "invariant 는 코드를 쓸 때도 지키고, gotcha 는 리뷰할 때 본다" 는 문장이 들어갔습니다. `/ywr-harness:slice-close` 의 처분 단계는, deterministic check 로 막을 수 있는 결함 종류를 `docs/handoff-archive/BACKLOG.md` 에 결정 후보로 남길 수 있다고 직접 말합니다.
- `/ywr-harness:auto` 의 stage prompt 에서 `review-digest` stage 가 없어지고, `review-start` stage 가 `/code-review` 호출을 감지합니다. `.harness.json` 의 `decision_prompts.review-digest` 는 이제 무시되며, 무시된다는 줄이 출력됩니다. 그 prompt 를 계속 쓰려면 `review-start` 로 옮기세요. 시드 파일 `docs/prompts/review-digest.md` 는 `docs/prompts/review-start.md` 로 바뀌었습니다.
- `/ywr-harness:slice-close` 의 close 기록에 `review canon:` 줄과, 세션 중에 리뷰 규칙 섹션, canon 파일이나 그 import 가 바뀌었는지가 들어갑니다. 세션 중의 변경이 그 세션의 리뷰에 들어가는지는 확인되지 않았습니다. 시드 `docs/prompts/review-start.md` 도 같은 것을 적게 하고, `NOT FOUND`, `NOT IMPORTED`, `NO HEADING` 을 리뷰 규칙 없는 리뷰로 기록하게 합니다. 이미 있는 시드 파일은 `/ywr-harness:harness-init` 이 덮어쓰지 않으므로, 기존 repo 는 이 문장을 직접 옮기세요.
- `/ywr-harness:slice-close` 는 리뷰 전에 `git log --oneline origin/HEAD..HEAD` 로 기본 브랜치(`origin/HEAD`)에 없는 커밋을 확인합니다. 이 커밋들도 `/code-review` 의 기본 대상이라서, 앞선 slice 의 커밋이 섞여 있으면(브랜치에 push 했든 안 했든) 그 지적도 처분을 받습니다. `origin/HEAD` 가 없으면 `git remote set-head origin --auto` 로 만들 수 있습니다.
- 리뷰 뒤에 rebase 나 merge 를 해서 리뷰한 파일과 겹치는 변경이 들어오면(ywr-harness ADR 0072), `/ywr-harness:slice-close` 는 이제 겹친 파일과 손으로 푼 충돌 파일만 `/code-review` 의 경로 target 으로 주어 다시 리뷰합니다. 지금까지는 target 없이 불러서, 겹치지 않은 파일과 이미 고친 fix 까지 다시 리뷰했습니다. 경로 target 은 이름 붙은 파일을 diff 가 아니라 파일 전체로 읽으므로, 들어온 커밋이 건드리지 않은 코드의 지적도 나옵니다. 이 동작은 `high` 에서 파일 세 개로 한 번 확인했습니다. 파일 여러 개, 손으로 푼 충돌 파일, `medium`, 반복 실행은 확인하지 않았습니다. 경로에 공백, 따옴표, 역슬래시, 제어 문자, ASCII 밖의 문자가 있거나, `-` 로 시작하거나, 숫자뿐이거나, 브랜치 이름이나 `high` 같은 리뷰 수준 이름과 같거나, 파일이 지워졌으면, 그런 경로가 하나라도 있을 때 다시 리뷰 전체를 지금처럼 target 없이 부릅니다. 겹친 파일 목록은 `git -c core.quotepath=false diff --name-only` 로 구합니다.
- `/ywr-harness:slice-close` 의 close 기록에 `/code-review` task notification 의 usage 줄(소요 시간, tool 사용 수, token)을 적습니다. `/code-review` 는 무엇을 얼마나 읽었는지 보고하지 않으므로, 이 줄이 그 기록입니다. 시드 `docs/prompts/review-start.md` 와 `docs/prompts/ready-report.md` 도 같은 줄을 적게 합니다. 이미 있는 시드 파일은 `/ywr-harness:harness-init` 이 덮어쓰지 않으므로, 기존 repo 는 두 파일의 이 문장을 직접 옮기세요.
- `agent-model-warn` hook 의 안내 문구를 바로잡았습니다. 리뷰 단계도 sonnet 고정이라는 말을 지우고, slice close 리뷰는 세션 모델로 도는 `/code-review` 이고 그 fix check 는 `ywr-harness:worker` 가 맡는다고 적습니다. effort 안내는 역할별 수준(기계적 작업 low, 검증 절차 medium, 구현·조사 high)만 말하고, 없어진 skeptic·judge 단계를 더는 말하지 않습니다. hook 이 언제 말하는지는 그대로입니다.
- README, 온보딩 문서, 주석에서 없어진 리뷰 workflow 와 `reviewer` 에이전트를 가리키던 문구를 정리했습니다. 플러그인 에이전트는 이제 `worker`, `verifier`, `mech` 3종입니다.

## v0.81.5 — 2026-11-24

- `pre-push` 비밀 검사가 diff 를 읽지 못한 커밋을 검사한 것으로 세지 않습니다(ywr-harness ADR 0213). 지금까지는 `git show` 가 실패해도(예: 객체가 손상되었거나, 오프라인 partial clone 이라 blob 을 받을 수 없을 때) 그 커밋을 "scanned" 로 세고 push 를 통과시켰습니다. 이제 hook 은 그런 커밋의 SHA 를 알리고 push 를 막습니다. 다른 커밋에서 패턴이 걸렸다면 그것도 함께 알립니다. `git fsck` 로 손상을 확인하고, 빠진 객체를 remote 에서 다시 받는 등으로 저장소를 고친 뒤 다시 push 하세요.
- `pre-push` 가 `++` 로 시작하는 추가 줄을 검사하지 않던 문제를 고쳤습니다. 그런 줄은 diff 에서 파일 헤더처럼 `+++` 로 시작해서 걸러졌습니다. 이제 hook 은 파일 헤더 형식만 거릅니다.
- CI 의 비밀 검사 백스톱은 브랜치 생성, force push, `workflow_dispatch` 런에서 push 범위를 알 수 없습니다. 체크아웃의 `origin/<branch>` 가 이미 HEAD 를 가리키므로, 이런 런은 보통 0 커밋을 검사합니다. 지금까지는 이 사실이 로그 한 줄로만 남았습니다. 이제 런 요약에 `::warning::` 으로 표시됩니다. 커밋 검사는 PR 런이 맡습니다. 기본 브랜치에 hook 없이 force push 하는 경우를 막으려면 branch protection 을 켜세요.
- 이 버전의 hook 과 workflow 수정은 TOOLCHAIN 파일에 있습니다. `/ywr-harness:harness-init` 을 다시 돌려야 repo 에 반영됩니다. 세션 시작 안내가 차이를 알려 줍니다.

## v0.81.4 — 2026-11-23

- 이 버전은 v0.81.3 의 README 정정(dist 이슈 #17)을 배포합니다. v0.81.3 은 태그만 있고 배포되지 않았습니다. 그 태그의 CI 에서 selftest 한 건이 실패했습니다. 정정 내용은 아래 v0.81.3 항목에 있습니다.
- 실패한 건은 `session-start-version-announce.selftest.ps1` 의 8g 입니다. 이 케이스는 상태 파일을 130 ms 동안 잠갔는데, hook 의 재시도는 40-200 ms 안에 끝날 수 있었습니다. 그래서 결과가 기계의 속도에 달려 있었습니다. 이제 이 케이스는 시간을 재지 않습니다. hook 의 첫 rename 이 실패한 것을 확인한 뒤에 잠금을 풉니다.
- hook 자체는 바뀌지 않았습니다. 멤버가 할 일은 없습니다.

## v0.81.3 — 2026-11-23

- README 의 Windows 세션 정지 안내를 바로잡았습니다(dist 이슈 #17). 0.81.2 는 멤버에게 정지 기록이 없다고 적었지만, 기록이 있었습니다. 멈춘 세션의 `claude --debug` 로그와, 다른 세션이 남긴 명령·출력·시각이 서로 맞습니다.
- 그 기록에서 status line 프로세스는 마지막 API 요청과 같은 초에 시작됐습니다. 약 2분 뒤 그 프로세스는 스레드 하나가 suspend 된 채 CPU 시간이 없었습니다. canon 은 이것을 시작부터 멈춘 프로세스로 읽습니다. 이것은 추론입니다. 원인은 여전히 증명되지 않았습니다.
- 안내는 그대로입니다. suspend 된 프로세스를 직접 resume 하거나 종료하지 말고, 그 PC 의 보안 담당자에게 알리세요. 이 버전은 문서만 바꿉니다.

## v0.81.2 — 2026-11-21

- README 의 Status line 절에 Windows 세션 정지 안내를 더했습니다(dist 이슈 #17). 한 멤버 PC 에서 세션 전체가 212초 동안 멈췄습니다. 멤버가 전한 바로는 그때 status line 프로세스 하나의 모든 스레드가 suspend 상태였습니다. 원인은 증명되지 않았습니다. 멤버는 프로세스 생성을 가로채는 보안 프로그램을 의심합니다.
- 아래는 그 보고 한 건을 읽은 추론이고, 측정한 것이 아닙니다. suspend 된 프로세스는 코드를 실행하지 않으므로, status line 스크립트를 고쳐서 정지를 끝낼 수는 없어 보입니다. hook, Bash tool, MCP 서버처럼 Claude Code 가 띄우는 다른 프로세스도 같은 위험이 있을 수 있습니다. status line 은 명령을 돌리지 않는 세션에서도 응답마다 다시 뜹니다.
- 그런 PC 에서는 status line 을 끄면 프로세스 시작 횟수가 줄어듭니다. config dir 의 `settings.json` 에서 `statusLine` 키를 지우세요. Claude Code 2.1.327 이상이면 `/statusline delete` 를 입력해도 됩니다. 그 전 버전은 `CLAUDE_CONFIG_DIR` 이 다른 폴더를 가리킬 때 `~/.claude/settings.json` 에 씁니다. 이 명령은 Claude 에게 수정을 시키는 방식이므로, 세션이 멈춘 동안이 아니라 그 전에 쓰세요. installer 를 다시 돌리면 켜집니다. 위험이 없어지는 것은 아닙니다.
- suspend 된 프로세스를 직접 resume 하지 마세요. 보안 제품이 일부러 멈춘 것이면 그 검사를 우회하게 됩니다. 보안 담당자가 답하기 전에는 종료하지도 마세요. 붙잡힌 프로세스를 종료하면 보안 제품이 어떻게 반응하는지는 시험하지 않았습니다. README 의 읽기 전용 명령으로 멈춘 프로세스를 확인하고, `claude --debug` 로그의 `[event-loop-stall]` 줄과 함께 그 PC 의 보안 담당자에게 알리세요.
- 이 버전은 문서만 바꿉니다. status line 스크립트와 installer 는 그대로입니다.

## v0.81.1 — 2026-11-20

- `pre-push` 비밀 검사가 커밋 목록을 계산하지 못했을 때 조용히 통과하지 않습니다(ywr-harness ADR 0210). 원격 브랜치의 커밋을 fetch 하지 않은 채 force-push 하면 `git rev-list` 가 실패하는데, 지금까지는 그 push 가 검사 없이 통과했습니다. 이제 hook 은 어떤 remote 에도 없는 커밋 전체를 대신 검사하고 그 사실을 두 줄로 알립니다. 그 목록도 계산하지 못하면 push 를 막습니다. 그럴 때는 `git fetch` 뒤에 다시 push 하세요. 새 브랜치의 첫 push 에서 목록 계산이 실패해도 같이 막습니다.
- `pre-push` 가 조용히 통과하던 경로 세 개를 더 고쳤습니다. bare repo 에서도 검사가 돕니다. 지금까지는 work tree 를 찾지 못하면 아무 줄 없이 통과했습니다. stdin 의 마지막 줄에 줄바꿈이 없어도 그 줄의 ref 를 검사합니다. 위의 넓은 검사가 빈 목록을 내면(모든 커밋이 이미 remote 에 있을 때) 통과하면서 "0 commits ... were scanned" 한 줄을 찍습니다.
- `pre-push` 가 빨라졌습니다. 깨끗한 push 는 git 한 번과 grep 한 번으로 끝납니다. 작은 커밋 30개의 push 가 49초에서 1.6초로 줄었습니다(Windows 측정). 모든 커밋을 읽었다는 증거가 없거나 패턴이 걸리면 지금까지의 커밋별 검사를 그대로 돌립니다. 그래서 막는 조건과 보고 형식은 그대로입니다.
- 이 버전의 hook, 스크립트, docs 빌더 수정은 TOOLCHAIN 파일에 있습니다. `/ywr-harness:harness-init` 을 다시 돌려야 repo 에 반영됩니다. 세션 시작 안내가 차이를 알려 줍니다.
- `harness_gates.py` 와 `verify_map.py` 가 파일 인자를 repo root 기준 경로로 바꿔 읽습니다. `./CLAUDE.md`, 절대 경로, 역슬래시 경로, 하위 폴더에서 입력한 상대 경로가 이제 `ungrouped` 가 아니라 제 그룹으로 갑니다. 하위 폴더에서 준 root 기준 경로(`git diff --name-only` 의 출력)는 그대로 읽습니다. 같은 파일을 두 번 주면 한 번으로 셉니다.
- `harness_retro.py <rev>` 처럼 범위가 아닌 revision 하나를 주면, CLASS 검사가 전체 이력이 아니라 `<rev>..HEAD` 의 커밋만 읽습니다.
- `.harness.json` 의 `gates` 를 목록이 아닌 문자열로 쓰면 글자마다가 아니라 한 번만 경고합니다. 잘못된 `review.critical`, `review.harness_layer` 정규식도 파일마다가 아니라 한 번만 경고합니다. 커밋이 아직 없는 repo 의 review tier 줄은 이유를 `no commit yet` 으로 적습니다. `slice_note.py` 는 git 을 실행하지 못하면 journal 오류가 아니라 git 오류라고 말합니다.
- docs 빌더(`docs/build_docs.py`)가 큰따옴표 값 안의 `\"` 와 `\\` 를 읽습니다. 제목에 `\"` 가 있으면 index 에서 제목이 잘리던 문제가 없어집니다. 빌더는 모르는 인자와 값이 없는 `--version` 을 exit 2 로 거절하고 아무 파일도 쓰지 않습니다. 지금까지는 오타 `--chek` 가 전체 빌드를 돌렸습니다. `related_spec: [10]` 같은 숫자 항목에서 멈추지 않습니다. 링크의 `data:`, `vbscript:` 와 탭으로 쪼갠 `javascript:` 를 막습니다. `docs/check_docs.py` 가 Python 3.9 에서 import 됩니다. `build.sh` 는 아무도 읽지 않던 날짜 인자를 넘기지 않습니다.
- 세션 시작 hook 두 개(githooks 안내, scaffold 갱신 안내)가 `.githooks/` 나 `scripts/harness/` 가 없는 폴더에서는 git 을 띄우지 않고 끝납니다. 그런 폴더에서 hook 한 번이 약 230 ms 에서 약 100 ms 로 줄었습니다.
- 버전 안내 hook 이 상태 파일에서 읽은 값을 한 줄로 펴서 출력합니다. 세션 도중 `harness-init` 으로 `.harness.json` 이 생기면, delegation ledger 가 재시작 없이 다음 턴부터 기록합니다. 질문 알림 hook 은 tool 이름의 대소문자를 가리지 않습니다.
- status line installer 가 최상위가 객체가 아닌 `settings.json`(`[]`, `null`, `"x"`)을 만나면, PowerShell 오류 대신 직접 넣을 snippet 을 보여 주고 파일은 그대로 둡니다.
- 문구를 바로잡았습니다. 필수 도구 안내는 hook 개수를 말하지 않고, 스킬 이름을 `ywr-harness:` 로 적습니다. `report-issue` 의 초안 단계는 "nothing leaves the machine" 대신 "nothing is filed" 라고 말합니다. 초안은 원격을 fetch 하고 열린 이슈를 검색하기 때문입니다. README 의 hook 표와 개수, 설정 경로를 고쳤습니다. ADR, spec 템플릿은 산출물 네 개와 `narrows` 키를 말하고, 예시 파일명을 ASCII 로 씁니다. 비ASCII 경로의 문서는 파일 단위 gate 가 검사하지 않습니다.

## v0.81.0 — 2026-11-16

- `/ywr-harness:slice-close` 의 close record(slice 커밋 본문)에 confirmed high·medium 지적마다 `class:` 줄을 하나씩 적습니다(ywr-harness ADR 0208). 형식은 `class: <id> instance — <결정적 검사로 막을 수 없는 이유>` 또는 `class: <id> BACKLOG — <그 결함 유형을 막을 결정적 검사>` 입니다. `BACKLOG` 이면 `docs/handoff-archive/BACKLOG.md` 에도 항목을 덧붙입니다. 같은 지적의 `also_at` 위치는 한 줄을 같이 씁니다. low 에는 이 줄을 쓰지 않습니다. 지금까지는 이 판단이 스킬의 문장 하나였고, 실제 close 37건의 high·medium 108건 중 판단이 적힌 것이 0건이었습니다.
- 새 `commit-msg` hook 이 커밋 메시지의 리뷰 digest(`confirmed N (hX mY lZ)`)가 센 high·medium 수보다 `class:` 줄이 적은 커밋을 거절합니다. 피해 가는 방법은 `git commit --no-verify` 뿐입니다. 다른 커밋의 digest 를 인용한 메시지도 거절되니, 그럴 때는 `class:` 줄을 쓰거나 `--no-verify` 를 쓰세요. hook 은 먼저 Python 없이 메시지에 `confirmed` 라는 단어가 있는지 봅니다. 없으면 바로 통과합니다(Windows 측정 커밋당 약 +0.06 초). `#` 으로 시작하는 줄의 digest 도 셉니다. 있는데 Python 이나 `scripts/harness/harness_retro.py` 가 없으면 커밋을 거절합니다. harness-init 을 다시 돌리면 `.githooks/commit-msg` 가 놓입니다. 이미 다른 `commit-msg` hook(husky 등)이 있는 repo 에는 놓지 않고, 그 repo 에서는 post-commit 경고만 남습니다.
- post-commit slice retro 에도 같은 CLASS 검사가 생겼습니다. hook 을 거치지 않은 커밋을 알려 줍니다. 설정 없이 항상 켜져 있고, 커밋을 막지 않습니다. 이 버전 이전의 close 커밋이 범위에 들어가면 그 커밋들도 알림에 나옵니다. `scripts/harness/harness_retro.py` 는 TOOLCHAIN 이라 harness-init 을 다시 돌리면 반영됩니다.
- `docs/check_docs.py` 가 바뀐 spec 줄이나 새 ADR 에 남은 skeleton placeholder 를 거절합니다. `…` 가 들어 있는 꺾쇠 구간, `<judge:` 나 `<NO KEY SET` 으로 시작하는 구간이 대상입니다. change notes 같은 기록 섹션도 봅니다. 코드 구간 안의 텍스트와 `<!-- ste-lite: verbatim -->` 아래 블록은 보지 않습니다. `docs.ste_lite` 설정과 상관없이 커밋을 막습니다. 이 파일은 TOOLCHAIN 이라 harness-init 을 다시 돌리면 반영됩니다.
- `commit-msg` hook 이 git 의 comment string(`core.commentChar`, `core.commentString`)을 읽습니다(ywr-harness ADR 0209). 그 문자열로 시작하는 `class:` 줄은 git 이 커밋할 때 지울 수 있으므로 세지 않습니다. 예를 들어 `core.commentChar` 가 `-` 이면 `- class: ...` 줄은 세지 않으니, 앞의 `- ` 를 빼고 쓰세요. 거절 메시지가 그 문자열을 알려 줍니다. 이 설정을 읽는 git 호출은 통과할 close 커밋에서만 일어나며, Windows 측정 약 +0.06 초입니다. 설정을 읽지 못하면(git 없음 등) 커밋을 거절합니다.
- `harness_retro.py --coverage` 가 최근 200개 커밋의 close 를 모아 `class:` 줄 집계(`instance`, `BACKLOG`, 다른 형식, class 줄이 모자란 close)를 출력합니다. `/ywr-harness:slice-close` 는 커밋 뒤에 이 집계를 close 보고에 그대로 인용합니다. 0.81.0 이전의 close 는 class 줄이 없으므로 모자란 close 로 셉니다.
- harness-init 의 `REVIEW.md` 와 `docs/prompts/review-digest.md` 템플릿도 `class:` 줄을 말합니다. 이 파일들은 seed 라서 이미 scaffold 한 repo 에는 반영되지 않습니다. 옛 문구가 새 규칙과 어긋나지 않으므로 고치지 않아도 됩니다. 스킬이 `class:` 줄을 요구합니다.

## v0.80.0 — 2026-11-16

- harness-init 은 seed 파일을 덮어쓰지 않습니다. 그래서 이미 scaffold 한 repo 의 `CLAUDE.md`, `.claude/CLAUDE.md`, `REVIEW.md`, `docs/prompts/review-digest.md`, `docs/prompts/ready-report.md` 에는 0.77.0~0.79.0 에서 바뀐 옛 규칙 문구가 남을 수 있습니다. 이제 세션을 시작할 때 그런 문구가 남은 파일을 알려 줍니다(ywr-harness ADR 0207). 알림에는 파일, 옛 문구, 그 문구를 뺀 릴리스와 ADR, 현재 문구가 있는 플러그인 템플릿 폴더가 나옵니다. 파일을 고칠 때까지 세션을 시작할 때마다 알립니다. 대상 문구는 옛 seed 에만 있던 문장입니다. 직접 쓴 문장이 그 문구를 그대로 담고 있으면 그 문장도 알림에 나옵니다. 플러그인은 파일을 고치지 않고 알리기만 합니다.
- repo 의 `CLAUDE.md` 에 옛 seed 불릿 `The close is owner-typed` 나 `bounded re-review` 가 남아 있어도, 세션 시작 안내가 그 규칙의 현재 문구(close 규칙, 리뷰 1회 규칙)를 말합니다. 0.79.0 까지는 그 불릿이 있으면 그 규칙을 말하지 않았습니다. 그래서 그런 repo 에서도 이제 모델이 close 를 직접 부를 수 있습니다. 옛 문구가 남은 prompts 파일보다 현재 규칙이 우선합니다.

## v0.79.0 — 2026-11-16

- `/ywr-harness:slice-close` 가 confirmed low 지적을 처분하지 않고 목록으로만 남깁니다(ywr-harness ADR 0206). close record(slice 커밋 본문)에 low 마다 id, 제목, `file:line`, `also_at` 개수를 한 줄씩 적습니다. low 에는 세 가지 처분(fixed · valid, no action · false on reading), fix check, "같은 종류의 결함인가" 판단이 더 이상 없습니다. low 를 그 slice 에서 고쳤으면 그 줄에 `fixed`(일부 위치만 고쳤으면 `fixed in part` 와 고친 위치)만 붙이고, 고친 파일은 다른 fix 처럼 fix gate 를 다시 돌립니다. 리뷰가 `unverified` 로 표시한 low 와 scope 밖 low 도 목록에 `unverified` 표시와 함께 올립니다. low 목록은 handoff 나 open item 으로 옮기지 않고, 다음 slice 후보로 추천하지도 않습니다. high·medium 지적은 지금 규칙 그대로입니다.
- 세션 시작 안내의 리뷰 규칙과 리뷰 workflow 설명도 같은 규칙을 말합니다: fix check 는 high·medium 지적에만 합니다. harness-init 의 `docs/prompts/review-digest.md`, `docs/prompts/ready-report.md`, `REVIEW.md` 템플릿도 같은 규칙을 말합니다. 이 파일들은 seed 라서 이미 scaffold 한 repo 에는 반영되지 않습니다. 그런 repo 는 세 파일의 처분 불릿과 "Finding disposition" 문단을 새 템플릿과 같게 고치세요.

## v0.78.0 — 2026-11-14

- 이제 `/ywr-harness:auto` 없이도 메인 세션의 모델이 `ywr-harness:slice-close` 를 직접 부를 수 있습니다(ywr-harness ADR 0201). 스킬의 `disable-model-invocation` 잠금을 풀었습니다. 모델은 ready report 뒤에 열린 owner 질문을 AskUserQuestion 으로 먼저 묻고, 모든 질문에 답을 받은 뒤 close 를 부릅니다. close 가 하는 일은 그대로입니다(gate, 리뷰, verify, handoff, commit 하나). subagent 의 호출은 거절합니다. 직접 입력하는 `/ywr-harness:slice-close` 도 그대로 쓸 수 있습니다. 0.76.0 의 auto 전용 close gate(브랜치 조건 포함)는 없어졌습니다.
- Windows 에서 모델이 AskUserQuestion 으로 질문하면 Windows 알림이 뜹니다(ywr-harness ADR 0202). 알림은 포커스를 가져가지 않고, 답하거나 "해제" 를 누를 때까지 화면에 남습니다. 답하면 알림이 저절로 사라집니다. 알림 앱 이름은 Windows PowerShell 로 표시됩니다. 끄려면 user settings 의 `env` 에 `"YWR_HARNESS_QUESTION_NOTIFY": "0"` 을 넣으세요. 방해 금지 모드에서는 알림이 뜨지 않습니다. macOS·Linux 에서는 아무것도 하지 않습니다.
- `/ywr-harness:auto` 모듈이 화면 우측 상단에 띄우던 toast 를 없앴습니다(ywr-harness ADR 0202). stage 상태는 `/ywr-harness:auto status` 로 봅니다. 스위치를 켜 둔 checkout 은 `/ywr-harness:auto off` 로 끌 수 있습니다.
- 세션 시작 안내의 close 규칙과 harness-init 의 `docs/prompts/ready-report.md` 템플릿이 위 규칙을 말합니다. 이 템플릿은 seed 라서 이미 scaffold 한 repo 에는 반영되지 않습니다. 그런 repo 는 그 파일의 owner 질문 불릿과 마지막 두 불릿을 새 템플릿과 같게 고치세요. repo 의 `CLAUDE.md` 에 `The close is owner-typed` 로 시작하는 옛 seed 불릿이 남아 있으면, 모델은 그 불릿을 따라 close 를 직접 부르지 않습니다. 그 불릿을 지우면 세션 시작 안내가 새 규칙을 말합니다.

## v0.77.0 — 2026-11-13

- 리뷰 fix 는 같은 slice 에서 다시 리뷰하지 않습니다(ywr-harness ADR 0200). 땜질이든 새 메커니즘이든 같습니다. fix 는 지금처럼 gate 재실행, finding 별 fix check, high 의 fix proof 로 닫습니다. 0.74.2 의 bounded re-review 와 그 생략을 owner 에게 묻던 질문은 없어졌습니다. 그래서 auto gate 경로의 close 가 이 질문 때문에 멈추지 않습니다.
- 더 리뷰가 필요한 fix 는 세션이 판단해서 open item 으로 넘깁니다: `python scripts/harness/slice_note.py add risk "open item: review <files and lines> of the <id> fix; <why>"`. close 가 이 노트를 handoff 의 open item 으로 옮기고, close record 에 넘긴 fix 를 적습니다. 넘긴 것이 없으면 `none` 이라고 적습니다.
- harness-init 의 `docs/prompts/review-digest.md` 와 `docs/prompts/ready-report.md` 템플릿도 같은 규칙을 말합니다. 이 템플릿은 seed 라서 이미 scaffold 한 repo 에는 반영되지 않습니다. 그런 repo 는 두 파일의 재리뷰 불릿을 새 템플릿과 같게 고치세요. `CLAUDE.md` 에 0.72.0 이전 seed 의 `bounded re-review` 불릿이 남은 repo 도 그 불릿을 지우면 세션 시작 안내가 새 규칙을 말합니다.

## v0.76.0 — 2026-11-12

- `/ywr-harness:auto` 가 켜져 있는 세션에서는 모델이 `slice-close` 를 부를 수 있습니다(ywr-harness ADR 0198). auto 모듈은 다섯 조건이 모두 맞을 때만 호출에 답하고 스킬 본문을 돌려줍니다: 메인 루프의 호출, 켜진 스위치, 이 세션에서 입력한 `/ywr-harness:auto on` 의 기준값, 그 기준값과 일치하는 입력, 기본 브랜치(`origin/HEAD` 가 가리키는 브랜치)가 아닌 브랜치 위의 `HEAD`. 스위치가 꺼져 있거나 읽기·git 호출이 실패하면 예전처럼 호스트가 호출을 거절합니다. 스위치가 켜져 있는데 조건이 하나라도 안 맞으면 맞지 않은 조건을 모두 알리며 거절하고 직접 입력하는 방법을 안내합니다. 직접 입력하는 `/ywr-harness:slice-close` 는 그대로입니다. 할 일은 없습니다.
- 세션 시작 안내의 slice-close 규칙과 harness-init의 `docs/prompts/ready-report.md` 템플릿이 위의 auto 예외를 말합니다. 이 세션에서 `/ywr-harness:auto on` 을 입력했고 입력 파일이 그대로이며 `HEAD` 가 기본 브랜치(`origin/HEAD` 가 가리키는 브랜치)가 아니면, 열린 owner 질문이 없을 때 ready report 뒤에 메인 루프의 모델이 `ywr-harness:slice-close` 를 직접 부르라고 안내합니다. 거절되면 멈추고 직접 입력을 요청합니다. 이 템플릿은 seed 라서 이미 scaffold 한 repo 에는 반영되지 않습니다. auto 루프를 쓸 repo 라면 그 파일의 마지막 불릿을 새 템플릿과 같게 고치세요. verify 절차서는 `index: STALE` 줄을 보고 docs index 를 다시 만듭니다.
- release 전 prompt audit 에 따라 모델이 읽는 문구 몇 곳을 정리했습니다. slice-close 의 문자열 scope 금지 근거, 캐논 전용 관례(`*.selftest.ps1`, `jq`), 이슈 번호와 옛 호스트 버전 서술이 대상입니다. 할 일은 없습니다.

## v0.75.1 — 2026-11-12

- 리뷰 기준 파일 `REVIEW.md` 의 finding 처분 규칙이 없어진 handoff 섹션(§Next actions)을 가리키던 문장을 고쳤습니다. 이제 handoff 의 §Open items 는 결함 class 를 할 일, 소유자 결정 또는 트리거로만 받고, 나머지는 BACKLOG 원장에 둡니다(ywr-harness ADR 0195). 0.75.0 릴리스의 prompt audit 이 찾은 High 입니다. 할 일은 없습니다.

## v0.75.0 — 2026-11-12

- 적대 리뷰 워크플로가 모든 세션에서 같은 sonnet 고정값으로 돕니다(ywr-harness ADR 0197). Opus 세션에서 모든 워커를 opus · effort low 로 돌리던 분기를 없앴습니다. 두 번의 동시 비교 측정에서 opus · low 는 더 빠르지 않았고, finder 가 파일에 없는 줄 번호를 인용했습니다. 측정은 Fable 세션에서 띄웠고, recall 과 Opus 세션에서 띄운 실행은 확인하지 않았습니다.
- `args.sessionModel` 은 더 이상 쓰지 않습니다. 넘겨도 리뷰는 그대로 돌고, `[retired]` 로그 한 줄과 `stats.worker_pins.ignored` 로 알립니다. 저장소 `CLAUDE.md` 의 리뷰 호출에서 `sessionModel` 을 지워도 됩니다.
- 세션 시작 훅이 `sessionModel` 을 넣으라고 안내하던 줄(ywr-harness ADR 0190)을 없앴습니다. `agent-model-warn` 의 안내도 바뀌었습니다: ywr-harness 의 워커와 리뷰 단계는 opus·fable 을 쓰지 않습니다.
- 0.75.0 릴리스의 prompt audit 이 찾은 문구 네 곳을 고쳤습니다. 할 일은 없습니다. `/ywr-harness:update` 는 설치 항목이 없으면 멤버가 직접 설치하지 말고 소유자에게 물으라고 안내합니다(ywr-harness ADR 0143). 버전 안내 훅은 업데이트가 다음 세션 시작이나 `/reload-plugins` 에서 적용된다고 적습니다. `/ywr-harness:verify` 절차와 `ywr-harness:reviewer` 설명의 낡은 근거와 표현도 바로잡았습니다.

## v0.74.3 — 2026-11-11

- ADR 이 다른 ADR 의 결정 일부를 바꾸면(좁히면) 새 ADR 의 frontmatter 에 `narrows: [번호]` 를 적습니다(ywr-harness ADR 0196). 옛 ADR 은 고치지 않습니다. docs 빌더가 반대 방향을 만들어 넣습니다. `docs/INDEX.md` 에서는 좁혀진 ADR 의 상태 칸에 ` · narrowed by #N` 이 붙고, `index.json` 의 graph 에는 `narrowed_by` 가, `docs.html` 의 메타 패널에는 양방향 링크가 생깁니다. 결정 전체를 바꾸는 경우는 지금처럼 `supersedes` 를 씁니다.
- `narrows` 를 쓰지 않는 저장소의 생성물은 바이트 단위로 그대로입니다. 할 일은 없습니다. `/ywr-harness:harness-init` 을 다시 실행하면 새 빌더와 ADR 템플릿, `docs/README.md` 가 놓입니다. `narrows` 값이 ADR 번호 목록이 아니거나, 없는 ADR 번호나 자기 번호를 가리키면 빌드가 파일 이름을 대고 멈춥니다.
- 0.74.2 릴리스의 prompt audit 이 찾은 문구를 고쳤습니다. `ywr-harness:mech` 와 `ywr-harness:verifier` 에이전트 설명에 둘의 경계를 적었습니다. 선언된 검증 절차와 slice close 를 결정하는 실행은 `verifier` 에 맡깁니다. `mech` 는 저장소의 `CLAUDE.md` 를 읽지 않기 때문입니다.
- `ywr-harness:reviewer` 에이전트의 설명과 본문에 dedupe 레그를 더했습니다. 프롬프트가 읽기를 금지한 레그는 파일을 읽지 않습니다.
- 세션 시작 훅의 리뷰 규칙이 리뷰 기준 파일을 `.harness.json` 의 `review.canon` 이 가리키는 파일로 안내합니다. 기본값은 지금처럼 저장소 루트의 `REVIEW.md` 입니다.

## v0.74.2 — 2026-11-10

- 0.74.1 릴리스의 prompt audit 이 찾은 문구 세 곳을 고쳤습니다. 할 일은 없습니다.
- `/ywr-harness:slice-close` 가 재리뷰를 여는 기준을 `docs/prompts/review-digest.md` 와 맞췄습니다. fix 의 hunk 가 finding 의 줄 밖으로 나가면(옮긴 호출, 다른 함수, 새 분기) 한 번의 bounded re-review 대상입니다. 새 surface 를 더하는 fix 와 원래 scope 밖의 critical surface 를 건드리는 fix 도 지금처럼 대상입니다. 대상인 재리뷰를 건너뛰는 결정은 owner 만 합니다. ready report 가 묻고, 답이 없으면 close 가 다시 묻습니다.
- `ywr-harness:reviewer` 에이전트 설명에 세 가지를 더했습니다. 이 에이전트는 프로젝트와 사용자의 `CLAUDE.md` 를 읽지 않습니다. 요청이 이 에이전트를 지명하지 않는 임시 리뷰에는 `ywr-harness:worker` 를 씁니다. 고정값 sonnet · effort medium 은 직접 spawn 할 때만 적용되고, 리뷰 workflow 는 호출마다 model 과 effort 를 정합니다.
- `/ywr-harness:slice-close` 의 emitter 출력 설명을 실제 출력과 맞췄습니다. close record 에 들어가는 여섯 부분 외에 `review canon:` 줄이 있고, handoff 를 선언한 저장소에는 `handoff:` 줄이, `.githooks/` 가 있는 저장소에는 `hooks:` 줄이 나옵니다.

## v0.74.1 — 2026-11-10

- `/ywr-harness:harness-init` 이 놓는 `docs/README.md` 에 "When a change needs an ADR" 절을 추가했습니다(ywr-harness ADR 0195). 숫자·한도·임계값·타임아웃 같은 상수의 값만 바뀌면 ADR 을 쓰지 않습니다. 그 값을 적은 spec 절을 고치고, 그 spec 의 change notes 절에 날짜가 있는 한 줄(이전 값, 새 값, 이유, 측정)을 남깁니다.
- 선택지 사이의 결정, 메커니즘의 추가·제거, 기존 ADR 을 뒤집거나 좁히는 변경은 지금처럼 ADR 을 먼저 씁니다.
- 할 일은 없습니다. 기존 저장소의 `docs/README.md` 는 `/ywr-harness:harness-init` 을 다시 실행할 때 새 문구로 바뀝니다.

## v0.74.0 — 2026-11-05

- orcait-co/qad-adaptive-2025-ep 가 보고한 dist #15 의 요청을 반영했습니다.
- `/ywr-harness:harness-init` 을 다시 실행하면 `.harness.json` 의 drift note 가 `review.docs_only` 값도 비교합니다(ywr-harness ADR 0191). 템플릿은 리뷰하는데 저장소의 정규식이 리뷰를 면제하는 경로가 있으면, 그 경로와 템플릿 값을 한 줄로 알려 줍니다. 예전 값의 정규식 `^docs/` 와 `^[^/]*\.md$` 는 `CLAUDE.md`, stage prompt, `docs/` 의 스크립트를 리뷰 없이 통과시킵니다.
- 저장소 값이 템플릿보다 좁으면(더 많이 리뷰하면) 안내하지 않습니다. 안내가 나오면 그 경로가 모두 리뷰되도록 `review.docs_only` 를 좁히세요. 안내는 검사한 경로만 보므로, 확실한 방법은 템플릿 값으로 바꾸는 것입니다. 안내가 `probe skipped`, `listing stopped`, `not compared` 줄을 내면 비교가 끝나지 않은 것이니 값을 직접 확인하세요.

## v0.73.6 — 2026-11-05

- 세션 시작 훅이 소비 저장소에 알려 주는 리뷰 호출 예시에 `sessionModel` 인자를 넣었습니다. Opus 세션이 이 인자를 넘기면 리뷰 워커가 모두 opus · effort low 로 돌아갑니다(ywr-harness ADR 0099). 인자가 빠지면 오류 없이 고정 모델로 돌았습니다.
- 저장소 `CLAUDE.md` 에 0.72.0 이전의 리뷰 bullet 이 남아 있으면 훅은 리뷰 규칙을 반복하지 않습니다. 그 bullet 에는 `sessionModel` 이 없으므로, 이제 훅이 `sessionModel` 을 넘기라는 한 줄을 덧붙입니다(ywr-harness ADR 0190). 저장소 파일에 `sessionModel` 이 있으면 이 줄은 붙지 않습니다.
- 할 일은 없습니다. 다음 세션부터 적용됩니다. 예전 bullet 을 지우면 플러그인이 현재 규칙 전체를 알려 줍니다(ywr-harness ADR 0183).

## v0.73.5 — 2026-11-05

- `/ywr-harness:auto` 사이드 체크가 요청하는 답의 토큰 상한을 400에서 1024로 올렸습니다(ywr-harness ADR 0189). 측정한 답은 400 토큰을 자주 넘었지만 지금 Claude Code 는 잘라내지 않았습니다. 나중에 상한을 실제로 적용하는 버전이 나와도 답이 문장 중간에서 잘리지 않게 하려는 것입니다.
- 지금 답의 길이와 속도는 그대로입니다. 할 일은 없습니다.

## v0.73.4 — 2026-11-04

- 하네스 스크립트가 부르는 git 이 `color.status`, `color.branch`, `color.showBranch` 도 끕니다. 지금 읽는 git 출력에는 영향이 없고, 나중에 이 명령들을 읽게 될 때를 대비한 것입니다.
- 기존 저장소는 할 일이 없습니다. 놓인 스크립트는 `/ywr-harness:harness-init` 을 다시 실행할 때 함께 갱신됩니다.

## v0.73.3 — 2026-11-04

- orcait-co/aws 가 보고한 dist #14 의 결함을 고쳤습니다.
- git 설정에 `color.grep=always` 가 있으면 retro 의 SIZE 경고와 `--coverage` 의 큰 파일 목록이 경고 없이 비던 문제를 고쳤습니다. 하네스 스크립트가 부르는 git 은 이제 색을 쓰지 않습니다.
- retro 의 SIZE 가 이름만 바꾼 파일(`git mv`)을 1,000줄을 새로 넘은 것으로 보고하지 않습니다. 이름을 바꾸면서 1,000줄을 넘게 늘어난 파일은 계속 보고합니다(ywr-harness ADR 0188).
- `docs/check_docs.py` 의 R8 검사가 닫힌 대괄호나 큰따옴표 안의 세미콜론, 그리고 em dash 엔티티(`&mdash;`, `&#8212;`, `&#x2014;`) 하나만 든 표 셀을 문제로 보지 않습니다. 인치 표기(`3"`)처럼 닫히지 않은 따옴표는 세미콜론을 감추지 않습니다. `docs.ste_words` 안의 `//` 키는 주석으로 읽습니다.
- 저장소에 놓인 스크립트는 `/ywr-harness:harness-init` 을 다시 실행하면 갱신됩니다.

## v0.73.2 — 2026-11-02

- auto 사이드 체크가 모델에게 주는 지시문이 답 길이를 "세 문장 이하" 대신 "짧게"로 안내하고, 그 이유(메인 세션이 컨텍스트로 읽고, 답에 토큰 상한이 있음)를 함께 적습니다. 답이 조금 길어질 수 있습니다.
- update·artifact-publish skill 본문에서 예전 동작과 비교하는 문구와 측정 날짜를 걷어냈습니다. 규칙과 동작은 그대로입니다.
- auto 스위치의 `review-digest` 단계가 실제 리뷰에서도 동작합니다. 리뷰는 몇 분 걸리고 그동안 세션이 쉬므로, 리뷰가 끝났다는 알림이 새 턴으로 들어옵니다. 지금까지는 이 경로를 놓쳐서 결정 프롬프트와 부가 검사가 붙지 않았습니다(ywr-harness ADR 0187).
- 기존 저장소는 할 일이 없습니다.

## v0.73.1 — 2026-11-01

- reviewer·mech 에이전트와 verify·artifact-publish·slice-close skill 본문에서 측정 경위와 반복 문단을 걷어냈습니다. 규칙은 그대로이고, 모델이 매번 읽는 문구만 줄었습니다. 드문 경우인 예전 digest 처리는 `/ywr-harness:slice-close` 의 `reference.md` §Old-digest 로 옮겼습니다.
- `/ywr-harness:harness-init` 이 놓는 `docs/prompts/review-digest.md` 가 리뷰 결과의 처리 방식을 slice-close 와 같은 세 가지(fixed · valid, no action · false on reading)로 안내합니다. 이미 그 파일이 있는 저장소는 새 문구로 바꾸려면 직접 고쳐야 합니다.

## v0.73.0 — 2026-11-01

- 훅이 세션에 넣는 안내, skill 본문, 플러그인 스크립트의 출력이 정본 기록을 `ywr-harness ADR NNNN` 형식으로만 가리킵니다(ywr-harness ADR 0185). 접두 없이 번호만 쓴 ADR 참조를 모델이 저장소 자신의 ADR 로 읽는 문제를 막습니다. 동작은 바뀌지 않습니다.
  `/doctor prompt-audit` 가 이 문제를 찾았습니다. 0.71.1 은 `/ywr-harness:harness-init` 이 놓는 파일에만 같은 규칙을 적용했습니다. 기존 저장소는 할 일이 없습니다.

## v0.72.0 — 2026-11-01

- **기존 저장소가 할 일(선택)**: 저장소 `CLAUDE.md` 의 `## Working principles` 에서 harness 절차 bullet 을 지우세요. 지울 bullet 은 Artifact 제목, adversarial review 호출, 슬라이스당 1회 리뷰, owner-typed close, slice 노트, handoff bullet 입니다. 일반 규칙 bullet(ADR 먼저, secrets, `docs/adr` append-only, 결정적 게이트 먼저)은 org guide 에 이미 있습니다. `## Deliverable length` 섹션도 org guide v1.20 으로 옮겨집니다(ADR 0183).
  지우지 않아도 slice 규칙은 두 번 로드되지 않습니다. 하지만 그 저장소는 예전 문구를 계속 쓰고 이후 규칙 변경을 받지 못합니다. 일반 규칙 bullet 과 `## Deliverable length` 섹션은 org guide 와 겹치므로, 지울 때까지 두 번 로드됩니다.
- harness 저장소(`.harness.json` 이 있는 scaffold 저장소)에서 세션이 시작되면 플러그인이 slice 규칙을 모델에게 알려 줍니다. 규칙은 review 호출, 슬라이스당 1회 리뷰, owner-typed close, handoff 키, Artifact 규칙입니다. 이전에는 `CLAUDE.md` seed 가 이 규칙을 담았습니다. 이제 규칙 변경이 플러그인 업데이트로 모든 저장소에 전달됩니다.
  저장소 `CLAUDE.md`(또는 `.claude/CLAUDE.md`)에 예전 seed 사본이 있으면 플러그인은 그 규칙을 반복하지 않고, 규칙마다 따로 판단해 한 줄 안내만 붙입니다. 워크플로 이름이나 명령을 언급만 한 것은 사본으로 보지 않습니다. 지금까지 두 번 로드되던 slice 노트 규칙도 이제 한 번만 로드됩니다.
- 새 저장소의 `CLAUDE.md` seed 가 4,880 B 에서 1,152 B 로 줄었습니다. `## Working principles` 에는 규칙의 출처를 알리는 bullet 하나만 남습니다.

## v0.71.1 — 2026-11-01

- `/ywr-harness:harness-init` 이 저장소에 놓는 스크립트·git hook·CI 워크플로의 주석을 다시 썼습니다. 각 주석이 정본 문서 없이도 이유를 설명하고, 정본 기록은 `ywr-harness ADR NNNN` 형식으로만 가리킵니다(ADR 0182).
  번호만 있던 `ADR 0062` 같은 참조는 저장소 자신의 ADR 과 번호가 겹쳐 엉뚱한 문서를 가리켰습니다. 출력 메시지의 참조도 같은 형식으로 바꿨습니다. 동작은 바뀌지 않습니다.
  스크립트·git hook·CI 워크플로·`docs/README.md` 는 다음 `/ywr-harness:harness-init` 실행 때 반영됩니다. `.harness.json`·`CLAUDE.md`·`REVIEW.md`·`.gitignore` seed 의 같은 수정은 새 저장소에만 들어갑니다. 기존 저장소는 할 일이 없습니다.

## v0.71.0 — 2026-11-01

- **기존 저장소가 할 일**: `/ywr-harness:auto` 를 쓰려면 `/ywr-harness:harness-init` 을 다시 실행하세요. stage prompt 파일 두 개를 받고, 선언이 빠졌다는 안내(drift note)를 봅니다.
  기존 `.harness.json` 은 바뀌지 않으므로 `decision_prompts` 선언은 직접 추가하고, `review.docs_only` 에서 `docs/prompts/` 에 걸리는 정규식마다 `^docs/` 바로 뒤에 `(?!prompts/)` 를 넣으세요(ADR 0180).
- `/ywr-harness:harness-init` 이 `/ywr-harness:auto` 용 stage prompt 를 `docs/prompts/review-digest.md` 와 `docs/prompts/ready-report.md` 로 놓고, 새 `.harness.json` 템플릿이 두 stage 를 이 경로로 선언합니다.
  이미 있는 파일은 그대로 둡니다. 스위치를 켜지 않으면 아무 일도 하지 않습니다. `check` 는 넣지 않았으니 답을 먼저 읽어 본 뒤 stage 마다 직접 켜세요.
- 스위치가 켜져 있는 동안 stage 마다 git 디렉터리의 `ywr-harness/auto-stages.jsonl` 에 한 줄(시각, stage, 결과, side check 결과, ms)을 남기고, `/ywr-harness:auto status`·`on`·`off` 가 마지막 줄을 `최근 stage:` 로 보여 줍니다.
  최근 200줄만 남깁니다. 측정용이며, 셸이 쓸 수 있으므로 stage 가 실행됐다는 증거는 아닙니다.
- 템플릿의 `review.docs_only` 첫 정규식이 `docs/prompts/` 를 제외합니다. prompt 파일은 이후 모든 세션의 동작을 바꾸므로, 이 파일만 바뀐 변경도 리뷰 면제가 되지 않습니다.
- `ready-report` prompt 가 `fix_proof.py check` 출력과 verify 판정을 ready report 에 인용하라고 요청합니다.
- 선언이 없으면 `/ywr-harness:auto status`·`on`·`off` 가 선언 형식과 `/ywr-harness:harness-init` 안내도 함께 보여 줍니다.
- 로그 파일을 쓰지 못해도 그 stage 는 그대로 진행합니다. 스위치가 꺼져 있으면 stage 에서 로그를 읽지도 쓰지도 않습니다.
  이미 있는 로그를 읽지 못하면 덮어쓰지 않고 그대로 둡니다. 마지막 줄이 기록 형식이 아니면 `(형식이 맞지 않는 줄)` 로 보여 줍니다(ADR 0181).
- `/ywr-harness:harness-init` 이 새 저장소에 놓는 `docs/adr/0001-adopt-docs-as-code.md` 를 STE-lite 로 다시 썼습니다. 이전 seed 는 첫 커밋의 pre-commit STE-lite 게이트에서 R3·R5 위반으로 막혔습니다(dist issue #13). R8 위반은 안내로만 나왔습니다.
  선택지·결정·결과는 같습니다. 이미 첫 커밋을 한 저장소는 할 일이 없습니다. harness-init 은 이미 있는 seed 를 덮어쓰지 않습니다.

## v0.70.0 — 2026-10-29

- 새 명령 **`/ywr-harness:auto`** (`on` · `off` · `status`) 가 생겼습니다. 이 checkout 에서만 자율 모드를 켭니다.
  상태는 git 디렉터리에 저장되므로 커밋되지 않고, 다른 clone 은 꺼진 채로 남습니다. 명령은 모델 호출 없이 바로 답합니다.
- 켜져 있고 `.harness.json` 에 `decision_prompts` 가 선언되어 있으면, 세 시점에 저장소의 prompt 파일을 Claude 의 입력에 덧붙입니다.
  세 시점은 adversarial review 호출, 그 digest 알림, `harness_gates.py --tree` 실행입니다(ADR 0174, ADR 0175).
- 항목에 `"check": true` 를 두면 그 시점의 데이터를 `sonnet` 모델에 한 번 물어 답도 함께 덧붙입니다. 그 시점은 답을 기다립니다(측정 약 1초, 최대 30초).
- 켜져 있는 동안 Claude 와 서브에이전트는 편집 도구로 `.harness.json` 과 선언된 prompt 파일을 고칠 수 없습니다. 스위치 파일은 켜짐·꺼짐과 관계없이 편집 도구로 쓸 수 없습니다. 꺼져 있으면 그 외에는 아무 일도 하지 않습니다.
- `/ywr-harness:auto on` 은 세션마다 다시 입력해야 합니다(ADR 0176). 입력할 때 `.harness.json` 과 선언된 prompt 파일의 해시를 그 세션의 메모리에 기록하고, 시점마다 다시 비교합니다.
  셸 명령 등으로 입력이 바뀌었거나 이 세션에서 명령을 입력하지 않았으면(새 세션, `--resume`, 플러그인 다시 불러오기) 그 시점의 prompt 와 확인 답을 넣지 않고 알림(toast)과 한 줄 안내만 남깁니다.
  바뀐 내용을 확인한 뒤 `on` 을 다시 입력하면 새 기준값을 쓰고, 응답에 이전 기준값과 달라진 파일을 적습니다.
- 이 보호는 한 세션 안에서만 유효합니다. `on` 은 입력한 순간 디스크에 있는 파일을 그대로 믿으므로, 루프의 launch 명령이 새 세션마다 `on` 을 보내면 이전 세션이 셸로 고친 내용도 아무 확인 없이 기준값이 됩니다.
  루프에 쓰려면 `on` 을 보내기 전에 입력 파일을 따로 확인하세요. 세션을 넘는 보호는 루프 host 를 정할 때 다룹니다.
- 선언이 없는 저장소와 스위치를 켜지 않은 멤버에게는 동작 변화가 없습니다.
- 이 기능은 플러그인의 hooks module 이 처리하므로 Claude Code 2.1.287 이상에서 mod 가 허용될 때만 동작합니다. `disableAllHooks`, `--safe-mode`, managed `allowManagedModsOnly` 에서는 명령이 아무것도 바꾸지 않았다고 안내만 합니다.
- 배치된 CI(`harness-gates.yml`)가 `npx` 게이트를 돌리기 전에 저장소가 선언한 Node 를 설치합니다(ADR 0177, dist issue #12).
  게이트 디렉터리의 `.nvmrc` → `.node-version` → `package.json` 의 `volta.node` 순으로 읽고, 하위 디렉터리에 선언이 없으면 루트의 `.nvmrc`·`.node-version` 을 봅니다.
  `engines.node`·`devEngines.runtime` 은 버전을 고르는 값이 아니라 범위라서 Node 를 설치하지 않고, 로그 줄에 범위를 적고 `.nvmrc` 커밋을 권합니다(ADR 0178). `>=18` 같은 범위만 둔 저장소는 지금처럼 러너 이미지의 Node 를 씁니다.
  지금까지는 러너 이미지의 Node(ubuntu-latest 는 22.x)로 `npm ci` 를 돌려서, Node 24 를 `engines` 와 `engine-strict` 로 요구하는 저장소는 게이트가 하나도 돌지 않고 실패했습니다.
- Node 를 선언하지 않은 저장소는 지금처럼 러너 이미지의 Node 를 씁니다. 게이트 디렉터리들이 서로 다른 버전을 선언하면 경고를 남기고 러너 이미지의 Node 를 씁니다. 반영하려면 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행하세요.

## v0.69.16 — 2026-10-27

- 멤버 쪽 동작 변화는 없습니다. canon의 read-set audit이 읽는 선언(`selftest-reads.json`의 `real_tree`)에 `manifest-gate.selftest`가 읽는 `scripts/slice_note.py`를 추가했습니다.
  0.69.14에서 템플릿에 vendored된 이 파일이 선언에서 빠져 있어 audit이 이 suite를 FAIL로 판정했습니다. suite 선택(`-Changed`)과 vendored 사본 검사는 바뀌지 않습니다.

## v0.69.15 — 2026-10-26

- 플러그인 업데이트 전(0.69.11 미만)에 돌린 adversarial review의 digest로도 `/ywr-harness:slice-close`의 fix proof 단계를 통과할 수 있습니다(ADR 0173, dist 이슈 #11).
  예전 digest에는 `high_ids`가 없으므로 `fix_proof.py check`가 `confirmed N (hX mY lZ)`와 `rejected R` 수를 대신 읽습니다.
- check가 확정 high 수만큼 키 `H1`, `H2`, …를 직접 만듭니다. `H<n>`은 review 결과 `confirmed` 목록의 n번째 high이며, 각 키는 지금처럼 증명하거나 waive합니다.
  예전 digest에는 rejected 지적의 심각도가 없으므로 `rejected`가 1 이상이면 check가 exit 3으로 끝나고, owner가 그 지적들을 확인합니다.
  이때 review 결과의 rejected 지적마다 심각도, 제목, 투표 결과를 질문에 인용합니다. 두 번째 전체 review는 필요 없습니다.
- `check`가 exit 2로 끝나면(digest·키·git·journal 입력을 읽지 못함) close는 고친 입력으로 exit 0, 1, 3 중 하나가 나올 때까지 멈춘다는 규칙을 SKILL.md에 적었습니다.

## v0.69.14 — 2026-10-26

- slice 중간에 내린 결정을 한 줄씩 남기는 `scripts/harness/slice_note.py`가 생겼습니다(ADR 0172).
  `python scripts/harness/slice_note.py add <decision|rejected|owner|fact|risk> "<무엇을, 왜>"`로 남기고 `show`로 봅니다.
  노트는 `.git` 아래에 저장되므로 작업 트리와 commit에는 아무것도 생기지 않습니다. `show`는 handoff를 마지막으로 commit한 시점(이전 slice의 close)
  이후의 노트를 보여 주므로, slice 도중에 commit하거나 그 commit을 amend·rebase해도 앞선 노트가 유지되고 다음 close commit 뒤에는 자동으로 빠집니다.
- context가 compaction되면 새 SessionStart 훅이 현재 slice의 노트(최근 17개)를 다시 넣어 줍니다. 노트가 없으면 아무것도 하지 않습니다.
- `/ywr-harness:slice-close`가 close할 때 노트를 읽어 commit 본문과 handoff에 반영합니다. 노트는 세션 자신의 기록이라 증거로 쓰지 않고, 트리와 대조해 확인합니다.
- 기존 repo는 scaffold refresh 안내(`(missing)` 표시)를 따라 `harness-init`을 다시 실행하면 됩니다. 그 뒤 세션 시작 때 언제 노트를 남기는지 한 줄 안내가 자동으로 붙으므로 CLAUDE.md를 손으로 고칠 필요는 없습니다.

## v0.69.13 — 2026-10-26

- slice retro에 새 검사 SIZE가 생겼습니다(ADR 0171). `retro.source_scope` 안의 소스 파일이 이번 commit(또는 범위)에서
  1,000줄을 처음 넘으면 한 번 알려 줍니다. 이미 1,000줄을 넘던 파일은 매 commit마다 반복해서 알리지 않고,
  `harness_retro.py --coverage`가 그런 파일을 줄 수와 함께 모아 보여 줍니다.
- 큰 파일을 건드리지 않은 commit에서는 post-commit retro가 git을 더 부르지 않습니다. 작업 트리 파일을 먼저 세어 보고, 1,000줄
  이상인 파일만 git으로 정확히 다시 셉니다.
- `harness_retro.py --delegations`의 각 행에 Agent 도구로 띄운 agent가 재개(resume)된 횟수가 나옵니다. 재개가 없던 행은
  예전과 똑같이 출력됩니다.

## v0.69.12 — 2026-10-26

- `docs/check_docs.py`의 STE-lite 검사에 새 규칙 R8이 생겼습니다(ADR 0170). 새 ADR과 바꾼 spec section에서 em dash, 두 절을 잇는
  세미콜론, `(s)`, `and/or`를 찾아 알려 줍니다. 괄호 안의 세미콜론(참조 목록)과 값이 비었다는 뜻으로 em dash 하나만 둔 표 칸은
  통과합니다. code span 안의 내용은 검사하지 않습니다.
- 새 ADR의 선택지(options) 섹션에 선택지가 2개 미만이거나 그 섹션이 아예 없으면 알려 줍니다. 채택한 안만 적고 기각한 안을
  빼면 다음 사람이 이유를 알 수 없기 때문입니다.
- `.harness.json`의 `docs.ste_words`에 `{"via": "through"}`처럼 단어와 대체어를 적으면, 그 단어가 나올 때마다 대체어와 함께
  알려 줍니다(R7: 한 뜻에 한 단어).
- 이 세 검사는 `docs.ste_marks: true`를 선언한 레포에서만 commit을 막습니다. 멤버 레포의 seed에는 이 키가 없으므로, 다음
  `/ywr-harness:harness-init` 뒤에도 commit은 막히지 않고 결과가 안내로만 나오며 막으려면 어떤 키를 선언하면 되는지도
  함께 출력됩니다. 기존 R3·R5 검사는 지금처럼 `docs.ste_lite`를 따릅니다.

## v0.69.11 — 2026-10-26

- `/ywr-harness:slice-close`가 리뷰가 지목한 high 지적마다 실패→통과 증거를 요구합니다(ADR 0169). 수정 전에 그 결함을 보여 주는
  명령을 `scripts/fix_proof.py run F<n> -- <명령>`으로 돌리고, 수정 후 같은 명령을 다시 돌립니다. 스크립트가 직접 명령을 실행해 종료
  코드를 작업 트리 스냅샷(`--tree`)과 함께 기록하므로, 증거는 닫는 쪽이 적은 문장이 아닙니다.
- 증거가 필요한 지적은 닫는 쪽이 고르지 않습니다. 적대 코드리뷰 결과의 각 지적에 `id`(`F1-<지문>`, `O1-…`, `R1-…`)가 붙고, 첫
  줄 요약(`digest`)에 개수와 함께 `high_ids`가 나옵니다. `fix_proof.py check --digest "<digest 원문>"`이 그 목록 전부를 검사하므로
  하나를 빼고 넘길 수 없고, 잘린 목록은 개수가 맞지 않아 실패합니다. 지문은 파일·줄·제목에서 만들므로 재리뷰의 `F1`이 앞 리뷰
  `F1`의 증거를 물려받지 못합니다.
- `check`는 키마다 PROVEN·WAIVED·MISSING을 출력합니다. MISSING이 있으면 1로 끝나고 닫기가 멈춥니다. 수정 전에도 통과하던 명령,
  같은 트리에서 실패와 통과가 모두 나온 명령, 통과 뒤에 더 고친 경우, 명령 자체가 작업 트리를 바꾼 실행(스냅샷 테스트, 코드 생성
  등)은 증거가 되지 않습니다. 실패는 0이 아닌 모든 종료 코드로 인정하고(`cargo test`의 101 등), PROVEN 줄에 그 코드를 적습니다.
- 명령으로 보일 수 없는 수정이나 고치지 않는 high는 `waive <키> --reason`으로 이유를 남기는데, waiver가 남으면 `check`는 3으로
  끝납니다. 세션은 자기 waiver를 수락할 수 없고, owner가 `/ywr-harness:slice-close` 안에서 항목마다 답해야 닫기가 이어집니다.
- 기존 skeptic 레그의 수정 검사는 그대로 돕니다. 이 스크립트는 플러그인 안에서만 쓰며, 멤버 레포에 배치되지 않습니다. 멤버 레포에
  배치된 파일과 CI는 바뀌지 않고, `/ywr-harness:slice-close`를 돌릴 때의 절차만 바뀝니다.

## v0.69.10 — 2026-10-22

- 플러그인 자체 검사 러너(`selftest.ps1`)가 검사 묶음의 출력을 도착하는 대로 한 줄씩 읽습니다(ADR 0165). 검사 묶음이 끝난 뒤에도
  그 묶음이 띄운 프로세스가 출력 파이프를 붙잡고 있으면, 러너는 `-SuiteTimeout`과 30초 중 짧은 쪽만큼 더 읽습니다. 그다음 종료 코드로 판정하고
  `WARN [runner]` 줄로 알립니다. 예전에는 이 경우 그 묶음의 출력이 모두 사라졌습니다.
- Windows에서는 러너가 첫 검사 묶음을 시작하기 전에 자기 stdout·stderr를 자식에게 넘기지 않게 합니다. 멈춘 자손 프로세스가 러너를
  부른 쪽의 파이프까지 붙잡아 CI 단계가 끝나지 않는 경우를 막습니다.
- 두 자체 검사 러너(플러그인 `selftest.ps1`, canon `canon-selftest.ps1`)가 검사 묶음을 띄우고 기다리는 코드를 `lib/runner-signal.ps1`
  한 벌로 함께 씁니다(ADR 0166). 프로세스 시작 시각 키(`Get-StartKey`)도 `lib/selftest-lib.ps1` 한 벌로 옮겼습니다. 동작은 같습니다.
- 멤버 레포의 동작은 바뀌지 않습니다.

## v0.69.9 — 2026-10-20

- 세션 시작 때 도는 필수 도구 점검(`node`·`pwsh`·`python`)이 이제 mods 문서에 나온 타이머(`$.clock.after`)로 시작합니다(ADR 0164).
  예전처럼 세션 시작을 기다리게 하지 않고, 도구가 없을 때 띠와 안내도 그대로 나옵니다. 이 타이머를 쓸 수 없는 Claude Code에서는
  예전 방식으로 점검합니다.
- 이 모듈의 엔진 테스트(`hooks/prerequisites.test.ts`)는 Claude Code 2.1.304에서 실패했습니다. 이 테스트는 `claude plugin test`로
  로컬에서만 돌리며, CI에서는 돌지 않습니다. 이제 테스트가 문서의 모의 시계(`mock.clock`)로 점검을 진행시키므로 다시 통과합니다.
- 멤버 레포의 동작은 바뀌지 않습니다.

## v0.69.8 — 2026-10-19

- 적대 코드리뷰(`ywr-harness:adversarial-review`) 결과의 각 지적에 `lenses`가 붙습니다(ADR 0163). 그 지적을 낸 렌즈 이름의
  목록입니다. 첫 줄 요약(`digest`)과 `stats`에는 렌즈 2개 이상이 같이 낸 확정 지적 수(`multi_lens`)가 나옵니다. 같은 렌즈를 파일로
  나눈 샤드는 한 렌즈로 셉니다. 판정과 게이트는 바뀌지 않았고, 에이전트 호출도 늘지 않았습니다.
- `/ywr-harness:slice-close`가 확정 지적마다 세 가지 처분 중 하나를 적게 합니다. **fixed**(고침), **valid, no action**(맞지만 지금
  고치지 않음. 그 사실을 남긴 기록을 적어야 합니다), **false on reading**(코드를 읽어 보니 틀림. 근거 줄을 인용합니다)입니다.
- 멤버 레포의 동작은 바뀌지 않습니다.

## v0.69.7 — 2026-10-19

- 플러그인 자체 검사(`selftest.ps1`)의 신호 줄 규칙이 `lib/runner-signal.ps1` 한 곳으로 옮겨졌습니다(ADR 0162). 신호 줄은 통과한 검사 묶음에서도
  출력에 남기는 SKIP·WARN·FAIL·KEEP·경고 줄입니다. 이 규칙은 그동안 이 플러그인을 만드는 저장소의 검사 러너에도 사본이 하나 더 있었고,
  두 사본을 손으로 맞춰 왔습니다. 이제 두 러너가 같은 파일을 읽습니다. 출력과 판정은 바뀌지 않았습니다.
- 원격 문구를 한 줄로 만드는 규칙의 문자 집합을 검사가 고정합니다. `report-issue` 스크립트의 `Inline()`과 `harness_config.py`의
  `CONTROL`이 대상입니다. 두 검사는 UTF-16 코드 단위 65,536개 전부를 기대값과 비교합니다. 동작은 바뀌지 않았습니다.
- 멤버 레포의 동작은 바뀌지 않습니다.

## v0.69.6 — 2026-10-19

- 플러그인 자체 검사(`selftest.ps1`)가 지난 실행에서 오래 걸린 검사 묶음부터 시작합니다(ADR 0161). 각 묶음의 시간은 저장소의 git 폴더에
  기록되고, 동시 실행(`-Jobs 2` 이상)일 때만 순서가 바뀝니다. 시작 줄에 순서와 그 이유가 나옵니다. 결과·판정·출력 순서는 바뀌지 않았고,
  멤버 레포의 동작도 바뀌지 않습니다.
- `manifest-gate` 자체 검사가 빨라졌습니다. Windows Defender 는 새로 쓴 파일을 처음 열 때 검사하는데, 검사용 사본마다 두 번 내던 이
  비용을 한 번으로 줄였습니다. 판정과 출력은 바뀌지 않았고, 멤버 레포의 동작도 바뀌지 않습니다.

## v0.69.5 — 2026-10-18

- 플러그인을 만드는 저장소의 자체 검사가 빨라졌습니다(ADR 0160). `harness_gates.py` 검사 묶음이 python 을 실행마다 새로 띄우지 않고,
  한 프로세스 안에서 반복 실행합니다. 같은 결과가 나오는지는 실제 실행과 바이트 단위로 비교하는 검사가 지킵니다. 멤버 레포의 동작은 바뀌지 않습니다.

## v0.69.4 — 2026-10-18

- 플러그인 자체 검사(`selftest.ps1`)에 `-Changed` 옵션이 생겼습니다(ADR 0157). 이 플러그인을 만드는 저장소에서, 바뀐 파일을 읽는 검사
  묶음만 골라 돌립니다. 각 묶음이 읽는 파일 목록은 새 파일 `selftest-reads.json` 에 적혀 있고, 검사는 실행할 때마다 이 목록이 빠짐없는지
  확인합니다. 공유 파일이 바뀌었거나, 도구 버전이 바뀌었거나, 마지막 전체 검사가 7일 또는 플러그인 커밋 5개보다 오래됐으면 전체를 돌립니다.
  CI 와 옵션 없는 실행은 지금처럼 전체를 돌립니다. 세션에서 보이는 동작은 바뀌지 않았습니다.
- 플러그인을 만드는 저장소의 검사 두 가지가 리뷰 문구에서 게이트로 옮겨졌습니다(ADR 0158). 표준 라이브러리 밖의 import 와,
  정해진 함수를 거치지 않는 git 호출을 `manifest-gate.mjs` 가 막습니다. 꼭 필요한 직접 호출은 이유를 적은 표시 주석이 있어야 통과합니다. 멤버 레포의 동작은 바뀌지 않습니다. `scripts/harness/` 의
  `harness_config.py` 와 `harness_gates.py` 에는 git 호출 옆에 표시 주석만 더해졌습니다.

## v0.69.3 — 2026-10-18

- **리뷰 등급(review tier)이 새로 만든 파일의 줄 수를 셉니다.** `harness_gates.py` 는 아직 git 에 추가하지 않은
  (untracked) 파일을 0줄로 세었습니다. 슬라이스는 보통 새 파일이 untracked 인 상태로 마감되므로, 새 코드 파일이 큰
  슬라이스도 `small` 등급을 받을 수 있었습니다. 실제로 629줄 변경이 `small — 3 counted line(s)` 로 나왔습니다. 이제는
  untracked 파일도 `git diff --numstat` 과 같은 방식으로 셉니다. 바이너리 파일은 지금처럼 세지 않습니다. 다만
  `.gitattributes` 의 `binary` 표시는 읽지 않으므로, 그렇게 표시한 텍스트 파일은 줄 수가 세어집니다. 새 파일이 많은
  슬라이스는 `full` 등급이 더 자주 나올 수 있습니다.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행해 레포의 `scripts/harness/` 를
  갱신하세요.

## v0.69.2 — 2026-10-17

- **CI 게이트 워크플로(`harness-gates.yml`)가 고정되지 않은 Python 인터프리터를 알려 줍니다 (ADR 0154, dist issue #10).**
  `.python-version` 이 없는 uv 프로젝트의 `requires-python` 이 러너의 Python 3.12 를 받아들이지 않으면, CI 의 uv 는 그날의
  최신 CPython 을 내려받아 씁니다. 그래서 새 CPython 이 나오면 레포를 바꾸지 않아도 설치가 실패할 수 있습니다. 3.15.0 이
  나온 날 실제로 한 레포의 CI 가 게이트를 하나도 돌리지 못했습니다. 이제 그런 디렉터리는 green 런에 `::warning::` 이 붙고,
  설치가 실패하면 고치는 법이 `::error::` 로 나옵니다. 고치는 법: 그 디렉터리에서 `uv python pin <버전>` 으로
  `.python-version` 을 커밋하고, 파일 인자를 받는 게이트(ruff 등)가 없는 `.harness.json` 그룹에 그 파일을 claim 하세요.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행하면 레포의 `.github/workflows/harness-gates.yml` 이
  갱신됩니다.

## v0.69.1 — 2026-10-17

- `/ywr-harness:report-issue` 로 같은 폴더에서 1초 안에 초안을 두 번 만들면 앞의 초안 파일을 덮어쓰던 문제를 고쳤습니다. 이제 두 번째 초안은
  `…-2.md` 처럼 번호가 붙은 새 파일에 쓰이고, 먼저 만든 초안은 그대로 남습니다.

## v0.69.0 — 2026-10-16

- 하네스 문제를 알리는 명령 이름이 `/ywr-harness:feedback` 에서 **`/ywr-harness:report-issue`** 로 바뀌었습니다. 이전 이름은
  Claude Desktop 의 명령 메뉴에 보이지 않았습니다. Claude Code 기본 명령 `/feedback` 과 이름이 같은 것이 원인으로 보입니다. 이전 이름은 더 이상 동작하지
  않으니 새 이름을 쓰세요(ADR 0152). 하는 일은 같습니다. 환경 정보를 모아 이슈 초안을 보여 주고, 한 번 확인한 뒤에만 등록합니다.

## v0.68.6 — 2026-10-16

- 홈 폴더에서 시작한 세션에서 `/ywr-harness:setup` 이 "`winget` 을 찾지 못했습니다"로 멈추던 문제를 고쳤습니다. Claude Desktop
  세션에서 처음 발견됐고, 같은 폴더에서 시작한 CLI 세션도 같았습니다. Store 판 `pwsh` 와 `winget` 은 Windows 앱 실행 별칭인데, Claude Code 는 작업 폴더가 그 별칭 폴더의 상위
  폴더일 때 별칭을 이름으로 실행하지 않습니다. 이제 이름으로 실행이 거부되면 `%LOCALAPPDATA%\Microsoft\WindowsApps` 의 별칭 경로로
  한 번 더 확인하고, 그때는 설치도 그 경로의 `winget` 으로 실행합니다(ADR 0150). 같은 원인으로 설치된 `pwsh` 를 "없음"으로 안내하던
  세션 시작 안내도 더 이상 나오지 않습니다. 확인은 도구가 모두 설치된 PC 에서만 했고, 별칭 경로로 실제 설치를 실행해 보지는 않았습니다.

## v0.68.5 — 2026-10-15

- 플러그인 자체 검사(`selftest.ps1`)가 빨라졌습니다. 느린 검사 묶음 다섯 개가 자식 프로세스와 git 호출을 덜 띄워, 이 PC 기준 그 다섯 묶음의
  합계가 281초에서 220초로, 전체 검사 시간은 같은 조건 비교에서 약 30초 줄었습니다(ADR 0149). 검사 항목은 하나도 빠지지 않았고 몇 개가 늘었습니다. 세션에서 보이는 동작은 바뀌지 않았습니다.
- 위임 기록 보고서(`harness_retro.py --delegations`)가 형식이 깨진 기록 행에서 더 이상 멈추지 않습니다. 전에는 spawn 행의
  `subagent_type` 이나 `model_param` 이 문자열이 아니면(목록, 숫자) 보고서가 트레이스백으로 끝났고, 빈 `model_param` 은 모델
  상속으로 집계됐습니다. 이제 그 값은 `?` 로 보이고, 모델 상속 집계에는 들어가지 않습니다. `step_fields` 에 문자열이 아닌 항목이 있는 기록 파일은 `skipped:` 줄에 이름이
  나오고 읽히지 않습니다. 세션에서 보이는 동작은 바뀌지 않았습니다.

## v0.68.4 — 2026-10-14

- 위임 기록(`.claude/telemetry/delegations/`)이 이제 다시 시작된(resume) 서브에이전트의 첫 호출 정보를 지킵니다. 전에는
  `SendMessage` 로 에이전트를 다시 부르면 그 행의 호출 id 와 `background` 값이 덮어쓰였습니다. 이제 첫 값은 그대로 두고
  resume 횟수만 `resumes` 로 셉니다. 세션에서 보이는 동작은 바뀌지 않았습니다.

## v0.68.3 — 2026-10-13

- 플러그인 자체 검사(`selftest.ps1`)가 경고 줄 라벨을 알아내는 probe 에 실패하면, 이제 결과 뒤에 `WARN [runner]` 줄로
  그 이유를 알립니다. 전에는 조용히 넘어가서, 한국어 Windows 에서 통과한 suite 의 경고 줄이 요약에서 빠질 수 있었습니다.
  세션에서의 플러그인 동작은 바뀌지 않았습니다.

## v0.68.2 — 2026-10-13

- 조직 가이드가 v1.19 로 줄었습니다(ADR 0144). 워커 모델 표, effort 규칙, `core.hooksPath` 안내처럼 이 플러그인이 이미
  지키게 하는 줄을 뺐고, 대신 `ywr-harness:worker`·`mech`·`verifier` 를 쓰라는 두 줄이 남았습니다. 새 가이드는 John 이
  조직 설정에 붙여 넣은 뒤부터 적용됩니다.
- Agent 호출이 opus·fable 모델이나 effort `xhigh`·`max` 를 지정할 때 뜨는 안내와, effort 설정이 워커 pin 을 덮어쓸 때
  세션 시작에 뜨는 안내가 이제 그 규칙을 "조직 가이드"가 아니라 "ywr-harness 규칙"이라고 부릅니다. 규칙 내용은 같습니다.
- `/ywr-harness:artifact-publish` 의 재발행 순서가 짧아졌습니다. 두 번째 거부가 "그대로 다시 발행하라"고 하면 페이지를 다시
  읽지 않고 같은 내용을 한 번 더 발행합니다. 136 KB 페이지에서 약 45k 토큰이 줄어듭니다. 거부가 URL 을 다시 읽으라고
  하면 예전처럼 `action: read` 를 한 번 합니다.

## v0.68.1 — 2026-10-13

- 이제 조직 관리 설정이 이 플러그인을 모든 멤버에게 자동으로 설치하고 켜 둡니다(ADR 0143). 설치 명령은 필요 없고,
  각자 끄거나 제거할 수 없습니다. 측정된 것은 터미널의 대화형 세션이고, Desktop 문서에 따르면 WSL 세션은 플러그인을
  로드하지 않습니다. 플러그인 동작은 바뀌지 않았고, 안내 문서(README)만 이에 맞게 고쳤습니다.
- 플러그인 때문에 급하게 막혔다면 `/ywr-harness:feedback` 으로 알리거나 John 에게 연락하세요. 조직 설정에서 끄는 것이
  정식 탈출구입니다.

## v0.68.0 — 2026-10-13

- 플러그인에 필요한 도구(`pwsh` 7 이상, `node`, `python` 3.9 이상)가 없거나 너무 오래됐으면, 세션을 시작할 때 프롬프트 위에
  노란 안내 줄이 뜹니다(ADR 0142). 확인은 백그라운드에서 해서 세션 시작이 늦어지지 않고, 모두 있으면 아무것도 보이지 않습니다.
- 새 명령 `/ywr-harness:setup` 을 입력하면 빠진 도구를 설치합니다. Windows 에서는 `winget` 으로 하나씩 설치하며 진행 상황을
  상태 줄에 보여 줍니다. Node 설치 때 Windows 의 관리자 확인(UAC) 창이 뜰 수 있습니다. 설치가 끝나면 Claude Code 를 완전히
  종료했다가 다시 시작해야 새 도구가 보입니다. 명령을 입력하지 않으면 아무것도 설치하지 않습니다.
- 다시 시작한 뒤에도 안내 줄이 또 뜨면, 설치는 됐지만 PATH 에서 찾지 못하는 것입니다. 특히 `python` 은 Windows 의 앱 실행 별칭
  (설정 > 앱 > 고급 앱 설정 > 앱 실행 별칭의 python.exe)이 가로챌 수 있습니다. 이 경우는 아직 실제로 측정하지 못했습니다.
- 설치가 도는 동안 Esc 를 누르지 마세요. 설치가 중간에 끊길 수 있습니다(아직 측정하지 못했습니다). 끊겼다면 다음 세션에 안내 줄이
  다시 뜨니 `/ywr-harness:setup` 을 다시 입력하세요.
- 예전의 `node` 확인 훅(PowerShell)은 없앴습니다. 그 훅은 `pwsh` 가 없으면 자기도 오류를 냈고 `python` 은 보지 않았습니다.

## v0.67.3 — 2026-10-13

- 멤버가 쓰는 동작은 바뀌지 않았습니다. 플러그인 자체 테스트 중 feedback 테스트가 실제 github.com 에 ssh 로 접속하지 않습니다.
  테스트용 저장소에서 `harness-init` 이 원격 저장소를 fetch 할 때마다 네트워크에서 약 2초씩 실패하던 것을 막아, 95초에서 64초로 줄었습니다.
  `/ywr-harness:feedback` 과 `harness-init` 은 지금처럼 실제 원격 저장소를 fetch 합니다.
- 멤버가 쓰는 동작은 바뀌지 않았습니다. 게이트 출력 테스트(harness_gates)가 테스트용 커밋마다 백그라운드 git 유지보수를 띄우지 않습니다.
  한 번 실행에 git 프로세스 111개가 줄어 약 7% 빨라졌고, 테스트 저장소를 지우는 동안 유지보수가 그 안에 쓰는 경합도 없어졌습니다.

## v0.67.2 — 2026-10-11

- 멤버가 쓰는 동작은 바뀌지 않았습니다. 플러그인 eval 의 버전 안내 검사가 "0.67.2 버전의 ywr-harness" 처럼 버전을 먼저 말한 답도
  통과로 인정합니다. 이전에는 플러그인 이름이 먼저 나와야만 통과해서, 맞는 답이 가끔 실패로 기록됐습니다.
- 플러그인 자체 테스트가 빨라졌습니다. manifest-gate 테스트가 gitignore 된 파일(eval 결과 등)을 더 이상 복사하지 않아 110초에서 75초로 줄었습니다.
  멤버가 쓰는 동작은 바뀌지 않습니다.
- 플러그인의 검사 게이트(manifest-gate)를 PowerShell 에서 Node 로 옮겼습니다(ADR 0141). 한 번 실행이 약 2.4초에서 0.6초로, 그 테스트는
  75초에서 55초로 줄었습니다. 검사 항목과 출력 문구는 같습니다. 멤버가 쓰는 동작은 바뀌지 않습니다.

## v0.67.1 — 2026-10-11

- 0.67.0 에서 추가한 slice 상태 줄(`⚠ ywr-harness: ctx N%: … · --tree 이후 …`)을 다시 껐습니다(ADR 0140). 테스트나 스크립트를 실행할 때마다
  `— 다시 실행` 이 떠서 오히려 헷갈렸습니다. 실행이 무엇을 썼는지 플러그인은 알 수 없어서, 지금 구조로는 그 표시를 없앨 수 없습니다.
- 컨텍스트 구간 표시도 함께 사라집니다. 컨텍스트 사용량은 각자의 statusline 이나 `/context` 로 확인하세요. 위임 기록(delegation ledger)은
  그대로 동작합니다.
- 상태 줄은 새로 설계한 뒤에 다시 켭니다. Claude Code 가 PowerShell 조회에 읽기 전용 표시를 붙이지 않는 문제(anthropics/claude-code#101149)도
  그 설계에서 함께 다룹니다.

## v0.67.0 — 2026-10-10

- 하네스를 도입한 저장소(`.harness.json` 이 있는 루트)에서 프롬프트 아래에 상태 줄 하나가 생깁니다(ADR 0138, Claude Code 2.1.287 이상).
  앞부분은 org guide 의 슬라이스 시작 기준을 보여 줍니다. 예: `ctx 40%: 범위 정한 슬라이스만 시작`. 35% 미만은 시작 가능, 35–60% 는 범위 정한
  슬라이스만, 60% 초과는 닫기, 85% 이상은 새 계획 금지이고, 1M 창에서 200k 토큰을 넘으면 다음 단계는 새 세션입니다.
- 뒷부분은 `harness_gates.py --tree` 를 실행한 뒤의 변경을 보여 줍니다. Edit·Write·NotebookEdit 로 바꾼 파일 수와, 읽기 전용이 아닌 셸 명령 수(실패한 명령 포함)를 셉니다.
  `--tree` 출력에 `tree: <해시>` 줄이 있어야 새 기준으로 인식됩니다. `2>&1`, `| tail -1` 같은 읽기 전용 꼬리나 뒤의 `echo` 는 괜찮지만,
  뒤에 파일을 쓰는 명령(`&& python gen.py`, `> 파일`, `| tee`)이 붙으면 일반 셸 명령으로 셉니다.
  둘 다 0 이면 `--tree 이후 변경 없음`, 아니면 개수와 함께 다시 실행하라고 알립니다. `/ywr-harness:slice-close` 를 입력하기 전에 준비된 마감이 최신인지 확인할 수 있습니다.
  `--tree` 를 한 번도 실행하지 않은 세션에서는 이 부분이 나타나지 않습니다.
- 이 상태 줄은 보여 주기만 합니다. 어떤 도구 호출도 막거나 바꾸지 않고, 파일을 쓰지 않으며, 명령이나 파일 내용을 담지 않습니다.
  기존 statusline 설정과는 별개로 표시됩니다.

## v0.66.0 — 2026-10-10

- 다른 팀원이 이미 `harness-init` 을 돌려 push 했는데 내 클론이 아직 pull 하지 않은 경우를 이제 알아챕니다(ADR 0135).
  세션 시작 스캐폴드 안내는 "init 재실행" 대신 "먼저 pull" 을 권하고, `harness-init` 은 아무것도 쓰기 전에 거부합니다.
  판단 기준은 원격 추적 브랜치(현재 브랜치의 upstream, `origin/HEAD`)입니다. 세션 시작 안내는 네트워크를 쓰지 않고 마지막 fetch 기준으로 판단합니다.
  `harness-init` 은 판단 직전에 직접 fetch 합니다(ADR 0137, 약 1초, 최대 10초). fetch 가 실패하거나 시간을 넘기면 한 줄로 알리고 마지막 fetch 기준으로 계속 진행합니다.
  의도적으로 갈라진 브랜치라면 `-AllowUpstreamAhead` 로 진행할 수 있습니다.
- 버전 안내 기록이 Claude Code 설정 디렉터리(`CLAUDE_CONFIG_DIR`)별로 분리됩니다(ADR 0136). 두 계정을 번갈아 쓰면 같은 업데이트
  안내가 반복되던 문제가 사라집니다. 계정을 하나만 쓰면 달라지는 것이 없고, 기존 기록은 한 번 이어받아 환영 안내가 다시 뜨지 않습니다.

## v0.65.0 — 2026-10-10

- 세션 시작 모델 경로 경고가 `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` 도 알립니다(ADR 0132). Claude Code 2.1.296 에 추가된 이 환경변수는
  모든 워크플로 에이전트를 한 모델로 돌리고, 각 `agent()` 호출이 지정한 모델보다 우선합니다. 그래서 리뷰 워크플로의 단계별 모델이
  모두 이 값으로 바뀝니다. 환경변수와 사용자·프로젝트·로컬 설정 파일의 `env` 를 읽으며, 안내만 하고 아무것도 막지 않습니다.
  eval 래퍼는 이 변수가 있는 셸에서 실행을 거부합니다.
- 조직 가이드가 규칙만 남기도록 줄었고(v1.18, ADR 0133), 멤버가 설정하지 않는 변수 목록에 이 변수도 들어갔습니다.
- 조직 설정에 Claude Code 내장 플러그인 `cc-plugin-you-should-know` 를 켜는 항목이 추가됩니다(ADR 0134). 켜지면 긴 작업 중에
  보조 에이전트가 놓치기 쉬운 점을 찾아 프롬프트 위에 메모로 보여 주고, 조직 설정이라 `/plugin` 에서 끌 수 없습니다. 조직
  설정이 배포되기 전이거나 이 플러그인이 조직에 제공되지 않으면 아무 변화가 없습니다. `/plugin` 의 Built-in 목록에서 확인하세요.

## v0.64.0 — 2026-10-09

- 스캐폴드의 `docs/check_docs.py` 에 STE-lite 문장 규칙 검사가 들어갔습니다(ADR 0128). pre-commit 이 스테이징된 spec
  과 새 ADR 을 넘기면, HEAD 대비 바뀐 spec 절 전체와 새 ADR 전체에서 R5(문장 25단어, 번호 목록 단계 20단어)와
  R3(괄호 안 주장 금지)를 검사합니다. 변경 이력·원장 절은 검사하지 않습니다.
- 기본은 **안내만** 합니다: 지적을 출력하고 커밋은 그대로 진행됩니다. 차단하려면 `.harness.json` 에
  `"docs": {"ste_lite": true}` 를 선언하세요. 새로 스캐폴드하는 저장소의 시드에는 이 선언이 들어 있습니다. 기존 저장소에는
  다음 `harness-init` 실행 때 검사기가 반영되고, 선언은 각 저장소가 정합니다.
- 검사기는 `.harness.json` 의 docs 그룹 `gates` 에 아래 줄이 있어야 스테이징된 경로를 받습니다. ADR 0094 이전에
  스캐폴드한 저장소는 이 줄이 없거나 `"files": false` 라서, 안내조차 보이지 않습니다. 이제 `harness-init` 의
  `.harness.json` 보존 안내가, spec·ADR 경로를 받는 그룹에 이 줄이 없으면 그 경로와 줄을 그대로 보여 줍니다(ADR 0129):
  `{ "runner": "python", "script": "docs/check_docs.py", "files": true }`.
  이 줄을 넣고 `"docs": {"ste_lite": true}` 를 선언하면 canon 과 같은 규칙으로 커밋을 막습니다.
- 스크립트가 읽는 텍스트는 바로 위 줄에 `<!-- ste-lite: verbatim -->` 를 두면 다음 문단·목록·표가 검사에서 빠집니다.
  CI 는 깨끗한 트리에서 돌기 때문에 이 검사로 실패하지 않습니다.
- 세션 시작 모델 경로 경고가 `CLAUDE_CODE_EFFORT_LEVEL` 도 알립니다(ADR 0130). Claude Code 문서에 따르면 이 환경변수는
  서브에이전트의 effort 를 정하며, 에이전트 frontmatter 의 effort 와 Agent 호출별 `effort` 보다 우선합니다. 워크플로
  `agent()` 의 `effort` 보다도 우선한다는 것은 문서에 없고, Claude Code 2.1.295 에서 측정한 결과입니다. 그래서
  워커·verifier·mech·리뷰 워커의 effort pin 이 모두 바뀝니다. 비어 있지 않은 값이면 모두 안내합니다. 환경변수나 settings 파일의 `env` 에 이 값이 있으면
  세션 시작 때 어디에 설정됐는지 한 줄로 안내합니다. 의도한 값이 아니면 지우세요. 안내만 하고 아무것도 막지 않습니다.
- `/ywr-harness:update` 가 `claude plugin list`·`update` 의 사람용 텍스트 대신 `--json` 결과를 읽습니다. 설치 scope 와
  버전 변화(`oldVersion` → `newVersion`)를 필드로 확인하고, `--json` 을 모르는 오래된 Claude Code 에서는 텍스트로
  돌아갑니다. 마켓플레이스가 선언한 명령의 승인(`-y`, `--accept-command`)은 하지 않고 사람에게 넘깁니다.

## v0.63.1 — 2026-10-09

- 플러그인 README 에 설치 줄을 넣었습니다: `/plugin install ywr-harness@ywrlabs`. Claude Code 2.1.295 의
  `claude plugin validate` 가 설치 줄이 없는 README 에 조언을 출력하기 때문입니다. 조언이 제안하는 줄은 비공개 저장소를
  가리키므로 쓰지 않습니다. 동작 변경은 없습니다.
- 스캐폴드의 `docs/README.md` 문서 작성 규칙에 "고친 spec 절"의 범위를 적었습니다. 변경이 들어간 가장 하위 단계의
  번호 절 전체를 다시 씁니다. 스크립트가 읽는 텍스트는 그대로 둡니다. 스캐폴드된 저장소에는 다음 `harness-init` 실행 때
  반영됩니다.

## v0.63.0 — 2026-10-08

- Claude Code 2.1.292 에서 Agent 도구에 `effort` 입력이 생겼습니다. 호출에 `effort` 를 넘기면 에이전트 frontmatter 에
  고정된 effort 보다 우선합니다(실측: `ywr-harness:worker` 에 `effort: "low"` 를 넘기니 고정값 high 대신 low 로 실행).
  model 을 넘기면 고정 model 보다 우선하던 것과 같은 규칙입니다(ADR 0127).
  - Agent 호출 경고 훅이 이제 호출별 effort 가 `xhigh` 나 `max` 일 때도 안내합니다. 고정값이 막으려던 deep-work 세션의
    수준이 워커로 새는 경우입니다. `low`·`medium`·`high` 에는 조용합니다. 차단하지 않고 안내만 합니다.
  - `worker`·`verifier`·`mech` 의 설명에 "호출별 model·effort 가 고정값보다 우선하니 둘 다 넘기지 말 것"을 적었습니다.
- 2.1.292 부터 워크플로 `agent()` 워커도 `agent.spawn` 이벤트를 냅니다. 위임 원장(delegation ledger)이 이 워커의 루프를
  새 종류 `workflow` 로 기록하고, spawn 행에 실행 id 와 순번(`workflow: {run_id, agent_index}`)을 남깁니다(ADR 0126).
  - 0.62.4 는 같은 호스트에서 이 루프를 `agent-tool` 로 잘못 분류했습니다.
  - `harness_retro.py --delegations` 의 D6 줄은 model 을 주지 않은 `workflow` 루프를 세션 모델 상속으로 바로 셉니다.
    2.1.291 이하 호스트의 `unspawned` 루프는 기존 추정 방식 그대로입니다. 스캐폴드된 저장소에는 다음 `harness-init`
    실행 때 반영됩니다.
- Claude Code 2.1.293 부터 Anthropic API 에서 `haiku` 가 Haiku 5.5 를 가리킵니다. 설정 변경은 필요 없습니다.
  - Haiku 5.5 는 effort 를 받는 첫 Haiku 입니다. 그래서 `ywr-harness:mech` 의 고정값 `effort: low` 가 이제 실제로
    적용됩니다(Haiku 4.5 에는 전달되지 않았습니다).
  - 실측(같은 인벤토리 작업, 3회씩): Haiku 5.5 · low 는 3/3 정답에 평균 17.8 초, Haiku 5.5 · medium 은 3/3 에
    24.3 초, Haiku 4.5 는 2/3 에 53.4 초였습니다. 고정값 low 를 그대로 둡니다.
  - Bedrock·Vertex·Foundry·Claude Platform on AWS 에서는 `haiku` 가 아직 Haiku 4.5 입니다.
- `pre-push` 시크릿 스캔이 UTF-8 이 아닌 추가 줄(예: CP949 픽스처)을 건너뛰던 결함을 고쳤습니다(dist #9).
  - UTF-8 로케일(Linux CI 러너)에서 grep 이 그런 줄을 binary 로 보고 버렸고, 스캔은 그 커밋을 깨끗하다고
    보고했습니다. 이제 스캔은 C 로케일에서 `grep -a` 로 돌아 모든 추가 줄을 검사합니다. CI 백스톱도 같은 훅을 씁니다.
  - 차단 메시지가 이제 "마커는 그 줄을 추가한 커밋에 넣어야 한다"고 안내합니다. 이전 커밋이면 amend 가 아니라
    rebase 입니다. 나중 커밋으로는 해제되지 않습니다.
  - 스캐폴드된 저장소에는 다음 `harness-init` 실행 때 반영됩니다.

## v0.62.4 — 2026-10-06

- 훅·스킬·에이전트·워크플로의 동작 변경은 없습니다. `harness-init` 이 까는 `docs/README.md` 에 **Writing style** 절이
  생겼습니다(ADR 0125). 브라우저 번역으로 읽는 사람과 매 세션 문서를 다시 읽는 모델을 함께 고려해, 문서 종류마다 지킬
  글쓰기 규칙을 표 하나로 정했습니다.
  - 새 ADR 과 고치는 spec 절은 STE-lite 로 씁니다. 항공 정비 문서용 통제 영어인 ASD-STE100 의 문장 규칙만 가져온
    것입니다(설명문 25단어·절차문 20단어 이하, 능동태, 한 단어 한 뜻 등). 승인 단어 사전은 쓰지 않습니다.
  - 핸드오프는 약어·ID 를 처음 쓸 때 정의하고, 문장마다 주어를 밝힙니다. 길이가 거의 늘지 않는 규칙만 골랐습니다.
  - CLAUDE.md 와 조직 가이드(org guide)는 약어 정의, 한 문장 한 사실, 괄호 안에 주장 넣지 않기만 지킵니다.
  - 새로 쓰는 글에만 적용합니다. 기존 ADR 은 고치지 않고, spec 은 다른 이유로 그 절을 고칠 때 함께 다시 씁니다.
  - 이미 스캐폴드된 저장소에는 다음 `harness-init` 실행 때 반영됩니다.

## v0.62.3 — 2026-10-06

- 훅·스킬·에이전트·워크플로의 동작 변경은 없습니다. node 와 python 을 넣은 Linux 패리티 이미지(ADR 0124)를 처음
  돌렸을 때 플러그인 셀프테스트 두 곳에서 문제가 드러나 고쳤습니다.
  - `harness_retro.selftest` Q 는 git 을 PATH 에서 지우려고 PATH 를 python 의 디렉터리로 좁혔습니다. 그런데 기본
    Ubuntu 에서는 그 디렉터리(`/usr/bin`)에 git 도 있어서 이 방법이 통하지 않았습니다. GitHub CI 에서는 python 이
    별도 디렉터리에 있어 통과했을 뿐입니다. 이제 빈 디렉터리 하나만 PATH 로 둡니다.
  - `workflow-gates.selftest` D 는 node v24.21.0 에서 경고를 냈습니다. 이 버전부터 `node --check` 가 정상 워크플로도
    거부하므로 여전히 게이트로 쓸 수 없습니다. 이제 두 방향 모두 통과로 판정하고, 다른 이유로 거부할 때만 경고합니다.

## v0.62.2 — 2026-10-06

- **상태줄 설치 스크립트가 더 이상 `refreshInterval: 30` 을 쓰지 않습니다 (ADR 0122).** 상태줄의 `5h`·`7d` 사용률은
  그 세션이 API 응답을 받을 때만 바뀌므로, 세션이 쉬는 동안 30초마다 다시 그려도 같은 줄이 다시 나올 뿐이었습니다.
  새로 연결할 때는 명령만 씁니다. 이미 `refreshInterval` 이 있는 경우(v0.37.0–v0.62.1 로 연결했거나 직접 넣은 경우)
  그대로 두고, 설치를 다시 실행하면 값이 남아 있다고 한 줄로 알려 줍니다. 직접 넣은 값이 아니라면
  `settings.json` 의 `statusLine` 에서 그 줄을 지워도 됩니다.
- **CI 게이트 워크플로(`harness-gates.yml`)에 60분 시간 제한이 생겼습니다 (ADR 0123).** 멈춘 단계가 있으면 GitHub 기본값인
  6시간 대신 60분에 끝납니다. 60분을 넘는 게이트가 정상이라면 `/ywr-harness:feedback` 으로 알려 주세요.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행하면 레포의 `.github/workflows/harness-gates.yml` 이
  갱신됩니다.

## v0.62.1 — 2026-10-06

- **위임 기록 장부를 읽는 보고서가 추가됐습니다: `python scripts/harness/harness_retro.py --delegations` (ADR 0120).**
  v0.62.0 의 장부(`.claude/telemetry/delegations/slot-*.json`)를 세션별로 묶어, 루프 종류(main · Agent 도구 ·
  workflow 워커)·모델·effort 마다 루프 수, 소요 시간, 토큰을 보여줍니다. D6 줄(ADR 0117)은 메인 루프와 같은
  모델로 돈 workflow 워커 루프 수이고, 그중 effort 까지 같은 수를 따로 붙입니다. 이 둘째 숫자가 모델을 지정하지 않은
  워커가 세션 모델을 물려받은 것으로 보이는 루프입니다 — 추정치이며, 보고서도 그렇게 표시합니다. 어느 spawn 인지
  가릴 수 없는 루프와 메인 루프 기록이 없는 세션의 루프는 따로 셉니다.
- 읽기만 합니다. 파일을 쓰거나 지우지 않고, 커밋마다 도는 slice retro 출력에는 나오지 않습니다. 직접 실행할 때만 나오며,
  `SLICE_RETRO=0` 이 설정된 셸에서도 실행됩니다.
  쓰는 중이라 반쯤 기록된 파일이나 형식이 다른 파일은 건너뛰고, 건너뛴 파일과 이유를 출력합니다.
- Claude Code 2.1.289 부터 agent team 의 teammate 도 `agent.spawn` 을 일으킵니다. 장부의 spawn 기록에는
  `teammate` 필드가 생겼고(teammate 면 `true`, 그 밖의 spawn 은 `false`), `--delegations` 보고서는 teammate 루프를 Agent 도구 위임과 섞지 않고 `teammate` 행으로 따로
  묶습니다. 장부 형식(schema 2)은 그대로이며, 이전 기록은 그대로 읽힙니다.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행하면 레포의 `scripts/harness/harness_retro.py` 가 갱신됩니다.

## v0.62.0 — 2026-10-02

- **첫 Claude Mod: 위임 기록 장부(`hooks/delegation-ledger.mjs`)가 추가됐습니다 (ADR 0117, ADR 0118).** 메인 루프의 한 턴,
  Agent 도구로 띄운 서브에이전트, workflow 의 `agent()` 워커가 끝날 때마다, 그 루프가 실제로 쓴 모델·effort·토큰
  사용량·소요 시간을 요청 단위로 기록합니다. 특히 모델을 지정하지 않은 workflow 워커가 세션 모델을
  그대로 물려받았는지가 여기서 처음 보입니다 (`loop: "unspawned"`).
- **관찰만 합니다.** 모델이나 effort 를 바꾸지 않고, 아무것도 막지 않으며, 화면에 아무것도 그리지 않습니다.
  기록이 실패해도 턴에는 영향이 없습니다. 프롬프트·작업 설명·응답 같은 메시지 본문은 저장하지 않습니다.
- 기록 위치: `.harness.json` 이 있는 레포에서만 `.claude/telemetry/delegations/` 아래 세션 파일 20개
  (`slot-00.json`–`slot-19.json`)를 돌려 씁니다. 새 세션은 빈 슬롯이나 가장 오래된 슬롯을 차지하고, 파일마다 그
  세션의 최근 루프 500개를 360 KiB 안에서 남기므로 **슬롯 파일은 레포당 약 7 MiB 를 넘지 않습니다.** scaffold 의 `.gitignore` 가
  이미 `.claude/telemetry/` 를 제외하므로 커밋되지 않습니다. 다른 디렉터리에서 연 세션은 아무것도 남기지 않습니다.
- Claude Code 2.1.287 이상에서만 동작합니다(mods 가 기본으로 켜진 버전). 그보다 낮은 버전, `disableAllHooks`,
  `--safe-mode`, `--bare` 에서는 조용히 빠지고, 기존 훅은 (`disableAllHooks` 가 아니면) 그대로 돕니다. `/plugin` 화면에 `1 mod active · ywr-harness` 가
  보이면 로드된 것입니다.
- 적용: 플러그인 업데이트만 하면 됩니다. `harness-init` 재실행은 필요 없습니다.

## v0.61.0 — 2026-10-01

- **플러그인 훅이 PowerShell 에서 Node 로 바뀌어, 훅 한 번이 약 0.8–1.3초에서 약 0.07–0.26초로 빨라졌습니다 (ADR 0116).**
  세션 시작, 설정 변경, 디렉터리 추가, Agent 호출, 서브에이전트 종료 때 도는 훅 8개가 모두 대상입니다. 예전 시간의
  대부분은 스크립트가 하는 일이 아니라 `pwsh` 기동과 첫 cmdlet 의 모듈 로드였습니다. 경고 문구와 telemetry 기록 내용은
  그대로이고, 주석이나 끝 쉼표가 있는 settings 파일도 예전처럼 읽습니다.
- 이제 이 훅들에는 `node` 가 `PATH` 에 있어야 합니다. 없으면 이벤트마다 훅 오류가 표시되고(아무것도 차단되지는
  않습니다), **세션을 시작할 때 새 훅 `session-start-node-check` 가 설치 방법을 안내합니다** (Windows
  `winget install OpenJS.NodeJS.LTS`, macOS `brew install node`). 설치 후 Claude Code 를 다시 시작하면 안내가 사라집니다.
- scaffold 갱신 안내(`session-start-scaffold-refresh-nudge`)가 파일을 정확히 비교합니다. 예전에는 대소문자만 다른
  파일을 같다고 봤으므로, 그런 레포에서는 이번에 처음 안내가 뜰 수 있습니다.
- 적용: 플러그인 업데이트만 하면 됩니다. `harness-init` 재실행은 필요 없습니다. `pwsh` 와 `python` 은 지금처럼
  필요합니다(skill 스크립트와 gate).

## v0.60.5 — 2026-09-30

- **`/ywr-harness:verify` 가 slice-retro ignore register(`.githooks/slice-retro-ignore`)에 등록된 파일을 더 이상
  "unmapped product files" 로 표시하지 않습니다 (ADR 0115).** 예전에는 register 가 면제한 파일(생성 코드,
  plumbing 등)도 "slice-retro UNMAPPED finding in the making" 으로 나왔지만, 정작 slice retro 는 그 파일을 보고하지
  않았습니다. 이제 두 도구가 같은 register 를 읽고, 면제된 파일은 목록 대신
  `exempt by the ignore register (…): N unowned product file(s)` 한 줄로 개수만 표시됩니다. register 에 잘못된
  정규식 줄이 있으면 실행 끝에 줄 번호와 함께 경고합니다.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행해 레포의 `scripts/harness/` 를
  갱신하세요.

## v0.60.4 — 2026-09-30

- **`/ywr-harness:feedback` 가 `gh`(또는 `git`)가 설치되지 않은 PC에서 실행당 약 1.3초 빨라졌습니다 (ADR 0113).** `git` · `gh` ·
  `claude` 를 찾을 때 PowerShell 이 모듈 폴더 전체를 뒤지지 않게 했습니다. 보고서 내용과 동작은 그대로입니다.
- 적용: 플러그인 업데이트만 하면 됩니다. `harness-init` 재실행은 필요 없습니다.

## v0.60.3 — 2026-09-30

- **파일 단위 gate(eslint · prettier · ruff 등)가 이제 경로에 `(` `)` `[` `]` 가 든 파일도 검사합니다
  (ADR 0112, dist #7).** Next.js App Router 의 route group(`(admin)`)과 dynamic segment(`[id]`) 경로가
  예전에는 "EXCLUDED … unsafe characters" 로 빠졌습니다. 이제는 작은따옴표로 감싼 인자
  (`npx eslint 'app/[id]/page.tsx'`)로 넘어갑니다. `cd <cwd>` 와 스크립트 경로의 규칙은 그대로이고,
  `@` · `+` 가 든 경로는 여전히 제외되며 그 사실이 출력에 표시됩니다.
- **삭제된 파일은 더 이상 파일 단위 gate 인자로 넘어가지 않습니다.** PR 범위에서 파일을 지우면 eslint ·
  prettier · ruff 가 "파일 없음"으로 실패하던 문제가 없어집니다. 지워진 `[id]` 경로를 glob 으로 읽어 옆
  디렉터리 파일을 대신 검사하는 일도 생기지 않습니다. 빠진 파일은 `(absent: …)` 줄로 표시됩니다.
- 적용: 플러그인 업데이트 후 `/ywr-harness:harness-init` 을 다시 실행해 레포의 `scripts/harness/` 를
  갱신하세요.

## v0.60.2 — 2026-09-30

- **`manifest-gate` 가 실행당 약 1.2초 빨라졌습니다.** ADR 참조 검사가 `ADR` 이라는 글자가 없는 줄은 정규식에
  넣지 않고 바로 건너뜁니다. 검사 대상과 결과(요약 줄 `adr references: N reference(s) in M of K …` 과
  실패 메시지)는 그대로입니다.
- **`claude` 가 PATH 에 없을 때 `/ywr-harness:feedback` 이 약 1.3초 빨라졌습니다.** 없는 명령을 찾다가
  PowerShell 모듈 자동 탐색을 도느라 걸리던 시간입니다. 그 한 번의 조회에서만 자동 탐색을 끄고 바로
  되돌립니다. 보고서 내용(`claude: not on PATH` 줄 포함)은 같습니다.
- 내부: 저장소 자체 셀프테스트(release · upstream-inbox · canon 러너 등)가 더 빨리 돕니다. 검증 범위와
  판정 기준은 그대로입니다 (ADR 0111).

## v0.60.1 — 2026-09-29

- **`verify_map` 가 docs index 를 읽지 못하면 이제 실패로 끝납니다 (ADR 0110).** index 파일이 있는데
  깨졌거나 형식이 틀리면 stdout 에 `index: FAILED` 를 찍고 non-zero 로 종료합니다 — 예전에는 stderr 한
  줄만 남기고 exit 0 이라 "매핑할 것 없음"과 구분되지 않았습니다. index 가 아예 없으면 `index: ABSENT`
  를 찍고 exit 0 입니다(아직 docs 코퍼스가 없는 저장소).
- **`.harness.json` 의 `verify` / `review` / `retro` 섹션이나 최상위가 객체가 아니면 traceback 대신
  경고하고 기본값을 씁니다.** `docs` 섹션이 이미 그렇게 동작하던 것과 같아졌습니다. `groups` 가 리스트가
  아닐 때도 같습니다.
- **slice retro 가 docs 빌더와 같은 규칙으로 frontmatter 를 읽습니다.** 앞에 HTML 주석이 있는 spec 의
  `implements_in` 을 놓치던 문제가 고쳐졌습니다.
- **`.harness.json` 의 `docs.customer.panels` 변경은 이제 critical 로 분류됩니다 (ADR 0110).** panel
  모듈은 docs 빌드가 import 하는 코드라, `docs` 전체를 메타데이터로 보던 규칙에서 이 경로만 뺐습니다.
- 세션이 동시에 시작될 때 버전 안내 상태 파일이 `0.59.00.59.0` 처럼 깨지던 문제를 고쳤습니다 — 이제
  임시 파일에 쓴 뒤 교체하고, 깨진 값은 조용히 다시 기록합니다.

## v0.60.0 — 2026-09-29

- **Opus 세션에서도 Agent 도구 워커는 `ywr-harness:worker`(sonnet · high)입니다. `ywr-harness:worker-opus` 는
  없어졌습니다 (ADR 0109).** Sonnet 5.5 로 다시 측정해 보니, 같은 과제에서 sonnet · high 워커가 opus · low
  보다 11–21% 빨랐고 품질은 같았습니다(증상만 준 버그 수정 과제에서 hidden test 전부 통과). `worker-opus` 를
  이름으로 부르던 호출은 "알 수 없는 에이전트" 오류로 바로 드러나니 `ywr-harness:worker` 로 바꾸세요. sonnet ·
  medium 은 더 빠르지 않거나 회귀를 만들어 채택하지 않았습니다.
- 적대검토는 그대로입니다. Opus 세션은 모든 단계를 opus · low 로 돌립니다. sonnet 단계는 더 싸지만 빠르지
  않고, opus 만 찾은 결함 유형이 있어 바꾸지 않았습니다.
- `agent-model-warn` 훅은 이제 어떤 `subagent_type` 도 예외로 두지 않습니다. opus·fable 모델을 명시한 Agent
  호출에는 항상 안내하고, 안내문은 조직 가이드 v1.15 규칙(구현·조사 워커는 어느 세션이든 sonnet, 기계적
  작업은 haiku, opus · low 는 Opus 세션의 리뷰형 fan-out 에만)을 말합니다.

## v0.59.0 — 2026-09-29

- **ultracode 가 켜져도 워커의 모델·effort 고정이 풀리지 않습니다 (ADR 0108, ADR 0084 대체).** ultracode 는
  이제 effort 와 따로 켜고 끄는 토글이라, 켜 두었다고 워커를 세션 모델로 돌릴 이유가 없어졌습니다.
  스테이지별로 모델과 effort 를 고르는 지금의 고정이 더 싸고 빠릅니다. 적대검토는 ultracode 에서도
  종전 고정(Opus 세션은 opus · low, 그 밖은 sonnet 스테이지별)으로 돌고, `/ywr-harness:verify` 는 항상
  `ywr-harness:verifier` 를 띄웁니다. 적대검토에 `args.ultracode`·`args.effort` 를 넘기던 호출은 오류 없이
  무시되고, 로그 한 줄과 `stats.worker_pins.ignored` 로 그 사실을 알립니다.
- **세션 시작 시 모델 alias 가 오래된 모델로 갈 수 있는 설정을 알려 줍니다 (ADR 0107).** 새 SessionStart
  훅이 `ANTHROPIC_DEFAULT_*_MODEL`·`CLAUDE_CODE_SUBAGENT_MODEL`(값과 무관), full id 로 된 `ANTHROPIC_MODEL`·설정의
  `model`, 비어 있지 않은 `modelOverrides`, 클라우드 provider(`CLAUDE_CODE_USE_BEDROCK` 등)를 찾으면 한 줄로
  안내합니다. 환경변수와 사용자·프로젝트 설정 파일을 읽으며, 아무것도 바꾸거나 막지 않습니다. 해당
  설정이 없으면 아무 출력도 없습니다. 새 세션, `--resume`, fork 때만 돌고 `/clear`·compaction 때는 돌지 않습니다.
- eval 케이스는 모델을 full id 대신 `opus` alias 로 고정합니다. 새 Opus 가 나오면 따로 수정하지 않아도
  그 모델로 측정합니다. 멤버가 직접 돌리는 `claude plugin eval ywr-harness@ywrlabs` 도 이제 `opus` alias 를
  따르므로, 셸에 `ANTHROPIC_DEFAULT_OPUS_MODEL` 같은 override 가 있으면 결과 JSON 에 드러나지 않은 채 다른
  모델로 돕니다. 돌리기 전에 그런 변수를 지우세요 (세션 시작 안내가 찾아 줍니다).
- 반영하려면 플러그인을 업데이트하세요. `harness-init` 로 받은 파일(`scripts/harness/`)은 바뀌지 않았습니다.

## v0.58.0 — 2026-09-28

- **`/ywr-harness:slice-close` 는 계속 사람이 입력해야 실행되고, 그 이유를 적었습니다 (ADR 0105).**
  이 skill 은 핸드오프와 커밋을 씁니다. 상태를 바꾸는 일은 사람이 정한다는 원칙(ADR 0034)을 따르고,
  모델이 부를 수 없는 skill 은 매 세션 컨텍스트 비용이 들지 않습니다. `harness-init` 도 같은 이유로
  그대로 둡니다 (dist issue #8).
- **세션이 마감을 미리 준비해 두면, 마감할 때 그 결과를 다시 돌리지 않습니다.** 세션은 게이트 명령,
  적대검토와 수정 확인, verify 를 먼저 돌려 둘 수 있습니다. 핸드오프와 커밋은 쓰지 않고, 그 결과와
  맨 끝에 새 명령 `python scripts/harness/harness_gates.py --tree` 가 출력한 줄을 담아 "준비 완료"를
  보고한 뒤 멈춥니다. 오너는 테스트가 끝나기를 기다릴 필요 없이 아무 때나
  `/ywr-harness:slice-close` 를 입력하면 됩니다. 이 명령이 `--tree` 를 다시 돌려 같은 줄이 나오면
  emitter 출력만 다시 확인하고(몇 초), 보고된 게이트·리뷰·verify 결과를 그대로 기록합니다. 다른 줄이 나오면 게이트와 verify 는 다시
  돌리고, 리뷰는 그 사이 바뀐 파일만 다시 봅니다. 같은 세션의 보고만 재사용합니다. 새 세션이나
  compaction 뒤에는 전체 절차가 돕니다.
- `--tree` 는 작업 트리를 `git add -A` 로 stage 한 형태 그대로(추적 파일과 ignore 되지 않은 새 파일)
  git tree id 하나로 출력합니다. assume-unchanged·skip-worktree 로 표시된 파일의 편집도 반영합니다.
  실제 index·ref·작업 트리는 건드리지 않고, 참조되지 않는 git 객체만 씁니다. stage 된 형태라서
  줄바꿈만 바뀐 편집, submodule 안의 커밋 안 된 변경, ignore 된 파일(빌드 산출물), 도구 버전, DB 는
  이 id 에 담기지 않습니다. 그런 입력을 읽는 게이트는 마감 때 다시 돌리세요. 평소의 게이트 출력에는
  이 줄이 나오지 않으므로 CI 와 pre-commit 은 달라지지 않습니다.
- 반영하려면 `harness-init` 를 다시 돌려 `scripts/harness/` 를 새로 받으세요. `CLAUDE.md` 템플릿에
  역할 분담 bullet 이 추가됐지만, 이미 있는 `CLAUDE.md` 는 덮어쓰지 않으니 필요하면 직접 옮기세요.

## v0.57.4 — 2026-09-28

- **spec 의 `implements_in` 에 디렉터리를 적으면 그 아래 파일 전부를 소유합니다 (ADR 0104).** 종전에는
  경로 문자열이 정확히 같아야만 소유로 쳤기 때문에, `backend/app/modules/notice` 처럼 디렉터리를 적으면 아무 파일도
  소유하지 못했습니다. 그래서 `/ywr-harness:verify` 는 그 아래 변경을 "unmapped"로 두고 아무것도 돌리지 않았고,
  slice retro 는 새 파일마다 `UNMAPPED` 를 냈습니다. 이제 `항목 + "/"` 로 시작하는 경로를 소유로 봅니다.
  `notice` 는 `notice_old.py` 를 소유하지 않으며, 끝에 붙은 `/` 는 있어도 없어도 같습니다. 파일 항목은
  종전과 같습니다. verify 스크립트는 지금처럼 정확한 경로로 적어야 등록됩니다 (디렉터리 아래 스크립트가
  자동 등록되지는 않습니다).
- **`.harness.json` 의 `artifacts.items[].url` 에 짧은 형식 `https://claude.ai/artifact/<id>` 도 씁니다.**
  Artifact 도구의 목록이 이 형식으로 URL 을 돌려주는데, 종전 게이트는 `https://claude.ai/code/artifact/<id>`
  만 받아 `artifact: VIOLATION` 을 냈고, vendored CI 가 그 줄에서 실패했습니다. 이미 적어 둔 URL 은 옮길 필요가
  없습니다. README 에는 선언한 URL 을 그대로 적어야 한다는 규칙은 같습니다.
- 두 수정은 `harness-init` 를 다시 돌려 `scripts/harness/` 를 새로 받아야 저장소에 반영됩니다 (dist issue #7).

## v0.57.3 — 2026-09-28

- **`statusline/install.ps1` 이 설치된 스크립트의 변경을 정확히 알아봅니다.** 종전 비교는 바이트의
  순서를 보지 않아, 길이와 내용물은 같고 줄 순서만 바뀐 사본을 "unchanged"로 두었습니다. 이제 그런 사본도
  canon 으로 새로 씁니다.
- 멤버에게 달라지는 다른 동작은 없습니다. canon 쪽 `manifest-gate.ps1` 가 같은 비교 결함(vendored 스크립트
  사본)을 고쳤고, 한 번 실행이 약 1.5초에서 0.3초로 빨라졌습니다.

## v0.57.2 — 2026-09-28

- **플러그인 평가 스위트(`evals/`)가 opus · effort low 로 돕니다 (ADR 0103).** 네 case 모두 `model: claude-opus-5-5`
  를 고정하고, effort 는 실행하는 셸에서 정합니다. PowerShell 은 `$env:CLAUDE_CODE_EFFORT_LEVEL = 'low'`,
  bash·zsh 는 `export CLAUDE_CODE_EFFORT_LEVEL=low` 입니다. 같은 트리에서 종전
  sonnet · high 와 비교해 판정은 같았고(4/4), 비용은 약 39% 적었으며($2.25 → $1.37), 약 3배 빨랐습니다(871초 →
  283초). 설치본 셀프체크(`claude plugin eval ywr-harness@ywrlabs`)를 돌릴 때도 그 셸에서 effort 줄을 먼저 넣으세요.
  빠뜨리면 opus 가 기본 effort 로 돕니다(측정된 적 없음, 종전 sonnet 은 high 였습니다). 이 변수는 그 셸에서 나중에 띄운 `claude` 세션의 `/effort` 도 덮어쓰므로,
  평가가 끝나면 셸을 닫거나 변수를 지우세요. 평가를 돌리지 않는 멤버에게는 달라지는 것이 없습니다.
- `manifest-gate.ps1` 는 eval case 의 모델을 전체 id(예: `claude-opus-5-5`)로만 받습니다. `opus` 같은 별칭은 실행
  시점의 최신 모델로 바뀌므로 거부합니다.
- `manifest-gate.ps1` 가 eval case 의 모델로 opus 를 받아들입니다. Fable 은 여전히 거부합니다.

## v0.57.1 — 2026-09-28

- **Sonnet·Fable 세션의 적대 코드리뷰에서 중복 그룹핑이 haiku 대신 sonnet · effort low 로 돕니다 (ADR 0102).**
  기록된 리뷰 4건의 지적 목록을 다시 돌려 본 결과, 약 3배 빨랐고(합계 348초 → 114초) 비용은 비슷하거나 조금
  적었습니다. "서로 다른 결함은 묶지 마라" 규칙도 더 잘 지켰습니다. Opus 세션과 ultracode 는 종전 그대로입니다.
- **리뷰 결과의 첫 키가 `digest` 한 줄이 됩니다.** 확정·범위 밖·nit·반증 건수, 커버리지 손실, 티어, 모드가 한 줄에
  담겨, 완료 알림이 잘려도 다음 판단에 필요한 줄은 보입니다. `/ywr-harness:slice-close` 가 이 줄을 먼저 읽습니다.
- **Agent 호출에 opus·fable 모델을 명시할 때 나오는 경고 문구가 조직 가이드의 현행 워커 모델 규칙(v1.11 에서 바뀌고 v1.12 에서도 같음)에 맞춰졌습니다.** Opus 세션이라면
  호출별 model 없이 `ywr-harness:worker-opus` 를 쓰라고 안내합니다. `ywr-harness:worker-opus` 에 opus 를 명시한
  호출은 그 에이전트의 고정 모델과 같으므로 더는 경고하지 않습니다.
- **커밋 후 retro 가 git 실패를 "문제 없음"으로 보고하지 않습니다.** git 호출이 실패하면
  `[slice-retro] FAILED` 줄을 출력합니다. 커밋 자체는 영향을 받지 않습니다.
- **경로에 U+2028 같은 특수 줄바꿈 문자가 든 파일이 두 경로로 쪼개지지 않습니다.** 게이트·retro 의 파일 목록을
  NUL 구분(`-z`)으로 읽습니다. 문서 인덱스에 id 없는 항목이 있어도 `/ywr-harness:verify` 매핑이 멈추지 않고 경고를
  남깁니다.

## v0.57.0 — 2026-09-28

- **Opus 세션에서는 적대 코드리뷰의 워커가 전부 opus · effort low 로 돕니다 (ADR 0099).** canary, 파인더, 중복
  그룹핑, skeptic 이 모두 해당됩니다. `/ywr-harness:slice-close` 가 리뷰를 호출할 때 세션 모델 id 를 함께 넘기고,
  워크플로가 그 id 로 모드를 고릅니다. 실측 기준으로 full 티어 리뷰가 약 3배 빨라지고(297초 → 91초) 비용은 약
  15% 줄었습니다($2.45 → $2.09, list 단가). 심어 둔 결함도 6개 중 1.5개에서 5개로 더 많이 찾았습니다.
- **Sonnet·Fable 세션은 종전 그대로입니다.** sonnet 파인더와 skeptic, haiku 그룹핑이 유지됩니다. 세션 모델 id 가
  넘어오지 않아도 종전 핀으로 돌고, ultracode 가 켜져 있으면 ultracode 규칙(ADR 0084)이 우선합니다.
- 결과의 `stats.worker_pins` 에 어떤 모드로 돌았는지(`pinned`·`ultracode`·`opus-low`)가 기록됩니다.
- **새 위임 에이전트 `ywr-harness:worker-opus` (opus · effort low, ADR 0100).** Opus 세션에서 구현·조사 작업을
  맡길 때 `ywr-harness:worker` 대신 이 에이전트를 고르도록 Claude 에게 안내합니다. slice-close 의 지적별 수정
  대조도 마찬가지입니다. 강제 장치가 아니라 Claude 의 판단이라, 놓치면 종전처럼 `worker` 로 돌고 비용 절감만
  빠집니다. 실측에서 비용은 약 40% 줄고 시간은 절반 정도였습니다. 지시문은 `worker` 와 똑같고, 모델과
  effort 만 다릅니다. Sonnet·Fable 세션은 계속 `worker`(sonnet · high)를 씁니다. `verifier`·`mech` 는 지금
  구성이 더 싸서 그대로 둡니다.
- **측정의 한계.** small 티어 리뷰는 더 빠르지만(210초 → 71초) 비용은 거의 같거나 약간 늘었습니다($1.28 → $1.33).
  측정은 arm 마다 2회, 티어마다 스코프 1개였습니다. 결함 부류 하나(짝 구현을 맞춰야 하는 조건이 지워진 경우)는
  sonnet 이 더 잘 찾았습니다(4회 중 2회 대 8회 중 1회). 달러는 list 단가 기준이며, 구독 플랜 사용량 환산은 확인하지
  못했습니다.

## v0.56.0 — 2026-09-27

- **`/add-dir` 로 작업 디렉터리를 추가하면, 가드가 이제 Claude 에게 말합니다 (ADR 0097).** 이 이벤트의 메시지는 원래
  여러분 화면에 뜨지 않습니다 — hooks 레퍼런스에 따르면 `/add-dir` 에서는 다음 턴에 Claude 의 컨텍스트로 들어가고,
  SDK 의 `register_repo_root` 에서는 debug log 로만 갑니다. 그런데도 배너가 여러분에게 말하는 한국어로 쓰여 있었습니다.
  이제는 영어로 Claude 에게 알립니다 — 추가된 트리의 수정은 이 프로젝트의 검사가 다룬다고 가정하지 말 것(이 저장소의
  git 훅은 그 트리의 커밋에서 돌지 않습니다), 그 트리의 지침 파일(`CLAUDE.md`·`.claude/rules`·`CLAUDE.local.md` 등)이
  컨텍스트에 없으면 먼저 읽을 것. 그리고 다음 답변에서 여러분에게 한 문장으로 알려 달라고 요청합니다.
- **추가된 디렉터리의 `.claude/commands` 도 알려 줍니다.** 권한 레퍼런스상 이 명령 파일들도 로드되는데(이름이 같으면
  현재 프로젝트의 명령이 이깁니다), 가드가 지금까지 확인하지 않았습니다.
- **`CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD` 는 `1` 일 때만 "병합됨"으로 봅니다.** 레퍼런스가 `=1` 을 조건으로
  적고 있는데, 가드는 `0` 을 포함해 값이 비어 있지만 않으면 병합된다고 말했습니다.

## v0.55.1 — 2026-09-27

- **`/ywr-harness:verify` 가 범위를 받을 때 git 으로 미리 확인하는 단계를 뺐습니다.** 범위 확인은 매퍼
  (`verify_map.py`)가 이미 합니다 — 해석할 수 없는 범위는 `scope: FAILED` 를 찍고 0 이 아닌 코드로 끝납니다(ADR 0041).
  `/ywr-harness:slice-close` 가 이미 같은 규칙을 따르고 있었고, 검증 에이전트의 도구 호출이 한 번 줄어듭니다.
  결과 판정 규칙은 그대로입니다.
- **플러그인이 다른 저장소의 ADR 번호를 인용하지 않습니다.** 리뷰 워크플로의 finder 프롬프트, 훅 배너(설정 변경 감사·
  작업 디렉터리 가드), 주석에 남아 있던 ywr-platform 의 ADR 번호를 모두 지웠습니다 — 여러분 저장소에서는 그 번호가
  여러분 자신의 ADR 로 읽힐 수 있었습니다. 동작은 바뀌지 않습니다.
- **설정 변경 감사·작업 디렉터리 가드 배너가 페이로드 값을 한 줄로 정리해 보여 줍니다.** 줄바꿈·유니코드 줄 구분자·백틱은
  공백으로 바뀌고 길이는 제한됩니다 — 이상한 값이 가짜 `[hook:*]` 줄을 만들 수 없습니다. 페이로드 형식이 바뀌었다는
  SCHEMA DRIFT 배너는 이제 `.claude/hooks/…` 를 고치라고 하지 않고 `/ywr-harness:feedback` 으로 알려 달라고 안내합니다.

## v0.55.0 — 2026-09-26

- **ADR·spec 만 바꾼 커밋도 이제 pre-commit 에서 문서 드리프트 검사를 받습니다 (ADR 0094).** `docs/check_docs.py` 가
  바뀐 경로를 인수로 받아(검사 범위는 그대로 문서 전체) `files: true` 게이트로 선언할 수 있게 됐습니다. 문서만 바꾼
  push 는 CI 를 건너뛰므로, 예전에는 인덱스를 다시 빌드하지 않은 커밋이 아무 검사 없이 main 에 들어갈 수 있었습니다.
  새로 스캐폴드하는 레포는 시드에 들어 있습니다. 이미 스캐폴드한 레포는 `.harness.json` 의 `docs-corpus`·`docs-generated`
  그룹 `gates` 에 `{ "runner": "python", "script": "docs/check_docs.py", "files": true }` 를 직접 넣으세요.
- **시드 `.harness.json` 의 `review.docs_only` 가 `CLAUDE.md`·`AGENTS.md`·`REVIEW.md` 와 `docs/` 아래 코드를 더는 문서로
  보지 않습니다.** 예전 패턴(`^docs/`, `^[^/]*\.md$`)은 세션 지침과 리뷰 기준 파일, 문서 빌더 스크립트까지 리뷰 면제(skip
  티어)로 분류했습니다. 시드는 덮어쓰지 않으므로 기존 레포는 새 시드의 두 패턴을 그대로 옮겨 적으세요.
- **게이트 스크립트가 중첩 레포에서 바깥 레포의 `.harness.json` 을 집어 오지 않습니다.** `--repo` 없이 실행하면 가장
  가까운 `.harness.json` 또는 `.git` 에서 멈춥니다(서브모듈·레포 안의 임시 클론). 슬라이스 회고는 이제 이름만 바꾼
  ADR 을 "새 ADR" 로 치지 않습니다.
- **버전 안내 훅의 첫 실행 환영 메시지가 두 세션이 동시에 시작해도 한 번만 나옵니다.** `reviewer`·`mech` 에이전트
  설명이 이들이 받지 않는 프로젝트 지침에 `AGENTS.md` 도 포함됨을 명시합니다.

## v0.54.2 — 2026-09-26

- **멤버가 쓰는 기능은 바뀌지 않았습니다 — 정본의 eval 스위트만 정밀해졌습니다.** 모델이 직접 호출하면 안 되는
  다섯 스킬(harness-init·update·feedback·slice-close·artifact-publish)의 가드가 이제 그 다섯 스킬의 호출만 셉니다.
  예전에는 서브에이전트가 내장 스킬을 셸 대신 부른 호출까지 세어 오탐이 났습니다. 새로 `disable-model-invocation`
  스킬을 추가하면 `manifest-gate.ps1` 이 가드 목록에서 빠졌는지 검사합니다.

## v0.54.1 — 2026-09-26

- **스캐폴드 `CLAUDE.md` 시드가 적대 리뷰를 객체 `scope` 로 호출하도록 안내합니다.** 문자열 scope 도 실행은 되지만
  샤딩·스코프 밖 버킷·skeptic #2 의 게이트 대조를 조용히 잃습니다. 시드는 덮어쓰지 않으므로 이미 스캐폴드한 레포는
  `CLAUDE.md` 의 해당 줄을 직접 고치세요 — `/ywr-harness:slice-close` 는 원래부터 객체로 호출합니다.
- **플러그인에 실린 `REVIEW.md` 는 ywr-harness 정본 자신의 리뷰 불변식입니다.** 여러분의 리뷰는 각 레포 루트의
  `REVIEW.md`(harness-init 시드, ADR 0054)를 따릅니다. 다른 레포의 불변식이 섞여 있던 것을 정리했습니다.
- **`/ywr-harness:artifact-publish` 가 재게시 때 `icon` 을 생략하도록 안내합니다** — 재배포는 페이지의 탭 아이콘을
  그대로 유지합니다(`favicon` 은 폐기된 이름). 같은 측정을 두 번 적던 서술도 정리했습니다.
- **적대 리뷰가 파인더 상한(full 8건·small 6건)에 걸린 지적을 이제 드러냅니다.** 상한을 넘은 파인더는 내지 않은
  건수를 보고하고, 결과의 `stats.find_omitted`·`capped_finders` 와 경고 로그로 보입니다 — 예전에는 조용히
  잘렸습니다. 슬라이스 마감 기록에 그 값을 함께 적어 주세요.

## v0.54.0 — 2026-09-23

- **`/ywr-harness:feedback` 보고가 이제 레이블과 상관없이 정본에 닿습니다 (ADR 0085, 보고 #5·#6).** GitHub 는 push
  권한이 없는 사람이 이슈를 만들며 붙인 레이블을 오류 없이 버립니다. 배포 레포 협업자 14명 중 12명이 read 권한이라
  여러분의 보고는 `upstream-report` 레이블 없이 등록됐고, 그 레이블로 거르던 정본의 세션 시작 인박스는 보고 #5·#6 을
  16~19일 동안 보지 못했습니다. 이제 인박스는 배포 레포의 open 이슈를 모두 나열하고, 스킬은 레이블을 붙이지도 미리
  확인하지도 않습니다(`-Label` 옵션 제거). 중복 검색도 지문만으로 찾아 레이블 없이 등록된 예전 보고까지 찾습니다.
  이미 올린 보고는 다시 올릴 필요가 없습니다.
- **보고 #6 의 CI·게이트 결함을 고쳤습니다 — `/ywr-harness:harness-init` 을 다시 실행하면 반영됩니다.** ① 게이트 명령의
  인자를 셸 인용해 `pytest-nondb` 가 `uv run pytest -m 'not db' -q` 로 실행됩니다(다른 셀렉터의 명령 문자열은 그대로).
  ② spec 의 `implements_in` 을 블록 리스트나 여러 줄 `[ … ]` 로 적어도 같은 리스트로 읽히고, `verify_map.py` 는 옛
  index 의 null 에서 멈추지 않고 경고합니다 — 재실행 후 `pwsh docs/build.ps1` 로 index 를 한 번 다시 빌드하세요. `]` 가
  들어간 경로(`[...nextauth]`)의 가짜 DEADMAP 도 사라졌고, 주석만 적힌 값(`key:   # 메모`)은 이제 빈 값으로 읽힙니다. ③ pre-commit 은 PATH 에 없는 러너(예: `uv`)를 막지 않고
  `SKIP (runner 'uv' not on PATH …)` 로 보고하며, `core.quotepath=true` 클론의 한글 경로도 그룹에 매칭합니다(`^"?docs/`
  같은 우회 패턴은 빼셔도 됩니다). lockfile 없는 npm 게이트는 CI 로그에 `::warning::` 주석으로 표시됩니다. ④ 벤더링된 `harness-gates.yml` 의 시크릿 스캔 스텝이 값을 `env:` 로 받아 semgrep
  run-shell-injection 에 걸리지 않고, 모든 액션이 `@<커밋 SHA> # vX.Y.Z` 로 고정됩니다(ADR 0087 — 지금 쓰던 메이저
  태그가 가리키는 바로 그 커밋이라 동작은 같습니다. 이 파일에 대한 Dependabot PR 은 다음 재실행이 되돌리니
  Dependabot 설정에서 `.github/workflows/harness-gates.yml` 을 제외해 두세요).
- **Agent 도구로 서브에이전트를 띄우면서 opus·fable 계열 모델을 직접 지정하면 경고가 뜹니다 (ADR 0086, 보고 #5).** 새
  PreToolUse 훅 `agent-model-warn` 은 `model` 에 `opus`·`fable`(또는 `claude-opus-5-5` 같은 전체 id)을 명시한 호출에서만
  안내합니다: opus 는 꼭 필요한 워커에만 쓰고 이유를 description 에 적을 것, 호출별 `model` 이 `ywr-harness:worker` 같은
  고정 에이전트의 sonnet 설정보다 우선한다는 점. 막거나 확인을 요구하지 않고, 모델을 생략한 호출(ultracode 의 정식
  경로, ADR 0084)에는 아무 말도 하지 않습니다. Agent 호출마다 약 1.3초가 늘어납니다.
- **플러그인 셀프테스트가 스위트를 동시에 돌리고 출력이 짧아졌습니다 (ADR 0088).** 기본 동시 실행 수는 논리 CPU 수(최대
  8), `-Jobs 1` 이면 예전처럼 하나씩입니다. 같은 부하에서 전체 실행이 978 s → 414–460 s 로 줄었고, 초록 실행의 출력은
  63 KB → 9 KB 입니다 — 통과한 스위트는 한 줄과 그 `SKIP`·`WARN`·`FAIL` 줄(호스트 경고 포함)만, 실패한 스위트는 전체를 보여 줍니다(`-Full` 은 전부).
  요약 줄·종료 코드는 그대로입니다.
- **적대 코드리뷰가 더 정확하고 덜 읽습니다 (ADR 0089).** 같은 결함으로 묶인 지적의 다른 위치를 버리지 않고 `also_at` 에
  남기며, 여러 파일에 반복된 같은 주장은 한 번만 검증합니다. 스켑틱 #2 가 스코프의 `gates_passed` 를 직접 보고, 기각된
  지적은 `rejected[]` 로 판정과 이유가 함께 돌아옵니다. 2026-09-22 부터 호스트가 거절하던 카나리아 문구도 고쳤고, 매 턴
  실리는 목록 텍스트(리뷰 whenToUse, reviewer·verifier 설명)를 약 0.8KB 줄였습니다.
- **`/ywr-harness:slice-close` 가 더 싸게 닫습니다 (ADR 0090).** 슬라이스·핸드오프·재생성 문서를 커밋 하나에 담고 마감 기록은
  그 커밋 메시지 본문에 한 번만 적습니다. 수정 확인은 최대 4건씩 묶어 돌리고(판정은 지적마다), 등록된 verify 스크립트가
  없으면 에이전트를 띄우지 않고 매퍼 출력을 판정으로 인용합니다. 이미 게이트가 확인한 파일(생성 표면, 핸드오프, 버전만
  바뀐 manifest)은 리뷰 스코프에서 빠집니다. 드문 경우의 세부는 `reference.md` 로 옮겼습니다.
- 서브에이전트 기록(`.claude/telemetry/subagent-stops.jsonl`)에서 한 번도 채워진 적 없는 `parent_agent_type` 열이
  빠졌습니다. 새로 스캐폴드되는 `.harness.json` 의 셀렉터 목록에 `shellcheck` 가 추가됩니다(기존 파일은 그대로).

## v0.53.0 — 2026-09-23

- **ultracode 에서는 리뷰 워커의 모델 고정(sonnet·haiku)과 effort 고정이 풀립니다 (ADR 0084).** ultracode 가 켜진 세션(`/effort
  ultracode`, `--effort ultracode`, `/model` 슬라이더, `ultracode` 설정)이거나 프롬프트의 `ultracode` 키워드가 옵트인으로 인식되면(호스트가 알림으로 확인해 줍니다 — 단어를 언급만 한 경우는 아닙니다),
  `ywr-harness:adversarial-review` 를 `args.ultracode: true` 로 부르세요 — `slice-close` 는 알아서 넘깁니다. 그러면
  카나리아·파인더·스켑틱과 haiku dedupe(지적이 12건을 넘을 때만 돕니다)가 모두 세션 모델로 돕니다. effort 는 한 값으로
  명시해야 해서, 세션의 effort 를 `args.effort` 로 넘기고 모르면 기본값 `xhigh`(ultracode 가 모델에 보내는 값)로 돕니다 —
  키워드만으로 옵트인한 경우에는 세션 effort 보다 높을 수 있습니다. 결과의 `stats.worker_pins` 가 어느 모드였는지 알려 줍니다. 기본
  모드(sonnet · haiku dedupe · 스테이지별 effort)는 바뀌지 않았습니다.
- **`/ywr-harness:verify` 도 ultracode 를 따릅니다 (ADR 0084).** 스킬이 포크(`context: fork`)에서 라우터로 바뀌었습니다:
  평소에는 지금처럼 `ywr-harness:verifier`(sonnet · medium)를, ultracode 에서는 세션 모델과 effort 를 물려받는
  `general-purpose` 에이전트를 띄우고 그 보고를 그대로 전합니다. 검증 절차 자체(`procedure.md`)와 보고 형식은 같고, 검증
  도구 호출 로그가 메인 대화에 쌓이지 않는 것도 같습니다. 보고 끝에 어느 에이전트가 돌았는지 한 줄이 붙습니다.

## v0.52.0 — 2026-09-17

- **`ywr-harness:reviewer` 에이전트도 프로젝트·사용자 CLAUDE.md 없이 돕니다 (`omitClaudeMd: true`, ADR 0081).** v0.51.0 에서
  `mech` 에 먼저 적용하고 reviewer 는 "측정 후" 로 남겨 둔 항목입니다. 같은 5개 파일 스코프를 같은 시각에 두 번 리뷰해
  비교했습니다(키 없음 vs 키 있음, ADR 0070 의 two-eyes 방법, requestId 기준 중복 제거): 첫 요청 프리픽스가 카나리아
  17,710 → 12,146 토큰(−31%), 파인더 20,676 → 15,112(−27%), 스켑틱 18,899 → 13,304(−30%) — 리뷰의 모든 요청이 그만큼 덜
  읽습니다. 확정 지적은 6건 vs 7건으로
  두 arm 이 공통 핵심 결함 2건을 모두 찾았고 기각은 0건이며, 어느 arm 의 지적도 CLAUDE.md 의 내용에 의존하지
  않았습니다(트랜스크립트 대조). 조직 관리 지침(managed claudeMd)은 그대로 실립니다. 멤버에게 보이는 변화: 리뷰가
  필요로 하는 레포 규범은 리뷰 정본(REVIEW.md — slice-close 가 `invariants` 로 복사하는 파일)과 `args.scope.context` 에
  있어야 합니다 — CLAUDE.md 에만 적힌 규범은 이제 파인더와 스켑틱에게 보이지 않습니다. 1회 측정이라 실행 간 변동은
  분리하지 못했습니다.
- **`/ywr-harness:artifact-publish` 문구 두 곳을 실측에 맞췼습니다.** §5: 호스트 래퍼 head 는 서빙마다 달라집니다(v0.49.0·
  v0.50.0 서빙 355 B → v0.51.0 서빙 537 B, 2026-09-15 실측, 체인지로그에 없는 변화) — 고정 오프셋이 아니라 `<body>\n`
  마커로 자르라는 규칙만 남기고 "355 바이트" 는 날짜 붙은 실측치로 고쳤습니다. §4 1단계: Claude Code 2.1.274 부터는
  미열람 거부가 승인 프롬프트보다 먼저 옵니다(이전 호스트는 승인 뒤 거부 — 순서는 같고 프롬프트 하나가 줍니다).
- **README 의 CI 문단을 ADR 0080 의 트리거로 고쳤습니다.** "`plugins/**` 아래 어떤 변경에도 양 OS 에서 실행" 은 더 이상
  참이 아닙니다: ubuntu 스크립트 게이트는 main 푸시와 PR 마다, Windows 4-샤드 매트릭스는 릴리스 태그·PR·자기 yaml
  변경·수동 실행에만 돕니다.
- **`plugin.json` 에 문서화된 `$schema` 를 넣었습니다** (플러그인 레퍼런스: 편집기 자동완성·검증용, 로드 시 무시). `hooks/
  hooks.json` 용 스키마 URL 은 공식 문서에 없어(플러그인·훅 레퍼런스 확인, 2026-09-17) 넣지 않았습니다 — 2.1.274 가 그
  키의 "unknown key" 경고를 없앤 것과 별개로, 문서에 없는 URL 은 쓰지 않습니다.

## v0.51.0 — 2026-09-15

- **온보딩 가이드 Artifact 는 가이드 본문이 바뀔 때만 재발행됩니다 (ADR 0078).** 지금까지는 릴리스마다 재발행했고,
  그중 v0.40.1–v0.50.0 열한 번은 가이드 본문이 라이브 페이지와 바이트 단위로 같았습니다 — 바뀐 것은 릴리스 노트
  목록과 버전 문자열뿐인데, 그 둘은 이미 세션 시작 안내와 플러그인에 함께 배포되는 `CHANGELOG.md` 로 전달됩니다.
  이제 릴리스 스크립트가 git 만으로 판정을 인쇄합니다(가이드 템플릿을 마지막으로 바꾼 커밋을 처음 담은 릴리스
  태그가 이번 태그면 NEEDED, 아니면 NOT required — 그 판정은 이전 릴리스의 재발행이 실제로 이뤄졌다고 가정하며,
  라이브 페이지를 보는 것은 아래 스킬의 라이브 상태 줄입니다). 멤버에게 보이는 변화: 세션 시작 안내의 문구가
  "전체 릴리스 노트" 에서 "릴리스 노트 탭(가이드 개정 시 갱신)" 으로 바뀌고, 새 버전 항목은 이 파일에 먼저 실립니다
  — 탭은 다음 가이드 개정 때 따라옵니다.
- **`/ywr-harness:artifact-publish` — 라이브 상태를 먼저 보이고, 이미 라이브면 멈춥니다.** 확인 질문 전에
  `Artifact action: read_file` 한 줄로 서빙본 해시를 소스의 커밋 이력에서 찾아 "라이브 = 커밋 X → 새 = HEAD" 를
  보여 줍니다; 서빙본이 HEAD 와 같으면 발행할 것이 없으니 확인도 발행 전제조건 읽기도 없이 종료합니다 — 모든
  레포에 적용되는 "필요할 때만" 입니다. §4 순서는 실측대로 고쳤습니다: 발행(거부, 저장본) → 저장본 줄 단위 Read →
  발행(다시 거부) → `action: read` → 발행 성공. v0.50.0 이 첫 발행 시도 앞으로 옮겨 두었던 페이지 읽기는 v0.50.0
  재발행 실측에서 거부를 없애지 못하고 ~45k 토큰만 더 썼으므로 철회합니다. 재발행 1회당 페이지 읽기 두 번(136 KB
  에서 ≈95k 토큰)이 바닥이고, 이미 라이브면 0 번입니다.
- **`ywr-harness:mech` 에이전트가 프로젝트·사용자 CLAUDE.md 없이 돕니다 (`omitClaudeMd: true` — Claude Code 2.1.271
  신규, ADR 0079).** 기계적 단계 전용 에이전트라 레포 규범이 필요 없고 프롬프트가 전부를 담는 것이 원래 계약입니다.
  실측(2026-09-15, 이 정본 레포의 10.6 KB CLAUDE.md): mech 의 첫 요청 프리픽스 21,013 → 17,224 토큰(−18%), 조직
  지침(managed claudeMd)은 그대로 실립니다. 2.1.271 미만 호스트에서 이 키가 무시되는지는 실측하지 않았습니다 — mech
  가 로드되지 않는다는 보고가 오면 이 키가 첫 용의자입니다. worker·reviewer·verifier 는 바뀌지 않습니다.

## v0.50.0 — 2026-09-14

- **`/ywr-harness:artifact-publish` 의 두 해시 증명이 `Artifact action: read_file` 로 바뀝니다 (spec 0005 §3.2).**
  기존 절차는 재발행 한 번에 서빙 페이지를 세 번 컨텍스트로 읽었습니다 — 거부가 넘겨준 저장본의 줄 단위 Read(~50k
  토큰) · 발행 전제조건인 `action: read`(~45k) · 발행 후 락스텝 증명용 페이지 읽기(~45k). 이제 "라이브 페이지에서 잃는
  것이 없다" 증명(발행 전)과 "서빙본 == 커밋본" 락스텝 증명(발행 후)은 `read_file` 로 `index.html` 을 스크래치패드에
  저장해 로컬에서 해시합니다 — 정본 온보딩 페이지 크기(134 KB)에서는 컨텍스트에 경로·바이트 수·sha256 한 줄만 남고,
  작은 페이지는 도구 계약상 본문도 함께 돌아오지만(페이지 크기만큼) 증명은 어느 쪽이든 저장본의 해시입니다. 발행 전
  증명은 서빙본 해시를 소스의 커밋 이력(`git log -- <source>`)에서 찾아 라이브 상태인 커밋을 이름으로 적습니다 — 태그
  없는 레포, 재생성이 여러 번 쌓인 레포에서도 같은 절차입니다. `action: read` 는 도구의 발행 전제조건이라 그대로
  남고(`read_file` 은 이를 충족하지 않음 — v0.49.0 재발행에서 실측: 저장본을 들고도 두 번 거부됨), 첫 발행 시도 앞으로
  옮겨 도구 설명이 적은 순서를 따릅니다; 그래도 거부되면 실측된 순서(거부 → 저장본 Read → 재발행, 다시 거부되면
  `action: read` 한 번 더)로 이어집니다. 실측(v0.49.0 재발행, 134 KB 페이지): 그 크기에서 재발행 1회당 ~140k → ~95k
  토큰(작은 페이지는 절감도 그만큼 작음); 앞당긴 `action: read` 가 첫 시도의 거부까지 없애는지는 v0.50.0 재발행에서
  기록합니다. 훅·에이전트·워크플로·게이트 스크립트의 동작 변경은 없습니다.

## v0.49.0 — 2026-09-14

- **게이트 에미터가 `.gitignore` 로 제외되는 경로를 청구하는 그룹을 보고합니다 (ADR 0077).** `harness_gates.py` 의
  트레일러(`review tier:` 아래, `hooks:` 다음)에 `ignored-tree claims:` 줄이 추가됩니다. 어떤 그룹의 `match` 정규식이
  레포 자체 `.gitignore` 규칙이 제외하는 경로까지 매치하면 — 빌드 산출물·평가 결과·붙여넣기 블롭 트리 — 그 그룹 이름,
  파일 수, 결정 규칙(예: `.gitignore` 46행의 `plugins/ywr-harness/evals/results/`)을 한 줄로 적습니다. 그런 트리에서는 ungrouped
  백스톱이 보이지 않습니다: `git add -f` 로 강제 추가된 결과 파일이 그룹의 평범한 멤버로 게이트되고 CI 의 ungrouped 실패에
  걸리지 않기 때문입니다(슬라이스 15 리뷰가 정본의 `evals` 그룹에서 찾은 클래스). 판정은 git 이 합니다 — `ls-files
  --ignored -z` + `check-ignore -v -n --stdin -z` — 그리고 커밋된(추적되는) `.gitignore` 파일의 규칙만 정책으로 칩니다
  (`core.excludesFile` · `.git/info/exclude` · 추적되지 않는 `.gitignore` 는 머신별이라 제외). 체크아웃에 실제로 존재하는 경로만 봅니다: CI 의 새 클론은 빌드 전이라
  `none checked` 로 그 사실을 말하고, 슬라이스 마감 시 로컬 실행이 이 줄이 실제로 울리는 자리입니다. **보고만 합니다** —
  CI 는 이 줄에 실패하지 않습니다(승격 트리거는 ADR 0077). 정본 자체의 첫 실행에서 두 그룹(`docs-generated` ·
  `config`)이 잡혀 같은 커밋에서 좁혔습니다. 셀프테스트 AC1–AC7(디렉터리 규칙 · `--all` · 클린 줄 · none checked ·
  머신별 소스 제외(절대경로 · 상대경로 `.gitignore` · 미추적 중첩 `.gitignore`) · 중첩 `.gitignore` + 정확명 규칙 ·
  규칙 개수 캡 표기). Windows 주의: subprocess 텍스트 모드는 stdin 의 `\n` 을 `\r\n` 으로 바꾸고 읽는 쪽의 `\r` 도
  `\n` 으로 바꿉니다 — 정확명 규칙이 전부 빠졌던 첫 시도(`docs/docs.html\r`)가 그 증거이고, git 경계
  `harness_config.git_run` 은 이제 바이트 파이프 + 명시적 UTF-8 디코드 한 번이며 경로 목록은 양방향 NUL(`-z`)로 오갑니다.

## v0.48.0 — 2026-09-14

- **플러그인 평가 스위트 `evals/` 가 함께 배포됩니다 (ADR 0076 · spec 0014).** Claude Code 2.1.269 의 `claude plugin eval` 은
  격리된 세션에 플러그인만 로드해 프롬프트를 던지고 grader 로 채점하며, 플러그인 없이 같은 케이스를 다시 돌려 차이(Δ)를
  보여줍니다. 하네스는 셀프테스트가 닿지 못하던 호스트 결합 동작을 4 케이스로 자동 프로브합니다 — 세션 시작 훅의
  `additionalContext` 가 모델에 도달하는지 · `ywr-harness:verify` 가 자연어로 트리거되는지 · `disable-model-invocation`
  스킬 5개가 모델에 의해 호출되지 않는지 · `ywr-harness:reviewer` 가 네임스페이스로 해석되고 SubagentStop 원장이 남는지.
  모든 케이스는 `model: claude-sonnet-5` 고정(세션 기본 모델·Fable 주간 한도를 쓰지 않음). **실행은 유료 모델 호출**(실행한
  사람의 플랜 사용량): 플러그인 루트에서 `claude plugin eval . --no-publish`(2-arm 기본), 반복 조정은
  `--case <이름> --runs 1 --ablation none`. 설치본을 대상으로는 `claude plugin eval ywr-harness@ywrlabs` — 멤버 머신에서
  훅이 죽은 것 같을 때 자가 점검용(본인 사용량 소모). Windows 네이티브는 샌드박스 백엔드가 없어 Bash 허용 케이스를 거부하므로
  읽기 전용 케이스만 들어 있습니다; 셸이 필요한 5개 스킬·리뷰 워크플로·DirectoryAdded/ConfigChange 훅·스캐폴드 넛지는
  미포함(셀프테스트와 수동 검증이 그대로 담당). 결과 `evals/results/` 는 커밋 대상이 아닙니다.
- **`manifest-gate.ps1` 에 평가 스위트 구조 검사가 추가되었습니다(spec 0008 §3.2 항목 10).** prompt.md 의 미문서 키 ·
  `model` 미고정 또는 비워커(sonnet/haiku 외) 모델 · 미문서 grader `type` · grader 없는 케이스를 유료 실행 전에 거부합니다.
  셀프테스트 변이 5개 추가, 컨트롤은 케이스 수가 찍힌 PASS 줄을 단언합니다.
- 훅·스킬·에이전트·워크플로의 동작 변경은 없습니다. Claude Code **2.1.270** 호환성 스윕 #7(spec 0012): 설치본 기준 Workflow
  by-name 프로브 통과 · `claude plugin validate --strict` 통과 · 평가 스위트 첫 실행이 훅 3종 발화와 SubagentStop 원장을
  샌드박스에서 실측(실제 `~/.claude` 무접촉). 셀프테스트 수정 1건: `init.selftest` AA1 이 "새 경로의 도입 버전" 을 플러그인
  현재 버전과 같다고 단언해 첫 버전 범프에서 정상 REFUSED 를 빨갛게 읽었습니다 — 이제 `init.ps1` 의 `$INTRODUCED_IN` 값을 읽어
  단언합니다.

## v0.47.0 — 2026-09-07

- **문서 빌더에 `--check` 모드가 생기고, 스캐폴드가 `docs/check_docs.py` 를 놓습니다 (ADR 0074).**
  `python docs/build_docs.py --check` 는 빌드와 같은 조립을 메모리에서 하고, 쓰는 대신 표면별 UTF-8 바이트를 디스크와
  비교합니다 — 표면마다 `OK`·`DRIFT`·`MISSING`·`ABSENT` 한 줄, 아무것도 쓰지 않습니다. 종료 코드 0 = 있는 표면 전부
  일치 · 1 = 드리프트 또는 커밋 대상 표면(`index.json`·`INDEX.md`·선언 시 `PROJECTS.md`)이 없음(MISSING) — 재생성 후
  커밋 · 2 = 거부(REFUSED) — `--check --customer`(레거시 `customer.html` 은 오늘 날짜를 박아 바이트 검사 불가), 또는
  빌드 자체가 거부하는 코퍼스/선언(id 중복·빈 코퍼스·잘못된 `docs.customer`·패널 모듈 실패): 빌더 메시지를 ASCII 로
  풀어 한 줄 보이고 2 로 끝나므로 "재생성하면 되는 1" 과 섞이지 않습니다. gitignore 되는 HTML 렌더가 없으면 ABSENT 로
  보고만 하고(정본 자신의 CI 체크아웃이 그 상태), autocrlf 체크아웃의 CR 은 전부 접어 드리프트로 보지 않습니다.
  **스탬프된 레포에 이미 같은 이름의 자기 파일이 있으면** 다음 `harness-init` 이 그 파일을 덮어쓰지 않고 REFUSED 로
  보고합니다(ADR 0055 의 첫 실행 충돌 규칙을 "경로의 첫 등장" 으로 확장 — `init.ps1` 의 `$INTRODUCED_IN`); 바꾸려면
  `-Force`.
  `docs/check_docs.py` 는 인수 없는 기본 모드가 곧 검사라서 ADR 0068 의 `check` 계약(기본 모드 = 드리프트 검사 · exit 1 ·
  무기록)을 그대로 만족합니다 — 생성된 문서 Artifact 에는 `.harness.json` `artifacts.items[]` 에
  `check: {"runner": "python", "script": "docs/check_docs.py"}` 한 줄만 선언하면 됩니다. 빌더를 import 해 `main()` 을
  미러링하고 SHA-256 핀과 write guard 로 지키던 소비 레포(client-pjems ADR 0020)는 다음 `harness-init` 뒤 그 스크립트를
  내리고 선언만 바꾸면 됩니다. 셀프테스트 CK1–CK8(깨끗 · 드리프트+무기록 · 렌더 부재 건너뜀/index 부재 실패 · CRLF·
  단독 CR 허용 · `--customer` 거부 · 래퍼 종료 코드 · 빌드 거부 → 2, ASCII) + `init.selftest` AA1–AA5(새 경로 충돌 거부 ·
  `-Force` · 동일 바이트 · 상위 스탬프 컨트롤 · `-DryRun`). 정본은 `docs.yml` 과 `docs-corpus`/`docs-generated` 게이트
  그룹에서 같은 스크립트로 dogfood 합니다.
- **`/ywr-harness:artifact-publish` 문구 두 곳**(첫 멤버 실행에서 나온 관찰): 드리프트 시 "check 스크립트의 `--write`"
  대신 "레포의 재생성 명령(`pwsh docs/build.ps1`)" 을 안내하고, Artifact 도구의 첫 발행 거부가 두 가지 모양(작은 페이지는
  저장본의 줄 단위 전체 Read 를 요구 — 약 125줄 단위, 큰 페이지는 Read 없이 열람 처리)임을 한 문장으로 적었습니다.

## v0.46.0 — 2026-09-07

- **`harness-init` 의 `hooks:` 줄이 `.githooks` 를 가리키는 다른 표기의 `core.hooksPath` 를 더는 REFUSED 로 읽지 않습니다.**
  절대경로(`C:\…\.githooks`, `/home/…/.githooks`) · `./.githooks` · Git Bash 의 `/c/…/.githooks` · `~/` 표기로 손수 연결한
  클론에서는 재실행마다 "이 레포는 훅을 다른 곳에 두었다 — 배치된 훅은 inert" 라는 거짓 경고가 나왔습니다(정본 자신의
  클론이 그 사례였습니다). 이제 emitter 의 `hooks:` 줄과 같은 규칙으로 값을 경로로 해석해 비교하고, 같은 디렉터리면
  "already wired" 로 보고하며 값은 쓰인 그대로 둡니다 — 스캐폴드가 쓰지 않은 표기는 자기 표기로도 고쳐 쓰지 않습니다.
  `~/` 는 git 이 훅을 실행할 때와 같은 확장(`git config --path`)으로 읽습니다. 정션·심링크로 연결된 `.githooks` 의
  실제 대상 경로도 같은 디렉터리로 봅니다(emitter 의 realpath 규칙과 동일). 그리고 worktree 스코프
  (`extensions.worktreeConfig`)에 설정된 `core.hooksPath` 는 로컬 값보다 우선하므로, 스캐폴드와 emitter 의 `hooks:` 줄
  둘 다 이제 그 값을 보고 판단합니다 — 다른 곳을 가리키면 "WORKTREE scope … do not run in this worktree" 로 보고하고
  어느 스코프에도 쓰지 않습니다. 셀프테스트 Y1–Y7(문자열 비교로 되돌리면 Y1–Y4 가 실패, Y5 는 다른 디렉터리 절대경로가
  여전히 REFUSED 인지 보는 컨트롤, Y6 정션, Y7 worktree 스코프) · emitter 쪽 K6f/K7.
- **ADR 0022 의 CI 절반에 영구 테스트가 생겼고, 스텝의 보고가 완전해졌습니다.** 배포 워크플로의 "Fail on a committed
  enabledPlugins" 스텝은 훅이 못 잡는 `\uXXXX` 이스케이프 키까지 잡는 실효 백스톱인데, 그동안 스크래치패드의 1회성
  픽스처로만 검증됐습니다. 새 `ci-enabled-plugins.selftest.ps1` 이 템플릿에서 그 스텝의 python 을 그대로 추출해 실제 git
  픽스처 레포에서 실행합니다 — 두 설정 파일 모두 · 값과 무관한 키 거부(언인스톨 잔여 `{}` 포함) · 이스케이프 키 · 파싱
  실패는 "검증 불가" 로 실패 · 추적 파일만 검사(언트래킹 로컬 설치는 허용 상태) · 위반 파일은 모두 명명. 스텝 텍스트도
  세 군데 손봤습니다: 파싱 실패가 하나 있어도 다른 파일에서 이미 찾은 위반까지 한 번에 모두 이름을 대고(이전에는 첫
  파싱 실패에서 멈춰 앞서 찾은 위반을 삼켰습니다) · UTF-8 이 아닌 파일도 트레이스백 대신 "검증 불가" 로 이름을 대며 ·
  git 호출의 인코딩을 고정했습니다(issue #40 규약). 종료 코드 규칙은 그대로입니다. 다섯 가지 돌연변이(값 기준 검사 ·
  `settings.local.json` 누락 · 파싱 실패 통과 · 첫 실패에서 중단 · 인코딩 핀 제거)가 각각 자기 케이스를 빨갛게 만드는
  것을 확인했습니다.
- **조치**: 플러그인 업데이트 후 스캐폴드 레포는 `/ywr-harness:harness-init` 재실행(스탬프 있는 레포는 `-DryRun` 먼저).
  이번에는 툴체인 파일 둘(`scripts/harness/harness_gates.py` · `.github/workflows/harness-gates.yml`)이 바뀌었으므로
  재실행이 그 둘을 갱신하고 스탬프를 0.46.0 으로 올립니다.

## v0.45.0 — 2026-09-04

- **고객 문서 Artifact 의 첫 화면이 가장 최근에 갱신된 프로그램으로 열립니다** (dist upstream-report #4, client-pjems).
  이전에는 `programs[0]` — 디렉터리 정렬의 ASCII 첫 항목(대문자 우선, 예: `FA-Posting-Description`) — 이 초기 기사였고,
  사이드바의 "최근 업데이트" 그룹만 열린 채 선택은 다른 곳에 있었습니다. 이제 초기 기사와 사이드바 `aria-current` 는
  둘 다 "최근 업데이트" 그룹의 머리(릴리즈 노트 최신 날짜, 같은 날짜는 정렬 순서 유지)를 가리키고, 릴리즈 이력이 하나도
  없는 코퍼스에서만 정렬 첫 프로그램으로 되돌아갑니다. `docs/build_docs.py` 툴체인 변경 — 소비 레포는 `/ywr-harness:harness-init`
  재실행 후 문서 빌드로 받습니다(시드는 보존됩니다).

## v0.44.0 — 2026-09-03

- **릴리스된 버전 번호 아래에서 배포 트리가 움직이지 않습니다** (ADR 0073). 정본이 v0.43.0 태그 이후 버전을 올리지
  않은 채 `plugins/ywr-harness` 13개 파일(harness-init 템플릿 둘 포함)을 바꿨고, 그 결과 정본 소스 트리로 스캐폴드한
  레포는 설치본과 **같은 v0.43.0 스탬프 아래 다른 템플릿**을 갖게 됐습니다. 설치본의 refresh-nudge 와 `harness-init`
  은 이것을 규약대로 "같은 버전 = 로컬 hand-edit" 으로 읽었고(ADR 0067), 재실행이 더 새로운 템플릿을 옛것으로
  되돌렸습니다 (dist upstream-report #3, 2026-09-02). 이제 `manifest-gate.ps1` 의 release lockstep 검사가 이 누락을
  빌드 실패로 만듭니다 — plugin.json 버전의 태그가 로컬에 있으면 배포 트리가 그 태그와 동일해야 하고, 태그 이후 첫
  배포 변경은 같은 커밋에서 버전을 올립니다. 릴리스 사이에는 정본의 plugin.json 이 설치본보다 앞서므로, 정본
  소스로 스캐폴드한 레포에서 nudge 는 "repo ahead — init 금지"(ADR 0042 의 설계된 분기)를 말합니다.
- **harness-init 템플릿 갱신** (v0.43.0 태그 뒤에 들어간 변경 — 재실행으로 받습니다): `.githooks/post-commit` 푸터가
  canon-owned 규약을 말합니다(마커가 있는 동안 스캐폴드 재실행마다 통째로 갱신; 레포 로컬 로직이 필요하면 마커
  줄을 지워 파일을 소유하고 블록은 마지막 `exit 0` **위에** — 뒤에 붙인 블록은 연결된 듯 보이지만 실행되지
  않습니다) · `docs/README.md` 에 `index.json`/`INDEX.md` 머지 충돌 시 손으로 합치지 말고 한쪽을 택해 빌드를
  다시 돌리라는 단락 · `CLAUDE.md` 시드 템플릿에 핸드오프 파일/디렉터리 규약 불릿(ADR 0040)과 리뷰 뒤 리베이스·머지
  재무장 조항(ADR 0072) · `REVIEW.md` 의 BACKLOG 인용이 섹션 **끝에** 붙는다는 조항 · `init.ps1` 의 REFUSED
  메시지가 외부 post-commit 에 훅 라인을 넣을 위치(조기 exit 위)를 안내.
- **`/ywr-harness:slice-close` §2 — 리뷰 뒤 리베이스·머지는 겹치는 파일만 재무장합니다** (ADR 0072): 리뷰된 파일 중
  들어온 커밋도 건드린 것 + 손으로 해소한 충돌 파일이 겹침이고, 겹침이 비면 리뷰는 유효하며 마감에 `review basis:`
  로 기록합니다.
- **`harness-init` 이 빨라졌습니다**: 스캐폴드 뒤 문서 빌드(`docs/build.ps1`)를 자식 pwsh 대신 같은 프로세스에서
  돌립니다(ADR 0071 option E). 출력과 결과는 같습니다.
- 정본 selftest 러너에 `-Shard i/N` · `-List` 가 생겼습니다(ADR 0071; 정본 CI 의 Windows 4-샤드 매트릭스용 —
  멤버 레포에는 영향 없음).
- **조치**: 플러그인 업데이트 → 스캐폴드 레포는 `/ywr-harness:harness-init` 재실행(스탬프 있는 레포는 `-DryRun`
  먼저). **정본 소스 트리로 스캐폴드했다가 v0.43.0 에서 "hand-edit" 배너를 보고 되돌린 레포**(dist #3 의 pickdom)
  는 이 재실행이 되돌려진 두 템플릿을 복구합니다 — 이번에는 스탬프 0.43.0 < 설치본 0.44.0 이라 정상 갱신으로
  읽힙니다.

## v0.43.0 — 2026-09-02

- **적대 리뷰 워커의 요청당 프리픽스가 절반으로 줄었습니다** (ADR 0069). 리뷰 워크플로의 카나리아·파인더·스켑틱이
  새 플러그인 에이전트 `ywr-harness:reviewer`(sonnet · 도구 허용목록 Read/Grep/Glob/Bash/ToolSearch, Edit/Write
  없음)로 뜹니다. 실측: 워커 프리픽스 35,660 → 15,899 토큰(−55%), 요청당 캐시 읽기 48k → 34k(−29%), 리뷰 1회
  총 컨텍스트 토큰 −26%(같은 59요청 기준) — 리뷰 한 번에 워커 API 요청이 60~80회라 그만큼 곱해집니다. 소요
  시간은 그대로입니다(왕복 횟수가 정합니다). 리뷰 품질은 동일합니다: 제거된 도구는 측정된 워커 21개 중
  어느 것도 부른 적이 없습니다. 워커 모델(sonnet)과 단계별 effort 핀(find medium · verify low)은 그대로입니다.
- **적대 리뷰의 소요 시간이 절반 아래로, 워커 캐시 읽기는 1/4 로 줄었습니다** (ADR 0070). 파인더 프롬프트에
  두 규칙이 들어갔습니다 — 서로 독립인 조회(Read·Grep·curl)는 한 턴에 병렬로 묶고 스코프 파일은 첫 턴에 전부
  읽는다 · 스코프가 근거의 로컬 경로를 지목하면 그 파일을 읽고 원격 조회는 로컬 원본이 없을 때만 한다. 같은
  스코프 실측: 가장 바쁜 파인더 27요청 → 2요청, `curl` 20회 → 0회, 워커 캐시 읽기 −74%, 리뷰 벽시계 416초 →
  187초. 지적 수는 유지됐습니다(5건 확정, 그중 새 코드의 실제 결함 포함). **스코프를 쓸 때 근거의 로컬 경로를
  적어 주세요** — URL 만 있으면 파인더가 원격 왕복을 합니다(`/ywr-harness:slice-close` 안내 갱신).
- **파인더를 파일 샤드로 나눌 수 있습니다 (옵트인)**: `args.shards: 'auto' | n | [[files…], …]` (`scope.files`
  필요). 실측상 위 두 규칙 뒤에는 파인더가 출력 생성에 묶여 분할이 시간을 더 줄이지 못했고(5파일 스코프에서
  279초 vs 187초) 토큰은 +69% 였지만 원지적은 9 → 18, 확정 5 → 8 로 재현율이 올랐습니다. 이전 리뷰의 바쁜
  파인더가 ~10요청을 넘거나 스코프가 ~8파일을 넘을 때 켜세요. 명시 그룹은 `scope.files` 의 정확한 분할이어야
  하며(빠짐·스코프 밖·중복은 이름을 적어 실패), 문자열 스코프에 `shards` 를 주면 조용히 통째로 돌지 않고
  실패합니다. 반환 `stats` 에 `shards`·`finders`·`dead_finders` 가 추가됐습니다.
- **emitter 의 `hooks:` 라인이 절대경로·`./`·`~/`·Git Bash `/c/…` 형태의 `core.hooksPath` 를 wired 로 읽습니다.**
  이전에는 `.githooks` 리터럴 비교여서 다른 표기로 연결된 클론이 "the harness hooks do not run in this clone" 으로
  오보됐습니다. 값을 `git config --path` 로 읽어 git 자체의 `~`/`%(prefix)/` 확장을 적용하고, 작업 트리 기준으로
  경로를 해석해 비교합니다. 다른 디렉터리를 가리키는 값은 여전히 foreign 으로 보고됩니다.
- **조치**: 플러그인 업데이트 후 **세션 재시작** — 리뷰 워크플로가 새 에이전트를 이름으로 찾으므로, 이전 버전이
  로드된 세션에서 이름 호출하면 파인더가 전부 실패하는 명시적 오류가 납니다(조용한 통과 없음). 스캐폴드 레포는
  `/ywr-harness:harness-init` 재실행으로 `scripts/harness/harness_gates.py` 를 갱신하세요(스탬프 있는 레포는
  `-DryRun` 먼저).

## v0.42.0 — 2026-09-01

- **셸 스크립트에 결정론 게이트가 생겼습니다**: 닫힌 GATES 집합에 `shellcheck` 셀렉터가 추가됐습니다 (issue #57).
  `.harness.json` 의 셸 그룹에 `"gates": ["shellcheck"]` 를 선언하면 emitter 가 변경 파일 스코프로 명령을
  내보내고 CI 가 실행합니다. CI 러너 설치 스텝은 필요 없습니다 — shellcheck 는 ubuntu-latest 이미지에 이미
  있고, 이미지에서 빠지는 날이 오면 러너 preflight 가 이름 붙은 실패를 냅니다(ADR 0062 의 보장 — 조용한 127 없음).
- **커밋된 `uv.lock` 이 stale 하면 CI 가 빨갛습니다** (issue #58). 벤더링 CI 의 설치 스텝이 lock 이 있는
  디렉터리에서 `uv sync --locked` 로 단언합니다 — 이전에는 plain `uv sync` 가 일회용 체크아웃에서 조용히
  lock 을 재생성해, 레포가 갖고 있지 않은 해석본으로 게이트가 초록이 되는 경로가 있었습니다. lock 을
  커밋하지 않은 레포는 동작 불변입니다.
- **source 없는 Artifact 선언(url+title 만, ADR 0032형)의 결과가 정의됐습니다** (dist issue #2). emitter 의
  ok 라인이 `no source declared — hand-published page (ADR 0032 shape); not publishable via
  /ywr-harness:artifact-publish` 꼬리로 끝나고, `/ywr-harness:artifact-publish` 스킬 1단계가 이 모양을
  명시합니다 — 선언된 전 항목이 이 모양이면 목록 확인 후 종료가 **의도된 상태**입니다(실패 아님).
- **조치**: 플러그인 업데이트 → 스캐폴드 레포는 `/ywr-harness:harness-init` 재실행(벤더링 워크플로와
  harness 스크립트 갱신; 스탬프 있는 레포는 `-DryRun` 먼저). 셸 스크립트를 가진 레포는 해당 그룹에
  `"gates": ["shellcheck"]` 한 줄을 선언하세요.

## v0.41.0 — 2026-08-31

- **`harness-init` 가 같은-버전 손 편집(로컬 패치)을 감지하고 업스트림 보고를 제안합니다** (ADR 0067, issue #55 의
  결함 모양). 스탬프(`.harness-version`)가 실행 중인 플러그인 버전과 같은데 툴체인 파일이 템플릿과 다르면 — 캐논이
  바꿨을 리 없으니 로컬 손 편집입니다 — 재실행 출력에 `upstream: SAME-VERSION drift` 블록이 뜨고, 실 실행은 되돌리기
  **전에** 로컬 내용을 temp 에 보존합니다(`pre-revert copies:` 경로 안내). **스탬프가 있는 레포는 반드시 `-DryRun`
  먼저**: 보고 초안은 작업 트리의 드리프트를 읽으므로 실 실행 뒤에는 "드리프트 없음"으로 읽힙니다. 스킬이 초안을
  보여 주고 **확인 한 번** 뒤 `/ywr-harness:feedback` 경로로 등록합니다 — 확인 없이 나가는 것은 없습니다.
- **커밋된 생성형 Artifact 페이지가 생성기와 어긋나면 CI 가 빨갛습니다** (ADR 0068). `.harness.json` 의
  `artifacts.items[]` 에 `source`(커밋된 소스 파일 — 존재 강제)와 `check`({runner, script} 드리프트 게이트)를
  선언하면, emitter 가 그 체크를 기존 `gates:` 윈도우로 내보내 CI 가 실행하고 pre-commit 은 유예 보고합니다 —
  벤더링 워크플로 변경 없음. 재발행은 새 스킬 `/ywr-harness:artifact-publish`: 선언 목록 확인 → 체크 실행 → **확인
  한 번** → Artifact 발행 + 커밋본과 바이트 락스텝 증명. 주의: `artifacts` 키 변경은 이제 리뷰 티어를 critical 로
  강제합니다(체크가 명령을 조합하므로).
- **조치**: 플러그인 업데이트 → 스캐폴드 레포는 `/ywr-harness:harness-init` 재실행(pre-commit 훅의 표시 규칙 갱신
  포함; 스탬프 있으면 `-DryRun` 먼저 — 위 첫 항목이 바로 그 이유입니다). 생성형 Artifact 를 커밋하는 레포
  (예: client-pjems 의 `docs/customer.artifact.html`)는 `source`+`check` 를 선언하세요.

## v0.40.1 — 2026-08-31

- **벤더링 CI 템플릿(`harness-gates.yml`)의 액션 핀이 Node 24 타깃 메이저로 올라갑니다** (issue #56):
  `actions/checkout@v5` · `actions/setup-python@v6` · `astral-sh/setup-uv@v7`. 지금까지는 모든
  harness-gates 런에 GitHub 의 "Node.js 20 is deprecated" annotation 이 붙었고(강제 Node 24 실행
  — 실패는 아님), GitHub 이 강제 실행을 끝내면 하드 실패로 바뀌기 때문에 그 전에 정본에서 한 번
  범프합니다. 세 메이저 모두 "Node 24 타깃 중 가장 보수적인" 선택이고 각 릴리스 노트를 실제 사용
  입력과 대조했습니다 — 워크플로의 트리거·스텝·동작은 그대로입니다 (setup-uv v8~v10 의 캐시 정책
  변경은 배제). **조치**: 플러그인 업데이트 → `/ywr-harness:harness-init` 재실행(워크플로 사본
  갱신). 재실행 전까지 annotation 은 계속 보이지만 실패가 아닙니다. 정본 자체 CI 실측: 범프된
  워크플로의 첫 런 그린, check-run annotation 0건.

## v0.40.0 — 2026-08-28

- **결함·요청을 캐논에 보내는 명령이 생겼습니다**: `/ywr-harness:feedback <설명>` (ADR 0064). 실행 중·설치된
  플러그인 버전, `claude --version`, OS, 레포 `owner/repo` 와 `.harness-version` 스탬프, 세션 시작 스캐폴드
  안내(ADR 0033)의 판정 원문, `harness-init` 재실행이 바꿀 파일 목록(`init.ps1 -DryRun` 원문), 그 파일들의
  로컬 커밋 이력(`git log --oneline -3`)을 모아 이슈 본문 초안을 만들어 보여 주고, **확인 한 번** 뒤 공개 배포
  레포 `orcait-co/ywr-harness` 에 `upstream-report` 라벨로 등록합니다(`gh`). 캐논 `ywrlabs/ywr-harness` 는
  비공개라 멤버가 이슈를 낼 수 없어 배포 레포가 대상입니다.
- 본문에 **diff 는 절대 들어가지 않습니다** — 파일명·버전·커밋 제목만 나가며(공개 트래커), 필요하면 캐논이 이슈
  스레드에서 요청합니다. `gh` 가 없거나 로그인 전이면 본문을 파일로 남기고 수동 등록 URL 을 인쇄합니다
  (등록되지 않았음을 명시, 종료 코드 2). 이 스킬은 `harness-init` 을 실행하지 않습니다 — 재실행은 보고하려는
  바로 그 수정을 되돌립니다.
- 온보딩 가이드의 "John에게 직접" 안내 두 곳(설치 후 단계)이 이 명령으로 바뀌었습니다. 캐논 쪽은 세션 시작 시
  미처리 `upstream-report` 를 자동으로 수거합니다(캐논 레포 전용 훅 — 멤버 머신에는 네트워크 호출이 없습니다).

## v0.39.1 — 2026-08-28

- **벤더링 CI(`harness-gates.yml`)가 게이트를 실제로 돌립니다** (ADR 0062, issue #55 — qad-adaptive-mcp
  가 CI 를 처음 배선하며 발견): ① push 트리거가 `branches: [main, master]` 로 — 기본 브랜치가 `master` 인
  레포는 지금까지 push 런이 한 번도 없었고 GitHub 은 워크플로를 등록조차 하지 않았습니다.
  `harness-init` 이 `origin/HEAD` 를 목록과 대조해 벗어나면 `ci trigger:` 줄로 경고합니다. ② 에미터가
  출력한 게이트의 러너를 CI 가 준비합니다 — `uv run …` 이 있으면 `astral-sh/setup-uv` + `uv sync`,
  `npx …` 면 lockfile 이 있을 때 `npm ci`(둘 다 그룹 `cwd` 디렉터리마다 한 번); 없는 러너는
  `sh: uv: not found`(exit 127) 대신 이름 붙은
  실패로 멈춥니다. 조건부라 게이트를 선언하지 않은 레포의 CI 는 달라지지 않습니다. ③ 그룹이 청구하지
  않은 파일(`ungrouped`)은 로컬에서도 "CI 가 실패하는 줄"로 읽히도록 에미터 문구 끝과 pre-commit 의
  보고 줄이 붙었습니다 — 차단은 여전히 CI 만(ADR 0041 의 advisory 계약 유지).
  **조치**: 플러그인 업데이트 → `/ywr-harness:harness-init` 재실행(워크플로·에미터 사본·pre-commit 이
  캐논에서 갱신). qad-adaptive-mcp 는 로컬 패치(9ffb6d6 · eb852e3)가 캐논 사본으로 대체되는지 diff 로
  확인하면 됩니다; Python 게이트를 선언한 다른 레포는 첫 CI 런이 이번 버전부터 실제로 돕니다.

## v0.39.0 — 2026-08-27

- **고객 문서 확장 탭(`panels[]`)이 선언 키를 얻습니다** (ADR 0061, client-pjems 요청): 항목 키
  `id`(탭 id — `#top-<id>` 딥링크와 `panel-<id>` 스코프 클래스; 재정렬해도 링크가 살아남습니다)와
  `position: "before-docs" | "after-docs"`(문서 탭 앞/뒤, 기본 뒤), 블록 키 `default_tab`(페이지가
  열리는 탭, 기본 = 첫 탭)과 `footer_date_label`(푸터 문구, 기본 "문서 생성일"). 패널 모듈은 선택
  속성 `UPDATED`('YYYY-MM-DD', 푸터 날짜의 max 에 합산 — 시계 없음 유지)와 `TAB_CHIPS`(탭 버튼 안
  칩 목록)를 노출할 수 있습니다. 패널 컨테이너에 `panel-<id>` 클래스가 붙고, 패널 CSS 의 선택자가 패널 소유
  클래스 없이 캐논(또는 다른 패널)의 클래스명만 건드리면(`.mono{}` — 문서 탭을 덮어쓰는 모양)
  빌드 시 경고됩니다(거부 아님; `.envpanel .mono` 처럼 스코프된 규칙과 고유 이름은 조용).
  새 키를 쓰지 않은 기존 선언의 산출물은 `panel-<id>` 클래스 한 곳만 달라집니다.
  **client-pjems 조치**: 플러그인 업데이트 → `/ywr-harness:harness-init` 재실행(빌더·리더 동시
  갱신) → 두 패널에 `id`(process / env), 프로세스 맵에 `position: "before-docs"`, 블록에
  `default_tab: "process"` 선언 → 모듈의 인라인 `<script>`(탭 이동·해시 재작성)와 자체 래퍼를
  제거하고 건수 칩은 `TAB_CHIPS`, 프로세스 코퍼스 날짜는 `UPDATED` 로 옮김 → 재빌드 후 diff 의
  모든 헝크를 설명.
- **ABL/C# 게이트는 새 셀렉터가 아니라 스크립트 게이트로 답합니다** (ADR 0061 항목 5, 캐논 변경
  없음): 그룹에 `{"runner": "python", "script": "scripts/checks/precommit_check.py", "files": true}`
  를 선언하면 pre-commit 훅과 CI 가 변경 파일 목록을 붙여 실행합니다 — 스크립트가 argv 의 경로
  목록을 받도록 하면 됩니다(없으면 `--staged` 폴백).

## v0.38.1 — 2026-08-27

- **셀프테스트 수정 1건** (동작 변경 없음): v0.38.0 의 빌더 셀프체크(`_selfcheck_release_helpers`,
  빌드에서는 호출되지 않고 셀프테스트만 부르는 함수)가 픽스처에 없는 `[FUT]` 배지를 단정해
  CI(Python 3.12)에서 실패했습니다. 로컬(3.13)에서는 `-c` 트레이스백이 명령 소스를 되비추는
  탓에 센티널이 자기 자신에 매칭돼 통과로 읽혔습니다 — 단정을 픽스처의 UAT/PROD 로 고치고,
  셀프테스트는 종료 코드와 트레이스백 부재까지 함께 봅니다. 생성되는 문서 표면은 0.38.0 과
  바이트 동일하고, 멤버 조치는 없습니다.

## v0.38.0 — 2026-08-27

- **고객 문서 코퍼스 표면이 선언으로 켜집니다** (ADR 0060): `.harness.json` `docs.customer` 를
  채우면 `docs/customer/<프로그램>/{spec,user-guide,release-notes}.md` 코퍼스가 하나의
  `docs/customer.artifact.html`(+ 선택 `docs/PROJECTS.md`)로 렌더링됩니다 — 사이드바 그룹·릴리즈
  배지·프로그램 칩·확장 탭(`panels[]`)이 전부 선언 데이터입니다. 기본값 `null` 이면 아무것도
  달라지지 않습니다. **client-pjems 조치, 이 순서로**: ① `/ywr-harness:harness-init` 재실행(새
  빌더와 새 리더가 함께 배치됩니다 — 포크한 `docs/build_docs.py` 는 이때 덮어써도 됩니다) →
  ② `.harness.json` `docs.customer` 를 채움 → ③ `pwsh docs/build.ps1`. 순서가 어긋나 리더가
  구버전인 채로 선언만 있으면 빌드는 트레이스백 대신 "리더가 구버전" 이라고 지목하며 exit 1
  로 멈춥니다. 환경 차이 탭은 렌더러를 `panels[]` 모듈로 옮겨야 유지됩니다.
- **마크다운 렌더링 수정 3종** (모든 표면 공통): 하드랩된 리스트 항목의 연속 줄이 같은 항목으로
  합쳐지고, `diff` 코드 펜스가 +/− 줄 채색되고, 표가 가로 스크롤 래퍼로 감싸집니다.
  재빌드하면 `docs.html` 마크업이 조금 달라지지만 커밋 대상(index.json·INDEX.md)은 그대로입니다.
- **선언 검증 강화**: `docs.customer` 의 잘못된 값은 항목별로 경고되고 항목만 버려지며, 빈
  문자열도 "미선언"이 아니라 경고 후 기본값입니다. 멤버 조치 없음 — 기존 레포는 다음 init
  재실행 때 `.harness.json` 이 `docs.customer` 키를 갖지 않는다는 드리프트 노트 한 줄을 봅니다
  (`"customer": null` 을 추가하면 조용해집니다).

## v0.37.0 — 2026-08-19

- **상태줄에 worktree 세그먼트가 추가됩니다** (ADR 0059): linked git worktree 안에서 세션이
  돌 때 위치 옆에 `wt <이름>` 이 표시됩니다 — 백그라운드 에이전트 시대에 "지금 어느
  체크아웃인가"를 한눈에. 메인 워킹트리에서는 아무것도 달라지지 않습니다.
- **상태줄이 유휴 중에도 30초마다 갱신됩니다** (ADR 0059): 설치 스크립트가 `statusLine`
  블록에 `refreshInterval: 30` 을 씁니다. 이미 설치된 블록에는 키가 없을 때만 추가하고,
  직접 조정한 값은 어떤 값이든 보존합니다. **조치**: 기존 설치 머신은
  `statusline/install.ps1` 재실행 한 번으로 두 변경을 모두 받습니다 (배치 사본은 인스톨러
  재실행 때만 갱신됩니다 — 플러그인 업데이트만으로는 반영되지 않습니다).
- **조직 관리 설정이 워크플로 크기 가이드라인을 배포합니다** (ADR 0058, 플러그인이 아니라
  관리 설정 경로로 전달): `workflowSizeGuideline: "medium"` — 조직 가이드의 fan-out 비례
  원칙이 정책으로 고정됩니다. advisory 라 강제 상한이 아니고 프롬프트로 더 큰 규모를 요청할
  수 있지만, 배포 중에는 `/config` 의 "Dynamic workflow size" 행이 숨겨집니다. 멤버 조치는
  없습니다 (관리 설정은 자동 전파).

## v0.36.0 — 2026-08-17

- **신규 스캐폴드 레포의 첫 push CI가 이제 그린입니다** (이슈 #47, ADR 0052): 템플릿
  `.harness.json`이 정본이 손으로 선언하던 세 파티션 그룹(`docs-corpus`·`docs-generated`·
  `prose`)을 기본 동봉해, 스캐폴드 자신의 산출물과 여러분이 쓰는 ADR이 더 이상 ungrouped 로
  CI를 붉히지 않습니다. 시드라 기존 레포에는 닿지 않습니다 — 이미 그룹을 선언해 그린인
  레포는 그대로 두면 됩니다.
- **루트 `.gitignore` 시드** (이슈 #48, 감사 M3, ADR 0053): 재생성 가능한 html 산출물
  (`docs/docs.html` 등), 텔레메트리 ledger(`.claude/telemetry/`), `.env`, 파이썬 바이트코드가
  첫 커밋에 들어가지 않습니다. 기존 `.gitignore`는 보존되고 부족한 라인은 재실행 시 드리프트
  노트로 보고됩니다. **조치**: 기존 스캐폴드 레포는 harness-init 재실행 한 번으로 시드를
  받습니다 (없던 시드는 재실행 때 새로 배치됩니다).
- **시작용 `REVIEW.md` 시드** (이슈 #49, ADR 0054): 모든 신규 레포의 첫 slice-close 를 막던
  `review canon: NOT FOUND` 하드스톱이 사라집니다. 배치되는 것은 형식 + 공통 불변식 2개의
  스타터입니다 — **이 레포의 불변식으로 교체하세요** (After-running 4단계로 추가됨).
  templates/CLAUDE.md 의 오독 문구("shipped by the plugin")도 교정.
- **브라운필드 첫 실행이 기존 파일을 더 이상 조용히 교체하지 않습니다** (이슈 #50, ADR 0055):
  `.harness-version` 스탬프가 없는 첫 실행에서 TOOLCHAIN 경로에 내용이 다른 기존 파일이 있으면
  REFUSE 하고 병합/이동 후 재실행을 안내합니다. 의도적 교체는 `-Force` (라벨도 `REPLACED` 로
  정직하게 표기). 충돌이 해소될 때까지 스탬프를 쓰지 않아 다음 실행이 덮어쓰기 시맨틱으로
  넘어가지 않습니다. 기존 docs/ 가 있는 레포는 `-DryRun` 먼저.
- **Windows PowerShell 5.1 에서 명확히 거절합니다** (이슈 #51): `init.ps1`·`selftest.ps1`·
  `statusline/install.ps1` 에 `#Requires -Version 7.0` — 이전에는 무의미한 null 메서드 에러로
  죽었습니다. pwsh 7 은 원래 선행조건입니다 (README §Prerequisites).
- **훅 실행비트 갭을 emitter 가 보고합니다** (이슈 #53, ADR 0056): Windows 에서 스캐폴드한
  레포의 훅은 인덱스 모드 100644 라 POSIX/WSL 클론에서 git 이 조용히 건너뜁니다. 이제
  `hooks:` 라인이 POSIX(CI ubuntu 포함)에서 실행비트 결손을 치유 커맨드와 함께 보고합니다
  (`chmod +x .githooks/*` + `git update-index --chmod=+x .githooks/*`).
- **출력 문구 정정** (이슈 #52): 스탬프 라인의 "claim it in .harness.json groups" 가 ADR 0044
  의 built-in 청구와 모순이라 "claimed built-in by the emitter" 로 교체.

## v0.35.0 — 2026-08-12

- **docs 사이트 타이틀이 더 이상 리버트되지 않습니다** (이슈 #43, ADR 0050): 타이틀의 정식
  소스가 `.harness.json`의 새 필드 `docs.site_title` 로 이동했습니다. 이전에는
  `DOCS_SITE_TITLE` 환경변수뿐이라 harness-init 재실행·CI 재빌드가 커밋된
  `docs.html`/`docs.artifact.html`의 `<title>`을 기본값으로 되돌렸습니다. env 는 1회성
  오버라이드로 남습니다. **조치**: 타이틀을 쓰는 레포는 `.harness.json` `docs` 섹션에
  `"site_title": "<레포명> · <용도>"` 한 줄을 추가하세요 (`.harness.json`은 시드라 자동
  갱신되지 않습니다). 한글 타이틀을 env 로 넘기던 우회(인코딩 깨짐)도 함께 불필요해집니다.
- **harness-init 재실행이 보존 시드의 템플릿 드리프트를 알려줍니다** (이슈 #44, ADR 0051):
  보존된 `.harness.json`/`.gitattributes`/`slice-retro-ignore`가 현재 템플릿에는 있는
  키/라인을 결여하면, preserved 리포트 라인에 무엇이 없는지 한 줄로 표시합니다 — 예:
  `template has 1 key(s) this seed lacks: review.derived`. 읽기 전용 안내이며 아무것도
  덮어쓰지 않습니다. `CLAUDE.md`는 전면 재작성이 정상이라 대상에서 제외.
- **출력 문구 2건 정정** (이슈 #45): init 빌드 요약이 네 번째 산출물 `docs.artifact.html`을
  포함해 표기합니다. pre-commit 훅은 "매칭된 그룹이 `gates: []`"인 경우와 "어느 그룹에도
  미매칭"(커버리지 구멍)을 구분해 보고합니다 — 전자는 그룹 이름을 지목합니다.

- **상태바의 Fable 인라인 주간 표시(`Fable 5(7d N%)`)가 제거되었습니다** (ADR 0049 — 0047
  supersede): 그 숫자는 Fable 전용이 아니라 **계정 전체** 주간 사용량이라, 모델 이름 옆이라는
  위치 때문에 Fable 수치로 오독되었습니다. `/usage`에는 Team 플랜 Fable 캡(주간 한도의 50%)
  대비로 계산되는 **진짜 Fable 전용 바**가 따로 있어 두 숫자가 다르게 보입니다(예: 전체 13%
  vs Fable 24% — 분모가 다를 뿐 둘 다 맞는 값). 라이브 페이로드 재측정(2.1.228) 결과 상태바
  페이로드에는 모델별 수치가 없어 정직하게 표시할 방법이 없고, 주간 수치는 모든 모델과
  동일하게 꼬리 `7d` 칸으로 돌아갑니다. 모델별 키 추가를 업스트림에 요청했습니다
  (anthropics/claude-code#85964) — 키가 생기면 진짜 Fable 수치로 인라인을 복원합니다.
- **상태바 설치본은 자동 갱신되지 않습니다**: 플러그인 업데이트만으로는 반영되지 않으니,
  세션에서 `statusline/install.ps1` 실행을 요청해 설치본을 갱신하세요 (spec 0010).

## v0.34.0 — 2026-08-12

- **상태바의 Fable 인라인 주간 표시(`Fable 5(7d N%)`)가 제거되었습니다** (ADR 0049): 그 숫자는
  Fable 전용이 아니라 **계정 전체** 주간 사용량이라, 모델 이름 옆이라는 위치 때문에 Fable 수치로
  오독되었습니다. `/usage`에는 Team 플랜 Fable 캡(주간 한도의 50%) 대비로 계산되는 진짜 Fable 전용
  바가 따로 있어 두 숫자가 다르게 보입니다 (예: 전체 13% vs Fable 24% — 분모가 다를 뿐 둘 다 맞는
  값). 상태바가 받는 페이로드에는 모델별 수치가 없어(2.1.228 재측정) 정직하게 표시할 방법이 없고,
  주간 수치는 모든 모델과 동일하게 꼬리 `7d` 칸으로 돌아갑니다. 모델별 키 추가를 업스트림에
  요청했습니다 (anthropics/claude-code#85964) — 키가 생기면 진짜 Fable 수치로 인라인을 복원합니다.
- **상태바 사본 갱신 필요**: 상태바 스크립트는 설치 시점의 복사본이라 플러그인 업데이트만으로는
  바뀌지 않습니다 — 세션에서 `statusline/install.ps1` 재실행 한 번이면 됩니다.

## v0.33.1 — 2026-08-12

- **한글 등 비ASCII 파일명이 있는 레포의 CI 실패가 고쳐졌습니다** (이슈 #40, orcait-co/aws
  main 푸시 6연속 실패로 발견): git 기본 설정(`core.quotepath=true`)이 비ASCII 경로를
  8진 이스케이프(`"docs/AWS \354..."`)로 출력해 그룹 패턴이 불일치 → 해당 파일 전부가
  미클레임(ungrouped)으로 오판되어 full-tree 감사가 실패하던 버그입니다. 로컬 클론은 대개
  `quotepath=false`가 설정돼 있어 CI에서만 발화했습니다. 함께 고침: Windows 한국어
  콘솔(cp949)에서 경로 디코드가 깨질 수 있던 잠재 크래시(명시적 UTF-8 디코드 핀), 그리고
  retro 스크립트의 동일 클래스 결함.
- **스캐폴드 레포 조치 1건**: 수정은 레포에 배치된 `scripts/harness/` 사본에 있으므로,
  플러그인 업데이트(`claude plugin update ywr-harness@ywrlabs`) 후 `harness-init` 리프레시를
  한 번 실행해야 CI에 반영됩니다. orcait-co/aws처럼 로컬 선반영(#136)한 레포는 리프레시가
  선반영분을 canon과 같은 내용으로 덮어씁니다 — 되돌림 걱정 없음.

## v0.33.0 — 2026-08-11

- **온보딩 가이드·릴리스 노트 링크가 새 주소로 바뀌었습니다** (ADR 0048):
  https://claude.ai/code/artifact/a4387fdf-63d1-4a3d-9c8e-c362c9215a54 — 세션 시작 안내와 이
  파일 상단의 링크가 모두 새 주소를 가리킵니다. **북마크를 갱신하세요**: 이전 주소는 더 이상
  갱신되지 않으며 곧 이동 안내 페이지로 교체됩니다 (내용은 새 주소에 그대로,
  v0.31.0·v0.32.0 노트 포함). 링크가 안 열리면 Team 좌석 로그인 확인 후 John에게 공유를
  요청하세요.

## v0.32.0 — 2026-08-11

- **Fable 세션은 주간 사용량이 모델 옆에 붙습니다** (ADR 0047): 모델이 Fable이면 상태바가
  `Fable 5(7d 30%)`처럼 주간 수치를 모델 칸 안에 표시하고, 꼬리의 `7d` 칸은 사라집니다 —
  같은 숫자가 자리만 옮기는 것이라 한 줄에 두 번 나오지 않습니다. 이 수치는 Claude Code가
  상태바에 주는 유일한 주간 값(모든 모델 합산)입니다 — Fable 전용 주간은 페이로드에 없어서,
  값이 없으면 아무것도 표시하지 않습니다(0%로 꾸며내지 않음). Fable이 아닌 모델은 이전과
  동일합니다. 색 기준(50% 주의 · 80% 경고)도 기존 `7d` 칸 그대로입니다.

## v0.31.0 — 2026-08-11

- **상태줄이 멀티계정을 이해합니다** (ADR 0046): `CLAUDE_CONFIG_DIR`로 계정을 나눠 쓰는 머신에서
  ① 터미널 탭 타이틀이 폴더 대신 **계정**(`claude-ywrlabs` 같은 config 디렉터리 이름)을
  표시합니다 — 폴더는 상태줄 첫 세그먼트에 이미 있으므로, 탭은 상태줄이 못 보여주는 유일한
  차원을 보여줍니다. ② 상태줄 끝의 플러그인 버전이 **지금 실행 중인 계정**의 설치 레지스트리를
  읽습니다 (이전에는 `~/.claude` 고정이라 다른 계정의 버전이 표시될 수 있었습니다).
  ③ `statusline/install.ps1`을 플래그 없이 실행하면 세션의 `CLAUDE_CONFIG_DIR`에 설치됩니다
  (이전에는 조용히 `~/.claude`로 갔습니다). `CLAUDE_CONFIG_DIR`을 쓰지 않는 머신은 세 가지
  모두 이전과 동일하게 동작합니다 — 조치 없음.
- **멀티계정 사용자 조치 1건**: 배치된 상태줄 사본은 플러그인 업데이트로는 갱신되지 않으므로
  (TOOLCHAIN 규칙), 계정별로 한 번씩 `statusline/install.ps1`을 재실행하세요.

## v0.30.0 — 2026-08-11

- **"리프레시 후 클레임 한 줄 추가" 조치가 더는 필요 없습니다** (ADR 0044): 스캐폴드가 배치·
  기록하는 경로(scripts/harness/ 전부, .githooks/ 훅, CI 워크플로, 시드 파일, .harness-version)를
  게이트 이미터가 **내장 클레임**으로 직접 청구합니다. v0.28.0(.harness-version)과
  v0.29.0(resolve-base.sh) 릴리스 노트의 "기존 스캐폴드 레포 조치 1건"은 **둘 다 취소** —
  이번 리프레시 하나로 파일과 클레임이 같은 순간에 도착하므로 CI가 미클레임으로 실패할 틈이
  없습니다. 레포가 직접 만든 파일의 groups 선언 의무는 그대로입니다(내장 클레임은 정확한 경로만,
  와일드카드 없음; 레포가 선언한 그룹이 항상 우선; 청구 내역은 emitter 출력의
  scaffold-claimed 블록에 전부 표시됩니다).
- **훅 알림이 전부 한글로 나옵니다** (ADR 0045): 세션 시작 알림을 포함한 모든 훅의 사용자
  배너(systemMessage)가 한국어로 통일됐습니다 — 버전 안내만 한글이고 나머지(깃훅 배선 안내,
  스캐폴드 리프레시 안내, 드리프트 배너 등)는 영어였던 혼재가 사라집니다. 상태 마커(UNKNOWN,
  SCHEMA DRIFT 등)·명령어·경로는 그대로 영문 토큰으로 남으므로 복붙·검색은 이전과 동일하게
  동작합니다.

## v0.29.0 — 2026-08-10

- **병합이 만든 상태를 게이트가 봅니다** (ADR 0043, 감사 M-아이템 후속): ① 문서 빌더가 같은
  종류(adr/spec) 안의 **id 중복을 결정론적으로 거부**합니다 — 병렬 브랜치가 각자 '다음 번호'를
  잡으면 양쪽 PR은 초록이고 병합본만 깨지는데, main 푸시 CI가 이제 매 런 재빌드하므로 그 지점에서
  바로 빨갛게 잡힙니다(두 파일명 지목, 한쪽 번호를 옮기면 됩니다). ② 슬라이스 리트로가 **머지
  커밋을 봅니다**: 이전에는 머지 커밋에서 7개 체크 전부가 빈 변경 집합 위를 돌아 조용히
  통과했습니다 — 이제 first-parent 범위(`HEAD^1..HEAD`)로 해석합니다.
- **verify가 낡은 인덱스를 알려줍니다** (ADR 0043): 빌더가 코퍼스 frontmatter 다이제스트를
  `index.json`에 스탬프하고, `/ywr-harness:verify`가 재계산해 어긋나면 `index: STALE` 한 줄로
  재빌드를 권합니다(자문 — 본문만 고친 경우에는 울리지 않습니다). 스탬프는 첫 재빌드
  (`pwsh docs/build.ps1`)에서 자동 생성됩니다.
- **CI 범위 해석이 단일 소스가 됐습니다** (ADR 0043): `scripts/harness/resolve-base.sh`가 세
  번째 벤더링 파일로 배치되어 PR base를 이것 하나로 해석합니다(해석 실패 = 런 실패, 조용한
  통과 없음). **기존 스캐폴드 레포 조치 1건**: 다음 리프레시 후 `.harness.json` groups에
  `scripts/harness/resolve-base\\.sh$` 클레임 한 줄을 추가하세요 — 없으면 CI가 미클레임 파일로
  한 번 크게 실패합니다(`.harness-version` 때와 같은 패턴).

## v0.28.0 — 2026-08-10

- **멀티 라이터 감사 후속 — 강제층이 소리 없이 통과하던 세 상태를 닫았습니다** (ADR 0041):
  ① 게이트 이미터·verify 매퍼가 변경 파일 범위 해석에 실패하면 이제 stdout `scope: FAILED`
  마커와 함께 비영(exit≠0)으로 종료합니다 — 이전에는 빈 출력 + exit 0이라 CI 잡 전체가
  아무것도 검사하지 않고 초록이었습니다. ② main 푸시 CI는 `--all`(전체 트리 감사)로 돕니다:
  각각 초록인 두 PR이 병합으로 만든 조합 상태(예: 한쪽이 그룹 제거, 다른 쪽이 그 그룹의
  파일 추가)를 이제 매 푸시마다 잡습니다. ③ CI에 시크릿 스캔 백스톱이 생겼습니다 —
  `.githooks/pre-push` 스크립트 그대로를 이 런의 범위로 구동하므로(패턴 복제 없음),
  `core.hooksPath` 배선을 안 한 클론의 커밋도 머지 전에 스캔됩니다.
- **스캐폴드 리프레시 안내가 방향을 압니다** (ADR 0042): `/ywr-harness:harness-init`가 성공한
  실행마다 레포 루트에 `.harness-version`(이 레포를 마지막으로 스캐폴드한 플러그인 버전)을
  기록하고, 드리프트 발견 시 안내 훅이 이를 읽어 조언의 방향을 정합니다 — 레포가 내 설치본보다
  새로우면(다른 멤버가 신버전으로 리프레시) "init 금지, 플러그인 업데이트"로 뒤집고, 오래됐으면
  리프레시를 측정된 방향으로 권하며, 같은 버전이면 핸드에딧으로 명명합니다. 스탬프가 없으면
  기존 방향맹 경고가 이제 **사람용 배너에도** 나옵니다(이전에는 모델용 컨텍스트에만 있었습니다).
- **init.ps1이 맹목적 다운그레이드를 거부합니다** (ADR 0042): 레포 스탬프가 실행 중인 플러그인
  버전보다 새로우면 아무것도 쓰지 않고 거부합니다(의도된 롤백은 `-Force`). **기존 스캐폴드
  레포 조치 1건**: 다음 리프레시 후 `.harness.json`의 groups에 `^\\.harness-version$` 클레임
  한 줄을 추가하세요 — 없으면 CI가 미클레임 파일로 한 번 크게 실패합니다(신규 레포의 기본
  선언에는 포함됨).

- 핸드오프 선언이 **작업 라인별 디렉터리 형태**를 지원합니다 (ADR 0040): `.harness.json`의
  `handoff` 값이 `/`로 끝나면 디렉터리 선언입니다 — 작업 라인마다 재개 파일 하나를 두는
  멀티 라이터 레포용 형태로, 파일 이름은 사람이 아니라 작업 라인을 따릅니다. 게이트 이미터가
  `handoff:` 줄에 디렉터리 형태임을 표기하며, 단일 파일 선언은 기존과 동일하게 동작합니다.
- 핸드오프는 **장부가 아니라 재개 지점**입니다: 슬라이스 마감(`/ywr-harness:slice-close`)이
  대체된 Current state 섹션을 `docs/handoff-archive/<같은 파일명>`으로 옮기도록 안내합니다.
  히스토리는 git 체크포인트 커밋에 이미 있으므로, 매 세션 다시 읽는 재개 파일은 얇게
  유지합니다.

## v0.27.0 — 2026-08-10

- 핸드오프 선언이 **작업 라인별 디렉터리 형태**를 지원합니다 (ADR 0040): `.harness.json`의
  `handoff` 값이 `/`로 끝나면 디렉터리 선언입니다 — 여러 명이 병렬로 작업하는 레포에서 **작업
  라인마다** 재개 파일 하나를 두는 형태로, 파일 이름은 사람이 아니라 작업 라인을 따릅니다(라인은
  담당자가 바뀌어도 이어집니다). 게이트 이미터가 `handoff:` 줄에 디렉터리 형태임을 표기하며, 단일
  파일 선언은 기존과 동일하게 동작합니다.
- 핸드오프는 **장부가 아니라 재개 지점**입니다: 슬라이스 마감(`/ywr-harness:slice-close`)이 대체된
  Current state 섹션을 `docs/handoff-archive/<같은 파일명>`으로 옮기도록 안내합니다. 히스토리는 git
  체크포인트 커밋에 이미 있으므로, 매 세션 다시 읽는 재개 파일은 얇게 유지합니다. 새 훅·스킬은
  없습니다 (스킬 4종 · 훅 6종 그대로).

## v0.26.0 — 2026-08-07

- 스캐폴드 리프레시 안내 훅이 **낡은 세션(stale session)을 감지합니다** (ADR 0039): 플러그인이
  세션 도중 업데이트되면 실행 중 세션은 `/reload-plugins` 또는 재시작 전까지 이전 버전의 훅을
  계속 실행합니다(플랫폼 동작, 문서 검증). 이 상태에서 기존 안내를 따르면 harness-init 이
  구버전 템플릿을 배치해 **정상 갱신된 레포를 되돌릴 수 있었습니다**(v0.23.2 훅이 v0.25.0
  레포에 리프레시를 권한 실측 사례). 이제 드리프트를 발견하면 훅이 자기 사본이 등록된
  설치본인지 확인하고, 아니면 실행 중 버전과 등록된 버전을 명시하며 `/reload-plugins`(또는
  재시작)를 안내하고 이 세션에서의 harness-init 실행을 금지합니다.
- 확인이 실패하면(레지스트리 없음·파싱 불가·비캐시 사본 등) 기존 안내가 그대로 나옵니다 —
  이 감지는 조언을 고칠 수만 있고 훅을 침묵시키지 않습니다. 등록된 버전이 실행 중 버전과
  같으면(같은 버전의 재등록 — 템플릿이 같아 뒤집힐 것이 없음) 역시 기존 안내를 유지합니다.
  `--plugin-dir` 개발 사본은 기존 방향맹(direction-blind) 주의 문구 그대로입니다.

## v0.25.0 — 2026-08-07

- manifest-gate 에 **스캐폴드 배치본 동일성 검사(검사 클래스 6)** 를 추가했습니다 (ADR 0037
  후속): 플러그인이 레포 안 `plugins/ywr-harness` 에 있는 dogfood 형태에서, 스캐폴드가 배치한
  모든 파일(.githooks/·.github/workflows/·scripts/harness/·docs 툴체인)을 템플릿과 대조해
  드리프트면 빌드를 실패시킵니다. 쌍 목록은 init.ps1 의 배치 맵에서 직접 파싱하고(파싱 실패
  = 실패 — 빈 스윕은 통과가 아닙니다), 비교는 스캐폴드·리프레시 안내와 같은 줄끝 무시
  계약(ADR 0033)입니다.
- 스캐폴드 마커가 없는 GUARDED 파일(post-commit)은 스캐폴드가 거부하듯 검사도 건너뛰고
  이름을 보고합니다. 배치본이 없는 곳(마켓플레이스 캐시 등)에서는 스윕이 스킵을 명시합니다 —
  소비 레포의 멤버 머신 동작에는 변화가 없습니다.

## v0.24.0 — 2026-08-07

- 리뷰 티어에 **파생 사본 면제** 추가 (ADR 0037): `.harness.json`의 새 `review.derived` 키에
  정본→사본 경로 프리픽스 매핑을 선언하면, 현재 바이트가 정본과 동일한 사본은 크기 계상에서
  빠지고 critical 을 강제하지 못합니다 — 정본의 분류가 결정합니다. 드리프트난 사본은 그대로
  계상됩니다(동일성은 이미터가 티어 계산 시점에 직접 검증하며, 심볼릭 링크는 어느 쪽이든
  면제 불가; 상시 게이트가 동일성을 검사하는 쌍은 플러그인 소스↔템플릿뿐 — ADR 0037 후속
  참조). 면제·억제는 티어 라인에 항상 명시됩니다. 순수 전파 diff(사본만 갱신)는 counted 0으로
  small — skip 으로는 절대 내려가지 않습니다. `derived` 를 선언하지 않은 레포는 출력이 바이트
  단위로 동일합니다.
- **선언 파일 criticality 를 변경 키에서 계산** (ADR 0038): `.harness.json` 이 diff 에 있으면
  변경된 최상위 키를 계산해(주석 키 재귀 제거), {docs, handoff, artifacts}·주석에 국한된
  변경은 critical 을 강제하지 않습니다. 그 외 키(groups, verify, review, retro)는 선언 여부와
  무관하게 모든 레포에서 critical — 선언이 스스로를 옵트아웃할 수 없습니다. 기준을 알 수 없는
  경우(새로 추가된 선언, 파싱 불가)도 critical 입니다.
- 스캐폴드 템플릿 `harness.json` 에 `derived` 키를 문서화했습니다(기본 빈 목록 = 면제 비활성).
  (참고: CHANGELOG.md 를 docs_only 로 분류하는 변경도 이 슬라이스에 있었으나, 적대 리뷰가
  버전 안내 훅(ADR 0030)이 이 파일의 불릿을 모든 멤버 세션 시작에 렌더링함을 확인해 같은
  슬라이스에서 철회했습니다 — 릴리스 노트는 세션에 도달하는 산문이므로 리뷰 면제가 아닙니다.)

## v0.23.2 — 2026-08-06

- 게이트 스크립트의 **저심각도 하드닝 3건** (2026-07-29 리뷰에서 큐잉된 후속 조치): ① 토큰
  검증 정규식의 앵커를 `$` → `\Z`로 교체 — 파이썬의 `$`는 끝 개행 앞에서도 매칭되므로, 호출부
  전처리에 기대지 않고 검증기 자체가 개행 꼬리를 거부합니다. ② 명령 조립 단계의 cwd 2차
  거부가 이제 경고를 남깁니다(이전엔 조용히 `cd`만 생략). ③ 스크립트 게이트 선언의 모르는
  키(`"args"` 등)는 경고와 함께 무시되고, `"files"`에 불리언 아닌 값(문자열 `"false"` 등)이
  오면 참으로 강제되지 않고 경고 후 false(전체 프로그램)로 처리됩니다.
- 게이트 이미터의 **문구 정확화 2건**: 게이트가 하나도 안 나왔을 때의 안내가 "선언된 게이트가
  전부 거부/스킵됨" 원인도 명시합니다. 인자로 못 넘기는 파일명이 있어도 그룹에 전체 프로그램
  게이트가 있으면 "UNGATED"라고 과장하지 않고 파일 단위 커버리지 손실만 정확히 보고합니다.
- 동작 변경은 ③의 비불리언 `files` 처리 하나를 제외하면 경고·문구 추가뿐입니다. 예외를 정확히
  말하면: `"files"`에 문자열 `"true"` 같은 참-강제 값을 선언했던 레포는 이전엔 (우연히) 파일
  스코프 게이트로 동작했고, 이번부터는 경고와 함께 전체 프로그램 게이트로 동작합니다 — 불리언
  `true`/`false`를 선언한 레포는 영향 없습니다.

## v0.23.1 — 2026-08-06

- 스캐폴드 배치의 **줄끝 결함 수정** (ADR 0036): 플러그인 캐시가 CRLF로 체크아웃되는 머신
  (git `core.autocrlf`)에서 `/ywr-harness:harness-init` 가 템플릿의 CRLF 바이트를 그대로
  복사했습니다 — eol=lf 레포에서는 재실행 때마다 가짜 수정 파일이 보이고, POSIX 클론에서는
  배치된 git 훅이 `/bin/sh^M: bad interpreter` 로 죽는 결함. 이제 배치가 줄끝을 소유합니다:
  쓸 때 CRLF 는 LF 로 접히고(쌍만 — 단독 0x0D 는 내용으로 보존), 줄끝만 다른 파일은 변경으로
  세지 않습니다(리프레시 안내 훅과 같은 비교 계약, ADR 0033). 동작 변경은 이것뿐이며, 시드
  보존·거부 규칙은 그대로입니다.

## v0.23.0 — 2026-08-06

- 리뷰 티어의 **크기 측정이 클래스 가중**으로 바뀌었습니다 (ADR 0035): `.harness.json`에
  `docs_only`로 선언된 문서 표면(실행 의미가 없다고 이미 선언된 파일)은 small/full 크기
  임계값 계산에서 제외됩니다. 작은 기능 변경에 ADR·재생성 인덱스·README가 따라붙는 흔한
  슬라이스가 문서 파일 수 때문에 full 리뷰 비용을 내던 문제의 수정입니다.
- **리뷰 범위는 그대로입니다** — 제외는 측정에만 적용되고, 제외가 발생하면 티어 사유
  줄에 몇 개가 제외됐는지 명시됩니다(조용한 축소 없음). critical 표면 우선, 전부 문서면
  skip, `docs_only` 미선언 레포의 출력은 바이트 단위로 동일합니다.

## v0.22.0 — 2026-08-06

- **지금 당장 업데이트** 명령이 생겼습니다: `/ywr-harness:update` 는 백그라운드 자동업데이트
  (다음 세션 시작 시 반영)를 기다리는 대신, 마켓플레이스 카탈로그 갱신과 플러그인 업데이트를
  즉시 실행하고 디스크 버전 변화(이전 → 새 버전)를 보고합니다.
- 자동화할 수 없는 두 단계는 매번 순서대로 안내합니다: ① `/reload-plugins` 입력(또는 재시작)
  — 실행 중인 세션은 시작 시 로드한 버전을 유지하므로 필수, ② 다음 세션 시작 시 스캐폴드
  안내(ADR 0033)가 드리프트를 알릴 **때만** `/ywr-harness:harness-init` 를 레포당 1회 실행.
  스캐폴드 리프레시를 자동 실행하지는 않습니다 — 설치된 플러그인보다 의도적으로 새로운 작업
  트리를 구버전으로 되돌릴 수 있기 때문입니다 (ADR 0034).

## v0.21.0 — 2026-08-06

- 세션 시작 시 **스캐폴드 리프레시 안내**가 생겼습니다: `/ywr-harness:harness-init`로 깔린
  툴체인(벤더 게이트 스크립트 · CI 워크플로 · git 훅 · docs 빌더)이 설치된 플러그인의
  템플릿과 다르면 — 즉 플러그인 업데이트의 개선이 이 레포에 아직 반영되지 않았거나 배치
  파일이 손으로 수정됐으면 — 다른 파일 수와 목록, 리프레시 명령 한 줄을 제안합니다
  (ADR 0033). 리프레시는 **레포당 1회**(한 사람이 실행해 커밋)면 됩니다. **제안만** 하며
  아무것도 바꾸지 않고, 차이가 없으면 침묵합니다.
- 시드(`CLAUDE.md` · `.harness.json` 등 레포 소유 파일)와 마커 없는 `post-commit`(레포
  자체 훅)은 비교하지 않습니다 — 스캐폴드가 덮어쓰지 않는 파일은 안내 대상도 아닙니다.
  줄끝(CRLF/LF)만 다른 파일은 같은 것으로 취급합니다. 자동 훅은 6종이 됩니다.

## v0.20.0 — 2026-08-05

- 레포가 발행한 claude.ai 아티팩트를 `.harness.json`의 `artifacts` 섹션에 선언하면, 하네스
  게이트가 **README에 그 링크가 있는지**와 **선언된 제목이 레포 이름으로 시작하는지**
  (`<레포명> · <용도>` 규칙)를 검사하고, 위반 시 CI가 실패합니다 (ADR 0032).
- 선언하지 않은 레포는 이전과 동일하게 동작합니다 — 검사가 꺼져 있다는 사실만 게이트
  출력에 한 줄로 보고됩니다.
- 선언된 `url`/`title` 에 제어문자(줄바꿈 등)가 있으면 위반으로 보고합니다. 나아가 게이트
  emitter 와 `/ywr-harness:verify` 매퍼의 **모든 출력 줄이 한 곳을 통과**하도록 바뀌어, `.harness.json` 의
  값·그룹 이름·파일명 등 레포가 제공한 어떤 텍스트도 출력 줄을 새로 만들 수 없습니다 — 그런
  줄이 만들어지면 CI 와 pre-commit 이 그것을 게이트 명령으로 착각해 실행할 수 있었습니다.
  경고(stderr) 줄도 같은 처리를 받습니다: 커밋 중 터미널에 ESC 시퀀스가 그대로 나가면 훅의
  출력을 덮어쓸 수 있기 때문입니다.

## v0.19.0 — 2026-08-05

- 플러그인이 이 머신에서 **처음 적용되는 세션**에도 한 줄 안내가 뜹니다: 적용된 버전과
  릴리스 노트 링크만(불릿 없음), 머신당 1회. 신규 설치자, 그리고 v0.18을 건너뛰고 바로
  이후 버전으로 온 경우가 여기에 해당합니다 (ADR 0031).
- 기존의 "vA → vB 업데이트됨" 안내는 그대로입니다 — 이전 버전이 기록된 머신에서만
  나옵니다.

## v0.18.0 — 2026-08-05

- 버전 업데이트 안내가 생겼습니다: 새 버전이 처음 로드된 세션 시작 시, 무엇이 바뀌었는지
  요약(이 파일의 해당 항목)과 릴리스 노트 탭 링크를 **버전당 한 번** 보여 줍니다. 이미 본
  버전에서는 침묵합니다.
- 마지막으로 안내한 버전을 `~/.claude/ywr-harness/announced-version` 한 줄 파일에
  기록합니다 — 플러그인이 사용자 스코프에 쓰는 유일한 파일입니다.
- 릴리스 노트 정본(이 파일)이 플러그인과 함께 배포되고, 온보딩 가이드에 릴리스 노트 탭이
  추가됐습니다. 자동 훅은 5종이 됩니다.

## v0.17.0 — 2026-08-05

- 세션 시작 시 git hooks 미배선 안내가 생겼습니다: 레포에 `.githooks/`가 있는데 이 클론의
  `core.hooksPath`가 설정돼 있지 않으면, 배선 한 줄 명령(`git config core.hooksPath
  .githooks`)을 제안합니다. **제안만** 하며 아무것도 자동으로 바꾸지 않습니다 (ADR 0029).
- 배선된 클론, `.githooks/`가 없는 레포, 다른 훅 경로를 쓰는 레포에서는 침묵합니다.

## v0.16.1 — 2026-08-04

- 배포 레포 README에 온보딩 가이드 링크가 실렸습니다 (claude.ai Team 좌석 로그인 필요 —
  README에 명시). 별도 공지 대신 이 링크가 상시 안내 경로입니다.

## v0.16.0 — 2026-08-04

- 리뷰 리추얼이 정리됐습니다: 적대 코드리뷰는 **슬라이스당 1회**이며, 확정 지적을 고친 수정
  diff는 두 번째 전체 리뷰가 아니라 게이트 재실행 + 지적별 수정 확인으로 마감합니다
  (ADR 0028). `ywr-harness:slice-close` 스킬과 리뷰 워크플로 안내문에 반영됐습니다.

## v0.15.0 — 2026-07-31

- 상태바 끝에 **이 머신에 설치된 플러그인 버전**(`ywr-harness vX.Y.Z`)이 표시됩니다. 자동
  업데이트로 디스크가 먼저 새 버전이 되므로, 세션과 디스크의 버전 차이가 곧 "재시작하면
  적용" 신호입니다 (ADR 0027).
- 기존에 상태바를 설치한 머신은 `install.ps1`을 다시 실행해야 새 세그먼트가 나옵니다.

## v0.14.0 — 2026-07-31

- `ywr-harness:verify`가 전용 verifier 에이전트로 실행됩니다 (sonnet · effort medium —
  A/B 측정으로 결정, ADR 0025). 절차 수행 검증 비용이 내려갑니다.
- 같은 날 관리 설정으로 마켓플레이스 **자동 업데이트가 켜졌습니다** (ADR 0026): 이후 버전은
  다음 세션 시작 후 몇 분 안에 자동 설치되며, `claude plugin update`를 직접 돌릴 필요가
  없습니다. 실행 중인 세션은 재시작해야 새 버전을 씁니다.

## v0.13.0 — 2026-07-29

- `.harness.json`에 **스크립트 게이트**를 선언할 수 있습니다: 레포 자체 게이트 스크립트를
  클로즈드-셋 러너 + 검증된 레포 경로로 선언하면 CI와 pre-commit이 실행합니다 (ADR 0024).
  자유 명령 문자열은 계속 거부됩니다.
- 게이트 명령 조합 경로의 인젝션 방어가 강화됐습니다 (적대적 파일명·`cwd`·빈 인자 목록 모두
  한 초크포인트에서 검증).

## v0.12.3 — 2026-07-28

- Windows 설치본에서 워크플로 이름 호출(`ywr-harness:adversarial-review`)이 죽던 CRLF 결함이
  고쳐졌습니다 — 배포본에 `.gitattributes`가 실려 체크아웃이 LF로 고정됩니다.

## v0.12.2 — 2026-07-28

- `/ywr-harness:harness-init`가 기존 ADR 로그를 제대로 인식합니다: 다양한 이름·위치의 기존
  결정 기록이 있는 레포에 두 번째 `0001`을 심던 결함이 고쳐졌습니다. 이미 잘못 심어졌다면
  중복 `0001-adopt-docs-as-code.md`를 지우고 스캐폴드를 다시 실행하세요.

## v0.12.1 — 2026-07-28

- 플러그인 README 전제조건이 정비됐습니다 (python 3.9+ 명시 — 게이트 스크립트가 씁니다).

## v0.12.0 — 2026-07-27

- 최초 배포판입니다. 마켓플레이스 `ywrlabs`는 관리 설정으로 자동 등록되며, 설치는 각자
  `claude plugin install ywr-harness@ywrlabs` — 자격증명 없이 익명 HTTPS로 받아집니다
  (ADR 0023). 설치는 강제되지 않습니다.
- 구성: 자동 훅 3종(설정 변경 감사 · 디렉터리 추가 가드 · 서브에이전트 텔레메트리), 적대
  코드리뷰 워크플로, `/ywr-harness:harness-init` · `/ywr-harness:verify` ·
  `/ywr-harness:slice-close` 스킬, 상태바 설치기, worker/mech 에이전트.
