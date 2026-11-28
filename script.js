const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let S={cats:[],items:[]},cat='Lahat',edit=false,dirty=false,focusIt=null,ask=false,busy=false,setupMode=false,st='',sha=null,timer=null;
const GK='aiza_gh_v1';
const mon=v=>v==null||v===''?null:typeof v==='number'?'₱'+v.toLocaleString('en-PH',{minimumFractionDigits:v%1?2:0}):'₱'+String(v).replace(/ *\/ */g,' / ₱');
const cell=(c,l,v)=>{const d=el('div',c);d.appendChild(el('small',0,l));const m=mon(v);d.appendChild(el('b',m?'':'na',m||'—'));return d};
function view(it){const r=el('div','item'),l=el('div'),p=el('div','p');
l.appendChild(el('div','n',it.n));if(it.t)l.appendChild(el('div','nt',it.t));
p.append(cell('w','Wholesale',it.w),cell('r','Retail',it.r));
r.append(l,p);return r}
const mark=()=>{dirty=true;adm();queue()};
function fld(it,k,ph,cls){const i=el('input','e '+(cls||''));i.placeholder=ph;i.value=it[k]==null?'':it[k];
i.oninput=()=>{const v=i.value.trim();it[k]=(k==='n'||k==='t')?v:v===''?null:isNaN(v)?v:Number(v);mark()};return i}
function lab(t,i){const l=el('label',0,t);l.appendChild(i);return l}
function arm(txt,fn){const b=el('button','mini',txt);let a=0;
b.onclick=()=>{if(!a){a=1;b.textContent='Sigurado ka ba?';b.classList.add('arm');setTimeout(()=>{a=0;b.textContent=txt;b.classList.remove('arm')},3000)}else fn()};return b}
function editRow(it){const r=el('div','item ed'),n=fld(it,'n','Pangalan ng product');
r.append(n,fld(it,'t','Note (optional)','nt-in'));
const g=el('div','nums');g.append(lab('Wholesale',fld(it,'w','—')),lab('Retail',fld(it,'r','—')));
const s=el('select','e');S.cats.forEach(c=>{const o=el('option',0,c);o.value=c;if(c===it.c)o.selected=true;s.appendChild(o)});
s.onchange=()=>{it.c=s.value;mark();draw()};g.appendChild(lab('Category',s));
r.append(g,arm('Burahin ang product',()=>{S.items=S.items.filter(x=>x!==it);mark();draw()}));
if(it===focusIt){focusIt=null;setTimeout(()=>{n.focus();n.scrollIntoView({block:'center'})},0)}
return r}
function ren(o,n){if(!n||n===o||S.cats.includes(n)){draw();return}
S.cats=S.cats.map(c=>c===o?n:c);S.items.forEach(i=>{if(i.c===o)i.c=n});if(cat===o)cat=n;mark();draw()}
function draw(){if(setupMode)return setupUI();
const q=$('q').value.trim().toLowerCase(),L=$('list'),ch=$('chips');L.replaceChildren();ch.replaceChildren();
['Lahat',...S.cats].forEach(c=>{const b=el('button','chip'+(c===cat?' on':''),c);b.onclick=()=>{cat=c;draw()};ch.appendChild(b)});
let any=false;
S.cats.filter(c=>cat==='Lahat'||c===cat).forEach(c=>{
const its=S.items.filter(i=>i.c===c&&(i.n+' '+c).toLowerCase().includes(q));
if(!its.length&&!(edit&&!q))return;any=true;
const h=el('div','hd');
if(edit){const i=el('input','h2in');i.value=c;i.onchange=()=>ren(c,i.value.trim());h.appendChild(i);
const bx=el('div'),ad=el('button','mini','+ Product');
ad.onclick=()=>{const it={c,n:'',w:null,r:null,t:''};S.items.unshift(it);focusIt=it;mark();draw()};
bx.appendChild(ad);
if(!S.items.some(x=>x.c===c))bx.appendChild(arm('Burahin ang category',()=>{S.cats=S.cats.filter(x=>x!==c);mark();draw()}));
h.appendChild(bx)}else h.appendChild(el('h2',0,c));
L.appendChild(h);its.forEach(i=>L.appendChild(edit?editRow(i):view(i)))});
if(edit&&cat==='Lahat'){const a=el('div','addcat'),i=el('input','e'),b=el('button','mini','+ Add category');i.placeholder='Bagong category';
b.onclick=()=>{const v=i.value.trim();if(v&&!S.cats.includes(v)){S.cats.push(v);mark();draw()}};a.append(i,b);L.appendChild(a)}
if(!any&&!edit)L.appendChild(el('div','empty','Walang nahanap'))}
const PW={s:'e400770b6e0205de14758261b4f69adf',h:'1e56663fda5ac9e29d2e21761d4d51854287418ccb74ef47b4abe12ee13cb9b4',n:200000};
const hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function chk(p){try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
const salt=new Uint8Array(PW.s.match(/../g).map(x=>parseInt(x,16)));
return hx(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:PW.n},k,256))===PW.h}catch(e){return false}}

const cfgGet=()=>{try{return JSON.parse(localStorage.getItem(GK))}catch(e){return null}};
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
const url=c=>'https://api.github.com/repos/'+c.repo+'/contents/data.json';
const hdr=c=>({Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'});
async function ghGet(c){const r=await fetch(url(c)+'?ref='+encodeURIComponent(c.branch)+'&t='+Date.now(),{headers:hdr(c)});
if(!r.ok)throw new Error(r.status);const j=await r.json();sha=j.sha;return JSON.parse(unb(j.content))}
async function ghPut(c,out,retry){
const r=await fetch(url(c),{method:'PUT',headers:{...hdr(c),'Content-Type':'application/json'},body:JSON.stringify({message:'Update prices',content:b64(JSON.stringify(out,null,1)),sha,branch:c.branch})});
if((r.status===409||r.status===422)&&!retry){const g=await fetch(url(c)+'?ref='+encodeURIComponent(c.branch)+'&t='+Date.now(),{headers:hdr(c)});sha=(await g.json()).sha;return ghPut(c,out,1)}
if(!r.ok)throw new Error(r.status);sha=(await r.json()).content.sha}
function queue(){st='Saving…';adm();clearTimeout(timer);timer=setTimeout(flush,1200)}
async function flush(){const c=cfgGet();if(!c)return;busy=true;
try{await ghPut(c,{cats:S.cats,items:S.items.filter(i=>i.n)});dirty=false;st='Saved'}catch(e){st='Hindi na-save ('+e.message+')'}
busy=false;adm()}
async function done(){clearTimeout(timer);if(dirty)await flush();if(dirty)return;edit=false;st='';draw();adm()}
function setupUI(){const L=$('list');L.replaceChildren();
const g=location.hostname.endsWith('.github.io')?location.hostname.split('.')[0]+'/'+(location.pathname.split('/')[1]||location.hostname):'';
L.appendChild(el('h2',0,'Connect to GitHub'));
L.appendChild(el('div','nt','Isang beses lang ito. Ang token ay mase-save sa browser na ito lang, hindi sa website.'));
const r=el('input','e'),br=el('input','e'),t=el('input','e');r.placeholder='owner/repo';r.value=g;br.placeholder='branch';br.value='main';t.placeholder='GitHub token';t.type='password';
const m=el('div','nt'),ok=el('button','pri','Connect'),x=el('button',0,'Cancel');
ok.onclick=async()=>{const c={repo:r.value.trim(),branch:br.value.trim()||'main',token:t.value.trim()};
try{S=await ghGet(c);localStorage.setItem(GK,JSON.stringify(c));setupMode=false;edit=true;draw();adm()}catch(e){m.textContent='Hindi maka-connect ('+e.message+'). Check ang repo at token.'}};
x.onclick=()=>{setupMode=false;boot()};
const row=el('div','nums');row.append(ok,x);
L.append(lab('Repo',r),lab('Branch',br),lab('Token',t),row,m)}
function adm(){const a=$('adm');a.replaceChildren();if(st)a.appendChild(el('span','nt',st));
if(!edit){if(ask){const p=el('input','e');p.type='password';p.placeholder='Password';p.style.width='130px';const g=el('button','pri','OK');
const go=async()=>{if(!await chk(p.value)){p.value='';p.placeholder='Maling password';p.focus();return}
ask=false;const c=cfgGet();if(!c){setupMode=true;draw();adm();return}
try{S=await ghGet(c);st=''}catch(e){st='Hindi ma-load ('+e.message+')'}edit=true;draw();adm()};
g.onclick=go;p.onkeydown=e=>{if(e.key==='Enter')go()};const x=el('button',0,'✕');x.onclick=()=>{ask=false;adm()};a.append(p,g,x);setTimeout(()=>p.focus(),0);return}
return}
const d=el('button','pri','Done');d.disabled=busy;d.onclick=done;
const s=el('button',0,'⚙');s.title='GitHub settings';s.onclick=()=>{localStorage.removeItem(GK);setupMode=true;draw();adm()};a.append(d,s)}
let etag=null;
const repoGuess=()=>{const h=location.hostname;return h.endsWith('.github.io')?h.split('.')[0]+'/'+(location.pathname.split('/')[1]||h):''};
async function boot(){
const rp=repoGuess();let d=null;
if(rp){try{const r=await fetch('https://api.github.com/repos/'+rp+'/contents/data.json',{headers:{Accept:'application/vnd.github.raw+json',...(etag?{'If-None-Match':etag}:{})}});
if(r.status===304)return;if(r.ok){etag=r.headers.get('ETag');d=await r.json()}}catch(e){}}
if(!d){try{d=await(await fetch('data.json?t='+Date.now())).json()}catch(e){}}
if(!d){if(!S.items.length)$('list').replaceChildren(el('div','empty','Hindi ma-load ang data.json.'));return}
if(edit||dirty||setupMode)return;
S=d;draw()}
setInterval(()=>{if(!edit&&!setupMode&&!ask&&!document.hidden)boot()},20000);
$('q').oninput=draw;boot();adm();
const AK='1257283819';
function chkHash(){if(location.hash==='#'+AK){history.replaceState(null,'',location.pathname+location.search);if(!edit){ask=true;adm()}}}
chkHash();addEventListener('hashchange',chkHash);
