import puppeteer from "puppeteer";
const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox","--enable-unsafe-swiftshader"] });
const pg = await b.newPage();
await pg.setViewport({ width: 1440, height: 900 });
await pg.setRequestInterception(true);
pg.on("request", (r) => { if (r.url().includes("ipapi.co")) r.abort(); else r.continue(); });
const errs = [];
pg.on("pageerror", (e) => errs.push(String(e.message).slice(0,120)));
await pg.goto("http://localhost:5174/", { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 1200));
await pg.evaluate(() => { [...document.querySelectorAll(".dnc-seg")].find((x) => x.textContent.includes("Day"))?.click(); });
await new Promise((r) => setTimeout(r, 800));
await pg.evaluate(() => { [...document.querySelectorAll(".dnc-seg")].find((x) => x.textContent.includes("Night"))?.click(); });
let sawOverlay = false;
for (let i = 0; i < 8; i++) { sawOverlay = sawOverlay || await pg.evaluate(() => [...document.querySelectorAll("div[aria-hidden=\"true\"]")].some((d) => d.style.zIndex === "9000")); }
await new Promise((r) => setTimeout(r, 400));
const theme = await pg.evaluate(() => document.documentElement.getAttribute("data-carbon-theme"));
console.log("overlay appeared on toggle:", sawOverlay, "(should be false) | theme after toggle:", theme, "| pageerrors:", errs.length ? errs.join("|") : "none");
await b.close();
