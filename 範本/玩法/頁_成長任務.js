玩法頁.成長任務 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/資料.json");
  const 序 = L => `<ol class="ls">${L.map((([n, t]) => `<li style="grid-template-columns:40px minmax(0,1fr)"><i style="text-align:left">${n}</i><span>${esc(t)}</span></li>`)).join("")}</ol>`;
  let 起 = 0;
  const 主 = [];
  for (const s of d.主線) {
   const a = 起;
   起 += s.任務.length;
   主.push([ `${a + 1}～${起}`, 標("每個任務獎勵") + await 排(s.獎勵) + (s.額外.length ? 標("額外獎勵") + await 列板(s.額外, (o => esc(o.任務)), (o => o.獎勵)) : "") + 標("任務") + 序(s.任務.map(((t, i) => [ a + i + 1, t ]))) ]);
  }
  return [ [ "主任務", 標("主任務") + '<p class="note">依序完成，完成一個後開啟下一個</p>' + 切組(主) ], [ "支線任務", 標("支線任務") + '<p class="note">依主任務進度開啟，各條支線可同時進行</p>' + 切組(await Promise.all(d.支線.map((async s => [ s.前置.replace("主角達到", ""), 標("每個任務獎勵") + await 排(s.獎勵) + 標("任務") + 序(s.線.flatMap(((L, i) => L.map(((t, j) => [ j ? "" : i + 1, t ]))))) ])))) ] ];
 }
};