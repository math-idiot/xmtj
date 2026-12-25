玩法頁.家族捐獻 = {
 "分頁": async x => {
  const d = x.遊玩資料;
  const 檔 = await Promise.all(d.檔位.map((async o => 標(o.檔位 + "捐獻") + `<p class="note">${o.計入每日次數 ? `與其他計次檔位共用每日 ${d.每日次數} 次` : "不限次數"}</p>` + `<div class="lb"><div class="r"><b>消耗</b>${o.免費 ? "<span>免費</span>" : await 排(o.消耗)}</div><div class="r"><b>獲得</b>${await 排(o.所得)}</div></div>`)));
  return [ [ "捐獻檔位", 檔.join("") ] ];
 }
};