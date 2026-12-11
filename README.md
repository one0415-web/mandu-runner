# 만두 러너 (Mandu Runner)

끝없이 달리는 만두 아케이드 게임. 파일 하나짜리 HTML + PWA 구성.

## 조작
| 입력 | 동작 |
|---|---|
| 스페이스 / ↑ / W / 화면 탭 | 점프 (공중에서 1회 추가 점프) |
| P / Esc | 일시정지 |
| R | 다시 시작 |
| M | 소리 끄기 |

## 구성 파일
| 파일 | 설명 |
|---|---|
| `index.html` | 게임 본체 (전부 여기 들어 있음) |
| `manifest.webmanifest` | 앱 이름·아이콘·가로 모드 설정 |
| `sw.js` | 서비스 워커 (오프라인 캐시) |
| `icon-192.png` / `icon-512.png` | 앱 아이콘 |
| `icon-maskable-512.png` | 안드로이드 마스크 아이콘 |
| `apple-touch-icon.png` | 아이폰 홈 화면 아이콘 |
| `make-icons.js` | 아이콘 재생성 스크립트 (node make-icons.js) |

## 수정 후 배포
1. `index.html` 수정
2. `sw.js`의 `mandu-runner-v1` → `mandu-runner-v2` 로 올리기 (캐시 갱신용)
3. 다시 업로드

## 최고 기록
브라우저 localStorage 에 저장됩니다 (`manduRunnerBest`). 기기를 바꾸면 초기화됩니다.

## 난이도 조절 (index.html)
- 시작 속도 / 최고 속도: `state.speed = Math.min(1020, 400 + state.elapsed * 16)`
- 장애물 간격: `spawnTimer = rand(1.05, 1.70) * f`
- 점프 힘: `JUMP_V`, 중력: `GRAVITY`
- 코인 확률: `Math.random() < 0.45`
