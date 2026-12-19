'use strict';
const el=id=>document.getElementById(id);
let data,view='collect',end=0,lastStats='',lastLinks='',busy=false;
const unit=n=>n===1?'1 réponse':n+' réponses';
function show(v){
 view=v;
 el('join').hidden=v!=='collect';el('board').hidden=v==='collect';el('tools').hidden=v==='demo';
 ['collect','show','demo'].forEach(k=>el(k).classList.toggle('on',k===v));
 lastStats='';paint();
}
for(const v of ['collect','show','demo'])el(v).onclick=()=>show(v);
el('scene').onclick=()=>{el('photo').hidden=false;el('photo').focus()};
el('photo').onclick=()=>{el('photo').hidden=true;show('collect')};
document.addEventListener('keydown',e=>{if(!el('photo').hidden&&['Escape','Enter',' ','ArrowRight'].includes(e.key))el('photo').click()});
el('timer').onclick=()=>{end=end?0:Date.now()+120000;el('timer').textContent=end?'Réinitialiser':'Lancer les 2 minutes';tick()};
function tick(){const t=Math.max(0,Math.ceil((end-Date.now())/1000));el('time').textContent=end?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):''}
setInterval(tick,250);
const rank=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
function node(tag,text,cls){const e=document.createElement(tag); e.textContent=text||''; if(cls)e.className=cls;return e}
function plot(id,labels,values,n,top){
 const box=el(id);box.replaceChildren();
 labels.forEach((name,i)=>{
   const row=node('div','','row'),title=node('div','','line');
   title.append(node('span',name),node('b',String(values[i])));
   const meter=node('div','','bar'),fill=node('div','','fill c'+i);
   fill.style.width=(100*values[i]/(n||1))+'%';meter.append(fill);
   row.append(title,meter);
   if(top)row.append(node('small',rank(top[i]).slice(0,3).map(([k,c])=>k+' ('+c+')').join(', ')||(i===4?'Aucun mot du lexique':i===3?'Égalité en tête':' ')));
   box.append(row);
 });
}
function changeIP(){
 const entry=data.links.find(x=>x.ip===el('ip').value)||data.links[0];
 el('address').textContent=entry.url;el('qr').src='/qr?ip='+entry.ip+'&s='+data.id;
 el('lan').hidden=entry.ip!=='127.0.0.1';el('manual').href='/'+data.id;
}
el('ip').onchange=changeIP;
function paint(){
 if(!data)return;
 const l=JSON.stringify(data.links);
 if(l!==lastLinks){
   lastLinks=l;const sel=el('ip'),before=sel.value;
   sel.replaceChildren(...data.links.map(x=>new Option(x.name+' ('+x.ip+')',x.ip)));
   if(data.links.some(x=>x.ip===before))sel.value=before;
   changeIP();
 }
 const s=view==='demo'?data.exemple:data.stats;
 const stamp=JSON.stringify([view,s,data.open]);
 if(stamp===lastStats)return;
 lastStats=stamp;
 el('counter').textContent=unit(data.stats.n)+(data.open?' reçue'+(data.stats.n===1?'':'s'):' au total');
 el('state').textContent=data.open?'Collecte ouverte':'Collecte fermée';
 el('toggle').textContent=data.open?'Fermer la collecte':'Ouvrir la collecte';
 el('manual').hidden=!data.open;
 if(view==='collect')return;
 el('title').textContent=view==='demo'?'Exemple fictif':data.open?'Réponses en direct':'Résultats de la classe';
 el('total').textContent=unit(s.n);el('title').classList.toggle('fictif',view==='demo');
 plot('families',s.noms,s.classes,s.n,s.parClasse);
 plot('tone',s.tons,s.valences,s.n);
 const words=el('keywords'); words.replaceChildren();
 for(const [k,c] of rank(s.mots).slice(0,8)){
  const span=node('span',k+' ');span.append(node('b',String(c)));words.append(span);
 }
 if(!words.childElementCount)words.textContent=s.n?'Aucun terme reconnu.':'En attente de descriptions.';
}
async function get(){
 if(busy)return;
 busy=true;
 try{
   const r=await fetch('/etat',{cache:'no-store',signal:AbortSignal.timeout(4000)});
   if(!r.ok)throw Error(); const next=await r.json();
   if(data && data.id!==next.id){end=0;el('timer').textContent='Lancer les 2 minutes'}
   data=next;el('offline').hidden=true;paint();
 }catch{el('offline').hidden=false}finally{busy=false}
}
async function act(action){
 if(!data)return;
 try{
 const r=await fetch('/gestion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:data.id,action})});
 if(!r.ok)throw Error();await get();
 }catch{el('offline').hidden=false}
}
el('toggle').onclick=()=>act(data?.open?'fermer':'ouvrir');
el('clear').onclick=async()=>{if(confirm('Effacer tous les décomptes et fermer cette séance ? Le lien changera.')){await act('effacer');show('collect')}};
show('collect');get();setInterval(get,1000);
