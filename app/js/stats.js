/* Compteurs anonymes : seulement des nombres (ouvertures, inscriptions, activations). Jamais de nom, ni d'établissement, ni de code appareil.
   Adresse de la base dans auteur.js (compteur). Vide : rien n'est envoyé. */
window.STAT=(()=>{const B=(AUTEUR.compteur||'').replace(/\/+$/,''),K='gelab-stat';let d={};try{d=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}d.f??={};d.p??={};d.a??=[];
const ok=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}},jour=()=>{const n=new Date();return[n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
let t=0,occ=false;async function envoi(){if(!B||occ)return;for(const a of[...d.a])try{const r=await fetch(`${B}/avis/${a.id}.json`,{method:'PUT',body:JSON.stringify({n:a.n,t:a.t,le:{'.sv':'timestamp'}})});if(r.ok||r.status<500){d.a=d.a.filter(x=>x!==a);ok()}}catch(e){break}if(occ||!Object.keys(d.p).length)return;occ=true;const q=Object.fromEntries(Object.entries(d.p).slice(0,15).map(([k,n])=>[k,Math.min(n,20)]));
 try{const r=await fetch(B+'/c.json',{method:'PATCH',keepalive:true,body:JSON.stringify(Object.fromEntries(Object.entries(q).map(([k,n])=>[k,{'.sv':{increment:n}}])))});if(r.ok){for(const k in q)if((d.p[k]-=q[k])<=0)delete d.p[k];ok()}}catch(e){}occ=false}
const plus=k=>{if(!B)return;d.p[k]=(d.p[k]||0)+1;ok();clearTimeout(t);t=setTimeout(envoi,1200)},une=(f,k)=>{if(!B||d.f[f])return;d.f[f]=1;plus(k)};
const pf=window.Ge?'android':/Windows/.test(navigator.userAgent)&&window.__ida?'windows':window.GELAB_WEB?(/iPhone|iPad/.test(navigator.userAgent)?'ios':'web'):'navigateur';une('inst','inst/'+pf);une('v'+APPLI.version,'vers/'+APPLI.version.replace(/\./g,'-'));
const present=()=>{const j=jour();if(d.j!==j){d.j=j;ok();plus('jour/'+j)}};present();document.addEventListener('visibilitychange',()=>{if(!document.hidden){present();envoi()}});addEventListener('online',envoi);setTimeout(envoi,1500);
const avis=async(n,t)=>{d.a.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),n,t:t.slice(0,600)});if(d.a.length>5)d.a.shift();ok();await envoi();return!d.a.length};
return{plus,une,jour,avis,actif:!!B}})();
