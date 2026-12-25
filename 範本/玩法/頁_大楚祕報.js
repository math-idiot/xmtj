玩法頁.大楚祕報 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/資料.json");
  const 報 = o => `<div class="r pt"><img src="${基}/報/${o.編號}.png" alt="" loading="lazy" style="width:100%;height:auto"><div><h4>${esc(o.題 || o.短)}</h4>${o.題 ? `<p>${esc(o.短)}</p>` : ""}<p class="note">${esc(o.評)}</p></div></div>`;
  return [ [ "祕報", 標("祕報") + 切組(d.輪.map((r => [ r.名, `<div class="lb">${r.報.map(報).join("")}</div>` ]))) ], [ "解鎖獎勵", 標("解鎖獎勵") + 切組(await Promise.all(d.輪.map((async r => [ r.名, 字列([ [ "每則解鎖消耗", 價({
   "類": "資源",
   "名": "情報點",
   "量": r.消耗
  }) ] ]) + await 列板(r.獎勵, (o => `解鎖 ${o.數} 則`), (o => o.獎勵)) ])))) ] ];
 }
};