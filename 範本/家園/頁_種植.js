(() => {
 const 時 = 秒 => 秒 < 60 ? 秒 + " 秒" : 秒 < 3600 ? 秒 / 60 + " 分鐘" : 秒 / 3600 + " 小時";
 const 行 = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
 const 熟字 = o => o.成熟.length > 1 ? 時(o.成熟[0].秒) + "～" + 時(o.成熟[o.成熟.length - 1].秒) + "，依收穫茬數" : 時(o.成熟[0].秒);
 const 共同 = L => [ [ "每次收穫", o => N(o.收穫.量) + " 個" ], [ "照料好友", o => N(o.照料.量) + " 個" ], [ "成熟時間", 熟字 ], [ "培育", o => o.可培育 ? "可培育" : "不可培育" ] ].map((([k, f]) => [ k, new Set(L.map(f)).size === 1 ? f(L[0]) : null ])).filter((r => r[1]));
 const 一種 = async (o, 基, 同) => `<div class="it"><div class="objs fam"><span class="obj"><span class="rfi bare raw"><img src="${基}/${encodeURIComponent("圖")}/${encodeURIComponent(o.圖)}" alt="" loading="lazy"></span><b>${esc(o.名)}</b></span></div><dl>${行("種子", await 小卡(o.種子)) + 行("收穫", await 小卡(同.has("每次收穫") ? Object.assign({}, o.收穫, {
  "量": null
 }) : o.收穫)) + (同.has("照料好友") ? "" : 行("照料好友", await 小卡(o.照料))) + (同.has("成熟時間") ? "" : 行("成熟時間", 熟字(o))) + (同.has("培育") ? "" : 行("培育", o.可培育 ? "可培育" : "不可培育")) + 行("說明", esc(o.說明))}</dl></div>`;
 const 花靈 = async (d, 基) => {
  const 品們 = [ ...new Set(d.花靈.map((o => o.品質))) ], 可 = d.花靈.filter((o => o.可培育)), 共可 = 共同(可);
  return 標([ ...new Set(可.map((o => o.品質))) ].join("、") + " 花靈") + 字列(共可) + (await Promise.all(品們.map((async q => {
   const L = d.花靈.filter((o => o.品質 === q)), 可組 = L.every((o => o.可培育)), 共 = 可組 ? 共可 : 共同(L), 同 = new Set(共.map((r => r[0])));
   return 標(q) + (可組 ? "" : 字列(共)) + `<div class="sale">${(await Promise.all(L.map((o => 一種(o, 基, 同))))).join("")}</div>`;
  })))).join("");
 };
 const 培育 = async (d, 說) => 切組(await Promise.all(d.培育.map((async g => {
  const L = g.等級, 花 = d.花靈.find((o => o.名 === g.花靈[0])), 熟 = 茬 => 時(花.成熟.find((t => t.茬 === 茬)).秒), 級 = v => L[v - 1];
  const 梯 = await 階梯板({
   "樣式": "拉桿",
   "鍵": "花靈培育" + g.品質,
   "下限": 1,
   "上限": L.length,
   "單位": "級",
   "起始": 1,
   "目標": L.length,
   "材料": [ {
    "類": "資源",
    "名": "家園幣"
   } ],
   "料標": "花費",
   "算": (a, b) => ({
    "家園幣": L.slice(a, b).reduce(((n, o) => n + o.花費), 0)
   }),
   "附文": (a, b) => [ [ "花靈價值", 級(a).價值 + " → " + 級(b).價值 ], [ "收穫茬數", 級(a).茬 + " → " + 級(b).茬 ], [ "成熟時間", 熟(級(a).茬) + " → " + 熟(級(b).茬) ] ]
  });
  return [ g.品質, 註("適用花靈：" + g.花靈.join("、")) + 梯 + 標("各級培育條件") + `<table class="aff"><thead><tr><th>等級</th><th>種植次數</th><th>花費</th><th>花靈價值</th><th>收穫茬數</th></tr></thead><tbody>${L.map((o => `<tr><td>${o.級} 級</td><td>${o.種植 || "初始"}</td><td>${o.花費 ? N(o.花費) : "—"}</td><td>${N(o.價值)}</td><td>${o.茬} 茬</td></tr>`)).join("")}</tbody></table>` + 標("成熟時間") + 字列([ ...new Set(L.map((o => o.茬))) ].map((茬 => [ "收穫 " + 茬 + " 茬", 熟(茬) ]))) ];
 }))));
 const 出售 = async (d, x) => {
  const s = x.出售, 價域 = new Map(d.培育.flatMap((g => g.花靈.map((n => [ n, g.等級 ])))));
  return 註(s.位置) + 標("收購倍率") + 字列(s.倍率) + 點(s.說明) + 標("花材價格") + 註("1 倍收購時，每個花材可得的家園幣。") + `<table class="aff"><thead><tr><th>花材</th><th>培育 1 級</th><th>培育 10 級</th></tr></thead><tbody>${(await Promise.all(d.花靈.filter((o => 價域.has(o.名))).map((async o => {
   const L = 價域.get(o.名);
   return `<tr><td>${await 小卡(Object.assign({}, o.收穫, {
    "量": 1
   }))}</td><td style="vertical-align:middle">${L[0].價值}</td><td style="vertical-align:middle">${L[L.length - 1].價值}</td></tr>`;
  })))).join("")}</tbody></table>` + 標("家園幣來源") + 點(x.家園幣來源);
 };
 玩法頁.種植 = {
  "分頁": async (x, 基) => {
   const d = await _讀(基 + "/花靈.json");
   let n = 0;
   const t = setInterval((() => {
    if (document.querySelector("[data-梯組]")) {
     _階梯全算();
     clearInterval(t);
    } else if (++n > 60) clearInterval(t);
   }), 50);
   return [ [ "花靈", await 花靈(d, 基) ], [ "培育", await 培育(d, x) ], [ "出售花材", await 出售(d, x) ] ];
  },
  "資訊": async x => 標("玩法說明") + 點(x.玩法) + 標("種子來源") + `<div class="objs fam">${(await Promise.all(x.種子來源.map((o => 引用塊(Object.assign({}, o.物, {
   "附註": o.附註,
   "顯類型": false
  })))))).join("")}</div>` + 標("催熟消耗") + await 排(x.用到)
 };
})();