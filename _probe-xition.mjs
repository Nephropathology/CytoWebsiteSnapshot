import puppeteer from "puppeteer";
const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox","--enable-unsafe-swiftshader"] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on("request", (r) => { if (r.url().includes("ipapi.co")) r.abort(); else r.continue(); });
for (const [w, mode, p] of [["rings","night","0.42"],["rings","day","0.42"],["tessellate","night","0.4"]]) {
  await pg.goto(`http://localhost:5174/?mode=${mode}&xition=${w}&xp=${p}`, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1400));
  await pg.screenshot({ path: `_shots/xition-${w}-${mode}.png` });
  console.log("shot", w, mode);
}
await b.close();
