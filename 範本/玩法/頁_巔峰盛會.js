自資源.萬人之上 = {
 "所屬玩法": "巔峰盛會"
};

{
 const 加減 = (L, 號) => L.every((v => !v)) ? "不扣分" : "依對手不同，" + L.map((v => v ? 號 + N(v) : "0")).join("／");
 const 界 = s => {
  const m = s.match(/\d+/g).map(Number);
  return [ m[0], m.length > 1 ? m[1] : Infinity ];
 };
 async function 依等級(L) {
  const 起 = [ ...new Set(L.flatMap((o => o.依心醫等級.map((z => 界(z.心醫等級)[0]))))) ].sort(((a, b) => a - b));
  return 切組(await Promise.all(起.map((async (lo, i) => [ "心醫 " + lo + (起[i + 1] ? "～" + (起[i + 1] - 1) : "") + " 級" + (起[i + 1] ? "" : "以上"), await 列板(L, (o => esc(o.段位)), (o => o.依心醫等級.find((z => {
   const [a, b] = 界(z.心醫等級);
   return a <= lo && lo <= b;
  })).獎勵)) ]))));
 }
 async function 玩法(s) {
  const c = s.次數, 特 = c.增加刷新次數;
  const 今 = new Date(Date.now() + 288e5).toISOString().slice(0, 16).replace("T", " "), 屆 = s.賽季.檔期.find((o => o.結束 > 今));
  const 期 = new Map;
  for (const o of s.賽季.檔期) {
   const k = o.開始.slice(0, 4) + " 年" + (+o.開始.slice(5, 7) < 7 ? "上半年" : "下半年");
   if (!期.has(k)) 期.set(k, []);
   期.get(k).push([ o.開始.slice(0, 10) + " ～ " + o.結束.slice(0, 10), o === 屆 ? o.開始 <= 今 ? "本屆" : "下一屆" : o.結束 <= 今 ? "已結束" : "" ]);
  }
  const 半 = 今.slice(0, 4) + " 年" + (+今.slice(5, 7) < 7 ? "上半年" : "下半年");
  return 標("檔期") + (屆 ? 字列([ [ 屆.開始 <= 今 ? "本屆進行中" : "下一屆", 屆.開始 + " ～ " + 屆.結束 ] ]) : "") + 切組([ ...期 ].map((([k, L]) => [ k, 字列(L) ])), Math.max(0, [ ...期.keys() ].indexOf(半))) + 標("賽季") + 字列([ [ "開賽", "週一 08:00" ], [ "結束", "週日 22:00" ], [ "間隔", s.賽季.間隔 ] ]) + `<p class="note">${esc(s.賽季.分區)}</p>` + 標("每日次數") + 字列([ [ "挑戰", c.每日挑戰 + " 次" ], [ "刷新對手", c.每日刷新對手 + " 次" ], [ "重置時間", c.重置 ] ]) + 標("增加次數") + `<div class="lb"><div class="r"><b>每日挑戰<small>+${c.增加挑戰次數[0].每日加} 次</small></b>${await 排([ c.增加挑戰次數[0].來自 ])}</div>` + `<div class="r"><b>每日刷新${特.map((o => `<small>${o.能力等級} 級 +${o.說明.match(/增加(\d+)次/)[1]} 次</small>`)).join("")}</b>${await 排([ 特[0].來自 ])}</div></div>` + 標("每場獎勵") + await 列板([ [ "勝利", s.獎勵.每場挑戰.勝利 ], [ "失敗", s.獎勵.每場挑戰.失敗 ] ], (o => o[0]), (o => o[1]));
 }
 const 段位 = s => {
  const 大 = [ ...new Set(s.段位.map((o => o.大段位))) ];
  return 標("段位積分") + 切組(大.map((t => [ t, s.段位.filter((o => o.大段位 === t)).map((o => `<div class="pt"><h4>${esc(o.段位)}<span>${N(o.達到積分)} 積分</span></h4>` + 字列([ [ "挑戰勝利", 加減(o.勝, "+") ], [ "挑戰失敗", 加減(o.敗, "−") ], ...o.被挑戰失敗扣分 ? [ [ "被挑戰失敗", "−" + N(o.被挑戰失敗扣分), "每日最多扣 " + N(s.每日被挑戰最多扣分) + " 積分，08:00 重置" ] ] : [], [ "下一屆起始段位", o.下一屆起始段位 ] ]) + "</div>")).join("") ])));
 };
 async function 獎勵(s) {
  const r = s.獎勵;
  return 標("段位達成獎勵") + await 依等級(r.段位達成) + 標("段位結算獎勵") + await 依等級(r.段位結算) + 標("排名獎勵") + `<p class="note">${esc(r.排名資格)}</p>` + await 列板(r.排名, (o => esc(o.名次)), (o => o.獎勵));
 }
 async function 商店(s) {
  const 幣 = [ ...new Set(s.商店.商品.map((o => o.價.名))) ];
  return 標(s.商店.名稱) + 切組(await Promise.all(幣.sort(((a, b) => a === "星螢幣" ? -1 : b === "星螢幣" ? 1 : 0)).map((async k => [ k + "兌換", await 商品格(s.商店.商品.filter((o => o.價.名 === k))) ]))));
 }
 玩法頁["巔峰盛會"] = {
  "分頁": async (x, 基) => {
   const s = await _讀(基 + "/賽事.json");
   if (!s) return [];
   return [ [ "玩法", await 玩法(s) ], [ "段位", 段位(s) ], [ "獎勵", await 獎勵(s) ], [ "商店", await 商店(s) ] ];
  }
 };
}