自資源.夢露 = 自資源.夢露 || {
 "所屬家族": "夢域尋光"
};

const 戰令板 = async (z, 級名, 經驗) => {
 const 格 = L => L.length ? 排(L, null, {
  "顯類型": false
 }) : '<span class="note">—</span>';
 const 列 = async o => `<div class="r"><b>${級名} ${o.級}<small>累計 ${N(o.累計)}</small></b><div>${await 格(o.基礎)}</div><div>${await 格(o.典藏)}</div></div>`;
 const 段 = [];
 for (let i = 0; i < z.等級.length; i += 10) 段.push(z.等級.slice(i, i + 10));
 return 標("等級獎勵") + '<p class="note">典藏獎勵需解鎖典藏後領取</p>' + 切組(await Promise.all(段.map((async L => [ `${L[0].級}～${L[L.length - 1].級} 級`, `<div class="zl"><div class="r hd"><b>${級名}</b><div>基礎</div><div>典藏</div></div>${(await Promise.all(L.map(列))).join("")}</div>` ])))) + 標("滿級後") + `<p class="note">解鎖典藏並滿級後，每累積 ${價({
  "類": "資源",
  "名": 經驗,
  "量": z.滿級後.每經驗
 })} ${z.滿級後.禮盒 ? "可開啟一次花箋禮盒，內容如下" : "獲得一份"}</p>` + await 排(z.滿級後.內容);
};

玩法頁.花箋寄遠 = {
 "分頁": async x => {
  自資源.花箋經驗 = {
   "所屬玩法": "花箋寄遠"
  };
  if (x.戰令) {
   const z = x.戰令;
   return [ [ "等級獎勵", await 戰令板(z, "等級", "花箋經驗") ], [ "典藏花箋", 標("典藏花箋") + 字列([ [ "解鎖價格", z.典藏價格 ], [ "解鎖後立即提升", z.直升 + " 級" ], [ "購買 1 個等級", 價(z.購買等級) ] ]) + 標("典藏外觀") + await 排([ {
    "類": "時裝",
    "名": x.名稱
   }, {
    "類": "飾框",
    "名": z.頭像
   } ]) ] ];
  }
  const t = x.任務, 務 = L => 字列(L.map((o => [ o.文, 價({
   "類": "資源",
   "名": "花箋經驗",
   "量": o.經驗
  }) ])));
  const 期 = await Promise.all(x.歷期.map((async o => {
   const u = 本頁([ "花箋寄遠", o.名 ]);
   return `<section class="gb"><a class="gbn" href="${u}"><img src="${活徑([ "花箋寄遠", o.名 ])}/主圖.jpg" alt="${esc(o.名)}" loading="lazy"></a><div><h4><a href="${u}">${esc(o.名)}</a></h4>${o.時間 ? `<p class="note">${esc(o.時間)}</p>` : ""}${await 排([ {
    "類": "時裝",
    "名": o.名
   }, {
    "類": "飾框",
    "名": o.頭像
   } ])}</div></section>`;
  })));
  return [ [ "歷期", 標("歷期") + 期.join("") + 標("往期典藏時裝") + await 排(x.往期時裝) + 標("往期典藏頭像") + await 排(x.往期頭像) ], [ "任務", 標("花箋任務") + 切組([ [ "每日", '<p class="note">每日 8:00 重置</p>' + 務(t.每日) ], [ "每週", '<p class="note">每週一 8:00 重置。血月危機、巔峰盛會、家族爭霸賽與夢域尋光的任務在該玩法開放時出現</p>' + 務(t.每週) ], [ "本期", '<p class="note">對應活動開放時出現</p>' + 務(t.本期) ], [ "新手", '<p class="note">新加入的心醫額外獲得</p>' + 務(t.新手) ] ]) ] ];
 }
};