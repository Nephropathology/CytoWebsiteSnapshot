import puppeteer from 'puppeteer';
const b=await puppeteer.launch({headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const pg=await b.newPage(); await pg.setViewport({width:1440,height:900,deviceScaleFactor:1});
let setOv=0; await pg.evaluateOnNewDocument(()=>{ window.__ovCalls=0; });
await pg.goto('http://localhost:8123/cytoled-site/dist/index.html',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
// sample over 3s idle (no interaction)
const samples=await pg.evaluate(async()=>{
  const out=[]; const scene=document.querySelector('.hero-scene');
  for(let i=0;i<24;i++){ const theme=document.querySelector('.cds--white')?'white':(document.querySelector('.cds--g100')?'g100':'?');
    const acc=scene?getComputedStyle(scene).getPropertyValue('--haccent').trim():''; 
    const sl=document.querySelector('.circ-ctl input[type=range]'); const sv=sl?sl.value:'';
    out.push(theme+'|'+acc+'|'+sv); await new Promise(r=>setTimeout(r,130)); }
  return out;
});
// count distinct theme + distinct accent
const themes=new Set(samples.map(s=>s.split('|')[0]));
const accs=new Set(samples.map(s=>s.split('|')[1]));
const svs=new Set(samples.map(s=>s.split('|')[2]));
console.log('distinct themes:',[...themes],' distinct accents:',accs.size,' distinct sliderVals:',[...svs]);
console.log('first 10 samples:'); samples.slice(0,10).forEach(s=>console.log('  '+s));
await b.close();
