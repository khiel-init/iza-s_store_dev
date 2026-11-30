'use strict';
const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// Keep in sync with tools/check-data.js.
const SMALL=new Set(['at','ng','sa','and','of','or','choco']);
const titleCase=s=>s.trim().split(/\s+/).map((w,i)=>i&&SMALL.has(w.toLowerCase())?w.toLowerCase():w.replace(/\p{L}/u,c=>c.toUpperCase())).join(' ');
const cleanName=s=>s.replace(/\s+/g,' ').trim();
let S={cats:[],items:[]},cat='All',missingOnly=false,edit=false,dirty=false,busy=false,st='',sha=null,timer=null,etag=null,last='',tt,ver=0,q=Promise.resolve(),base='';
const GK='aiza_gh_v1',dg=$('dg'),missingBtn=$('missingPriceBtn');
const sig=d=>JSON.stringify(d);
const mon=v=>v==null||v===''?null:typeof v==='number'?'₱'+v.toLocaleString('en-PH',{minimumFractionDigits:v%1?2:0}):/^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)+$/.test(String(v).trim())?'₱'+String(v).trim().replace(/\s*\/\s*/g,' / ₱'):String(v);
const num=v=>{
v=String(v).trim();if(v==='')return null;
if(/^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)+$/.test(v))return v;
if(v[0]==='₱')v=v.slice(1).trim();
if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(v))return NaN;
const n=Number(v.replace(/,/g,''));return Number.isFinite(n)?n:NaN};
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- dialog helper ---------- */
function dlg(title,fields,okTxt,onOk,danger){
if(dg.open)dg.close();dg.replaceChildren();
const f=el('form'),ins={},msg=el('div','err');f.append(el('h3',0,title));
fields.forEach(x=>{if(x.p){f.append(el('p',0,x.p));return}
const l=el('label',0,x.l);let i;
if(x.opts){i=el('select');x.opts.forEach(o=>{const op=el('option',0,o);op.value=o;i.append(op)})}
else{i=el('input');i.type=x.type||'text';i.placeholder=x.ph||'';if(x.im)i.inputMode=x.im}
i.value=x.v==null?'':x.v;i.autocomplete='off';ins[x.k]=i;l.append(i);f.append(l)});
const row=el('div','btns'),no=el('button','btn','Cancel'),ok=el('button','btn '+(danger?'danger':'pri'),okTxt);
no.type='button';no.onclick=()=>dg.close();row.append(no,ok);f.append(msg,row);
f.onsubmit=async e=>{e.preventDefault();ok.disabled=true;const r=await onOk(ins);
if(!f.isConnected)return;ok.disabled=false;if(r)msg.textContent=r;else dg.close()};
dg.append(f);dg.showModal();
if(!danger){const a=f.querySelector('input,select');if(a)a.focus()}}
dg.onclick=e=>{if(e.target===dg)dg.close()};
const confirmDlg=(m,fn)=>dlg('Are you sure?',[{p:m}],'Delete',()=>{fn()},1);

/* ---------- list ---------- */
const price=(c,l,v)=>{const d=el('div','pr '+c),m=mon(v);d.append(el('small',0,l),el('b',m?'':'na',m||'—'));return d};
const missingPrice=i=>i.w==null||i.w===''||i.r==null||i.r==='';
function card(it){const c=el('article','card'),t=el('div');t.append(el('div','n',it.n));if(it.t)t.append(el('div','nt',it.t));
const p=el('div','pp');p.append(price('w','Wholesale',it.w),price('r','Retail',it.r));c.append(t,p);
if(edit){const a=el('div','acts'),e=el('button','mini','Edit'),d=el('button','mini dl','Delete');
e.onclick=()=>prodDlg(it);
d.onclick=()=>confirmDlg('Delete “'+it.n+'”?',()=>{S.items=S.items.filter(x=>x!==it);mark();draw();toast('Product deleted')});
a.append(e,d);c.append(a)}
return c}
const words=t=>(String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]);
const ALIAS={
// Add search synonyms here as query: replacement entries; aliases are OR alternatives.
coffee:'kape',yosi:'sigarilyo','cooking oil':'mantika','corned beef':'corn beef',kornbeef:'corn beef'
};
const hit=(i,c,qw,mode)=>{
const h=i.n+' '+(i.t||'')+' '+c+' '+(i.a||''),w=words(h),compact=h.toLowerCase().replace(/\s+/g,'');
if(!qw.length)return true;
const aliases=Object.entries(ALIAS).map(([from,to])=>({from:words(from),to:words(to)})),variants=[qw];
aliases.filter(a=>a.from.length>1).forEach(a=>{for(let n=0;n<=qw.length-a.from.length;n++)if(a.from.every((x,j)=>qw[n+j]===x))variants.push([...qw.slice(0,n),...a.to,...qw.slice(n+a.from.length)])});
// Compact matching handles joined/split phrases, not incidental substrings inside a word.
const compactMatch=(needle,tokens)=>{
const start=compact.indexOf(needle);if(start<0)return false;if(tokens.length>1)return true;
let pos=0;for(const x of h.toLowerCase()){if(/\s/.test(x)){if(pos>start&&pos<start+needle.length)return true}else pos++}return false
};
const choices=[];
variants.forEach(v=>{
let sets=[[]];
v.forEach(x=>{
const alts=[[x]];aliases.filter(a=>a.from.length===1&&a.from[0]===x).forEach(a=>alts.push(a.to));
const next=[];sets.forEach(s=>alts.forEach(a=>next.push([...s,...a])));sets=next});
choices.push(...sets)});
return choices.some(v=>{
const exact=v.every(x=>w.includes(x));
if(mode==='exact')return exact;
const spaced=compactMatch(v.join(''),v);
return mode==='compact'?exact||spaced:v.every(x=>w.some(y=>y.startsWith(x)))||spaced
})
};
function draw(keep){
const q=$('q').value.trim().toLowerCase(),qw=words(q),L=$('list'),fr=document.createDocumentFragment();
if(cat!=='All'&&!S.cats.includes(cat))cat='All';
const search=(terms,mode)=>S.items.filter(i=>(!missingOnly||missingPrice(i))&&hit(i,i.c,terms,mode));
// Prefer whole-word hits to keep established query results stable; use prefixes if none exist.
let found=search(qw,'exact');
if(found.length)found=[...new Set([...found,...search(qw,'compact')])];
else found=search(qw,'prefix');
if(!found.length&&qw.length){const v=vocab(),fixed=qw.map(x=>snap(x,v));if(fixed.some((x,n)=>x!==qw[n]))found=search(fixed,'prefix')}
let any=false;
S.cats.filter(c=>q||cat==='All'||c===cat).forEach(c=>{
const its=found.filter(i=>i.c===c);
if(!its.length&&!(edit&&!q&&!missingOnly))return;any=true;
const s=el('section','cs'),h=el('div','hd'),t=el('h2',0,c);t.append(el('span','ct',its.length));h.append(t);
if(edit&&!q){const b=el('div','acts'),r=el('button','mini','Rename'),d=el('button','mini dl','Delete');
r.onclick=()=>catDlg(c);
d.onclick=()=>{const n=S.items.filter(i=>i.c===c).length;
confirmDlg('Delete the category “'+c+'”'+(n?' and its '+n+(n===1?' product?':' products?'):'?'),()=>{S.cats=S.cats.filter(x=>x!==c);S.items=S.items.filter(i=>i.c!==c);mark();draw();toast('Category deleted')})};
b.append(r,d);h.append(b)}
s.append(h);
if(!its.length)s.append(el('div','empty sm','No products here yet. Tap “+ Add product” to add one.'));
else{const g=el('div','grid');its.forEach(i=>g.append(card(i)));s.append(g)}
fr.append(s)});
L.replaceChildren(fr);
if(!any)L.append(el('div','empty',q?'No results for “'+$('q').value.trim()+'”. Try a different word.':missingOnly?'No products with missing prices.':'No products yet.'));
const missingCount=S.items.filter(missingPrice).length;
missingBtn.textContent='Missing price ('+missingCount+')';missingBtn.setAttribute('aria-pressed',String(missingOnly));
if(keep)return;
const cf=document.createDocumentFragment();
['All',...S.cats].forEach(c=>{const b=el('button','chip'+(c===cat?' on':''),c);b.onclick=()=>{cat=c;draw();const o=document.querySelector('.chip.on');if(o)o.scrollIntoView({inline:'center',block:'nearest'})};cf.append(b)});
$('chips').setAttribute('aria-label','Categories');
$('chips').replaceChildren(cf);
$('sub').textContent=S.items.length?S.items.length+' products in '+S.cats.length+' categories':'Wholesale and retail prices';
const tl=$('tools');tl.replaceChildren();tl.hidden=!edit;
if(edit){const a=el('button','btn pri','+ Add product'),b=el('button','btn','+ Add category');
a.onclick=()=>prodDlg();b.onclick=()=>catDlg();tl.append(a,b)}}
missingBtn.title='Show products missing a wholesale or retail price';
missingBtn.onclick=()=>{missingOnly=!missingOnly;draw()};

/* ---------- add / edit forms ---------- */
function prodDlg(it){
if(!S.cats.length){toast('Please add a category first');return catDlg()}
const isNew=!it;
dlg(isNew?'Add product':'Edit product',[
{k:'n',l:'Name',v:it&&it.n,ph:'e.g. Nescafe Classic 25g'},
{k:'c',l:'Category',opts:S.cats,v:it?it.c:(cat!=='All'?cat:S.cats[0])},
{k:'w',l:'Wholesale (per pack/box)',v:it&&it.w,ph:'e.g. 120',im:'decimal'},
{k:'r',l:'Retail (per piece)',v:it&&it.r,ph:'e.g. 6',im:'decimal'},
{k:'t',l:'Note (optional)',v:it&&it.t}],isNew?'Add product':'Save',I=>{
const n=cleanName(I.n.value);if(!n)return 'Please enter a product name.';
const c=I.c.value,w=num(I.w.value),r=num(I.r.value);
if(Number.isNaN(w)||Number.isNaN(r))return 'Enter a valid price (numbers only).';
if([w,r].some(x=>typeof x==='number'&&x<0))return 'Prices can’t be negative.';
if(S.items.some(x=>x!==it&&x.c===c&&cleanName(x.n).toLowerCase()===n.toLowerCase()))return 'This product already exists in this category.';
const v={c,n,w,r,t:cleanName(I.t.value)};
if(isNew){S.items.unshift(v);if(cat!=='All')cat=c}else Object.assign(it,v);
mark();draw();toast(isNew?'Product added':'Product updated')})}
function catDlg(old){
dlg(old?'Rename category':'Add category',[{k:'n',l:'Category name',v:old,ph:'e.g. Drinks'}],old?'Save':'Add category',I=>{
if(!I.n.value.trim())return 'Please enter a category name.';
const n=titleCase(I.n.value);
if(S.cats.some(c=>c!==old&&c.toLowerCase()===n.toLowerCase()))return 'This category already exists.';
if(old){if(n===old)return;S.cats=S.cats.map(c=>c===old?n:c);S.items.forEach(i=>{if(i.c===old)i.c=n});if(cat===old)cat=n}
else{S.cats.push(n);cat=n}
mark();draw();toast(old?'Category renamed':'Category added')})}

/* ---------- admin: password + GitHub save ---------- */
const PW={s:'b1f060423ed48d7bf40a5a6ac539469f',h:'562e229d5b2a608400f5d51c6f5a216a0458cb0616bb6a2cc26f1044330e05ce',n:200000};
const hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function chk(p){try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
const salt=new Uint8Array(PW.s.match(/../g).map(x=>parseInt(x,16)));
return hx(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:PW.n},k,256))===PW.h}catch(e){return false}}
const cfgGet=()=>{try{return JSON.parse(localStorage.getItem(GK))}catch(e){return null}};
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
const url=c=>'https://api.github.com/repos/'+c.repo+'/contents/data.json';
const hdr=c=>({Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'});
async function ghGet(c){const r=await fetch(url(c)+'?ref='+encodeURIComponent(c.branch)+'&t='+Date.now(),{headers:hdr(c)});
if(!r.ok)throw new Error(r.status);const j=await r.json();sha=j.sha;const d=JSON.parse(unb(j.content));
if(!Array.isArray(d.cats)||!Array.isArray(d.items))throw new Error('data.json');base=norm(d);return d}
const norm=d=>sig({cats:d.cats,items:d.items});
async function ghPut(c,out,retry){
const r=await fetch(url(c),{method:'PUT',headers:{...hdr(c),'Content-Type':'application/json'},body:JSON.stringify({message:'Update prices',content:b64(JSON.stringify(out,null,1)),sha,branch:c.branch})});
if((r.status===409||r.status===422)&&!retry){
const g=await fetch(url(c)+'?ref='+encodeURIComponent(c.branch)+'&t='+Date.now(),{headers:hdr(c)});
if(!g.ok)throw new Error(g.status);
const j=await g.json();
// Someone else changed data.json since we loaded it: don't overwrite their changes.
let remote;try{remote=JSON.parse(unb(j.content))}catch(e){throw new Error('data.json')}
if(norm(remote)!==base)throw new Error('conflict');
sha=j.sha;return ghPut(c,out,1)}
if(!r.ok)throw new Error(r.status);sha=(await r.json()).content.sha;base=norm(out)}
const mark=()=>{dirty=true;ver++;st='Saving…';adm();clearTimeout(timer);timer=setTimeout(flush,1200)};
// Saves run one at a time; edits made during a save keep dirty=true and are saved right after.
const flush=()=>q=q.then(run);
async function run(){
if(!dirty)return;const c=cfgGet();
if(!c){st='Not connected to GitHub';adm();return}
const v=ver,out={cats:S.cats,items:S.items.filter(i=>i.n)};busy=true;adm();
try{await ghPut(c,out);last=sig(out);if(v===ver){dirty=false;st='Saved'}}
catch(e){st=e.message==='conflict'?'Changed on another device — reload to get the latest':'Couldn’t save ('+e.message+')'}
busy=false;adm()}
async function done(){clearTimeout(timer);if(dirty)await flush();if(dirty)return;edit=false;st='';draw();adm();toast('Editing finished')}
function adm(){const a=$('adm');a.replaceChildren();if(!edit)return;
a.append(el('span','st',st||'Edit mode'));
const d=el('button','btn pri','Done'),s=el('button','btn','⚙');d.disabled=busy;d.onclick=done;
s.title='GitHub settings';s.setAttribute('aria-label','GitHub settings');s.onclick=connect;a.append(d,s)}
const rp=(()=>{const h=location.hostname;return h.endsWith('.github.io')?h.split('.')[0]+'/'+(location.pathname.split('/')[1]||h):''})();
function connect(){const c=cfgGet()||{};
dlg('Connect to GitHub',[{p:'You only need to do this once. The token is saved in this browser only, not on the website.'},
{k:'r',l:'Repo',ph:'owner/repo',v:c.repo||rp},{k:'b',l:'Branch',ph:'main',v:c.branch||'main'},{k:'t',l:'GitHub token',type:'password'}],'Connect',async I=>{
const n={repo:I.r.value.trim(),branch:I.b.value.trim()||'main',token:I.t.value.trim()};
if(!/^[^/\s]+\/[^/\s]+$/.test(n.repo))return 'Enter the repo as owner/repo.';
if(!n.token)return 'Enter your GitHub token.';
try{S=await ghGet(n)}catch(e){return 'Couldn’t connect ('+e.message+'). Check the repo, branch and token.'}
localStorage.setItem(GK,JSON.stringify(n));edit=true;last=sig(S);draw();adm()})}
function login(){
dlg('Admin access',[{k:'p',l:'Secret key',type:'password'}],'Enter',async I=>{
if(!await chk(I.p.value))return 'Incorrect secret key.';
const c=cfgGet();if(!c){connect();return}
try{S=await ghGet(c);last=sig(S);st=''}catch(e){st='Couldn’t load ('+e.message+')'}
edit=true;draw();adm()})}

/* ---------- load + refresh ---------- */
function apply(d){if(!d||!Array.isArray(d.items)||!Array.isArray(d.cats)||edit||dirty||dg.open)return;
const s=sig(d);if(s===last)return;last=s;S=d;draw()}
async function boot(){
if(!last){try{apply(await(await fetch('data.json',{cache:'no-cache'})).json())}catch(e){if(!last)$('list').replaceChildren(el('div','empty','Couldn’t load the price list. Please try refreshing the page.'))}}
if(rp){try{const r=await fetch('https://api.github.com/repos/'+rp+'/contents/data.json',{headers:{Accept:'application/vnd.github.raw+json',...(etag?{'If-None-Match':etag}:{})}});
if(r.ok){etag=r.headers.get('ETag');apply(await r.json())}}catch(e){}}}
let qt;$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>draw(1),100)};

/* ---------- voice search ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,mic=$('mic'),PH=$('q').placeholder;
const lev=(a,b)=>{const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};
const vocab=()=>{const v=new Set();S.items.forEach(i=>words(i.n+' '+(i.t||'')+' '+i.c).forEach(w=>v.add(w)));S.cats.forEach(c=>words(c).forEach(w=>v.add(w)));return v};
const ky=w=>w.replace(/ph/g,'f').replace(/ck/g,'k').replace(/[cq]/g,'k').replace(/x/g,'ks').replace(/z/g,'s').replace(/(.)\1+/g,'$1');
const snap=(w,v)=>{if(v.has(w)||w.length<3||/\d/.test(w))return w;const lim=w.length<=4?1:2,kw=ky(w);let b=w,bd=lim+1;v.forEach(x=>{if(Math.abs(x.length-w.length)>lim)return;const d=Math.min(lev(w,x),lev(kw,ky(x)));if(d<bd){bd=d;b=x}});return b};
const pick=(alts,v)=>{let best=[],bs=-1;alts.forEach((t,k)=>{const w=words(t),n=w.filter(x=>v.has(x)).length,s=w.length?n/w.length*100+n-k*.5:-1;if(s>bs){bs=s;best=w}});return best.map(w=>snap(w,v)).join(' ')};
let rec=null;
function voice(){
if(rec){try{rec.stop()}catch(e){}return}
const r=new SR();rec=r;r.lang='en-PH';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
r.onstart=()=>{$('q').value='';draw(1);mic.classList.add('on');mic.setAttribute('aria-label','Stop listening');$('q').placeholder='Listening…'};
r.onresult=e=>{const res=e.results[e.results.length-1];
if(res.isFinal){const alts=Array.from(res).map(a=>a.transcript);$('q').value=pick(alts,vocab())||alts[0].trim()}
else $('q').value=res[0].transcript;
draw(1)};
r.onerror=e=>{const m={'not-allowed':'Microphone access is blocked. Please allow it in your browser settings.','service-not-allowed':'Microphone access is blocked. Please allow it in your browser settings.','no-speech':'I didn’t hear anything. Tap the mic and try again.','audio-capture':'No microphone found.','network':'Voice search needs an internet connection.'}[e.error];if(m)toast(m)};
r.onend=()=>{rec=null;mic.classList.remove('on');mic.setAttribute('aria-label','Search by voice');$('q').placeholder=PH};
try{r.start()}catch(e){rec=null}}
if(SR)mic.onclick=voice;else mic.hidden=true;
let taps=0,tapT;
$('ttl').onclick=()=>{if(edit||dg.open)return;taps++;clearTimeout(tapT);tapT=setTimeout(()=>taps=0,2000);if(taps>=10){taps=0;clearTimeout(tapT);login()}};
setInterval(()=>{if(!edit&&!dg.open&&!document.hidden)boot()},60000);
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
boot();
  
