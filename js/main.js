(() => {
  const P = window.PROJECTS || [];
  const T = window.TRACKS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ordered = [...P].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  const link = (p) => `project.html?id=${encodeURIComponent(p.id)}`;
  const tracks = (p) => p.tracks.map((t) => `<span data-track="${t}">${esc(T[t] || t)}</span>`).join("");
  const thumb = (p) =>
    p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy">` : `<span class="thumb-empty" aria-hidden="true"></span>`;
  const state = (p) =>
    (p.play ? `<span class="state state-play">플레이 가능</span>` : "") +
    (p.draft ? `<span class="state">작업 중</span>` : "");

  /* ---------- 첫 화면: 링 통과 패널 ---------- */
  const panel = $("[data-catch]");
  if (panel) {
    window.addEventListener("sky:hit", (e) => {
      const p = e.detail;
      $("[data-catch-tracks]", panel).innerHTML = tracks(p) + state(p);
      $("[data-catch-title]", panel).textContent = p.title;
      $("[data-catch-summary]", panel).textContent = p.summary;
      $("[data-catch-link]", panel).href = link(p);
      panel.hidden = false;
      panel.classList.remove("pop");
      void panel.offsetWidth;
      panel.classList.add("pop");
    });
    $("[data-catch-close]", panel).addEventListener("click", () => setTimeout(() => (panel.hidden = true), 180));
  }

  /* ---------- 작업 목록 ---------- */
  const tabs = $("[data-tabs]");
  const list = $("[data-grid]");
  if (list) {
    const q = new URLSearchParams(location.search).get("track");
    let current = T[q] ? q : "all";
    const opts = [["all", "전체"], ...Object.entries(T)];
    const count = (k) => (k === "all" ? P.length : P.filter((p) => p.tracks.includes(k)).length);

    tabs.innerHTML = opts
      .map(([k, label]) =>
        `<button type="button" role="tab" data-pick="${k}" data-track="${k}" data-sk="slash" aria-selected="${k === current}">${esc(label)}<small>${count(k)}</small></button>`)
      .join("");

    const render = () => {
      list.innerHTML = ordered
        .filter((p) => current === "all" || p.tracks.includes(current))
        .map((p) => `
          <li class="run" data-track="${p.tracks[0]}">
            <a href="${link(p)}" data-sk="impact">
              <div class="run-thumb">${thumb(p)}</div>
              <div class="run-main">
                <p class="run-tracks">${tracks(p)}${state(p)}</p>
                <h3>${esc(p.title)}</h3>
                <p class="run-summary">${esc(p.summary)}</p>
              </div>
              <dl class="run-meta">
                ${p.role ? `<div><dt>역할</dt><dd>${esc(p.role)}</dd></div>` : ""}
                ${p.tools?.length ? `<div><dt>도구</dt><dd>${esc(p.tools.join(", "))}</dd></div>` : ""}
              </dl>
            </a>
          </li>`)
        .join("");
    };

    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]");
      if (!b) return;
      current = b.dataset.pick;
      tabs.querySelectorAll("[data-pick]").forEach((x) => x.setAttribute("aria-selected", x === b));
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
      view.innerHTML = `
        <section class="detail-head"><h1>이 작업은 목록에 없어요</h1>
        <p class="detail-summary">주소가 바뀌었을 수 있어요. 작업 목록에서 다시 골라 주세요.</p>
        <p><a class="btn btn-signal" href="./#work" data-sk="smoke">작업 목록으로</a></p></section>`;
    } else {
      document.title = `${p.title} · 손영우 포트폴리오`;
      document.body.dataset.track = p.tracks[0];
      const meta = [["역할", p.role], ["도구", (p.tools || []).join(", ")], ["기간", p.period]].filter(([, v]) => v);

      view.innerHTML = `
        <section class="detail-head">
          <p class="run-tracks">${tracks(p)}${state(p)}</p>
          <h1>${esc(p.title)}</h1>
          <p class="detail-summary">${esc(p.summary)}</p>
          <dl class="detail-meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </section>
        ${p.play ? `
          <section class="stage play" data-play="${esc(p.play)}">
            <button class="btn btn-signal btn-big" type="button" data-sk="impact" data-sfx="시작!">브라우저에서 플레이</button>
            <p>PC 브라우저를 권장해요. 처음 불러올 때 시간이 조금 걸리고, 화면을 클릭하면 마우스가 게임에 잠깁니다.</p>
          </section>`
        : `<figure class="stage">${p.cover ? `<img src="${esc(p.cover)}" alt="">` : `<span class="stage-empty">스크린샷이나 플레이 영상이 들어갈 자리</span>`}</figure>`}
        <div class="detail-body">
          ${(p.sections || []).map((s) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>`).join("")}
        </div>
        ${p.gallery ? `<div class="gallery">${p.gallery.map((g) => `<a href="${esc(g)}" target="_blank" rel="noopener"><img src="${esc(g)}" alt="" loading="lazy"></a>`).join("")}</div>` : ""}
        <p class="detail-back"><a class="btn btn-ghost" href="./#work" data-sk="smoke" data-sfx="휙">다른 작업 보기</a></p>
      `;

      const play = $("[data-play]", view);
      if (play) {
        play.querySelector("button").addEventListener("click", () => {
          setTimeout(() => {
            play.innerHTML = `<iframe src="${esc(play.dataset.play)}" title="${esc(p.title)} 플레이" allow="fullscreen; autoplay; gamepad" allowfullscreen></iframe>`;
            const frame = play.querySelector("iframe");
            frame.focus();
            const tools = document.createElement("p");
            tools.className = "play-tools";
            tools.innerHTML = `<button class="btn btn-ghost" type="button" data-sk="impact">전체 화면으로 하기</button><span>게임 화면을 한 번 클릭해야 키보드가 먹어요. 우클릭 드래그로 시점 회전, 휠로 줌.</span>`;
            play.after(tools);
            tools.querySelector("button").addEventListener("click", () => frame.requestFullscreen?.());
          }, 350);
        });
      }
    }
  }

  /* ---------- 공통: 이펙트가 보이도록 이동을 살짝 늦춤 ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-sk]");
    if (!a) return;
    if (a.hasAttribute("data-top")) { e.preventDefault(); scrollTo({ top: 0, behavior: reduce() ? "auto" : "smooth" }); return; }
    if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    const href = a.getAttribute("href") || "";
    if (href.startsWith("#") || a.target === "_blank" || href.startsWith("mailto:")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduce()) return;
    e.preventDefault();
    setTimeout(() => (location.href = a.href), 260);
  });
})();
