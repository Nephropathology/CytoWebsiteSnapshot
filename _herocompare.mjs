import puppeteer from 'puppeteer';
const b=await puppeteer.launch({headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
async function shot(url,out,errs){ const pg=await b.newPage(); const e=[]; pg.on('pageerror',x=>e.push(String(x.message).slice(0,140)));
  await pg.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await pg.goto(url,{waitUntil:'networkidle2',timeout:35000}); await new Promise(r=>setTimeout(r,3800));
  await pg.screenshot({path:out}); console.log(out+(e.length?('  ERR '+e.join(' | ')):'  clean')); await pg.close(); }
await shot('http://localhost:8123/concepts2026/hero-B-video_pre-overnight-backup-2026-06-04.html','cytoled-site/_shots/CONCEPT1.png');
await shot('http://localhost:8123/cytoled-site/dist/index.html?mode=day','cytoled-site/_shots/MINE_day.png');
await shot('http://localhost:8123/cytoled-site/dist/index.html?mode=night','cytoled-site/_shots/MINE_night.png');
await b.close();
