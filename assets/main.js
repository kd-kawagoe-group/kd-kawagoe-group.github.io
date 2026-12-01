// ここは表示用のプログラムです。内容の編集は content.js で行ってください。
(async function () {
  const S = typeof SITE !== "undefined" ? SITE : {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const TAGS = { "開発進捗": "dev", "車両": "car", "イベント": "event", "路線開発": "route", "Webサイト": "web" };

  // ===== 日本語 / English の自動切り替え =====
  // ブラウザの言語が日本語なら日本語、それ以外は英語。右上の「JA / EN」で手動でも切り替えられます。
  // （?lang=en や ?lang=ja をURLに付けても指定できます）
  const LANG = (() => {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "ja" || q === "en") localStorage.setItem("kd-lang", q);
      const saved = localStorage.getItem("kd-lang");
      if (saved === "ja" || saved === "en") return saved;
    } catch (e) {}
    return /^ja/i.test(navigator.language || "ja") ? "ja" : "en";
  })();
  const EN = LANG === "en";
  document.documentElement.lang = LANG;
  // 画面の固定の文言（日本語 → 英語）。content.js に英語（_en）がない文章にも、ここにあれば使われます。
  const UI = {
    "すべて": "All", "お知らせはまだありません。": "No news yet.", "詳しく見る ›": "View details ›",
    "クリエイターはまだ登録されていません。": "No creators registered yet.",
    "〇主な活動履歴": "Activity history", "〇アカウント・リンク": "Accounts & links", "‹ 一覧にもどる": "‹ Back to list",
    "路線図": "Route map", "この駅の詳細は準備中です。": "Details for this station are coming soon.",
    "現在開発中の路線はありません。": "No routes are currently in development.", "← 横にスクロールできます →": "← Scroll sideways →",
    "各駅をクリックすると、現在の開発ステータスを確認できます。": "Click a station to see its current development status.",
    "開発進捗": "Progress", "車両": "Vehicles", "イベント": "Events", "路線開発": "Route dev", "Webサイト": "Website",
    "未着手": "Not started", "開発中": "In development", "制作中": "In production", "計画中": "Planned", "待機中": "On standby",
    "予定": "Planned", "完成": "Completed", "線路完了": "Track done", "停止中": "Suspended", "終了": "Ended", "完了": "Done",
    "モデラ―": "Modeler", "モデラー": "Modeler", "プログラマー": "Programmer", "開発者": "Developer", "広報": "PR",
    "代表": "Representative", "代表取締役": "Representative Director",
    "CEO〈最高経営責任者〉": "CEO", "CCO〈最高執行責任者〉": "CCO",
    "外部アカウントリンク": "External account link", "得意なこと": "Skills", "紹介文": "Bio", "活動内容": "Activity",
  };
  const AUTO = {};   // 自動翻訳の結果（日本語の文 → 英語）
  const tr = (v) => (EN && typeof v === "string" && (UI[v] || AUTO[v])) || v;
  // 項目の英語版（xxx_en）があれば英語のときそちらを使う。なければ日本語（辞書にあれば辞書の英語）
  const T = (o, k) => {
    if (!o) return "";
    const v = EN && o[k + "_en"] ? o[k + "_en"] : o[k];
    return tr(v);
  };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // 「2026年11月16日〜」→「Nov 16, 2026 –」。date_en を書けばそちらが優先
  const dateT = (o) => {
    if (!EN) return o.date || "";
    if (o.date_en) return o.date_en;
    return String(o.date || "")
      .replace(/(\d{4})年(\d{1,2})月(\d{1,2})日/g, (m, y, mo, d) => `${MON[mo - 1] || mo} ${+d}, ${y}`)
      .replace(/(\d{4})年(\d{1,2})月/g, (m, y, mo) => `${MON[mo - 1] || mo} ${y}`)
      .replace(/〜/g, " –").replace(/\s*完成/, " (completed)").replace(/から$/, " –");
  };
  const roleT = (c) => (EN && c.role_en) ? c.role_en : tr(c.role || c.group || "");
  const stName = (x) => (EN ? (x.name_en || x.en || x.name) : x.name);

  // ===== 自動翻訳（日本語 → 英語）=====
  // content.js に英語（xxx_en）を書かなくても、英語表示のときに自動で翻訳します。
  //  1) Chrome 内蔵の翻訳機能が使えるときはそれを使用（無料・端末内で処理）
  //  2) だめなら MyMemory の無料翻訳を使用
  //  翻訳結果はブラウザに保存されるので、2回目以降はすぐ表示されます。
  //  xxx_en を書いたところは、そちらが優先されます。
  const JA_RE = /[\u3040-\u30ff\u3400-\u9fff]/;
  const CACHE_KEY = "kd-tr-cache-v1";
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch (e) {}
  const saveCache = () => {
    try {
      let t = JSON.stringify(cache);
      if (t.length > 300000) { cache = {}; t = "{}"; }
      localStorage.setItem(CACHE_KEY, t);
    } catch (e) {}
  };
  const QUOTA_KEY = "kd-tr-quota";
  let browserT = null;
  let quotaOut = false;
  try { quotaOut = Date.now() - (+localStorage.getItem(QUOTA_KEY) || 0) < 3600000; } catch (e) {}   // 枠が尽きた直後は1時間通信しない
  const markQuotaOut = () => { quotaOut = true; try { localStorage.setItem(QUOTA_KEY, String(Date.now())); } catch (e) {} };
  const getBrowserT = async () => {
    if (browserT !== null) return browserT;
    browserT = false;
    try {
      if (typeof Translator !== "undefined") {
        const opt = { sourceLanguage: "ja", targetLanguage: "en" };
        if ((await Translator.availability(opt)) === "available") browserT = await Translator.create(opt);
      }
    } catch (e) {}
    return browserT;
  };
  const decodeHtml = (t) => new DOMParser().parseFromString(t, "text/html").documentElement.textContent;
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
  const mtChunk = async (chunk, onlyCache) => {
    if (cache[chunk]) return cache[chunk];
    if (onlyCache) return "";            // 保存済みの翻訳だけを使うモード（通信しない）
    let out = "";
    let bt = false;
    try { bt = await withTimeout(getBrowserT(), 4000); } catch (e) {}
    if (bt) { try { out = await withTimeout(bt.translate(chunk), 8000); } catch (e) { out = ""; browserT = false; } }   // 返事がなければ以後は使わない
    if (!out && !quotaOut) {
      try {
        const r = await withTimeout(fetch("https://api.mymemory.translated.net/get?langpair=ja%7Cen&q=" + encodeURIComponent(chunk), { referrerPolicy: "no-referrer" }), 10000);
        const j = await r.json();
        const t = j && j.responseData && j.responseData.translatedText;
        if (j.quotaFinished || !t || /MYMEMORY WARNING|INVALID/i.test(t)) markQuotaOut();
        else out = decodeHtml(t);
      } catch (e) { quotaOut = true; }   // 通信できない・返事がないときは、以後あきらめる
    }
    if (out) { cache[chunk] = out; }
    return out;
  };
  // 長い文を、翻訳しやすい長さ（約140文字）に区切る
  const splitChunks = (text) => {
    const parts = text.match(/[^。！？!?]+[。！？!?]*/g) || [text];
    const res = []; let cur = "";
    for (const p of parts) {
      if ((cur + p).length > 140 && cur) { res.push(cur); cur = p; } else cur += p;
    }
    if (cur) res.push(cur);
    return res;
  };
  const GLOSSARY = { ...(S.glossary || {}) };
  // 路線図の駅名は、駅に書いたローマ字（en）を自動で固有名詞として使う（例: 指扇 → Sashiogi）
  (S.routes || []).forEach((r) => (r.stations || []).forEach((x) => { if (x.name && x.en && !GLOSSARY[x.name]) GLOSSARY[x.name] = x.en; }));
  const GAMES = [...new Set((S.creators || []).flatMap((c) => (c.history || []).map((h) => h.game).filter(Boolean)))];
  const mtText = async (src, onlyCache) => {
    // 固有名詞は翻訳前に英語へ置き換え、ゲーム名は翻訳されないよう目印にしておく
    const keep = [];
    let text = src;
    GAMES.forEach((g) => { if (text.includes(g)) { keep.push(g); text = text.split(g).join(`ZQ${keep.length - 1}X`); } });
    Object.keys(GLOSSARY).sort((a, b) => b.length - a.length).forEach((k) => { text = text.split(k).join(GLOSSARY[k]); });
    const lines = text.split(/\r?\n/);
    const outLines = [];
    for (const raw of lines) {
      const m = raw.match(/^(\s*(?:#{1,3}\s+|-#\s+|>\s?|[-*]\s+))?([\s\S]*)$/);
      const prefix = (m[1] || "").trimStart(), body = m[2];
      if (!JA_RE.test(body)) { outLines.push(raw.trim()); continue; }
      // [文字](リンク先) のリンク先は翻訳しない
      const urls = [];
      const safe = body.replace(/\]\(([^)\s]+)\)/g, (mm, u) => { urls.push(u); return `]ZU${urls.length - 1}X`; });
      let tr1 = "";
      for (const ch of splitChunks(safe)) {
        const t = JA_RE.test(ch) ? await mtChunk(ch, onlyCache) : ch;
        if (onlyCache && JA_RE.test(ch) && !t) return null;   // 保存されていない → まだ翻訳できていない
        tr1 += (tr1 && t ? " " : "") + (t || ch);
      }
      tr1 = tr1.replace(/\]\s*ZU(\d+)X/g, (mm, i) => `](${urls[+i]})`).replace(/ZU(\d+)X/g, (mm, i) => `(${urls[+i]})`);
      outLines.push(prefix + tr1.trim());
    }
    let res = outLines.join("\n");
    res = res.replace(/ZQ\s*(\d+)\s*X/g, (mm, i) => keep[+i] ?? mm);
    return res;
  };
  // content.js の中の日本語の文章を集めて、まとめて翻訳する
  const TR_KEYS = ["title", "text", "note", "badge", "skills", "bio", "lead", "group", "role", "status"];
  const collect = (o, set) => {
    if (Array.isArray(o)) { o.forEach((x) => collect(x, set)); return; }
    if (!o || typeof o !== "object") return;
    for (const [k, v] of Object.entries(o)) {
      if (TR_KEYS.includes(k) && !o[k + "_en"]) {
        [].concat(v).forEach((x) => { if (typeof x === "string" && JA_RE.test(x) && !UI[x] && !AUTO[x]) set.add(x); });
      } else if (v && typeof v === "object" && k !== "sites" && k !== "links") collect(v, set);
    }
  };
  // ① 保存済みの翻訳を、すぐ反映する（通信しないので一瞬で終わる）
  const primeFromCache = async () => {
    // あらかじめ用意した英訳（translations.json）。通信の枠を使わず、すぐ表示できる
    try {
      const v = (document.querySelector("script[data-v]") || {}).dataset?.v || Date.now();
      const r = await withTimeout(fetch("translations.json?v=" + v), 3000);
      if (r.ok) { const seed = await r.json(); Object.keys(seed).forEach((k) => { if (seed[k]) AUTO[k] = seed[k]; }); }
    } catch (e) {}
    const todo = new Set(); collect(S, todo);
    for (const src of todo) {
      try { const out = await mtText(src, true); if (out && out !== src) AUTO[src] = out; } catch (e) {}
    }
  };
  // ② まだ翻訳していない文章を、裏で翻訳する。1つでも増えたら true
  const translateMissing = async () => {
    const todo = new Set(); collect(S, todo);
    const list = [...todo];
    let i = 0, changed = false;
    const worker = async () => {
      while (i < list.length) {
        const src = list[i++];
        try { const out = await mtText(src, false); if (out && out !== src) { AUTO[src] = out; changed = true; } } catch (e) {}
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    saveCache();
    return changed;
  };
  if (EN) await primeFromCache();   // 通信はしない。表示を待たせない

  // 画面の固定の文言（HTML の data-en / data-en-html）を英語にする
  if (EN) {
    document.querySelectorAll("[data-en]").forEach((el) => { el.textContent = el.dataset.en; });
    document.querySelectorAll("[data-en-html]").forEach((el) => { el.innerHTML = el.dataset.enHtml; });
    const ti = document.querySelector("title");
    if (ti && ti.dataset.en) document.title = ti.dataset.en;
  }
  // 言語の切り替えボタン
  (() => {
    const inner = document.querySelector(".header-inner");
    if (!inner) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "lang-btn";
    b.setAttribute("aria-label", EN ? "Switch language to Japanese" : "言語を英語に切り替え");
    b.innerHTML = `<span class="${EN ? "" : "on"}">JA</span><span class="sep">/</span><span class="${EN ? "on" : ""}">EN</span>`;
    b.addEventListener("click", () => {
      try { localStorage.setItem("kd-lang", EN ? "ja" : "en"); } catch (e) {}
      location.reload();
    });
    inner.appendChild(b);
  })();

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

  // ここから下は、ページの中身を作る処理。翻訳が終わったときにもう一度実行して、英語に差し替えます。
  const renderAll = () => {
  // NEWS：ホームは最新の数件だけ、ROUTE/PROGRESS ページは過去ぶんも全部
  const renderNews = (listId, filtersId, limit) => {
    const list = document.getElementById(listId);
    if (!list) return;
    const all = S.news || [];
    const shown = limit ? all.slice(0, limit) : all;
    list.innerHTML = shown.map((n) => `
      <li class="news-card" data-tag="${esc(n.tag)}">
        <div class="news-meta"><time>${esc(dateT(n))}</time><span class="tag ${TAGS[n.tag] || "web"}">${esc(tr(n.tag))}</span></div>
        <h3>${esc(T(n, "title"))}</h3>
        <div class="md">${md(T(n, "text"))}</div>
      </li>`).join("") || `<li>${tr("お知らせはまだありません。")}</li>`;
    if (limit && all.length > limit) {
      const more = document.getElementById("news-more");
      if (more) more.hidden = false;
    }
    const filters = document.getElementById(filtersId);
    if (!filters) return;
    const tags = [...new Set(shown.map((n) => n.tag))];
    filters.innerHTML = ["すべて", ...tags].map((t, i) =>
      `<button data-filter="${i ? esc(t) : "all"}" aria-pressed="${i === 0}">${esc(tr(t))}</button>`).join("");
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
      let t = esc(T(h, "text"));   // 最後に mdInline をかける（下の return）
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
      `<button data-group="${i ? esc(g) : "all"}" aria-pressed="${i === 0}">${esc(tr(g))}</button>`).join("");

    const rank = (g) => { const i = allGroups.indexOf(g); return i < 0 ? 999 : i; };
    const sorted = people.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c.group) - rank(b.c.group) || a.i - b.i);

    // 名前の一覧（写真の横に名前と紹介。クリックで詳細）
    cr.innerHTML = sorted.map(({ c, i }) => `
      <button class="cname${c.font === "pixel" ? " font-pixel" : ""}" data-group="${esc(c.group)}" data-i="${i}">
        ${avatar(c, "cname-avatar")}
        <span class="cname-text">
          <span class="cname-role">${esc(roleT(c))}</span>
          <span class="cname-name">${esc(T(c, "name"))}${!EN && c.reading ? `<small>（${esc(c.reading)}）</small>` : ""}</span>
          ${T(c, "skills") ? `<span class="cname-skills">${esc(T(c, "skills"))}</span>` : ""}
          ${[].concat(T(c, "bio") || [])[0] ? `<span class="cname-bio">${esc(mdPlain(tr([].concat(T(c, "bio"))[0])))}</span>` : ""}
          <span class="cname-go">${tr("詳しく見る ›")}</span>
        </span>
      </button>`).join("") || `<p>${tr("クリエイターはまだ登録されていません。")}</p>`;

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
      const links = c.sites || {};
      const acc = safeUrl(c.account);   // 「外部アカウントリンク」
      const sites = [["roblox", "Roblox"], ...SITES].map(([k, label]) => ({ k, label, u: safeUrl(links[k]) })).filter((x) => x.u);
      tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.group === c.group));
      cr.hidden = true; detail.hidden = false;
      detail.className = c.font === "pixel" ? "font-pixel" : "";
      detail.innerHTML = `
        <h2 class="cd-name">${esc(T(c, "name"))}${!EN && c.reading ? `(${esc(c.reading)})` : ""}</h2>
        ${avatar(c, "cd-avatar")}
        ${T(c, "skills") ? `<p class="cd-skills">${esc(T(c, "skills"))}</p>` : ""}
        <p class="cd-role">${esc(roleT(c))}</p>
        <div class="cd-bio md">${[].concat(T(c, "bio") || []).map((t) => md(tr(t))).join("")}</div>
        ${(c.history || []).length ? `<hr><h3>${tr("〇主な活動履歴")}</h3>
          <dl class="cd-history">${c.history.map((h) => `<dt>${esc(dateT(h))}</dt><dd>${EN ? ": " : "："}${histText(h)}</dd>`).join("")}</dl>` : ""}
        ${acc ? `<a class="pill pill-account pill-wide" href="${esc(acc)}" target="_blank" rel="noopener">${tr("外部アカウントリンク")}</a>` : ""}
        ${sites.length ? `<hr><h3>${tr("〇アカウント・リンク")}</h3>
          <div class="cd-sites">${sites.map((x) => `<a class="pill pill-${x.k}" href="${esc(x.u)}" target="_blank" rel="noopener">${ICON[x.k] || ""}${esc(x.label)}</a>`).join("")}</div>` : ""}
        <button class="cd-back" type="button">${tr("‹ 一覧にもどる")}</button>`;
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
        ? `<details class="updates"><summary>${EN ? `View update history (${r.updates.length})` : `更新履歴を見る（${r.updates.length}）`}</summary><dl>${r.updates.map((u) => `<dt>${esc(dateT(u))}</dt><dd>${mdInline(esc(T(u, "text")))}</dd>`).join("")}</dl></details>` : "";
      return `<article class="rmap${r._past ? " is-past" : ""}" style="--c:${pc(r.color)};--n:${Math.max(st.length, 1)};--fill:${avg}%" data-start="${start}">
        <header class="rmap-head">
          <div><h3>${esc(T(r, "title"))}<span class="rmap-sub">${tr("路線図")}</span></h3>${r.note ? `<p>${mdInline(esc(T(r, "note")))}</p>` : ""}</div>
          <div class="rmap-tags">${r.badge ? `<span class="rmap-badge">${esc(T(r, "badge"))}</span>` : ""}${r.date ? `<time>${esc(dateT(r))}</time>` : ""}</div>
        </header>
        <div class="rmap-scroll"><div class="rmap-track" role="tablist" aria-label="${esc(T(r, "title"))}${EN ? " stations" : " の駅"}">
          <span class="rmap-line" aria-hidden="true"></span>
          ${st.map((x, k) => {
            const p = clampP(x.percent);
            return `<button class="rst rst-${stClass(x.status, p)}" role="tab" aria-selected="false" data-k="${k}" type="button">
              <span class="rst-node" aria-hidden="true"></span>
              <span class="rst-name">${esc(stName(x))}</span>
              <span class="rst-en">${EN ? "" : esc(x.en || "")}</span>
              <span class="rst-badge">${esc(x.status ? T(x, "status") : p + "%")}</span>
            </button>`;
          }).join("")}
        </div></div>
        ${st.length > 8 ? `<p class="rmap-hint">${tr("← 横にスクロールできます →")}</p>` : ""}
        <div class="rmap-panel" role="tabpanel" aria-live="polite"></div>
        <div class="rmap-foot"><span>${EN ? "Overall completion" : "路線全体の開発完了率"} <strong><span class="num" data-to="${avg}">${avg}</span>%</strong></span>${ups}</div>
      </article>`;
    };
    // 下のパネルのバーを、0%から滑らかに伸ばす（数字も0から数える）
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const countUp = (node, to, ms) => {
      if (reduce || !to) { node.textContent = to; return; }
      let t0 = null;   // 最初のフレームの時刻を基準にする
      const step = (now) => {
        if (t0 === null) t0 = now;
        const t = Math.max(0, Math.min(1, (now - t0) / ms));
        node.textContent = Math.max(0, Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      node.textContent = 0;
      requestAnimationFrame(step);
    };
    const playPanel = (el) => {
      const bar = el.querySelector(".rmap-panel .progress span");
      if (bar) {
        bar.style.width = "0%";
        void bar.offsetWidth;                       // 0%の状態を一度反映してから
        requestAnimationFrame(() => { bar.style.width = bar.dataset.w + "%"; });
      }
      el.querySelectorAll(".rmap-panel .num, .rmap-foot .num").forEach((n) => countUp(n, +n.dataset.to, 1100));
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
          panel.innerHTML = `<div class="rp-head"><h4>${EN ? `${esc(stName(x))} Station` : `${esc(x.name)}駅${x.en ? ` <span>(${esc(x.en)} Station)</span>` : ""}`}</h4><span class="rp-pct">${EN ? "Completion" : "開発完了率"} <span class="num" data-to="${p}">${p}</span>%</span></div>
            <div class="progress"><span data-w="${p}" style="width:0%"></span></div>
            <div class="md">${md((EN && x.text_en) || tr(x.text) || tr("この駅の詳細は準備中です。"))}</div>`;
          if (el.classList.contains("in")) playPanel(el);   // 駅を押すたびに、バーが0%から伸びる
        };
        el.querySelectorAll(".rst").forEach((b) => b.addEventListener("click", () => { el.classList.add("in"); show(+b.dataset.k); }));   // 押したら必ず伸ばす
        show(+el.dataset.start);
      });
    };
    const now = routes.filter((r) => !r._past), past = routes.filter((r) => r._past);
    mount(mapsNow, now);
    if (!now.length) mapsNow.innerHTML = `<p class="no-result">${tr("現在開発中の路線はありません。")}</p>`;
    mount(mapsPast, past);
    // 画面に入ったら、パネルのバーを伸ばし始める
    const start = (el) => { el.classList.add("in"); playPanel(el); };
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { start(e.target); io.unobserve(e.target); } }), { threshold: 0.2 })
      : null;
    document.querySelectorAll(".rmap").forEach((el) => (io ? io.observe(el) : start(el)));
    const ph = document.getElementById("past-head");
    if (ph) ph.hidden = !past.length;
  }

  // ABOUT
  const ab = S.about;
  const lead = document.getElementById("about-lead");
  if (lead && ab) lead.innerHTML = [].concat(T(ab, "lead") || []).map((t) => md(tr(t))).join("");
  const cards = document.getElementById("about-cards");
  if (cards && ab) {
    cards.innerHTML = (ab.cards || []).map((c) => `
      <article class="acard">
        ${c.image ? zoomImg(c.image, T(c, "title"), "acard-img") : ""}
        ${mediaHtml(c.video, T(c, "title"))}
        <div class="acard-body">
          <h3>${esc(T(c, "title"))}</h3>
          ${c.text ? `<div class="md">${md(T(c, "text"))}</div>` : ""}
          ${(c.items || []).length ? `<ul class="alist">${c.items.map((it) => `<li>
            <span class="alist-name">${esc(T(it, "name"))}</span>${it.status ? `<span class="astatus s-${it.status === "開発中" ? "dev" : it.status === "完成" ? "done" : "plan"}">${esc(T(it, "status"))}</span>` : ""}
            ${it.note ? `<span class="alist-note">${mdInline(esc(T(it, "note")))}</span>` : ""}</li>`).join("")}</ul>` : ""}
        </div>
      </article>`).join("");
  }

  // ゲームの人数表示（Roblox。ブラウザから直接は取れないため公開プロキシ経由。失敗時は人数を出さない）
  const band = document.getElementById("game-band");
  const G = S.game || {};
  if (band && safeUrl(G.url)) {
    const play = `<a class="game-play" href="${esc(G.url)}" target="_blank" rel="noopener">${EN ? "▶ Play on Roblox" : "▶ Robloxでプレイ"}</a>`;
    band.innerHTML = `<div class="game-inner"><span class="game-title">河越電鉄 | Kawagoe Railway</span><span class="game-stats"></span>${play}</div>`;
    const stats = band.querySelector(".game-stats");
    const fmt = (n) => Number(n).toLocaleString(EN ? "en-US" : "ja-JP");
    const render = (d) => { stats.innerHTML = EN
      ? `<span class="gs"><b class="live">●</b> <strong>${fmt(d.playing)}</strong> playing</span><span class="gs">Total visits <strong>${fmt(d.visits)}</strong></span>`
      : `<span class="gs"><b class="live">●</b> プレイ中 <strong>${fmt(d.playing)}</strong>人</span><span class="gs">累計訪問 <strong>${fmt(d.visits)}</strong></span>`; };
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

  };   // ← renderAll の終わり

  renderAll();   // まず今ある内容ですぐ表示する（翻訳を待たない）
  if (EN) {
    // 足りない翻訳は裏で行い、終わったら英語に差し替える
    const note = document.createElement("div");
    note.className = "tr-note"; note.textContent = "🌐 Translating…";
    document.body.appendChild(note);
    const left = () => { const t = new Set(); collect(S, t); return t.size; };
    if (!left()) note.remove();   // 全部そろっていれば何も出さない
    else translateMissing().then((changed) => { if (changed) renderAll(); }).catch(() => {}).finally(() => {
      if (left()) { note.textContent = "🌐 Some text could not be translated right now"; note.style.animation = "none"; setTimeout(() => note.remove(), 6000); }
      else note.remove();
    });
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
