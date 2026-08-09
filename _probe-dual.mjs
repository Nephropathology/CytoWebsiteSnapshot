import puppeteer from "puppeteer";
const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox","--enable-unsafe-swiftshader"] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on("request", (r) => { if (r.url().includes("ipapi.co")) r.abort(); else r.continue(); });
pg.on("pageerror", (e) => console.log("PAGEERROR", String(e.message).slice(0,200)));
for (const mode of ["night","day"]) {
  await pg.goto("http://localhost:5174/?mode=" + mode + "#/panels", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1600));
  const ok = await pg.evaluate(() => !!document.querySelector('div[role="img"][aria-label*="Two families of concentric wavefronts"]'));
  if (!ok) { console.log("FAIL not found", mode); continue; }
  for (const [tag, frac] of [["p45",0.45],["p95",0.95]]) {
    await pg.evaluate((f) => { document.documentElement.style.scrollBehavior="auto"; const el=document.querySelector('div[role="img"][aria-label*="Two families of concentric wavefronts"]').closest(".pmech"); const top=el.getBoundingClientRect().top+scrollY; scrollTo(0, Math.round(top + (el.offsetHeight-innerHeight)*f)); }, frac);
    await new Promise((r) => setTimeout(r, 550));
    await pg.screenshot({ path: `_shots/dual-${mode}-${tag}.png` });
  }
  console.log(mode, "shot");
}
await b.close(); console.log("DONE");
