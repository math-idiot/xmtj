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

const solveA = function() {
 "use strict";
 function hlMake(cols, rows) {
  const N = cols * rows;
  const col = new Int8Array(N), row = new Int8Array(N);
  for (let i = 0; i < N; i++) {
   col[i] = i % cols;
   row[i] = i / cols | 0;
  }
  const DK = new Int16Array(N * N), MANK = new Uint8Array(1024);
  for (let c = 0; c < N; c++) for (let t = 0; t < N; t++) {
   const k = col[c] - col[t] + cols << 5 | row[c] - row[t] + rows;
   DK[c * N + t] = k;
   MANK[k] = Math.abs(col[c] - col[t]) + Math.abs(row[c] - row[t]);
  }
  const K0 = cols << 5 | rows;
  const Z1 = new Int32Array(N * N), Z2 = new Int32Array(N * N);
  {
   let s = 2654435769 | 0;
   const r = () => {
    s = s + 1831565813 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return t ^ t >>> 14 | 0;
   };
   for (let i = 0; i < N * N; i++) {
    Z1[i] = r();
    Z2[i] = r();
   }
  }
  const NB = new Int16Array(N * 4);
  for (let i = 0; i < N; i++) {
   NB[i * 4] = col[i] > 0 ? i - 1 : -1;
   NB[i * 4 + 1] = col[i] + 1 < cols ? i + 1 : -1;
   NB[i * 4 + 2] = row[i] > 0 ? i - cols : -1;
   NB[i * 4 + 3] = row[i] + 1 < rows ? i + cols : -1;
  }
  const wst = new Uint8Array(N), wkey = new Int16Array(N + 1), pos = new Int16Array(N);
  wkey[N] = -1;
  const comp = new Int16Array(N), csize = new Int16Array(N), cseed = new Int16Array(N), stack = new Int16Array(N), cE = new Int16Array(N), cS = new Int16Array(N);
  let ncomp = 0, exU = 0, exMaxNH = 0;
  let tHm = 0, tMan = 0, tEnh = 0, tSnh = 0, tEh = 0, tSh = 0, tH1 = 0, tH2 = 0;
  function load(src, off) {
   for (let i = 0; i < N; i++) {
    const h = src[off + i];
    wst[i] = h;
    wkey[i] = DK[i * N + h];
    pos[h] = i;
   }
  }
  const ccell = new Int16Array(N), cstart = new Int16Array(N + 1), cminC = new Int8Array(N), cmaxC = new Int8Array(N), cminR = new Int8Array(N), cmaxR = new Int8Array(N);
  function analyze() {
   let n = 0, U = 0, mx = 0, m, w = 0;
   for (let i = 0; i < N; i++) comp[i] = -1;
   for (let i = 0; i < N; i++) {
    if (comp[i] >= 0) continue;
    const k = wkey[i];
    const w0 = w;
    ccell[w++] = i;
    comp[i] = n;
    let a = col[i], b = a, c = row[i], d = c, h = w0;
    while (h < w) {
     const cur = ccell[h++], cc = col[cur], cr = row[cur];
     if (cc < a) a = cc;
     if (cc > b) b = cc;
     if (cr > d) d = cr;
     if (cc + 1 < cols && comp[m = cur + 1] < 0 && wkey[m] === k) {
      comp[m] = n;
      ccell[w++] = m;
     }
     if (cc > 0 && comp[m = cur - 1] < 0 && wkey[m] === k) {
      comp[m] = n;
      ccell[w++] = m;
     }
     if (cr + 1 < rows && comp[m = cur + cols] < 0 && wkey[m] === k) {
      comp[m] = n;
      ccell[w++] = m;
     }
     if (cr > 0 && comp[m = cur - cols] < 0 && wkey[m] === k) {
      comp[m] = n;
      ccell[w++] = m;
     }
    }
    const cnt = w - w0;
    cstart[n] = w0;
    cminC[n] = a;
    cmaxC[n] = b;
    cminR[n] = c;
    cmaxR[n] = d;
    cseed[n] = i;
    csize[n] = cnt;
    cE[n] = 0;
    cS[n] = 0;
    if (k !== K0) {
     U++;
     if (cnt > mx) mx = cnt;
    }
    n++;
   }
   cstart[n] = w;
   ncomp = n;
   exU = U;
   exMaxNH = mx;
  }
  function fullFeat() {
   let hm = 0, man = 0, Enh = 0, Snh = 0, Eh = 0, Sh = 0, h1 = 0, h2 = 0;
   for (let c = 0; c < N; c++) {
    const k = wkey[c], z = c * N + wst[c];
    h1 ^= Z1[z];
    h2 ^= Z2[z];
    const R = col[c] + 1 < cols && wkey[c + 1] === k, D = row[c] + 1 < rows && wkey[c + cols] === k;
    const e = (R ? 1 : 0) + (D ? 1 : 0), q = R && D && wkey[c + cols + 1] === k ? 1 : 0, ci = comp[c];
    cE[ci] += e;
    cS[ci] += q;
    if (k === K0) {
     hm++;
     Eh += e;
     Sh += q;
    } else {
     man += MANK[k];
     Enh += e;
     Snh += q;
    }
   }
   tHm = hm;
   tMan = man;
   tEnh = Enh;
   tSnh = Snh;
   tEh = Eh;
   tSh = Sh;
   tH1 = h1;
   tH2 = h2;
  }
  const grp = new Int16Array(N), mark = new Int32Array(N), inL = new Int32Array(N), L = new Int16Array(2 * N), val = new Uint8Array(N), tcell = new Int16Array(N), disp = new Uint8Array(N), vac = new Int16Array(N);
  let stamp = 0;
  const kc = new Int16Array(1100), KG = new Int32Array(N + 2), KI = new Int32Array(N + 2), xKey = new Int16Array(N);
  let kcOn = false, tKc = 0, fKc = 0, kcMax = 0;
  function kcD(a, b, m) {
   let c = kc[a], d = KG[c - m] - KG[c];
   kc[a] = c - m;
   c = kc[b];
   d += KG[c + m] - KG[c];
   kc[b] = c + m;
   return d;
  }
  function kcFull() {
   kc.fill(0);
   let d = 0, mx = 0;
   for (let i = 0; i < N; i++) {
    const b = wkey[i], c = kc[b];
    d += KG[c + 1] - KG[c];
    kc[b] = c + 1;
    if (c >= mx) mx = c + 1;
   }
   tKc = d;
   kcMax = mx;
  }
  function kcLandUB(M, n) {
   let g = 0;
   for (let j = 0; j < n; j++) {
    const c = M + j;
    g += KI[c < N ? c : N];
   }
   return g;
  }
  let fHm = 0, fMan = 0, fEnh = 0, fSnh = 0, fEh = 0, fSh = 0, fH1 = 0, fH2 = 0, fBig = 0;
  function feat(nL, s, sg) {
   let hm = 0, man = 0, Enh = 0, Snh = 0, Eh = 0, Sh = 0, h1 = 0, h2 = 0;
   for (let j = 0; j < nL; j++) {
    const c = L[j], k = wkey[c], cc = col[c], cr = row[c], z = c * N + wst[c];
    h1 ^= Z1[z];
    h2 ^= Z2[z];
    let e = 0, q = 0;
    const r = cc + 1 < cols && wkey[c + 1] === k, d = cr + 1 < rows && wkey[c + cols] === k, l = cc > 0 && wkey[c - 1] === k, u = cr > 0 && wkey[c - cols] === k;
    if (r) e++;
    if (d) e++;
    const lIn = l && inL[c - 1] === s, uIn = u && inL[c - cols] === s;
    if (l && !lIn) e++;
    if (u && !uIn) e++;
    if (r && d && wkey[c + cols + 1] === k) q++;
    if (l && d && !lIn && wkey[c + cols - 1] === k) q++;
    if (u && r && !uIn && wkey[c - cols + 1] === k && inL[c - cols + 1] !== s) q++;
    if (u && l && !uIn && !lIn && wkey[c - cols - 1] === k && inL[c - cols - 1] !== s) q++;
    if (k === K0) {
     hm++;
     Eh += e;
     Sh += q;
    } else {
     man += MANK[k];
     Enh += e;
     Snh += q;
    }
   }
   if (sg > 0) {
    fHm += hm;
    fMan += man;
    fEnh += Enh;
    fSnh += Snh;
    fEh += Eh;
    fSh += Sh;
   } else {
    fHm = -hm;
    fMan = -man;
    fEnh = -Enh;
    fSnh = -Snh;
    fEh = -Eh;
    fSh = -Sh;
   }
   fH1 ^= h1;
   fH2 ^= h2;
  }
  const cmark = new Int32Array(N);
  let cstamp = 0;
  function doMove(src, dst, commit) {
   const dC = col[dst] - col[src], dR = row[dst] - row[src];
   if (!dC && !dR) return 0;
   const s = ++stamp, k = wkey[src];
   let h = 0, t = 0, m;
   grp[t++] = src;
   mark[src] = s;
   while (h < t) {
    const cur = grp[h++], cc = col[cur], cr = row[cur];
    if (cc > 0 && mark[m = cur - 1] !== s && wkey[m] === k) {
     mark[m] = s;
     grp[t++] = m;
    }
    if (cc + 1 < cols && mark[m = cur + 1] !== s && wkey[m] === k) {
     mark[m] = s;
     grp[t++] = m;
    }
    if (cr > 0 && mark[m = cur - cols] !== s && wkey[m] === k) {
     mark[m] = s;
     grp[t++] = m;
    }
    if (cr + 1 < rows && mark[m = cur + cols] !== s && wkey[m] === k) {
     mark[m] = s;
     grp[t++] = m;
    }
   }
   for (let j = 0; j < t; j++) {
    const gi = grp[j], nc = col[gi] + dC, nr = row[gi] + dR;
    if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) return 0;
   }
   const shift = dR * cols + dC;
   let nd = 0, nv = 0;
   for (let j = 0; j < t; j++) {
    const gi = grp[j];
    val[j] = wst[gi];
    const tg = gi + shift;
    if (mark[tg] !== s) {
     tcell[nd] = tg;
     disp[nd++] = wst[tg];
    }
    const pc = col[gi] - dC, pr = row[gi] - dR;
    if (pc < 0 || pc >= cols || pr < 0 || pr >= rows || mark[gi - shift] !== s) vac[nv++] = gi;
   }
   const nk = DK[(grp[0] + shift) * N + val[0]];
   if (commit) {
    for (let j = 0; j < t; j++) {
     const c = grp[j] + shift, v = val[j];
     wst[c] = v;
     wkey[c] = nk;
     pos[v] = c;
    }
    for (let i = 0; i < nv; i++) {
     const c = vac[i], d = disp[i];
     wst[c] = d;
     wkey[c] = DK[c * N + d];
     pos[d] = c;
    }
    return t;
   }
   if (kcOn) {
    let d = kcD(k, nk, t);
    for (let i = 0; i < nd; i++) {
     const dv = disp[i];
     d += kcD(DK[tcell[i] * N + dv], DK[vac[i] * N + dv], 1);
    }
    for (let i = 0; i < nd; i++) {
     const dv = disp[i];
     kc[DK[tcell[i] * N + dv]]++;
     kc[DK[vac[i] * N + dv]]--;
    }
    kc[k] += t;
    kc[nk] -= t;
    fKc = d;
   } else fKc = 0;
   let nL = 0;
   for (let i = 0; i < nd; i++) {
    const c = tcell[i];
    L[nL++] = c;
    inL[c] = s;
   }
   fH1 = 0;
   fH2 = 0;
   feat(nL, s, -1);
   {
    const ci = comp[src];
    if (k === K0) {
     fHm -= t;
     fEh -= cE[ci];
     fSh -= cS[ci];
    } else {
     fMan -= t * MANK[k];
     fEnh -= cE[ci];
     fSnh -= cS[ci];
    }
    let h1 = 0, h2 = 0;
    for (let j = 0; j < t; j++) {
     const z = grp[j] * N + val[j];
     h1 ^= Z1[z];
     h2 ^= Z2[z];
    }
    fH1 ^= h1;
    fH2 ^= h2;
   }
   for (let j = 0; j < t; j++) {
    const gi = grp[j];
    if (inL[gi] !== s) {
     L[nL++] = gi;
     inL[gi] = s;
    }
   }
   {
    let big = 0;
    if (nk !== K0) {
     big = t;
     const cs = ++cstamp;
     for (let j = 0; j < t; j++) {
      const c = grp[j] + shift;
      for (let d = 0; d < 4; d++) {
       const m2 = NB[c * 4 + d];
       if (m2 < 0 || inL[m2] === s || wkey[m2] !== nk) continue;
       const ci = comp[m2];
       if (cmark[ci] !== cs) {
        cmark[ci] = cs;
        big += csize[ci];
       }
      }
     }
    }
    fBig = big;
   }
   for (let j = 0; j < t; j++) {
    const c = grp[j] + shift;
    wst[c] = val[j];
    wkey[c] = nk;
   }
   for (let i = 0; i < nv; i++) {
    const c = vac[i], d = disp[i];
    wst[c] = d;
    wkey[c] = DK[c * N + d];
   }
   feat(nL, s, 1);
   for (let j = 0; j < t; j++) {
    const c = grp[j];
    wst[c] = val[j];
    wkey[c] = k;
   }
   for (let i = 0; i < nd; i++) {
    const c = tcell[i], d = disp[i];
    wst[c] = d;
    wkey[c] = DK[c * N + d];
   }
   return t;
  }
  function gainAt(q, k2) {
   const q4 = q * 4;
   let e = 0, sq = 0, big = 1, m;
   let l = false, r = false, u = false, d = false, c0 = -1, c1 = -1, c2 = -1, ci;
   m = NB[q4];
   if (m >= 0 && wkey[m] === k2) {
    l = true;
    e++;
    c0 = comp[m];
    big += csize[c0];
   }
   m = NB[q4 + 1];
   if (m >= 0 && wkey[m] === k2) {
    r = true;
    e++;
    ci = comp[m];
    if (ci !== c0) {
     big += csize[ci];
     c1 = ci;
    }
   }
   m = NB[q4 + 2];
   if (m >= 0 && wkey[m] === k2) {
    u = true;
    e++;
    ci = comp[m];
    if (ci !== c0 && ci !== c1) {
     big += csize[ci];
     c2 = ci;
    }
   }
   m = NB[q4 + 3];
   if (m >= 0 && wkey[m] === k2) {
    d = true;
    e++;
    ci = comp[m];
    if (ci !== c0 && ci !== c1 && ci !== c2) big += csize[ci];
   }
   if (e >= 2) {
    if (l && u && wkey[q - cols - 1] === k2) sq++;
    if (r && u && wkey[q - cols + 1] === k2) sq++;
    if (l && d && wkey[q + cols - 1] === k2) sq++;
    if (r && d && wkey[q + cols + 1] === k2) sq++;
   }
   gBig = big;
   return e | sq << 4;
  }
  let gBig = 0;
  function evalSwap(p, q) {
   const dc = col[p] - col[q], dr = row[p] - row[q];
   if (dc >= -1 && dc <= 1 && dr >= -1 && dr <= 1) return false;
   const a = wst[p], b = wst[q], ka = wkey[p], kb = wkey[q], ka2 = DK[q * N + a], kb2 = DK[p * N + b];
   const ga = gainAt(q, ka2), bigA = gBig, gb = gainAt(p, kb2), bigB = gBig;
   fHm = (ka2 === K0 ? 1 : 0) + (kb2 === K0 ? 1 : 0) - (ka === K0 ? 1 : 0) - (kb === K0 ? 1 : 0);
   fMan = MANK[ka2] + MANK[kb2] - MANK[ka] - MANK[kb];
   let Enh = 0, Eh = 0, Snh = 0, Sh = 0;
   if (ka2 === K0) {
    Eh = ga & 15;
    Sh = ga >> 4;
   } else {
    Enh = ga & 15;
    Snh = ga >> 4;
   }
   if (kb2 === K0) {
    Eh += gb & 15;
    Sh += gb >> 4;
   } else {
    Enh += gb & 15;
    Snh += gb >> 4;
   }
   fEnh = Enh;
   fEh = Eh;
   fSnh = Snh;
   fSh = Sh;
   const zp = p * N, zq = q * N;
   fH1 = Z1[zp + a] ^ Z1[zq + b] ^ Z1[zp + b] ^ Z1[zq + a];
   fH2 = Z2[zp + a] ^ Z2[zq + b] ^ Z2[zp + b] ^ Z2[zq + a];
   const x = ka2 === K0 ? 0 : bigA, y = kb2 === K0 ? 0 : bigB;
   fBig = x > y ? x : y;
   if (kcOn) {
    fKc = kcD(ka, ka2, 1) + kcD(kb, kb2, 1);
    kc[ka]++;
    kc[ka2]--;
    kc[kb]++;
    kc[kb2]--;
   } else fKc = 0;
   return true;
  }
  const dm = new Int32Array(N * N);
  let ds = 0;
  const mvS = new Int16Array(2 * N * N + 16), mvL = new Int16Array(2 * N * N + 16);
  let nS = 0, nLg = 0;
  const SHW = 2 * cols + 1, SHN = SHW * (2 * rows + 1), gst = new Int32Array(N * SHN), gCi = new Int16Array(N * SHN > 4096 ? 4096 : N * SHN), gDC = new Int8Array(gCi.length), gDR = new Int8Array(gCi.length), gFl = new Int8Array(gCi.length), gIx = new Int32Array(N * SHN), gHit = new Int16Array(gCi.length), gBg = new Int32Array(gCi.length);
  let nGr = 0, curHit = 0, curBg = 0, ubG = 0, cntOn = true, bonusMode = 0, nSkip1 = 0;
  const dFlag = new Int32Array(N), vIdx = new Uint8Array(N), Tst = new Int32Array(N * N), Tv = new Int32Array(N * N), Tk = new Int16Array(N * N), kAt = new Int16Array(N), vvA = new Uint8Array(2 * N), vvB = new Uint8Array(2 * N);
  let tst = 0, nSkipV = 0;
  let pruneB = 0, seedVar = 0, allShift = 0, allMin = 3, svMaxK = 999, svStep = 1, allHome = 0, allOrth = 0, bigShift = 0, bigMin = 12;
  function pushS(f, t) {
   if (f === t) return;
   if (f > t) {
    const x = f;
    f = t;
    t = x;
   }
   const kk = f * N + t;
   if (dm[kk] === ds) return;
   dm[kk] = ds;
   mvS[nS++] = f;
   mvS[nS++] = t;
  }
  function pushL(f, t) {
   if (f === t) return;
   const kk = f * N + t;
   if (dm[kk] === ds) return;
   dm[kk] = ds;
   mvL[nLg++] = f;
   mvL[nLg++] = t;
  }
  function pushGrp(ci, dC, dR, fl, osz) {
   if (cminC[ci] + dC < 0 || cmaxC[ci] + dC >= cols || cminR[ci] + dR < 0 || cmaxR[ci] + dR >= rows) return;
   const kk = ci * SHN + (dR + rows) * SHW + dC + cols;
   if (gst[kk] === ds) {
    const i = gIx[kk];
    if (osz && i >= 0) {
     gHit[i]++;
     gBg[i] += osz;
    }
    return;
   }
   gst[kk] = ds;
   if (nGr >= gCi.length) {
    gIx[kk] = -1;
    return;
   }
   gIx[kk] = nGr;
   gCi[nGr] = ci;
   gDC[nGr] = dC;
   gDR[nGr] = dR;
   gFl[nGr] = fl;
   gHit[nGr] = osz ? 1 : 0;
   gBg[nGr] = osz;
   nGr++;
  }
  function gen(ext) {
   ds++;
   nS = 0;
   nLg = 0;
   nGr = 0;
   for (let s = 0; s < ncomp; s++) {
    const sd = cseed[s];
    if (wkey[sd] === K0) continue;
    const hm = wst[sd], cx = comp[hm], dC = col[hm] - col[sd], dR = row[hm] - row[sd];
    if (csize[s] === 1) {
     if (csize[cx] === 1) pushS(sd, hm); else {
      pushL(sd, hm);
      if (ext) pushGrp(cx, -dC, -dR, 0, 0);
     }
    } else {
     pushGrp(s, dC, dR, 0, 0);
     if (ext && csize[cx] > 1) pushGrp(cx, -dC, -dR, 0, 0);
    }
   }
   for (let t = 0; t < N; t++) {
    const pt = pos[t];
    for (let d = 0; d < 2; d++) {
     let u, ex, ey;
     if (d === 0) {
      if (col[t] + 1 >= cols) continue;
      u = t + 1;
      ex = 1;
      ey = 0;
     } else {
      if (row[t] + 1 >= rows) continue;
      u = t + cols;
      ex = 0;
      ey = 1;
     }
     const pu = pos[u];
     if (wkey[pt] === wkey[pu]) continue;
     const c1c = col[pu] - ex, c1r = row[pu] - ey, c2c = col[pt] + ex, c2r = row[pt] + ey;
     const ct = comp[pt], cu = comp[pu];
     const vC = c1c - col[pt], vR = c1r - row[pt];
     if (c1c >= 0 && c1c < cols && c1r >= 0 && c1r < rows) {
      const c1 = c1r * cols + c1c, cx = comp[c1];
      if (csize[ct] === 1) {
       if (csize[cx] === 1) pushS(pt, c1); else if (!pruneB) pushL(pt, c1);
      } else pushGrp(ct, vC, vR, 0, csize[cu]);
      if (ext && csize[cx] > 1) pushGrp(cx, -vC, -vR, 0, 0);
     }
     if (c2c >= 0 && c2c < cols && c2r >= 0 && c2r < rows) {
      const c2 = c2r * cols + c2c, cx = comp[c2];
      if (csize[cu] === 1) {
       if (csize[cx] === 1) pushS(pu, c2); else if (!pruneB) pushL(pu, c2);
      } else pushGrp(cu, -vC, -vR, 0, csize[ct]);
      if (ext && csize[cx] > 1) pushGrp(cx, vC, vR, 0, 0);
     }
    }
   }
   if (allShift) {
    for (let s = 0; s < ncomp; s++) {
     if (csize[s] < allMin || !allHome && wkey[cseed[s]] === K0) continue;
     for (let dR = -allShift; dR <= allShift; dR++) for (let dC = -allShift; dC <= allShift; dC++) {
      if (!dC && !dR) continue;
      if (allOrth && dC && dR) continue;
      pushGrp(s, dC, dR, 1, 0);
     }
    }
   }
   if (bigShift) {
    for (let s = 0; s < ncomp; s++) {
     if (csize[s] < bigMin) continue;
     for (let d = 2; d <= bigShift; d++) {
      pushGrp(s, d, 0, 1, 0);
      pushGrp(s, -d, 0, 1, 0);
      pushGrp(s, 0, d, 1, 0);
      pushGrp(s, 0, -d, 1, 0);
     }
    }
   }
  }
  const eList = new Int16Array(N), vList = new Int16Array(N), eOrd = new Int16Array(N), vOrd = new Int16Array(N), dOf = new Uint8Array(N), eFlag = new Int32Array(N), vFlag = new Int32Array(N), ordTab = new Int16Array(N * N), ordSt = new Int32Array(N), sig1 = new Int32Array(N), sig2 = new Int32Array(N);
  let estamp = 0, nodeStamp = 0, nVar = 0;
  const ZS1 = new Int32Array(N), ZS2 = new Int32Array(N);
  {
   let s = 19088743 | 0;
   const r = () => {
    s = s + 1831565813 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return t ^ t >>> 14 | 0;
   };
   for (let i = 0; i < N; i++) {
    ZS1[i] = r();
    ZS2[i] = r();
   }
  }
  const CTB = 16, CTN = 1 << CTB, CTM = CTN - 1, ctA = new Int32Array(CTN), ctB = new Int32Array(CTN), ctOff = new Int32Array(CTN), ctGen = new Int32Array(CTN);
  let cGen = 1, cUsed = 0;
  const POOLSZ = 1 << 24, tmpV = new Uint8Array(POOLSZ + 3 + N * (N + 1));
  let poolN = 0, cHit = 0, cMiss = 0, nSkipG = 0, nDropE = 0;
  const shA = new Int32Array(N), shB = new Int32Array(N), shSt = new Int32Array(N), eIdx = new Uint8Array(N);
  let thrSc = -2147483648, Rcur = 0, hInit = false, hLo = 0, Tb = 0, above = 0, bonusMax = 0;
  const HB2 = 1 << 13, hist2 = new Int32Array(HB2);
  function bfsOrd(ci, g, base) {
   const s = ++stamp;
   let h = 0, t = 0, m;
   ordTab[base + t++] = g;
   mark[g] = s;
   while (h < t) {
    const cur = ordTab[base + h++], cc = col[cur], cr = row[cur];
    if (cc > 0 && mark[m = cur - 1] !== s && comp[m] === ci) {
     mark[m] = s;
     ordTab[base + t++] = m;
    }
    if (cc + 1 < cols && mark[m = cur + 1] !== s && comp[m] === ci) {
     mark[m] = s;
     ordTab[base + t++] = m;
    }
    if (cr > 0 && mark[m = cur - cols] !== s && comp[m] === ci) {
     mark[m] = s;
     ordTab[base + t++] = m;
    }
    if (cr + 1 < rows && mark[m = cur + cols] !== s && comp[m] === ci) {
     mark[m] = s;
     ordTab[base + t++] = m;
    }
   }
  }
  function evalGroup(ci, dC, dR, ovOnly) {
   const k = csize[ci], sh = dR * cols + dC, c0 = cstart[ci];
   let nd = 0, nv = 0;
   for (let j = 0; j < k; j++) {
    const c = ccell[c0 + j];
    if (comp[c + sh] !== ci) eList[nd++] = c;
    const pc = col[c] - dC, pr = row[c] - dR;
    if (pc < 0 || pc >= cols || pr < 0 || pr >= rows || comp[c - sh] !== ci) vList[nv++] = c;
   }
   if (ubG && thrSc > -2147483648) {
    const es0 = ++estamp;
    for (let i = 0; i < nv; i++) vFlag[vList[i]] = es0;
    for (let i = 0; i < nd; i++) dFlag[eList[i] + sh] = es0;
    const cA = ccell[c0], kO = wkey[cA], kN = DK[(cA + sh) * N + wst[cA]], e0 = cE[ci], q0 = cS[ci];
    const gE = wEh > wEnh - wU ? wEh : wEnh - wU, gH = wHm - wU > 0 ? wHm - wU : 0;
    let ub = (kN === K0 ? wHm * k + wEh * e0 + wSh * q0 : wU * (k - e0 + q0) + wEnh * e0 + wSnh * q0 + wMan * k * MANK[kN]) - (kO === K0 ? wHm * k + wEh * e0 + wSh * q0 : wU * (k - e0 + q0) + wEnh * e0 + wSnh * q0 + wMan * k * MANK[kO]) + curHit * gE;
    for (let i = 0; i < nd; i++) {
     const p0 = eList[i] + sh, hh = wst[p0], ko = wkey[p0], h4 = hh * 4;
     let cnt = 0;
     if (ko === K0) ub -= wHm - wU; else ub -= wMan * MANK[ko];
     for (let d = 0; d < 4; d++) {
      const h2 = NB[h4 + d];
      if (h2 < 0) continue;
      let p = pos[h2];
      if (comp[p] === ci) p += sh; else if (dFlag[p] === es0) {
       cnt++;
       continue;
      }
      const v = NB[p * 4 + (d ^ 1)];
      if (v >= 0 && vFlag[v] === es0) cnt++;
     }
     ub += cnt * gE;
     if (vFlag[hh] === es0) ub += gH;
    }
    const bg = kN === K0 ? 0 : k + curBg;
    if (kcOn) {
     const ca = kc[kO], cb = kc[kN];
     ub += KG[ca - k] - KG[ca] + KG[cb + k] - KG[cb] + kcLandUB(cb + k > kcMax ? cb + k : kcMax, nd);
    }
    if (eBase + ub + wNH * (bg > eMx ? bg : eMx) + noise + bonusMax < thrSc) {
     nSkip1++;
     return false;
    }
   }
   if (nd === k || nd < 2 || !seedVar || k > svMaxK) {
    if (ovOnly) return false;
    const sd = cseed[ci];
    if (!doMove(sd, sd + sh, false)) return false;
    return emit(sd, sd + sh);
   }
   const s = ++stamp, k0 = wkey[ccell[c0]], nk = DK[(ccell[c0] + sh) * N + wst[ccell[c0]]];
   for (let i = 0; i < nd; i++) {
    const e = eList[i], c = e + sh;
    L[i] = c;
    inL[c] = s;
    dOf[e] = wst[c];
    xKey[i] = wkey[c];
   }
   fH1 = 0;
   fH2 = 0;
   feat(nd, s, -1);
   if (k0 === K0) {
    fHm -= k;
    fEh -= cE[ci];
    fSh -= cS[ci];
   } else {
    fMan -= k * MANK[k0];
    fEnh -= cE[ci];
    fSnh -= cS[ci];
   }
   {
    let h1 = 0, h2 = 0;
    for (let j = 0; j < k; j++) {
     const c = ccell[c0 + j], v = wst[c];
     val[j] = v;
     const z = c * N + v;
     h1 ^= Z1[z];
     h2 ^= Z2[z];
    }
    fH1 ^= h1;
    fH2 ^= h2;
   }
   for (let j = 0; j < k; j++) {
    const c = ccell[c0 + j] + sh;
    wst[c] = val[j];
    wkey[c] = nk;
   }
   for (let i = 0; i < nv; i++) wkey[vList[i]] = -2;
   const s2 = ++stamp;
   for (let j = 0; j < k; j++) {
    const c = ccell[c0 + j] + sh;
    L[j] = c;
    inL[c] = s2;
   }
   feat(k, s2, 1);
   let big = 0;
   if (nk !== K0) {
    big = k;
    const cs = ++cstamp;
    for (let j = 0; j < k; j++) {
     const c = ccell[c0 + j] + sh;
     for (let d = 0; d < 4; d++) {
      const m2 = NB[c * 4 + d];
      if (m2 < 0 || inL[m2] === s2 || wkey[m2] !== nk) continue;
      const cj = comp[m2];
      if (cmark[cj] !== cs) {
       cmark[cj] = cs;
       big += csize[cj];
      }
     }
    }
   }
   const bHm = fHm, bMan = fMan, bEnh = fEnh, bSnh = fSnh, bEh = fEh, bSh = fSh, bH1 = fH1, bH2 = fH2;
   let bKc = 0;
   if (kcOn) {
    bKc = kcD(k0, nk, k);
    for (let i = 0; i < nd; i++) {
     const x = xKey[i], c = kc[x];
     bKc += KG[c - 1] - KG[c];
     kc[x] = c - 1;
    }
   }
   const s3 = ++stamp, es = ++estamp;
   for (let i = 0; i < nd; i++) {
    eFlag[eList[i]] = es;
    eIdx[eList[i]] = i;
   }
   for (let i = 0; i < nv; i++) {
    const v = vList[i];
    vFlag[v] = es;
    inL[v] = s3;
    vIdx[v] = i;
   }
   let done = false, skip = false;
   if (ubG && thrSc > -2147483648) {
    let ub = kcOn ? bKc + kcLandUB(kc[nk] > kcMax ? kc[nk] : kcMax, nd) : 0;
    const gE = wEh > wEnh - wU ? wEh : wEnh - wU, gH = wHm - wU > 0 ? wHm - wU : 0;
    for (let i = 0; i < nd; i++) {
     const hh = dOf[eList[i]], h4 = hh * 4;
     let cnt = 0;
     for (let d = 0; d < 4; d++) {
      const h2 = NB[h4 + d];
      if (h2 < 0) continue;
      let p = pos[h2];
      if (comp[p] === ci) p += sh; else if (inL[p] === s2) {
       cnt++;
       continue;
      }
      const v = NB[p * 4 + (d ^ 1)];
      if (v >= 0 && vFlag[v] === es) cnt++;
     }
     ub += cnt * gE;
     if (vFlag[hh] === es) ub += gH;
    }
    const scU = eBase + wU * (-bHm - bEnh + bSnh) + wEnh * bEnh + wEh * bEh + wSnh * bSnh + wSh * bSh + wMan * bMan + wHm * bHm + wNH * (big > eMx ? big : eMx) + ub + noise + bonusMax;
    if (scU < thrSc) {
     skip = true;
     nSkipG++;
    }
   }
   if (!skip) {
    if (shSt[ci] !== nodeStamp) {
     shSt[ci] = nodeStamp;
     let a = 0, b = 0;
     for (let j = 0; j < k; j++) {
      const c = ccell[c0 + j];
      a ^= ZS1[c];
      b ^= ZS2[c];
     }
     shA[ci] = a;
     shB[ci] = b;
    }
    const ka = shA[ci] ^ Math.imul(sh + N + 7, 2654435761), kb = shB[ci] ^ Math.imul(sh + N + 7, 2246822507);
    let x = (ka ^ kb >>> 9) & CTM, off = -1;
    while (ctGen[x] === cGen) {
     if (ctA[x] === ka && ctB[x] === kb) {
      off = ctOff[x];
      break;
     }
     x = x + 1 & CTM;
    }
    if (off >= 0 && (tmpV[off] !== k || tmpV[off + 1] !== nd)) off = -2;
    if (off < 0) {
     cMiss++;
     const useC = off === -1 && svStep === 1;
     if (useC && (poolN + 3 + k * (1 + nd) > POOLSZ || cUsed > CTN >> 1)) {
      cGen++;
      cUsed = 0;
      poolN = 0;
      x = (ka ^ kb >>> 9) & CTM;
     }
     const o0 = useC ? poolN : POOLSZ;
     if (ordSt[ci] !== nodeStamp) {
      ordSt[ci] = nodeStamp;
      for (let gi = 0; gi < k; gi++) bfsOrd(ci, ccell[c0 + gi], (c0 + gi) * N);
     }
     let ns = 0, o = o0 + 3;
     for (let gi = 0; gi < k; gi += svStep) {
      const base = (c0 + gi) * N;
      let ie = 0, iv = 0;
      for (let j = 0; j < k; j++) {
       const c = ordTab[base + j];
       if (eFlag[c] === es) eOrd[ie++] = c;
       if (vFlag[c] === es) vOrd[iv++] = c;
      }
      let a = 0, b = 0;
      for (let i = 0; i < nd; i++) {
       const z = vOrd[i] * N + eOrd[i];
       a ^= Z1[z];
       b ^= Z2[z];
      }
      let dup = false;
      for (let y = 0; y < ns; y++) if (sig1[y] === a && sig2[y] === b) {
       dup = true;
       break;
      }
      if (dup) continue;
      sig1[ns] = a;
      sig2[ns++] = b;
      tmpV[o] = gi;
      for (let i = 0; i < nd; i++) tmpV[o + 1 + eIdx[eOrd[i]]] = vOrd[i];
      o += 1 + nd;
     }
     tmpV[o0] = k;
     tmpV[o0 + 1] = nd;
     tmpV[o0 + 2] = ns;
     off = o0;
     if (useC) {
      ctGen[x] = cGen;
      ctA[x] = ka;
      ctB[x] = kb;
      ctOff[x] = o0;
      cUsed++;
      poolN = o;
     }
    } else cHit++;
    {
     const nvar = tmpV[off + 2];
     let o = off + 3;
     const useT = ubG && thrSc > -2147483648 && nvar > 1;
     let ts = 0, nvv = 0, baseSc = 0;
     const gEn = wEnh - wU, gHm = wHm - wU;
     if (useT) {
      ts = ++tst;
      baseSc = eBase + wU * (-bHm - bEnh + bSnh) + wEnh * bEnh + wEh * bEh + wSnh * bSnh + wSh * bSh + wMan * bMan + wHm * bHm + wNH * (big > eMx ? big : eMx) + noise + bonusMax;
      for (let j = 0; j < nv; j++) {
       const v = vList[j];
       let m = NB[v * 4 + 1];
       if (m >= 0 && vFlag[m] === es) {
        vvA[nvv] = j;
        vvB[nvv++] = vIdx[m];
       }
       m = NB[v * 4 + 3];
       if (m >= 0 && vFlag[m] === es) {
        vvA[nvv] = j;
        vvB[nvv++] = vIdx[m];
       }
      }
     }
     for (let y = 0; y < nvar; y++, o += 1 + nd) {
      if (useT) {
       let u = baseSc;
       for (let i = 0; i < nd; i++) {
        const v = tmpV[o + 1 + i], j = vIdx[v], ix = i * nd + j;
        if (Tst[ix] !== ts) {
         const k2 = DK[v * N + dOf[eList[i]]], v4 = v * 4;
         let cnt = 0, m;
         m = NB[v4];
         if (m >= 0 && wkey[m] === k2 && vFlag[m] !== es) cnt++;
         m = NB[v4 + 1];
         if (m >= 0 && wkey[m] === k2 && vFlag[m] !== es) cnt++;
         m = NB[v4 + 2];
         if (m >= 0 && wkey[m] === k2 && vFlag[m] !== es) cnt++;
         m = NB[v4 + 3];
         if (m >= 0 && wkey[m] === k2 && vFlag[m] !== es) cnt++;
         Tst[ix] = ts;
         Tk[ix] = k2;
         Tv[ix] = k2 === K0 ? cnt * wEh + gHm : cnt * gEn + wMan * MANK[k2];
        }
        u += Tv[ix];
        kAt[j] = Tk[ix];
       }
       for (let z = 0; z < nvv; z++) {
        const ka2 = kAt[vvA[z]];
        if (ka2 === kAt[vvB[z]]) u += ka2 === K0 ? wEh : gEn;
       }
       if (kcOn) {
        let d = bKc;
        for (let j = 0; j < nd; j++) {
         const y = kAt[j], c = kc[y];
         d += KG[c + 1] - KG[c];
         kc[y] = c + 1;
        }
        for (let j = 0; j < nd; j++) kc[kAt[j]]--;
        u += d;
       }
       if (u < thrSc) {
        nSkipV++;
        continue;
       }
      }
      for (let i = 0; i < nd; i++) {
       const c = tmpV[o + 1 + i], d = dOf[eList[i]];
       wst[c] = d;
       wkey[c] = DK[c * N + d];
       L[i] = c;
      }
      fHm = bHm;
      fMan = bMan;
      fEnh = bEnh;
      fSnh = bSnh;
      fEh = bEh;
      fSh = bSh;
      fH1 = bH1;
      fH2 = bH2;
      feat(nd, s3, 1);
      fBig = big;
      if (kcOn) {
       let d = bKc;
       for (let i = 0; i < nd; i++) {
        const y = wkey[L[i]], c = kc[y];
        d += KG[c + 1] - KG[c];
        kc[y] = c + 1;
       }
       for (let i = 0; i < nd; i++) kc[wkey[L[i]]]--;
       fKc = d;
      } else fKc = 0;
      const g = ccell[c0 + tmpV[o]];
      nVar++;
      if (emit(g, g + sh)) {
       done = true;
       break;
      }
     }
    }
   }
   if (kcOn) {
    for (let i = 0; i < nd; i++) kc[xKey[i]]++;
    kc[k0] += k;
    kc[nk] -= k;
   }
   for (let i = 0; i < nd; i++) {
    const e = eList[i], c = e + sh, d = dOf[e];
    wst[c] = d;
    wkey[c] = DK[c * N + d];
   }
   for (let j = 0; j < k; j++) {
    const c = ccell[c0 + j];
    wst[c] = val[j];
    wkey[c] = k0;
   }
   return done;
  }
  let cap = 1 << 15, pF = new Uint8Array(cap), pT = new Uint8Array(cap), pS = new Int32Array(cap), pH1 = new Int32Array(cap), pH2 = new Int32Array(cap), pP = new Int32Array(cap);
  let cap2 = cap, qF = new Uint8Array(cap), qT = new Uint8Array(cap), qS = new Int32Array(cap), qH1 = new Int32Array(cap), qH2 = new Int32Array(cap), qP = new Int32Array(cap);
  function growQ(n) {
   if (n <= cap2) return;
   let c = cap2;
   while (c < n) c *= 2;
   const g = (a, C) => {
    const b = new C(c);
    b.set(a);
    return b;
   };
   qF = g(qF, Uint8Array);
   qT = g(qT, Uint8Array);
   qS = g(qS, Int32Array);
   qH1 = g(qH1, Int32Array);
   qH2 = g(qH2, Int32Array);
   qP = g(qP, Int32Array);
   cap2 = c;
  }
  const HB = 1 << 13, hist = new Int32Array(HB);
  let htBits = 12, htK1 = new Int32Array(1 << htBits), htK2 = new Int32Array(1 << htBits), htS = new Int32Array(1 << htBits), htStamp = 0;
  const now = typeof performance !== "undefined" && performance.now ? () => performance.now() : () => Date.now();
  let eBase = 0, eMx = 0, ePid = 0, eD1 = 0, eD2 = 0, eD3 = 0, eSolved = -1, nq = 0, evals = 0;
  let wU = 0, wEnh = 0, wEh = 0, wSnh = 0, wSh = 0, wMan = 0, wNH = 0, wHm = 0, noise = 0, rs = 1;
  let testEmit = null;
  const tmpS = new Int32Array(8192);
  function emit(f, t) {
   if (testEmit) return testEmit(f, t);
   evals++;
   if (nq >= cap2) growQ(nq + 1024);
   if (tHm + fHm === N) {
    qF[nq] = f;
    qT[nq] = t;
    qP[nq] = ePid;
    eSolved = nq;
    return true;
   }
   const dU = -fHm - fEnh + fSnh;
   if (dU < 0 && cntOn) {
    if (dU === -1) eD1++; else if (dU === -2) eD2++; else eD3++;
   }
   let sc = eBase + wU * dU + wEnh * fEnh + wEh * fEh + wSnh * fSnh + wSh * fSh + wMan * fMan + wHm * fHm + wNH * (fBig > eMx ? fBig : eMx) + fKc;
   if (noise) {
    rs = rs + 1831565813 | 0;
    let x = Math.imul(rs ^ rs >>> 15, 1 | rs);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
    sc += ((x ^ x >>> 14) >>> 0) % noise;
   }
   if (sc + bonusMax < thrSc) {
    nDropE++;
    return false;
   }
   qF[nq] = f;
   qT[nq] = t;
   qS[nq] = sc;
   qH1[nq] = tH1 ^ fH1;
   qH2[nq] = tH2 ^ fH2;
   qP[nq] = ePid;
   nq++;
   return false;
  }
  function run(init, Wfn, P, stats) {
   pruneB = P.pruneB || 0;
   seedVar = P.seedVar || 0;
   allShift = P.allShift || 0;
   allMin = P.allMin || 3;
   allHome = P.allHome || 0;
   allOrth = P.allOrth || 0;
   svMaxK = P.svMaxK || 999;
   svStep = P.svStep || 1;
   const wD2 = P.wD2 || 0, wD3 = P.wD3 || 0, wD1 = P.wD1 || 0, D2cap = P.D2cap || 99, D3cap = P.D3cap || 99, D1cap = P.D1cap || 9999, Rfn = P.Rfn || null;
   const lvl = (d, W) => {
    thrSc = -2147483648;
    hInit = false;
    Tb = 0;
    above = 0;
    Rcur = Rfn && thrOK ? Rfn(d, W) | 0 : 0;
   };
   bigShift = P.bigShift || 0;
   bigMin = P.bigMin || 12;
   const ext = !!P.ext;
   wU = P.wU;
   wEnh = P.wEnh;
   wEh = P.wEh;
   wSnh = P.wSnh;
   wSh = P.wSh;
   wMan = P.wMan;
   wNH = P.wNH;
   wHm = P.wHm || 0;
   noise = P.noise || 0;
   rs = (P.seed || 1) | 0;
   const PH = P.ph || null;
   let phCur = -2;
   const phSel = u => {
    let k = -1;
    if (PH) for (let i = 0; i < PH.length; i++) if (u <= PH[i].u) k = i;
    if (k === phCur) return;
    phCur = k;
    let a = P.wKc || 0, nh = P.wNH;
    for (let i = 0; i <= k; i++) {
     const w = PH[i].w;
     if (w.wKc !== undefined) a = w.wKc;
     if (w.wNH !== undefined) nh = w.wNH;
    }
    wNH = nh;
    if (!(a > 0)) a = 0;
    kcOn = a > 0;
    let mi = 0;
    for (let c = 0; c <= N + 1; c++) KG[c] = Math.round(a * c * c);
    for (let c = 0; c <= N; c++) {
     const d = KG[c + 1] - KG[c];
     if (d > mi) mi = d;
     KI[c] = mi;
    }
    KI[N + 1] = mi;
   };
   phSel(1e9);
   const thrOK = wU <= 0 && wSnh <= 0 && wSh <= 0 && wMan <= 0 && wD2 >= 0 && wD3 === 0 && wD1 >= 0 && !(P.topK | 0);
   bonusMode = P.bonusMode | 0;
   ubG = P.ubG | 0 && wEnh + wSnh >= 0 && wEh + wSh >= 0 ? 1 : 0;
   const seen = new Set;
   const topK = P.topK | 0;
   const dPar = [], dFrom = [], dTo = [];
   let bSt = new Uint8Array(N), bN = 1;
   bSt.set(init);
   nq = 0;
   evals = 0;
   const maxDepth = 3 * N;
   let expanded = 0, minU = 1e9, nextMinU = 1e9;
   function expand(pid) {
    analyze();
    fullFeat();
    nodeStamp++;
    if (exU < nextMinU) nextMinU = exU;
    gen(ext);
    growQ(nq + (nS >> 1) + (nLg >> 1) + nGr + N);
    if (kcOn) kcFull();
    eBase = wU * exU + wEnh * tEnh + wEh * tEh + wSnh * tSnh + wSh * tSh + wMan * tMan + wHm * tHm + (kcOn ? tKc : 0);
    eMx = exMaxNH;
    ePid = pid;
    eD1 = 0;
    eD2 = 0;
    eD3 = 0;
    eSolved = -1;
    const q0 = nq;
    {
     const c1 = nS + nLg >> 1;
     bonusMax = bonusMode ? wD2 * D2cap + wD1 * (c1 < D1cap ? c1 : D1cap) : wD2 * D2cap + wD1 * D1cap;
    }
    for (let m = 0; m < nS; m += 2) {
     const f = mvS[m], t = mvS[m + 1];
     if (!evalSwap(f, t)) {
      if (!doMove(f, t, false)) continue;
     }
     if (emit(f, t)) return -1 - eSolved;
    }
    for (let m = 0; m < nLg; m += 2) {
     const f = mvL[m], t = mvL[m + 1];
     if (!doMove(f, t, false)) continue;
     if (emit(f, t)) return -1 - eSolved;
    }
    if (bonusMode) {
     cntOn = false;
     bonusMax = wD2 * (eD2 > D2cap ? D2cap : eD2) + wD1 * (eD1 > D1cap ? D1cap : eD1);
    }
    for (let m = 0; m < nGr; m++) {
     curHit = gHit[m];
     curBg = gBg[m];
     if (evalGroup(gCi[m], gDC[m], gDR[m], gFl[m])) {
      cntOn = true;
      return -1 - eSolved;
     }
    }
    cntOn = true;
    if (topK && nq - q0 > topK) {
     const m = nq - q0;
     for (let x = 0; x < m; x++) tmpS[x] = qS[q0 + x];
     const srt = tmpS.subarray(0, m);
     srt.sort();
     const kth = srt[m - topK];
     let w2 = q0, ties = 0;
     for (let x = q0; x < nq; x++) if (qS[x] > kth) ties++;
     ties = topK - ties;
     for (let x = q0; x < nq; x++) {
      const sc = qS[x];
      if (sc < kth) continue;
      if (sc === kth) {
       if (ties <= 0) continue;
       ties--;
      }
      if (w2 !== x) {
       qF[w2] = qF[x];
       qT[w2] = qT[x];
       qS[w2] = sc;
       qH1[w2] = qH1[x];
       qH2[w2] = qH2[x];
       qP[w2] = qP[x];
      }
      w2++;
     }
     nq = w2;
    }
    {
     const d2 = eD2 > D2cap ? D2cap : eD2, d3 = eD3 > D3cap ? D3cap : eD3, d1 = eD1 > D1cap ? D1cap : eD1;
     const bonus = wD2 * d2 + wD3 * d3 + wD1 * d1;
     if (Rcur > 0) {
      if (!hInit && nq > q0) {
       let mx = -2147483648;
       for (let x = q0; x < nq; x++) if (qS[x] > mx) mx = qS[x];
       hLo = mx + bonus - 6e3;
       hInit = true;
       hist2.fill(0);
       Tb = 0;
       above = 0;
      }
      let w2 = q0;
      for (let x = q0; x < nq; x++) {
       const sc = qS[x] + bonus;
       if (sc < thrSc) continue;
       let b = sc - hLo;
       if (b < 0) b = 0; else if (b >= HB2) b = HB2 - 1;
       hist2[b]++;
       if (b > Tb) above++;
       if (w2 !== x) {
        qF[w2] = qF[x];
        qT[w2] = qT[x];
        qH1[w2] = qH1[x];
        qH2[w2] = qH2[x];
        qP[w2] = qP[x];
       }
       qS[w2] = sc;
       w2++;
      }
      nq = w2;
      while (above >= Rcur && Tb < HB2 - 1) {
       Tb++;
       above -= hist2[Tb];
      }
      if (Tb > 0) thrSc = hLo + Tb;
     } else if (bonus) for (let x = q0; x < nq; x++) qS[x] += bonus;
    }
    return 0;
   }
   load(init, 0);
   analyze();
   fullFeat();
   if (tHm === N) return [];
   seen.add((tH1 >>> 0) + (tH2 & 2097151) * 4294967296);
   const finish = (qi, depth) => {
    const out = [ [ qF[qi], qT[qi] ] ];
    let p = qP[qi];
    for (let d = depth; d >= 1; d--) {
     out.push([ dFrom[d][p], dTo[d][p] ]);
     p = dPar[d][p];
    }
    out.reverse();
    if (stats) {
     stats.evals = evals;
     stats.expanded = expanded;
    }
    return out;
   };
   lvl(0, 0);
   let r = expand(0);
   if (r < 0) return finish(-1 - r, 0);
   for (let depth = 1; depth <= maxDepth; depth++) {
    {
     let x;
     x = pF;
     pF = qF;
     qF = x;
     x = pT;
     pT = qT;
     qT = x;
     x = pS;
     pS = qS;
     qS = x;
     x = pH1;
     pH1 = qH1;
     qH1 = x;
     x = pH2;
     pH2 = qH2;
     qH2 = x;
     x = pP;
     pP = qP;
     qP = x;
     const c = cap;
     cap = cap2;
     cap2 = c;
    }
    const np = nq;
    nq = 0;
    if (!np) return null;
    minU = nextMinU;
    nextMinU = 1e9;
    phSel(minU);
    const W = Wfn(depth, minU, np / bN, evals, bN) | 0;
    if (W <= 0) {
     if (stats) {
      stats.evals = evals;
      stats.expanded = expanded;
      stats.timeout = 1;
     }
     return null;
    }
    let mn = 2147483647, mx = -2147483648;
    for (let i = 0; i < np; i++) {
     const s = pS[i];
     if (s < mn) mn = s;
     if (s > mx) mx = s;
    }
    let thr = mn, need = W;
    if (np > W) {
     const lo = Math.max(mn, mx - HB + 1), span = mx - lo + 1;
     for (let i = 0; i < span; i++) hist[i] = 0;
     for (let i = 0; i < np; i++) {
      const s = pS[i];
      if (s >= lo) hist[s - lo]++;
     }
     let acc = 0, b = span - 1;
     for (;b >= 0; b--) {
      if (acc + hist[b] >= W) break;
      acc += hist[b];
     }
     thr = b < 0 ? lo : lo + b;
     need = W - acc;
    }
    while (1 << htBits < 4 * W) {
     htBits++;
    }
    if (htK1.length !== 1 << htBits) {
     htK1 = new Int32Array(1 << htBits);
     htK2 = new Int32Array(1 << htBits);
     htS = new Int32Array(1 << htBits);
     htStamp = 0;
    }
    const hs = ++htStamp, hmask = (1 << htBits) - 1;
    lvl(depth, W);
    const nSt = new Uint8Array(Math.min(W, np) * N), par = new Int32Array(Math.min(W, np)), fr = new Uint8Array(Math.min(W, np)), to = new Uint8Array(Math.min(W, np));
    let w = 0;
    for (let pass = 0; pass < 2 && w < W; pass++) {
     for (let i = 0; i < np; i++) {
      const s = pS[i];
      if (pass === 0 ? s <= thr : s !== thr) continue;
      if (w >= W) break;
      const h1 = pH1[i], h2 = pH2[i];
      let x = h1 & hmask, dup = false;
      while (htS[x] === hs) {
       if (htK1[x] === h1 && htK2[x] === h2) {
        dup = true;
        break;
       }
       x = x + 1 & hmask;
      }
      if (dup) continue;
      htS[x] = hs;
      htK1[x] = h1;
      htK2[x] = h2;
      const hk = (h1 >>> 0) + (h2 & 2097151) * 4294967296;
      if (seen.has(hk)) continue;
      seen.add(hk);
      load(bSt, pP[i] * N);
      if (!doMove(pF[i], pT[i], true)) continue;
      nSt.set(wst, w * N);
      par[w] = pP[i];
      fr[w] = pF[i];
      to[w] = pT[i];
      expanded++;
      const r2 = expand(w);
      if (r2 < 0) {
       dPar[depth] = par;
       dFrom[depth] = fr;
       dTo[depth] = to;
       return finish(-1 - r2, depth);
      }
      w++;
     }
    }
    if (!w) return null;
    bSt = nSt;
    bN = w;
    dPar[depth] = par;
    dFrom[depth] = fr;
    dTo[depth] = to;
   }
   return null;
  }
  return {
   N: N,
   run: run,
   now: now,
   getVar: () => nVar,
   getF: () => ({
    cHit: cHit,
    cMiss: cMiss,
    nSkipV: nSkipV,
    nSkip1: nSkip1,
    nSkipG: nSkipG,
    nDropE: nDropE,
    poolN: poolN,
    cUsed: cUsed,
    cGen: cGen
   }),
   load: load,
   analyze: analyze,
   fullFeat: fullFeat,
   doMove: doMove,
   evalSwap: evalSwap,
   gen: gen,
   evalGroup: evalGroup,
   wst: wst,
   wkey: wkey,
   comp: comp,
   csize: csize,
   cseed: cseed,
   K0: K0,
   setOpt: o => {
    seedVar = o.seedVar || 0;
    svMaxK = o.svMaxK || 999;
    svStep = o.svStep || 1;
   },
   setEmit: fn => {
    testEmit = fn;
   },
   bumpNode: () => {
    nodeStamp++;
   },
   getGroups: () => ({
    gCi: gCi,
    gDC: gDC,
    gDR: gDR,
    gFl: gFl,
    nGr: nGr
   }),
   getMoves: () => ({
    mvS: mvS,
    nS: nS,
    mvL: mvL,
    nLg: nLg
   }),
   setGen: o => {
    pruneB = o.pruneB || 0;
    allShift = o.allShift || 0;
    allHome = o.allHome || 0;
    allMin = o.allMin || 3;
    allOrth = o.allOrth || 0;
   },
   getState: () => ({
    exU: exU,
    exMaxNH: exMaxNH,
    tHm: tHm,
    tMan: tMan,
    tEnh: tEnh,
    tSnh: tSnh,
    tEh: tEh,
    tSh: tSh,
    ncomp: ncomp
   }),
   getDelta: () => ({
    fHm: fHm,
    fMan: fMan,
    fEnh: fEnh,
    fSnh: fSnh,
    fEh: fEh,
    fSh: fSh,
    fH1: fH1,
    fH2: fH2,
    fKc: fKc
   }),
   kcFull: kcFull,
   getKc: () => tKc,
   setKc: a => {
    kcOn = a > 0;
    let mi = 0;
    for (let c = 0; c <= N + 1; c++) KG[c] = Math.round(a * c * c);
    for (let c = 0; c <= N; c++) {
     const d = KG[c + 1] - KG[c];
     if (d > mi) mi = d;
     KI[c] = mi;
    }
    KI[N + 1] = mi;
   }
  };
 }
 function hlRefGroup(st, cols, rows, seed) {
  const g = [ seed ], vis = new Uint8Array(cols * rows), q = [ seed ];
  vis[seed] = 1;
  let h = 0;
  const dx = [ -1, 1, 0, 0 ], dy = [ 0, 0, -1, 1 ];
  while (h < q.length) {
   const cur = q[h++], cc = cur % cols, cr = cur / cols | 0, hc = st[cur] % cols, hr = st[cur] / cols | 0;
   for (let d = 0; d < 4; d++) {
    const nc = cc + dx[d], nr = cr + dy[d];
    if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
    const ni = nr * cols + nc;
    if (vis[ni]) continue;
    if (st[ni] % cols - hc === dx[d] && (st[ni] / cols | 0) - hr === dy[d]) {
     vis[ni] = 1;
     q.push(ni);
     g.push(ni);
    }
   }
  }
  return g;
 }
 function hlRefApply(st, cols, rows, src, dst) {
  const dC = dst % cols - src % cols, dR = (dst / cols | 0) - (src / cols | 0);
  if (!dC && !dR) return false;
  const grp = hlRefGroup(st, cols, rows, src), N = cols * rows, inG = new Uint8Array(N);
  for (const gi of grp) {
   const tc = gi % cols + dC, tr = (gi / cols | 0) + dR;
   if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) return false;
   inG[gi] = 1;
  }
  const shift = dR * cols + dC, isT = new Uint8Array(N);
  for (const gi of grp) isT[gi + shift] = 1;
  const disp = [], vac = [], vals = grp.map((gi => st[gi]));
  for (const gi of grp) {
   if (!inG[gi + shift]) disp.push(st[gi + shift]);
   if (!isT[gi]) vac.push(gi);
  }
  for (let j = 0; j < grp.length; j++) st[grp[j] + shift] = vals[j];
  for (let i = 0; i < vac.length; i++) st[vac[i]] = disp[i];
  return true;
 }
 function hlFallback(init, cols, rows) {
  const N = cols * rows, gs = (st, i) => hlRefGroup(st, cols, rows, i).length;
  function plan(order) {
   const st = Array.from(init), moves = [], CAP = 12 * N;
   const posOf = h => st.indexOf(h);
   for (const t of order) {
    let guard = 0;
    while (st[t] !== t) {
     if (moves.length > CAP || ++guard > 4 * N) return null;
     const p = posOf(t), gp = gs(st, p), gt = gs(st, t);
     if (gp === 1 || gt === 1) {
      const f = gp === 1 ? p : t, to = gp === 1 ? t : p;
      if (!hlRefApply(st, cols, rows, f, to)) return null;
      moves.push([ f, to ]);
     } else {
      const nb = [ t - 1, t + 1, t - cols, t + cols ];
      let L = -1, fb = -1;
      for (const i of order) {
       if (st[i] === i || gs(st, i) !== 1) continue;
       if (fb < 0) fb = i;
       const c = i % cols, r = i / cols | 0;
       let safe = true;
       for (const [dc, dr] of [ [ -1, 0 ], [ 1, 0 ], [ 0, -1 ], [ 0, 1 ] ]) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        if (nb.indexOf(st[nr * cols + nc]) >= 0) {
         safe = false;
         break;
        }
       }
       if (safe) {
        L = i;
        break;
       }
      }
      if (L < 0) L = fb;
      if (L >= 0) {
       if (!hlRefApply(st, cols, rows, L, p)) return null;
       moves.push([ L, p ]);
      } else {
       let seed = -1;
       for (const i of order) {
        if (st[i] === i) continue;
        if (hlRefGroup(st, cols, rows, i).every((x => st[x] !== x))) {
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
       if (seed < 0) return null;
       let done = false;
       const sc = seed % cols, sr = seed / cols | 0;
       for (const [dc, dr] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ], [ 1, 1 ], [ -1, -1 ] ]) {
        const tc = sc + dc, tr = sr + dr;
        if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) continue;
        if (hlRefApply(st, cols, rows, seed, tr * cols + tc)) {
         moves.push([ seed, tr * cols + tc ]);
         done = true;
         break;
        }
       }
       if (!done) return null;
      }
     }
    }
   }
   for (let i = 0; i < N; i++) if (st[i] !== i) return null;
   return moves;
  }
  const rm = Array.from({
   length: N
  }, ((_, i) => i)), cm = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) cm.push(r * cols + c);
  let best = null;
  for (const o of [ rm, rm.slice().reverse(), cm, cm.slice().reverse() ]) {
   const r = plan(o);
   if (r && (!best || r.length < best.length)) best = r;
  }
  return best;
 }
 function hlVerify(init, cols, rows, mv) {
  if (!mv) return false;
  const st = Array.from(init);
  for (let i = 0; i < mv.length; i++) if (!hlRefApply(st, cols, rows, mv[i][0], mv[i][1])) return false;
  for (let i = 0; i < st.length; i++) if (st[i] !== i) return false;
  return true;
 }
 var HL_P = {
  wU: -100,
  wEnh: 100,
  wEh: 100,
  wSnh: 0,
  wSh: 0,
  wMan: -2,
  wNH: 10,
  pruneB: 1,
  wD2: 15,
  D2cap: 6,
  wD3: 0,
  wD1: 3,
  bonusMode: 1,
  ubG: 1,
  seedVar: 81,
  allShift: 1,
  allHome: 1,
  allMin: 6
 };
 var HL_C = {
  dl: .97,
  rho: .3,
  radd: .5,
  safe: 1,
  rounds: 4,
  minLeft: .3,
  w0: 2,
  wmax: 8e3,
  noise: 20,
  rmul: 1.3,
  grow: 2,
  cfloor: .25,
  warmW: 16,
  warmMin: 1e9,
  warmFrac: .2,
  tailIt: 3,
  tailMin: .04,
  tailK: 2,
  coldNoThr: 600,
  kc: 3,
  kcMid: 1.5,
  nhE: 20,
  u1: .556,
  u2: .432,
  u3: .346
 };
 var HL_WARM = {}, HL_DBG = {};
 var HL_PS = {
  ext: true,
  pruneB: 0,
  allShift: 2,
  allMin: 2
 };
 var HL_CACHE = {};
 function solve(perm, cols, rows, budgetMs) {
  const now = typeof performance !== "undefined" && performance.now ? () => performance.now() : () => Date.now();
  const t0 = now(), N = cols * rows, init = Array.from(perm);
  rows = rows || cols;
  if (!(budgetMs > 0)) budgetMs = 1e3;
  let solved = true;
  for (let i = 0; i < N; i++) if (init[i] !== i) {
   solved = false;
   break;
  }
  if (solved) return [];
  if (cols > 15 || rows > 15 || N > 255) return hlFallback(init, cols, rows) || [];
  const key = cols + "x" + rows, H = HL_CACHE[key] || (HL_CACHE[key] = hlMake(cols, rows));
  const deadline = t0 + budgetMs * HL_C.dl - 2;
  let best = null;
  const take = mv => {
   if (mv && (!best || mv.length < best.length) && hlVerify(init, cols, rows, mv)) best = mv;
  };
  try {
   const P0 = N <= 16 ? Object.assign({}, HL_P, HL_PS) : HL_C.kc > 0 && !HL_P.ph && !HL_P.wKc ? Object.assign({}, HL_P, {
    wKc: HL_C.kc,
    wNH: HL_C.nhE,
    ph: [ {
     u: Math.round(N * HL_C.u1),
     w: {
      wKc: HL_C.kcMid
     }
    }, {
     u: Math.round(N * HL_C.u2),
     w: {
      wNH: HL_P.wNH
     }
    }, {
     u: Math.round(N * HL_C.u3),
     w: {
      wKc: 0
     }
    } ]
   }) : HL_P;
   if (N > 100) take(hlFallback(init, cols, rows));
   const hard = t0 + budgetMs * 1.05 + 20;
   const C = HL_C, cold = !HL_WARM[key], thr = C.rmul > 0 && !(cold && budgetMs <= C.coldNoThr);
   if (!HL_WARM[key] && budgetMs >= C.warmMin && N <= 100) {
    const tw = t0 + budgetMs * C.warmFrac;
    take(H.run(init, (() => now() > tw ? 1 : C.warmW), thr ? Object.assign({}, P0, {
     Rfn: d => d ? 4 * C.warmW + 32 : 0
    }) : P0, {}));
    HL_DBG.warm = now() - t0;
   }
   HL_WARM[key] = 1;
   const s0 = {};
   let tA = now();
   take(H.run(init, (() => best && now() > hard ? 0 : N > 100 ? 1 : HL_C.w0), thr ? Object.assign({}, P0, {
    Rfn: d => d ? 4 * HL_C.w0 + 16 : 0
   }) : P0, s0));
   const cDef = .0012 * N;
   let cNode = s0.expanded ? (now() - tA) / s0.expanded : cDef;
   if (!(cNode > cDef * .15)) cNode = cDef * .15;
   const dyn = (start, P, tR, st, thr) => {
    let tPrev = tR, wPrev = 0, c = cNode, first = true;
    if (thr) P.Rfn = (d, W) => d ? Math.ceil(C.rmul * C.grow * W) + 32 : 0;
    return H.run(start, ((depth, minU, avgCh, evals, bN) => {
     const t = now(), left = deadline - t;
     if (wPrev > 0 && bN > 0 && t - tPrev >= 3) {
      const cm = (t - tPrev) / bN;
      c = first ? cm : c * .5 + cm * .5;
      if (cm > c) c = cm;
      first = false;
     }
     if (c < cNode * C.cfloor) c = cNode * C.cfloor;
     tPrev = t;
     if (left <= 0) {
      if (best && t > hard) return 0;
      wPrev = 1;
      return 1;
     }
     const R = C.rho * minU + C.radd;
     let W = left / (c * C.safe * R);
     if (W > C.wmax) W = C.wmax;
     if (wPrev > 0) {
      const g = thr ? C.grow : 2.5;
      if (W > wPrev * g + 8) W = wPrev * g + 8;
     }
     if (W < 1) W = 1;
     W |= 0;
     wPrev = W;
     return W;
    }), P, st);
   };
   let tMain = 0;
   for (let round = 0; round < C.rounds; round++) {
    const tR = now(), left0 = deadline - tR;
    if (left0 < budgetMs * C.minLeft || left0 < 3) break;
    const st = {}, P = Object.assign({}, P0, round ? {
     noise: C.noise,
     seed: round * 7919
    } : {});
    const mv = dyn(init, P, tR, st, thr);
    if (!round) {
     HL_DBG.t1 = now() - t0;
     HL_DBG.ex1 = st.expanded;
     tMain = now() - tR;
    }
    if (st.expanded > 50 && now() - tR >= 5) cNode = (now() - tR) / st.expanded;
    take(mv);
    if (N <= 16) break;
   }
   HL_DBG.tail = 0;
   for (let it = 0; it < C.tailIt && best && best.length > 4 && N > 16 && tMain > 0; it++) {
    const tR = now(), left0 = deadline - tR;
    if (left0 < budgetMs * C.tailMin || left0 < 4) break;
    const L = best.length;
    let m = Math.round(C.tailK * L * left0 / tMain);
    if (m < 4) m = 4;
    if (m > L) m = L;
    const mid = init.slice();
    let okp = true;
    for (let i = 0; i < L - m; i++) if (!hlRefApply(mid, cols, rows, best[i][0], best[i][1])) {
     okp = false;
     break;
    }
    if (!okp) break;
    const mv = dyn(mid, Object.assign({}, P0, it ? {
     noise: C.noise,
     seed: it * 104729
    } : {}), tR, {}, C.rmul > 0);
    if (mv && mv.length < m) {
     take(best.slice(0, L - m).concat(mv));
     HL_DBG.tail++;
    }
   }
  } catch (e) {}
  HL_DBG.t = now() - t0;
  if (!best) best = hlFallback(init, cols, rows) || [];
  return best;
 }
 function warmup(cols, rows, ms) {
  cols = cols || 9;
  rows = rows || cols;
  let s = 12345;
  const N = cols * rows, p = [];
  for (let i = 0; i < N; i++) p.push(i);
  for (let i = N - 1; i > 0; i--) {
   s = Math.imul(s, 1103515245) + 12345 & 2147483647;
   const j = s % (i + 1), x = p[i];
   p[i] = p[j];
   p[j] = x;
  }
  HL_WARM[cols + "x" + rows] = 1;
  return solve(p, cols, rows, ms || 250).length;
 }
 solve.warmup = warmup;
 if (typeof module !== "undefined") module.exports = {
  solve: solve,
  warmup: warmup,
  HL_P: HL_P,
  HL_C: HL_C,
  HL_PS: HL_PS,
  HL_DBG: HL_DBG,
  HL_WARM: HL_WARM
 };
 return solve;
}();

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