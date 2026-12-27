const 活動內容 = (() => {
 const 取 = 基 => _讀(基 + "/內容.json").then((d => d || {}));
 const 頭 = b => b.標 ? 標(b.標) : "";
 const 卡 = async L => `<div class="objs fam">${(await Promise.all((L || []).map((o => {
  const 附 = [ o.附註, o.天數 ? o.天數 + " 天" : null, o.機率 != null ? o.機率 + "%" : null ].filter(Boolean).join(" · ") || null;
  return 引用塊(Object.assign({}, o, {
   "量": o.量 > 1 ? o.量 : null,
   "附註": 附
  }));
 })))).join("")}</div>`;
 const 記 = o => {
  if (o && o.類 === "資源" && o.所屬活動) 自資源[o.名] = {
   "所屬活動": o.所屬活動
  };
 };
 const 值 = v => Array.isArray(v) ? `${v.map((p => typeof p === "string" ? esc(p) : (記(p), 
 價(p)))).join(" ")}` : esc(v);
 const 列 = L => L.map((([k, v]) => kv(k, 值(v)))).join("");
 const 畫 = {
  "段": b => b.文.split("\n").map((t => `<p class="desc">${rich(t)}</p>`)).join(""),
  "排": async b => 頭(b) + await 卡(b.項),
  "列": async b => {
   b.列.forEach((r => (r.項 || []).forEach(記)));
   return 頭(b) + await 列板(b.列, (r => esc(r.頭)), (r => r.項));
  },
  "字": b => 頭(b) + (b.列.some((r => String(r[1]).length > 14)) ? `<div class="rows">${列(b.列)}</div>` : 字列(b.列)),
  "屬": async b => 頭(b) + (b.物 ? await 卡([ b.物 ]) : "") + `<div class="rows">${列(b.列)}</div>`,
  "商": async b => {
   b.列.forEach((o => {
    記(o.物);
    記(o.價);
   }));
   return 標("商品") + await 商品格(b.列.map((o => Object.assign({}, o, {
    "限購": o.限購 || "不限"
   }))));
  },
  "引": async (b, 基) => {
   const 子 = 基 + "/" + b.夾, d = await 取(子);
   return 頭(b) + (await Promise.all((d.分頁 || []).flatMap((t => t.組 || [])).map((g => 組畫(g, 子))))).join("");
  },
  "鑑": async (b, 基) => 頭(b) + `<div class="tj">${b.項.map((o => {
   (o.材 || []).forEach(記);
   return `<div class="t1"><span class="rfi bare"><img src="${基}/${o.圖}" alt="${esc(o.名)}" loading="lazy"></span><div><b>${esc(o.名)}</b><p>${esc(o.文)}</p>${o.材 ? `<div class="prs">${o.材.map(價).join("")}</div>` : ""}</div></div>`;
  })).join("")}</div>`,
  "像": (b, 基) => 頭(b) + `<div class="objs fam">${b.項.map((o => `<a class="obj" href="${跨頁(o.引.類, o.引.名)}"><span class="rfi bare"><img src="${基}/${o.圖}" alt="" loading="lazy"></span><b>${esc(o.名)}</b></a>`)).join("")}</div>`,
  "板": async b => {
   b.列.forEach((r => r.項.forEach(記)));
   return 頭(b) + (b.註 ? `<p class="note">${esc(b.註)}</p>` : "") + await 列板(b.列, (r => esc(r.頭) + (r.小 || []).map((t => `<small>${esc(t)}</small>`)).join("")), (r => r.項));
  },
  "傳": async (b, 基) => {
   const d = await _讀(基 + "/" + b.檔);
   return (b.題 ? 標(b.題) : "") + (await Promise.all(((d || {}).章 || []).map((async c => `<details class="hd"><summary><span class="hd-n">${esc(c.章)}</span><span class="hd-t">${esc(c.章名 || (t => t.length > 20 ? t.slice(0, 20) + "…" : t)(((c.逐字稿 || [])[0] || {}).旁白 || ((c.逐字稿 || [])[0] || {}).文 || ""))}</span></summary><div class="hd-body">${c.獎勵 ? await 卡(c.獎勵) : ""}${劇本(c.逐字稿)}</div></details>`)))).join("");
  }
 };
 const 組畫 = async (g, 基) => {
  let h = "";
  for (const b of g.塊) h += await 畫[b.型](b, 基);
  return h;
 };
 return {
  async "分頁"(x, 路, 基) {
   const d = await 取(基);
   const 附排 = async p => (await Promise.all((p.附 || []).map((async g => 標(g.標) + await 卡(g.項))))).join("");
   const 空店 = p => p.名 === "兌換商店" && (p.組 || []).every((g => (g.塊 || []).every((b => b.標 === "兌換資源"))));
   return Promise.all((d.分頁 || []).map((async p => [ p.名, p.排 ? (await 卡(p.排)).replace('class="objs fam"', 'class="objs fam 子活排"') + await 附排(p) : 切組(await Promise.all(p.組.map((async g => [ g.名, (p.名 === "兌換商店" && p.組.length === 1 && g.名 !== p.名 ? 標(g.名) : "") + await 組畫(g, 基) + (空店(p) ? 標("商品") + '<p class="note">沒有資料</p>' : "") ])))) ])));
  },
  async "相關"(x, 路, 基) {
   const L = (await 取(基)).相關 || [];
   return L.length ? 標("同期活動") + await 卡(L) : "";
  },
  async "規則"(x, 路, 基) {
   const L = (await 取(基)).規則 || [];
   if (!L.length) return "";
   return 切組(await Promise.all(L.map((async (r, i) => [ r.名, 規則板(await _讀(基 + "/規則/" + r.檔 + ".json"), "r" + i + "g") ]))));
  }
 };
})();