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

// content.js に書き間違い（カンマや " の抜けなど）があるとき、原因の場所を画面に出す
window.addEventListener("error", function (e) {
  if (!/content\.js/.test(e.filename || "")) return;
  if (document.getElementById("content-error")) return;
  var d = document.createElement("div");
  d.id = "content-error";
  d.setAttribute("role", "alert");
  d.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#b3261e;color:#fff;padding:12px 16px;font:14px/1.6 sans-serif";
  d.textContent = "content.js に書き間違いがあります（" + (e.lineno || "?") + "行目付近）。「,」や「\"」の抜け、「{ }」の閉じ忘れがないか確認してください。 [" + (e.message || "") + "]";
  document.body.appendChild(d);
});
