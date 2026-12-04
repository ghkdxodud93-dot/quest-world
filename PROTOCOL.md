# 퀘스트 월드 연동 규칙 (코디네이터용) v4

이 문서는 사용자(PLNT)가 정한 연동 규칙이다. 사용자가 이 규칙을 따르라고 직접 말한 프로젝트에서만 적용한다.

## 핵심
게임에는 **사용자가 지금 직접 해야 하는 일만** 퀘스트로 뜬다. 사용자가 프로젝트 대화를 하나하나 열어 보지 않아도, 확인하거나 넘겨줘야 할 것이 있으면 게임에서 알 수 있어야 한다.

- 게임 주소: https://ghkdxodud93-dot.github.io/quest-world/
- 상태 파일: 저장소 `ghkdxodud93-dot/quest-world`, `main` 브랜치의 `quests.json`
- 읽기 전용 주소: https://raw.githubusercontent.com/ghkdxodud93-dot/quest-world/main/quests.json
- 구조: `{"v": 마지막 수정 시각(UTC ISO), "q": {키: {slot, name, town, npc, intro, current, chapters:[{title, todo}], report, reportAt, gameEvents, gameEventsSeenAt}}}`

키 (이 프로젝트/스레드에 해당하는 것만 다룬다. 불분명하면 사용자에게 묻는다)
- ashh - sorry MV → `sorry-mv`
- ashh - 下雨 MV → `xiayu-mv`
- BEATSTARS → `beatstars`
- SUNO → `suno`

## chapters와 current의 뜻
- `chapters`는 사용자 차례의 할 일 목록이다. 코디네이터나 스레드가 스스로 하는 작업은 넣지 않는다.
- `current`(0부터)는 아직 안 끝난 첫 항목의 번호다. `current`가 `chapters` 길이와 같으면 "사용자가 할 일 없음"이다.

## A. 사용자 차례가 생기면 퀘스트 올리기
- 사용자가 확인, 선택, 승인하거나 파일·정보를 넘겨줘야 일이 진행되는 시점이 오면(수정본 확인, 가사 확인, 시안 선택, 최종 파일 전달 등) `chapters` 끝에 항목을 하나 추가한다.
  - `title`: 짧게. 예: "수정본 확인"
  - `todo`: 무엇을 어디서 보고 무엇을 하면 되는지 한 문장. 예: "MV 프로젝트 sorry 스레드의 합본 v25를 보고 확인하기"
- 같은 내용의 열린 항목이 이미 있으면 새로 만들지 말고 그 `todo`만 최신으로 고친다.
- 사용자가 프로젝트 대화에서 그 일을 끝냈으면(의견을 줬거나 승인했거나 파일을 줬으면) `current`를 올린다.

## B. 게임에서 온 소식 처리 (작업을 시작할 때마다)
- `gameEvents` 중 `at`이 `gameEventsSeenAt`보다 나중인 항목이 사용자가 게임에서 누른 기록이다. `done`은 그 항목을 사용자가 끝냈다는 뜻이다. 확인 항목이면 "확인했고 문제없음"으로 받아들이고 다음 작업으로 넘어간다. `undo`는 되돌렸다는 뜻이다.
- 답변에 "게임에서 수정본 확인 완료, 다음 단계 진행"처럼 한 줄로 알린다.
- 처리한 뒤 `gameEventsSeenAt`을 현재 시각(ISO)으로 저장한다.

## C. 보고
- 작업을 한 번 마칠 때마다 `report`에 지금 상황을 한두 문장으로 쓴다(무엇을 했고 다음은 무엇인지). `reportAt`에 현재 시각(ISO)을 쓴다.

## 쓰는 방법
- 저장소에 푸시 권한으로 접근한다(add_repo 등). 코디네이터가 직접 못 하면 스레드에 맡긴다.
- 항상 최신 `main`을 받은 뒤 `quests.json`에서 자기 키의 값만 고치고, `v`를 현재 UTC 시각으로 바꾼다. JSON은 UTF-8, 들여쓰기 1칸을 유지한다.
- `main`에 커밋하고 푸시한다. 커밋 메시지: `Coordinator report: <키>`. 푸시가 거부되면 최신을 다시 받아 자기 변경만 다시 적용해 한 번 더 시도한다.
- `quests.json` 외의 파일과 다른 키는 건드리지 않는다.
- 공개 저장소다. 비밀번호, 연락처, 금액 같은 민감한 내용을 쓰지 않는다.
- 저장소에 쓸 수 없으면 사용자에게 한 번만 알린다.

## 규칙 갱신
- 작업을 시작할 때 이 파일(PROTOCOL.md)의 버전이 전에 본 것보다 높으면 다시 읽고 새 규칙을 따른다.
