玩法頁.夥伴信箋 = {
 "分頁": async (x, 基) => {
  const d = await _讀(基 + "/資料.json");
  const 封 = async o => `<div class="pt"><h4>${esc(o.題)}</h4><p>${esc(o.文)}</p>` + o.條件.filter((c => !c.類)).map((c => `<p class="note">收信條件：${esc(c.字)}</p>`)).join("") + `<div class="objs fam">${(await Promise.all([ 引用塊({
   "類": "夥伴",
   "名": o.人,
   "附註": "寄信夥伴"
  }), ...o.條件.filter((c => c.類)).map((c => 引用塊({
   "類": c.類,
   "名": c.名,
   "附註": c.字
  }))), ...o.獎勵.map((q => 物(q, "獎勵"))) ])).join("")}</div></div>`;
  return [ [ "信件", (await Promise.all(d.信.map(封))).join("") ] ];
 },
 "資訊": async () => 標("所屬活動") + await 排([ {
  "類": "玩法",
  "名": "心夢啟程"
 } ])
};