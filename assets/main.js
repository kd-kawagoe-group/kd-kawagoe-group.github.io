// ===== アクセス記録の送信先 =====
// tracker/ の Cloudflare Worker をデプロイしたら、その URL を入れてください。
// 例: "https://kd-tracker.あなたのアカウント.workers.dev"
// 空のままだと何も送信しません。
const TRACKER_URL = "";

(function () {
  // スマホ用メニュー
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  // NEWS の絞り込み
  const filters = document.querySelectorAll(".filters button");
  filters.forEach((b) =>
    b.addEventListener("click", () => {
      filters.forEach((x) => x.setAttribute("aria-pressed", x === b));
      const f = b.dataset.filter;
      document.querySelectorAll(".news-card").forEach((card) => {
        card.hidden = f !== "all" && card.dataset.cat !== f;
      });
    })
  );

  // ページ閲覧の記録（IP は Worker 側でサーバーが取得。ブラウザからは送らない）
  if (TRACKER_URL) {
    const payload = JSON.stringify({
      p: location.pathname + location.search,
      t: document.title,
      r: document.referrer || "",
    });
    try {
      navigator.sendBeacon(
        TRACKER_URL + "/t",
        new Blob([payload], { type: "text/plain" })
      );
    } catch (e) {}
  }
})();
