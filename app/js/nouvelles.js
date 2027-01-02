/* Annonces et mises à jour envoyées par l'auteur, et codes annulés. Lecture seule ; hors ligne, on garde la dernière réponse reçue. */
window.NOUV=(()=>{const B=(AUTEUR.compteur||'').replace(/\/+$/,''),K='gelab-info',$=i=>document.getElementById(i);let d={};try{d=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const ok=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}},cmp=(a,b)=>{const x=String(a).split('.'),y=String(b).split('.');for(let i=0;i<3;i++){const q=(+x[i]||0)-(+y[i]||0);if(q)return q}return 0},annules=()=>Object.keys(d.i?.annules||{});
function montre(){const z=$('nvb'),a=d.i?.annonce,maj=a&&a.v&&cmp(a.v,APPLI.version)>0,voir=a&&a.t!==undefined&&(maj?!(d.tard>Date.now()):!a.v&&d.lu!==a.id);z.hidden=!voir;if(!voir)return;
 const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e},t=el('div','act'),b=el('div','ctc');t.append(el('b','',maj?`Nouvelle version ${a.v}`:'Nouveau message'),el('span','',String(a.t).slice(0,400)));
 if(/^https:\/\//.test(a.l||'')){const l=el('a','lb s',maj?'Télécharger':'Ouvrir');l.href=a.l;l.target='_blank';l.rel='noopener';b.append(l)}const f=el('button','lb',maj?'Plus tard':'Fermer');f.type='button';f.onclick=()=>{if(maj)d.tard=Date.now()+864e5;else d.lu=a.id;ok();montre()};b.append(f);z.replaceChildren(t,b);try{window.Ge?.vu?.(String(a.id))}catch(e){}}
let der=0;async function lire(){if(!B||Date.now()-der<6e4)return;der=Date.now();try{const r=await fetch(B+'/info.json',{cache:'no-store'});if(!r.ok)return;const av=annules().join();d.i=await r.json()||{};ok();montre();if(annules().join()!==av)ACCES.recharge(annules())}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lire()});addEventListener('online',lire);setTimeout(()=>{montre();lire()},400);
/* sur Android : le téléphone vérifie deux fois par jour, même si l'application est fermée */
const veille=()=>{if(B&&window.Ge?.veille)try{Ge.veille(B)}catch(e){}};
return{get annules(){return annules()},lire,montre,veille}})();
