'use strict';
const $=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let S={cats:[],items:[]},cat='Lahat',edit=false,dirty=false,busy=false,st='',sha=null,timer=null,etag=null,last='',tt;
const GK='aiza_gh_v1',dg=$('dg');
const sig=d=>JSON.stringify(d);
const mon=v=>v==null||v===''?null:typeof v==='number'?'₱'+v.toLocaleString('en-PH',{minimumFractionDigits:v%1?2:0}):'₱'+String(v).replace(/ *\/ */g,' / ₱');
const num=v=>{v=String(v).trim();return v===''?null:isNaN(v)?v:Number(v)};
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
const confirmDlg=(m,fn)=>dlg('Sigurado ka ba?',[{p:m}],'Burahin',()=>{fn()},1);

/* ---------- list ---------- */
const price=(c,l,v)=>{const d=el('div','pr '+c),m=mon(v);d.append(el('small',0,l),el('b',m?'':'na',m||'—'));return d};
function card(it){const c=el('article','card'),t=el('div');t.append(el('div','n',it.n));if(it.t)t.append(el('div','nt',it.t));
const p=el('div','pp');p.append(price('w','Wholesale',it.w),price('r','Retail',it.r));c.append(t,p);
if(edit){const a=el('div','acts'),e=el('button','mini','I-edit'),d=el('button','mini dl','Burahin');
e.onclick=()=>prodDlg(it);
d.onclick=()=>confirmDlg('Burahin ang “'+it.n+'”?',()=>{S.items=S.items.filter(x=>x!==it);mark();draw();toast('Nabura ang product')});
a.append(e,d);c.append(a)}
return c}
function draw(keep){
const q=$('q').value.trim().toLowerCase(),L=$('list'),fr=document.createDocumentFragment();
if(cat!=='Lahat'&&!S.cats.includes(cat))cat='Lahat';
let any=false;
S.cats.filter(c=>q||cat==='Lahat'||c===cat).forEach(c=>{
const its=S.items.filter(i=>i.c===c&&(!q||(i.n+' '+(i.t||'')+' '+c).toLowerCase().includes(q)));
if(!its.length&&!(edit&&!q))return;any=true;
const s=el('section','cs'),h=el('div','hd'),t=el('h2',0,c);t.append(el('span','ct',its.length));h.append(t);
if(edit&&!q){const b=el('div','acts'),r=el('button','mini','Rename'),d=el('button','mini dl','Burahin');
r.onclick=()=>catDlg(c);
d.onclick=()=>{const n=S.items.filter(i=>i.c===c).length;
confirmDlg('Burahin ang category na “'+c+'”'+(n?' at ang '+n+' product dito?':'?'),()=>{S.cats=S.cats.filter(x=>x!==c);S.items=S.items.filter(i=>i.c!==c);mark();draw();toast('Nabura ang category')})};
b.append(r,d);h.append(b)}
s.append(h);
if(!its.length)s.append(el('div','empty sm','Wala pang product dito. I-tap ang “+ Add product”.'));
else{const g=el('div','grid');its.forEach(i=>g.append(card(i)));s.append(g)}
fr.append(s)});
L.replaceChildren(fr);
if(!any)L.append(el('div','empty',q?'Walang nahanap para sa “'+$('q').value.trim()+'”. Subukan ang ibang salita.':'Wala pang product.'));
if(keep)return;
const cf=document.createDocumentFragment();
['Lahat',...S.cats].forEach(c=>{const b=el('button','chip'+(c===cat?' on':''),c);b.onclick=()=>{cat=c;draw();const o=document.querySelector('.chip.on');if(o)o.scrollIntoView({inline:'center',block:'nearest'})};cf.append(b)});
$('chips').replaceChildren(cf);
$('sub').textContent=S.items.length?S.items.length+' products sa '+S.cats.length+' categories':'Price list: wholesale at retail';
const tl=$('tools');tl.replaceChildren();tl.hidden=!edit;
if(edit){const a=el('button','btn pri','+ Add product'),b=el('button','btn','+ Add category');
a.onclick=()=>prodDlg();b.onclick=()=>catDlg();tl.append(a,b)}}

/* ---------- add / edit forms ---------- */
function prodDlg(it){
if(!S.cats.length){toast('Mag-add muna ng category');return catDlg()}
const isNew=!it;
dlg(isNew?'Add product':'I-edit ang product',[
{k:'n',l:'Pangalan',v:it&&it.n,ph:'hal. Nescafe Classic 25g'},
{k:'c',l:'Category',opts:S.cats,v:it?it.c:(cat!=='Lahat'?cat:S.cats[0])},
{k:'w',l:'Wholesale (kada pack/box)',v:it&&it.w,ph:'hal. 120',im:'decimal'},
{k:'r',l:'Retail (kada piraso)',v:it&&it.r,ph:'hal. 6',im:'decimal'},
{k:'t',l:'Note (optional)',v:it&&it.t}],isNew?'Add product':'Save',I=>{
const n=I.n.value.trim();if(!n)return 'Lagyan ng pangalan ang product.';
const c=I.c.value,w=num(I.w.value),r=num(I.r.value);
if([w,r].some(x=>typeof x==='number'&&x<0))return 'Hindi puwedeng negatibo ang presyo.';
if(S.items.some(x=>x!==it&&x.c===c&&x.n.toLowerCase()===n.toLowerCase()))return 'Nasa category na ito na ang product.';
const v={c,n,w,r,t:I.t.value.trim()};
if(isNew){S.items.unshift(v);if(cat!=='Lahat')cat=c}else Object.assign(it,v);
mark();draw();toast(isNew?'Naidagdag ang product':'Na-update ang product')})}
function catDlg(old){
dlg(old?'Rename category':'Add category',[{k:'n',l:'Pangalan ng category',v:old,ph:'hal. Inumin'}],old?'Save':'Add category',I=>{
const n=I.n.value.trim();if(!n)return 'Lagyan ng pangalan ang category.';
if(S.cats.some(c=>c!==old&&c.toLowerCase()===n.toLowerCase()))return 'Mayroon nang ganitong category.';
if(old){if(n===old)return;S.cats=S.cats.map(c=>c===old?n:c);S.items.forEach(i=>{if(i.c===old)i.c=n});if(cat===old)cat=n}
else{S.cats.push(n);cat=n}
mark();draw();toast(old?'Na-rename ang category':'Naidagdag ang category')})}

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
if(!Array.isArray(d.cats)||!Array.isArray(d.items))throw new Error('data.json');return d}
async function ghPut(c,out,retry){
const r=await fetch(url(c),{method:'PUT',headers:{...hdr(c),'Content-Type':'application/json'},body:JSON.stringify({message:'Update prices',content:b64(JSON.stringify(out,null,1)),sha,branch:c.branch})});
if((r.status===409||r.status===422)&&!retry){const g=await fetch(url(c)+'?ref='+encodeURIComponent(c.branch)+'&t='+Date.now(),{headers:hdr(c)});sha=(await g.json()).sha;return ghPut(c,out,1)}
if(!r.ok)throw new Error(r.status);sha=(await r.json()).content.sha}
const mark=()=>{dirty=true;st='Saving…';adm();clearTimeout(timer);timer=setTimeout(flush,1200)};
async function flush(){const c=cfgGet();if(!c)return;busy=true;adm();
const out={cats:S.cats,items:S.items.filter(i=>i.n)};
try{await ghPut(c,out);dirty=false;st='Saved';last=sig(out)}catch(e){st='Hindi na-save ('+e.message+')'}
busy=false;adm()}
async function done(){clearTimeout(timer);if(dirty)await flush();if(dirty)return;edit=false;st='';draw();adm();toast('Tapos na ang pag-edit')}
function adm(){const a=$('adm');a.replaceChildren();if(!edit)return;
a.append(el('span','st',st||'Edit mode'));
const d=el('button','btn pri','Done'),s=el('button','btn','⚙');d.disabled=busy;d.onclick=done;
s.title='GitHub settings';s.setAttribute('aria-label','GitHub settings');s.onclick=connect;a.append(d,s)}
const rp=(()=>{const h=location.hostname;return h.endsWith('.github.io')?h.split('.')[0]+'/'+(location.pathname.split('/')[1]||h):''})();
function connect(){const c=cfgGet()||{};
dlg('Connect to GitHub',[{p:'Isang beses lang ito. Ang token ay mase-save sa browser na ito lang, hindi sa website.'},
{k:'r',l:'Repo',ph:'owner/repo',v:c.repo||rp},{k:'b',l:'Branch',ph:'main',v:c.branch||'main'},{k:'t',l:'GitHub token',type:'password'}],'Connect',async I=>{
const n={repo:I.r.value.trim(),branch:I.b.value.trim()||'main',token:I.t.value.trim()};
if(!/^[^/\s]+\/[^/\s]+$/.test(n.repo))return 'Ilagay ang repo bilang owner/repo.';
if(!n.token)return 'Ilagay ang GitHub token.';
try{S=await ghGet(n)}catch(e){return 'Hindi maka-connect ('+e.message+'). Check ang repo, branch at token.'}
localStorage.setItem(GK,JSON.stringify(n));edit=true;last=sig(S);draw();adm()})}
function login(){
dlg('Admin access',[{k:'p',l:'Secret key',type:'password'}],'Enter',async I=>{
if(!await chk(I.p.value))return 'Maling secret key.';
const c=cfgGet();if(!c){connect();return}
try{S=await ghGet(c);last=sig(S);st=''}catch(e){st='Hindi ma-load ('+e.message+')'}
edit=true;draw();adm()})}

/* ---------- load + refresh ---------- */
function apply(d){if(!d||!Array.isArray(d.items)||!Array.isArray(d.cats)||edit||dirty||dg.open)return;
const s=sig(d);if(s===last)return;last=s;S=d;draw()}
async function boot(){
if(!last){try{apply(await(await fetch('data.json',{cache:'no-cache'})).json())}catch(e){if(!last)$('list').replaceChildren(el('div','empty','Hindi ma-load ang price list. Subukang i-refresh.'))}}
if(rp){try{const r=await fetch('https://api.github.com/repos/'+rp+'/contents/data.json',{headers:{Accept:'application/vnd.github.raw+json',...(etag?{'If-None-Match':etag}:{})}});
if(r.ok){etag=r.headers.get('ETag');apply(await r.json())}}catch(e){}}}
let qt;$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>draw(1),100)};
$('adl').onclick=login;
setInterval(()=>{if(!edit&&!dg.open&&!document.hidden)boot()},60000);
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
const AK='1257283819';
function chkHash(){if(location.hash==='#'+AK){history.replaceState(null,'',location.pathname+location.search);if(!edit)login()}}
boot();chkHash();addEventListener('hashchange',chkHash);
