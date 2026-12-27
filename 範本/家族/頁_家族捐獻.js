玩法頁.家族捐獻 = {
 "分頁": async x => {
  const d = x.遊玩資料;
  const 卡 = L => (L || []).map((o => 價(o))).join("");
  const 檔 = [ `<div class="lb">${d.檔位.map((o => `<div class="r"><b>${esc(o.檔位)}捐獻<small>${o.計入每日次數 ? `與其他計次檔位共用每日 ${d.每日次數} 次` : "不限次數"}</small></b>` + `<div class="prs"><span class="pr"><small>消耗</small></span>${o.免費 ? '<span class="pr"><em>免費</em></span>' : 卡(o.消耗)}<span class="pr"><small>獲得</small></span>${卡(o.所得)}</div></div>`)).join("")}</div>` ];
  return [ [ "捐獻檔位", 標("捐獻檔位") + 檔.join("") ] ];
 }
};