// labo minimal : sert un dossier du jeu, ouvre Chrome, expose une page
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright-core');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
exports.ouvre=async(dir,{w=1280,h=640,init}={})=>{
 const s=http.createServer((q,r)=>{const p=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0);
 const port=await new Promise(r=>s.on('listening',()=>r(s.address().port)));
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--js-flags=--expose-gc','--enable-precise-memory-info']});
 const pg=await b.newPage({viewport:{width:w,height:h}});const err=[];
 pg.setDefaultTimeout(240000);
 pg.on('pageerror',e=>err.push('PAGE '+e.stack.slice(0,400)));pg.on('console',m=>{if(process.env.JRN&&/aeroport|quartier|assise/.test(m.text()))process.stdout.write('JRN '+m.text().slice(0,1400)+'\n');if(m.type()==='error')err.push('CONS '+m.text().slice(0,300))});
 await pg.addInitScript(()=>{const r=Math.random;window.__r=r;let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};window.__rs=v=>{a=v}});
 if(init)await pg.addInitScript(typeof init==="string"?{content:init}:init);
 await pg.goto(`http://127.0.0.1:${port}/index.html`,{waitUntil:'commit'});
 try{await pg.waitForFunction(()=>window.__ldh&&document.getElementById('bNew')&&!document.getElementById('bNew').disabled,null,{timeout:90000})}catch(e){console.log('ECHEC',err.slice(0,8).join('\n'));await b.close();process.exit(2)}
 return{pg,b,err,ferme:async()=>{await b.close();s.close()}}};
