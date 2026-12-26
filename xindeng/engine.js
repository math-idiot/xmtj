"use strict";

const LEVELS = LVLDATA.LEVELS, DESC = LVLDATA.DESC, DINSET = LVLDATA.INSET, GS = LVLDATA.GS || 2, DLEN = GS * GS * 3;

const byId = id => LEVELS.find((l => l.id === id));

const BOARD_ASPECT = 704 / 1052;

const rc = (i, c) => [ i % c, Math.floor(i / c) ];

function collectGroup(st, cols, rows, seed) {
 const g = [ seed ], vis = new Set([ seed ]), q = [ seed ];
 let h = 0;
 const dirs = [ [ -1, 0 ], [ 1, 0 ], [ 0, -1 ], [ 0, 1 ] ];
 while (h < q.length) {
  const cur = q[h++];
  const [cc, cr] = rc(cur, cols);
  const [hc, hr] = rc(st[cur], cols);
  for (const [dc, dr] of dirs) {
   const nc = cc + dc, nr = cr + dr;
   if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
   const ni = nr * cols + nc;
   if (vis.has(ni)) continue;
   const [nhc, nhr] = rc(st[ni], cols);
   if (nhc - hc === dc && nhr - hr === dr) {
    vis.add(ni);
    q.push(ni);
    g.push(ni);
   }
  }
 }
 return g;
}

const groupSize = (st, cols, rows, i) => collectGroup(st, cols, rows, i).length;

function applyGrab(st, cols, rows, src, dst) {
 const [sc, sr] = rc(src, cols), [dc_, dr_] = rc(dst, cols);
 const dCol = dc_ - sc, dRow = dr_ - sr;
 if (!dCol && !dRow) return false;
 const grp = collectGroup(st, cols, rows, src);
 for (const gi of grp) {
  const [gc, gr] = rc(gi, cols);
  const tc = gc + dCol, tr = gr + dRow;
  if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) return false;
 }
 const gset = new Set(grp), pset = new Set;
 for (const gi of grp) {
  pset.add(gi);
  const [gc, gr] = rc(gi, cols);
  pset.add((gr + dRow) * cols + (gc + dCol));
 }
 const saved = {};
 for (const q of pset) saved[q] = st[q];
 const fut = {};
 for (const gi of grp) {
  const [gc, gr] = rc(gi, cols);
  fut[(gr + dRow) * cols + (gc + dCol)] = saved[gi];
 }
 const disp = [], vac = [];
 for (const gi of grp) {
  const [gc, gr] = rc(gi, cols);
  const tgt = (gr + dRow) * cols + (gc + dCol);
  if (!gset.has(tgt)) disp.push(saved[tgt]);
  let isT = false;
  for (const o of grp) {
   const [oc, or_] = rc(o, cols);
   if ((or_ + dRow) * cols + (oc + dCol) === gi) {
    isT = true;
    break;
   }
  }
  if (!isT) vac.push(gi);
 }
 for (let i = 0; i < vac.length; i++) if (disp[i] !== undefined) fut[vac[i]] = disp[i];
 for (const q of pset) if (fut[q] !== undefined) st[q] = fut[q];
 return true;
}

const isSolved = st => st.every(((v, i) => v === i));

const cleanSwap = (st, a, b) => {
 const t = st[a];
 st[a] = st[b];
 st[b] = t;
};

function safeLone(st, cols, rows, t, order) {
 const nb = new Set([ t - 1, t + 1, t - cols, t + cols ]);
 let fb = -1;
 for (const i of order) {
  if (st[i] === i) continue;
  if (groupSize(st, cols, rows, i) !== 1) continue;
  if (fb < 0) fb = i;
  const [c, r] = rc(i, cols);
  let safe = true;
  for (const [dc, dr] of [ [ -1, 0 ], [ 1, 0 ], [ 0, -1 ], [ 0, 1 ] ]) {
   const nc = c + dc, nr = r + dr;
   if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
   if (nb.has(st[nr * cols + nc])) {
    safe = false;
    break;
   }
  }
  if (safe) return i;
 }
 return fb;
}

function planOrder(init, cols, rows, order) {
 const N = cols * rows, st = init.slice(), moves = [], CAP = 12 * N;
 const posOf = h => {
  for (let i = 0; i < N; i++) if (st[i] === h) return i;
  return -1;
 };
 for (const t of order) {
  let guard = 0;
  while (st[t] !== t) {
   if (moves.length > CAP || ++guard > 4 * N) return {
    ok: false,
    moves: moves
   };
   const p = posOf(t), gp = groupSize(st, cols, rows, p), gt = groupSize(st, cols, rows, t);
   if (gp === 1) {
    moves.push({
     from: p,
     to: t
    });
    cleanSwap(st, p, t);
   } else if (gt === 1) {
    moves.push({
     from: t,
     to: p
    });
    cleanSwap(st, t, p);
   } else {
    const L = safeLone(st, cols, rows, t, order);
    if (L >= 0) {
     moves.push({
      from: L,
      to: p
     });
     cleanSwap(st, L, p);
    } else {
     let seed = -1;
     for (const i of order) {
      if (st[i] === i) continue;
      const g = collectGroup(st, cols, rows, i);
      if (g.every((x => st[x] !== x))) {
       seed = i;
       break;
      }
     }
     if (seed < 0) for (const i of order) {
      if (st[i] !== i) {
       seed = i;
       break;
      }
     }
     if (seed < 0) return {
      ok: false,
      moves: moves
     };
     const g = collectGroup(st, cols, rows, seed), [sc, sr] = rc(seed, cols);
     let done = false;
     for (const [dc, dr] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ], [ 1, 1 ], [ -1, -1 ] ]) {
      if (g.every((x => {
       const [gc, gr] = rc(x, cols);
       const tc = gc + dc, tr = gr + dr;
       return tc >= 0 && tc < cols && tr >= 0 && tr < rows;
      }))) {
       const d = (sr + dr) * cols + (sc + dc);
       applyGrab(st, cols, rows, seed, d);
       moves.push({
        from: seed,
        to: d
       });
       done = true;
       break;
      }
     }
     if (!done) return {
      ok: false,
      moves: moves
     };
    }
   }
  }
 }
 return {
  ok: isSolved(st),
  moves: moves
 };
}

function solve(init, cols, rows) {
 const N = cols * rows, rm = Array.from({
  length: N
 }, ((_, i) => i)), cm = [];
 for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) cm.push(r * cols + c);
 let best = null;
 for (const o of [ rm, rm.slice().reverse(), cm, cm.slice().reverse() ]) {
  const r = planOrder(init, cols, rows, o);
  if (r.ok && (!best || r.moves.length < best.moves.length)) best = r;
 }
 return best ? best.moves : null;
}

const ZERO_KEY = 16 << 6 | 16;

function makeCtx(cols, rows) {
 const N = cols * rows;
 return {
  cols: cols,
  rows: rows,
  N: N,
  n: 0,
  col: Int8Array.from({
   length: N
  }, ((_, i) => i % cols)),
  row: Int8Array.from({
   length: N
  }, ((_, i) => i / cols | 0)),
  key: new Int16Array(N),
  comp: new Int16Array(N),
  size: new Int16Array(N),
  seed: new Int16Array(N),
  stack: new Int16Array(N),
  stamp: 0,
  mark: new Int32Array(N),
  grp: new Int16Array(N),
  val: new Int16Array(N),
  disp: new Int16Array(N),
  vac: new Int16Array(N),
  dstamp: 0,
  dmark: new Int32Array(N * N)
 };
}

function keysF(st, c) {
 const {N: N, col: col, row: row, key: key} = c;
 for (let i = 0; i < N; i++) {
  const h = st[i];
  key[i] = col[i] - col[h] + 16 << 6 | row[i] - row[h] + 16;
 }
}

function analyzeFast(st, c) {
 const {N: N, cols: cols, rows: rows, col: col, row: row, key: key, comp: comp, size: size, seed: seed, stack: stack} = c;
 for (let i = 0; i < N; i++) comp[i] = -1;
 let n = 0;
 for (let i = 0; i < N; i++) {
  if (comp[i] >= 0) continue;
  const k = key[i];
  let sp = 0, cnt = 0, m;
  stack[sp++] = i;
  comp[i] = n;
  while (sp) {
   const cur = stack[--sp];
   cnt++;
   const cc = col[cur], cr = row[cur];
   if (cc + 1 < cols && comp[m = cur + 1] < 0 && key[m] === k) {
    comp[m] = n;
    stack[sp++] = m;
   }
   if (cc > 0 && comp[m = cur - 1] < 0 && key[m] === k) {
    comp[m] = n;
    stack[sp++] = m;
   }
   if (cr + 1 < rows && comp[m = cur + cols] < 0 && key[m] === k) {
    comp[m] = n;
    stack[sp++] = m;
   }
   if (cr > 0 && comp[m = cur - cols] < 0 && key[m] === k) {
    comp[m] = n;
    stack[sp++] = m;
   }
  }
  seed[n] = i;
  size[n] = cnt;
  n++;
 }
 c.n = n;
 return n;
}

function applyGrabFast(st, c, src, dst) {
 const {cols: cols, rows: rows, col: col, row: row, key: key} = c;
 const dC = col[dst] - col[src], dR = row[dst] - row[src];
 if (!dC && !dR) return false;
 const k = key[src], stamp = ++c.stamp, grp = c.grp, mark = c.mark;
 let h = 0, t = 0, m;
 grp[t++] = src;
 mark[src] = stamp;
 while (h < t) {
  const cur = grp[h++], cc = col[cur], cr = row[cur];
  if (cc + 1 < cols && mark[m = cur + 1] !== stamp && key[m] === k) {
   mark[m] = stamp;
   grp[t++] = m;
  }
  if (cc > 0 && mark[m = cur - 1] !== stamp && key[m] === k) {
   mark[m] = stamp;
   grp[t++] = m;
  }
  if (cr + 1 < rows && mark[m = cur + cols] !== stamp && key[m] === k) {
   mark[m] = stamp;
   grp[t++] = m;
  }
  if (cr > 0 && mark[m = cur - cols] !== stamp && key[m] === k) {
   mark[m] = stamp;
   grp[t++] = m;
  }
 }
 const shift = dR * cols + dC;
 for (let j = 0; j < t; j++) {
  const gi = grp[j], nc = col[gi] + dC, nr = row[gi] + dR;
  if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) return false;
 }
 let nd = 0, nv = 0;
 const val = c.val, disp = c.disp, vac = c.vac;
 for (let j = 0; j < t; j++) {
  const gi = grp[j];
  val[j] = st[gi];
  const tg = gi + shift;
  if (mark[tg] !== stamp) disp[nd++] = st[tg];
  const pc = col[gi] - dC, pr = row[gi] - dR;
  const pre = pc < 0 || pc >= cols || pr < 0 || pr >= rows ? -1 : pr * cols + pc;
  if (pre < 0 || mark[pre] !== stamp) vac[nv++] = gi;
 }
 for (let j = 0; j < t; j++) st[grp[j] + shift] = val[j];
 for (let i = 0; i < nv && i < nd; i++) st[vac[i]] = disp[i];
 return true;
}

function genFast(st, c) {
 const {N: N, cols: cols, rows: rows, col: col, row: row, key: key, comp: comp, seed: seed} = c, mv = [];
 const ds = ++c.dstamp, dm = c.dmark, pos = c.stack;
 for (let i = 0; i < N; i++) pos[st[i]] = i;
 const push = (f, t) => {
  if (f === t) return;
  const kk = f * N + t;
  if (dm[kk] === ds) return;
  dm[kk] = ds;
  mv.push(f, t);
 };
 for (let s = 0; s < c.n; s++) {
  if (key[seed[s]] === ZERO_KEY) continue;
  push(seed[s], st[seed[s]]);
 }
 const dd = [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
 for (let i = 0; i < N; i++) {
  const hc = col[st[i]], hr = row[st[i]], ic = col[i], ir = row[i];
  for (let k = 0; k < 4; k++) {
   const nhc = hc + dd[k][0], nhr = hr + dd[k][1];
   if (nhc < 0 || nhc >= cols || nhr < 0 || nhr >= rows) continue;
   const tile = nhr * cols + nhc, p2 = pos[tile];
   if (comp[p2] === comp[i]) continue;
   const g2 = seed[comp[p2]];
   const tc = col[g2] + (ic + dd[k][0] - col[p2]), tr = row[g2] + (ir + dd[k][1] - row[p2]);
   if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) continue;
   push(g2, tr * cols + tc);
  }
 }
 return mv;
}

function scoreFast(st, c) {
 const {N: N, cols: cols, rows: rows, key: key, size: size, col: col, row: row} = c;
 let home = 0, adj = 0, man = 0;
 for (let i = 0; i < N; i++) {
  if (st[i] === i) home++; else {
   man += Math.abs(i % cols - col[st[i]]) + Math.abs((i / cols | 0) - row[st[i]]);
  }
  if (i % cols + 1 < cols && key[i] === key[i + 1]) adj++;
  if ((i / cols | 0) + 1 < rows && key[i] === key[i + cols]) adj++;
 }
 let maxC = 0;
 for (let s = 0; s < c.n; s++) if (size[s] > maxC) maxC = size[s];
 return 12 * home + 6 * adj + 8 * maxC - 3 * c.n - 2 * man;
}

function beamFast(init, cols, rows, BW, deadline, cM, cS) {
 const N = cols * rows, capDepth = Math.ceil(2.6 * N);
 const Z1 = new Int32Array(N * N), Z2 = new Int32Array(N * N);
 for (let i = 0; i < N * N; i++) {
  Z1[i] = Math.random() * 4294967296 | 0;
  Z2[i] = Math.random() * 4294967296 | 0;
 }
 const hashSt = st => {
  let a = 0, b = 0;
  for (let i = 0; i < N; i++) {
   const z = i * N + st[i];
   a ^= Z1[z];
   b ^= Z2[z];
  }
  return (a >>> 0) + (b & 2097151) * 4294967296;
 };
 const path = node => {
  const out = [];
  let n = node;
  while (n && n.parent) {
   out.push(n.to, n.from);
   n = n.parent;
  }
  out.reverse();
  return out;
 };
 let beam = [ {
  st: Uint8Array.from(init),
  parent: null,
  from: -1,
  to: -1
 } ];
 const seen = new Set([ hashSt(beam[0].st) ]);
 for (let d = 0; d < capDepth; d++) {
  if (Date.now() > deadline) return null;
  for (const b of beam) if (isSolved(b.st)) return path(b);
  const cand = [];
  for (const b of beam) {
   keysF(b.st, cM);
   analyzeFast(b.st, cM);
   const mv = genFast(b.st, cM);
   for (let m = 0; m < mv.length; m += 2) {
    const ns = b.st.slice();
    if (!applyGrabFast(ns, cM, mv[m], mv[m + 1])) continue;
    const kk = hashSt(ns);
    if (seen.has(kk)) continue;
    keysF(ns, cS);
    analyzeFast(ns, cS);
    cand.push({
     st: ns,
     k: kk,
     parent: b,
     from: mv[m],
     to: mv[m + 1],
     sc: scoreFast(ns, cS)
    });
   }
  }
  if (!cand.length) return null;
  cand.sort(((a, b) => b.sc - a.sc));
  beam = [];
  for (const c of cand) {
   if (seen.has(c.k) && beam.length) continue;
   seen.add(c.k);
   beam.push(c);
   if (beam.length >= BW) break;
  }
 }
 for (const b of beam) if (isSolved(b.st)) return path(b);
 return null;
}

function solveFast(init, cols, rows) {
 try {
  const cM = makeCtx(cols, rows), cS = makeCtx(cols, rows), t0 = Date.now();
  const safe = beamFast(init, cols, rows, 1, t0 + 700, cM, cS);
  const tg = Math.max(1, Date.now() - t0);
  const bw = Math.max(1, Math.min(10, Math.floor(1200 / (tg * .7))));
  let wide = beamFast(init, cols, rows, bw, t0 + 1500, cM, cS), used = bw;
  if (!wide && bw > 1) {
   used = Math.max(1, bw >> 1);
   wide = beamFast(init, cols, rows, used, t0 + 2e3, cM, cS);
  }
  solveFast.lastBW = wide ? used : 1;
  let best = null;
  for (const m of [ safe, wide ]) if (m && (!best || m.length < best.length)) best = m;
  if (!best) return null;
  const out = [];
  for (let i = 0; i < best.length; i += 2) out.push({
   from: best[i],
   to: best[i + 1]
  });
  return out;
 } catch (e) {
  return null;
 }
}

function postTrim(init, moves, cols, rows) {
 let cur = moves, improved = true, guard = 0;
 const cT = makeCtx(cols, rows), dl = Date.now() + 300;
 const replay = mv => {
  const st = Uint8Array.from(init);
  for (const m of mv) {
   keysF(st, cT);
   if (!applyGrabFast(st, cT, m.from, m.to)) return null;
  }
  return st;
 };
 while (improved && guard++ < 3 && Date.now() < dl) {
  improved = false;
  for (let i = 0; i < cur.length; i++) {
   if (Date.now() > dl) break;
   const cand = cur.slice(0, i).concat(cur.slice(i + 1));
   const st = replay(cand);
   if (st && isSolved(st)) {
    cur = cand;
    improved = true;
    break;
   }
  }
 }
 return cur;
}

function hungarian(cost) {
 const n = cost.length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
 for (let i = 1; i <= n; i++) {
  p[0] = i;
  let j0 = 0;
  const minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
  do {
   used[j0] = true;
   const i0 = p[j0];
   let delta = INF, j1 = -1;
   for (let j = 1; j <= n; j++) if (!used[j]) {
    const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
    if (cur < minv[j]) {
     minv[j] = cur;
     way[j] = j0;
    }
    if (minv[j] < delta) {
     delta = minv[j];
     j1 = j;
    }
   }
   for (let j = 0; j <= n; j++) {
    if (used[j]) {
     u[p[j]] += delta;
     v[j] -= delta;
    } else minv[j] -= delta;
   }
   j0 = j1;
  } while (p[j0] !== 0);
  do {
   const j1 = way[j0];
   p[j0] = p[j1];
   j0 = j1;
  } while (j0);
 }
 const assign = new Array(n);
 let tot = 0;
 for (let j = 1; j <= n; j++) {
  assign[p[j] - 1] = j - 1;
  tot += cost[p[j] - 1][j - 1];
 }
 return {
  assign: assign,
  tot: tot
 };
}

function cellFeats(cv, cols, rows) {
 const W = cv.width, H = cv.height, cw = W / cols, ch = H / rows, K = 8, ins = .18;
 const tmp = document.createElement("canvas");
 tmp.width = K;
 tmp.height = K;
 const tc = tmp.getContext("2d", {
  willReadFrequently: true
 });
 const fs = [];
 for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  tc.clearRect(0, 0, K, K);
  tc.drawImage(cv, cw * (c + ins), ch * (r + ins), cw * (1 - 2 * ins), ch * (1 - 2 * ins), 0, 0, K, K);
  const d = tc.getImageData(0, 0, K, K).data, f = new Float64Array(K * K * 3);
  for (let i = 0; i < K * K; i++) {
   f[i * 3] = d[i * 4];
   f[i * 3 + 1] = d[i * 4 + 1];
   f[i * 3 + 2] = d[i * 4 + 2];
  }
  fs.push(f);
 }
 return fs;
}

function boardDesc(cv, cols, rows) {
 const W = cv.width, H = cv.height, cw = W / cols, ch = H / rows, ins = DINSET;
 const tmp = document.createElement("canvas");
 tmp.width = GS;
 tmp.height = GS;
 const tc = tmp.getContext("2d", {
  willReadFrequently: true
 });
 const out = [];
 for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  tc.clearRect(0, 0, GS, GS);
  tc.drawImage(cv, cw * (c + ins), ch * (r + ins), cw * (1 - 2 * ins), ch * (1 - 2 * ins), 0, 0, GS, GS);
  const d = tc.getImageData(0, 0, GS, GS).data;
  for (let q = 0; q < GS * GS; q++) {
   out.push(d[q * 4], d[q * 4 + 1], d[q * 4 + 2]);
  }
 }
 return out;
}

const ssd = (a, b) => {
 let s = 0;
 for (let i = 0; i < a.length; i++) {
  const d = a[i] - b[i];
  s += d * d;
 }
 return s;
};

const ssdArr = (a, ao, b, bo, len) => {
 let s = 0;
 for (let i = 0; i < len; i++) {
  const d = a[ao + i] - b[bo + i];
  s += d * d;
 }
 return s;
};

function cropToCanvas(cols, rows, S) {
 const r = cropRect(), sc = shotImg.width / shotCv.width;
 const cv = document.createElement("canvas");
 cv.width = cols * S;
 cv.height = rows * S;
 cv.getContext("2d", {
  willReadFrequently: true
 }).drawImage(shotImg, r.x * sc, r.y * sc, r.w * sc, r.h * sc, 0, 0, cv.width, cv.height);
 return cv;
}

function detectLevel() {
 let best = null, second = Infinity;
 for (const lv of LEVELS) {
  const cols = lv.cols, rows = lv.rows, N = cols * rows;
  const cv = cropToCanvas(cols, rows, 28);
  const bd = boardDesc(cv, cols, rows), od = DESC[lv.id];
  const cost = [];
  for (let pos = 0; pos < N; pos++) {
   const row = new Array(N);
   for (let h = 0; h < N; h++) row[h] = ssdArr(bd, pos * DLEN, od, h * DLEN, DLEN);
   cost.push(row);
  }
  const {tot: tot} = hungarian(cost);
  const norm = tot / N;
  if (!best || norm < best.norm) {
   second = best ? best.norm : Infinity;
   best = {
    level: lv,
    norm: norm
   };
  } else if (norm < second) second = norm;
 }
 best.margin = second / Math.max(1, best.norm);
 try {
  window.__det = {
   id: best.level.id,
   norm: Math.round(best.norm),
   second: Math.round(second),
   margin: +best.margin.toFixed(2)
  };
 } catch (e) {}
 return best;
}