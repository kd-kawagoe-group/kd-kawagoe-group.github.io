// 河越電鉄サイト アクセス記録 Worker（管理者専用）
//
//   POST /t      … サイトから閲覧情報を受け取って保存（IP はここでサーバーが取得）
//   GET  /admin  … 管理画面。ADMIN_USER / ADMIN_PASSWORD（Cloudflare の Secret）で保護
//
// 記録は Cloudflare D1 に保存され、GitHub のリポジトリには一切書き込まれません。

const RETENTION_DAYS = 90;
const MAX_FIELD = 500;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/t") return handleTrack(request, env);
    if (url.pathname === "/admin" || url.pathname === "/admin/export.csv")
      return handleAdmin(request, env, url);

    return new Response("Not found", { status: 404, headers: secureHeaders() });
  },

  // 毎日、古い記録を削除
  async scheduled(event, env, ctx) {
    ctx.waitUntil(
      env.DB.prepare("DELETE FROM visits WHERE ts < ?")
        .bind(Date.now() - RETENTION_DAYS * 86400000)
        .run()
    );
  },
};

// ---------- 記録 ----------
async function handleTrack(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const cors = allowed.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
    : {};

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return new Response(null, { status: 405 });
  // 自分のサイト以外からの送信は捨てる
  if (!allowed.includes(origin)) return new Response(null, { status: 403 });

  let data = {};
  try {
    data = JSON.parse((await request.text()).slice(0, 4000));
  } catch {
    return new Response(null, { status: 400, headers: cors });
  }

  const cut = (v) => String(v ?? "").slice(0, MAX_FIELD);
  const cf = request.cf || {};
  await env.DB.prepare(
    "INSERT INTO visits (ts, ip, country, region, city, path, title, referrer, ua) VALUES (?,?,?,?,?,?,?,?,?)"
  )
    .bind(
      Date.now(),
      request.headers.get("CF-Connecting-IP") || "",
      cut(cf.country),
      cut(cf.region),
      cut(cf.city),
      cut(data.p),
      cut(data.t),
      cut(data.r),
      cut(request.headers.get("User-Agent"))
    )
    .run();

  return new Response(null, { status: 204, headers: cors });
}

// ---------- 管理画面 ----------
async function handleAdmin(request, env, url) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 16) {
    // パスワード未設定・短すぎる場合は絶対に開かない
    return new Response("Admin is not configured", { status: 503, headers: secureHeaders() });
  }
  if (!(await isAuthorized(request, env))) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { ...secureHeaders(), "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"' },
    });
  }

  const ip = (url.searchParams.get("ip") || "").slice(0, 64);
  const path = (url.searchParams.get("path") || "").slice(0, 200);
  const where = [];
  const args = [];
  if (ip) { where.push("ip = ?"); args.push(ip); }
  if (path) { where.push("path LIKE ?"); args.push("%" + path + "%"); }
  const w = where.length ? "WHERE " + where.join(" AND ") : "";

  const rows = (
    await env.DB.prepare(`SELECT * FROM visits ${w} ORDER BY ts DESC LIMIT 1000`).bind(...args).all()
  ).results;

  if (url.pathname.endsWith(".csv")) {
    const cols = ["ts", "ip", "country", "region", "city", "path", "title", "referrer", "ua"];
    const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = [cols.join(",")]
      .concat(rows.map((r) => cols.map((c) => esc(c === "ts" ? new Date(r.ts).toISOString() : r[c])).join(",")))
      .join("\n");
    return new Response("﻿" + csv, {
      headers: { ...secureHeaders(), "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="visits.csv"' },
    });
  }

  const summary = (
    await env.DB.prepare(
      "SELECT ip, country, COUNT(*) AS n, MAX(ts) AS last FROM visits GROUP BY ip ORDER BY last DESC LIMIT 100"
    ).all()
  ).results;

  return new Response(renderAdmin(rows, summary, ip, path), {
    headers: { ...secureHeaders(), "Content-Type": "text/html; charset=utf-8" },
  });
}

async function isAuthorized(request, env) {
  const h = request.headers.get("Authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  let decoded = "";
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
  } catch {
    return false;
  }
  const i = decoded.indexOf(":");
  if (i < 0) return false;
  // タイミング攻撃対策：ハッシュ同士を定数時間で比較
  const [a, b, c, d] = await Promise.all(
    [decoded.slice(0, i), env.ADMIN_USER, decoded.slice(i + 1), env.ADMIN_PASSWORD].map(sha256)
  );
  const userOk = crypto.subtle.timingSafeEqual(a, b);
  const passOk = crypto.subtle.timingSafeEqual(c, d);
  return userOk && passOk;
}

async function sha256(s) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
}

function secureHeaders() {
  return {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
  };
}

function h(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function fmt(ts) {
  return new Date(ts).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
}

function renderAdmin(rows, summary, ip, path) {
  const q = new URLSearchParams({ ...(ip && { ip }), ...(path && { path }) }).toString();
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>アクセス記録（管理者専用）</title>
<style>
body{font-family:system-ui,"Hiragino Sans",sans-serif;margin:0;background:#f4f6fa;color:#1b1b1b}
header{background:#1a2540;color:#fff;padding:14px 20px}header h1{margin:0;font-size:18px}
main{padding:16px 20px}form{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
input{padding:6px 8px;border:1px solid #aaa;border-radius:4px}button,.b{background:#00775a;color:#fff;border:0;border-radius:4px;padding:6px 14px;text-decoration:none;font-size:14px}
.wrap{overflow:auto;background:#fff;border:1px solid #ccd;border-radius:6px;margin-bottom:20px}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{padding:6px 10px;border-bottom:1px solid #e3e6ee;text-align:left;white-space:nowrap}
th{background:#eef2f8;position:sticky;top:0}td.ua{max-width:320px;overflow:hidden;text-overflow:ellipsis}
a{color:#0b3c78}h2{font-size:15px}
</style></head><body>
<header><h1>河越電鉄 アクセス記録（管理者専用）</h1></header>
<main>
<form method="get" action="/admin">
  <input name="ip" placeholder="IPで絞り込み" value="${h(ip)}">
  <input name="path" placeholder="ページで絞り込み" value="${h(path)}">
  <button>絞り込み</button> <a class="b" href="/admin">リセット</a>
  <a class="b" href="/admin/export.csv${q ? "?" + h(q) : ""}">CSV</a>
</form>
<h2>IPごとの訪問（最新100件）</h2>
<div class="wrap"><table><tr><th>IP</th><th>国</th><th>回数</th><th>最終閲覧</th></tr>
${summary.map((s) => `<tr><td><a href="/admin?ip=${encodeURIComponent(s.ip)}">${h(s.ip)}</a></td><td>${h(s.country)}</td><td>${s.n}</td><td>${fmt(s.last)}</td></tr>`).join("")}
</table></div>
<h2>閲覧履歴（${rows.length}件・最大1000件）</h2>
<div class="wrap"><table><tr><th>日時(JST)</th><th>IP</th><th>地域</th><th>ページ</th><th>参照元</th><th>ブラウザ</th></tr>
${rows.map((r) => `<tr><td>${fmt(r.ts)}</td><td><a href="/admin?ip=${encodeURIComponent(r.ip)}">${h(r.ip)}</a></td><td>${h([r.country, r.region, r.city].filter(Boolean).join(" / "))}</td><td title="${h(r.title)}">${h(r.path)}</td><td>${h(r.referrer)}</td><td class="ua" title="${h(r.ua)}">${h(r.ua)}</td></tr>`).join("")}
</table></div>
</main></body></html>`;
}
