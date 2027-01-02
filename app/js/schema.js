/* Schémas SVG générés depuis la liste de liaisons (mêmes données que la simulation). */
(function(G){
const C=G.CHIPS||require('./chips.js');
const es=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const PN=(()=>{const f=(o,p,a,n)=>{for(let i=0;i<n;i++)o[p+(o._i||0)]=0,o[p+i]=a+i;return o};const m84={OSC1:16,OSC2:15,'~MCLR':4,RA0:17,RA1:18,RA2:1,RA3:2,RA4:3},a={OSC1:9,OSC2:10,'~MCLR':1},b={OSC1:13,OSC2:14,'~MCLR':1};
  for(let i=0;i<8;i++)m84['RB'+i]=6+i;for(let i=0;i<6;i++)a['RA'+i]=b['RA'+i]=2+i;for(let i=0;i<8;i++){a['RB'+i]=21+i;a['RC'+i]=11+i;b['RB'+i]=33+i;b['RC'+i]=i<4?15+i:19+i;b['RD'+i]=i<4?19+i:23+i}for(let i=0;i<3;i++)b['RE'+i]=8+i;
  return{PIC16F84A:m84,PIC16F628A:m84,PIC16F876A:a,PIC16F876:a,PIC16F877A:b}})();
const P=20;
function txt(x,y,s,a='start',c=''){return`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${es(s)}</text>`}
function pin(x,y,s,a,c='p'){const parts=String(s).split(/(~[^\/]+)/);return`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${parts.map(q=>q[0]==='~'?`<tspan class="ov" text-decoration="overline">${es(q.slice(1))}</tspan>`:es(q)).join('')}</text>`}
const gndS=(x,y)=>`<path class="s" d="M${x} ${y}v6m-8 0h16m-13 4h10m-7 4h4"/>`,res=(x,y)=>`<rect class="b" x="${x}" y="${y-5}" width="22" height="10"/>`;
/* bloc : {L:[[nom,net]],R:[[nom,net]],draw} */
function blocks(sp){
  const src={},B=[];(sp.i||[]).forEach(i=>{for(const n of i.k==='bus'?i.s:[i.n])src[n]='i'});(sp.ext||[]).forEach(n=>src[n]='i');
  sp.u.forEach(([t,r,w],k)=>{const m=C[t];let L=[],Rr=[];
    if(m.pic){for(const p of[...m.L,...m.R]){if(p in w||p==='OSC1'||p==='OSC2'){const n=w[p];if(/^R[A-E]\d$/.test(p)&&src[n]!=='i')Rr.push([p,n]);else L.push([p,n])}}}
    else{L=m.L.filter(p=>p in w).map(p=>[p,w[p]]);Rr=m.R.filter(p=>p in w&&used(w[p])).map(p=>[p,w[p]])}
    B.push({k:m.g?'gate':'ic',t,r,m,L,R:Rr})});
  function used(n){return sp.u.some(([t,,w])=>C[t].L.some(p=>w[p]===n)||C[t].pic&&Object.values(w).includes(n))||(sp.o||[]).some(o=>o.n===n||o.com===n||(o.s||[]).includes(n)||o.ce===n||o.rst===n)||sp.dev==='pas'&&'PQRS'.includes(n)||/^RL-/.test(n)}
  const out=[];let mx=null;for(const o of sp.o||[]){
    if(o.k==='led')out.push({k:'led',o,L:[['',o.n]],R:[]});else if(o.k==='buz')out.push({k:'buz',o,L:[['',o.n||'sirene']],R:[]});
    else if(o.k==='seg')out.push({k:'box',ti:'7 seg. '+o.t,L:o.s.map((n,i)=>['abcdefg'[i],n]),R:[],o});else if(o.k==='bcd')out.push({k:'box',ti:'BCD '+o.t,L:o.s.map((n,i)=>['ABCD'[i],n]),R:[],o});
    else if(o.k==='mux'){if(!mx){mx={k:'box',ti:'7 seg. (2N2907)',L:o.s.map((n,i)=>['abcdefg'[i],n]),R:[],o};out.push(mx)}mx.L.push(['×'+o.t,o.com])}
    else if(o.k==='lcd')out.push({k:'box',ti:'LCD LM016L',L:o.s.map(n=>[n,n]),R:[],o});else if(o.k==='chrono')out.push({k:'box',ti:'Compteur temps',L:[['CE',o.ce],['RST',o.rst]],R:[],o});else if(o.k==='pwm')out.push({k:'box',ti:'2N2219 + M 24V',L:[['B',o.n]],R:[],o})}
  if(sp.dev==='pas')out.push({k:'box',ti:'Moteur pas à pas',L:['P','Q','R','S'].map(n=>[n,n]),R:[]});
  if(sp.dev==='monte')out.push({k:'box',ti:'Relais 12V',L:[['MON','RL-MON'],['DES','RL-DES']],R:[]});
  const inn=[];for(const i of sp.i||[])for(const n of i.k==='bus'?i.s:[i.n])inn.push({k:'in',i,lab:i.k==='bus'?`${i.t} · ${n}`:i.t,L:[],R:[['',n]]});
  for(const n of sp.ext||[])inn.push({k:'in',i:{k:'pot',t:n},lab:n,L:[],R:[['',n]]});
  return{B,out,inn};
}
function digital(sp){
  const{B,out,inn}=blocks(sp),drv={};B.forEach(b=>b.R.forEach(([,n])=>{if(n)drv[n]=b}));
  const dep=(b,s)=>{if(b.d)return b.d;if(s.includes(b))return 0;let d=1;for(const[,n]of b.L)if(drv[n]&&drv[n]!==b)d=Math.max(d,dep(drv[n],[...s,b])+1);if(!s.length)b.d=d;return d};B.forEach(b=>dep(b,[]));
  out.forEach(o=>{o.d=Math.max(...o.L.map(([,n])=>drv[n]?drv[n].d+1:1))});
  inn.forEach(i=>{const n=i.R[0][1],ds=[...B,...out].filter(b=>b.L.some(q=>q[1]===n)).map(b=>b.d);i.d=ds.length?Math.min(...ds)-1:0});
  const cols=[];for(const b of[...inn,...B,...out])(cols[b.d]??=[]).push(b);const K=cols.length;for(let i=0;i<K;i++)cols[i]??=[];
  const wd=b=>b.k==='ic'?(b.m.pic?170:140):b.k==='gate'?50:b.k==='in'?150:b.k==='box'?130:150,ht=b=>b.k==='in'||b.k==='led'||b.k==='buz'?P*1.5:Math.max(b.L.length,b.R.length)*P+(b.k==='gate'?10:44);
  // ordre vertical : barycentre des entrées
  const y0={};cols.forEach((c,k)=>{if(k)c.forEach((b,i)=>{const ys=b.L.map(([,n])=>y0[n]).filter(v=>v!==undefined);b.bc=ys.length?ys.reduce((a,v)=>a+v,0)/ys.length:1e4+i});if(k)c.sort((a,b)=>a.bc-b.bc);let y=20;c.forEach(b=>{b.h=ht(b);b.y=y;y+=b.h+(b.k==='in'||b.k==='led'?4:22);b.R.forEach(([,n],i)=>y0[n]=b.y+(b.k==='ic'?34:10)+i*P)});c.H=y});
  const H=Math.max(...cols.map(c=>c.H||0));cols.forEach((c,k)=>{const o=Math.round((H-c.H)/2/P)*P+(k%2)*10;c.forEach(b=>b.y+=o)});
  // nets par canal
  const at=(b,s,i)=>b.y+(b.k==='ic'||b.k==='box'?34:b.k==='gate'?(s==='R'?b.h/2:10+ (b.L.length===1?5:0)):P*.75)+(b.k==='gate'&&s==='R'?0:i*P);
  let X=10;const g=[];let wires='',sym='';
  const colX=[],W=cols.map(c=>Math.max(0,...c.map(wd)));const ch=[];
  for(let k=0;k<K;k++){const s=new Set;if(k<K-1){for(const b of cols[k])for(const[,n]of b.R)if(n&&cols[k+1].some(q=>q.L.some(z=>z[1]===n)))s.add(n)}ch.push([...s])}
  const flagged=new Set;const conn=(n,k)=>ch[k]?.includes(n);
  cols.forEach((c,k)=>c.forEach(b=>b.L.forEach(([,n])=>{if(n&&n!=='VCC'&&n!=='GND'&&!conn(n,k-1))flagged.add(n)})));
  for(let k=0;k<K;k++){colX[k]=X;X+=W[k]+70+(ch[k]?.length||0)*11+(k<K-1?60:0)}
  const Wt=X+(flagged.size?30:-40);
  cols.forEach((c,k)=>{const cx=colX[k];c.forEach(b=>{const w=wd(b),x=cx+(W[k]-w)/2;b.x=x;b.w=w;
    const lx=x,rx=x+w;const key=b.k==='ic'||b.k==='gate'?'u:'+b.r:b.k==='in'?(b.i.k==='bus'?'i:'+b.i.t:b.i.n===undefined?'s:'+(b.i.t==='Ue'?'Um':b.i.t):'i:'+b.i.n):b.o?'o:'+sp.o.indexOf(b.o):'dev';sym+=`<g class="cmp" data-k="${es(key)}"><rect class="hz" x="${x-4}" y="${b.y-4}" width="${w+8}" height="${b.h+8}"/>`;
    if(b.k==='ic'){sym+=`<rect class="c" x="${x}" y="${b.y}" width="${w}" height="${b.h}" rx="3"/>`+txt(x+w/2,b.y+16,b.t==='D'?'4013':b.t==='JK'?'74111':b.t,'middle','h')+txt(x+w/2,b.y-5,b.r,'middle','r');
      b.L.forEach(([p,n],i)=>{const y=at(b,'L',i);sym+=pin(x+7,y+4,p,'start');const nu=PN[b.t]?.[p];if(nu)sym+=txt(x-3,y-3,nu,'end','n')});b.R.forEach(([p,n],i)=>{const y=at(b,'R',i);sym+=pin(rx-7,y+4,p,'end');const nu=PN[b.t]?.[p];if(nu)sym+=txt(rx+3,y-3,nu,'start','n')})}
    else if(b.k==='gate'){sym+=`<rect class="c" x="${x}" y="${b.y}" width="${w}" height="${b.h}" rx="2"/>`+txt(x+w/2,b.y+b.h/2+6,b.m.g,'middle','g')+txt(x+w/2,b.y-4,b.r,'middle','r');if(b.m.neg)sym+=`<circle class="c" cx="${rx+5}" cy="${b.y+b.h/2}" r="4.5"/>`}
    else if(b.k==='box'){sym+=`<rect class="c" x="${x}" y="${b.y}" width="${w}" height="${b.h}" rx="3"/>`+txt(x+w/2,b.y+16,b.ti,'middle','h');b.L.forEach(([p],i)=>sym+=pin(x+7,at(b,'L',i)+4,p,'start'))}
    else if(b.k==='in'){const y=at(b,'R',0),i=b.i,q=rx;sym+=txt(q-54,y+4,b.lab,'end','l');if(i.k==='pot')sym+=`<rect class="b" x="${q-44}" y="${y-5}" width="28" height="10"/><path class="s" d="M${q-16} ${y}H${q}M${q-38} ${y+9}l14 -18m0 0l-6 1m6 -1l0 6"/>`;else if(i.k==='clk')sym+=`<rect class="b" x="${q-44}" y="${y-9}" width="30" height="18"/><path class="s" d="M${q-40} ${y+4}h6v-8h7v8h7v-8h3M${q-14} ${y}H${q}"/>`;else sym+=`<path class="s" d="M${q-46} ${y}h8m16 0h22M${q-38} ${y}l15 -9"/><circle class="d" cx="${q-38}" cy="${y}" r="2"/><circle class="d" cx="${q-22}" cy="${y}" r="2"/>`+(i.k==='btn'?`<path class="s" d="M${q-30} ${y-5}v-7m-5 0h10"/>`:'')}
    else{const y=at(b,'L',0);if(b.k==='led')sym+=`<circle cx="${x+14}" cy="${y}" r="9" class="led" data-l="${es(b.o.n)}" data-c="${b.o.c}" data-lo="${b.o.lo?1:0}"/><path class="s" d="M${x} ${y}h5M${x+10} ${y-5}v10l8 -5zM${x+18} ${y-5}v10M${x+23} ${y}h9M${x+54} ${y}h8"/>`+res(x+32,y)+(b.o.lo?txt(x+64,y+4,'VCC','start','v'):`<path class="s" d="M${x+62} ${y-6}v12m4 -9v6m4 -4v2"/>`)+txt(x+(b.o.lo?96:78),y+4,b.o.t,'start','l');
      else sym+=`<path class="s" d="M${x} ${y}h6"/><path class="b" d="M${x+6} ${y-5}h8l10 -7v24l-10 -7h-8z"/>`+txt(x+34,y+4,b.o.t,'start','l')}
    sym+='</g>'; // liaisons côté gauche
    b.L.forEach(([p,n],i)=>{const y=at(b,'L',i);if(!n){sym+=`<path class="s" d="M${x} ${y}h-12"/>`;return}
      if(n==='VCC')sym+=`<path class="s v1" d="M${x} ${y}h-14"/>`+txt(x-17,y+4,'VCC','end','v');else if(n==='GND')sym+=`<path class="s" d="M${x} ${y}h-14m0 -6v12m-4 -9v6m-4 -4v2"/>`;
      else if(conn(n,k-1)){const tx=trk(k-1,n);wires+=`<path class="w" data-n="${es(n)}" d="M${tx} ${y}H${x}"/>`;(yy[k-1+n]??=[]).push(y)}
      else wires+=`<path class="w" data-n="${es(n)}" d="M${x} ${y}h-10"/>`+flag(x-10,y,n,1)});
    b.R.forEach(([p,n],i)=>{const y=at(b,'R',i),x1=rx+(b.m?.neg?9:0);if(!n)return;if(conn(n,k)){const tx=trk(k,n);wires+=`<path class="w" data-n="${es(n)}" d="M${x1} ${y}H${tx}"/>`;(yy[k+n]??=[]).push(y);if(flagged.has(n))wires+=flag(tx+1,y,n,0)}else wires+=`<path class="w" data-n="${es(n)}" d="M${x1} ${y}h10"/>`+flag(x1+10,y,n,0)})})});
  function trk(k,n){return colX[k]+W[k]+32+(flagged.size?14:0)+ch[k].indexOf(n)*11}
  function flag(x,y,n,l){const w=n.length*7+12;return l?`<path class="f" d="M${x} ${y}l-6 -7h-${w}v14h${w}z"/>`+txt(x-8,y+4,n,'end','t'):`<path class="f" d="M${x} ${y}l6 -7h${w}v14h-${w}z"/>`+txt(x+8,y+4,n,'start','t')}
  for(const key in yy){const v=yy[key],k=+/^\d+/.exec(key)[0],n=key.slice(String(k).length);const tx=trk(k,n),a=Math.min(...v),b=Math.max(...v);if(a!==b)wires+=`<path class="w" data-n="${es(n)}" d="M${tx} ${a}V${b}"/>`;if(v.length>2)[...v].sort((p,q)=>p-q).slice(1,-1).forEach(q=>wires+=`<circle class="j" data-n="${es(n)}" cx="${tx}" cy="${q}" r="3"/>`)}
  return`<svg viewBox="0 0 ${Math.ceil(Wt)} ${H+20}" width="${Math.ceil(Wt)}" height="${H+20}" role="img">${wires}${sym}</svg>`;
}
let yy={};
/* ---------- montages analogiques ---------- */
const w=d=>`<path class="s" d="${d}"/>`,ga=(t,x,y,w,h,s)=>`<g class="cmp" data-a="${es(t)}"><rect class="hz" x="${x}" y="${y}" width="${w}" height="${h}"/>${s}</g>`,Rh=(x,y,t)=>ga(t,x-3,y-26,56,38,`<rect class="b" x="${x}" y="${y-8}" width="50" height="16"/>`+txt(x+25,y-13,t,'middle','l')),Rv=(x,y,t)=>ga(t,x-12,y-3,58,56,`<rect class="b" x="${x-8}" y="${y}" width="16" height="50"/>`+txt(x+14,y+29,t,'start','l')),
  op=(x,y,inv,t='ALI')=>ga(t,x-3,y-48,88,96,`<path class="c" d="M${x} ${y-45}v90l80 -45z"/>`+txt(x+8,y-18,inv?'−':'+','start','g')+txt(x+8,y+32,inv?'+':'−','start','g')+txt(x+22,y+5,t,'start','r'))+w(`M${x+40} ${y-22}v-16M${x+40} ${y+22}v16`)+txt(x+46,y-32,'+Vcc','start','v')+txt(x+46,y+42,'−Vcc','start','v'),
  src=(x,y,t)=>ga(t,x-60,y-24,84,48,`<circle class="b" cx="${x}" cy="${y}" r="20"/><path class="s" d="M${x-11} ${y}c4 -12 8 -12 11 0s7 12 11 0M${x} ${y+20}v16"/>`+txt(x-26,y+5,t,'end','l'))+gndS(x,y+36),dc=(x,y,t)=>w(`M${x-14} ${y}h28M${x-7} ${y+8}h14M${x} ${y+8}v28`)+gndS(x,y+36)+txt(x-20,y+8,t,'end','l'),o=(x,y,t)=>`<circle class="b" cx="${x}" cy="${y}" r="4"/>`+txt(x+10,y+5,t,'start','h'),j=(x,y)=>`<circle class="d" cx="${x}" cy="${y}" r="3.5"/>`,sv=(W,H,s)=>`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${s}</svg>`;
const fbTop=(x,y,t)=>j(x,y-22)+w(`M${x} ${y-22}V${y-95}h45m50 0h70V${y}`)+Rh(x+45,y-95,t)+j(x+165,y); // réaction par le haut, x = nœud
const AN={
  inv:()=>sv(560,300,src(80,190,'Ve')+w('M80 170V138h60m50 0h70M260 182h-20v40')+gndS(240,222)+Rh(140,138,'R1')+op(260,160,1)+w('M340 160h100')+fbTop(225,160,'R2')+o(444,160,'Vs')),
  sominv:()=>sv(600,330,src(60,230,'Ve1')+src(150,230,'Ve2')+w('M60 210V98h100m50 0h30v40M150 210V138h20m50 0h60M280 182h-20v40')+gndS(260,222)+Rh(160,98,'R1')+Rh(170,138,'R1')+j(240,138)+op(280,160,1)+w('M360 160h100')+w('M240 98V65h50m50 0h65V160')+Rh(290,65,'R2')+j(405,160)+o(464,160,'Vs')),
  noninv:()=>sv(560,330,src(80,170,'Ve')+w('M80 150V118h160M240 162h-40v78h70m50 0h50V140M200 240v14')+op(240,140,0)+w('M320 140h110')+Rh(270,240,'R2')+j(370,140)+j(200,240)+Rv(200,254,'R1')+gndS(200,304)+o(434,140,'Vs')),
  audio:()=>sv(560,330,src(80,170,'Audio')+w('M80 150V118h160M240 162h-40v78h70m50 0h50V140M200 240v14')+op(240,140,0)+w('M320 140h110')+Rh(270,240,'RV 100kΩ')+j(370,140)+j(200,240)+Rv(200,254,'R1')+gndS(200,304)+`<path class="b" d="M430 134h10l14 -12v36l-14 -12h-10z"/>`+txt(462,145,'HP','start','h')),
  som:()=>sv(620,340,src(60,200,'Ve1')+src(150,200,'Ve2')+w('M60 180V78h110m50 0h30v40M150 180V118h20m50 0h70M290 162h-40v78h50m50 0h60V140M250 240v14')+Rh(170,78,'R')+Rh(170,118,'R')+j(250,118)+op(290,140,0)+w('M370 140h110')+Rh(300,240,'R')+j(410,140)+j(250,240)+Rv(250,254,'R')+gndS(250,304)+o(484,140,'Vs')),
  dif:()=>sv(620,340,src(60,250,'Ve1')+src(150,250,'Ve2')+w('M60 230V138h100m50 0h80M150 230V182h20m50 0h70M250 182v30')+Rh(160,138,'R1')+Rh(170,182,'R1')+j(250,182)+Rv(250,212,'R2')+gndS(250,262)+op(290,160,1)+w('M370 160h100')+w('M255 138V65h50m50 0h65V160')+j(255,138)+Rh(305,65,'R2')+j(420,160)+o(474,160,'Vs')),
  cmp:()=>sv(520,290,src(70,190,'Ve')+w('M70 170V98h150M160 160v-18h60')+dc(160,160,'Vref')+op(220,120,0)+w('M300 120h110')+o(414,120,'Vs')),
  triginv:()=>sv(560,330,src(80,170,'Ve')+w('M80 150V118h160M240 162h-40v78h70m50 0h50V140M200 240v14')+op(240,140,1)+w('M320 140h110')+Rh(270,240,'R2')+j(370,140)+j(200,240)+Rv(200,254,'R1')+gndS(200,304)+o(434,140,'Vs')),
  trig:()=>sv(560,300,src(80,190,'Ve')+w('M80 170V138h60m50 0h70M260 182h-20v40')+gndS(240,222)+Rh(140,138,'R1')+op(260,160,0)+w('M340 160h100')+fbTop(225,160,'R2')+o(444,160,'Vs')),
  astable:()=>sv(560,350,w('M110 138h130M110 138v60m-18 0h36m-36 8h36m-18 0v24')+gndS(110,230)+txt(84,206,'C1','end','l')+txt(100,130,'Vc','end','h')+op(240,160,1)+w('M320 160h110M190 138V65h60m50 0h70V160')+Rh(250,65,'RV1')+j(190,138)+j(370,160)+w('M240 182h-40v78h70m50 0h50V160M200 260v10')+Rh(270,260,'R1')+j(200,260)+Rv(200,270,'R2')+gndS(200,320)+o(434,160,'Vs')),
  temp:()=>sv(900,400,`<rect class="c" x="20" y="130" width="70" height="50"/>`+txt(55,160,'LM35','middle','h')+w('M55 130v-18M55 180v14')+txt(55,104,'12V','middle','v')+gndS(55,194)+w('M90 148h90M180 192h-30v68h40m50 0h50V170M150 260v10')+txt(100,140,'VLM','start','l')+op(180,170,0,'U2')+Rh(190,260,'R2 9k')+j(290,170)+j(150,260)+Rv(150,270,'R1 1k')+gndS(150,320)+w('M260 170h110V14h160V88h20')+txt(300,162,'VT','start','h')+w('M370 170V312h180')+j(370,170)+
    w('M450 40v20M450 110v30M450 190v30M450 132h100M450 205h30v63h70')+txt(450,34,'12V','middle','v')+Rv(450,60,'R3 8k')+Rv(450,140,'R4 2k')+Rv(450,220,'R5 2k')+gndS(450,270)+j(450,132)+j(450,205)+txt(462,126,'Vmax 4V','start','l')+txt(488,222,'Vmin 2V','start','l')+op(550,110,0,'U3')+op(550,290,0,'U4')+w('M630 110h40m50 0h40M630 290h40m50 0h40')+Rh(670,110,'R6 5k')+Rh(670,290,'R8 5k')+`<rect class="c" x="760" y="90" width="120" height="40"/><rect class="c" x="760" y="270" width="120" height="40"/>`+txt(820,115,'Q1 + KA1 + D1','middle','l')+txt(820,295,'Q2 + KA2 + D2','middle','l')),
  tri:()=>sv(560,300,`<circle class="b" cx="80" cy="130" r="42"/>`+txt(80,136,'G 3~','middle','h')+['phase 1','phase 2','phase 3','neutre'].map((t,i)=>w(`M${i===0?'108 98':i===3?'108 162':(i===1?'121 121':'121 139')}L150 ${60+i*50}H500`)+txt(165,52+i*50,t,'start','l')).join('')+[['v1',300,60,210],['u12',420,60,110]].map(([t,x,a,b])=>j(x,a)+j(x,b)+w(`M${x} ${a}V${b}`)+`<circle class="c" cx="${x}" cy="${(a+b)/2}" r="17"/>`+txt(x,(a+b)/2+5,'V','middle','h')+txt(x+22,(a+b)/2+5,t,'start','h')).join('')),
  mli:()=>sv(1000,370,op(130,130,0,'ALI1')+w('M210 130h70m50 0h20M130 152h-24v30')+gndS(106,182)+w('M30 108h20m50 0h30M112 108V40h45m50 0h40V130')+Rh(50,108,'R2 1k')+Rh(157,40,'R1 1,5k')+j(112,108)+j(247,130)+txt(254,122,'V2','start','h')+Rh(280,130,'R4 10k')+op(370,152,1,'ALI2')+w('M330 130h40M370 174h-20v30M350 130V60h60m10 0h70V152M410 48v24M420 48v24')+gndS(350,204)+j(350,130)+j(490,152)+txt(415,42,'C1 100nF','middle','l')+w('M450 152h120M540 152V320H30V108')+j(540,152)+txt(505,144,'V3','start','h')+op(570,174,1,'ALI3')+w('M570 196h-20v70h60')+txt(615,262,'Vref (SW1)','start','h')+txt(615,284,'1: −15V   2: 0V   3: 3,75V   4: +15V','start','l')+w('M650 174h60m50 0h40')+txt(662,166,'V4','start','h')+Rh(710,174,'R3 10k')+w('M800 154v40M800 164l30 -16V120M800 184l30 16v24m0 0l-9 -1m9 1l-3 -9')+gndS(830,224)+txt(842,190,'Q1','start','l')+`<circle class="c" cx="830" cy="98" r="22"/>`+txt(830,104,'M','middle','h')+w('M830 76V40')+txt(830,32,'24V','middle','v')+w('M900 40v48m-10 0h20m-20 0l10 -14l10 14zM900 88v32h-70M900 40h-70')+txt(914,86,'1N4001','start','l'))
};
G.Schema={make(sp){yy={};return sp.u?digital(sp):AN[sp.an.sch]()},PN};
if(typeof module!=='undefined')module.exports=G.Schema;
})(typeof window!=='undefined'?window:globalThis);
