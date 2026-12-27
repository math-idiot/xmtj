const 設定 = window.活動頁設定 || {};

const 類別 = 設定.根類 || "活動";

const 活動根 = (window.類基底[類別] || window.素材基底) + 類別 + "/";

const 素材根 = window.素材基底;

const 系統根 = 素材根 + "系統/";

const 目錄 = 設定.目錄 || [];

if (typeof 錄 !== "undefined" && 錄 && [ "玩法", "家族", "家園", "活動", "商店", "招募", "儲值" ].includes(類別)) window._錄清單 = {
 "清單名": 目錄.slice(),
 "印子項": true
};

const 預設 = 設定.預設 !== undefined ? 設定.預設 : 目錄[0];

const 類型名 = 深 => (設定.類型預設 || (d => d > 1 ? "子活動" : "主題活動"))(深);

const 不列 = k => (設定.不列 || []).includes(k);

const 快取 = new Map;

async function 讀(路) {
 if (快取.has(路)) return 快取.get(路);
 const p = _讀(路).then((d => d || {
  "_讀不到": "讀不到",
  "_路": 路
 }));
 快取.set(路, p);
 return p;
}

const 活徑 = seg => (活動根 + seg.map(encodeURIComponent).join("/")).replace(/\/+$/, "");

const 有圖 = 路 => new Promise((ok => {
 const i = new Image;
 i.onload = () => ok(true);
 i.onerror = () => ok(false);
 i.src = 路;
}));

const 空 = t => `<p class="note">${esc(t)}</p>`;

const 真 = v => v == null || v === "" || v === "沒有" || v === "無" ? null : v;

const 粗 = s => esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");

const 勾 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 6 9 17l-5-5"/></svg>';

const 槓 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14"/></svg>';

async function 資源板(名單, 活動名) {
 if (!名單 || !名單.length) return "";
 const 鍵 = "所屬" + 類別;
 return 引用排([ ...名單.map((n => ({
  "類": "資源",
  "名": n,
  [鍵]: 活動名,
  "改過": true
 }))), ...(設定.活動資源補 || {})[活動名] || [] ], "活動資源");
}

function 機制板(m, 本層) {
 if (!m) return "";
 const 別名 = {
  "儲值禮包": "禮包名"
 };
 const 項 = Object.keys(m).filter((k => k.startsWith("有"))).map((k => {
  const 機 = k.slice(1);
  const 名鍵 = m[機 + "名"] !== undefined ? 機 + "名" : 別名[機];
  const 名0 = 名鍵 ? m[名鍵] : null;
  return [ 機, 真(名0), !!m[k] ];
 }));
 const 開 = 項.map((([機, 名, 有]) => [ 機, 名, 本層 ? 有 && 名 === 本層 : 有 ]));
 if (!開.some((o => o[2]))) return "";
 const 無 = 開.filter((o => !o[2])).map((o => o[0]));
 return `<h3 class="grp">這個活動有哪些機制</h3><div class="mech">${開.filter((o => o[2])).map((([機, 名]) => `<div class="m on">${勾}<span>${esc(機)}</span>${名 ? `<span class="nm">${esc(名)}</span>` : ""}</div>`)).join("")}</div>`;
}

function 說明板(x) {
 const 另 = [ x.說明, x.活動說明, x.功能說明, x.遊戲說明 ].some(真);
 const 列 = [ [ "這是什麼", 另 || /[A-Za-z_]{3,}|設定表|語系/.test(String(x.這是什麼 || "")) ? null : x.這是什麼 ], [ "說明", x.說明 ], [ "活動說明", x.活動說明 ], [ "功能說明", x.功能說明 ], [ "遊戲說明", x.遊戲說明 ] ].filter((([, v]) => 真(v)));
 return `<h3 class="grp">說明</h3>` + (列.length ? 列.map((([, v]) => `<p class="lead">${粗(String(v).trim())}</p>`)).join("") : 空("沒有說明"));
}

function 工具板(x) {
 const a = x.工具 || [];
 return a.length ? `<h3 class="grp">工具</h3><div class="objs">${a.map((o => `<a class="obj" href="${esc(o.連)}"><span class="rfi bare"><img src="${esc(o.圖)}" alt=""></span><b>${esc(o.名)}</b></a>`)).join("")}</div>` : "";
}

function 數值板(x) {
 const 列 = [ [ "等級", x.等級 != null ? x.等級 + " 級" : null ], [ "定位", x.定位 ], [ "推薦戰力", x.推薦戰力 != null ? x.推薦戰力.toLocaleString("zh-TW") : null ], [ "家族積分", x.家族積分 ], [ "關卡數", x.關卡數 ], [ "每關獎勵次數", x.每關獎勵次數 ], [ "每週獎勵次數", x.每週獎勵次數 ] ].filter((([, v]) => v != null && v !== ""));
 return `<h3 class="grp">數值</h3>` + (列.length ? `<div class="rows">${列.map((([k, v]) => kv(k, String(v)))).join("")}</div>` : 空("沒有數值"));
}

async function 獎勵板(x) {
 const 畫 = async (列, 標) => {
  const a = (列 || []).filter((o => o && o.素材路徑));
  const 缺 = (列 || []).filter((o => o && !o.素材路徑));
  if (!a.length && !缺.length) return "";
  const h = await Promise.all(a.map((o => {
   const i = o.素材路徑.indexOf("/");
   return 引用塊({
    "類": o.素材路徑.slice(0, i),
    "名": o.素材路徑.slice(i + 1),
    "量": o.數量 > 1 ? o.數量 : null
   });
  })));
  return `<h3 class="grp">${esc(標)}</h3><div class="objs fam">${h.join("")}${缺.map((o => `<span class="obj miss" title="這個獎勵碼還沒解開">\n        <span class="rfi bare"><span class="ab">?</span></span>\n        <b>${esc(o.原碼)}</b><i>尚未建檔</i></span>`)).join("")}</div>`;
 };
 let h = await 畫(x.首通獎勵, "首通一次") + await 畫(x.獎勵, "每次都給");
 const 關 = await 讀(window.素材基底 + "_關聯/依活動/" + encodeURIComponent(String(x.名稱 || "").replace(/\//g, "／")) + ".json").catch((() => null));
 if (關 && (關.給 || []).length) {
  const g = new Map;
  for (const r of 關.給) {
   const k = r.grade ? "第 " + r.grade + " 階" : "獎勵";
   if (!g.has(k)) g.set(k, []);
   g.get(k).push(r);
  }
  for (const [k, rs] of g) {
   const 卡 = await Promise.all(rs.map((r => 引用塊({
    "類": r.t.類,
    "名": r.t.名,
    "量": r.量 > 1 ? r.量 : null,
    "附註": r.機率 ? "機率 " + Math.round(r.機率 * 1e3) / 10 + "%" : null
   }))));
   h += `<h3 class="grp">${esc(k)}${關.方式 ? " <small>" + esc(關.方式) + "</small>" : ""}</h3><div class="objs fam">${卡.join("")}</div>`;
  }
 }
 return h || `<h3 class="grp">獎勵</h3>` + 空("沒有獎勵");
}

async function 商品板(x) {
 const v = x.商品;
 if (typeof v === "string" && 真(v)) return `<h3 class="grp">商品</h3>` + 空(v);
 const a = Array.isArray(v) ? v.filter((o => o && o.商品 && o.商品.素材路徑)) : [];
 const 缺 = Array.isArray(v) ? v.filter((o => o && (!o.商品 || !o.商品.素材路徑))) : [];
 if (!a.length && !缺.length) return `<h3 class="grp">商品</h3>` + 空("沒有商品");
 if (typeof 商品格 === "function" && !缺.length && a.every((o => o.價格 && o.價格.類))) return `<h3 class="grp">商品</h3>` + await 商品格(a);
 const h = await Promise.all(a.map((o => {
  const p = o.商品.素材路徑, i = p.indexOf("/");
  const 價 = o.價格 && o.價格.名稱 ? o.價格.名稱 + " " + Number(o.價格.數量 || 0).toLocaleString("zh-TW") : o.底價 != null ? "底價 " + o.底價 : null;
  return 引用塊({
   "類": p.slice(0, i),
   "名": p.slice(i + 1),
   "量": o.商品.數量 > 1 ? o.商品.數量 : null,
   "附註": 價
  });
 })));
 return `<h3 class="grp">商品</h3><div class="objs fam">${h.join("")}${缺.map((o => `<span class="obj miss" title="這個商品碼還沒解開">\n      <span class="rfi bare"><span class="ab">?</span></span>\n      <b>${esc((o.商品 || {}).原碼 || o.編號)}</b><i>尚未建檔</i></span>`)).join("")}</div>`;
}

function 依據板(x) {
 if (不列("依據")) return "";
 const d = [ [ "綁定角色", x.綁定角色依據 ], [ "機制指標", (x.機制 || {}).依據 ], [ "排行榜", (x.排行榜 || {}).怎麼填 ] ].filter((([, v]) => v));
 if (!d.length) return "";
 return `<h3 class="grp">判定依據</h3><ul class="sup">${d.map((([k, v]) => `<li>${粗(v)}<span class="ev">${esc(k)}</span></li>`)).join("")}</ul>`;
}

function 規則板(R, 前 = "g") {
 if (!R) return 空("沒有規則原文");
 if (R._讀不到) return "";
 const 段 = R.段落 || [];
 let 大 = "", h = "", 標 = [], 上題 = null;
 段.forEach((s => {
  const t = s.文字 || "";
  if (s.層級 === "onetitle") {
   大 += `<h2>${rich(t)}</h2>`;
   上題 = t.trim();
  } else if (s.層級 === "twotitle") {
   if (t.trim() === 上題) return;
   標.push(t);
   h += `<h3 id="${前}${標.length}">${rich(t)}</h3>`;
  } else h += `<p class="${/^（\d+）/.test(t) ? "ind" : ""}">${rich(t)}</p>`;
 }));
 const toc = 標.length > 1 ? `<div class="toc">${標.map(((t, i) => `<a href="javascript:void 0" data-go="${前}${i + 1}">${esc(t)}</a>`)).join("")}</div>` : "";
 return `<div class="rule">${大}</div>` + toc + `<div class="rule">${h}</div>`;
}

async function 系列板(頂, 路徑) {
 const 子 = 頂 && 頂.子活動 || [];
 if (!子.length) return "";
 const 這 = 路徑.length > 1 ? 路徑[路徑.length - 1] : null;
 const 父 = 路徑.length > 1 ? 路徑.slice(0, 1) : 路徑;
 const 卡 = await Promise.all(子.map((async s => {
  if (s.引用) {
   const 路 = String((s.引用 || {}).素材路徑 || "").replace(/^素材\//, "");
   const i = 路.indexOf("/");
   if (i > 0) return await 引用塊({
    "類": 路.slice(0, i),
    "名": 路.slice(i + 1),
    "顯類型": false
   });
   return `<span class="sub ref" title="${esc(s.名稱)}">\n        <span class="ic"><span class="ab">${esc(s.名稱)}</span></span><i>${esc(s.類型 || "")}</i></span>`;
  }
  const h = await 引用塊({
   "類": 類別,
   "名": [ ...父, s.名稱 ].join("/"),
   "顯類型": false
  });
  return s.名稱 === 這 ? h.replace('class="obj', 'class="obj here') : h;
 })));
 return `<div class="objs fam">${卡.join("")}</div>`;
}

const 橫幅們 = {
 has: k => !!((_歸屬 || {}).橫幅 || {})[k],
 get: k => _歸屬.橫幅[k]
};

const 本頁 = 路徑 => typeof _靜態 === "function" && _靜態() && !路徑.length ? "清單.html" : typeof _靜態 === "function" && _靜態() && 路徑.length ? 靜態路(類別, 路徑.join("/")) : "#/" + encodeURIComponent(類別) + "/" + 路徑.map(encodeURIComponent).join("/");

let KW = "";

function 挑() {
 const k = KW.trim();
 const 全 = (設定.根名 ? [ 設定.根名 ] : []).concat(目錄);
 const hit = k ? 全.filter((n => n.includes(k))).slice(0, 40) : [];
 return `<span class="jump"><input id="kw" placeholder="搜尋名稱…" autocomplete="off" value="${esc(KW)}">\n    ${k ? `<ul>${hit.map((n => `<li><a href="${本頁(n === 設定.根名 ? [] : [ n ])}">${esc(n)}</a></li>`)).join("") || "<li><a>沒有符合的</a></li>"}</ul>` : ""}</span>`;
}

const _期時 = t => {
 const m = /(\d{4})[-\/](\d\d?)[-\/](\d\d?)(?:[ \u00a0T]+(\d\d?):(\d\d))?/.exec(t || "");
 return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) - 288e5 : null;
};

function 檔期段(v) {
 if (v == null || typeof v === "object" || /日期不詳|^\d+$/.test(String(v).trim())) return [];
 return String(v).split("、").map((t => t.trim())).filter(Boolean).map((t => {
  const ab = t.split(/\s*[～~]\s*/), a = _期時(ab[0]), b = ab.length > 1 ? _期時(ab[ab.length - 1]) : null, 今 = Date.now();
  const 結 = b != null && !/:/.test(ab[ab.length - 1]) ? b + 864e5 : b;
  return {
   "字": t,
   "態": a == null || b == null ? "" : 今 < a ? "尚未開始" : 今 > 結 ? "已結束" : "進行中",
   a: a
  };
 }));
}

const _檔期行 = o => `<span class="pd"><span class="pdt">${esc(o.字).replace(/\s*([～~])\s*/, '</span> $1 <span class="pdt">')}</span>${o.態 ? `<i class="pst ${o.態 === "進行中" ? "on" : o.態 === "已結束" ? "off" : ""}">${o.態}</i>` : ""}</span>`;

const 檔期列 = v => {
 const L = 檔期段(v);
 return L.length ? {
  html: L.map(_檔期行).join("")
 } : null;
};

const 檔期頭 = v => {
 const L = 檔期段(v);
 if (!L.length) return "";
 const o = L.find((o => o.態 === "進行中")) || L.find((o => o.態 === "尚未開始")) || L[L.length - 1];
 return _檔期行(o) + (L.length > 1 ? `<span class="pdn">共 ${L.length} 期</span>` : "");
};

const _空列 = /<div class="row"><dt>([^<]*)<\/dt><dd><span class="dim">—<\/span><\/dd><\/div>/g;

const _空塊 = /<h3 class="grp">([^<]*)<\/h3><p class="note">沒有[^<]*<\/p>/g;

function 收緊(h) {
 const 缺 = [], 記 = (_, k) => {
  缺.push(k === "這個活動有哪些機制" ? "活動機制" : k);
  return "";
 };
 h = String(h || "").replace(_空列, 記).replace(_空塊, 記).replace(/<div class="rows">\s*<\/div>/g, "");
 h = h.replace(/<p class="note nil">沒有：([^<]*)<\/p>/g, 記);
 return h;
}

const 是橫圖 = u => new Promise((r => {
 const i = new Image;
 i.onload = () => r(i.naturalWidth > i.naturalHeight * 2);
 i.onerror = () => r(false);
 i.src = u;
}));

const 有料 = h => {
 const t = String(h || "").replace(_空列, "").replace(_空塊, "").replace(/<h3 class="grp">[^<]*<\/h3>/g, "").replace(/<p class="note">沒有[^<]*<\/p>/g, "");
 return /<img/.test(t) || !!t.replace(/<[^>]*>/g, "").trim();
};

async function 分頁(x, 路徑, 基) {
 const 規 = 真(x.規則鍵) ? await 讀(活徑(路徑.slice(0, 1)) + "/規則/" + encodeURIComponent(x.規則鍵) + ".json") : null;
 const 頂 = 路徑.length > 1 ? await 讀(活徑([ 路徑[0] ]) + "/資訊.json") : x;
 const 本層 = 路徑.length > 1 ? x.名稱 || 路徑[路徑.length - 1] : null;
 const 綁 = [];
 const 角 = 真(x.綁定角色) || 頂 && 真(頂.綁定角色);
 const 圖 = 真(x.綁定地圖) || 頂 && 真(頂.綁定地圖);
 if (角) 綁.push({
  "類": "夥伴",
  "名": 角,
  "顯類型": false,
  "附註": "綁定角色"
 });
 if (圖) 綁.push({
  "類": "歷練",
  "名": 圖,
  "顯類型": false,
  "附註": "綁定地圖"
 });
 for (const t of x.綁定時裝 || []) 綁.push({
  "類": "時裝",
  "名": t.名,
  "顯類型": false,
  "附註": t.附註
 });
 for (const t of x.綁定 || []) 綁.push({
  "類": t.類,
  "名": t.名,
  "顯類型": false,
  "附註": t.附註
 });
 if (路徑.length > 1) 綁.push({
  "類": 類別,
  "名": 路徑.slice(0, -1).join("/"),
  "顯類型": false,
  "附註": 設定.上層附註 || "所屬活動"
 });
 const 資訊 = rows([ [ "名稱", () => x.名稱 ], [ "類型", () => x.類型 || 類型名(路徑.length) ], ...不列("檔期") ? [] : [ [ "檔期", () => 檔期列(真(設定.檔期 ? 設定.檔期(x, 路徑) : x.檔期)) ] ], ...不列("規則鍵") ? [] : [ [ "規則鍵", () => 真(x.規則鍵) ] ], [ "解鎖條件", () => 真(x.解鎖條件) ], [ "開放時間", () => {
  const L = 檔期段(真(x.開放時間));
  return L.length && L.every((o => o.態)) ? 檔期列(x.開放時間) : 真(x.開放時間);
 } ] ], x) + 說明板(x) + 工具板(x) + (await 引用排(綁, "綁定") || `<h3 class="grp">綁定</h3>` + 空("沒有綁定")) + (不列("活動資源") ? "" : await 資源板(Array.isArray(x.活動資源) ? x.活動資源 : 頂 && 頂.活動資源 || [], 路徑[0]) || `<h3 class="grp">活動資源</h3>` + 空("沒有活動資源")) + (設定.有機制 && !設定.有機制(路徑) ? "" : 機制板(頂 && 頂.機制 || x.機制, 本層) || `<h3 class="grp">這個活動有哪些機制</h3>` + 空("沒有記到機制")) + (不列("數值") ? "" : 數值板(x)) + (不列("獎勵") ? "" : await 獎勵板(x)) + (不列("商品") ? "" : await 商品板(x));
 const 頂層 = 路徑.length === 1;
 const 其他 = rows([ ...頂層 ? [ [ "別名", () => (x.別名 || []).length ? (x.別名 || []).join("、") : null ] ] : [] ], x) + 依據板(x) + (x._發佈範圍 && !不列("依據") ? `<h3 class="grp">這一頁只發佈「每一檔活動都有」的欄位</h3>\n      <ul class="bul">${(x._發佈範圍["上網頁(每一檔活動都有)"] || []).map((s => `<li>${粗(s)}</li>`)).join("")}</ul>\n      <h3 class="grp">以下只在素材裡留著,不上網頁</h3>\n      <ul class="bul">${(x._發佈範圍["只記錄不上網頁(舊活動拿不到)"] || []).map((s => `<li>${粗(s)}</li>`)).join("")}</ul>\n      <p class="note long">${粗(x._發佈範圍.為什麼 || "")}</p>` : "");
 const 系 = 設定.有系列 && !設定.有系列(路徑) ? "" : await 系列板(頂, 路徑);
 const 加 = 設定.加分頁 ? await 設定.加分頁(x, 路徑, 基) : [];
 return [ [ "資訊", 收緊(資訊) + (設定.資訊附加 ? await 設定.資訊附加(x, 路徑, 基) : "") ], [ "規則原文", 設定.規則頁 && await 設定.規則頁(x, 路徑, 基) || 規則板(規) || 空("沒有規則原文") ], ...設定.有系列 && !設定.有系列(路徑) ? [] : [ [ "系列活動", 系 || 空("沒有系列活動") ] ], ...加, [ "其他", 其他 ] ];
}

async function render(路徑) {
 const 基 = 活徑(路徑);
 await 載歸屬();
 const x = await 讀(基 + "/資訊.json");
 const app = document.getElementById("app");
 if (x._讀不到 && !路徑.length && !設定.根名) {
  const 歸 = _歸屬.區[類別];
  if (歸) {
   const 段 = await Promise.all(歸.map((async ([區, L]) => {
    const 有 = await Promise.all(L.map((([c, n]) => 橫幅們.has(c + "/" + n))));
    const 態 = ([c, n]) => {
     const t = 檔期段((_歸屬.期 || {})[c + "/" + n] || "").map((o => o.態)).filter(Boolean);
     return [ "進行中", "尚未開始", "已結束" ].find((k => t.includes(k))) || "";
    };
    const 位 = k => ({
     "進行中": 0,
     "尚未開始": 1
    }[態(k)] ?? 2);
    const 橫 = L.filter(((_, i) => 有[i])).map(((k, i) => [ k, i ])).sort(((a, b) => 位(a[0]) - 位(b[0]) || a[1] - b[1])).map((p => p[0])), 圓 = L.filter(((_, i) => !有[i]));
    return (區 ? `<h2 class="grp">${esc(區)}</h2>` : "") + (橫.length ? `<div class="bnrs">${橫.map((([c, n]) => `<a class="bnr${橫幅們.get(c + "/" + n) > 2.5 ? " w" : ""}" href="${跨頁(c, n)}"><img src="${window.素材基底}${c}/${encodeURIComponent(n)}/橫幅卡.webp" alt="${esc(n)}" style="aspect-ratio:${橫幅們.get(c + "/" + n)}">${(t => t ? `<i class="pst ${t === "進行中" ? "on" : ""}">${t}</i>` : "")(態([ c, n ]))}</a>`)).join("")}</div>` : "") + (圓.length ? `<div class="objs set">${(await 排美術(await Promise.all(圓.map((([c, n]) => n ? 引用塊({
     "類": c,
     "名": n,
     "顯類型": false
    }) : `<a class="obj" href="../${encodeURIComponent(c)}/${encodeURIComponent(_靜態() ? "清單.html" : c + "範本.html")}"><span class="rfi bare raw"><img src="${window.素材基底}系統/畫冊入口.png" alt=""></span><b>${esc(c)}</b></a>`))))).join("").replace(/·(?=[^<>"]*<\/b>)/g, "·<wbr>")}</div>` : "");
   })));
   app.innerHTML = `<div class="bar">${麵包(類別)}${挑()}${切色鈕}</div>\n      <h1 class="title" style="margin:0 0 var(--sp3)">${esc(類別)}</h1>\n      ${段.join("")}`;
   document.title = 類別 + " · 巡夢圖鑑";
   return;
  }
  const 分 = 設定.清單分區 || [ [ "", 目錄 ] ];
  const 橫卡 = L => `<div class="bnrs cap">${L.map((n => `<a class="bnr" href="${本頁([ n ])}"><span><img src="${活徑([ n ])}/入口圖.png" alt="" loading="lazy"></span><b>${esc((設定.名稱表 || {})[n] || n)}</b></a>`)).join("")}</div>`;
  const 卡 = await Promise.all(分.map((async ([區, L, 縮]) => (區 ? `<h2 class="grp">${縮 ? `<img class="ent" src="${縮}" alt="">` : ""}${esc(區)}</h2>` : "") + (設定.橫卡 ? 橫卡(L) : `<div class="objs set">${(await Promise.all(L.map((n => 引用塊(區 ? {
   "類": 類別,
   "名": n,
   "顯類型": false
  } : {
   "類": 類別,
   "名": n
  }))))).join("").replace(/·(?=[^<>"]*<\/b>)/g, "·<wbr>")}</div>`))));
  app.innerHTML = `<div class="bar">${麵包(類別)}${挑()}${切色鈕}</div>\n      <h1 class="title" style="margin:0 0 var(--sp3)">${esc(類別)}</h1>\n      ${卡.join("")}`;
  document.title = 類別 + " · 巡夢圖鑑";
  return;
 }
 if (x._讀不到) {
  app.innerHTML = `<div class="bar">${麵包(類別)}\n      <span class="sp"></span>${切色鈕}</div>\n      <h1 class="title">找不到這一頁</h1>\n      <p style="margin-top:var(--sp4)"><a class="back" href="${本頁([])}">回${esc(類別)}</a></p>`;
  console.warn("讀不到", x._路);
  return;
 }
 const 頁 = (await 分頁(x, 路徑, 基)).filter(((t, i) => !i || 有料(t[1])));
 const 餘 = 頁.slice(1).map((t => t[1])).join("");
 頁[0][1] = 頁[0][1].replace(/<p class="note nil">沒有：([^<]*)<\/p>/, ((_, L) => {
  const 留 = L.split("、").filter((k => !(/檔期|開放時間/.test(k) && /歷期|賽程|\d{4}[-\/]\d\d?[-\/]\d\d?/.test(餘 + 頁[0][1])) && !(k === "活動資源" && /class="obj/.test(餘))));
  return 留.length ? `<p class="note nil">沒有：${留.join("、")}</p>` : "";
 }));
 const 名 = x.名稱 || 路徑[路徑.length - 1] || 設定.根名 || 類別;
 const 挑張 = async (b, ...候) => {
  for (const f of 候) if (await 有圖(b + "/" + f)) return f;
  return null;
 };
 const 挑檔 = (...候) => 挑張(基, ...候);
 const [本層橫, 字, 入0] = await Promise.all([ 挑檔("主圖.png", "主圖.jpg"), 挑檔("文字_橫幅.png", "文字.png"), 有圖(基 + "/入口圖.png") ]);
 const 入 = 路徑.length > 1 ? false : 入0;
 let 橫 = 本層橫, 橫基 = 基, 自己的主圖 = !!本層橫;
 const 用橫幅 = 設定.大圖用入口 && 路徑.length === 1 && 入0 && await 是橫圖(基 + "/入口圖.png");
 if (用橫幅) 橫 = "入口圖.png";
 if (!橫) {
  for (let n = 路徑.length - 1; n >= 0; n--) {
   const b = 活徑(路徑.slice(0, n));
   const f = await 挑張(b, "主圖.png", "主圖.jpg");
   if (f) {
    橫 = f;
    橫基 = b;
    break;
   }
  }
 }
 const 屑 = 麵包(類別, 路徑.map(((n, i) => [ i === 路徑.length - 1 ? 名 : n, 本頁(路徑.slice(0, i + 1)), n ])));
 if (typeof 價畫 === "function") for (const t of 頁) t[1] = await 價畫(t[1]);
 app.innerHTML = `\n  <div class="bar">${屑}${挑()}\n    ${切色鈕}</div>\n  <div class="atop">${!橫 && (x.不放主圖 || !字) ? "" : `<div class="ahero${橫 ? "" : " ph"}${用橫幅 ? " banr" : ""}">\n    ${橫 ? `<img class="bn" src="${橫基}/${橫}" alt="${esc(名)} 主圖">` : ""}\n    ${橫 && 字 && !用橫幅 && !(自己的主圖 && x.主圖已含標題) ? `<span class="vn"></span><span class="tx"><img src="${基}/${字}" alt="${esc(名)}"></span>` : ""}\n    ${橫 ? "" : `<span class="phtx">${字 ? `<img src="${基}/${字}" alt="${esc(名)}">` : `<b>${esc(名)}</b><i>還沒有主圖</i>`}</span>`}\n  </div>`}\n  <div class="ahd">\n    <div class="l">\n      <h1 class="title">${esc(名)}</h1>\n      <p class="kind">${[ esc(x.類型 || 類型名(路徑.length)), 真(x.檔期) && !不列("檔期") ? 檔期頭(設定.檔期 ? 設定.檔期(x, 路徑) : x.檔期) : null, 真(x.綁定角色) && esc(x.綁定角色) ].filter((t => t && t !== esc(名))).join(" · ")}</p>\n    </div>\n    ${入 && !用橫幅 ? `<span class="entry"><img src="${基}/入口圖.png" alt="${esc(名)} 入口圖"></span>` : ""}\n  </div>\n  </div>\n  <div class="tabwrap"><div class="tabs" role="tablist">${頁.map(((t, i) => `<button class="tab" role="tab" aria-selected="${i === 選中頁籤}" data-tab="${i}">${esc(t[0])}</button>`)).join("")}</div></div>\n  ${頁.map(((t, i) => `<div class="panel"${i === 選中頁籤 ? "" : " hidden"}>${t[1]}</div>`)).join("")}`;
}

let draw = function() {
 let h = location.hash || "";
 try {
  h = decodeURIComponent(h);
 } catch (e) {}
 if (new RegExp("^#/" + 類別 + "/?$").test(h)) return render([]);
 const m = h.match(new RegExp("^#/" + 類別 + "/(.+)$"));
 if (!m && typeof 預載 !== "undefined" && 預載) return render(預載.清單模式 ? [] : String(預載.名 || "").split("/").filter(Boolean));
 return render(m ? m[1].split("/").filter(Boolean) : 預設 ? [ 預設 ] : []);
};

function 捲到(id) {
 const n = document.getElementById(id);
 if (!n) return;
 n.scrollIntoView({
  block: "start",
  behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"
 });
}

addEventListener("hashchange", (() => {
 KW = "";
 選中頁籤 = 0;
 draw();
 scrollTo(0, 0);
}));

window._延頁 = window._延頁 || [];

const _原draw = draw;

draw = function() {
 const r = _原draw.apply(this, arguments);
 Promise.resolve(r).then((() => typeof _錄完 === "function" && _錄完()));
 return r;
};

document.addEventListener("click", (e => {
 const g = e.target.closest("[data-go]");
 const t = e.target.closest("[data-tab]");
 if (t) {
  e.preventDefault();
  切(+t.dataset.tab, !g);
  if (g) requestAnimationFrame((() => 捲到(g.dataset.go)));
  return;
 }
 if (g) {
  e.preventDefault();
  捲到(g.dataset.go);
  return;
 }
 if (e.target.id === "th") {
  切色();
  draw();
 }
}));

const 搜框 = t => {
 KW = t.value;
 const p = t.selectionStart;
 const j = document.querySelector(".jump");
 if (j) j.outerHTML = 挑();
 const n = document.getElementById("kw");
 if (n) {
  n.focus();
  n.setSelectionRange(p, p);
 }
};

document.addEventListener("input", (e => {
 if (e.target.id === "kw" && !e.isComposing) 搜框(e.target);
}));

document.addEventListener("compositionend", (e => {
 if (e.target.id === "kw") 搜框(e.target);
}));

draw();