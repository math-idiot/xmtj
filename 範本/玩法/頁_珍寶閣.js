(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 率 = n => Number(n).toFixed(2) + "%";
 const 星字 = L => L.length > 1 ? L[0] + "～" + L[L.length - 1] + " 星" : L[0] + " 星";
 const 關列 = o => [ "第 " + o.關 + " 關", o.數量 + " 件 · " + o.限時秒 + " 秒", "難度 " + o.難度 + (o.掉落星級 ? " · 掉落 " + 星字(o.掉落星級) + "圖錄" : "") ];
 let 規 = null, 夾 = "";
 const 圖卡 = (o, 星, 附) => {
  const 框 = _框路(星, 規);
  return `<span class="obj" title="${esc(o.介紹 || o.名)}"><span class="rfi${框 ? "" : " bare"}"${框 ? ` style="background-image:url('${框}')"` : ""}><img src="${夾}/圖錄/${encodeURIComponent(o.名)}.png" alt="" loading="lazy"></span><b>${esc(o.名)}</b><i>${esc(附)}</i></span>`;
 };
 const 圖排 = L => `<div class="objs fam">${L.join("")}</div>`;
 async function 關卡(d, 星表) {
  const 星 = 名 => 星表.find((s => s.圖錄.some((o => o.名 === 名)))).星;
  return 標("主線關卡") + 註("通關條件為限時內找齊指定件數。每關消耗" + 價(d.每關消耗) + "，通關獲得圖錄與" + d.每關獎勵.map(價).join("、") + "。") + 切組(await Promise.all(d.章節.map((async c => [ "第 " + c.章 + " 章", 標("章節獎勵") + await 排(c.獎勵) + 標("關卡") + 字列(c.關卡.map(關列)) ])))) + 標("通關圖錄掉落") + 切組(d.圖錄掉落.map((g => [ 星字(g.星級) + "圖錄", 圖排(g.內容.map((o => 圖卡(o, 星(o.名), 率(o.機率))))) ]))) + 標("每日挑戰") + 註("依序解鎖，不消耗潛閣令。") + 字列(d.每日挑戰.map(關列)) + 標("每日挑戰獎勵") + await 列板(d.每日挑戰獎勵, (o => "成功 " + o.次數 + " 次"), (o => o.獎勵));
 }
 async function 圖錄(d) {
  return 標("探尋圖錄") + 註("消耗執念星塵探尋，每次獲得一張圖錄。重複獲得的圖錄轉化為執念星塵。") + 切組(await Promise.all(d.星級.map((async s => [ s.星 + " 星", 字列([ [ "單張機率", 率(s.單張機率) ], [ s.星 + " 星合計機率", 率(s.合計機率) ] ]) + 圖排(s.圖錄.map((o => 圖卡(o, s.星, 率(s.單張機率))))) + await 列板([ [ "首次獲得", s.首次獎勵 ], [ "重複轉化", [ s.重複轉化 ] ] ], (o => o[0]), (o => o[1])) ])))) + 標("圖錄進度獎勵") + await 列板(d.進度獎勵, (o => "累計 " + o.星數 + " 星"), (o => o.獎勵)) + 標("集齊獎勵") + await 排(d.集齊獎勵);
 }
 async function 任務(d) {
  const k = d.密令, 級 = o => "等級 " + o.等級 + `<small>${N(o.積分)} 積分</small>`;
  return 標("任務") + await 列板(d.任務, (o => esc(o.內容)), (o => o.獎勵)) + 標("珍寶密令") + 註("典藏密令 " + k.典藏價格) + 切組([ [ "基礎獎勵", await 列板(k.等級, 級, (o => o.基礎)) ], [ "典藏獎勵", await 列板(k.等級, 級, (o => o.典藏)) ] ]) + 標("滿級後獎勵") + 註("滿級後每累積 " + k.滿級後.每積分 + " 密令積分獲得一份") + await 排(k.滿級後.獎勵) + 標("尋物補給") + await 列板(d.禮包, (o => esc(o.名) + `<small>${esc(o.價格)}</small><small>${esc(o.限購)}</small>`), (o => o.內容));
 }
 玩法頁["珍寶閣"] = {
  "分頁": async (x, 基) => {
   夾 = 基;
   規 = await 載格規();
   const [a, b, c] = await Promise.all([ "關卡", "圖錄", "任務與密令" ].map((n => _讀(基 + "/" + encodeURIComponent(n) + ".json"))));
   return [ [ "關卡", await 關卡(a, b.星級) ], [ "圖錄", await 圖錄(b) ], [ "任務與密令", await 任務(c) ] ];
  },
  "資訊": async x => 標("玩法說明") + `<ul class="bul">${x.遊玩資料.流程.map((t => `<li>${esc(t)}</li>`)).join("")}</ul>` + 標("相關道具") + `<div class="lb">${(await Promise.all(x.遊玩資料.關卡道具.map((async o => `<div class="r ti"><div class="objs fam">${await 物(o.物)}</div><p>${esc(o.介紹)}</p></div>`)))).join("")}</div>`
 };
})();