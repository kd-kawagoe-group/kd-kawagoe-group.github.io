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

  // ROUTE / PROGRESS
  const prog = document.getElementById("progress");
  if (prog) {
    prog.innerHTML = (S.progress || []).map((p) => {
      const pct = Math.max(0, Math.min(100, Number(p.percent) || 0));
      return `<div class="card"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p>
        <div class="progress"><span style="width:${pct}%"></span></div><small>進捗 ${pct}%</small></div>`;
    }).join("");
  }
})();
