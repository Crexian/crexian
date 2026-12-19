/*
 * sky.js — 첫 화면 비행 미니게임
 * 마우스(터치는 탭)로 조준점을 찍으면 비행기가 그쪽으로 선회합니다. (마우스 조준 방식)
 * 작업물 링을 통과하면 window에 "sky:hit" 이벤트가 나갑니다. → main.js가 패널을 엽니다.
 * 3초 동안 입력이 없으면 자동 비행으로 다음 링을 찾아갑니다.
 */
(() => {
  const cv = document.querySelector("[data-sky]");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const P = window.PROJECTS || [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = {
    top: css("--sky-top"), bottom: css("--sky-bottom"), horizon: css("--horizon"),
    ink: css("--ink"), signal: css("--signal"), white: "#ffffff",
  };

  let W = 0, H = 0, dpr = 1, skyGrad;
  const resize = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, C.top);
    skyGrad.addColorStop(0.72, C.bottom);
    skyGrad.addColorStop(1, C.horizon);
    if (!plane.x) { plane.x = W * 0.28; plane.y = H * 0.62; aim.x = W * 0.6; aim.y = H * 0.5; }
    if (clouds.length === 0) seedClouds();
  };

  /* ---------- 상태 ---------- */
  const plane = { x: 0, y: 0, a: -0.15, turn: 0 };
  const aim = { x: 0, y: 0 };
  let lastInput = -1e9;
  const trail = [];
  const rings = [];
  const clouds = [];
  const lines = [];
  let ringIndex = 0, spawnT = 0.6;
  const WORLD = 150;   // 배경이 흐르는 속도(px/s)
  const SPEED = 250;   // 비행기 속도
  const TURN = 3.0;    // 최대 선회율(rad/s)

  const rand = (a, b) => a + Math.random() * (b - a);

  function seedClouds() {
    clouds.length = 0;
    for (let i = 0; i < 9; i++) clouds.push(makeCloud(rand(0, W * 1.2), i % 3));
  }
  function makeCloud(x, layer) {
    const s = [0.55, 0.85, 1.1][layer];
    const puffs = Array.from({ length: 5 + (Math.random() * 3 | 0) }, (_, i) => ({
      dx: (i - 3) * 30 * s + rand(-8, 8) * s, dy: rand(-22, 6) * s * (i % 2 ? 1 : 0.4), r: rand(24, 40) * s,
    }));
    return { x, y: layer === 2 ? rand(H * 0.86, H * 1.02) : rand(H * 0.08, H * 0.7), layer, s, puffs };
  }

  function spawnRing() {
    if (!P.length) return;
    const p = P[ringIndex++ % P.length];
    rings.push({ x: W + 90, y: rand(H * 0.3, H * 0.8), r: Math.max(48, Math.min(70, H * 0.085)), p, hit: false, flash: 0 });
  }

  /* ---------- 입력 ---------- */
  const setAim = (e) => {
    const r = cv.getBoundingClientRect();
    aim.x = e.clientX - r.left; aim.y = e.clientY - r.top;
    lastInput = performance.now();
  };
  cv.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") setAim(e); });
  cv.addEventListener("pointerdown", (e) => {
    setAim(e);
    // 링을 직접 눌러도 열린다
    const ring = rings.find((g) => Math.hypot(g.x - aim.x, g.y - aim.y) < g.r + 14);
    if (ring) hit(ring);
  });

  /* ---------- 통과 ---------- */
  // 이펙트용 가짜 요소 (캔버스 자체에 data-sk를 달면 히어로 전체가 눌림 애니메이션을 탄다)
  const fxEl = document.createElement("span");
  fxEl.dataset.sk = "impact";
  fxEl.dataset.sfx = "통과!";
  function hit(ring) {
    if (ring.hit) return;
    ring.hit = true; ring.flash = 1;
    const r = cv.getBoundingClientRect();
    if (window.Sakuga) window.Sakuga.fire(fxEl, r.left + ring.x, r.top + ring.y);
    window.dispatchEvent(new CustomEvent("sky:hit", { detail: ring.p }));
  }

  /* ---------- 갱신 ---------- */
  function update(dt, now) {
    // 자동 비행: 입력이 없으면 아직 안 지난 링 중 가장 앞의 것을 노린다
    if (now - lastInput > 3000) {
      const next = rings.filter((g) => !g.hit && g.x > plane.x + 40).sort((a, b) => a.x - b.x)[0];
      if (next) { aim.x = next.x; aim.y = next.y; }
      else { aim.x = W * 0.62; aim.y = H * 0.5 + Math.sin(now / 1400) * H * 0.18; }
    }

    // 조준점을 향해 제한된 선회율로 기수를 돌린다
    const want = Math.atan2(aim.y - plane.y, aim.x - plane.x);
    let d = want - plane.a;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const step = Math.max(-TURN * dt, Math.min(TURN * dt, d * 4 * dt));
    plane.a += step;
    plane.turn += ((step / dt) - plane.turn) * Math.min(1, dt * 8);

    plane.x += Math.cos(plane.a) * SPEED * dt - WORLD * dt * 0.35;
    plane.y += Math.sin(plane.a) * SPEED * dt;
    // 화면 밖으로 나가지 않게 부드럽게 밀어 넣기
    const m = 40;
    if (plane.x < m) plane.x += (m - plane.x) * dt * 6;
    if (plane.x > W - m) plane.x -= (plane.x - (W - m)) * dt * 6;
    if (plane.y < m) plane.y += (m - plane.y) * dt * 6;
    if (plane.y > H - m) plane.y -= (plane.y - (H - m)) * dt * 6;

    // 비행운
    trail.forEach((t) => (t.x -= WORLD * dt));
    trail.push({ x: plane.x - Math.cos(plane.a) * 26, y: plane.y - Math.sin(plane.a) * 26 });
    if (trail.length > 46) trail.shift();

    // 링
    spawnT -= dt;
    if (spawnT <= 0) { spawnRing(); spawnT = rand(2.1, 2.8); }
    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i];
      g.x -= WORLD * dt;
      g.flash = Math.max(0, g.flash - dt * 2.2);
      if (!g.hit && Math.abs(plane.x - g.x) < 14 && Math.abs(plane.y - g.y) < g.r * 0.72) hit(g);
      if (g.x < -120) rings.splice(i, 1);
    }

    // 구름
    clouds.forEach((c) => {
      c.x -= WORLD * dt * [0.25, 0.55, 1.4][c.layer];
      if (c.x < -220 * c.s) Object.assign(c, makeCloud(W + rand(80, 260), c.layer));
    });

    // 속도선
    if (Math.random() < dt * 6) lines.push({ x: W + 20, y: rand(0, H), len: rand(60, 160), v: rand(700, 1100) });
    for (let i = lines.length - 1; i >= 0; i--) {
      lines[i].x -= lines[i].v * dt;
      if (lines[i].x + lines[i].len < 0) lines.splice(i, 1);
    }
  }

  /* ---------- 그리기 ---------- */
  function drawCloud(c) {
    // 모던 반투명 구름: 두꺼운 외곽선 대신 부드러운 하이라이트와 입체 그림자
    ctx.save();
    ctx.translate(c.x, c.y);
    const alpha = [0.58, 0.78, 0.88][c.layer];
    ctx.shadowColor = "rgba(18, 76, 140, 0.14)";
    ctx.shadowBlur = [14, 22, 30][c.layer];
    ctx.shadowOffsetY = [6, 10, 12][c.layer];
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    c.puffs.forEach((p) => {
      ctx.moveTo(p.dx + p.r, p.dy);
      ctx.arc(p.dx, p.dy, p.r, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = `rgba(176, 214, 252, ${alpha * 0.28})`;
    ctx.beginPath();
    c.puffs.forEach((p) => {
      ctx.moveTo(p.dx + p.r * 0.78, p.dy + p.r * 0.32);
      ctx.arc(p.dx, p.dy + p.r * 0.32, p.r * 0.78, 0, Math.PI);
    });
    ctx.fill();
    ctx.restore();
  }

  function ringHalf(g, front) {
    ctx.save();
    ctx.translate(g.x, g.y);
    const rx = g.r * 0.42, ry = g.r;
    ctx.beginPath();
    if (front) ctx.ellipse(0, 0, rx, ry, 0, Math.PI / 2, Math.PI * 1.5);
    else ctx.ellipse(0, 0, rx, ry, 0, -Math.PI / 2, Math.PI / 2);
    ctx.lineCap = "round";
    ctx.shadowColor = g.hit ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 114, 20, 0.36)";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 11;
    ctx.strokeStyle = g.hit ? "rgba(255, 255, 255, 0.75)" : C.signal;
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = g.hit ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 232, 204, 0.85)";
    ctx.stroke();
    ctx.restore();
  }

  function ringLabel(g) {
    const text = g.p.title;
    ctx.font = "700 13px GmarketSans, sans-serif";
    const w = ctx.measureText(text).width + 26;
    const h = 30;
    const x = g.x - w / 2, y = g.y + g.r + 14;
    ctx.save();
    ctx.globalAlpha = g.hit ? 0.5 : 1;
    ctx.shadowColor = "rgba(15, 34, 60, 0.14)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 999); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255, 255, 255, 0.9)"; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textBaseline = "middle"; ctx.textAlign = "center";
    ctx.fillText(text, g.x, y + h / 2 + 0.5);
    ctx.restore();
  }

  function drawPlane() {
    ctx.save();
    ctx.translate(plane.x, plane.y);
    ctx.rotate(plane.a);
    const bank = Math.max(-1, Math.min(1, plane.turn / TURN));
    ctx.scale(1.15, 1 - Math.abs(bank) * 0.35);
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(13, 48, 92, 0.24)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    // 동체 + 날개 (위에서 본 제트기 실루엣)
    ctx.beginPath();
    ctx.moveTo(34, 0);
    ctx.lineTo(16, -5); ctx.lineTo(2, -6);
    ctx.lineTo(-6, -26); ctx.lineTo(-14, -26); ctx.lineTo(-10, -6);
    ctx.lineTo(-22, -5); ctx.lineTo(-28, -14); ctx.lineTo(-33, -14); ctx.lineTo(-30, -3);
    ctx.lineTo(-30, 3); ctx.lineTo(-33, 14); ctx.lineTo(-28, 14); ctx.lineTo(-22, 5);
    ctx.lineTo(-10, 6); ctx.lineTo(-14, 26); ctx.lineTo(-6, 26); ctx.lineTo(2, 6);
    ctx.lineTo(16, 5); ctx.closePath();
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)"; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 1.6; ctx.strokeStyle = "rgba(21, 31, 46, 0.42)"; ctx.stroke();
    // 캐노피와 포인트 줄
    ctx.fillStyle = C.signal;
    ctx.beginPath(); ctx.ellipse(16, 0, 7, 3, 0, 0, 7); ctx.fill();
    ctx.fillRect(-12, -22, 4, 14); ctx.fillRect(-12, 8, 4, 14);
    ctx.restore();
  }

  function drawReticle(now) {
    const idle = now - lastInput > 3000;
    ctx.save();
    ctx.globalAlpha = idle ? 0.25 : 0.72;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)"; ctx.lineWidth = 1.75;
    ctx.beginPath(); ctx.arc(aim.x, aim.y, 15, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(21, 31, 46, 0.35)"; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(aim.x, aim.y, 16.5, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)"; ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(aim.x - 22, aim.y); ctx.lineTo(aim.x - 9, aim.y);
    ctx.moveTo(aim.x + 9, aim.y); ctx.lineTo(aim.x + 22, aim.y);
    ctx.moveTo(aim.x, aim.y - 22); ctx.lineTo(aim.x, aim.y - 9);
    ctx.moveTo(aim.x, aim.y + 9); ctx.lineTo(aim.x, aim.y + 22);
    ctx.stroke();
    // 기수 방향 표시
    const nx = plane.x + Math.cos(plane.a) * 90, ny = plane.y + Math.sin(plane.a) * 90;
    ctx.beginPath(); ctx.arc(nx, ny, 3.5, 0, 7); ctx.fillStyle = "rgba(255, 255, 255, 0.9)"; ctx.fill();
    ctx.restore();
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, W, H);

    clouds.filter((c) => c.layer < 2).forEach(drawCloud);

    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
    lines.forEach((l) => { ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x + l.len, l.y); ctx.stroke(); });

    rings.forEach((g) => ringHalf(g, false));

    // 비행운
    if (trail.length > 2) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 1; i < trail.length; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${(i / trail.length) * 0.85})`;
        ctx.lineWidth = 2 + (i / trail.length) * 6;
        ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
      }
    }

    drawPlane();
    rings.forEach((g) => ringHalf(g, true));
    rings.forEach((g) => {
      if (g.flash > 0) {
        ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * 0.42 + (1 - g.flash) * 40, g.r + (1 - g.flash) * 40, 0, 0, 7);
        ctx.strokeStyle = `rgba(255,255,255,${g.flash})`; ctx.lineWidth = 6; ctx.stroke();
      }
      ringLabel(g);
    });

    clouds.filter((c) => c.layer === 2).forEach(drawCloud);
    drawReticle(now);
  }

  /* ---------- 루프 ---------- */
  let last = performance.now(), visible = true, raf = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, now);
    draw(now);
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  const start = () => { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  new ResizeObserver(() => { resize(); if (reduce) staticFrame(); }).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; if (visible) start(); }).observe(cv);
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) start(); });

  // 동작 줄이기: 움직임 없이 한 장면만 그리고, 링은 눌러서 연다
  function staticFrame() {
    rings.length = 0;
    const n = Math.min(3, P.length);
    for (let i = 0; i < n; i++) rings.push({ x: W * (0.5 + i * 0.16), y: H * (0.45 + (i % 2) * 0.2), r: 56, p: P[i], hit: false, flash: 0 });
    plane.x = W * 0.3; plane.y = H * 0.6; plane.a = -0.2;
    draw(performance.now());
  }

  resize();
  if (reduce) staticFrame(); else { for (let i = 0; i < 2; i++) { spawnRing(); rings[i].x = W * (0.62 + i * 0.3); } start(); }
})();
