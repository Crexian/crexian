/*
 * sakuga.js — 애니메이션 작화 느낌으로 반응하는 버튼 효과 (의존성 없음)
 *
 * 사용법:
 *   <button data-sk="impact" data-sfx="쾅!">텍스트</button>
 *   data-sk  : impact | slash | smoke | splash  (생략하면 눌림·튕김만)
 *   data-sfx : 효과음 글자 (생략하면 글자 없음)
 *
 * 색은 CSS 변수로 바꿉니다: --sk-ink(외곽선), --sk-accent(강조), --sk-paper(밝은 면)
 * 사용자가 '동작 줄이기'를 켜 두면 이펙트는 모두 꺼지고 기본 눌림 표시만 남습니다.
 */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const css = (name, fallback) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

  /* ---------- 스프링: 눌렸다가 튕겨 나오는 키프레임 생성 ---------- */
  function springFrames(from, { stiffness = 520, damping = 13 } = {}) {
    const frames = [];
    let x = from, v = 0;
    const dt = 1 / 60;
    for (let i = 0; i < 90; i++) {
      const a = -stiffness * (x - 1) - damping * v;
      v += a * dt;
      x += v * dt;
      // 가로로 늘어나면 세로는 줄어드는 squash & stretch
      frames.push({ transform: `scale(${(2 - x).toFixed(4)}, ${x.toFixed(4)})` });
      if (i > 10 && Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) break;
    }
    frames.push({ transform: "scale(1, 1)" });
    return frames;
  }

  function press(el) {
    if (reduce.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [{ transform: "scale(1,1)" }, { transform: "scale(1.08, 0.86)" }],
      { duration: 70, easing: "ease-out", fill: "forwards" }
    );
  }

  function release(el) {
    if (reduce.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    const frames = springFrames(0.82);
    el.animate(frames, { duration: frames.length * (1000 / 60), easing: "linear" });
  }

  function shake(el, power = 5) {
    if (reduce.matches) return;
    const k = [];
    for (let i = 0; i < 6; i++) {
      const p = power * (1 - i / 6);
      k.push({ translate: `${(Math.random() - 0.5) * p * 2}px ${(Math.random() - 0.5) * p * 2}px` });
    }
    k.push({ translate: "0 0" });
    el.animate(k, { duration: 180, easing: "steps(7)", composite: "add" });
  }

  /* ---------- 오버레이 캔버스 (페이지 전체에 하나) ---------- */
  let canvas, ctx, dpr = 1, running = false;
  const fx = [];

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "sk-overlay";
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed", inset: "0", width: "100vw", height: "100vh",
      pointerEvents: "none", zIndex: "9999",
    });
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    addEventListener("resize", resize);
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }

  function loop(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      const t = (now - f.start) / f.life;
      if (t >= 1) { fx.splice(i, 1); continue; }
      if (t >= 0) f.draw(ctx, t, f);
    }
    if (fx.length) requestAnimationFrame(loop);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function add(life, draw, delay = 0, data = {}) {
    fx.push({ start: performance.now() + delay, life, draw, ...data });
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- 이펙트 종류 ---------- */
  const effects = {
    impact(x, y, c) {
      // 번쩍이는 별 모양 충격
      add(220, (g, t) => {
        const r = 18 + easeOut(t) * 34;
        g.save();
        g.translate(x, y);
        g.rotate(0.3);
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const rr = i % 2 ? r * 0.45 : r;
          const a = (i / 16) * Math.PI * 2;
          g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        g.closePath();
        g.globalAlpha = 1 - t;
        g.fillStyle = c.accent;
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = c.ink;
        g.stroke();
        g.restore();
      });
      // 퍼지는 링
      add(380, (g, t) => {
        g.beginPath();
        g.arc(x, y, 20 + easeOut(t) * 70, 0, Math.PI * 2);
        g.lineWidth = 6 * (1 - t);
        g.strokeStyle = c.ink;
        g.stroke();
      });
      // 집중선
      const lines = Array.from({ length: 14 }, () => ({ a: rand(0, Math.PI * 2), len: rand(30, 70) }));
      add(300, (g, t) => {
        g.lineCap = "round";
        g.strokeStyle = c.ink;
        lines.forEach(({ a, len }) => {
          const r0 = 30 + easeOut(t) * 50;
          g.lineWidth = 3 * (1 - t);
          g.beginPath();
          g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
          g.lineTo(x + Math.cos(a) * (r0 + len * (1 - t)), y + Math.sin(a) * (r0 + len * (1 - t)));
          g.stroke();
        });
      });
    },

    slash(x, y, c, rect) {
      const w = Math.max(rect.width, 120) * 0.75;
      const ang = -0.45;
      add(320, (g, t) => {
        const grow = easeOut(Math.min(t * 2.2, 1));
        const fade = t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55;
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.globalAlpha = fade;
        // 초승달 모양 베기 궤적
        g.beginPath();
        const L = w * grow;
        g.moveTo(-w / 2, 0);
        g.quadraticCurveTo(-w / 2 + L / 2, -34, -w / 2 + L, 0);
        g.quadraticCurveTo(-w / 2 + L / 2, -10, -w / 2, 0);
        g.fillStyle = c.paper;
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = c.ink;
        g.stroke();
        g.restore();
      });
      // 불꽃 파편
      const sparks = Array.from({ length: 8 }, () => ({ a: ang + rand(-0.6, 0.6) - Math.PI / 2 * (Math.random() < 0.5 ? 0 : 2), v: rand(60, 140) }));
      add(360, (g, t) => {
        g.strokeStyle = c.accent;
        g.lineWidth = 2.5;
        sparks.forEach(({ a, v }) => {
          const d = easeOut(t) * v;
          g.globalAlpha = 1 - t;
          g.beginPath();
          g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
          g.lineTo(x + Math.cos(a) * (d + 10), y + Math.sin(a) * (d + 10));
          g.stroke();
        });
        g.globalAlpha = 1;
      }, 60);
    },

    smoke(x, y, c) {
      for (let i = 0; i < 7; i++) {
        const a = rand(Math.PI * 0.9, Math.PI * 2.1);
        const dist = rand(24, 60);
        const r = rand(10, 18);
        add(rand(480, 640), (g, t) => {
          const e = easeOut(t);
          const px = x + Math.cos(a) * dist * e;
          const py = y + Math.sin(a) * dist * e - e * 18;
          const rr = r * (0.6 + e * 0.9) * (1 - t * 0.35);
          g.globalAlpha = 1 - t * t;
          g.beginPath();
          g.arc(px, py, rr, 0, Math.PI * 2);
          g.fillStyle = c.paper;
          g.fill();
          g.lineWidth = 2.5;
          g.strokeStyle = c.ink;
          g.stroke();
          g.globalAlpha = 1;
        }, i * 18);
      }
    },

    splash(x, y, c) {
      for (let i = 0; i < 12; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const v = rand(140, 260);
        const s = rand(4, 7);
        add(650, (g, t) => {
          const tt = t * 0.65;
          const px = x + Math.cos(a) * v * tt;
          const py = y + Math.sin(a) * v * tt + 520 * tt * tt;
          const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1040 * tt;
          g.save();
          g.translate(px, py);
          g.rotate(Math.atan2(vy, vx) - Math.PI / 2);
          g.globalAlpha = 1 - t;
          // 물방울(꼬리 달린 원)
          g.beginPath();
          g.arc(0, 0, s, 0, Math.PI);
          g.lineTo(0, -s * 2.6);
          g.closePath();
          g.fillStyle = c.accent;
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = c.ink;
          g.stroke();
          g.restore();
        });
      }
    },
  };

  /* ---------- 효과음 글자 ---------- */
  function sfx(text, x, y, c) {
    const rot = rand(-0.22, -0.08);
    const dx = rand(18, 34) * (Math.random() < 0.5 ? -1 : 1);
    add(620, (g, t) => {
      const pop = t < 0.18 ? easeOut(t / 0.18) * 1.35 : 1.35 - Math.min((t - 0.18) / 0.12, 1) * 0.35;
      g.save();
      g.translate(x + dx, y - 38 - t * 26);
      g.rotate(rot);
      g.scale(pop, pop);
      g.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
      g.font = `400 30px ${c.font}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = 7;
      g.strokeStyle = c.ink;
      g.strokeText(text, 0, 0);
      g.fillStyle = c.accent;
      g.fillText(text, 0, 0);
      g.restore();
    }, 30);
  }

  /* ---------- 연결 ---------- */
  function colors() {
    return {
      ink: css("--sk-ink", "#14161c"),
      accent: css("--sk-accent", "#ff4d2e"),
      paper: css("--sk-paper", "#ffffff"),
      font: css("--sk-font", "'Black Han Sans', sans-serif"),
    };
  }

  function fire(el, x, y) {
    if (reduce.matches) return;
    ensureCanvas();
    const rect = el.getBoundingClientRect();
    const kind = el.dataset.sk;
    const c = colors();
    if (effects[kind]) effects[kind](x, y, c, rect);
    if (kind === "impact") shake(el, 6);
    if (el.dataset.sfx) sfx(el.dataset.sfx, x, y, c);
  }

  const target = (e) => e.target.closest && e.target.closest("[data-sk]");

  document.addEventListener("pointerdown", (e) => {
    const el = target(e);
    if (!el || el.disabled) return;
    press(el);
  });

  document.addEventListener("pointerup", (e) => {
    const el = target(e);
    if (!el || el.disabled) return;
    release(el);
    fire(el, e.clientX, e.clientY);
  });

  document.addEventListener("pointercancel", (e) => {
    const el = target(e);
    if (el) release(el);
  });

  // 키보드(Enter/Space)로 눌러도 버튼 가운데에서 이펙트
  document.addEventListener("keydown", (e) => {
    if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    const el = target(e);
    if (!el) return;
    press(el);
    const r = el.getBoundingClientRect();
    setTimeout(() => { release(el); fire(el, r.left + r.width / 2, r.top + r.height / 2); }, 70);
  });

  // 다른 스크립트에서 직접 부를 수 있게
  window.Sakuga = { fire, effects: Object.keys(effects) };
})();
