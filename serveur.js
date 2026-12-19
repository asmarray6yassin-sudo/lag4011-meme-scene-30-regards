'use strict';
const http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {randomBytes}=require('node:crypto');
const QR=require('./vendor/QRCode');
const {vide,ajouter}=require('./analyse');
const port=Number(process.env.PORT||4011), local=process.argv.includes('--local');
const cle=()=>randomBytes(4).toString('hex');
const interfaces=()=>Object.entries(os.networkInterfaces()).flatMap(([name,list])=>list.filter(x=>x.family==='IPv4'&&!x.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>({name,ip:x.address}))).sort((a,b)=>Number(/wi-?fi|sans fil/i.test(b.name))-Number(/wi-?fi|sans fil/i.test(a.name)));
function links(){
 const all=local?[]:interfaces(); all.push({name:'Ce PC uniquement',ip:'127.0.0.1'});
 return all.map(x=>({...x,url:'http://'+x.ip+':'+port+'/'+id}));
}
let id=cle(),open=true,stats=vide(),ids=new Set();
function reset(active){stats=vide();ids.clear();open=active;id=cle()}
let expiry;
function refresh(){
 clearTimeout(expiry); expiry=setTimeout(()=>reset(false),45*60000);expiry.unref();
}
const exemple=vide();
[
 'La jeune femme lève la main et le regarde.',
 'Je vois une horloge, un tableau et une tasse sur la table.',
 'Elle sourit et salue son ami avec joie.',
 'La fille semble en colère et lui demande de rester.',
 'Un étudiant est assis et un autre est debout. Ils se regardent.',
 'Il y a un sac et un ordinateur.',
 'Elle paraît inquiète. Elle veut aider son ami.',
 'Je vois une main devant la porte.'
].forEach(s=>ajouter(exemple,s));
function qr(url){
 const code=new QR(-1,0);code.addData(url);code.make();
 const size=code.getModuleCount()+8;let p='';
 code.modules.forEach((row,y)=>row.forEach((v,x)=>{if(v)p+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+p+'"/></svg>';
}
const files={};
for(const name of ['form.html','animation.html','animation.js','style.css','form.js','scene.png']){
 files[name]=fs.readFileSync(path.join(__dirname,'public',name));
}
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png'};
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'");
 const send=(status,body,type='application/json; charset=utf-8')=>{
   res.writeHead(status,{'Content-Type':type});res.end(type.startsWith('application/json')?JSON.stringify(body):body);
 };
 const page=name=>send(200,files[name],types[name.split('.').pop()]);
 try{
 const host=req.headers.host;
 const admin=req.socket.remoteAddress==='127.0.0.1'&&['127.0.0.1:'+port,'localhost:'+port].includes(host);
 if(!admin && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(req.socket.remoteAddress))return send(403,{});
 if(!admin && !links().some(x=>x.ip!== '127.0.0.1' && host===x.ip+':'+port))return send(403,{});
 const {pathname:p,searchParams:q}=new URL(req.url,'http://127.0.0.1');
 if(req.method==='GET'){
   if(p==='/favicon.ico')return send(204,'','text/plain');
   if(p==='/'+id)return page('form.html');
   if(p==='/style.css'||p==='/form.js'||p==='/scene.png')return page(p.slice(1));
   if(admin){
     if(p==='/'||p==='/animation')return page('animation.html');
     if(p==='/animation.js')return page('animation.js');
     if(p==='/etat')return send(200,{links:links(),stats,exemple,id,open});
     if(p==='/qr'){
       const item=links().find(x=>x.ip===q.get('ip'));
       if(item)return send(200,qr(item.url),'image/svg+xml');
     }
   }
   return send(404,'Lien indisponible. Scannez le code QR actuel.','text/plain; charset=utf-8');
 }
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json') return send(403,{});
 let data='',bytes=0;
 for await (const chunk of req){bytes+=chunk.length;if(bytes>4096)return send(413,{});data+=chunk.toString('latin1')}
 const b=JSON.parse(Buffer.from(data,'latin1').toString('utf8'));
 if(b?.id!==id)return send(410,{msg:'Séance terminée. Vérifiez le code QR.'});
 if(admin&&p==='/gestion'){
    if(b.action==='effacer')reset(false);
    else if(b.action==='ouvrir'){open=true; refresh()}
    else if(b.action==='fermer')open=false;
    else return send(400,{});
    return send(200,{ok:true});
 }
 if(p==='/reponse'){
    if(!open)return send(409,{msg:'La collecte est fermée.'});
    if(!b.ok||typeof b.text!=='string'||b.text.trim().length<5||b.text.length>500||typeof b.key!=='string'||!/^\w{12,40}$/.test(b.key))return send(400,{msg:'Vérifiez le texte et votre accord.'});
    if(ids.has(b.key))return send(200,{ok:true});
    if(stats.n>=200)return send(409,{msg:'La séance est complète.'});
    ajouter(stats,b.text);ids.add(b.key);refresh();return send(200,{ok:true});
 }
 return send(404,{});
 }catch{if(!res.headersSent)send(400,{msg:'Envoi non valide.'})}
});
server.requestTimeout=10000;
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port occupé. Fermez le premier serveur ou changez PORT.':'Démarrage impossible. '+err.code);process.exitCode=1});
server.listen(port,local?'127.0.0.1':'0.0.0.0',()=>{
 console.log('Animation sur ce PC : http://127.0.0.1:'+port+'/animation');
 console.log('Gardez cette fenêtre ouverte. Arrêt : Ctrl+C.');
 if(!local&&links().length===1)console.log('Aucune adresse de réseau privé détectée. Connectez le PC au Wi-Fi.');
 if(process.platform==='win32'&&process.argv.includes('--ouvrir')){
   const url='http://127.0.0.1:'+port+'/animation';
   require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},error=>{
     if(error)console.log('Ouvrez '+url+' dans votre navigateur.');
   });
 }
 refresh();
});
