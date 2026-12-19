'use strict';
const f=document.querySelector('form'),t=document.querySelector('#texte'),button=f.querySelector('button'),err=document.querySelector('#error');
const key=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
t.oninput=()=>{document.querySelector('#count').textContent=t.value.length+' / 500'};
f.onsubmit=async e=>{
 e.preventDefault();button.disabled=true;err.textContent='';
 try{
  const response=await fetch('/reponse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t.value.trim(),id:location.pathname.slice(1),ok:document.querySelector('#ok').checked,key}),signal:AbortSignal.timeout(9000)});
  const data=await response.json();
  if(!response.ok){err.textContent=data.msg||'Vérifiez votre texte.';return}
  f.reset();f.hidden=true;document.querySelector('#thanks').hidden=false;
 }catch{err.textContent='Vérifiez votre connexion au Wi-Fi et réessayez.'}
 finally{button.disabled=false}
};
window.addEventListener('pagehide',()=>f.reset());
