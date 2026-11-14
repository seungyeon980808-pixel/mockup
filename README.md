# mockup — 코드 고치기 전에 시안부터 보는 Claude Code 스킬

화면을 바꿔 달라고 하면 Claude가 코드를 고치기 전에 **HTML 시안 한 장**을 먼저 만들어 브라우저에 띄웁니다.
시안 위에 바로 코멘트를 달고, 버튼 하나로 Claude에게 돌려주면 그대로 고칩니다.

**예시 바로 보기** → [비교 시안](https://seungyeon980808-pixel.github.io/mockup/skills/mockup/examples/compare-example.html) · [인터랙티브 시안](https://seungyeon980808-pixel.github.io/mockup/skills/mockup/examples/interactive-example.html)

## 무엇을 해 주나

- **시안 종류를 알아서 고릅니다**
  - 있는 화면을 고칠 때 → 「지금 ↔ 바뀔 모습」 나란히 비교
  - 방법이 여러 개일 때 → 안 A / 안 B를 놓고 「이 안으로」 단추로 고르기
  - 흐름·새 화면일 때 → 눌러서 넘어가 보는 인터랙티브 시안
- **바뀌는 곳마다 노란 번호 뱃지**가 붙고, 맨 아래에 **뱃지 설명 표**가 저절로 생깁니다.
- 하단 **💬 코멘트**를 켜고(키보드 `C`) 아무 곳이나 누르면 그 부위에 메모가 꽂힙니다. 새로 고쳐도 남습니다.
- **Claude에게 보낼 내용 복사**를 누르면 고른 안·코멘트(어느 부분인지까지)·전체 의견이 한 번에 복사됩니다. Claude 대화창에 붙여 넣으면 끝.

## 설치 (셋 중 하나)

### 1. 가장 쉬운 방법 — Claude에게 부탁하기

Claude Code 대화창에 아래 문장을 그대로 붙여 넣으세요.

```
https://github.com/seungyeon980808-pixel/mockup 의 skills/mockup 폴더를 ~/.claude/skills/mockup 에 설치해 줘
```

### 2. 플러그인으로 설치 (업데이트 받기 편함)

Claude Code 대화창에서 한 줄씩 입력하세요.

```
/plugin marketplace add seungyeon980808-pixel/mockup
```

```
/plugin install mockup@mockup
```

설치 뒤 Claude Code를 한 번 다시 시작하세요. 새 판이 나오면 `/plugin update mockup@mockup`.

### 3. 터미널에서 직접

```bash
git clone --depth 1 https://github.com/seungyeon980808-pixel/mockup /tmp/mockup-skill && mkdir -p ~/.claude/skills && cp -R /tmp/mockup-skill/skills/mockup ~/.claude/skills/ && rm -rf /tmp/mockup-skill
```

## 쓰는 법

그냥 말하면 됩니다.

- 「설정 화면 단추 배치 바꾸고 싶은데 **시안 먼저** 보여 줘」
- 「공유 흐름 새로 만들 건데 눌러 볼 수 있게 **시안**으로」
- 직접 부르기: `/mockup 목록 상단 정리` (플러그인으로 설치했다면 `/mockup:mockup`)

시안이 열리면 → 💬 코멘트 달기 → **Claude에게 보낼 내용 복사** → 대화창에 붙여 넣기 → 고친 판(v2)이 나옵니다.
「좋아, 이대로」라고 하면 그때 실제 코드를 고칩니다.

## 들어 있는 것

| 파일 | 하는 일 |
|---|---|
| `skills/mockup/SKILL.md` | Claude가 읽는 규칙 (시안 고르기·뱃지 쓰기·피드백 반영) |
| `skills/mockup/assets/kit.js`, `kit.css` | 뱃지·설명 표·코멘트·안 고르기·화면 전환·복사 단추 |
| `skills/mockup/scripts/bundle.py` | 시안에 부품을 넣어 HTML 한 파일로 묶기 (파이썬 3) |
| `skills/mockup/templates/` | 비교·인터랙티브 틀 |
| `skills/mockup/examples/` | 완성 예시 두 장 |

`<html lang="en">`인 시안에서는 부품 글자가 영어로 나옵니다.

## 라이선스

MIT
