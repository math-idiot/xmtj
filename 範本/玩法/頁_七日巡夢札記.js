玩法頁.七日巡夢札記 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/資料.json");
  return [ [ "每日任務", 標("札記任務") + 切組(await Promise.all(d.天.map((async (L, i) => [ "第 " + (i + 1) + " 天", `<div class="lb">${(await Promise.all(L.map((async o => `<div class="r" style="grid-template-columns:minmax(0,46%) minmax(0,1fr)"><b>${o.文.map((t => 連玩法(esc(t)))).join("<br>或 ")}<small>${價({
   "類": "資源",
   "名": "巡夢積分",
   "量": o.積分
  })}</small></b>${await 排(o.獎勵)}</div>`)))).join("")}</div>` ])))) ], [ "階段獎勵", 標("巡夢積分獎勵") + '<p class="note">依累計巡夢積分領取</p>' + await 排([ {
   "類": "資源",
   "名": "巡夢積分"
  } ]) + await 列板(d.階段, (o => N(o.數)), (o => o.獎勵)) ] ];
 }
};