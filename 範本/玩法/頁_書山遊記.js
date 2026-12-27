(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 棋盤 = async b => 切組(await Promise.all(b.棋盤.map((async g => [ g.輪次, 標("獎勵機率") + await 排(g.機率) + 標("棋盤格獎勵") + 註("棋盤共 " + g.格子.reduce(((n, o) => n + o.格.length), 0) + " 格，只獲得停留格的獎勵；同一格列出兩項時，隨機獲得其中一項。") + await 列板(g.格子, (o => "第 " + o.格.join("、") + " 格"), (o => o.獎勵)) ]))));
 const 進列 = async L => L.some((o => o.獎勵.some((q => q.類 === "時裝")))) ? `<div class="lb bgf">${(await Promise.all(L.map((async o => `<div class="r"><b>投擲 ${o.次數} 次</b>${o.獎勵.some((q => q.類 === "時裝")) ? await 排(o.獎勵, "時裝") : `<div class="prs">${(await Promise.all(o.獎勵.map(小卡))).join("")}</div>`}</div>`)))).join("")}</div>` : 列板(L, (o => "投擲 " + o.次數 + " 次"), (o => o.獎勵));
 const 進度 = async b => 切組(await Promise.all(b.進度獎勵.map((async g => [ g.輪次, 標("累計投擲獎勵") + await 進列(g.進度) ]))));
 玩法頁["書山遊記"] = {
  "分頁": async (x, 基) => {
   const b = await _讀(基 + "/" + encodeURIComponent("棋盤") + ".json");
   return [ [ "棋盤", await 棋盤(b) ], [ "進度獎勵", await 進度(b) ] ];
  },
  "資訊": async x => 標("兌換商店") + await 排([ {
   "類": "商店",
   "名": "書山商店"
  } ]) + 標("骰子獲取") + 字列(x.遊玩資料.骰子獲取.map((o => [ o.方式, 價(o.獲得) ])))
 };
})();