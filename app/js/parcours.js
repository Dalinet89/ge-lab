/* Tableau de bord, liste des leçons et page de leçon. Contenu : lecons.js. */
{
const $=i=>document.getElementById(i),el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e},LC=window.LECONS,VD=new Set(window.VIDEOS||[]);
const HY={'3eme':'3e','Bac':'4e'},LV={'3eme':'3e année','Bac':'4e année'},AC=Object.fromEntries(ACTS.map(a=>[a.id,a])),hid=i=>i.toLowerCase().replace(/_/g,'-'),pl=(n,t)=>`${n} ${t}${n>1?'s':''}`;
const no=l=>{const n=l.id.split('-')[1];return n.length>1?n[0]+'.'+n[1]:n},ico=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),u=document.createElementNS('http://www.w3.org/2000/svg','use');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+k);s.append(u);return s};
const SV=(()=>{let d={};try{d=JSON.parse(localStorage.getItem('gelab-parcours')||'{}')}catch(e){}d.f??={};d.q??={};d.h??={};d.last??='';return{d,ok(){try{localStorage.setItem('gelab-parcours',JSON.stringify(d))}catch(e){}},relit(){try{Object.assign(d,JSON.parse(localStorage.getItem('gelab-parcours')||'{}'))}catch(e){}}}})();
/* étapes d'une leçon : situation, chaque activité, résumé, questions */
const ets=l=>['s',...l.act.map(a=>'a'+a[0]),'r','q'].map(k=>l.id+':'+k),fait=l=>ets(l).filter(k=>k.endsWith(':q')?SV.d.q[l.id]!==undefined:SV.d.f[k]).length;
const vids=l=>[l.sit[3],...l.act.flatMap(a=>(a[3]?.v||[]).map(v=>v[0])),...(l.plus||[]).map(p=>p[0])].filter(v=>VD.has(v)),sims=l=>l.act.filter(a=>a[3]?.s).length;
const de=l=>LC.filter(x=>x.y===l),barre=(n,t,lab)=>{const b=el('div','pgb');b.setAttribute('role','progressbar');b.setAttribute('aria-valuemin',0);b.setAttribute('aria-valuemax',t);b.setAttribute('aria-valuenow',n);b.setAttribute('aria-label',lab);const i=el('i');i.style.width=100*n/t+'%';b.append(i);return b};
let L=null,org='';
/* ---------- cours et expériences ---------- */
const CV=y=>COURS.filter(c=>c.y.includes(y)),oc=(c,y)=>(y?[y]:c.y).some(y=>ACCES.voit(y)&&ACCES.ouvert({id:'',y}));
const cartes=(L,y)=>{const G=el('div','cx');for(const c of L){const a=el('a','cy'),i=el('img'),d=el('div'),h=el('b','',c.t),ok=oc(c,y);a.href=c.h;i.src=`img/c/${c.id}.jpg`;i.alt='';i.loading='lazy';
  if(!ok){if(c.libre)h.append(el('span','grt','en partie gratuit'));else{const k=el('span','cad');k.append(ico('cad'));k.title='Avec un code';h.append(k)}}
  d.append(h,el('p','',c.d));a.append(i,d);G.append(a)}return G};
/* ---------- tableau de bord ---------- */
function bord(){
  for(const[i,y]of[['b3','3eme'],['b4','Bac']]){const T=de(y),n=T.reduce((s,l)=>s+fait(l),0),t=T.reduce((s,l)=>s+ets(l).length,0),v=new Set(T.flatMap(vids)).size,s=T.reduce((q,l)=>q+sims(l),0);
    $(i).replaceChildren(el('p','bi',[pl(T.length,'leçon'),pl(s,'simulation'),v?pl(v,'vidéo'):''].filter(Boolean).join(', ')),barre(n,t,'Progression en '+LV[y]),el('p','bp',n?`${pl(n,'étape')} sur ${t}`:'Pas encore commencé'))}
  const l=LC.find(l=>l.id===SV.d.last&&ACCES.voit(l.y));$('brp').hidden=!l;
  const E=COURS.filter(c=>c.y.some(ACCES.voit));$('bce').hidden=!E.length;$('bcl').replaceChildren(...['Bac','3eme'].filter(ACCES.voit).map(y=>{const z=el('div','bcy'),h=el('div','bch'),a=el('a','',`Voir les ${CV(y).length}`);a.href=`#${HY[y]}-cours`;h.append(el('h3','',LV[y]),a);const c=cartes(CV(y),y);c.classList.add('fil');c.tabIndex=0;c.setAttribute('role','region');c.setAttribute('aria-label','Cours, '+LV[y]);z.append(h,c);return z}));
  if(l){$('brp').href='#lecon/'+l.id;$('brp').replaceChildren(el('span','','Reprendre'),el('b','',`${LV[l.y]}, leçon ${no(l)} : ${l.t}`),el('span','bn',`${fait(l)} / ${ets(l).length}`),ico('next'))}
}
/* ---------- leçons d'une année ---------- */
function annee(y,c){
  $('lyt').textContent=LV[y];for(const[i,s,t]of[['lyc','-cours',CV(y).length+' cours interactif'+(CV(y).length>1?'s':'')],['lyo','',pl(de(y).length,'leçon')]]){const a=$(i);a.href='#'+HY[y]+s;a.lastChild.textContent=t;if(!!c===!!s)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  $('lya').href=`#${HY[y]}-activites`;const M=$('lym');M.replaceChildren();if(c){M.append(el('p','cin','Changez un réglage : la figure, les courbes et les équations suivent.'),cartes(CV(y),y));return}let th='',G=null;
  for(const l of de(y)){if(l.th!==th){M.append(el('h2','',th=l.th));M.append(G=el('div','lg'))}
    const a=el('a','lk'),d=el('div'),n=fait(l),t=ets(l).length,s=sims(l),v=vids(l).length,q=SV.d.q[l.id];a.href='#lecon/'+l.id;
    d.append(el('b','',l.t),el('small','',[pl(l.act.length,/^Projet/.test(l.act[0][0])?'projet':'activité'),s?pl(s,'simulation'):'',l.lab?'laboratoire':'',v?pl(v,'vidéo'):''].filter(Boolean).join(', ')),barre(n,t,'Progression'));
    const og=ACCES.ouvert(l);if(!og){const c=el('span','cad');c.append(ico('cad'));c.title='Avec un code';d.firstChild.append(c)}else if(!ACCES.licence?.ok)d.firstChild.append(el('span','grt','Gratuit'));a.append(el('span','ln',no(l)),d,el('span','lq'+(n===t?' ok':''),n===t?'Terminée':q!==undefined?`Quiz ${q} / ${l.qz.length}`:n?`${n} / ${t}`:''));G.append(a)}
}
/* ---------- une leçon ---------- */
const coche=(k,t)=>{const b=el('button','ck');b.type='button';const m=()=>{const o=!!SV.d.f[k];b.setAttribute('aria-pressed',o);b.replaceChildren(el('i','',o?'✓':''),el('span','',t))};b.dataset.k=k;b.onclick=()=>{SV.d.f[k]?delete SV.d.f[k]:SV.d.f[k]=1;SV.ok();m();sommaire()};m();return b};
const marque=k=>{if(!SV.d.f[k]){SV.d.f[k]=1;SV.ok()}};
const lien=(h,c,i,t)=>{const a=el('a','lb '+c);a.href=h;a.append(ico(i),t);return a},bv=(v,t,k,rep)=>{const b=el('button','lb v');b.type='button';b.append(ico('play'),t);b.onclick=()=>film(v,b.dataset.nom||t,k,rep);return b};
const vig=(v,t,k,rep)=>{const b=el('button','vg');b.type='button';const i=el('img');i.src=`img/v/${v}.jpg`;i.alt='';i.loading='lazy';const s=el('span','vp');s.append(ico('play'));b.append(i,s);b.setAttribute('aria-label','Voir la vidéo : '+t);b.onclick=()=>film(v,t,k,rep);return b};
const sec=(n,id,t,s)=>{const e=el('section','ls');e.id='l-'+id;const h=el('h2');h.append(el('span','nb',n),t);e.append(h);if(s)e.append(el('p','lsx',s));return e};
function sommaire(){const n=fait(L),t=ets(L).length;$('lpg').replaceChildren(barre(n,t,'Progression de la leçon'),el('p','',`${n} / ${t} étapes`));
  const F=k=>!!SV.d.f[L.id+':'+k],o={s:F('s'),a:L.act.every(a=>F('a'+a[0])),r:F('r'),q:SV.d.q[L.id]!==undefined};for(const a of $('lso').children)a.classList.toggle('ok',!!o[a.dataset.k])}
function lecon(l){
  L=l;SV.d.last=l.id;SV.ok();$('let').textContent=l.t;$('lem').textContent=`${LV[l.y]}, ${l.th.toLowerCase().replace(/^(thème \d+) : .*/,'$1')}, leçon ${no(l)}`;$('leb').href='#'+HY[l.y];
  const Y=de(l.y),i=Y.indexOf(l);for(const[b,j]of[['lep',i-1],['len',i+1]]){$(b).style.visibility=Y[j]?'':'hidden';if(Y[j]){$(b).href='#lecon/'+Y[j].id;$(b).title=Y[j].t}}
  const M=$('lec');M.replaceChildren();const[p,tx,q,fv]=l.sit,k=x=>l.id+':'+x;let e,d;
  /* 1 */ e=sec(1,'s','Je découvre','La situation déclenchante, page '+p+' du manuel.');d=el('div','sit');const z=el('div'),J=window.SIT?.[l.id];
  if(J){const b=el('button','vg jeu');b.type='button';const g=el('img');g.src=`img/s/${l.id}.jpg`;g.alt='';const s=el('span','jb');s.append(ico('play'),el('b','',J.n));b.append(g,s);b.setAttribute('aria-label','Vivre la situation : '+J.n);b.onclick=()=>jouer(l);d.append(b)}else if(VD.has(fv))d.append(vig(fv,'Situation déclenchante',k('s')));
  z.append(el('p','',tx),el('p','qst',q));if(J){const w=el('div','ab');const b=el('button','lb s','Vivre la situation');b.type='button';b.onclick=()=>jouer(l);w.append(b);if(VD.has(fv))w.append(bv(fv,'Voir le film',k('s')));z.append(w,el('p','hyp'))}else z.append(coche(k('s'),'J’ai compris le problème'));d.append(z);e.append(d);M.append(e);
  /* 2 */ const pr=/^Projet/.test(l.act[0][0]);e=sec(2,'a',pr?'Je mène un projet':'Je fais les activités','Dans l’ordre du manuel.');if(l.lab){const a=el('a','labo');a.href='#moteur/1';a.append(ico('reset'),el('b','','Laboratoire moteur triphasé'),el('span','','7 bancs interactifs'));e.append(a)}for(const c of COURS)if(c.lecon.includes(l.id)){const a=el('a','labo');a.href=c.h;a.append(ico('reset'),el('b','','Cours et expériences : '+c.t.toLowerCase()),el('span','','Tableau de bord interactif'));e.append(a)}
  for(const[n,pg,t,o={}]of l.act){const r=el('div','ar'),w=el('div','aw'),b=el('div','ab'),im=o.s?'thumbs/'+o.s+'.jpg':(o.v||[]).some(v=>VD.has(v[0]))?`img/v/${o.v[0][0]}.jpg`:'';
    if(im){const a=el(o.s?'a':'span','ai');if(o.s){a.href='#'+hid(o.s);a.tabIndex=-1;a.setAttribute('aria-hidden','true')}const g=el('img');g.src=im;g.alt='';g.loading='lazy';a.append(g);r.append(a)}
    w.append(el('small','',`${typeof n==='number'||/^\d/.test(n)?'Activité '+n:n}, page ${pg}`),el('h3','',t));
    if(o.s)b.append(lien('#'+hid(o.s),'s','reset','Simulation'));for(const[x,y]of o.lab||[])b.append(lien('#moteur/'+x,'s','reset',o.lab.length>1?y:'Laboratoire'));
    const C=window.CORR?.[o.s];if(C){const V=C.livre||[[pg]];V.forEach(([g],x)=>b.append(lien(`#${hid(o.s)}/corr${V.length>1?'/'+x:''}`,'c','book',V.length>1?`Correction page ${g}`:'Correction')))}
    const F=(o.v||[]).filter(v=>VD.has(v[0])),b2=F.length>1&&b.children.length>1?el('div','ab'):b;for(const[v,y]of F){const x=bv(v,F.length>1?'Vidéo : '+y:'Vidéo',k('a'+n));x.dataset.nom=y;b2.append(x)}
    if(b.children.length){w.append(b);if(b2!==b)w.append(b2)}else w.append(el('p','seul',pr?'Recherche en groupe, avec la fiche du manuel.':'À faire en classe, avec le manuel.'));r.append(w,coche(k('a'+n),'Fait'));e.append(r)}
  M.append(e);
  /* 3 */ e=sec(3,'r','Je retiens');d=el('ul','ret');for(const x of l.ret)d.append(el('li','',x));e.append(el('p','hyr'),d,coche(k('r'),'Je sais l’expliquer sans regarder'));M.append(e);
  /* 4 */ e=sec(4,'q','Je m’évalue');e.append(quiz(l));M.append(e);
  /* 5 */ const P=(l.plus||[]).filter(x=>VD.has(x[0]));if(P.length){e=sec(5,'p','Je vais plus loin','De courtes vidéos sur le même sujet.');d=el('div','pls');for(const[v,t,rep]of P){const c=el('div');c.append(vig(v,t,'',rep),el('b','',t));d.append(c)}e.append(d);M.append(e)}
  if(!ACCES.ouvert(l))for(const i of['l-a','l-p','l-q']){const s=$(i);if(!s)continue;s.classList.add('ferme');s.addEventListener('click',e=>{const b=e.target.closest('a,button');if(b&&!b.classList.contains('ck')&&!b.closest('.fer')){e.preventDefault();e.stopPropagation();ACCES.compte(l)}},true);if(i==='l-a'){const f=el('div','fer'),b=el('button','lb','J’ai un code'),c=ACCES.contact();b.onclick=()=>ACCES.compte(l);c.append(b);f.append(ico('cad'),el('p','','Les activités, les corrections et les vidéos de cette leçon s’ouvrent avec un code. Demandez-le en un geste.'),c);(s.querySelector('.lsx')||s.querySelector('h2')).after(f)}}
  const S=[['s','Je découvre'],['a',pr?'Je mène un projet':'Je fais les activités'],['r','Je retiens'],['q','Je m’évalue'],...(P.length?[['p','Je vais plus loin']]:[])];
  $('lso').replaceChildren(...S.map(([k,t],i)=>{const b=el('button');b.type='button';b.dataset.k=k;b.append(el('span','nb',i+1),t);b.onclick=()=>$('l-'+k).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});return b}));sommaire();hypo();
}
function hypo(){const G=window.SIT?.[L.id],i=SV.d.h[L.id],a=document.querySelector('#lec .hyp'),b=document.querySelector('#lec .hyr');if(!a)return;a.hidden=b.hidden=i===undefined;if(i===undefined)return;a.replaceChildren('Votre hypothèse : ',el('b','',G.h[i]));b.replaceChildren('Votre hypothèse de départ : ',el('b','',G.h[i]),i?' Elle n’est pas confirmée. À retenir : '+G.h[0].charAt(0).toLowerCase()+G.h[0].slice(1):' Elle est confirmée.')}
function jouer(l){SITU.joue(l.id,{q:l.sit[2],lue:()=>SV.d.h[l.id],note(i){SV.d.h[l.id]=i;SV.d.f[l.id+':s']=1;SV.ok();if(L===l){hypo();sommaire()}},suite(){$('l-a').scrollIntoView({block:'start'})}})}
function quiz(l){
  const D=el('div','qz'),Q=l.qz.map(q=>{const o=q[1].map((t,i)=>[t,i===q[2]]);for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return[q[0],o,q[3]]});let n=0,s=0;
  const der=()=>SV.d.q[l.id]!==undefined?`Meilleur score : ${SV.d.q[l.id]} sur ${Q.length}.`:'';
  const debut=()=>{n=s=0;const b=el('button','lb s','Commencer');b.onclick=()=>pose();D.replaceChildren(el('p','',`${Q.length} questions. ${der()}`),b)};
  const pose=()=>{const[t,O,ex]=Q[n],h=el('p','qn',`Question ${n+1} sur ${Q.length}`),H=el('h3','',t),G=el('div','qo'),R=el('div','qr');R.setAttribute('role','status');H.tabIndex=-1;
    for(const[x,ok]of O){const b=el('button','',x);b.type='button';b.onclick=()=>{if(ok)s++;[...G.children].forEach((c,i)=>{c.disabled=true;if(O[i][1])c.className='bon'});if(!ok)b.className='faux';
      const w=el('button','lb s',n<Q.length-1?'Question suivante':'Voir mon score');w.onclick=()=>{n++;n<Q.length?pose():fin()};R.append(el('p','',(ok?'Exact. ':'Non. ')+ex),w);w.focus({preventScroll:true})};G.append(b)}
    D.replaceChildren(h,H,G,R);if(n)H.focus({preventScroll:true})};
  const fin=()=>{SV.d.q[l.id]=Math.max(s,SV.d.q[l.id]??0);SV.ok();if(L===l)sommaire();const b=el('button','lb s','Recommencer');b.onclick=()=>{n=s=0;pose()};const P=el('p','qs');P.append(el('b','',`${s} / ${Q.length}`));
    D.replaceChildren(P,el('p','',s===Q.length?'Tout est juste. Vous pouvez passer à la leçon suivante.':s>=Q.length*.6?'Bon résultat. Relisez les explications des questions manquées.':'Reprenez « Je retiens », refaites une simulation, puis recommencez.'),b)};
  debut();return D}
/* ---------- vidéos ---------- */
const X=$('vd'),V=$('vdv');let vk='';
function film(v,t,k,rep){vk=k;$('vdt').textContent=t;$('vde').hidden=true;V.hidden=false;V.src=`videos/${v}.mp4`;V.poster=`img/v/${v}.jpg`;$('vdr').hidden=!rep;$('vdr').replaceChildren();if(rep){const b=el('button','lb s','Voir la réponse');b.onclick=()=>$('vdr').replaceChildren(el('p','',rep));$('vdr').append(b)}X.showModal();V.play().catch(()=>{})}
V.onerror=()=>{if(V.getAttribute('src')){V.hidden=true;$('vde').hidden=false}};V.onended=()=>{if(vk&&L){marque(vk);sommaire();const b=[...document.querySelectorAll('#lec .ck')].find(b=>b.dataset.k===vk);if(b){b.setAttribute('aria-pressed',true);b.firstChild.textContent='✓'}}};
X.onclose=()=>{V.pause();V.removeAttribute('src');V.load()};$('vdx').onclick=()=>X.close();X.onclick=e=>{if(e.target===X)X.close()};
/* ---------- adresses ---------- */
const POS={};let av='';
window.COURS_OUVERT=id=>oc(COURS.find(c=>c.id===id));
window.PARC={relit:SV.relit,bord,rafraichir(){if(!$('le').hidden&&L)lecon(L);else if(!$('ly').hidden)annee(/^#4e/.test(location.hash)?'Bac':'3eme',/-cours$/.test(location.hash))},get org(){return org},film,
  noter(h){org=h},garde(){if(av)POS[av]=scrollY},
  route(h){if(ACCES.cachee(h)){h='home';history.replaceState(null,'','#home')}const vr=ACCES.verrou(h);if(vr){h='lecon/'+vr.id;history.replaceState(null,'','#'+h);setTimeout(()=>ACCES.compte(vr))}if(X.open)X.close();if(SITU.ouvert)SITU.ferme();const y=/^3e(-cours)?$/.test(h)?'3eme':/^4e(-cours)?$/.test(h)?'Bac':'',l=h.startsWith('lecon/')&&LC.find(l=>l.id===h.slice(6)),b=!y&&!l&&(h===''||h==='home');$('an').hidden=!b;$('ly').hidden=!y;$('le').hidden=!l;av='';if(!y&&!l&&!b)return false;
    if(b){bord();document.title='GE Lab'}else if(y){annee(y,h.endsWith('-cours'));document.title='GE Lab : '+LV[y]}else{lecon(l);document.title=l.t}av=h;org=l?h:'';scrollTo(0,b?0:POS[h]||0);if(b)for(const k in POS)delete POS[k];return true},
  retour(){if(SITU.ouvert){SITU.ferme();return true}if(X.open){X.close();return true}if(!$('le').hidden){location.hash=HY[L.y];return true}if(!$('ly').hidden){location.hash='home';return true}return false}};
}
