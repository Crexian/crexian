(() => {
  const P = window.PROJECTS || [];
  const T = window.TRACKS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // 대표작(featured)을 맨 앞으로
  const ordered = [...P].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  const frame = (p) =>
    p.cover
      ? `<img src="${esc(p.cover)}" alt="" loading="lazy">`
      : `<span class="frame-empty">스크린샷이나 영상이<br>들어갈 자리</span>`;

  const trackTags = (p) =>
    p.tracks.map((t) => `<span class="pencil" data-track="${t}">${esc(T[t] || t)}</span>`).join("");

  const link = (p) => `project.html?id=${encodeURIComponent(p.id)}`;

  /* ---------- 메인: 타임시트 + 탭 + 컷 목록 ---------- */
  const sheet = $("[data-sheet]");
  const tabs = $("[data-tabs]");
  const grid = $("[data-grid]");

  if (grid) {
    const params = new URLSearchParams(location.search);
    let current = T[params.get("track")] ? params.get("track") : "all";
    const list = [["all", "전체"], ...Object.entries(T)];
    const count = (k) => (k === "all" ? P.length : P.filter((p) => p.tracks.includes(k)).length);

    if (sheet) {
      sheet.innerHTML = list
        .map(([k, label]) => `
          <tr data-track="${k}">
            <th scope="row"><button type="button" data-pick="${k}" data-sk="slash">${esc(label)}</button></th>
            <td>${count(k)}</td>
          </tr>`)
        .join("");
    }

    tabs.innerHTML = list
      .map(([k, label]) =>
        `<button class="tab" type="button" role="tab" data-pick="${k}" data-track="${k}" data-sk="slash" aria-selected="${k === current}">${esc(label)}</button>`)
      .join("");

    const render = () => {
      const items = ordered.filter((p) => current === "all" || p.tracks.includes(current));
      grid.innerHTML = items
        .map((p, i) => `
          <a class="cut${p.featured && current === "all" ? " cut-wide" : ""}" href="${link(p)}" data-sk="impact" data-track="${p.tracks[0]}">
            <div class="cut-head">
              <span class="cut-no">컷 ${String(i + 1).padStart(2, "0")}</span>
              <span class="cut-tracks">${trackTags(p)}</span>
              ${p.play ? `<span class="cut-play">플레이 가능</span>` : ""}
              ${p.draft ? `<span class="cut-draft">작업 중</span>` : ""}
            </div>
            <div class="cut-frame">${frame(p)}</div>
            <div class="cut-body">
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.summary)}</p>
            </div>
            <dl class="cut-sheet">
              ${p.role ? `<div><dt>역할</dt><dd>${esc(p.role)}</dd></div>` : ""}
              ${p.tools?.length ? `<div><dt>도구</dt><dd>${esc(p.tools.join(", "))}</dd></div>` : ""}
            </dl>
          </a>`)
        .join("");
    };

    const pick = (k, scroll) => {
      current = k;
      document.querySelectorAll("[data-pick]").forEach((x) => {
        if (x.classList.contains("tab")) x.setAttribute("aria-selected", x.dataset.pick === k);
      });
      sheet?.querySelectorAll("tr").forEach((tr) => tr.classList.toggle("on", tr.dataset.track === k));
      const url = new URL(location);
      k === "all" ? url.searchParams.delete("track") : url.searchParams.set("track", k);
      history.replaceState(null, "", url);
      render();
      if (scroll) setTimeout(() => $("#work").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 220);
    };

    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]");
      if (b) pick(b.dataset.pick, !!b.closest("[data-sheet]"));
    });

    pick(current, false);
  }

  /* ---------- 상세 페이지 ---------- */
  const view = $("[data-project]");
  if (view) {
    const id = new URLSearchParams(location.search).get("id");
    const p = P.find((x) => x.id === id);
    if (!p) {
      view.innerHTML = `<section class="project-hero"><h1>이 작업은 목록에 없어요</h1><p class="lead">주소가 바뀌었을 수 있어요. 작업 목록에서 다시 골라 주세요.</p><p><a class="btn" href="./#work" data-sk="smoke">작업 목록으로</a></p></section>`;
    } else {
      document.title = `${p.title} · 손영우 포트폴리오`;
      document.body.dataset.track = p.tracks[0];
      const meta = [
        ["역할", p.role],
        ["도구", (p.tools || []).join(", ")],
        ["기간", p.period],
      ].filter(([, v]) => v);

      view.innerHTML = `
        <section class="project-hero">
          <div class="cut-tracks">${trackTags(p)}${p.draft ? `<span class="cut-draft">작업 중</span>` : ""}</div>
          <h1>${esc(p.title)}</h1>
          <p class="lead">${esc(p.summary)}</p>
          <dl class="meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </section>
        ${p.play ? `
          <section class="play cut-frame" data-play="${esc(p.play)}">
            <button class="btn btn-ink btn-big" type="button" data-sk="impact" data-sfx="시작!">브라우저에서 플레이</button>
            <p class="hint">PC 브라우저를 권장해요. 처음 불러올 때 시간이 조금 걸리고, 화면을 클릭하면 마우스가 게임에 잠깁니다.</p>
          </section>` : `<figure class="project-cover cut-frame">${frame(p)}</figure>`}
        <div class="project-body">
          ${(p.sections || []).map((s) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>`).join("")}
        </div>
        ${p.gallery ? `<div class="gallery">${p.gallery.map((g) => `<a href="${esc(g)}" target="_blank" rel="noopener"><img src="${esc(g)}" alt="" loading="lazy"></a>`).join("")}</div>` : ""}
      `;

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
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-sk]");
    if (!a) return;
    if (a.hasAttribute("data-top")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (a.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    const href = a.getAttribute("href") || "";
    if (href.startsWith("#") || a.target === "_blank" || href.startsWith("mailto:")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setTimeout(() => (location.href = a.href), 260);
  });
})();
