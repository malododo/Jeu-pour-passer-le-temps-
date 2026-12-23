/* ui14.src.css -> ui14.css : préfixe tout, force tout, et rend les tailles de texte réglables */
const fs=require('fs');module.exports=(src,out)=>{let s=fs.readFileSync(src,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
const P='#gd#gd#gd ',dec=b=>b.split(/;(?![^(]*\))/).map(d=>d.trim()).filter(Boolean).map(d=>{if(d.startsWith('--'))return d;d=d.replace(/^font-size:([\d.]+)px$/,(m,n)=>+n>=11&&+n<=17?'font-size:calc('+n+'px*var(--tx,1))':m);return d+'!important'}).join(';'),
bloc=t=>t.replace(/([^{}]+)\{([^{}]*)\}/g,(m,sel,b)=>sel.trim().split(/,(?![^(]*\))/).map(q=>P+q.trim()).join(',')+'{'+dec(b)+'}\n');
let r='',m;const re=/@media[^{]+\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g;let i=0;while(m=re.exec(s)){r+=bloc(s.slice(i,m.index))+m[0].slice(0,m[0].indexOf('{')+1)+bloc(m[1])+'}\n';i=m.index+m[0].length}r+=bloc(s.slice(i));
r+='#gd#gd#gd#gd#gd#gd [hidden]{display:none!important}\n@keyframes fo15{0%{opacity:1}40%{opacity:1}100%{opacity:0}}\n@keyframes lo14{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}\n';
const F=(n,w,f,st)=>"@font-face{font-family:'"+n+"';font-weight:"+w+";font-style:"+(st||'normal')+";font-display:swap;src:url(polices/"+f+".woff) format('woff')}\n";
r=F('Fira Sans',400,'fira400')+F('Fira Sans',600,'fira600')+F('Fira Sans',700,'fira700')+F('Montserrat',800,'mont800')+F('Lora',400,'lora400')+F('Lora',700,'lora700')+F('Lora',600,'lora600i','italic')+r;fs.writeFileSync(out,r)};
