玩法頁.成長任務 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/資料.json");
  const 序 = L => `<ol class="tk">${L.map((([n, t]) => `<li><i>${n}</i><span>${連玩法(esc(t))}</span></li>`)).join("")}</ol>`;
  const 接 = L => L.reduce(((h, t, i) => {
   if (!i) return t;
   const a = L[i - 1].split(/(\d+)/), b = t.split(/(\d+)/), 差 = b.map(((v, k) => v !== a[k] ? k : -1)).filter((k => k >= 0));
   return h + " → " + (a.length === b.length && 差.length === 1 && 差[0] % 2 ? b[差[0]] + b[差[0] + 1].slice(0, 1) : t);
  }), "");
  const 全 = [], 段們 = [];
  for (const s of d.主線) for (let k = 0; k < s.任務.length; ) {
   const 尾 = s.任務.length - k < 40 ? s.任務.length : k + 30, a = 全.length;
   s.任務.slice(k, 尾).forEach((t => 全.push({
    t: t,
    s: s,
    "段": 段們.length,
    "額": s.額外.find((o => o.任務 === t))
   })));
   段們.push([ a, 全.length ]);
   k = 尾;
  }
  const 畫 = async n => {
   const o = 全[n - 1], [a, b] = 段們[o.段];
   return `<p class="lead" style="text-align:center">${連玩法(esc(o.t))}</p>` + 標("任務獎勵") + await 排(o.s.獎勵) + (o.額 ? 標("額外獎勵") + await 排(o.額.獎勵) : "") + 標(`第 ${a + 1}～${b} 個任務`) + 序(全.slice(a, b).map(((q, i) => [ a + i + 1, q.t ]))).replace(`<li><i>${n}</i>`, `<li class="on"><i>${n}</i>`);
  };
  let 次 = 0;
  return [ [ "主任務", 標("主任務") + '<p class="note">依序完成，完成一個後開啟下一個</p>' + 單桿({
   "標": "任務",
   "下限": 1,
   "上限": 全.length,
   "前": "第",
   "後": "個",
   "變": async n => {
    const 號 = ++次, h = await 畫(n), 板 = document.querySelector("[data-主任務]");
    if (號 === 次 && 板) 板.innerHTML = h;
   }
  }) + `<div data-主任務>${await 畫(1)}</div>` ], [ "支線任務", 標("支線任務") + '<p class="note">依主任務進度開啟，各條支線可同時進行</p>' + 切組(await Promise.all(d.支線.map((async s => [ s.前置.replace("主角達到", ""), 標("每個任務獎勵") + await 排(s.獎勵) + 標("任務") + 序(s.線.map(((L, i) => [ i + 1, 接(L) ]))) ])))) ] ];
 }
};