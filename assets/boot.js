// 他サイトの枠(iframe)に埋め込まれて乗っ取り表示されるのを防ぐ
if (window.top !== window.self) {
  try { window.top.location = window.self.location; } catch (e) { document.documentElement.remove(); }
}
// content.js は編集がすぐ反映されるよう毎回最新を読み込み、そのあと表示用の main.js を読む
(function () {
  var v = document.currentScript.dataset.v || "";
  var c = document.createElement("script");
  c.src = "content.js?t=" + Date.now();
  c.onload = c.onerror = function () {
    var m = document.createElement("script");
    m.src = "assets/main.js?v=" + v;
    document.body.appendChild(m);
  };
  document.body.appendChild(c);
})();
