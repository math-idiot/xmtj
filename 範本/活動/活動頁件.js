const 玩法頁 = {};

window._頁版 = ((document.currentScript || {}).src || "").match(/\?v=\d+/)?.[0] || "";

const N = n => Number(n || 0).toLocaleString("zh-TW");

const 自資源 = {};

const 短名 = o => o.類 === "家園" && String(o.名).includes("/") ? {
 "改名": String(o.名).split("/").pop()
} : {};

const 物 = (o, 附, 加) => 引用塊(Object.assign({
 "類": o.類,
 "名": o.名,
 "量": o.量 > 1 ? o.量 : null,
 "附註": [ 附, o.天數 ? o.天數 + " 天" : null, o.機率 != null ? o.機率 + "%" : null ].filter(Boolean).join(" · ") || null
}, o.類 === "資源" && 自資源[o.名] ? Object.assign({
 "改過": true
}, 自資源[o.名]) : {}, 短名(o), 加 || {})).then((h => o.類 === "家園" ? h.replace(/<b>[^<\/]*\//, "<b>") : h));

const 排 = async (L, 附, 加) => `<div class="objs fam">${(await Promise.all((L || []).map((o => 物(o, 附, 加))))).join("")}</div>`;

const 標 = t => `<h3 class="grp">${esc(t)}</h3>`;

const 小卡 = async o => `<span class="pr">${await 物(Object.assign({}, o, {
 "量": null,
 "天數": null,
 "機率": null
}), null, {
 "顯類型": false
})}${o.量 > 1 ? `<em>${N(o.量)}</em>` : ""}${o.天數 ? `<small>${o.天數} 天</small>` : ""}${o.機率 != null ? `<small>${o.機率}%</small>` : ""}</span>`;

const 種類 = o => o && o.類 === "飾框" && String(o.名).includes("/") ? String(o.名).split("/")[0] : o && o.類 === "貼圖" ? "貼圖" : null;

const 列板 = async (L, 頭, 取) => {
 const 物們 = L.map((o => 取(o) || [])), 短 = 物們.every((a => a.length <= 3)) && 物們.reduce(((n, a) => n + a.length), 0) <= 物們.length * 2.2 && (物們.length > 3 || 物們.every((a => a.length <= 2)));
 return `<div class="lb${短 ? " sh" : ""}"${短 ? 名寬(L.map((o => 頭(o)))) : ""}>${(await Promise.all(L.map((async (o, i) => `<div class="r"><b>${頭(o)}</b>${短 ? `<div class="prs">${(await Promise.all(物們[i].map(小卡))).join("")}</div>` : `<div class="objs fam">${(await Promise.all(物們[i].map((q => 物(q, 種類(q), {
  "顯類型": false
 }))))).join("")}</div>`}</div>`)))).join("")}</div>`;
};

const 名寬 = L => {
 const 長 = t => {
  let n = 0;
  for (const c of String(t == null ? "" : t).replace(/<small>.*$/, "").replace(/<[^>]*>/g, "").replace(/\u0001[^\u0002]*\u0002/g, "小卡小卡小卡")) n += c.charCodeAt(0) > 255 ? 1 : .6;
  return n;
 };
 return ` style="--欄名:${[ 5, 8, 11, 16 ].find((n => n >= Math.max(0, ...L.map(長)) + .3)) || 16}em"`;
};

const 連玩法 = t => {
 const 表 = typeof _歸屬 !== "undefined" && _歸屬 && _歸屬.名 || {}, k = Object.keys(表);
 if (!k.length) return t;
 return String(t).replace(new RegExp(`\\u0001[^\\u0002]*\\u0002|<[^>]*>|${k.sort(((a, b) => b.length - a.length)).join("|")}`, "g"), (m => 表[m] ? `<a class="tl" href="${跨頁(...表[m])}">${m}</a>` : m));
};

const 字列 = L => `<ul class="ls"${名寬(L.map((r => r[0])))}>${L.map((([a, b, c]) => `<li><span>${連玩法(esc(a))}</span><i>${esc(b == null ? "" : b)}</i>${c ? `<em>${esc(c)}</em>` : ""}</li>`)).join("")}</ul>`;

const 價 = o => !o ? "" : o.類 ? `${o.類}|${o.名}|${N(o.量)}` : o.名 + " " + N(o.量);

function 次價(L, 前 = "第") {
 const 段 = (L || []).map((o => {
  const s = String(o.第幾次 ?? o.次數), m = s.match(/\d+/g).map(Number), p = o.花費 || o.每次;
  return {
   "起": m[0],
   "迄": /以上/.test(s) ? Infinity : m[m.length - 1],
   "類": p.類,
   "名": p.名,
   "量": p.量,
   "尾": p.量,
   "差": 0
  };
 }));
 const 同 = (a, b) => a && b && a.類 === b.類 && a.名 === b.名 && a.迄 + 1 === b.起;
 const 併 = [];
 for (const o of 段) {
  const p = 併[併.length - 1];
  if (同(p, o) && p.量 === o.量) p.迄 = o.迄; else 併.push(o);
 }
 const 出 = [];
 for (let i = 0; i < 併.length; ) {
  let j = i;
  const 單 = o => o.起 === o.迄, 差 = 同(併[i], 併[i + 1]) ? 併[i + 1].量 - 併[i].量 : 0;
  if (單(併[i])) while (差 > 0 && 同(併[j], 併[j + 1]) && 單(併[j + 1]) && 併[j + 1].量 - 併[j].量 === 差) j++;
  if (j - i >= 2) {
   出.push(Object.assign({}, 併[i], {
    "迄": 併[j].迄,
    "尾": 併[j].量,
    "差": 差
   }));
   i = j + 1;
  } else 出.push(併[i++]);
 }
 return 字列(出.map((o => [ `${前} ${o.迄 === Infinity ? o.起 + " 次以上" : o.起 === o.迄 ? o.起 + " 次" : o.起 + "～" + o.迄 + " 次"}`, `${o.類}|${o.名}|${N(o.量)}${o.差 ? "～" + N(o.尾) : ""}`, o.差 ? "每次加 " + N(o.差) : null ])));
}

async function 價畫(h) {
 const 見 = new Map;
 for (const m of String(h).matchAll(/\u0001([^|\u0002]+)\|([^|\u0002]+)\|([^\u0002]*)\u0002/g)) 見.set(m[1] + "|" + m[2], null);
 await Promise.all([ ...見.keys() ].map((async k => {
  const [類, 名] = k.split("|").map((t => t.replace(/&amp;/g, "&")));
  見.set(k, await 物({
   "類": 類,
   "名": 名
  }));
 })));
 return String(h).replace(/\u0001([^|\u0002]+)\|([^|\u0002]+)\|([^\u0002]*)\u0002/g, ((_, 類, 名, 量) => `<span class="pr">${見.get(類 + "|" + 名)}<em>${量}</em></span>`));
}

let _組 = 0;

function 切組(項, 起 = 0) {
 if (項.length < 2) return 項.length ? 項[0][1] : "";
 const g = "z" + ++_組;
 return `<div class="zs">${項.map((([t], i) => `<button type="button" data-zg="${g}" data-zi="${i}" aria-pressed="${i === 起}">${esc(t)}</button>`)).join("")}</div>` + 項.map((([, h], i) => `<div data-zb="${g}" data-zi="${i}"${i === 起 ? "" : " hidden"}>${h}</div>`)).join("");
}

const 單桿們 = {};

const _桿寬 = v => `width:${String(v).length + .6}ch`;

const _桿填 = (o, v) => `calc((100% - 2 * var(--桿邊)) * ${(v - o.下限) / Math.max(1, o.上限 - o.下限)})`;

function 單桿(o) {
 const g = "d" + ++_組;
 o.值 = o.值 || o.下限;
 單桿們[g] = o;
 const 端 = (v, 字) => `<button type="button" class="rg-end" data-單端="${g}" data-到="${v}">${字} ${N(v)}</button>`;
 return `<div class="rgbox one"><div class="rgtop">${o.標 ? `<span class="lvt">${esc(o.標)}</span>` : ""}<span class="rgnum">${o.前 ? `<i>${esc(o.前)}</i>` : ""}<input type="text" inputmode="numeric" data-單數="${g}" value="${o.值}" style="${_桿寬(o.值)}" aria-label="${esc(o.標 || "數字")}">${o.後 ? `<i>${esc(o.後)}</i>` : ""}</span></div>\n    <div class="rgrow">${端(o.下限, "最小")}<div class="rg"><div class="rg-track"></div><div class="rg-fill" data-單填="${g}" style="width:${_桿填(o, o.值)}"></div><input type="range" data-單="${g}" min="${o.下限}" max="${o.上限}" step="1" value="${o.值}" aria-label="${esc(o.標 || "數字")}"></div>${端(o.上限, "最大")}</div></div>`;
}

function 單桿動(g, v, 打字) {
 const o = 單桿們[g];
 if (!o) return;
 v = Math.max(o.下限, Math.min(o.上限, Math.round(v) || o.下限));
 document.querySelector(`[data-單="${g}"]`).value = v;
 const 數 = document.querySelector(`[data-單數="${g}"]`);
 if (!打字) 數.value = v;
 數.style.cssText = _桿寬(數.value);
 document.querySelector(`[data-單填="${g}"]`).style.width = _桿填(o, v);
 if (v !== o.值) {
  o.值 = v;
  o.變(v);
 }
}

document.addEventListener("input", (e => {
 const d = e.target.dataset || {};
 if (d.單) 單桿動(d.單, +e.target.value); else if (d.單數) {
  e.target.value = e.target.value.replace(/\D/g, "");
  if (e.target.value) 單桿動(d.單數, +e.target.value, true);
 }
}));

document.addEventListener("focusin", (e => {
 if (e.target.dataset && e.target.dataset.單數) e.target.select();
}));

document.addEventListener("focusout", (e => {
 const g = e.target.dataset && e.target.dataset.單數;
 if (g) 單桿動(g, 單桿們[g].值);
}));

document.addEventListener("keydown", (e => {
 if (e.key === "Enter" && e.target.dataset && e.target.dataset.單數) e.target.blur();
}));

document.addEventListener("click", (e => {
 const b = e.target.closest("[data-單端]");
 if (b) 單桿動(b.dataset.單端, +b.dataset.到);
}));

const 勾表 = (頭, 欄, 列) => `<table class="ckt"><thead><tr><th>${esc(頭)}</th>${欄.map((c => `<th><span>${esc(c)}</span></th>`)).join("")}</tr></thead><tbody>${列.map((([名, 格]) => `<tr><th>${esc(名)}</th>${格.map(((v, i) => `<td>${v === true ? `<svg viewBox="0 0 24 24" role="img" aria-label="${esc(欄[i])}可用"><path d="M20 6 9 17l-5-5"/></svg>` : v ? esc(v) : ""}</td>`)).join("")}</tr>`)).join("")}</tbody></table>`;

function 墊底(i) {
 const 入 = i.closest(".entry");
 if (入 && i.naturalWidth > i.naturalHeight * 1.6 && document.querySelector(".ahero .bn")) {
  入.remove();
  return;
 }
 const 盒 = i.closest(".obj .rfi,.entry");
 if (!盒 || !/%E5%85%A5%E5%8F%A3%E5%9C%96|入口圖|_icon_/.test(i.src) || !i.naturalWidth) return;
 try {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d", {
   willReadFrequently: true
  });
  x.drawImage(i, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data;
  let s = 0, n = 0;
  for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 128) {
   s += d[k] * .299 + d[k + 1] * .587 + d[k + 2] * .114;
   n++;
  }
  if (n && n < 614 && s / n > 220) 盒.classList.add("dk");
 } catch (e) {}
}

document.addEventListener("load", (e => {
 if (e.target.tagName === "IMG") 墊底(e.target);
}), true);

document.addEventListener("click", (e => {
 const b = e.target.closest("[data-zg]");
 if (!b) return;
 document.querySelectorAll(`[data-zg="${b.dataset.zg}"]`).forEach((x => x.setAttribute("aria-pressed", x === b)));
 document.querySelectorAll(`[data-zb="${b.dataset.zg}"]`).forEach((x => {
  x.hidden = x.dataset.zi !== b.dataset.zi;
 }));
}));

async function 商品格(L) {
 return `<div class="sale">${(await Promise.all((L || []).map((async o => {
  const a = o.物 || o.商品, p = o.價 || o.價格;
  const 項 = [ [ "價格", p && 價(p) ], [ "原價", o.原價 && 價(o.原價) ], [ "限購", typeof o.限購 === "number" ? ((o.限購週期 || "") + " " + o.限購 + " 次").trim() : o.限購 ], [ "條件", o.解鎖 || o.解鎖條件 ] ].filter((r => r[1]));
  return `<div class="it"><div class="objs fam">${await 物(a, 種類(a), 種類(a) ? {
   "顯類型": false
  } : null)}</div><dl>${項.map((([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)).join("")}</dl></div>`;
 })))).join("")}</div>`;
}

const 載頁 = 名 => new Promise((ok => {
 const s = document.createElement("script");
 s.src = "頁_" + encodeURIComponent(名) + ".js" + (window._頁版 || "");
 s.onload = s.onerror = ok;
 document.body.appendChild(s);
}));