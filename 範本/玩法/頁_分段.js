(() => {
 let 夾 = "", 規 = null;
 const 圖卡 = o => {
  const 框 = o.星 ? _框路(o.星, 規) : null;
  return `<span class="obj" title="${esc(o.介紹 || o.名)}"><span class="rfi${框 ? "" : " bare"}"${框 ? ` style="background-image:url('${框}')"` : ""}><img src="${夾}/${o.圖.split("/").map(encodeURIComponent).join("/")}" alt="" loading="lazy">${o.量 != null ? `<span class="ov num">${esc(o.量)}</span>` : ""}</span><b>${esc(o.名)}</b>${o.附 ? `<i>${esc(o.附)}</i>` : ""}</span>`;
 };
 let 寶圖 = {};
 const 找圖 = L => {
  for (const s of L || []) {
   if (s.圖) for (const o of s.圖) 寶圖[o.名] = o;
   if (s.切) for (const q of s.切) 找圖(q[1]);
  }
 };
 const 目標 = o => {
  const m = /^目標：(.+)$/.exec(o.文 || "");
  if (!m) return null;
  const L = m[1].split("、").map((t => /^(.+?) (\d+) 個$/.exec(t)));
  return L.every(Boolean) ? L.map((q => ({
   "名": q[1],
   "量": +q[2]
  }))) : null;
 };
 const 目標卡 = t => 寶圖[t.名] ? 圖卡(Object.assign({}, 寶圖[t.名], {
  "附": null,
  "量": t.量
 })) : `<span class="obj"><b>${esc(t.名)}</b><i>${t.量} 個</i></span>`;
 const 格 = v => Array.isArray(v) ? v.map(格).join(v[0] && v[0].到頁 ? "、" : " → ") : v && v.到頁 ? `${v.到頁}|${v.到組}` : v && v.類 ? typeof v.量 === "number" ? 價(v) : `${v.類}|${v.名}|${v.量 || ""}` : esc(v == null ? "" : v);
 const 跳 = h => h.replace(/\u0003([^|\u0004]+)\|([^\u0004]+)\u0004/g, ((_, 頁, 組) => `<a class="tl" href="#" data-到頁="${頁}" data-到組="${組}">${組}</a>`));
 const 塊們 = async L => 跳((await Promise.all(L.map(畫))).join(""));
 async function 畫(s) {
  if (s.標) return 標(s.標);
  if (s.註) return `<p class="note">${esc(s.註)}</p>`;
  if (s.點) return `<ul class="bul">${s.點.map((t => `<li>${esc(t)}</li>`)).join("")}</ul>`;
  if (s.字) return 字列(s.字.map((r => r.map(格))));
  if (s.獎) return 排(s.獎);
  if (s.介) return `<div class="lb">${(await Promise.all(s.介.map((async o => `<div class="r ti"><div class="objs fam">${await 物(o.物)}</div><p>${esc(o.文)}</p></div>`)))).join("")}</div>`;
  if (s.板 && s.板.every(目標)) {
   const 有獎 = s.板.some((o => (o.獎 || []).length));
   return `<div class="lb tg">${(await Promise.all(s.板.map((async o => `<div class="r"><b>${esc(o.頭)}${(o.小 || []).map((t => `<small>${格(t)}</small>`)).join("")}</b><div class="tgr"><div>${有獎 ? "<small>目標</small>" : ""}<div class="objs fam">${目標(o).map(目標卡).join("")}</div></div>${(o.獎 || []).length ? `<div><small>獎勵</small>${await 排(o.獎, null, {
    "顯類型": false
   })}</div>` : ""}</div></div>`)))).join("")}</div>`;
  }
  if (s.板 && s.板.every((o => !o.頭.類 && !o.文 && (o.獎 || []).length))) return 列板(s.板, (o => 連玩法(esc(o.頭)) + (o.小 || []).map((t => `<small>${格(t)}</small>`)).join("")), (o => o.獎));
  if (s.板) return `<div class="lb">${(await Promise.all(s.板.map((async o => `<div class="r"><b>${o.頭.類 ? `<div class="objs fam">${await 物(o.頭)}</div>` : esc(o.頭)}${(o.小 || []).map((t => `<small>${格(t)}</small>`)).join("")}</b><div>${o.獎 && o.獎.length ? await 排(o.獎) : ""}${o.文 ? `<p class="note">${esc(o.文)}</p>` : ""}</div></div>`)))).join("")}</div>`;
  if (s.商) return 商品格(s.商);
  if (s.件) return `<div class="sale">${(await Promise.all(s.件.map((async o => `<div class="it"><div class="objs fam">${o.圖卡 ? 圖卡(o.圖卡) : await 物(o.物)}</div><dl>${o.列.map((([k, v]) => `<div><dt>${esc(k)}</dt><dd>${格(v)}</dd></div>`)).join("")}</dl></div>`)))).join("")}</div>`;
  if (s.切) return 切組(await Promise.all(s.切.map((async ([t, L]) => [ t, await 塊們(L) ]))));
  if (s.錄) return `<div class="tj">${s.錄.map((o => {
   const 框 = o.星 ? _框路(o.星, 規) : null;
   return `<div class="t1"><span class="rfi${框 ? "" : " bare"}"${框 ? ` style="background-image:url('${框}')"` : ""}><img src="${夾}/${o.圖.split("/").map(encodeURIComponent).join("/")}" alt="${esc(o.名)}" loading="lazy"></span><div><b>${esc(o.名)}</b>${(o.小 || []).map((t => `<small>${esc(t)}</small>`)).join("")}<p>${esc(o.文)}</p></div></div>`;
  })).join("")}</div>`;
  if (s.圖) return `<div class="objs fam">${s.圖.map(圖卡).join("")}</div>`;
  if (s.表) return `<table class="aff"><thead><tr>${s.表.頭.map((t => `<th>${esc(t)}</th>`)).join("")}</tr></thead><tbody>${s.表.列.map((r => `<tr>${r.map((t => `<td${(t && t.類 ? 1 : String(t).length <= 9) ? ' style="white-space:nowrap"' : ""}>${格(t)}</td>`)).join("")}</tr>`)).join("")}</tbody></table>`;
  if (s.信) return `<div class="lb">${(await Promise.all(s.信.map((async o => `<div class="r"><b>${esc(o.頭)}</b><div>${o.圖 ? `<img src="${夾}/${o.圖.split("/").map(encodeURIComponent).join("/")}" alt="${esc(o.頭)}" loading="lazy" style="display:block;width:100%;max-width:420px;height:auto;border-radius:8px">` : ""}${o.文.map((t => `<p class="note">${esc(t)}</p>`)).join("")}${o.獎 ? await 排(o.獎) : ""}</div></div>`)))).join("")}</div>`;
  return "";
 }
 window.分段畫 = async (基, 取) => {
  const d = await _讀(基 + "/頁面.json");
  if (!d) return 取 === "資訊" ? "" : [];
  for (const [n, p] of Object.entries(d.自資源 || {})) 自資源[n] = {
   "所屬玩法": p
  };
  夾 = 基;
  規 = await 載格規();
  寶圖 = {};
  for (const p of d.分頁 || []) 找圖(p.段);
  if (取 === "資訊") return 塊們(d.資訊 || []);
  return Promise.all((d.分頁 || []).map((async p => [ p.名, await 塊們(p.段) ])));
 };
})();