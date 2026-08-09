import puppeteer from 'puppeteer';
const b=await puppeteer.launch({headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
async function run(q){ const pg=await b.newPage(); await pg.setViewport({width:1440,height:900,deviceScaleFactor:1});
  let ov=0; pg.on('console',m=>{ if(m.text().startsWith('OV ')) ov++; });
  await pg.evaluateOnNewDocument(()=>{ window.__DIAG=1; });
  await pg.goto('http://localhost:8123/cytoled-site/dist/index.html'+q,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,3000));   // idle 3s, count setOverride calls
  // also sample theme transitions
  const trans=await pg.evaluate(async()=>{ let last='',flips=0; for(let i=0;i<40;i++){ const t=document.querySelector('.cds--white')?'w':(document.querySelector('.cds--g100')?'g':'?'); if(i&&t!==last)flips++; last=t; await new Promise(r=>setTimeout(r,75)); } return flips; });
  console.log(q||'(default)','=> setOverride calls in 3s idle:',ov,' theme flips:',trans);
  await pg.close(); }
await run('');
await run('?t=12:00');
await run('?t=06:35');
await run('?mode=day');
await b.close();
