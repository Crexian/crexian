(() => {
  const P = window.PROJECTS || [];
  const T = window.TRACKS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cover = (p) =>
    p.cover
      ? `<img src="${esc(p.cover)}" alt="" loading="lazy">`
      : `<div class="cover-empty" aria-hidden="true">${esc(p.title.slice(0, 1))}</div>`;

  const badges = (p) =>
    p.tracks.map((t) => `<span class="tag">${esc(T[t] || t)}</span>`).join("") +
    (p.play ? `<span class="tag tag-play">▶ 플레이 가능</span>` : "") +
    (p.draft ? `<span class="tag tag-draft">준비 중</span>` : "");

  const link = (p) => `project.html?id=${encodeURIComponent(p.id)}`;

  /* ---------- 메인: 대표작 ---------- */
  const featured = $("[data-featured]");
  if (featured) {
    const f = P.find((p) => p.featured) || P[0];
    if (f) {
      featured.href = link(f);
      featured.innerHTML = `
        <div class="card-cover">${cover(f)}</div>
        <div class="card-body">
          <p class="eyebrow">대표 작업</p>
          <h3>${esc(f.title)}</h3>
          <p>${esc(f.summary)}</p>
          <div class="tags">${badges(f)}</div>
        </div>`;
    }
  }

  /* ---------- 메인: 분야 탭 + 그리드 ---------- */
  const tabs = $("[data-tabs]");
  const grid = $("[data-grid]");
  if (tabs && grid) {
    const params = new URLSearchParams(location.search);
    let current = T[params.get("track")] ? params.get("track") : "all";

    const list = [["all", "전체"], ...Object.entries(T)];
    tabs.innerHTML = list
      .map(([k, label]) =>
        `<button class="tab" role="tab" data-track="${k}" data-sk="slash" aria-selected="${k === current}">${esc(label)}</button>`)
      .join("");

    const render = () => {
      const items = P.filter((p) => current === "all" || p.tracks.includes(current));
      grid.innerHTML = items
        .map((p, i) => `
          <a class="card" href="${link(p)}" data-sk="impact" style="--i:${i}">
            <div class="card-cover">${cover(p)}</div>
            <div class="card-body">
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.summary)}</p>
              <div class="tags">${badges(p)}</div>
            </div>
          </a>`)
        .join("");
    };

    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-track]");
      if (!b) return;
      current = b.dataset.track;
      tabs.querySelectorAll("[data-track]").forEach((x) => x.setAttribute("aria-selected", x === b));
      const url = new URL(location);
      current === "all" ? url.searchParams.delete("track") : url.searchParams.set("track", current);
      history.replaceState(null, "", url);
      render();
    });

    render();
  }

  /* ---------- 상세 페이지 ---------- */
  const view = $("[data-project]");
  if (view) {
    const id = new URLSearchParams(location.search).get("id");
    const p = P.find((x) => x.id === id);
    if (!p) {
      view.innerHTML = `<section class="section"><h1>작업을 찾을 수 없어요</h1><p><a class="btn" href="./#work" data-sk="smoke">작업 목록으로</a></p></section>`;
    } else {
      document.title = `${p.title} · Crexian`;
      const meta = [
        ["역할", p.role],
        ["도구", (p.tools || []).join(", ")],
        ["기간", p.period],
      ].filter(([, v]) => v);

      view.innerHTML = `
        <section class="project-hero">
          <div class="tags">${badges(p)}</div>
          <h1>${esc(p.title)}</h1>
          <p class="lead">${esc(p.summary)}</p>
          <dl class="meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </section>
        ${p.play ? `
          <section class="play" data-play="${esc(p.play)}">
            <button class="btn btn-primary btn-big" data-sk="impact" data-sfx="시작!">▶ 브라우저에서 플레이</button>
            <p class="hint">PC 브라우저 권장 · 로딩에 시간이 걸릴 수 있어요 · 화면을 클릭하면 마우스 조작이 잠깁니다</p>
          </section>` : p.cover ? `<figure class="project-cover">${cover(p)}</figure>` : ""}
        <div class="project-body">
          ${(p.sections || []).map((s) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>`).join("")}
        </div>
        ${p.gallery ? `<div class="gallery">${p.gallery.map((g) => `<a href="${esc(g)}" target="_blank" rel="noopener"><img src="${esc(g)}" alt="" loading="lazy"></a>`).join("")}</div>` : ""}
      `;

      // 플레이 버튼을 눌렀을 때만 유니티 빌드를 불러와서 첫 로딩을 가볍게
      const play = $("[data-play]", view);
      if (play) {
        play.querySelector("button").addEventListener("click", () => {
          setTimeout(() => {
            play.innerHTML = `<iframe src="${esc(play.dataset.play)}" title="${esc(p.title)} 플레이" allow="fullscreen; autoplay; gamepad" allowfullscreen></iframe>`;
          }, 350);
        });
      }
    }
  }

  /* ---------- 공통 ---------- */
  // 다른 페이지로 가는 링크는 이펙트가 보이도록 잠깐 기다렸다가 이동
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-sk]");
    if (!a) return;
    if (a.hasAttribute("data-top")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    const href = a.getAttribute("href") || "";
    const samePageHash = href.startsWith("#");
    if (samePageHash || a.target === "_blank" || href.startsWith("mailto:")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setTimeout(() => (location.href = a.href), 260);
  });
})();
