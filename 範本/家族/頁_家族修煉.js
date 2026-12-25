(() => {
 let 次 = 0;
 玩法頁.家族修煉 = {
  "分頁": async (x, 基) => {
   const d = await _讀(基 + "/修煉.json");
   if (!d) return [];
   const n = ++次, 高 = d.每級消耗.length, 料 = x.遊玩資料.單一方向滿級總消耗.map((o => ({
    "類": o.類,
    "名": o.名
   })));
   const 算 = (a, b) => {
    const m = {};
    for (let i = a; i < b; i++) for (const o of d.每級消耗[i]) m[o.名] = (m[o.名] || 0) + o.量;
    return m;
   };
   const 方 = await Promise.all(d.方向.map((async o => {
    const 效 = v => {
     const e = o.每級效果[v - 1];
     return typeof e === "number" ? N(e) : e;
    };
    return [ o.名稱, `<p class="note">${esc(o.介紹)}</p>` + 字列([ [ "解鎖條件", "家族 " + o.解鎖家族等級 + " 級" ], [ "滿級效果", o.屬性 + " +" + 效(高) ] ]) + await 階梯板({
     "樣式": "拉桿",
     "鍵": `家族修煉${n}-${o.序}`,
     "下限": 1,
     "上限": 高,
     "單位": "級",
     "起始": 1,
     "目標": 高,
     "材料": 料.slice(),
     "料標": "需要",
     "算": 算,
     "量格式": N,
     "圖": () => `<img src="${基}/元件/ts_icon_${o.序}.png" alt="${esc(o.名稱)}">`,
     "附文": (a, b) => [ [ o.屬性, a === b ? `+${效(b)}` : `+${效(a)} → +${效(b)}` ] ]
    }) ];
   })));
   let k = 0;
   const t = setInterval((() => {
    if (document.querySelector(`[data-梯組="家族修煉${n}-1"]`)) {
     _階梯全算();
     clearInterval(t);
    } else if (++k > 200) clearInterval(t);
   }), 50);
   return [ [ "修煉方向", 切組(方) ], [ "等級上限", 標("修煉等級上限與消耗") + '<p class="note">修煉等級上限依家族修煉建築的等級而定，消耗為單一方向在該段等級的合計</p>' + `<table class="aff mat"><thead><tr><th>修煉等級</th><th>修煉建築</th>${料.map((o => `<th>${價(Object.assign({}, o, {
    "量": 0
   })).replace("|0", "|")}</th>`)).join("")}</tr></thead><tbody>${d.分段消耗.map((o => `<tr><td>${o.從}～${o.到} 級</td><td>${d.等級上限.find((u => u.修煉等級上限 === o.到)).家族修煉等級} 級</td>${料.map((m => `<td>${(q => q ? N(q.量) : "—")(o.消耗.find((q => q.名 === m.名)))}</td>`)).join("")}</tr>`)).join("")}</tbody></table>` + 標("單一方向滿級總消耗") + await 排(x.遊玩資料.單一方向滿級總消耗) + 標("離開家族") + `<ul class="bul">${x.遊玩資料.離開家族.map((s => `<li>${esc(s.replace(/[；。]$/, "") + "。")}</li>`)).join("")}</ul>` ] ];
  }
 };
})();