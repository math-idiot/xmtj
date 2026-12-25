(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 件 = async o => o.家具名 ? `<span class="pr np">${await 引用塊({
  "類": o.類,
  "名": o.名,
  "改名": o.家具名,
  "顯圖": false,
  "顯類型": false
 })}<small>家具</small></span>` : 小卡(o);
 const 件排 = async L => `<div class="prs">${(await Promise.all(L.map(件))).join("")}</div>`;
 const 件板 = async (L, 頭, 取) => `<div class="lb sh">${(await Promise.all(L.map((async o => `<div class="r"><b>${頭(o)}</b>${await 件排(取(o))}</div>`)))).join("")}</div>`;
 const 等級 = async d => 切組([ [ "升級條件", 標("升級條件") + 字列(d.等級.map((o => [ o.級 + " 級", o.種植 ? "累計種植 " + N(o.種植) + " 次 · 收集家具 " + o.家具 + " 件" : "開啟家園" ]))) ], [ "開放內容", 標("開放內容") + 字列(d.等級.map((o => [ o.級 + " 級", "地塊 " + o.地塊 + " · 夥伴入駐 " + o.入駐 + " · 技能裝配 " + o.技能 ]))) ], [ "掛機收益", 標("家園幣收益") + 字列(d.等級.map((o => [ o.級 + " 級", "每半小時 " + o.半小時 + " · 每日 " + N(o.每日) ]))) + 標("掛機掉落") + 註("每半小時結算一次，各項分別計算機率") + await 列板(d.掉落, (o => o.自 + "～" + o.至 + " 級"), (o => o.內容)) ] ]);
 const 任務 = async d => 切組(await Promise.all(d.章節.map((async c => [ "第 " + c.章 + " 章 " + c.名, 標("章節獎勵") + await 件板([ c ], (() => "完成全部任務"), (o => o.獎勵)) + 標("任務") + await 件板(c.任務, (o => esc(o.內容)), (o => o.獎勵)) ]))));
 const 遊商 = async d => 標("到訪") + 字列([ [ "到訪時段", d.到訪時段 ], [ "每次攜帶商品", "3 件" ], [ "每件商品限購", "1 次" ] ]) + 標("道具") + await 商品格(d.商品.filter((o => o.類別 === "道具"))) + 標("家具") + 字列(d.商品.filter((o => o.類別 === "家具")).map((o => [ o.物.家具名, 價(o.價) ])));
 const 效 = t => t.replace(/^裝配技能時[，,]/, "").replace(/家裝幣/g, "家園幣");
 const 技能列 = async o => {
  const a = await _讀(window.素材基底 + "能力/" + encodeURIComponent(o.物.名) + "/資料.json"), L = (a && a.等級 || []).filter((q => q.效果));
  const 段 = L.length > 1 ? [ L[0], L[L.length - 1] ] : L;
  return `<div class="r ti"><div class="objs fam">${await 物(o.物, null, {
   "顯名": false,
   "顯類型": false
  })}</div><div><h4>${esc(o.物.名)}</h4>${段.length ? 段.map((q => `<p>${段.length > 1 ? q.級 + " 級：" : ""}${esc(效(q.效果))}</p>`)).join("") : `<p>${esc(效(o.效果 || ""))}</p>`}</div></div>`;
 };
 const 技能 = async d => 註("裝配後生效") + (await Promise.all([ ...new Set(d.技能.map((o => o.獲取))) ].map((async g => 標(g) + `<div class="lb">${(await Promise.all(d.技能.filter((o => o.獲取 === g)).map(技能列))).join("")}</div>`)))).join("");
 玩法頁["家園"] = {
  "分頁": async (x, 基) => {
   const [a, b, c, d] = await Promise.all([ "等級", "任務", "遊商", "技能" ].map((n => _讀(基 + "/" + encodeURIComponent(n) + ".json"))));
   return [ [ "等級", await 等級(a) ], [ "任務", await 任務(b) ], [ "貓貓遊商", await 遊商(c) ], [ "家園技能", await 技能(d) ] ];
  },
  "資訊": async x => {
   const p = x.遊玩資料;
   return 標("玩法說明") + `<ul class="bul">${[ ...p.流程, p.入駐條件 ].map((t => `<li>${esc(t)}</li>`)).join("")}</ul>` + 標("戶型") + 字列(p.戶型.map((o => [ o.名, "家園 " + o.解鎖家園等級 + " 級解鎖", o.說明 ]))) + 標("開啟家園時贈送") + 註("家具：" + p.開啟贈送.filter((o => o.家具名)).map((o => o.家具名)).join("、")) + `<div class="prs lf">${(await Promise.all(p.開啟贈送.filter((o => !o.家具名)).map(小卡))).join("")}</div>`;
  }
 };
})();