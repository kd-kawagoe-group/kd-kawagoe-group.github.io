// 線路ノード(ゲームの座標)から、運行表示盤のような「横一直線の配線図」を自動で作る。
// 本線(端から端までいちばん長い、直進側を通る道)を横軸にし、ほかの線は本線からの横のずれで段(番線)を決める。

const LANE_STUDS = 15; // 線路の間隔(studs)。これで横のずれを段に直す

export function buildLayout(map) {
  const N = new Map();
  for (const r of map.nodes) {
    N.set(r[0], {
      id: r[0], x: r[1], z: r[2],
      next: r[3], prev: r[4], nextS: r[5], nextC: r[6], prevS: r[7], prevC: r[8],
      branch: r[9], role: r[10], stop: !!r[11],
      adj: new Set(),
    });
  }
  // つながりは「お互いに相手を指している」リンクだけを使う。
  // 片方からしか指していないリンクは、停車位置の重ねノードや見た目だけの渡り線の点で、列車はそこを通らない
  const LINKS = ["next", "prev", "nextS", "nextC", "prevS", "prevC"];
  const refs = (n, id) => LINKS.some((k) => n[k] === id);
  for (const n of N.values()) {
    for (const k of LINKS) {
      const v = n[k];
      if (!v || v === n.id || !N.has(v)) continue;
      if (!refs(N.get(v), n.id)) continue;
      n.adj.add(v);
      N.get(v).adj.add(n.id);
    }
  }
  // どこにもつながらない小さな切れ端(数ノード)は描かない
  {
    const seen = new Set();
    for (const n of N.values()) {
      if (seen.has(n.id)) continue;
      const comp = [n.id]; seen.add(n.id);
      for (let i = 0; i < comp.length; i++) for (const v of N.get(comp[i]).adj) if (!seen.has(v)) { seen.add(v); comp.push(v); }
      if (comp.length < 8) for (const id of comp) N.delete(id);
    }
    for (const n of N.values()) for (const v of [...n.adj]) if (!N.has(v)) n.adj.delete(v);
  }

  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ---- 本線: 行き止まり同士でいちばん遠い組。ただし分岐の分かれる側(渡り線を含む)を通る回数がいちばん少ない道を選ぶ。
  // 以前は「いちばん遠い組」だけで選んでいたので、複線区間で下の線の端と上の線の端が選ばれ、
  // 本線が渡り線を斜めに渡って、もう 1 本の線が左右で上下逆の段になり線が交差していた(川越〜南古谷の 119/120 渡り線など)
  const ends = [...N.values()].filter((n) => n.adj.size === 1).map((n) => n.id);
  const DIVERGE_COST = 1e6; // 分かれる側を 1 回通るごとに足す(本当の長さとは別に数える)
  const isDiv = (a, b) => a.role === "diverge" || b.role === "diverge";
  let weight = (a, b) => dist(a, b) * (isDiv(a, b) ? 1.6 : 1);
  function dijkstra(src) {
    const d = new Map([[src, 0]]);
    const prev = new Map();
    const done = new Set();
    // ノード数が数千なので単純な優先度付きキューで十分
    const heap = [[0, src]];
    while (heap.length) {
      let bi = 0;
      for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
      const [du, u] = heap.splice(bi, 1)[0];
      if (done.has(u)) continue;
      done.add(u);
      const nu = N.get(u);
      for (const v of nu.adj) {
        const nd = du + weight(nu, N.get(v));
        if (nd < (d.get(v) ?? Infinity)) { d.set(v, nd); prev.set(v, u); heap.push([nd, v]); }
      }
    }
    return { d, prev };
  }
  // 1) まず線全体の両端(いちばん遠い行き止まりの組)を見つける
  let best = null;
  for (const a of ends) {
    const r = dijkstra(a);
    for (const b of ends) {
      if (b === a) continue;
      const dd = r.d.get(b);
      if (dd !== undefined && (!best || dd > best.len)) best = { a, b, len: dd, prev: r.prev };
    }
  }
  // 2) 両端のそれぞれ近く(終点駅の複数の線の端)から 1 つずつ選び、分かれる側を通る回数がいちばん少ない組にする
  if (best) {
    const near = (id) => ends.filter((e) => dist(N.get(e), N.get(id)) < 900);
    const SA = near(best.a), SB = new Set(near(best.b));
    weight = (a, b) => dist(a, b) + (isDiv(a, b) ? DIVERGE_COST : 0);
    let pick = null;
    for (const a of SA) {
      const r = dijkstra(a);
      for (const b of SB) {
        const dd = r.d.get(b);
        if (dd === undefined || b === a) continue;
        const div = Math.floor(dd / DIVERGE_COST + 1e-9), len = dd - div * DIVERGE_COST;
        if (!pick || div < pick.div || (div === pick.div && len > pick.len)) pick = { a, b, len, div, prev: r.prev };
      }
    }
    if (pick) best = pick;
  }
  let main = [];
  if (best) {
    for (let c = best.b; c !== undefined; c = best.prev.get(c)) main.push(c);
    main.reverse();
  } else {
    main = [...N.keys()];
  }
  // 川越側(z が大きい側)を左、指扇側を右にする
  if (N.get(main[0]).z < N.get(main[main.length - 1]).z) main.reverse();
  const onMain = new Set(main);

  // ---- 本線のキロ程(studs)
  const mainS = [0];
  for (let i = 1; i < main.length; i++) mainS.push(mainS[i - 1] + dist(N.get(main[i - 1]), N.get(main[i])));
  main.forEach((id, i) => { const n = N.get(id); n.s = mainS[i]; n.off = 0; });
  const total = mainS[mainS.length - 1] || 1;

  // ---- 本線以外のノードを本線へ投影(キロ程と横のずれ)
  const segs = [];
  for (let i = 1; i < main.length; i++) {
    const a = N.get(main[i - 1]), b = N.get(main[i]);
    segs.push({ ax: a.x, az: a.z, dx: b.x - a.x, dz: b.z - a.z, s0: mainS[i - 1], len: mainS[i] - mainS[i - 1] });
  }
  for (const n of N.values()) {
    if (onMain.has(n.id)) continue;
    let bd = Infinity, bs = 0, bo = 0;
    for (const g of segs) {
      const L2 = g.dx * g.dx + g.dz * g.dz || 1;
      let t = ((n.x - g.ax) * g.dx + (n.z - g.az) * g.dz) / L2;
      t = Math.max(0, Math.min(1, t));
      const px = g.ax + g.dx * t, pz = g.az + g.dz * t;
      const d2 = (n.x - px) ** 2 + (n.z - pz) ** 2;
      if (d2 < bd) {
        bd = d2;
        bs = g.s0 + g.len * t;
        const cross = g.dx * (n.z - g.az) - g.dz * (n.x - g.ax);
        // 上下も反転する(川越を左にしたうえで、2番線・3番線などが本線の上側に来る向き)
        bo = -Math.sign(cross) * Math.sqrt(d2);
      }
    }
    n.s = bs; n.off = bo;
  }

  // ---- 線を「分かれ目から分かれ目まで」の区切り(チェーン)に分け、チェーンごとに段を決める
  const isJunction = (n) => n.adj.size !== 2;
  const chainOf = new Map();
  const chains = [];
  for (const start of N.values()) {
    if (chainOf.has(start.id) || isJunction(start)) continue;
    // 両側へ伸ばす
    const ids = [start.id];
    chainOf.set(start.id, chains.length);
    const ends2 = [];
    for (const first of start.adj) {
      let prevId = start.id, cur = first;
      const part = [];
      while (cur && !chainOf.has(cur) && !isJunction(N.get(cur))) {
        part.push(cur);
        chainOf.set(cur, chains.length);
        const nx = [...N.get(cur).adj].find((v) => v !== prevId);
        prevId = cur; cur = nx;
      }
      ends2.push(cur && isJunction(N.get(cur)) ? cur : null);
      if (ends2.length === 1) ids.unshift(...part.reverse()); else ids.push(...part);
    }
    chains.push({ ids, ends: ends2, main: ids.some((i) => onMain.has(i)) });
  }
  // 分かれ目のノード同士が直接つながっている所は、長さ 0 のチェーンとして扱う
  for (const n of N.values()) {
    if (!isJunction(n)) continue;
    for (const v of n.adj) {
      if (isJunction(N.get(v)) && n.id < v) chains.push({ ids: [], ends: [n.id, v], main: onMain.has(n.id) && onMain.has(v) });
    }
  }
  // ---- 本線以外の線のキロ程を「線に沿った長さ」で決め直す
  // 本線へ直角に近い角度で出ていく線(車庫への引き込みなど)は、投影すると同じキロ程に縮んで縦の線になってしまう。
  // 分かれ目(両端)のキロ程が分かっている線は両端の間に長さの割合で並べ、片側だけ分かっている線(行き止まり・車庫)は
  // その分かれ目から線の長さぶん横へ伸ばす。分かれ目から順に外へ広げていく
  {
    const known = new Set(onMain);
    const projS = new Map([...N.values()].map((n) => [n.id, n.s]));
    for (const n of N.values()) n.ps = n.s; // 投影したキロ程(駅の範囲を決めるのに使う)
    const arcOf = (c) => {
      const a = [0];
      let prev = c.ends[0] ? N.get(c.ends[0]) : null;
      for (const id of c.ids) {
        const n = N.get(id);
        a.push(a[a.length - 1] + (prev ? dist(prev, n) : 0));
        prev = n;
      }
      const tail = c.ends[1] && prev ? dist(prev, N.get(c.ends[1])) : 0;
      return { a: a.slice(1), total: a[a.length - 1] + tail };
    };
    let todo = chains.filter((c) => c.ids.length && !c.ids.some((i) => onMain.has(i)));
    // 本線とほぼ平行に走る線(車庫の留置線・駅の副本線など)は、投影したキロ程のままにする。
    // 線に沿った長さで並べ直すと、カーブの外側の線ほど長くなって本当の位置からずれ、車庫の線が横に伸びて順番が崩れていた
    todo = todo.filter((c) => {
      const { total } = arcOf(c);
      const ps = c.ids.map((id) => projS.get(id));
      const span = Math.max(...ps) - Math.min(...ps);
      if (total > 0 && span / total >= 0.85) {
        for (const id of c.ids) known.add(id);
        for (const e of c.ends) if (e) known.add(e);
        return false;
      }
      return true;
    });
    for (let pass = 0; pass < 50 && todo.length; pass++) {
      let progress = false;
      for (const both of [true, false]) {
        for (let i = todo.length - 1; i >= 0; i--) {
          const c = todo[i];
          const [A, B] = c.ends;
          const kA = A && known.has(A), kB = B && known.has(B);
          if (both ? !(kA && kB) : !(kA || kB)) continue;
          const { a, total } = arcOf(c);
          if (kA && kB && Math.abs(N.get(B).s - N.get(A).s) > 5) {
            const sA = N.get(A).s, sB = N.get(B).s;
            c.ids.forEach((id, j) => { N.get(id).s = sA + (sB - sA) * (a[j] / (total || 1)); });
          } else {
            // 片側だけ: 分かっている側から、遠い端の投影の向きへ伸ばす
            const fromA = kA;
            const base = N.get(fromA ? A : B).s;
            const far = fromA ? c.ids[c.ids.length - 1] : c.ids[0];
            const dir = Math.sign(projS.get(far) - base) || 1;
            c.ids.forEach((id, j) => {
              const along = fromA ? a[j] : total - a[j];
              N.get(id).s = base + dir * along;
            });
            const other = fromA ? B : A;
            if (other && !known.has(other)) { N.get(other).s = base + dir * total; known.add(other); }
          }
          for (const id of c.ids) known.add(id);
          todo.splice(i, 1);
          progress = true;
        }
        if (progress) break;
      }
      if (!progress) break;
    }
  }
  // ---- 車庫など、本線から離れた大きなまとまり: まとまり自身の向きで並べ直す
  // 2026-12-17: 車庫は本線に対して斜めに置かれているので、本線へ投影すると、平行な留置線どうしでも
  // 線に沿って横のずれが変わり、順番が入れかわったように見えていた(はしごがジグザグになる原因)。
  // まとまりの向き(点の広がりがいちばん大きい向き)を横軸にして、本線とつながる所の位置に合わせて置き直す
  const yards = [];
  {
    const seen = new Set(onMain);
    for (const start of N.values()) {
      if (seen.has(start.id)) continue;
      const comp = [start]; seen.add(start.id);
      for (let i = 0; i < comp.length; i++) for (const v of comp[i].adj) if (!seen.has(v)) { seen.add(v); comp.push(N.get(v)); }
      if (comp.length < 300) continue;
      // 向き(主成分)
      let cx = 0, cz = 0;
      for (const n of comp) { cx += n.x; cz += n.z; }
      cx /= comp.length; cz /= comp.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const n of comp) { const dx = n.x - cx, dz = n.z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
      const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
      let ux = Math.cos(ang), uz = Math.sin(ang);
      // 本線とつながる点(まとまりの中で本線のとなりにある点)
      const anchors = comp.filter((n) => [...n.adj].some((v) => onMain.has(v)));
      if (!anchors.length) continue;
      // キロ程が増える向きにそろえる
      const along = (n) => (n.x - cx) * ux + (n.z - cz) * uz;
      // along と投影キロ程の相関で向きを決める
      let cov = 0; const mps = comp.reduce((a, n) => a + n.ps, 0) / comp.length;
      for (const n of comp) cov += along(n) * (n.ps - mps);
      if (cov < 0) { ux = -ux; uz = -uz; }
      const lat = (n) => -((ux * (n.z - cz)) - (uz * (n.x - cx))); // bo と同じ向き(正 = 上)
      const aS = anchors.reduce((a, n) => a + n.s, 0) / anchors.length;
      const aA = anchors.reduce((a, n) => a + along(n), 0) / anchors.length;
      const aO = anchors.reduce((a, n) => a + n.off, 0) / anchors.length;
      const aL = anchors.reduce((a, n) => a + lat(n), 0) / anchors.length;
      const yardId = yards.length;
      yards.push(comp);
      for (const n of comp) {
        n.s = aS + (along(n) - aA);
        n.off = aO + (lat(n) - aL);
        n.yard = yardId;
      }
    }
  }
  for (const c of chains) {
    const ss = c.ids.map((i) => N.get(i).s);
    c.s0 = ss.length ? Math.min(...ss) : 0; c.s1 = ss.length ? Math.max(...ss) : 0;
    const offs = c.ids.map((i) => N.get(i).off).sort((a, b) => a - b);
    c.med = offs.length ? offs[Math.floor(offs.length / 2)] : 0;
    if (c.main) { c.lane = 0; continue; }
    const bothJ = c.ends.length === 2 && c.ends[0] && c.ends[1];
    // 本線とほぼ同じ所を通る短い線(停車位置の重ねノードなど)は本線と同じ段
    if (bothJ && Math.max(...offs.map(Math.abs)) < LANE_STUDS * 0.4 && c.s1 - c.s0 < 300) { c.lane = 0; c.overlay = true; continue; }
    // 分岐と分岐の間の短い渡り線は、両端の段を斜めに結ぶ
    if (bothJ && c.s1 - c.s0 < 120) { c.connector = true; continue; }
    // 両端とも分岐の「分かれる側」から出ている線は渡り線(長くても段を持たせない)。
    // 段を持たせると、渡り線の根元の分かれ目がその段に引っぱられて、本当の線が途中で段差になっていた
    if (bothJ && c.ids.length && N.get(c.ids[0]).role === "diverge" && N.get(c.ids[c.ids.length - 1]).role === "diverge" && c.s1 - c.s0 < 600) { c.connector = true; continue; }
  }
  // ---- 段(縦の位置)。指令盤なので線は水平・整数の段にし、斜めは分かれ目のそばだけにする。
  // 2026-12-17: 以前は「本線からの横のずれの真ん中の値」が近い順に段を詰めていたので、車庫の扇形の線や
  // 複線の渡り線で、本当とは上下の順番が逆の段に置かれ、線が交差したり分かれ目がジグザグになったりしていた。
  // いまは、横に重なっている 2 本の線について「重なっている所で本当はどちらが上か」を調べ、その順番を守って段を決める
  const MAX_LANE = 14;
  // 本当の横のずれ(段の単位)。座標は整数に丸めて届くので、線に沿って前後 3 点で平均してならす
  for (const n of N.values()) n.cl = n.off / LANE_STUDS;
  for (const c of chains) {
    if (c.main || c.ids.length < 5) continue;
    const raw = c.ids.map((i) => N.get(i).cl);
    c.ids.forEach((id, j) => {
      let sum = 0, cnt = 0;
      for (let k = Math.max(0, j - 3); k <= Math.min(raw.length - 1, j + 3); k++) { sum += raw[k]; cnt++; }
      N.get(id).cl = sum / cnt;
    });
  }
  const layered = chains.filter((c) => !c.main && !c.overlay && !c.connector && c.ids.length);
  for (const c of layered) {
    c.pts = c.ids.map((i) => N.get(i)).map((n) => [n.s, n.cl]).sort((p, q) => p[0] - q[0]);
    const cls = c.pts.map((p) => p[1]).sort((p, q) => p - q);
    c.mcl = cls[Math.floor(cls.length / 2)];
    c.side = c.mcl >= 0 ? 1 : -1;
  }
  // 区間 [a, b] での平均の横のずれ
  const meanIn = (c, a, b) => {
    let sum = 0, cnt = 0;
    for (const [ps, cl] of c.pts) if (ps >= a && ps <= b) { sum += cl; cnt++; }
    if (cnt) return sum / cnt;
    // 点が無ければ、いちばん近い点
    let best = c.pts[0];
    for (const p of c.pts) if (Math.abs(p[0] - (a + b) / 2) < Math.abs(best[0] - (a + b) / 2)) best = p;
    return best[1];
  };
  // 2 本の線のどちらが上か(本当の位置で)。本線からの横のずれは、本線と斜めに置かれた車庫などでは線に沿って
  // 変わってしまい、平行な線どうしでも順番が入れかわって見える。そこで、A の点から B のいちばん近い点への向きを、
  // A のその場所の進む向き(キロ程が増える向き)から見て左右どちらかで決める。1 = A が上、-1 = B が上、0 = 分からない
  const sgnUp = (t, dx, dz) => -Math.sign(t[0] * dz - t[1] * dx); // 本線への投影(bo)と同じ向きの決め方
  function aboveOf(A, B, lo, hi) {
    const as = A.ids.map((i) => N.get(i)).filter((n) => n.s >= lo && n.s <= hi);
    const bs = B.ids.map((i) => N.get(i));
    if (!as.length || !bs.length) return 0;
    const stepK = Math.max(1, Math.floor(as.length / 12));
    let vote = 0;
    for (let k = 0; k < as.length; k += stepK) {
      const n = as[k];
      // 進む向き: となりの点(キロ程の大きい方へ)
      const nb = [...n.adj].map((v) => N.get(v));
      if (!nb.length) continue;
      const fwd = nb.reduce((p, q) => (q.s > p.s ? q : p));
      const back = nb.reduce((p, q) => (q.s < p.s ? q : p));
      let t = [fwd.x - back.x, fwd.z - back.z];
      if (fwd === back) t = fwd.s >= n.s ? [fwd.x - n.x, fwd.z - n.z] : [n.x - fwd.x, n.z - fwd.z];
      let m = bs[0], md = Infinity;
      for (const q of bs) { const d = (q.x - n.x) ** 2 + (q.z - n.z) ** 2; if (d < md) { md = d; m = q; } }
      if (md > 400 ** 2) continue;
      vote += sgnUp(t, n.x - m.x, n.z - m.z);
    }
    return Math.sign(vote);
  }
  const yardOf = (c) => N.get(c.ids[0]).yard;
  // 側ごとに、重なっている線どうしの「内側(本線に近い)→外側」の関係を作り、内側から順に段を決める
  for (const side of [1, -1]) {
    const cs = layered.filter((c) => c.side === side && yardOf(c) === undefined);
    const inner = new Map(cs.map((c) => [c, []]));
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const A = cs[i], B = cs[j];
      const a = Math.max(A.s0, B.s0), b = Math.min(A.s1, B.s1);
      const shares = A.ends.some((e) => e && B.ends.includes(e));
      if (b - a <= (shares ? 5 : -40)) continue; // 重なっていない
      const lo = b > a ? a : (a + b) / 2, hi = b > a ? b : (a + b) / 2;
      const up = aboveOf(A, B, lo - 20, hi + 20); // A が B より上(段が大きい)なら 1
      const aOuter = up === 0 ? side * meanIn(A, lo - 20, hi + 20) > side * meanIn(B, lo - 20, hi + 20) : up * side > 0;
      if (aOuter) inner.get(A).push(B); else inner.get(B).push(A);
    }
    // 内側が全部決まった線から決める(順番が回ってしまう所は、横のずれが小さい方から)
    const done = new Set();
    const rest = [...cs].sort((p, q) => side * p.mcl - side * q.mcl);
    while (rest.length) {
      let k = rest.findIndex((c) => inner.get(c).every((x) => done.has(x)));
      if (k < 0) k = 0;
      const c = rest.splice(k, 1)[0];
      let lane = 1;
      for (const x of inner.get(c)) if (done.has(x)) lane = Math.max(lane, Math.abs(x.lane) + 1);
      c.lane = side * Math.min(MAX_LANE, lane);
      done.add(c);
    }
  }
  // 車庫(まとまり): 線を、まとまりの向きで測った本当の横の位置の順に並べ、内側から 1 段ずつ置く。
  // 分岐器などの点は、同じ横の位置の対応(横の位置 → 段)で段を決めるので、はしごは斜めの 1 本の線になる
  const yardMap = new Map();
  yards.forEach((comp, k) => {
    const cs = layered.filter((c) => yardOf(c) === k);
    if (!cs.length) return;
    const side = Math.sign(cs.reduce((a, c) => a + c.mcl, 0)) || -1;
    // 車庫の外側の段: 同じ側で車庫と横に重なっている、車庫ではない線より外
    const s0 = Math.min(...cs.map((c) => c.s0)), s1 = Math.max(...cs.map((c) => c.s1));
    let base = 1;
    for (const c of layered) if (yardOf(c) === undefined && c.side === side && c.lane !== undefined && c.s0 < s1 && s0 < c.s1) base = Math.max(base, Math.abs(c.lane) + 1);
    // 横の位置(内側から)で並べる。ほぼ同じ横の位置(6 studs 以内)で、横に重ならない線は同じ段
    const lat = (c) => side * c.mcl * LANE_STUDS;
    cs.sort((p, q) => lat(p) - lat(q));
    const rows = [];
    for (const c of cs) {
      let row = rows.find((r) => Math.abs(r.lat - lat(c)) < 6 && r.cs.every((o) => o.s1 < c.s0 - 20 || c.s1 < o.s0 - 20));
      if (!row) { row = { lat: lat(c), cs: [] }; rows.push(row); }
      row.cs.push(c);
    }
    rows.sort((p, q) => p.lat - q.lat);
    const pairs = [];
    rows.forEach((r, i) => {
      const lane = side * Math.min(MAX_LANE, base + i);
      for (const c of r.cs) c.lane = lane;
      pairs.push([r.lat, lane]);
    });
    yardMap.set(k, { side, pairs });
  });
  // 横の位置 → 段(並べた線の間を補う。外側は線路の間隔ごとに 1 段)
  const yardLane = (n) => {
    const Y = yardMap.get(n.yard);
    if (!Y || !Y.pairs.length) return undefined;
    const v = Y.side * n.off, P = Y.pairs;
    if (v <= P[0][0]) return P[0][1] + Y.side * Math.max(-1, (v - P[0][0]) / LANE_STUDS);
    for (let i = 1; i < P.length; i++) if (v <= P[i][0]) {
      const t = (v - P[i - 1][0]) / ((P[i][0] - P[i - 1][0]) || 1);
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t;
    }
    const last = P[P.length - 1];
    return last[1] + Y.side * Math.min(1, (v - last[0]) / LANE_STUDS);
  };
  for (const n of N.values()) {
    if (onMain.has(n.id)) { n.lane = 0; continue; }
    const c = chainOf.has(n.id) ? chains[chainOf.get(n.id)] : null;
    if (!c && n.yard !== undefined) { const l = yardLane(n); if (l !== undefined) { n.lane = l; continue; } }
    if (!c || c.connector) continue;
    if (c.overlay) { n.lane = 0; continue; }
    n.lane = c.lane;
    n.chain = chainOf.get(n.id);
  }
  // 分かれ目のノード: つながっている線の段のうち、本当の位置にいちばん近い段
  for (const n of N.values()) {
    if (n.lane !== undefined || (chainOf.has(n.id) && chains[chainOf.get(n.id)].connector)) continue;
    // 分岐器は自分の直進の線(根元側・直進側)の上にある。それが斜めの線(はしごなど)なら、分かれる側の線の段
    const thru = [...n.adj].map((v) => N.get(v)).filter((v) => v.lane !== undefined && v.role !== "diverge").map((v) => v.lane);
    if (thru.length) { n.lane = thru.sort((p, q) => Math.abs(p - n.cl) - Math.abs(q - n.cl))[0]; continue; }
    const ls = [...n.adj].map((v) => N.get(v).lane).filter((l) => l !== undefined);
    if (ls.length) { n.lane = ls.sort((p, q) => Math.abs(p - n.cl) - Math.abs(q - n.cl))[0]; continue; }
    // まわりが全部斜めの線(はしごの途中など): 横のずれがいちばん近い線の段
    let bestLane = 0, bd = Infinity;
    for (const c of layered) {
      if (c.s0 - 300 > n.s || n.s > c.s1 + 300) continue;
      const d = Math.abs(meanIn(c, n.s - 100, n.s + 100) - n.cl);
      if (d < bd) { bd = d; bestLane = c.lane; }
    }
    n.lane = bestLane;
  }
  // 渡り線など短い斜めの線は、両端の分かれ目を結ぶ
  for (const c of chains) {
    if (!c.connector) continue;
    const A = N.get(c.ends[0]), B = N.get(c.ends[1]);
    for (const id of c.ids) {
      const n = N.get(id);
      const t = Math.abs(B.s - A.s) > 1 ? (n.s - A.s) / (B.s - A.s) : 0.5;
      n.lane = (A.lane ?? 0) + ((B.lane ?? 0) - (A.lane ?? 0)) * Math.max(0, Math.min(1, t));
    }
  }

  // ---- 駅(停車位置のノードを近いものどうしでまとめ、近くの場内・出発信号の名前を付ける)
  const stopNodes = [...N.values()].filter((n) => n.stop).sort((a, b) => a.s - b.s);
  const stations = [];
  for (const n of stopNodes) {
    const last = stations[stations.length - 1];
    if (last && n.s - last.s1 < 1500) { last.s1 = Math.max(last.s1, n.s); last.s0 = Math.min(last.s0, n.s); last.nodes.push(n.id); }
    else stations.push({ s0: n.s, s1: n.s, nodes: [n.id] });
  }
  // 信号: 同じ場所・同じ向きに2つ登録されているもの(「2灯式」などの付属の灯器)は1つにまとめる
  const sigByPos = new Map();
  for (const r of map.signals || []) {
    if (!N.has(r[1])) continue;
    const sg = { key: r[0], node: r[1], dir: r[2], name: r[3], s: N.get(r[1]).s, shunt: /入換/.test(r[3]), alias: [] };
    const k = sg.node + "|" + sg.dir + (sg.shunt ? "|sh" : "");
    const prev = sigByPos.get(k);
    if (!prev) { sigByPos.set(k, sg); continue; }
    const weak = (x) => /灯式$/.test(x.name) || !x.name;
    if (weak(prev) && !weak(sg)) { sg.alias = [...prev.alias, prev.key]; sigByPos.set(k, sg); } else prev.alias.push(sg.key);
  }
  const sigs = [...sigByPos.values()];
  // 本線の信号機と同じ所にある入換信号機は、本線の灯器のさらに外側へ描く
  for (const sg of sigs) sg.stack = sg.shunt && sigByPos.has(sg.node + "|" + sg.dir) ? 1 : 0;
  for (const st of stations) {
    const c = (st.s0 + st.s1) / 2;
    let bestName = null, bestD = Infinity;
    for (const sg of sigs) {
      if (sg.name.includes("~") || sg.name.includes("入換") || /灯式/.test(sg.name)) continue;
      const d = Math.abs(sg.s - c);
      if (d < bestD) { bestD = d; bestName = sg.name.replace(/[0-9０-９]+$/, ""); }
    }
    st.name = bestD < 3000 ? bestName : "駅";
    st.center = c;
  }

  // ---- 横方向の縮め方: 駅・分岐のまわりはそのまま、何も無い駅間は縮める
  const marks = [];
  for (const n of N.values()) if (n.lane !== 0 || n.branch || n.stop) marks.push(n.s);
  for (const sg of sigs) marks.push(sg.s);
  marks.sort((a, b) => a - b);
  const PAD = 260;
  const busy = [];
  for (const m of marks) {
    const last = busy[busy.length - 1];
    if (last && m - PAD <= last[1]) last[1] = Math.max(last[1], m + PAD);
    else busy.push([m - PAD, m + PAD]);
  }
  const SQUEEZE = 0.07;
  const knots = [[0, 0]];
  let cur = 0, acc = 0;
  for (const [a0, b0] of busy) {
    const a = Math.max(0, a0), b = Math.min(total, b0);
    if (a > cur) { acc += (a - cur) * SQUEEZE; knots.push([a, acc]); cur = a; }
    if (b > cur) { acc += b - cur; knots.push([b, acc]); cur = b; }
  }
  if (total > cur) { acc += (total - cur) * SQUEEZE; knots.push([total, acc]); }
  const width = acc || 1;
  const sx = (s) => {
    if (s <= 0) return 0;
    for (let i = 1; i < knots.length; i++) {
      if (s <= knots[i][0]) {
        const [s0, x0] = knots[i - 1], [s1, x1] = knots[i];
        return x0 + ((s - s0) / ((s1 - s0) || 1)) * (x1 - x0);
      }
    }
    return width;
  };
  for (const n of N.values()) n.u = sx(n.s); // 0..width
  // 駅を表示するときの範囲: 駅の前後と、駅から出ている側線・車庫(線に沿って横へ伸ばした分)まで含める
  for (const st of stations) {
    let u0 = sx(st.s0 - 900), u1 = sx(st.s1 + 900);
    for (const n of N.values()) {
      if (n.lane === 0 || n.ps === undefined || n.ps < st.s0 - 4000 || n.ps > st.s1 + 4000) continue;
      // ほかの駅のほうが近い線はその駅の分
      const dHere = Math.max(0, st.s0 - n.ps, n.ps - st.s1);
      if (stations.some((o) => o !== st && Math.max(0, o.s0 - n.ps, n.ps - o.s1) < dHere)) continue;
      u0 = Math.min(u0, n.u - 120); u1 = Math.max(u1, n.u + 120);
    }
    st.u0 = u0; st.u1 = u1;
  }
  // チェーンの端(分かれ目)の位置と段。描くときに、分かれ目のそばを斜めの線にするのに使う
  for (const c of chains) c.endInfo = c.ends.filter(Boolean).map((id) => ({ u: N.get(id).u, lane: N.get(id).lane }));

  // ---- 区間(軌道回路): 信号と分岐で区切る
  const sigNodes = new Set(sigs.map((s) => s.node));
  const parent = new Map();
  const find = (a) => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
  const edges = [];
  for (const n of N.values()) for (const v of n.adj) if (n.id < v) { const k = n.id + "|" + v; parent.set(k, k); edges.push({ key: k, a: n.id, b: v }); }
  const byNode = new Map();
  for (const e of edges) for (const x of [e.a, e.b]) { if (!byNode.has(x)) byNode.set(x, []); byNode.get(x).push(e.key); }
  for (const [nid, ks] of byNode) {
    const n = N.get(nid);
    if (sigNodes.has(nid) || n.adj.size > 2 || n.branch) continue; // 区切り
    for (let i = 1; i < ks.length; i++) parent.set(find(ks[i]), find(ks[0]));
  }
  for (const e of edges) e.section = find(e.key);
  const sectionNodes = new Map();
  for (const e of edges) {
    if (!sectionNodes.has(e.section)) sectionNodes.set(e.section, new Set());
    sectionNodes.get(e.section).add(e.a); sectionNodes.get(e.section).add(e.b);
  }

  // ---- 分岐: 根元(stem)ノードごとに 1 つ。渡り線は同じ名前の分岐器が両端に 2 つあるので、名前ではなく根元で分ける
  const branches = new Map();
  for (const n of N.values()) {
    if (!n.branch || n.role !== "stem") continue;
    const sKey = n.nextS || n.nextC ? [n.nextS, n.nextC] : [n.prevS, n.prevC];
    // 根元から各側へ、分岐器の長さぶん(約 60 studs、次の分かれ目か信号まで)の辺。開通していない側を暗く描くのに使う
    const legPath = (first) => {
      const keys = [];
      let prev = n.id, cur = first, len = 0;
      while (cur && N.has(cur)) {
        keys.push(prev < cur ? prev + "|" + cur : cur + "|" + prev);
        const c = N.get(cur);
        len += Math.hypot(c.x - N.get(prev).x, c.z - N.get(prev).z);
        if (len > 60 || c.adj.size !== 2 || sigNodes.has(cur)) break;
        const nx = [...c.adj].find((v) => v !== prev);
        prev = cur; cur = nx;
      }
      return keys;
    };
    branches.set(n.id, { name: n.branch, stem: n.id, legS: sKey[0], legC: sKey[1], pathS: legPath(sKey[0]), pathC: legPath(sKey[1]), u: n.u, lane: n.lane });
  }
  let minLane = 0, maxLane = 0;
  for (const n of N.values()) { minLane = Math.min(minLane, n.lane); maxLane = Math.max(maxLane, n.lane); }
  const sigAt = new Map(sigs.filter((sg) => !sg.stack).map((sg) => [sg.node + "|" + (sg.dir < 0 ? -1 : 1), sg]));
  return { minLane, maxLane, N, main, onMain, chains, edges, sectionNodes, stations, signals: sigs, sigAt, branches, width, total, sx };
}

// 列車の先頭ノード(進む向きに、もう自分の在線が無いノード)
export function headNode(L, nodes, dir) {
  const set = new Set(nodes);
  let best = null;
  for (const id of nodes) {
    const n = L.N.get(id);
    if (!n) continue;
    const fwd = dir > 0 ? [n.next, n.nextS, n.nextC] : [n.prev, n.prevS, n.prevC];
    const ahead = fwd.filter((v) => v && L.N.has(v));
    if (ahead.length && ahead.every((v) => !set.has(v))) {
      // 候補が複数なら、本線に近い方
      if (!best || Math.abs(n.lane) < Math.abs(best.lane)) best = n;
    }
  }
  if (!best) {
    // 見つからなければ、キロ程の端
    let ext = null;
    for (const id of nodes) { const n = L.N.get(id); if (n && (!ext || (dir > 0) === (n.s > ext.s))) ext = n; }
    best = ext;
  }
  return best;
}

// 列車の前方にある最初の信号(分岐はいまの向きで辿る)。{ sg, dist(studs) } か null
export function signalAhead(L, t, crossed) {
  const head = headNode(L, t.nodes, t.dir);
  if (!head) return null;
  const mine = new Set(t.nodes);
  let cur = head, d = t.dir < 0 ? -1 : 1, dist = 0;
  for (let i = 0; i < 4000; i++) {
    if (i > 0 && !mine.has(cur.id)) {
      const sg = L.sigAt.get(cur.id + "|" + d);
      if (sg) return { sg, dist };
    }
    let nid;
    if (d > 0) nid = cur.nextS || cur.nextC ? (crossed(cur.branch) ? cur.nextC : cur.nextS) : cur.next;
    else nid = cur.prevS || cur.prevC ? (crossed(cur.branch) ? cur.prevC : cur.prevS) : cur.prev;
    const nx = nid && L.N.get(nid);
    if (!nx) return null;
    // 次のノードから見て、来た側が「前(prev)」なら同じ向き、「次(next)」なら向きが逆のつなぎ方
    if ([nx.prev, nx.prevS, nx.prevC].includes(cur.id)) d = 1;
    else if ([nx.next, nx.nextS, nx.nextC].includes(cur.id)) d = -1;
    dist += Math.hypot(nx.x - cur.x, nx.z - cur.z);
    if (dist > 8000) return null;
    cur = nx;
  }
  return null;
}
