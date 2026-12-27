玩法頁["主線任務"] = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/頁面.json"), 鍵 = L => JSON.stringify((L || []).map((o => [ o.類, o.名, o.量 ])));
  const 章 = async L => {
   const 標題 = (L.find((s => s.標)) || {}).標, 板 = L.filter((s => s.板)).map((s => s.板)), 章獎 = 板[0][0], 組 = 板.slice(1);
   const 數 = new Map;
   for (const o of 組.flat()) {
    const k = 鍵(o.獎);
    數.set(k, (數.get(k) || 0) + 1);
   }
   const 常 = [ ...數 ].sort(((a, b) => b[1] - a[1]))[0][0], 常獎 = 組.flat().find((o => 鍵(o.獎) === 常)).獎;
   const 列 = async G => {
    const 見 = {}, 總 = {};
    for (const o of G) 總[o.頭] = (總[o.頭] || 0) + 1;
    return `<ol class="tk">${(await Promise.all(G.map((async (o, i) => {
     const n = 見[o.頭] = (見[o.頭] || 0) + 1;
     return `<li><i>${i + 1}</i><span>${連玩法(esc(o.頭))}${總[o.頭] > 1 ? `<small>第 ${n} 次</small>` : ""}</span>${鍵(o.獎) === 常 ? "" : `<div class="prs">${(await Promise.all(o.獎.map(小卡))).join("")}</div>`}</li>`;
    })))).join("")}</ol>`;
   };
   return 標(標題) + `<h4 class="way">章節獎勵</h4>` + await 排(章獎.獎) + `<h4 class="way">每個任務獎勵</h4>` + await 排(常獎) + 標("任務") + '<p class="note">同一組依序完成；獎勵不同的任務另外列出。</p>' + (await Promise.all(組.map((async (G, i) => `<h4 class="way">第 ${i + 1} 組</h4>` + await 列(G))))).join("");
  };
  return Promise.all(d.分頁.map((async p => [ p.名, 切組(await Promise.all(p.段.flatMap((s => s.切 || [])).map((async ([t, L]) => [ t, await 章(L) ])))) ])));
 }
};