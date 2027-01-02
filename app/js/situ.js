/* Moteur des situations déclenchantes : une scène dessinée, des commandes, puis la question et les hypothèses.
   Les scènes sont dans situations.js : SIT[leçon] = {n:titre, c:consigne, h:[3 hypothèses], go(S)}. */
window.SIT={};
window.SITU=(()=>{
const $=i=>document.getElementById(i),W=960,H=600,el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e};
let X,cv,c,raf=0,last=0,S=null,fini=null,ac=null,son=true;
/* ---------- dessin ---------- */
const D={W,H,BL:'#0b57b0',Y:'#ffc93c',N:'#14202c',V:'#1f9d55',R:'#d62839',G:'#8796a3',P:'#f3c9a0',
 r(x,y,w,h,q,f,s,l){c.beginPath();c.roundRect(x,y,w,h,q||0);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l||4;c.stroke()}},
 o(x,y,q,f,s,l){c.beginPath();c.arc(x,y,Math.max(0,q),0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l||4;c.stroke()}},
 l(p,s,l,f){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineCap=c.lineJoin='round';if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l||4;c.stroke()}},
 t(t,x,y,z,f,a,w){c.font=`${w||600} ${z||32}px Barlow,"Segoe UI",sans-serif`;c.fillStyle=f||'#14202c';c.textAlign=a||'center';c.textBaseline='middle';c.fillText(t,x,y)},
 e(t,x,y,z,f,b){c.font=`700 ${z||32}px Barlow,"Segoe UI",sans-serif`;const w=c.measureText(t).width+28;D.r(x-w/2,y-(z||32)*.72,w,(z||32)*1.44,8,b||'#0b57b0');D.t(t,x,y+1,z,f||'#fff','center',700)},
 g(x,y,q,col,a){const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=a??1;c.fillStyle=g;c.fillRect(x-q,y-q,2*q,2*q);c.globalAlpha=1},
 ecl(x,y,k){c.save();c.translate(x,y);c.scale(k,k);D.l([[6,-26],[-16,4],[-2,4],[-7,26],[16,-6],[2,-6]],'#14202c',4,'#ffc93c');c.restore()},
 rot(x,y,a,f){c.save();c.translate(x,y);c.rotate(a);f();c.restore()},
 a(v,f){c.save();c.globalAlpha=v;f();c.restore()},
 fond(a,b,y,s){const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,y);c.fillStyle=s;c.fillRect(0,y,W,H-y)},
 /* personnage debout ; (x,y) = pieds, k = taille */
 p(x,y,k,o={}){c.save();c.translate(x+(o.choc?Math.sin(S.t*70)*4:0),y);c.scale(k*(o.dos?-1:1),k);const m=o.m?Math.sin(S.t*9)*16:0,ch=o.ch||'#0b57b0',pa=o.pa||'#33475b',pe=o.pe||D.P;
  D.l([[-9,-70],[-9-m*.6,-34],[-9-m,-4]],pa,17);D.l([[9,-70],[9+m*.6,-34],[9+m,-4]],pa,17);D.r(-20-m,-9,24,10,5,'#14202c');D.r(-2+m,-9,24,10,5,'#14202c');
  D.r(-24,-138,48,74,16,ch);const b=o.b??-.2;D.l([[-19,-126],[-27,-100],[-25+m*.4,-76]],ch,13);D.o(-25+m*.4,-72,7,pe);const bx=19+Math.cos(b)*0+Math.sin(b+.35)*50,by=-126+Math.cos(b+.35)*50;D.l([[19,-126],[bx,by]],ch,13);D.o(bx+Math.sin(b+.35)*6,by+Math.cos(b+.35)*6,7,pe);
  D.r(-7,-150,14,16,4,pe);D.o(0,-172,27,pe);if(o.cha)o.cha();else{c.beginPath();c.arc(0,-177,28,Math.PI*1.02,Math.PI*1.98);c.fillStyle=o.ve||'#3a2618';c.fill();if(o.f){D.r(-29,-180,10,42,5,o.ve||'#3a2618');D.r(19,-180,10,42,5,o.ve||'#3a2618')}}
  D.o(-2,-170,3.2,'#14202c');D.o(15,-170,3.2,'#14202c');const h=o.h||'ok';c.beginPath();c.strokeStyle='#14202c';c.lineWidth=3;if(h==='ok')c.arc(6,-162,8,.3,2.8);else if(h==='non')c.arc(6,-150,8,3.6,5.8);else if(h==='o')c.arc(6,-157,5,0,7);else{c.moveTo(0,-157);c.lineTo(13,-157)}c.stroke();if(o.li){D.o(-3,-170,9,null,'#14202c',2.5);D.o(15,-170,9,null,'#14202c',2.5)}c.restore()},
 voit(x,y,k,col,a){c.save();c.translate(x,y);c.scale(k,k);D.r(-70,-40,140,34,12,col);D.l([[-42,-40],[-24,-68],[26,-68],[48,-40]],null,0,col);D.l([[-32,-42],[-20,-61],[-2,-61],[-2,-42]],null,0,'#cfe6f5');D.l([[4,-42],[4,-61],[23,-61],[36,-42]],null,0,'#cfe6f5');for(const q of[-40,42])D.rot(q,-6,a||0,()=>{D.o(0,0,15,'#14202c');D.o(0,0,7,'#c3cfd9');D.l([[-6,0],[6,0]],'#14202c',2)});D.o(66,-28,5,'#ffe9a8');c.restore()},
 tapis(x,y,w,d){D.r(x,y,w,26,13,'#33475b');for(let i=0;i<w/34;i++){const q=((i*34+d)%w+w)%w;if(q>10&&q<w-10)D.l([[x+q,y+5],[x+q-6,y+21]],'#5a7086',3)}for(let q=x+34;q<x+w-20;q+=150)D.r(q,y+26,14,H-y-26,0,'#8796a3')},
 lampe(x,y,q,on,col){if(on)D.g(x,y,q*4,col||'#ffd84d',.75);D.o(x,y,q,on?(col||'#ffd84d'):'#dfe6ec','#14202c',4)},
 fumee(x,y,n){for(let i=0;i<n;i++)D.a(.5,()=>D.o(x+Math.sin(S.t*2+i*2)*14+i*3,y-((S.t*50+i*24)%90),10+i*2,'#9aa7b2'))},
 onde(x0,y0,w,a,f,ph,col,l){const p=[];for(let i=0;i<=80;i++){const q=i/80;p.push([x0+q*w,y0-f(q*6.283*2+ph)*a])}D.l(p,col,l||5)},
 mur(){for(let i=0;i<7;i++)D.r(i*150-20,0,3,H,0,'#00000008')}};
/* ---------- sons, faits par l'application ---------- */
function bip(f,d,ty,v,f2){if(!son)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.12,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SN={clic:()=>bip(620,.07,'square',.04),bon:()=>{bip(660,.12);setTimeout(()=>bip(990,.2),90)},non:()=>bip(200,.3,'sawtooth',.07,110),choc:()=>bip(90,.35,'square',.1,60),pas:()=>bip(320,.05,'triangle',.1),al:()=>{for(let i=0;i<4;i++)setTimeout(()=>bip(i%2?700:950,.18,'square',.05),i*180)},mot:()=>bip(110,.25,'sawtooth',.05,160),fin:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>bip(f,.25),i*110))};
/* ---------- partie ---------- */
function neuf(id){const T=[];return{id,t:0,g:{},D,get c(){return c},son:k=>SN[k]?.(),bip,get ctxAudio(){try{ac??=new(window.AudioContext||window.webkitAudioContext)();return ac}catch(e){return null}},get muet(){return!son},frame:null,down:null,move:null,up:null,stop:null,
  apres(d,f){T.push([this.t+d,f])},_T:T,
  dit(t,k){const e=$('sid');e.textContent=t;e.className=k||''},
  btn(L){const Z=$('sic');Z.replaceChildren();L.forEach(b=>{if(!b)return;if(b.min!==undefined){const w=el('label','sil'),i=el('input'),o=el('output','',b.f?b.f(b.v):b.v);i.type='range';i.min=b.min;i.max=b.max;i.step=b.step||1;i.value=b.v;i.oninput=()=>{o.textContent=b.f?b.f(+i.value):i.value;b.fn(+i.value)};w.append(el('span','',b.t),i,o);Z.append(w);return}
   const e=el('button','sib'+(b.k?' '+b.k:''),b.t);e.type='button';if(b.on!==undefined)e.setAttribute('aria-pressed',b.on);if(b.off)e.disabled=true;
   if(b.tenir){let d=false;const f=v=>{if(v!==d){d=v;e.classList.toggle('bas',v);b.fn(v)}};e.onpointerdown=q=>{q.preventDefault();try{e.setPointerCapture(q.pointerId)}catch(z){}f(true)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=e.onblur=()=>f(false);e.onkeydown=q=>{if(q.key===' '||q.key==='Enter'){q.preventDefault();f(true)}};e.onkeyup=()=>f(false);e.oncontextmenu=q=>q.preventDefault()}
   else e.onclick=()=>{b.muet||SN.clic();b.fn(e)};Z.append(e)})},
  choix(q,L,f){this.dit(q);this.btn(L.map(v=>({t:String(v),k:'ch',fn:()=>f(v)})))},
  hasard:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  melange(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},
  autour(n,k=4,m=0){const s=new Set([n]);let g=0;while(s.size<k&&g++<200){const v=n+this.hasard(-3,3);if(v>=m)s.add(v)}return[...s].sort((a,b)=>a-b)},
  fin(m){if(this.ok)return;this.ok=true;SN.fin();conclure(m)}}}
function conclure(m){const G=SIT[S.id];$('sid').textContent=m;$('sid').className='bon';const Z=$('sic');Z.replaceChildren();const b=el('button','sib go','Voir le problème');b.onclick=()=>{$('siq').hidden=false;$('sij').hidden=true;$('siq').scrollTop=0;pose()};const r=el('button','sib','Rejouer');r.onclick=()=>lance(S.id);Z.append(b,r)}
function pose(){const G=SIT[S.id],Q=$('siq'),F=fini;Q.replaceChildren(el('p','sit1','Le problème'),el('h3','',F.q),el('p','','Choisissez votre hypothèse. Les activités diront si elle est juste.'));const B=el('div','sih');S.melange([0,1,2]).forEach(i=>{const h=G.h[i],b=el('button','',h);b.type='button';b.setAttribute('aria-pressed',F.lue()===i);b.onclick=()=>{F.note(i);for(const x of B.children)x.setAttribute('aria-pressed',x===b);n.disabled=false};B.append(b)});
  const n=el('button','sib go','Commencer les activités');n.disabled=F.lue()===undefined;n.onclick=()=>{X.close();F.suite()};const r=el('button','sib','Rejouer');r.onclick=()=>lance(S.id);const z=el('div','sif');z.append(n,r);Q.append(B,z)}
function boucle(now){raf=requestAnimationFrame(boucle);const dt=Math.min(.05,(now-last)/1000||0);last=now;pas(dt)}
function pas(dt){if(!S)return;S.t+=dt;for(let i=0;i<S._T.length;i++)if(S._T[i][0]<=S.t){const f=S._T.splice(i--,1)[0][1];f()}const q=cv.width/W;c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,W,H);c.globalAlpha=1;S.frame?.(dt)}
function taille(){const b=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),w=Math.max(320,Math.round(b.width*q));if(cv.width!==w){cv.width=w;cv.height=Math.round(w*H/W)}}
function lance(id){const G=SIT[id];S?.stop?.();S=neuf(id);window.__S=S;$('siq').hidden=true;$('sij').hidden=false;$('sit0').textContent=G.n;X.classList.toggle('deux',!!G.l);$('sic').replaceChildren();S.dit(G.c);taille();G.go(S);pas(0)}
function init(){X=$('si');cv=$('sicv');c=cv.getContext('2d');const pt=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
 cv.onpointerdown=e=>{if(!S?.down)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(z){}S.down(...pt(e))};cv.onpointermove=e=>S?.move?.(...pt(e),e.buttons>0||e.pointerType==='touch');cv.onpointerup=cv.onpointercancel=e=>S?.up?.(...pt(e));
 $('six').onclick=()=>X.close();$('sis').onclick=()=>{son=!son;$('sis').setAttribute('aria-pressed',son);$('sis').textContent=son?'Son activé':'Son coupé'};X.onclose=()=>{cancelAnimationFrame(raf);raf=0;S?.stop?.();S=null};addEventListener('resize',()=>S&&taille());X.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();X.close()}}}
return{get ouvert(){return!!X?.open},ferme(){X.close()},pas,taille,
 joue(id,o){X||init();fini=o;X.showModal();lance(id);cancelAnimationFrame(raf);last=performance.now();if(!window.__figer)raf=requestAnimationFrame(boucle)}}
})();
