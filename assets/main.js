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

  // CREATORS（役職順）
  const cr = document.getElementById("creators");
  if (cr) {
    const order = S.roleOrder || [];
    const rank = (r) => { const i = order.indexOf(r); return i < 0 ? order.length : i; };
    const people = (S.creators || []).map((c, i) => ({ c, i }))
      .sort((a, b) => rank(a.c.role) - rank(b.c.role) || a.i - b.i).map((x) => x.c);
    cr.innerHTML = people.map((c) => {
      const initial = esc((c.name || "?").trim().charAt(0).toUpperCase());
      const avatar = c.image
        ? `<img class="avatar" src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;avatar&quot; aria-hidden=&quot;true&quot;>${initial}</div>'">`
        : `<div class="avatar" aria-hidden="true">${initial}</div>`;
      const bio = [].concat(c.bio || []).map((t) => `<p>${esc(t)}</p>`).join("");
      const hist = (c.history || []).length
        ? `<div class="history"><h4>〇主な活動履歴</h4>${c.history.map((h) => `<p><strong>${esc(h.date)}</strong>：${esc(h.text)}</p>`).join("")}</div>` : "";
      return `<article class="profile">
        ${avatar}
        <div>
          <p class="role">河越電鉄(KAWAGOE GROUP) ${esc(c.role)}</p>
          <h3>${esc(c.name)}${c.reading ? `（${esc(c.reading)}）` : ""}</h3>
          ${c.skills ? `<p class="skills">${esc(c.skills)}</p>` : ""}
          ${bio}${hist}
        </div>
      </article>`;
    }).join("");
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
        ${p.image ? `<img class="pcard-img" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()">` : `<div class="pcard-img pcard-noimg">${esc(p.name)}</div>`}
        <div class="pcard-body">
          <div class="pcard-head"><h3>${esc(p.name)}</h3>${p.status ? `<span class="status">${esc(p.status)}</span>` : ""}</div>
          ${p.text ? `<p>${esc(p.text)}</p>` : ""}
          <div class="ring" style="--p:${total}"><span>${total}<small>%</small></span></div>
          <ul class="bars">${items.map((it) => `<li><div class="bar-label"><span>${esc(it.label)}</span><span>${pct(it.percent)}%</span></div><div class="progress"><span style="width:${pct(it.percent)}%"></span></div></li>`).join("")}</ul>
        </div>
      </article>`;
    }).join("");
  }
})();
