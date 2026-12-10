/*
 * 작업물 데이터 — 새 작업은 여기에 객체 하나만 추가하면 목록과 상세 페이지에 자동 반영됩니다.
 *
 * id        : 주소에 쓰이는 영문 이름 (project.html?id=이거)
 * tracks    : "game" | "3d" | "content" 중 해당하는 것 모두
 * draft     : true면 "준비 중" 표시 (내용 채우면 지우기)
 * featured  : true인 첫 번째 항목이 메인 대표작으로 크게 노출
 * play      : 유니티 WebGL 빌드의 index.html 경로 (예: "/play/my-game/index.html")
 * sections  : 상세 페이지 본문. 문제 → 역할 → 과정 → 결과 순서 권장
 */
window.TRACKS = {
  game: "게임 개발",
  "3d": "3D · 캐릭터",
  content: "콘텐츠 · 기획",
};

window.PROJECTS = [
  {
    id: "roof-egg-rescue",
    title: "지붕 위 거대한 알 구출 대작전",
    summary: "바람 부는 가파른 지붕 위에서 어미 닭이 거대한 알을 지켜 내는 3D 물리 버티기 로그라이크.",
    tracks: ["game", "3d"],
    role: "기획 · 개발",
    tools: ["Unity 6", "C#", "URP", "Tripo AI"],
    period: "2026",
    cover: "assets/img/roofegg-cover.webp",
    featured: true,
    // 웹 빌드를 play/roof-egg-rescue/에 넣으면 아래 주석을 풀어 주세요
    // play: "play/roof-egg-rescue/index.html",
    gallery: [
      "assets/img/roofegg-hud.webp",
      "assets/img/roofegg-clear.webp",
      "assets/img/roofegg-storybook.webp",
      "assets/img/roofegg-cover.webp",
    ],
    sections: [
      {
        h: "어떤 게임인가",
        p: "전방 10°, 좌우 5°로 기운 넓은 지붕 위에서 중력과 돌풍이 거대한 알을 계속 굴려 내립니다. 어미 닭이 몸으로 막고, 버티고, 날갯짓과 대시로 밀어내며 20초를 버티면 스테이지 클리어. 클리어할 때마다 버프와 디버프 카드를 한 장씩 골라 점점 어려워지는 다음 라운드에 도전합니다.",
      },
      {
        h: "게임 규칙 설계",
        p: "스테이지마다 까마귀, 소나기(미끄러운 지붕), 회오리, 방향이 바뀌는 돌풍 같은 방해 요소가 하나씩 추가되고, 5의 배수 스테이지는 모든 요소가 섞이는 폭풍 스테이지입니다. 버프는 일반 60%, 희귀 30%, 영웅 10% 확률로 등급을 나눴고, 카드마다 리롤 1회를 줘서 선택의 재미를 살렸습니다. 옥수수와 황금 깃털 콤보로 점수를 쌓고 최고 기록이 저장됩니다.",
      },
      {
        h: "만든 방식",
        p: "AI에게 넘길 게임 기획서(GDD)와 인수인계 문서를 직접 쓰고, 무대 세팅부터 이동과 카메라, 애니메이션, 게임 루프, UI, 사운드까지 단계별로 구현하고 검증했습니다. 캐릭터와 알은 Tripo AI로 만든 3D 모델을 쓰고, 어미 닭의 뒤뚱거림과 점프 스쿼시 & 스트레치는 코드 기반 절차적 애니메이션으로 붙였습니다.",
      },
      {
        h: "화면과 연출",
        p: "URP 툰 셰이딩으로 과수원 계곡, 풍차, 연못이 있는 동화풍 마을을 만들고, 한국어 HUD에 스테이지와 남은 시간, 돌풍 방향, 쿨다운을 한눈에 정리했습니다. 메인 메뉴, 설정, 일시정지, 게임오버 화면과 상황별 배경음악, 효과음까지 갖췄습니다.",
      },
    ],
  },
  {
    id: "flight-game",
    title: "비행 조작 게임",
    summary: "스팀 출시를 목표로 개발 중인 비행 게임.",
    tracks: ["game"],
    role: "기획 · 개발",
    tools: ["Unity"],
    period: "진행 중",
    cover: "",
    draft: true,
    sections: [
      { h: "목표", p: "어떤 비행 경험을 주고 싶은지." },
      { h: "조작 설계", p: "마우스 기반 조작을 어떻게 다듬었는지." },
    ],
  },
  {
    id: "ue5-ai-workflow",
    title: "UE5 게임 개발 × AI 워크플로우",
    summary: "언리얼 엔진 5 기반 PVE MOBA·익스트랙션 장르 개발에 AI 도구를 직접 적용해 본 기록.",
    tracks: ["game", "content"],
    role: "개발 · 파이프라인 실험",
    tools: ["Unreal Engine 5", "ComfyUI", "ChatGPT", "Claude"],
    period: "2026",
    cover: "assets/img/hero-archive-strategy.webp",
    draft: true,
    sections: [
      {
        h: "배경",
        p: "ComfyUI, ChatGPT 등 AI 도구를 개발 워크플로우에 직접 붙여 보며, 보조 도구를 넘어 스스로 실행하는 에이전트로 넘어가는 변화를 체감했습니다.",
      },
      { h: "내 역할", p: "직접 구현한 기능과 AI로 자동화한 부분을 구분해서 적어 주세요." },
    ],
  },
  {
    id: "unreal-animation",
    title: "언리얼 애니메이션 과제",
    summary: "언리얼 엔진 애니메이팅 수업 과제 작업물.",
    tracks: ["3d", "game"],
    role: "애니메이션",
    tools: ["Unreal Engine"],
    period: "2026",
    cover: "",
    draft: true,
    sections: [{ h: "과제 내용", p: "영상이나 GIF를 넣으면 가장 잘 전달돼요." }],
  },
  {
    id: "ai-visual-lab",
    title: "AI 비주얼 실험실",
    summary: "SDXL과 ComfyUI 노드로 캐릭터 화풍과 형태의 일관성을 제어한 실험.",
    tracks: ["3d", "content"],
    role: "파이프라인 설계 · 이미지 제작",
    tools: ["ComfyUI", "Stable Diffusion XL", "ControlNet", "IP-Adapter"],
    period: "2026",
    cover: "assets/img/ai_char_1.png",
    gallery: [
      "assets/img/ai_char_1.png",
      "assets/img/ai_char_2.png",
      "assets/img/ai_char_3.jpg",
      "assets/img/ai_char_4.jpg",
      "assets/img/ai_char_5.jpg",
      "assets/img/ai_char_6.png",
      "assets/img/ai_char_7.jpg",
      "assets/img/ai_char_8.jpg",
    ],
    sections: [
      {
        h: "문제",
        p: "AI 이미지 생성에서 가장 어려운 건 같은 캐릭터를 같은 화풍과 형태로 계속 뽑아내는 일입니다.",
      },
      {
        h: "과정",
        p: "Pose·Depth ControlNet과 IP-Adapter를 조합한 노드 파이프라인을 직접 설계해 정면·측면·배면 턴어라운드와 12가지 표정 시트를 만들었습니다. 배경과 소품은 캐릭터와 같은 광원·채도로 맞춰 합성했습니다.",
      },
      {
        h: "결과",
        p: "게임 초기 컨셉 기획, 3D 모델링 가이드, 일러스트 에셋 제작 속도를 크게 끌어올릴 수 있는 흐름을 확인했습니다.",
      },
    ],
  },
  {
    id: "game-thumbnails",
    title: "게임 썸네일 디자인",
    summary: "e스포츠·게임 유튜브 채널용 고가독성 썸네일 컬렉션.",
    tracks: ["content"],
    role: "기획 · 디자인",
    tools: ["Photoshop", "Illustrator"],
    period: "",
    cover: "assets/img/thumb_1.jpg",
    gallery: [
      "assets/img/thumb_1.jpg",
      "assets/img/thumb_2.jpg",
      "assets/img/thumb_3.jpg",
      "assets/img/thumb_4.jpg",
      "assets/img/thumb_5.jpg",
    ],
    sections: [
      {
        h: "목표",
        p: "썸네일은 콘텐츠의 첫인상이자 클릭률을 정하는 기획 에셋입니다. 인게임 화면과 핵심 정보를 한눈에 읽히게 배치하는 데 집중했습니다.",
      },
      {
        h: "과정",
        p: "대회 브랜딩에 맞춘 4분할 화면, 선수 스탯 카드, 굵기 대비가 큰 타이포그래피로 정보 위계를 세웠습니다.",
      },
      {
        h: "결과",
        p: "DRX 주최 클랜 대항전, PMGC 스크림 하이라이트 중계용 썸네일 등 실제 채널에 쓰였습니다.",
      },
    ],
  },
  {
    id: "campaign-proposal",
    title: "마케팅 캠페인 제안서",
    summary: "AI 코딩 플랫폼 'Antigravity' × 크리에이터 '똘똘똘이' 라이브 캠페인 기획안.",
    tracks: ["content"],
    role: "캠페인 기획",
    tools: ["Notion", "기획서"],
    period: "",
    cover: "assets/img/hero-archive-campaign.webp",
    sections: [
      {
        h: "콘셉트",
        p: "AI가 스스로 빌드와 디버깅을 하는 과정을 '방관형 코딩 예능'으로 생중계하는 포맷입니다.",
      },
      {
        h: "타깃과 리워드",
        p: "개발자 출신 스트리머의 2030 IT 팬덤을 겨냥하고, 신규 가입 전환을 위해 전용 테크 굿즈 추첨을 설계했습니다.",
      },
      {
        h: "위기 대응",
        p: "라이브 중 피할 수 없는 런타임 에러나 무한 루프를 시청자의 훈수와 참여로 바꾸는 놀이 구조를 미리 준비했습니다.",
      },
    ],
  },
];
