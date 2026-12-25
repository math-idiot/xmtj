玩法頁.家族砍價 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/砍價.json");
  if (!d) return [];
  return [ [ "商品", 標("可能出現的商品") + '<p class="note">每次活動從中抽出一組，砍價後以當時的現價購買整組，以金錠付款</p>' + await 排(d.商品.map((o => o.商品))) ] ];
 }
};