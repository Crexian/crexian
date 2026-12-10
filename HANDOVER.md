# 포트폴리오 v4 핸드오버

손영우(Crexian)의 입사용 포트폴리오. 지원 분야가 정해지지 않은 상태라 **"한 사람, 여러 트랙"** 구조로 설계했습니다.
이전 블루 아카이브 테마 버전은 Git 태그 `v3-bluearchive`에 그대로 보존되어 있습니다.

## 구조

```
index.html        메인 (첫 화면, 대표작, 작업 그리드 + 분야 탭, 소개, 연락)
project.html      작업 상세 페이지 — project.html?id=작업id
css/site.css      전체 스타일. 맨 위 :root 변수에서 색·글꼴 변경
js/projects.js    작업물 데이터. 새 작업은 여기에 객체 하나 추가
js/main.js        목록·탭·상세 페이지 렌더링
js/sakuga.js      애니 작화 느낌 버튼 이펙트 (의존성 없음)
assets/img/       이미지
play/             (예정) 유니티 WebGL 빌드 폴더
```

빌드 과정 없는 정적 사이트. GitHub에 푸시하면 Vercel이 자동 배포합니다.

## 자주 하는 작업

- **작업 추가/수정:** `js/projects.js`만 고치면 됩니다. `draft: true`를 지우면 "준비 중" 표시가 사라집니다.
- **분야 링크:** `?track=game`, `?track=3d`, `?track=content`를 붙여 보내면 그 분야가 먼저 걸러져 보입니다.
- **유니티 WebGL 넣기:** 빌드 폴더를 `play/게임이름/`에 넣고, 해당 작업에 `play: "play/게임이름/index.html"`을 적습니다.
  압축 문제를 피하려면 Player Settings에서 Decompression Fallback을 켜고 빌드하세요.
- **버튼 이펙트:** 아무 버튼·링크에 `data-sk="impact|slash|smoke|splash"`와 `data-sfx="쾅!"`을 붙이면 됩니다.

## 규칙

- CSS·JS를 수정하면 HTML의 `?v=4.0.x` 버전 숫자를 올려서 캐시 문제를 막습니다.
- 디자인: 밝은 종이색 바탕 + 검은 외곽선 + 포인트 색 하나(`--accent`). 이펙트는 버튼 반응에만 쓰고 과하게 늘리지 않습니다.
- 사용자가 '동작 줄이기'를 켜면 이펙트가 꺼지도록 유지합니다.
