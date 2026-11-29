(async () => {
  const $ = (s) => document.querySelector(s);
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//.test(u || "") ? u : "");

  /* ---------- 데이터 불러오기 (data/*.json — admin 페이지에서 수정) ---------- */
  const load = (p) => fetch(`${p}?v=${Date.now()}`, { cache: "no-store" }).then((r) => r.json());
  const [P, WORKS] = await Promise.all([load("data/profile.json"), load("data/works.json")]);

  // 종류 순서: Original → Collaboration → Shorts → 그 외. 같은 종류 안에서는 최신순
  const TYPE_ORDER = ["Original", "Collaboration", "Shorts"];
  const rank = (t) => (TYPE_ORDER.includes(t) ? TYPE_ORDER.indexOf(t) : TYPE_ORDER.length);
  const works = [...WORKS].sort((a, b) => rank(a.type) - rank(b.type) || b.release.localeCompare(a.release));
  const year = (w) => w.release.slice(0, 4);
  const fullTitle = (w) => (w.feat ? `${w.title} (feat. ${w.feat})` : w.title);
  const displayTitle = (w) => (w.artist && w.artist !== P.name ? `${w.artist} - ‘${fullTitle(w)}’` : fullTitle(w));
  const thumb = (w) => w.cover || (w.youtube ? `https://i.ytimg.com/vi/${w.youtube}/hqdefault.jpg` : "");
  const wide = (w) => w.wide || thumb(w);

  /* ---------- 프로필 ---------- */
  $("#p-photo").src = P.photo;
  $("#p-photo").alt = `${P.name} 프로필 사진`;
  $("#p-name").textContent = P.name;
  $("#p-roles").textContent = P.roles;
  $("#p-display").textContent = P.displayName || P.name;
  document.title = `${P.name} | ${(P.roles || "").split("·")[0].trim()}`;
  const links = { ...(P.links || {}), email: P.email ? `mailto:${P.email}` : "" };
  document.querySelectorAll(".socials [data-link]").forEach((a) => {
    const url = a.dataset.link === "email" ? links.email : safeUrl(links[a.dataset.link]);
    if (url) a.href = url;
    else a.remove();
  });
  const mail = $("#p-email");
  if (P.email) { mail.href = `mailto:${P.email}`; mail.textContent = P.email; }
  else mail.remove();
  const LABELS = { youtube: "YouTube", spotify: "Spotify", x: "X", instagram: "Instagram", linktree: "Linktree" };
  $("#contact-links").innerHTML = Object.entries(P.links || {})
    .filter(([, url]) => safeUrl(url))
    .map(([k, url]) => `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${esc(LABELS[k] || k)} ↗</a>`)
    .join("");

  /* ---------- 배경 모자이크 (Shorts 제외) ---------- */
  const covers = works.filter((w) => w.type !== "Shorts").map(thumb).filter(Boolean);
  if (covers.length)
    $("#mosaic").innerHTML = Array.from({ length: 40 }, (_, i) => `<div style="background-image:url('${esc(covers[i % covers.length])}')"></div>`).join("");

  /* ---------- Highlights ---------- */
  const hl = works.filter((w) => w.highlight);
  $("#hl-count").innerHTML = `<b>${hl.length}</b> SELECTED · ${works.length} TOTAL`;
  $("#highlights-grid").innerHTML = hl
    .map((w) => `
    <article class="hl-card" tabindex="0" data-id="${works.indexOf(w)}">
      <div class="hl-media">
        <img src="${esc(wide(w))}" alt="" loading="lazy">
        <div class="hl-credits">
          ${(w.credits || []).map(([n, r]) => `<p><b>${esc(n)}</b> <span>${esc(r)}</span></p>`).join("")}
        </div>
        ${w.youtube ? '<span class="play">▶</span>' : ""}
      </div>
      <h3>${esc(displayTitle(w))}${w.from ? ` <small>from ${esc(w.from)}</small>` : ""}</h3>
    </article>`)
    .join("");

  /* ---------- Works + 필터 ---------- */
  const state = { type: "Original", year: "All" }; // 처음 열었을 때 Original만 표시
  const types = ["All", ...TYPE_ORDER.filter((t) => works.some((w) => w.type === t)), ...new Set(works.map((w) => w.type).filter((t) => !TYPE_ORDER.includes(t)))];
  const years = ["All", ...new Set(works.map(year))];
  if (!types.includes(state.type)) state.type = "All";

  const renderChips = (el, list, key) => {
    el.innerHTML = list.map((v) => `<button class="chip${state[key] === v ? " on" : ""}" data-v="${esc(v)}">${esc(v)}</button>`).join("");
    el.onclick = (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      state[key] = b.dataset.v;
      renderChips(el, list, key);
      renderWorks();
    };
  };
  const renderWorks = () => {
    const list = works.filter((w) => (state.type === "All" || w.type === state.type) && (state.year === "All" || year(w) === state.year));
    $("#works-count").textContent = list.length;
    $("#empty").hidden = list.length > 0;
    $("#works-grid").innerHTML = list
      .map((w, i) => `
      <li class="work" tabindex="0" data-id="${works.indexOf(w)}" style="--d:${i * 40}ms">
        <div class="work-cover"><img src="${esc(thumb(w))}" alt="" loading="lazy"></div>
        <p class="work-title">${esc(displayTitle(w))}</p>
        <p class="work-meta mono dim">${year(w)} · ${esc(w.type)}${w.from ? ` · ${esc(w.from)}` : ""}</p>
      </li>`)
      .join("");
  };
  renderChips($("#type-chips"), types, "type");
  renderChips($("#year-chips"), years, "year");
  renderWorks();

  /* ---------- 플레이어 모달 ---------- */
  const modal = $("#modal");
  const open = (w) => {
    const yt = encodeURIComponent(w.youtube || ""), sp = encodeURIComponent(w.spotify || "");
    $("#modal-media").innerHTML = w.youtube
      ? `<div class="ratio${w.type === "Shorts" ? " vertical" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(w.title)}"></iframe></div>`
      : w.spotify
      ? `<iframe class="spotify" src="https://open.spotify.com/embed/track/${sp}?theme=0" allow="autoplay; clipboard-write; encrypted-media" loading="lazy" title="${esc(w.title)}"></iframe>`
      : `<img src="${esc(thumb(w))}" alt="">`;
    $("#modal-meta").textContent = `${w.release.replaceAll("-", ".")} · ${w.type}${w.from ? " · " + w.from : ""}`;
    $("#modal-title").textContent = displayTitle(w);
    $("#modal-credits").innerHTML = (w.credits || []).map(([n, r]) => `<li><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join("");
    const l = [];
    if (w.youtube) l.push(`<a href="https://www.youtube.com/watch?v=${yt}" target="_blank" rel="noopener">YouTube ↗</a>`);
    if (w.spotify) l.push(`<a href="https://open.spotify.com/track/${sp}" target="_blank" rel="noopener">Spotify ↗</a>`);
    $("#modal-links").innerHTML = l.join("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    modal.hidden = true;
    $("#modal-media").innerHTML = "";
    document.body.style.overflow = "";
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return close();
    const card = e.target.closest("[data-id]");
    if (card) open(works[+card.dataset.id]);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
    if (e.key === "Enter" && e.target.matches("[data-id]")) open(works[+e.target.dataset.id]);
  });

  /* ---------- 스크롤 등장 효과 ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))),
    { threshold: 0.15 }
  );
  const watch = () => document.querySelectorAll(".hl-card, .work").forEach((el) => io.observe(el));
  watch();
  new MutationObserver(watch).observe($("#works-grid"), { childList: true });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- 언어 (KO / EN / JA) ---------- */
  const UI = {
    ko: { empty: "조건에 맞는 작업물이 없어요.", top: "맨 위로 ↑" },
    en: { empty: "Nothing matches these filters.", top: "Back to top ↑" },
    ja: { empty: "条件に一致する作品がありません。", top: "トップへ戻る ↑" },
  };
  const I18N = {};
  for (const l of Object.keys(UI)) I18N[l] = { ...UI[l], ...((P.text && P.text[l]) || {}) };
  const setLang = (lang) => {
    if (!I18N[lang]) lang = "ko";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const t = I18N[lang][el.dataset.i18n] ?? I18N.ko[el.dataset.i18n];
      if (t != null) el.textContent = t;
    });
    document.querySelectorAll(".lang-switch button").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
    try { localStorage.setItem("lang", lang); } catch {}
  };
  document.querySelector(".lang-switch").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b) setLang(b.dataset.lang);
  });
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch {}
  const nav = (navigator.language || "ko").slice(0, 2);
  setLang(saved || (I18N[nav] ? nav : "ko"));
})();
