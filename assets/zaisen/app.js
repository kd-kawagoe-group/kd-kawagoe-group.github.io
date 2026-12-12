import { RELAY_URL } from "./config.js?v=3";
import { buildLayout, headNode, signalAhead } from "./layout.js?v=6";

const STATE_INTERVAL = 5000;
const SERVERS_INTERVAL = 8000;
const LANE_PX = 26;
const SVGNS = "http://www.w3.org/2000/svg";

const $ = (id) => document.getElementById(id);
const screens = { pick: $("pick"), key: $("key"), view: $("view") };
function show(name) { for (const [k, el] of Object.entries(screens)) el.hidden = k !== name; }

let viewKey = sessionStorage.getItem("zaisen.viewKey") || "";
let afterKey = null;

async function api(path) {
  const headers = viewKey ? { "X-View-Key": viewKey } : {};
  const res = await fetch(RELAY_URL.replace(/\/+$/, "") + "/api" + path, { headers, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  if (res.status === 401) {
    const e = new Error("view_key"); e.code = "view_key"; throw e;
  }
  if (res.status === 404) {
    const e = new Error("offline"); e.code = "offline"; throw e;
  }
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

function el(tag, attrs, text) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else e.setAttribute(k, v); }
  if (text !== undefined) e.textContent = text;
  return e;
}
function sv(tag, attrs, text) {
  const e = document.createElementNS(SVGNS, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}
function fmtDur(ms) {
  const m = Math.max(0, Math.floor(ms / 60000));
  if (m < 60) return m + "分";
  return Math.floor(m / 60) + "時間" + (m % 60) + "分";
}
function fmtTime(t) {
  const d = new Date(t);
  return d.toLocaleTimeString("ja-JP", { hour12: false });
}

function needKey(retry) {
  afterKey = retry;
  stopTimers();
  show("key");
  $("key-input").value = "";
  $("key-input").focus();
}
$("key-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  viewKey = $("key-input").value.trim();
  sessionStorage.setItem("zaisen.viewKey", viewKey);
  (afterKey || route)();
});

let timers = [];
function stopTimers() { for (const t of timers) clearInterval(t); timers = []; }

// ======================================================= サーバー一覧
async function loadServers() {
  try {
    const data = await api("/servers");
    const list = $("server-list");
    list.replaceChildren();
    $("server-empty").hidden = data.servers.length > 0;
    for (const s of data.servers) {
      const li = el("li");
      const b = el("button", { type: "button", class: "server-card" });
      const lamp = el("span", { class: "server-lamp" + (data.now - s.updated > 12000 ? " stale" : "") });
      const mid = el("div");
      const name = el("div", { class: "server-name" }, s.name);
      if (s.kind === "studio") name.append(el("span", { class: "chip" }, "テスト"));
      const sub = el("div", { class: "server-sub" });
      const item = (label, val) => { const sp = el("span", null, label + " "); sp.append(el("b", null, val)); return sp; };
      sub.append(item("プレイ中", s.players + "人"), item("列車", s.trains + "本"), item("稼働", fmtDur(data.now - s.startedAt)));
      mid.append(name, sub);
      b.append(lamp, mid, el("span", { class: "server-go" }, "見る →"));
      b.addEventListener("click", () => openServer(s.sid, s.name, s.kind));
      li.append(b);
      list.append(li);
    }
    $("pick-status").textContent = `${data.servers.length} 台のサーバー ・ ${fmtTime(Date.now())} 更新`;
  } catch (e) {
    if (e.code === "view_key") return needKey(showPick);
    $("pick-status").textContent = "中継に接続できません(" + e.message + ")";
  }
}
function showPick() {
  stopTimers();
  history.replaceState(null, "", location.pathname);
  show("pick");
  loadServers();
  timers.push(setInterval(loadServers, SERVERS_INTERVAL));
}
$("pick-refresh").addEventListener("click", loadServers);

// ======================================================= 閲覧
const V = {
  sid: null, layout: null, mapVersion: null, state: null,
  k: 0.1, x0: 0, mode: "block", fitted: false,
};

function openServer(sid, name, kind) {
  stopTimers();
  V.sid = sid; V.state = null;
  const u = new URL(location.href);
  u.search = "?sid=" + encodeURIComponent(sid);
  history.pushState(null, "", u);
  $("view-name").textContent = name || "サーバー";
  $("view-kind").hidden = kind !== "studio";
  show("view");
  pollState();
  timers.push(setInterval(pollState, STATE_INTERVAL));
}

async function pollState() {
  const sid = V.sid;
  try {
    const st = await api("/state?sid=" + encodeURIComponent(sid));
    if (sid !== V.sid) return;
    if (st.mapVersion !== V.mapVersion || !V.layout) {
      const map = await api("/map?sid=" + encodeURIComponent(sid));
      V.layout = buildLayout(map);
      panel.style.height = Math.max(300, Math.min(640, (V.layout.maxLane - V.layout.minLane) * LANE_PX + 230)) + "px";
      V.mapVersion = st.mapVersion;
      buildJumpButtons();
      if (!V.fitted) { fitAll(); V.fitted = true; }
    }
    V.state = st.state;
    V.updated = st.updated;
    $("clock").textContent = st.state.clock || "--:--";
    $("recv").textContent = "受信 " + fmtTime(st.updated);
    const dot = $("recv-dot");
    dot.className = "dot ok";
    void dot.offsetWidth;
    dot.className = "dot ok blink";
    render();
    renderTable();
  } catch (e) {
    if (e.code === "view_key") return needKey(() => openServer(V.sid, $("view-name").textContent));
    $("recv-dot").className = "dot bad";
    $("recv").textContent = e.code === "offline" ? "このサーバーは終了しました" : "受信できません";
  }
}

$("back").addEventListener("click", () => { V.fitted = false; V.layout = null; V.mapVersion = null; showPick(); });

// ---------- 表示の位置と拡大
const panel = $("panel");
const board = $("board");
function size() { return { W: panel.clientWidth, H: panel.clientHeight }; }
function fitAll() {
  const L = V.layout; if (!L) return;
  const { W } = size();
  V.k = (W - 80) / L.width;
  V.x0 = -40 / V.k;
  setJump("all");
  render();
}
function fitRange(u0, u1) {
  const { W } = size();
  V.k = (W - 80) / Math.max(50, u1 - u0);
  V.x0 = u0 - 40 / V.k;
  render();
}
function zoomAt(px, f) {
  const L = V.layout; if (!L) return;
  const { W } = size();
  const minK = (W - 80) / L.width * 0.8, maxK = 3;
  const u = V.x0 + px / V.k;
  V.k = Math.max(minK, Math.min(maxK, V.k * f));
  V.x0 = u - px / V.k;
  setJump(null);
  render();
}
$("zoom-in").addEventListener("click", () => zoomAt(size().W / 2, 1.5));
$("zoom-out").addEventListener("click", () => zoomAt(size().W / 2, 1 / 1.5));
panel.addEventListener("wheel", (ev) => {
  ev.preventDefault();
  const r = panel.getBoundingClientRect();
  zoomAt(ev.clientX - r.left, Math.exp(-ev.deltaY * 0.0015));
}, { passive: false });
let drag = null;
panel.addEventListener("pointerdown", (ev) => {
  drag = { x: ev.clientX, x0: V.x0, id: ev.pointerId };
  panel.setPointerCapture(ev.pointerId);
  panel.classList.add("drag");
});
panel.addEventListener("pointermove", (ev) => {
  if (!drag) return;
  V.x0 = drag.x0 - (ev.clientX - drag.x) / V.k;
  setJump(null);
  render();
});
const endDrag = () => { drag = null; panel.classList.remove("drag"); };
panel.addEventListener("pointerup", endDrag);
panel.addEventListener("pointercancel", endDrag);
new ResizeObserver(() => { if (V.layout) render(); }).observe(panel);

function setJump(key) {
  for (const b of document.querySelectorAll("[data-jump]")) b.classList.toggle("on", b.dataset.jump === key);
}
function buildJumpButtons() {
  const box = $("jump-stations");
  box.replaceChildren();
  V.layout.stations.forEach((st, i) => {
    const b = el("button", { type: "button", "data-jump": "st" + i }, st.name);
    b.addEventListener("click", () => {
      const L = V.layout;
      fitRange(st.u0 ?? L.sx(st.s0 - 900), st.u1 ?? L.sx(st.s1 + 900));
      setJump("st" + i);
    });
    box.append(b);
  });
}
document.querySelector('[data-jump="all"]').addEventListener("click", fitAll);
$("mode-block").addEventListener("click", () => { V.mode = "block"; $("mode-block").classList.add("on"); $("mode-exact").classList.remove("on"); render(); });
$("mode-exact").addEventListener("click", () => { V.mode = "exact"; $("mode-exact").classList.add("on"); $("mode-block").classList.remove("on"); render(); });

// ---------- 描画
const ASPECTS = {
  1: ["g"], 2: ["y", "g"], 3: ["y"], 4: ["y", "y"], 5: ["r"],
};
const ASPECT_NAME = { 1: "進行", 2: "減速", 3: "注意", 4: "警戒", 5: "停止" };
// ATS-P の制限速度(ゲームの ATSP の設定と同じ)
const ASPECT_LIMIT = { 2: 65, 3: 55, 4: 25 };
function signalText(sg, a) {
  if (!a) return "不明";
  if (sg.shunt) return a >= 5 ? "停止" : "進行";
  const lim = ASPECT_LIMIT[a];
  return ASPECT_NAME[a] + (lim ? `(${lim} km/h)` : "");
}
const LAMP = { g: "#27e06e", y: "#ffc21a", r: "#ff3434", off: "#3b4340" };
function typeClass(t) {
  if (/快速/.test(t)) return "t-rapid";
  if (/通勤/.test(t)) return "t-comm";
  if (/回送/.test(t)) return "t-out";
  return "t-local";
}
const TYPE_COLOR = { "t-rapid": "#ff7a3d", "t-comm": "#5aa9ff", "t-out": "#aab4af", "t-local": "#e9efec" };

function render() {
  const L = V.layout;
  if (!L) return;
  const { W, H } = size();
  board.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const k = V.k;
  const cy = (40 + H - 24) / 2 + ((L.maxLane + L.minLane) / 2) * LANE_PX;
  const X = (u) => (u - V.x0) * k;
  const chains = L.chains;
  const yLane = (n) => {
    let lane = n.lane;
    if (n.chain !== undefined) {
      const c = chains[n.chain];
      let bestT = 1;
      for (const e of c.endInfo) {
        if (e.lane === c.lane) continue;
        const span = (LANE_PX * 0.7 * Math.abs(c.lane - e.lane)) / k;
        const t = Math.abs(n.u - e.u) / span;
        if (t < bestT) { bestT = t; lane = e.lane + (c.lane - e.lane) * t; }
      }
    }
    return cy - lane * LANE_PX;
  };
  const P = (id) => { const n = L.N.get(id); return [X(n.u), yLane(n)]; };
  const visible = (u) => { const x = X(u); return x > -200 && x < W + 200; };

  // 在線しているノード
  const st = V.state || { trains: [], signals: [], branches: [] };
  const occ = new Set();
  for (const t of st.trains) for (const id of t.nodes) occ.add(id);
  const occSections = new Set();
  if (V.mode === "block") for (const [sec, nodes] of L.sectionNodes) { for (const id of nodes) if (occ.has(id)) { occSections.add(sec); break; } }

  // 分岐の開通していない側(根元からの最初の辺)
  const bstate = new Map(st.branches.map((b) => [b[0], { crossed: !!b[1], locked: !!b[2] }]));
  const dimEdges = new Set();
  for (const b of L.branches.values()) {
    if (!b.stem) continue;
    const s = bstate.get(b.name);
    for (const key of (s && s.crossed ? b.pathS : b.pathC) || []) dimEdges.add(key);
  }

  const root = sv("g");
  // 駅の帯と名前
  const gSt = sv("g");
  for (const s of L.stations) {
    const x0 = X(L.sx(s.s0 - 350)), x1 = X(L.sx(s.s1 + 350));
    if (x1 < -50 || x0 > W + 50) continue;
    gSt.append(sv("rect", { x: x0, y: 34, width: Math.max(2, x1 - x0), height: H - 52, fill: "#ffffff", "fill-opacity": "0.03" }));
    const cx = X(L.sx(s.center));
    const label = s.name;
    const w = Math.max(56, label.length * 15 + 22);
    gSt.append(sv("rect", { x: cx - w / 2, y: 10, width: w, height: 22, fill: "#00775a" }));
    gSt.append(sv("text", { x: cx, y: 26, "text-anchor": "middle", fill: "#ffffff", "font-size": 13, "font-weight": 700, "letter-spacing": "0.12em" }, label));
  }
  root.append(gSt);

  // 線路(区間ごとに 1 本の path にまとめる)
  const paths = new Map(); // key -> d
  const add = (key, a, b) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    if ((x1 < -50 && x2 < -50) || (x1 > W + 50 && x2 > W + 50)) return;
    paths.set(key, (paths.get(key) || "") + `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
  };
  // 全体を見ているとき(縮小時)は、本線から 3 段以上離れた線(車庫など)を描かずに箱でまとめる
  const collapse = k < 0.06;
  const DEEP = 3;
  const deepU = [];
  for (const e of L.edges) {
    if (collapse) {
      const na = L.N.get(e.a), nb = L.N.get(e.b);
      if (Math.abs(na.lane) >= DEEP && Math.abs(nb.lane) >= DEEP) {
        deepU.push({ u: na.u, side: Math.sign(na.lane), occ: occ.has(e.a) || occ.has(e.b) });
        continue;
      }
    }
    let cls;
    if (dimEdges.has(e.key)) cls = "dim";
    else if (V.mode === "block" ? occSections.has(e.section) : occ.has(e.a) && occ.has(e.b)) cls = "occ";
    else cls = "track";
    add(cls, e.a, e.b);
  }
  const gTr = sv("g", { "stroke-linecap": "butt", fill: "none" });
  const trackW = Math.max(2.5, Math.min(5, 2 + k * 6));
  if (paths.has("dim")) gTr.append(sv("path", { d: paths.get("dim"), stroke: "#2f3633", "stroke-width": trackW }));
  if (paths.has("track")) gTr.append(sv("path", { d: paths.get("track"), stroke: "#c7cfca", "stroke-width": trackW }));
  if (paths.has("occ")) {
    gTr.append(sv("path", { d: paths.get("occ"), stroke: "#ff3b2f", "stroke-width": trackW + 0.5 }));
  }
  root.append(gTr);
  if (deepU.length) {
    // 近いものどうしで 1 つの箱に
    deepU.sort((p, q) => p.side - q.side || p.u - q.u);
    const boxes = [];
    for (const d of deepU) {
      const b = boxes[boxes.length - 1];
      if (b && b.side === d.side && d.u - b.u1 < 1500) { b.u1 = Math.max(b.u1, d.u); b.occ ||= d.occ; }
      else boxes.push({ side: d.side, u0: d.u, u1: d.u, occ: d.occ });
    }
    const gDeep = sv("g");
    for (const b of boxes) {
      const x0 = X(b.u0) - 6, x1 = X(b.u1) + 6;
      if (x1 < -50 || x0 > W + 50) continue;
      const yA = cy - b.side * (DEEP - 0.5) * LANE_PX, yB = cy - b.side * (DEEP + 0.9) * LANE_PX;
      const y0 = Math.min(yA, yB), h = Math.abs(yB - yA);
      const w = Math.max(64, x1 - x0);
      const bx = (x0 + x1) / 2 - w / 2;
      gDeep.append(sv("rect", { x: bx, y: y0, width: w, height: h, fill: "#101614", stroke: b.occ ? "#ff3b2f" : "#5a625f", "stroke-width": 1.2, rx: 3 }));
      gDeep.append(sv("text", { x: bx + w / 2, y: y0 + h / 2 + 4, "text-anchor": "middle", fill: b.occ ? "#ff7a70" : "#8c9893", "font-size": 11 }, b.occ ? "側線・車庫(在線あり)" : "側線・車庫"));
      gDeep.append(sv("title", null, "拡大すると側線・車庫の線を表示します"));
    }
    root.append(gDeep);
  }

  // 区間の切れ目(信号の位置に小さな絶縁の印)
  const gIns = sv("g", { stroke: "#07090a", "stroke-width": 2 });
  for (const s of L.signals) {
    const n = L.N.get(s.node);
    if (!visible(n.u) || (collapse && Math.abs(n.lane) >= DEEP)) continue;
    const [x, y] = P(s.node);
    gIns.append(sv("line", { x1: x, y1: y - trackW, x2: x, y2: y + trackW }));
  }
  root.append(gIns);

  // 車止め(行き止まりの端)
  const gEnd = sv("g", { stroke: "#c7cfca", "stroke-width": 2.5, "stroke-linecap": "square" });
  for (const n of L.N.values()) {
    if (n.adj.size !== 1 || !visible(n.u) || (collapse && Math.abs(n.lane) >= DEEP)) continue;
    const other = L.N.get([...n.adj][0]);
    const dirX = Math.sign(n.u - other.u) || 1;
    const [x, y] = P(n.id);
    gEnd.append(sv("line", { x1: x + dirX * 2, y1: y - 6, x2: x + dirX * 2, y2: y + 6 }));
  }
  root.append(gEnd);

  // 文字が重なるときは後から置くほうを省く(拡大すると全部出る)
  const labelBoxes = [];
  const fitsLabel = (x, y, w, h) => {
    if (labelBoxes.some((b) => x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h)) return false;
    labelBoxes.push({ x, y, w, h });
    return true;
  };
  const textW = (s, size) => [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? size : size * 0.6), 0);

  // 分岐の番号と向き
  const gBr = sv("g", { "font-size": 10, fill: "#8c9893" });
  if (k > 0.05) {
    for (const b of L.branches.values()) {
      const n = b.stem && L.N.get(b.stem);
      if (!n || !visible(n.u) || (collapse && Math.abs(n.lane) >= DEEP)) continue;
      const [x, y] = P(b.stem);
      const s = bstate.get(b.name) || {};
      const num = b.name.replace(/\D+/g, "");
      const below = n.lane <= 0;
      const ty = below ? y + 22 + Math.max(0, -n.lane) * 0 : y - 14;
      gBr.append(sv("circle", { cx: x, cy: y, r: 2.6, fill: s.locked ? "#ffb21e" : "#6c7873" }));
      const txt = `${num} ${s.crossed ? "反" : "定"}`;
      const tw = textW(txt, 10);
      if (fitsLabel(x - tw / 2, ty - 9, tw, 11)) gBr.append(sv("text", { x, y: ty, "text-anchor": "middle" }, txt));
    }
  }
  root.append(gBr);

  // 信号機
  const aspects = new Map(st.signals.map((s) => [s[0], s[1]]));
  const gSig = sv("g");
  const showName = k > 0.3;
  for (const s of L.signals) {
    const n = L.N.get(s.node);
    if (!visible(n.u) || (collapse && Math.abs(n.lane) >= DEEP)) continue;
    const fwdId = s.dir > 0 ? (n.next || n.nextS) : (n.prev || n.prevS);
    const fwd = fwdId && L.N.get(fwdId);
    const right = fwd ? fwd.u >= n.u : s.dir > 0;
    const [x, y] = P(s.node);
    const x0 = x;
    const side = right ? -1 : 1; // 左側通行: 右へ進む列車の信号は上、左へ進む列車の信号は下
    const a = aspects.get(s.key) || 0;
    const r = Math.max(2.6, Math.min(4.2, 2.4 + k * 5));
    const yy = y + side * (r + 9);
    const g = sv("g");
    if (!s.stack) g.append(sv("line", { x1: x, y1: y + side * 3, x2: x, y2: yy, stroke: "#7c8883", "stroke-width": 1.2 }));
    if (s.shunt) {
      // 入換信号機: 白い灯 2 つ。停止は横に並び、進行は斜め(45 度)に並ぶ
      const go = a > 0 && a < 5;
      const dx = right ? -1 : 1;
      const w = 4 * r + 4;
      // 本線の信号機と同じ柱にあるときは、本線の灯器の隣(進む向きの手前側)に並べる
      const x = s.stack ? x0 + dx * (2 * (2 * r + 1.5) + 6) : x0;
      if (s.stack) g.append(sv("line", { x1: x0, y1: yy, x2: x, y2: yy, stroke: "#7c8883", "stroke-width": 1 }));
      const bx0 = right ? x - w : x;
      g.append(sv("rect", { x: bx0, y: yy - 2 * r - 2, width: w, height: 4 * r + 4, fill: "#000", stroke: "#4a5450", "stroke-width": 0.8 }));
      const p0 = [x + dx * (r + 2), yy + r];
      const p1 = go ? [x + dx * (3 * r + 2), yy - r] : [x + dx * (3 * r + 2), yy + r];
      for (const [cx, cy] of [p0, p1]) g.append(sv("circle", { cx, cy, r: r * 0.85, fill: a ? "#f2f4f3" : "#3b4340" }));
    } else {
      const lamps = ASPECTS[a] || ["off"];
      const len = lamps.length * (2 * r + 1.5) + 2;
      const bx0 = right ? x - len : x;
      g.append(sv("rect", { x: bx0, y: yy - r - 1.5, width: len, height: 2 * r + 3, fill: "#000", stroke: "#4a5450", "stroke-width": 0.8 }));
      lamps.forEach((c, i) => {
        const cx = right ? x - 1 - r - i * (2 * r + 1.5) : x + 1 + r + i * (2 * r + 1.5);
        g.append(sv("circle", { cx, cy: yy, r, fill: LAMP[c] }));
      });
    }
    if (showName && !s.stack) {
      // 名前は灯器の外側(線路から遠い側)に、灯器と同じ向きへ寄せて書く。ほかの文字と重なるときは省く
      const nm = s.name.replace(/^.*:/, "");
      const tw = textW(nm, 9.5);
      const tx = right ? x - 1 : x + 1, ty = yy + side * (2 * r + 6) + (side > 0 ? 3 : 0);
      if (fitsLabel(right ? tx - tw : tx, ty - 8.5, tw, 10.5)) {
        g.append(sv("text", { x: tx, y: ty, "text-anchor": right ? "end" : "start", fill: "#8c9893", "font-size": 9.5 }, nm));
      }
    }
    g.append(sv("title", null, `${s.name}:${signalText(s, a)}`));
    gSig.append(g);
  }
  root.append(gSig);

  // 列車番号の窓
  const gTn = sv("g");
  const placed = [];
  const showSub = k > 0.12;
  const sorted = [...st.trains].sort((a, b) => a.no.localeCompare(b.no));
  for (const t of sorted) {
    const head = headNode(L, t.nodes, t.dir);
    if (!head || !visible(head.u)) continue;
    const fwdId = t.dir > 0 ? (head.next || head.nextS) : (head.prev || head.prevS);
    const fwd = fwdId && L.N.get(fwdId);
    let right;
    if (fwd) right = fwd.u >= head.u;
    else { const avg = t.nodes.reduce((s, id) => s + (L.N.get(id)?.u || 0), 0) / t.nodes.length; right = head.u >= avg; }
    const [hx, hy] = P(head.id);
    const side = right ? -1 : 1;
    const w = 58, h = showSub ? 34 : 20;
    let bx = right ? hx - w + 6 : hx - 6;
    let by = side < 0 ? hy - 30 - h : hy + 30;
    // 重なったら外へずらす
    for (let i = 0; i < 6 && placed.some((p) => bx < p.x + p.w && p.x < bx + w && by < p.y + p.h && p.y < by + h); i++) by += side * (h + 4);
    placed.push({ x: bx, y: by, w, h });
    const g = sv("g", { class: "tn", "data-no": t.no });
    g.append(sv("line", { x1: hx, y1: hy, x2: hx, y2: side < 0 ? by + h : by, stroke: "#ffb21e", "stroke-opacity": 0.55, "stroke-width": 1 }));
    g.append(sv("rect", { x: bx, y: by, width: w, height: h, fill: "#000", stroke: "#5a625f", "stroke-width": 1 }));
    const tri = right
      ? `M${bx + w - 9} ${by + 5}L${bx + w - 3} ${by + 10}L${bx + w - 9} ${by + 15}Z`
      : `M${bx + 9} ${by + 5}L${bx + 3} ${by + 10}L${bx + 9} ${by + 15}Z`;
    g.append(sv("path", { d: tri, fill: "#ffb21e" }));
    g.append(sv("text", { x: bx + w / 2 + (right ? -4 : 4), y: by + 15, "text-anchor": "middle", fill: "#ffb21e", "font-size": 14, "font-weight": 700, "font-family": "SF Mono, Menlo, Consolas, monospace", "letter-spacing": "0.06em" }, t.no));
    if (showSub) {
      const tc = typeClass(t.type);
      g.append(sv("line", { x1: bx + 3, y1: by + 20, x2: bx + w - 3, y2: by + 20, stroke: "#262c2a" }));
      g.append(sv("text", { x: bx + w / 2, y: by + 30, "text-anchor": "middle", fill: TYPE_COLOR[tc], "font-size": 10, "font-weight": 700 }, `${t.type || "-"} ${t.dest || ""}`.trim()));
    }
    g.addEventListener("pointerenter", (ev) => showTip(ev, t));
    g.addEventListener("pointermove", (ev) => moveTip(ev));
    g.addEventListener("pointerleave", hideTip);
    gTn.append(g);
  }
  root.append(gTn);

  // 方面の表示
  const gEnds = sv("g", { "font-size": 11, fill: "#7e8a85" });
  gEnds.append(sv("text", { x: 12, y: H - 10 }, "← " + (L.stations[0]?.name || "") + " 方面"));
  gEnds.append(sv("text", { x: W - 12, y: H - 10, "text-anchor": "end" }, (L.stations[L.stations.length - 1]?.name || "") + " 方面 →"));
  root.append(gEnds);

  board.replaceChildren(root);
}

// ---------- 列車の詳細(ポップアップ)
const tip = $("tip");
function notchText(n) {
  if (n <= -9) return "非常";
  if (n < 0) return "B" + (-n);
  if (n > 0) return "P" + n;
  return "切";
}
function doorText(t) {
  if (t.doorL && t.doorR) return "両側開";
  if (t.doorL) return "左開";
  if (t.doorR) return "右開";
  return "閉";
}
function crewText(t) {
  if (t.npc || t.auto) return "自動運転";
  return t.driver ? "運転中" : "無人";
}
function trainState(t) {
  const moving = t.speed > 0;
  if (moving) return "走行中";
  if (t.notch <= -9) return "停車(非常)";
  if (t.doorL || t.doorR) return "停車(ドア" + doorText(t) + ")";
  return "停車中";
}
function crossedFn() {
  const m = new Map((V.state?.branches || []).map((b) => [b[0], !!b[1]]));
  return (name) => !!(name && m.get(name));
}
function aheadText(t) {
  const L = V.layout;
  if (!L) return null;
  const r = signalAhead(L, t, crossedFn());
  if (!r) return null;
  const a = new Map((V.state?.signals || []).map((s) => [s[0], s[1]])).get(r.sg.key) || 0;
  return { name: r.sg.name, aspect: a, text: signalText(r.sg, a), dist: Math.round(r.dist) };
}
function whereIs(t) {
  const L = V.layout;
  const head = headNode(L, t.nodes, t.dir);
  if (!head) return "-";
  for (const s of L.stations) if (head.s >= s.s0 - 400 && head.s <= s.s1 + 400) return s.name + " 駅";
  const fwdId = t.dir > 0 ? (head.next || head.nextS) : (head.prev || head.prevS);
  const fwd = fwdId && L.N.get(fwdId);
  const up = fwd ? fwd.s >= head.s : true;
  let before = null, after = null;
  for (const s of L.stations) { if (s.center < head.s) before = s; else if (!after) after = s; }
  const [from, to] = up ? [before, after] : [after, before];
  if (from && to) return `${from.name} → ${to.name} 間`;
  if (to) return `${to.name} 手前`;
  if (from) return `${from.name} 先`;
  return "-";
}
function showTip(ev, t) {
  tip.replaceChildren();
  const line1 = el("div"); line1.append(el("b", null, t.no), document.createTextNode(`  ${t.type || ""} ${t.dest ? t.dest + "行" : ""}`));
  const rows = [
    ["位置", whereIs(t)],
    ["車両", [t.model, t.cars ? t.cars + "両" : ""].filter(Boolean).join(" ") || "-"],
    ["速度", `${t.speed} km/h` + (t.max ? `(最高 ${t.max})` : "")],
    ["ノッチ", notchText(t.notch)],
    ["ドア", doorText(t)],
    ["運転", crewText(t)],
  ];
  const ah = aheadText(t);
  if (ah) rows.push(["前方の信号", `${ah.name} ${ah.text}・${ah.dist} m 先`]);
  tip.append(line1);
  const dl = el("dl");
  for (const [k, v] of rows) dl.append(el("dt", null, k), el("dd", null, v));
  tip.append(dl);
  tip.hidden = false;
  moveTip(ev);
}
function moveTip(ev) {
  const r = panel.getBoundingClientRect();
  let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
  if (x + 240 > r.width) x -= 260;
  if (y + 170 > r.height) y -= 180;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
function hideTip() { tip.hidden = true; }

// ---------- 列車の表
function renderTable() {
  const L = V.layout;
  const st = V.state;
  const rows = $("train-rows");
  rows.replaceChildren();
  const trains = [...(st?.trains || [])].sort((a, b) => a.no.localeCompare(b.no));
  $("train-count").textContent = trains.length;
  $("train-empty").hidden = trains.length > 0;
  for (const t of trains) {
    const tr = el("tr");
    const td = (child, cls) => { const c = el("td", cls ? { class: cls } : null); if (typeof child === "string") c.textContent = child; else c.append(child); return c; };
    const ah = aheadText(t);
    const sig = el("span", { class: "sig" });
    if (ah) {
      sig.append(el("i", { class: "sig-lamp a" + ah.aspect }), document.createTextNode(`${ah.name} ${ah.text}`));
      sig.append(el("small", null, ` ${ah.dist} m`));
    } else sig.textContent = "-";
    const car = [t.model, t.cars ? t.cars + "両" : ""].filter(Boolean).join(" ") || "-";
    tr.append(
      td(el("span", { class: "lban" }, t.no)),
      td(el("span", { class: "type " + typeClass(t.type) }, t.type || "-")),
      td(t.dest || "-"),
      td(L ? whereIs(t) : "-"),
      td(t.speed + " km/h", "num"),
      td(el("span", { class: "notch" + (t.notch <= -9 ? " eb" : t.notch < 0 ? " b" : t.notch > 0 ? " p" : "") }, notchText(t.notch))),
      td(sig),
      td(el("span", { class: "state" + (t.speed > 0 ? " run" : "") }, trainState(t) + "・" + crewText(t))),
      td(car, "car"),
    );
    tr.addEventListener("click", () => {
      const head = headNode(L, t.nodes, t.dir);
      if (!head) return;
      const span = 1400;
      fitRange(L.sx(head.s - span), L.sx(head.s + span));
      setJump(null);
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    rows.append(tr);
  }
}

// ======================================================= 入口
function route() {
  const sid = new URLSearchParams(location.search).get("sid");
  if (!sid) return showPick();
  openServer(sid, sid === "studio" ? "Studio(テスト)" : "サーバー", sid === "studio" ? "studio" : "live");
  // URL から直接開いたときは、一覧からサーバー名を引く
  api("/servers").then((d) => {
    const s = d.servers.find((x) => x.sid === sid);
    if (s && V.sid === sid) { $("view-name").textContent = s.name; $("view-kind").hidden = s.kind !== "studio"; }
  }).catch(() => {});
}
window.addEventListener("popstate", route);
route();
