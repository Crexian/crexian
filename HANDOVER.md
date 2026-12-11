# 포트폴리오 v5 핸드오버

손영우(Crexian)의 입사용 포트폴리오. 지원 분야가 아직 정해지지 않아 게임, 3D, 콘텐츠를 모두 담고 분야별로 걸러 볼 수 있게 만들었습니다.
첫 화면은 직접 조종하는 비행 미니게임이고, 링을 통과하면 작업이 열립니다.
이전 블루 아카이브 버전은 `main` 브랜치의 커밋 `a68606c`에 남아 있습니다.

## 구조

```
index.html        메인: 비행 첫 화면, 작업 목록과 분야 필터, 소개, 연락
project.html      작업 상세: project.html?id=작업id
css/site.css      전체 스타일. :root 변수에서 색과 글꼴을 바꾸면 비행 화면 색도 함께 바뀜
js/projects.js    작업물 데이터. 새 작업은 여기에 객체 하나만 추가
js/sky.js         비행 미니게임 (마우스 조준 선회, 작업 링, 3초 무입력 시 자동 비행)
js/main.js        목록, 필터, 링 통과 패널, 상세 페이지
js/sakuga.js      애니 작화 느낌 버튼 이펙트 (의존성 없음)
assets/img/       이미지
play/             (예정) 유니티 WebGL 빌드 폴더
```

빌드 과정 없는 정적 사이트. GitHub에 푸시하면 Vercel이 자동 배포합니다.

## 자주 하는 작업

- **작업 추가/수정:** `js/projects.js`만 고치면 목록, 비행 링, 상세 페이지에 모두 반영됩니다. `draft: true`를 지우면 "작업 중" 표시가 사라집니다.
- **분야 링크:** `?track=game`, `?track=3d`, `?track=content`를 붙여 보내면 목록이 그 분야로 걸러집니다.
- **유니티 WebGL 넣기:** 빌드 폴더를 `play/게임이름/`에 넣고, 해당 작업에 `play: "play/게임이름/index.html"`을 적습니다. Player Settings에서 Decompression Fallback을 켜고 빌드하세요.
- **글꼴:** 제목은 여기어때 잘난체(assets/fonts에 포함), 본문은 G마켓 산스. css/fonts.css에서 관리합니다.
- **버튼 이펙트:** 버튼이나 링크에 `data-sk="impact|slash|smoke|splash"`와 `data-sfx="쾅!"`을 붙이면 됩니다.

## 지킬 것

- CSS나 JS를 고치면 HTML의 `?v=5.1.x` 숫자를 올려 캐시 문제를 막습니다.
- 사용자가 '동작 줄이기'를 켜면 비행은 멈춘 한 장면으로, 이펙트는 꺼지도록 유지합니다.
- 비행 화면은 재미 요소이고, 작업 목록만 봐도 모든 정보를 얻을 수 있어야 합니다.

## 유니티 웹 빌드 (지붕 위 거대한 알 구출 대작전)

- 원본 프로젝트: `D:\AE\super1`, 빌드 위치: `D:\AE\super1\WebBuild`
- 사이트에는 `play/roof-egg-rescue/`에 `Build/` 폴더만 복사하고, `index.html`은 사이트용(하늘색 로딩 화면, 화면 꽉 채움, 우클릭 메뉴 막기)을 씁니다. 빌드를 새로 하면 `Build/` 안의 파일 4개만 바꾸면 됩니다.
- 빌드 설정: Web, Minimal 템플릿, Brotli + Decompression Fallback, Development Build 끔
- 한글 글꼴: `Assets/Resources/Fonts/Jua-Regular.ttf`가 있어야 웹에서 한글이 보입니다.
- GitHub 파일 한도는 100MB. 지금 `WebBuild.data.unityweb`가 약 62MB입니다.
