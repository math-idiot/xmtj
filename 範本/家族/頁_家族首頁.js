(() => {
 const 註 = t => `<p class="note">${esc(t)}</p>`;
 const 列 = L => `<ul class="bul">${L.map((t => `<li>${esc(t)}</li>`)).join("")}</ul>`;
 const 時 = 分 => [ [ Math.floor(分 / 1440), "天" ], [ Math.floor(分 / 60) % 24, "小時" ], [ 分 % 60, "分鐘" ] ].filter((o => o[0])).map((o => o.join(" "))).join(" ");
 const 名額 = o => Object.entries(o).map((([k, n]) => k + " " + n)).join("、");
 const 建築 = async b => {
  const L = b.等級, 新 = L.filter((o => (o.新增商品 || []).length));
  const 初 = L[0].人數上限 ? [ "人數上限 " + L[0].人數上限 + " 人", "職位名額 " + 名額(L[0].職位名額) ] : L[0].本級效果;
  const 效 = L => [ ...L ].sort(((a, b) => /影響力/.test(a) - /影響力/.test(b))).map((t => {
   const [k, ...v] = t.split("："), w = v.join("：");
   if (!v.length) return [ "", t ];
   return k === "家族人數" ? [ "人數上限", w.replace(/^上限(\d+)人$/, "$1 人") ] : k === "家族職位" ? [ "職位名額", w.replace("+", " +") ] : [ k, w.replace(/\d{4,}/g, N) ];
  }));
  const 塊 = (級, 右, 列) => `<div class="lvb"><h4>${級} 級<span>${右}</span></h4><dl>${列.map((([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)).join("")}</dl></div>`;
  return 註(b.說明 + "。") + 字列([ [ "加速升級", 價(b.加速.每分鐘花費), "每花費一次縮短 1 分鐘" ] ]) + `<div class="lvbs">` + (初.length ? 塊(1, "初始", 初.map((t => {
   const m = /^(人數上限|職位名額) (.+)$/.exec(t);
   return m ? [ m[1], m[2] ] : 效([ t ])[0];
  }))) : "") + L.slice(1).map(((o, i) => {
   const u = L[i].升下一級;
   return 塊(o.等級, 價(u.花費), [ ...u.前置條件.length ? [ [ "需要", u.前置條件.join("、") ] ] : [], [ "升級時間", 時(u.分鐘) ], ...效(o.本級效果) ]);
  })).join("") + "</div>" + (新.length ? 標("解鎖商品") + await 列板(新, (o => o.等級 + " 級"), (o => o.新增商品)) : "");
 };
 const 職位 = d => {
  const 級們 = d.建築.find((b => b.建築 === "家族")).等級, 變 = [];
  for (const o of 級們) {
   const s = 名額(o.職位名額);
   if (!變.length || 變[變.length - 1][1] !== s) 變.push([ o.等級, s, o.職位名額 ]);
  }
  const 職 = d.職位.map((o => o.名稱)), 額 = 職.filter((n => 級們.some((o => o.職位名額[n]))));
  return 標("職位") + 字列(d.職位.map((o => [ o.名稱, o.取得方式, o.介紹 ]))) + 標("職位名額") + 勾表("家族等級", 額, 變.map((([級, , o], i) => [ 級 + (i === 變.length - 1 && 級 < 級們[級們.length - 1].等級 ? " 級以上" : " 級"), 額.map((n => o[n] || "")) ]))) + 標("權限") + 勾表("權限", 職, d.權限.map((o => [ o.權限, 職.map((n => o.職位.includes(n))) ])));
 };
 const 管理 = async d => {
  const 建 = d.建立家族, 選 = d.競選族長, 票 = d.彈劾族長.投票條件, 助 = d.家族求助;
  return 標("建立家族") + 字列([ [ "建立條件", 建.條件 ], [ "家族名稱", 建.名稱規則 ], [ "家族公告", "最多 " + 建.公告字數上限 + " 個字" ] ]) + await 列板([ [ "建立", 建.花費 ], [ "改名", 建.改名花費 ] ], (o => o[0]), (o => [ o[1] ])) + 標(選.遊戲內標題) + 註(選.說明) + 字列([ [ "適用對象", "", 選.適用 ], [ "競選期", 選.競選天數 + " 天" ], [ "結果公示", 選.公示小時 + " 小時" ] ]) + 列(選.規則) + 標("彈劾族長") + 列(d.彈劾族長.規則) + 字列([ [ "投票資格", "", [ 票.等級 + " 級", "累計貢獻 " + N(票.累計貢獻), "加入家族滿 " + 票.加入天數 + " 天" ].join(" · ") ] ]) + 標("解散家族") + 列(d.解散家族) + 標("家族求助") + 註(助.說明) + 字列([ [ "每次最多贈送", 助.單次贈送上限 + " 份" ], [ "每週最多收到", 助.每週收到上限 + " 份" ] ]) + await 排(助.可求助的道具);
 };
 玩法頁.家族首頁 = {
  "分頁": async (x, 基) => {
   const d = await _讀(基 + "/家族首頁.json");
   if (!d) return [];
   const 徽 = 基 + "/家徽/";
   return [ [ "建築", 切組(await Promise.all(d.建築.map((async b => [ b.建築, await 建築(b) ])))) ], [ "職位", 職位(d) ], [ "管理", await 管理(d) ], [ "家徽", 標("官方家徽") + 註(d.家徽.說明) + `<div class="objs fam">${d.家徽.可選.map(((o, i) => `<span class="obj"><span class="rfi raw" style="background-image:url('${徽}${o.底框}')"><img src="${徽}${o.圖}" alt="官方家徽 ${i + 1}" loading="lazy"></span></span>`)).join("")}</div>` ] ];
  }
 };
})();