(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 棋盤 = async b => 切組(await Promise.all(b.棋盤.map((async g => [ g.輪次, 標("獎勵機率") + await 排(g.機率) + 標("棋盤格獎勵") + 註("棋盤共 " + g.格子.reduce(((n, o) => n + o.格.length), 0) + " 格，只獲得停留格的獎勵；同一格列出兩項時，隨機獲得其中一項。") + await 列板(g.格子, (o => "第 " + o.格.join("、") + " 格"), (o => o.獎勵)) ]))));
 const 進度 = async b => 切組(await Promise.all(b.進度獎勵.map((async g => [ g.輪次, 標("累計投擲獎勵") + await 列板(g.進度, (o => "投擲 " + o.次數 + " 次"), (o => o.獎勵)) ]))));
 const 商店 = async d => (await Promise.all([ ...new Set(d.商品.map((o => o.輪次))) ].sort(((a, b) => a - b)).map((async n => {
  const L = d.商品.filter((o => o.輪次 === n)), 具 = L.filter((o => o.物.家具名));
  return 標("第 " + n + " 輪解鎖") + await 商品格(L.filter((o => !o.物.家具名))) + (具.length ? 標("第 " + n + " 輪解鎖家具") + (具.every((o => o.限購 === 具[0].限購)) ? 註("每件限購 " + 具[0].限購 + " 次") : "") + 字列(具.map((o => [ o.物.家具名, 價(o.價), 具.every((q => q.限購 === 具[0].限購)) ? null : "限購 " + o.限購 + " 次" ]))) : "");
 })))).join("");
 玩法頁["書山遊記"] = {
  "分頁": async (x, 基) => {
   const [b, d] = await Promise.all([ "棋盤", "商店" ].map((n => _讀(基 + "/" + encodeURIComponent(n) + ".json"))));
   return [ [ "棋盤", await 棋盤(b) ], [ "進度獎勵", await 進度(b) ], [ "書山商店", await 商店(d) ] ];
  },
  "資訊": async x => 標("骰子獲取") + await 列板(x.遊玩資料.骰子獲取, (o => esc(o.方式)), (o => [ o.獲得 ]))
 };
})();