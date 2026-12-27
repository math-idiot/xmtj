自資源.澄心露 = {
 "所屬玩法": "鎮魘塔"
};

(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 let 夾 = "";
 const 無類 = {
  "顯類型": false
 };
 const 一層 = async f => `<div class="pt fl" data-層="${f.層}"><h4>第 ${f.層} 層${f.首領 ? "<em>首領</em>" : ""}<i>推薦戰力 ${N(f.戰力)}</i></h4><p class="note">${[ f.等級 + " 級", "首要屬性：" + f.屬性, f.特性 ].filter(Boolean).join(" · ")}</p>` + `<div class="flr"><div><b>夢魘隊伍</b><div class="objs fam">${(await Promise.all(f.隊伍.map((([名, 屬, 量]) => 物({
  "類": "夢魘",
  "名": 名
 }, 屬 + "屬性" + (量 > 1 ? " · " + 量 + " 隻" : ""), 無類))))).join("")}</div></div>` + `<div><b>通關獎勵</b>${await 排(f.通關, null, 無類)}</div>${f.寶箱 ? `<div><b>樓層寶箱</b>${await 排(f.寶箱, null, 無類)}</div>` : ""}</div></div>`;
 async function 那層(n) {
  const L = await _讀(夾 + "/樓層/" + Math.ceil(n / 100) + ".json");
  return L ? 一層(L[(n - 1) % 100]) : 註("讀取失敗，請重新整理頁面");
 }
 const 換 = (鍵, 畫) => {
  let 次 = 0;
  return async n => {
   const 號 = ++次, h = await 畫(n), 板 = document.querySelector(`[data-塔="${鍵}"]`);
   if (號 === 次 && 板 && 板.innerHTML !== h) 板.innerHTML = h;
  };
 };
 const 桿板 = async (鍵, 標題, 畫) => 單桿({
  "標": 標題,
  "下限": 1,
  "上限": 1e3,
  "前": "第",
  "後": "層",
  "變": 換(鍵, 畫)
 }) + `<div data-塔="${鍵}">${await 畫(1)}</div>`;
 const 樓層 = async () => 註("尾數 5、0 的樓層為首領層，每 10 層有一個寶箱，通關後手動領取。") + await 桿板("層", "樓層", 那層);
 const 掉落板 = async o => o ? (o.固定.length ? 標("每小時必得") + await 排(o.固定, null, 無類) : "") + (o.隨機.length ? 標("每小時機率掉落") + await 排(o.隨機, null, 無類) : "") : "";
 const 掛機 = async g => {
  const 找 = (L, 起, 迄, n) => L.find((o => o[起] <= n && o[迄] >= n));
  return 標("領取") + 字列([ [ "最短領取時間", g.最短領取分鐘 + " 分鐘" ], [ "累積上限", g.累積上限小時 + " 小時" ] ]) + await 桿板("掛", "最高通關樓層", (async n => 標("每小時基礎收益") + await 排(找(g.每小時, 0, 1, n)[2], null, 無類) + await 掉落板(找(g.掉落, "從層", "到層", n))));
 };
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
   }) ], [ "澄心露恢復", "每 " + p.每幾分鐘恢復一點 + " 分鐘 1 點" ] ]) + 標("快速鎮魘") + 字列([ [ "需要的能力", 價({
    "類": "能力",
    "名": p.快速鎮魘.能力.名,
    "量": 0
   }).replace("|0", "|") ], [ "效果", p.快速鎮魘.內容 ] ]).replace('class="ls"', 'class="ls wd1"') + 標("夢魘殘頁") + `<p class="lead">每層的通關獎勵都有該層夢魘的殘頁，用來在<a class="tl" href="${跨頁("夢魘", "")}">夢魘錄</a>解鎖那隻夢魘的故事。</p>` + 標("排行") + 字列([ [ "排名依據", "最大層數" ] ]) ], [ "樓層", await 樓層() ], [ "掛機收益", await 掛機(g) ], [ "相關任務", await 任務(p.任務) ] ];
  }
 };
})();