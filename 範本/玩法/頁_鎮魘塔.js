自資源.澄心露 = {
 "所屬玩法": "鎮魘塔"
};

(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 段 = (a, b) => a === b ? "第 " + a + " 層" : "第 " + a + "～" + b + " 層";
 let 夾 = "";
 const 無類 = {
  "顯類型": false
 };
 const 一層 = async f => `<div class="pt fl" data-層="${f.層}"><h4>第 ${f.層} 層${f.首領 ? "<em>首領</em>" : ""}<i>推薦戰力 ${N(f.戰力)}</i></h4><p class="note">${[ f.等級 + " 級", f.屬性 + "屬性", f.特性 ].filter(Boolean).join(" · ")}</p>` + `<div class="flr"><div><b>夢魘隊伍</b><div class="prs lf">${(await Promise.all(f.隊伍.map((([名, 屬, 量]) => 小卡({
  "類": "夢魘",
  "名": 名
 }).then((h => h.replace(/<\/span>$/, `<small>${屬}${量 > 1 ? " " + 量 + " 隻" : ""}</small></span>`))))))).join("")}</div></div>` + `<div><b>通關獎勵</b>${await 排(f.通關, null, 無類)}</div>${f.寶箱 ? `<div><b>樓層寶箱</b>${await 排(f.寶箱, null, 無類)}</div>` : ""}</div></div>`;
 async function 十層(百, 十) {
  const L = await _讀(夾 + "/樓層/" + (百 + 1) + ".json");
  return L ? (await Promise.all(L.slice(十 * 10, 十 * 10 + 10).map(一層))).join("") : 註("讀取失敗，請重新整理頁面");
 }
 const 樓層 = async () => 註("尾數 5、0 的樓層為首領層，每 10 層有一個寶箱，通關後手動領取。") + `<div class="zsel fls"><label for="塔層">樓層</label><input id="塔層" type="number" inputmode="numeric" min="1" max="1000" value="1"><button type="button" data-塔移="-10" disabled aria-label="前 10 層">前 10 層</button><button type="button" data-塔移="10" aria-label="後 10 層">後 10 層</button></div>` + `<div data-塔層>${await 十層(0, 0)}</div>`;
 let 起 = 0, 次 = 0;
 async function 到層(n, 捲) {
  const 板 = document.querySelector("[data-塔層]"), 入 = document.getElementById("塔層");
  if (!板) return;
  n = Math.max(1, Math.min(1e3, n));
  起 = Math.floor((n - 1) / 10) * 10;
  const 號 = ++次, h = await 十層(Math.floor(起 / 100), 起 % 100 / 10);
  if (號 !== 次) return;
  板.innerHTML = h;
  document.querySelector('[data-塔移="-10"]').disabled = 起 === 0;
  document.querySelector('[data-塔移="10"]').disabled = 起 === 990;
  if (document.activeElement !== 入) 入.value = n;
  const 那 = 板.querySelector(`[data-層="${n}"]`);
  if (那 && 捲 != null) {
   那.classList.add("on");
   if (捲) 那.scrollIntoView({
    block: "center"
   });
  }
 }
 document.addEventListener("input", (e => {
  if (e.target.id === "塔層" && +e.target.value >= 1) 到層(Math.floor(+e.target.value), false);
 }));
 document.addEventListener("change", (e => {
  if (e.target.id === "塔層" && +e.target.value >= 1) 到層(Math.floor(+e.target.value), true);
 }));
 document.addEventListener("click", (e => {
  const b = e.target.closest("[data-塔移]");
  if (b) 到層(起 + 1 + +b.dataset.塔移);
 }));
 const 收益表 = L => {
  const 名們 = [];
  for (const s of L) for (const o of s[2]) if (!名們.some((q => q.名 === o.名))) 名們.push(o);
  const 表 = M => `<table class="aff mat"><thead><tr><th>樓層</th>${名們.map((o => `<th>${價(Object.assign({}, o, {
   "量": 0
  })).replace("|0", "|")}</th>`)).join("")}</tr></thead><tbody>${M.map((s => `<tr><td>${s[0]}～${s[1]}</td>${名們.map((m => `<td>${(q => q ? N(q.量) : "—")(s[2].find((q => q.名 === m.名)))}</td>`)).join("")}</tr>`)).join("")}</tbody></table>`;
  const 半 = Math.ceil(L.length / 2);
  return `<div class="tw2">${表(L.slice(0, 半))}${L.length > 1 ? 表(L.slice(半)) : ""}</div>`;
 };
 const 掛機 = async g => 標("領取") + 字列([ [ "最短領取時間", g.最短領取分鐘 + " 分鐘" ], [ "累積上限", g.累積上限小時 + " 小時" ] ]) + 註("依已通關的最高樓層計算。") + 選組(await Promise.all(Array.from({
  length: 10
 }, (async (_, h) => [ h * 100 + 1 + "～" + (h * 100 + 100) + " 層", 標("每小時基礎收益") + 收益表(g.每小時.filter((s => s[1] > h * 100 && s[0] <= h * 100 + 100))) + 標("隨機掉落") + await 列板(g.掉落.filter((o => o.到層 > h * 100 && o.從層 <= h * 100 + 100)), (o => 段(o.從層, o.到層)), (o => [ ...o.固定, ...o.隨機 ])) ]))), "最高通關樓層");
 const 任務列 = L => 列板(L, (o => esc(o.名稱 || o.條件.replace("鎮魘塔通關", "通關")) + (o.名稱 ? `<small>${esc(o.條件)}</small>` : "")), (o => o.獎勵));
 const 層號 = o => +/(\d+)層/.exec(o.條件)[1];
 const 任務 = async T => 切組(await Promise.all(Object.entries(T).map((async ([k, L]) => [ k, L.length <= 30 ? await 任務列(L) : 切組((await Promise.all([ 0, 200, 400, 600 ].map((async a => {
  const M = L.filter((o => 層號(o) > a && 層號(o) <= a + 200));
  return M.length ? [ 層號(M[0]) + "～" + 層號(M[M.length - 1]) + " 層", await 任務列(M) ] : null;
 })))).filter(Boolean)) ]))));
 玩法頁["鎮魘塔"] = {
  "分頁": async (x, 基) => {
   夾 = 基;
   const [p, g] = await Promise.all([ _讀(基 + "/玩法.json"), _讀(基 + "/掛機.json") ]);
   return [ [ "玩法", 標("鎮魘") + 字列([ [ "總層數", N(p.層數) + " 層" ], [ "每次鎮魘消耗", 價({
    "類": "資源",
    "名": "澄心露",
    "量": p.每次鎮魘消耗
   }) ], [ "澄心露恢復", "每 " + p.每幾分鐘恢復一點 + " 分鐘 1 點" ] ]) + 標("快速鎮魘") + 註(p.快速鎮魘.內容) + await 排([ p.快速鎮魘.能力 ]) + 標("屬性剋制") + p.屬性剋制.map(註).join("") + 標("夢魘殘頁") + 註(p.夢魘殘頁) ], [ "樓層", await 樓層() ], [ "掛機收益", await 掛機(g) ], [ "相關任務", await 任務(p.任務) ] ];
  }
 };
})();