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

})();
