// ここは表示用のプログラムです。内容の編集は content.js で行ってください。
(function () {
  const S = typeof SITE !== "undefined" ? SITE : {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const TAGS = { "開発進捗": "dev", "車両": "car", "イベント": "event", "路線開発": "route", "Webサイト": "web" };

  // スマホ用メニュー
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  if (btn && nav) btn.addEventListener("click", () => btn.setAttribute("aria-expanded", nav.classList.toggle("open")));

  // 公式リンク
  const L = S.links || {};
  document.querySelectorAll("[data-link]").forEach((a) => {
    const url = L[a.dataset.link];
    if (url) a.href = url; else a.remove();
  });

  // NEWS
  const list = document.getElementById("news-list");
  if (list) {
    list.innerHTML = (S.news || []).map((n) => `
      <li class="news-card" data-tag="${esc(n.tag)}">
        <div class="news-meta"><time>${esc(n.date)}</time><span class="tag ${TAGS[n.tag] || "web"}">${esc(n.tag)}</span></div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.text)}</p>
      </li>`).join("") || "<li>お知らせはまだありません。</li>";

    const filters = document.getElementById("filters");
    const tags = [...new Set((S.news || []).map((n) => n.tag))];
    filters.innerHTML = ["すべて", ...tags].map((t, i) =>
      `<button data-filter="${i ? esc(t) : "all"}" aria-pressed="${i === 0}">${esc(t)}</button>`).join("");
    filters.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      list.querySelectorAll(".news-card").forEach((c) => {
        c.hidden = b.dataset.filter !== "all" && c.dataset.tag !== b.dataset.filter;
      });
    }));
  }

  // CREATORS：タブ → 一覧 → クリックで詳細
  const cr = document.getElementById("creators");
  if (cr) {
    const groups = S.groups || [];
    const people = S.creators || [];
    const SITES = [["x", "X（Twitter）"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["booth", "Booth"], ["discord", "Discord"]];
    const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
    const avatar = (c, cls) => {
      const initial = esc((c.name || "?").trim().charAt(0).toUpperCase());
      return c.image
        ? `<img class="${cls}" src="${esc(c.image)}" alt="" loading="lazy" data-fallback="${initial}">`
        : `<div class="${cls} noimg">${initial}</div>`;
    };
    const histText = (h) => {
      let t = esc(h.text);
      if (h.game) {
        const g = esc(h.game), u = safeUrl(h.gameUrl);
        const rep = u ? `<a class="game" href="${esc(u)}" target="_blank" rel="noopener">${g}</a>` : `<span class="game">${g}</span>`;
        t = t.includes(g) ? t.split(g).join(rep) : t + " " + rep;
      }
      return t;
    };

    const tabs = document.getElementById("creator-tabs");
    const used = groups.filter((g) => people.some((c) => c.group === g));
    const extra = [...new Set(people.map((c) => c.group).filter((g) => g && !groups.includes(g)))];
    const allGroups = [...used, ...extra];
    tabs.innerHTML = ["すべて", ...allGroups].map((g, i) =>
      `<button data-group="${i ? esc(g) : "all"}" aria-pressed="${i === 0}">${esc(g)}</button>`).join("");

    const rank = (g) => { const i = allGroups.indexOf(g); return i < 0 ? 999 : i; };
    const sorted = people.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c.group) - rank(b.c.group) || a.i - b.i);

    cr.innerHTML = sorted.map(({ c, i }) => `
      <button class="ccard" data-group="${esc(c.group)}" data-i="${i}">
        ${avatar(c, "ccard-avatar")}
        <span class="ccard-name">${esc(c.name)}${c.reading ? `<small>（${esc(c.reading)}）</small>` : ""}</span>
        <span class="ccard-role">${esc(c.group)}${c.role ? ` ・ ${esc(c.role)}` : ""}</span>
      </button>`).join("") || "<p>クリエイターはまだ登録されていません。</p>";

    tabs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      cr.querySelectorAll(".ccard").forEach((c) => { c.hidden = b.dataset.group !== "all" && c.dataset.group !== b.dataset.group; });
    }));

    const dlg = document.getElementById("creator-dialog");
    const body = dlg.querySelector(".cd-body");
    const open = (i, push) => {
      const c = people[i]; if (!c) return;
      const sites = SITES.map(([k, label]) => [safeUrl((c.sites || {})[k]), label]).filter(([u]) => u);
      const acc = safeUrl(c.account);
      body.innerHTML = `
        <h2 class="cd-name">${esc(c.name)}${c.reading ? `(${esc(c.reading)})` : ""}</h2>
        ${avatar(c, "cd-avatar")}
        ${c.skills ? `<p class="cd-skills">${esc(c.skills)}</p>` : ""}
        <p class="cd-role">河越電鉄(KAWAGOE GROUP)${esc(c.role || c.group || "")}</p>
        <div class="cd-bio">${[].concat(c.bio || []).map((t) => `<p>${esc(t)}</p>`).join("")}</div>
        ${(c.history || []).length ? `<hr><h3>〇主な活動履歴</h3>
          <dl class="cd-history">${c.history.map((h) => `<dt>${esc(h.date)}</dt><dd>：${histText(h)}</dd>`).join("")}</dl>` : ""}
        ${acc ? `<a class="pill pill-wide" href="${esc(acc)}" target="_blank" rel="noopener">外部アカウントリンク</a>` : ""}
        ${sites.length ? `<hr><h3>〇活動サイト</h3>
          <div class="cd-sites">${sites.map(([u, l]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("")}</div>` : ""}`;
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
      if (push) history.replaceState(null, "", "#" + encodeURIComponent(c.name));
    };
    const close = () => { dlg.close(); };
    dlg.addEventListener("close", () => { if (location.hash) history.replaceState(null, "", location.pathname); });
    dlg.querySelector(".cd-close").addEventListener("click", close);
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    cr.querySelectorAll(".ccard").forEach((b) => b.addEventListener("click", () => open(+b.dataset.i, true)));

    // URLの # で直接開ける（例: creators.html#Reo._.da）
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) { const i = people.findIndex((c) => c.name === h); if (i >= 0) open(i, false); }
  }

  // ROUTE / PROGRESS
  const prog = document.getElementById("progress");
  if (prog) {
    const pct = (v) => Math.max(0, Math.min(100, Number(v) || 0));
    const color = (c) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : "#00775a");
    prog.innerHTML = (S.progress || []).map((p) => {
      const items = p.items && p.items.length ? p.items : [{ label: "進捗", percent: p.percent }];
      const total = Math.round(items.reduce((a, it) => a + pct(it.percent), 0) / items.length);
      const col = color(p.color);
      return `<article class="pcard" style="--c:${col}">
        ${p.image ? `<img class="pcard-img" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" data-remove="1">` : `<div class="pcard-img pcard-noimg">${esc(p.name)}</div>`}
        <div class="pcard-body">
          <div class="pcard-head"><h3>${esc(p.name)}</h3>${p.status ? `<span class="status">${esc(p.status)}</span>` : ""}</div>
          ${p.text ? `<p>${esc(p.text)}</p>` : ""}
          <div class="ring" style="--p:${total}"><span>${total}<small>%</small></span></div>
          <ul class="bars">${items.map((it) => `<li><div class="bar-label"><span>${esc(it.label)}</span><span>${pct(it.percent)}%</span></div><div class="progress"><span style="width:${pct(it.percent)}%"></span></div></li>`).join("")}</ul>
        </div>
      </article>`;
    }).join("");
  }

  // 画像が読めないときの代替表示（インラインの onerror は CSP で禁止のため、ここで処理）
  document.addEventListener("error", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLImageElement)) return;
    if (el.dataset.fallback) {
      const d = document.createElement("div");
      d.className = el.className + " noimg";
      d.textContent = el.dataset.fallback;
      el.replaceWith(d);
    } else if (el.dataset.remove) el.remove();
  }, true);
})();
