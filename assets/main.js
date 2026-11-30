// ここは表示用のプログラムです。内容の編集は content.js で行ってください。
(function () {
  const S = typeof SITE !== "undefined" ? SITE : {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const TAGS = { "開発進捗": "dev", "車両": "car", "イベント": "event", "路線開発": "route", "Webサイト": "web" };

  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
  // ===== Discord 風の書き方（Markdown）=====
  // 行ごと: "# 大見出し" "## 中見出し" "### 小見出し" "-# 小さい文字" "> 引用" "- リスト"
  // 文中  : **太字** *斜体* __下線__ ~~取り消し線~~ `コード` ||ネタバレ|| [文字](リンク)
  const mdInline = (e) => e   // e は esc 済みの文字
    .replace(/`([^`\n]+)`/g, "<code>$1</code>")
    .replace(/\|\|(.+?)\|\|/g, '<span class="spoiler" tabindex="0">$1</span>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<u>$1</u>")
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    .replace(/(^|[^*])\*(?![\s*])(.+?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/(^|[^_\w])_(?![\s_])(.+?)_(?![\w_])/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s"<>]+)\)/g, (m, txt, url) =>
      /^(https?:\/\/|[\w./-]+\.html(#[\w%.-]*)?$)/.test(url)
        ? `<a class="inline-link" href="${url}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ""}>${txt}</a>` : m);
  const md = (t) => {
    const out = []; let para = [], list = [], quote = [];
    const flush = () => {
      if (para.length) out.push(`<p>${para.join("<br>")}</p>`);
      if (list.length) out.push(`<ul>${list.map((x) => `<li>${x}</li>`).join("")}</ul>`);
      if (quote.length) out.push(`<blockquote>${quote.join("<br>")}</blockquote>`);
      para = []; list = []; quote = [];
    };
    String(t ?? "").split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();   // content.js の中で字下げして書いても認識できるように
      let m;
      if (!line.trim()) return flush();
      if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flush(); out.push(`<p class="md-h${m[1].length}">${mdInline(esc(m[2]))}</p>`); }
      else if ((m = line.match(/^-#\s+(.*)$/))) { flush(); out.push(`<p class="md-small">${mdInline(esc(m[1]))}</p>`); }
      else if ((m = line.match(/^>\s?(.*)$/))) { if (!quote.length) { const l = list, p = para; para = []; list = []; flush(); para = p; list = l; flush(); } quote.push(mdInline(esc(m[1]))); }
      else if ((m = line.match(/^[-*]\s+(.*)$/))) { if (!list.length) { const q = quote; quote = []; flush(); quote = q; flush(); } list.push(mdInline(esc(m[1]))); }
      else { if (quote.length || list.length) flush(); para.push(mdInline(esc(line))); }
    });
    flush();
    return out.join("");
  };
  // 一覧の紹介文用：記号を取った文字だけ
  const mdPlain = (t) => String(t ?? "").replace(/^(#{1,3}|-#|>|[-*])\s+/gm, "").replace(/(\*\*|__|~~|\|\||`)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s*\n\s*/g, " ");
  document.addEventListener("click", (e) => { const sp = e.target.closest && e.target.closest(".spoiler"); if (sp) sp.classList.toggle("revealed"); });

  // 映像: YouTube のURL → 埋め込み / mp4・webm → video タグ
  const mediaHtml = (url, title) => {
    const u = String(url || "").trim();
    if (!u) return "";
    const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    if (yt) return `<div class="media"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${esc(title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    if (/\.(mp4|webm|mov)(\?|$)/i.test(u) && !/^[a-z]+:/i.test(u.replace(/^https?:/i, "")) ) return `<div class="media"><video src="${esc(u)}" controls preload="metadata" playsinline></video></div>`;
    return "";
  };
  const zoomImg = (src, alt, cls) => `<img class="${cls} zoomable" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" data-zoom="${esc(src)}" tabindex="0">`;

  // 画像タップで拡大（ライトボックス）
  const lb = document.createElement("dialog");
  lb.className = "lightbox";
  lb.innerHTML = '<button class="lb-close" aria-label="閉じる">×</button><img alt="">';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector("img");
  const closeLb = () => lb.close();
  lb.addEventListener("click", closeLb);
  document.addEventListener("click", (e) => {
    const z = e.target.closest && e.target.closest("[data-zoom]");
    if (!z) return;
    e.preventDefault(); e.stopPropagation();
    lbImg.src = z.dataset.zoom; lbImg.alt = z.alt || "";
    lb.showModal();
  }, true);
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-zoom]")) { e.preventDefault(); e.target.click(); }
  });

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

  // NEWS：ホームは最新の数件だけ、ROUTE/PROGRESS ページは過去ぶんも全部
  const renderNews = (listId, filtersId, limit) => {
    const list = document.getElementById(listId);
    if (!list) return;
    const all = S.news || [];
    const shown = limit ? all.slice(0, limit) : all;
    list.innerHTML = shown.map((n) => `
      <li class="news-card" data-tag="${esc(n.tag)}">
        <div class="news-meta"><time>${esc(n.date)}</time><span class="tag ${TAGS[n.tag] || "web"}">${esc(n.tag)}</span></div>
        <h3>${esc(n.title)}</h3>
        <div class="md">${md(n.text)}</div>
      </li>`).join("") || "<li>お知らせはまだありません。</li>";
    if (limit && all.length > limit) {
      const more = document.getElementById("news-more");
      if (more) more.hidden = false;
    }
    const filters = document.getElementById(filtersId);
    if (!filters) return;
    const tags = [...new Set(shown.map((n) => n.tag))];
    filters.innerHTML = ["すべて", ...tags].map((t, i) =>
      `<button data-filter="${i ? esc(t) : "all"}" aria-pressed="${i === 0}">${esc(t)}</button>`).join("");
    filters.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      list.querySelectorAll(".news-card").forEach((c) => {
        c.hidden = b.dataset.filter !== "all" && c.dataset.tag !== b.dataset.filter;
      });
    }));
  };
  renderNews("news-list", "filters", Number(S.newsLimit) || 3);
  renderNews("news-list-all", "filters-all", 0);

  // CREATORS：タブ + 名前の一覧 → 名前をクリックで詳細画面（デザイン CREATERS）
  const cr = document.getElementById("creators");
  if (cr) {
    const groups = S.groups || [];
    const people = S.creators || [];
    const ICON = {
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM12 16a4 4 0 110-8 4 4 0 010 8zm6.4-11.8a1.4 1.4 0 100 2.9 1.4 1.4 0 000-2.9z"/></svg>',
      youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6z"/></svg>',
      discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a13 13 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4a13 13 0 0 1-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.9-9.7-3.6-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>',
      booth: "",
      roblox: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 1 1 18.8 18.8 23 23 5.2zm8.5 14.6-5.3-1.3 1.3-5.3 5.3 1.3z"/></svg>',
    };
    const SITES = [["x", "X (Twitter)"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["booth", "BOOTH"], ["discord", "Discord"]];
    const avatar = (c, cls) => {
      const initial = esc((c.name || "?").trim().charAt(0).toUpperCase());
      return c.image
        ? `<img class="${cls} zoomable" src="${esc(c.image)}" alt="${esc(c.name)}" width="200" height="200" loading="lazy" data-fallback="${initial}" data-zoom="${esc(c.image)}" tabindex="0">`
        : `<div class="${cls} noimg">${initial}</div>`;
    };
    const histText = (h) => {
      let t = esc(h.text);   // 最後に mdInline をかける（下の return）
      if (h.game) {
        const g = esc(h.game), u = safeUrl(h.gameUrl);
        const rep = u ? `<a class="game" href="${esc(u)}" target="_blank" rel="noopener">${g}</a>` : `<span class="game">${g}</span>`;
        t = t.includes(g) ? t.split(g).join(rep) : t + " " + rep;
      }
      return mdInline(t);
    };

    const tabs = document.getElementById("creator-tabs");
    const detail = document.getElementById("creator-detail");
    const used = groups.filter((g) => people.some((c) => c.group === g));
    const extra = [...new Set(people.map((c) => c.group).filter((g) => g && !groups.includes(g)))];
    const allGroups = [...used, ...extra];
    tabs.innerHTML = ["すべて", ...allGroups].map((g, i) =>
      `<button data-group="${i ? esc(g) : "all"}" aria-pressed="${i === 0}">${esc(g)}</button>`).join("");

    const rank = (g) => { const i = allGroups.indexOf(g); return i < 0 ? 999 : i; };
    const sorted = people.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c.group) - rank(b.c.group) || a.i - b.i);

    // 名前の一覧（写真の横に名前と紹介。クリックで詳細）
    cr.innerHTML = sorted.map(({ c, i }) => `
      <button class="cname${c.font === "pixel" ? " font-pixel" : ""}" data-group="${esc(c.group)}" data-i="${i}">
        ${avatar(c, "cname-avatar")}
        <span class="cname-text">
          <span class="cname-role">${esc(c.role || c.group || "")}</span>
          <span class="cname-name">${esc(c.name)}${c.reading ? `<small>（${esc(c.reading)}）</small>` : ""}</span>
          ${c.skills ? `<span class="cname-skills">${esc(c.skills)}</span>` : ""}
          ${[].concat(c.bio || [])[0] ? `<span class="cname-bio">${esc(mdPlain([].concat(c.bio)[0]))}</span>` : ""}
          <span class="cname-go">詳しく見る ›</span>
        </span>
      </button>`).join("") || "<p>クリエイターはまだ登録されていません。</p>";

    const showList = (group) => {
      detail.hidden = true; detail.innerHTML = ""; cr.hidden = false;
      tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.group === group));
      cr.querySelectorAll(".cname").forEach((c) => { c.hidden = group !== "all" && c.dataset.group !== group; });
      if (location.hash) history.replaceState(null, "", location.pathname);
    };
    tabs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => showList(b.dataset.group)));

    // 詳細画面
    const open = (i, push) => {
      const c = people[i]; if (!c) return;
      const links = { ...(c.sites || {}), roblox: c.account };   // Roblox は account の欄から
      const sites = [["roblox", "Roblox"], ...SITES].map(([k, label]) => ({ k, label, u: safeUrl(links[k]) })).filter((x) => x.u);
      tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.group === c.group));
      cr.hidden = true; detail.hidden = false;
      detail.className = c.font === "pixel" ? "font-pixel" : "";
      detail.innerHTML = `
        <h2 class="cd-name">${esc(c.name)}${c.reading ? `(${esc(c.reading)})` : ""}</h2>
        ${avatar(c, "cd-avatar")}
        ${c.skills ? `<p class="cd-skills">${esc(c.skills)}</p>` : ""}
        <p class="cd-role">${esc(c.role || c.group || "")}</p>
        <div class="cd-bio md">${[].concat(c.bio || []).map((t) => md(t)).join("")}</div>
        ${(c.history || []).length ? `<hr><h3>〇主な活動履歴</h3>
          <dl class="cd-history">${c.history.map((h) => `<dt>${esc(h.date)}</dt><dd>：${histText(h)}</dd>`).join("")}</dl>` : ""}
        ${sites.length ? `<hr><h3>〇アカウント・リンク</h3>
          <div class="cd-sites">${sites.map((x) => `<a class="pill pill-${x.k}" href="${esc(x.u)}" target="_blank" rel="noopener">${ICON[x.k] || ""}${esc(x.label)}</a>`).join("")}</div>` : ""}
        <button class="cd-back" type="button">‹ 一覧にもどる</button>`;
      detail.querySelector(".cd-back").addEventListener("click", () => showList("all"));
      if (push) history.replaceState(null, "", "#" + encodeURIComponent(c.name));
      window.scrollTo({ top: document.querySelector(".section").offsetTop - 60, behavior: "smooth" });
    };
    cr.querySelectorAll(".cname").forEach((b) => b.addEventListener("click", () => open(+b.dataset.i, true)));

    // URLの # で直接開ける（例: creators.html#Reo._.da）
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) { const i = people.findIndex((c) => c.name === h); if (i >= 0) open(i, false); }
  }

  // 路線図：駅をクリックでその駅の開発状況を表示。完成・終了は「過去の路線」へ
  const PAST_ROUTE = ["完成", "終了", "停止中", "完了", "公開済み", "公開中"];
  const mapsNow = document.getElementById("route-maps");
  const mapsPast = document.getElementById("route-maps-past");
  if (mapsNow && mapsPast) {
    const clampP = (v) => Math.max(0, Math.min(100, Number(v) || 0));
    const stClass = (st, p) => {
      const t = st || "";
      if (/完成|公開/.test(t) || (!t && p >= 100)) return "ok";
      if (/完了/.test(t)) return "info";
      if (/未着手|待機|予定|計画/.test(t) || (!t && p <= 0)) return "idle";
      return "dev";
    };
    const routes = (S.routes || []).map((r, i) => ({ ...r, _i: i, _past: PAST_ROUTE.includes(r.status) }));
    const pc = (v) => (/^#[0-9a-fA-F]{3,8}$/.test(v || "") ? v : "#00964a");

    const mapHtml = (r) => {
      const st = r.stations || [];
      const avg = st.length ? Math.round(st.reduce((a, x) => a + clampP(x.percent), 0) / st.length) : 0;
      const cur = Math.max(0, st.findIndex((x) => clampP(x.percent) < 100));
      const start = st.length && st.every((x) => clampP(x.percent) >= 100) ? st.length - 1 : cur;
      const ups = (r.updates || []).length
        ? `<details class="updates"><summary>更新履歴を見る（${r.updates.length}）</summary><dl>${r.updates.map((u) => `<dt>${esc(u.date)}</dt><dd>${mdInline(esc(u.text))}</dd>`).join("")}</dl></details>` : "";
      return `<article class="rmap${r._past ? " is-past" : ""}" style="--c:${pc(r.color)};--n:${Math.max(st.length, 1)};--fill:${avg}%" data-start="${start}">
        <header class="rmap-head">
          <div><h3>${esc(r.title)}<span class="rmap-sub">路線図</span></h3>${r.note ? `<p>${mdInline(esc(r.note))}</p>` : ""}</div>
          <div class="rmap-tags">${r.badge ? `<span class="rmap-badge">${esc(r.badge)}</span>` : ""}${r.date ? `<time>${esc(r.date)}</time>` : ""}</div>
        </header>
        <div class="rmap-scroll"><div class="rmap-track" role="tablist" aria-label="${esc(r.title)} の駅">
          <span class="rmap-line" aria-hidden="true"></span>
          ${st.map((x, k) => {
            const p = clampP(x.percent);
            return `<button class="rst rst-${stClass(x.status, p)}" role="tab" aria-selected="false" data-k="${k}" type="button">
              <span class="rst-node" aria-hidden="true"></span>
              <span class="rst-name">${esc(x.name)}</span>
              <span class="rst-en">${esc(x.en || "")}</span>
              <span class="rst-badge">${esc(x.status || p + "%")}</span>
            </button>`;
          }).join("")}
        </div></div>
        ${st.length > 8 ? '<p class="rmap-hint">← 横にスクロールできます →</p>' : ""}
        <div class="rmap-panel" role="tabpanel" aria-live="polite"></div>
        <div class="rmap-foot"><span>路線全体の開発完了率 <strong>${avg}%</strong></span>${ups}</div>
      </article>`;
    };
    const mount = (host, list) => {
      host.innerHTML = list.map(mapHtml).join("");
      host.querySelectorAll(".rmap").forEach((el, idx) => {
        const r = list[idx], st = r.stations || [];
        const panel = el.querySelector(".rmap-panel");
        const show = (k) => {
          const x = st[k]; if (!x) { panel.hidden = true; return; }
          const p = clampP(x.percent);
          el.querySelectorAll(".rst").forEach((b) => b.setAttribute("aria-selected", +b.dataset.k === k));
          panel.className = `rmap-panel rst-${stClass(x.status, p)}`;
          panel.innerHTML = `<div class="rp-head"><h4>${esc(x.name)}駅${x.en ? ` <span>(${esc(x.en)} Station)</span>` : ""}</h4><span class="rp-pct">開発完了率 ${p}%</span></div>
            <div class="progress"><span style="width:${p}%"></span></div>
            <div class="md">${md(x.text || "この駅の詳細は準備中です。")}</div>`;
        };
        el.querySelectorAll(".rst").forEach((b) => b.addEventListener("click", () => show(+b.dataset.k)));
        show(+el.dataset.start);
      });
    };
    const now = routes.filter((r) => !r._past), past = routes.filter((r) => r._past);
    mount(mapsNow, now);
    if (!now.length) mapsNow.innerHTML = '<p class="no-result">現在開発中の路線はありません。</p>';
    mount(mapsPast, past);
    const ph = document.getElementById("past-head");
    if (ph) ph.hidden = !past.length;
  }

  // ABOUT
  const ab = S.about;
  const lead = document.getElementById("about-lead");
  if (lead && ab) lead.innerHTML = (ab.lead || []).map((t) => md(t)).join("");
  const cards = document.getElementById("about-cards");
  if (cards && ab) {
    cards.innerHTML = (ab.cards || []).map((c) => `
      <article class="acard">
        ${c.image ? zoomImg(c.image, c.title, "acard-img") : ""}
        ${mediaHtml(c.video, c.title)}
        <div class="acard-body">
          <h3>${esc(c.title)}</h3>
          ${c.text ? `<div class="md">${md(c.text)}</div>` : ""}
          ${(c.items || []).length ? `<ul class="alist">${c.items.map((it) => `<li>
            <span class="alist-name">${esc(it.name)}</span>${it.status ? `<span class="astatus s-${it.status === "開発中" ? "dev" : it.status === "完成" ? "done" : "plan"}">${esc(it.status)}</span>` : ""}
            ${it.note ? `<span class="alist-note">${mdInline(esc(it.note))}</span>` : ""}</li>`).join("")}</ul>` : ""}
        </div>
      </article>`).join("");
  }

  // ゲームの人数表示（Roblox。ブラウザから直接は取れないため公開プロキシ経由。失敗時は人数を出さない）
  const band = document.getElementById("game-band");
  const G = S.game || {};
  if (band && safeUrl(G.url)) {
    const play = `<a class="game-play" href="${esc(G.url)}" target="_blank" rel="noopener">▶ Robloxでプレイ</a>`;
    band.innerHTML = `<div class="game-inner"><span class="game-title">河越電鉄 | Kawagoe Railway</span><span class="game-stats"></span>${play}</div>`;
    const stats = band.querySelector(".game-stats");
    const fmt = (n) => Number(n).toLocaleString("ja-JP");
    const render = (d) => { stats.innerHTML = `<span class="gs"><b class="live">●</b> プレイ中 <strong>${fmt(d.playing)}</strong>人</span><span class="gs">累計訪問 <strong>${fmt(d.visits)}</strong></span>`; };
    const KEY = "kd-game-stats";
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (c && Date.now() - c.t < 300000) render(c.d);
      else if (/^\d+$/.test(G.universeId || "")) {
        fetch(`https://games.roproxy.com/v1/games?universeIds=${G.universeId}`, { referrerPolicy: "no-referrer" })
          .then((r) => r.json()).then((j) => {
            const g = j && j.data && j.data[0];
            if (!g || g.isContentRestricted || !g.name || g.name.includes("UNAVAILABLE")) return;
            const d = { playing: g.playing | 0, visits: g.visits | 0 };
            sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d }));
            render(d);
          }).catch(() => {});
      }
    } catch (e) {}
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
