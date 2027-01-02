/* Tables calculées en faisant tourner le montage lui-même, et tables de fonctionnement des circuits. */
(function(G){
const SEG={0x3f:'0',0x06:'1',0x5b:'2',0x4f:'3',0x66:'4',0x6d:'5',0x7d:'6',0x7c:'6',0x07:'7',0x27:'7',0x7f:'8',0x6f:'9',0x67:'9',0:' ',0x40:'-'};
/* nombre lu sur les afficheurs */
function shown(c,sp){const D=[];for(const o of sp.o||[]){if(!['seg','bcd','mux'].includes(o.k))continue;let s;if(o.k==='bcd'){const v=o.s.reduce((a,n,i)=>a|(c.N[n]?1:0)<<i,0);s=v<10?String(v):'?'}else{let v=0;if(o.k==='seg')o.s.forEach((n,i)=>v|=(c.N[n]^(o.inv?1:0))<<i);else v=c.dig[o.com]?.[0]??0;s=SEG[v]??'?'}D.push([+o.t||1,s])}
  return D.length?D.sort((a,b)=>b[0]-a[0]).map(d=>d[1]).join('').trim():null}
const num=(c,o)=>o.s.reduce((a,n,i)=>a+(c.N[n]?2**i:0),0);
const busv=(c,i)=>{const v=i.s.reduce((a,n,k)=>a|(c.N[n]?1:0)<<k,0);return i.bcd?(v>>4)*10+(v&15):v};
function setIn(c,i,v){if(i.k==='bus'){if(i.bcd)v=Math.trunc(v/10)<<4|v%10;i.s.forEach((n,k)=>c.set(n,v>>k&1))}else c.sw(i,i.lo?1-v:v)}
const getIn=(c,i)=>i.k==='bus'?busv(c,i):c.N[i.n]?1:0;
const COMB=/^(3T2_A2|3T3_|3T6_A2|3T6_A4|BT2_|BPROJ2)/;
function outs(sp,full){const O=[],L=sp.o.filter(o=>o.k==='led'),seen=new Set(L.map(o=>o.n));if(full||L.length<4)for(const o of L)O.push([o.t.replace(/ = 0$/,''),c=>c.N[o.n]?1:0]);
  for(const o of sp.o)if(o.k==='buz'&&o.n&&!seen.has(o.n))O.push([o.t,c=>c.N[o.n]?1:0]);if(sp.o.some(o=>['seg','bcd','mux'].includes(o.k)))O.push(['Affiche',c=>shown(c,sp)]);if(!full||L.length>4)for(const o of sp.o)if(o.k==='num')O.push([o.t,c=>num(c,o)]);return O}
/* {titre, note, ins:[entrées], cols, rows:[[entrées],[sorties]], libre} ou null */
function make(id,sp,src){
  if(!sp.u||!COMB.test(id))return null;const c=new G.Circuit(sp,src||null),I=c.inp,us=c.cpu?(sp.o.some(o=>o.k==='mux')?40000:12000):10,bits=I.reduce((a,i)=>a+(i.k==='bus'?i.s.length:1),0);
  const go=v=>{I.forEach((i,k)=>{if(v[k]!==null)setIn(c,i,v[k])});c.run(us)},n=I.length;if(c.cpu)c.run(20000);
  if(id==='BT2_A6'){const A=['C','B','A'].map(n=>I.findIndex(i=>i.n===n)),D=I.filter(i=>/^BT\d/.test(i.n)),rows=[];for(let a=0;a<8;a++){const v=I.map(()=>0);A.forEach((k,j)=>v[k]=a>>(2-j)&1);let f='?';for(const d of D){const w=[...v];w[I.indexOf(d)]=1;go(v);const s0=c.N.S;go(w);if(c.N.S!==s0)f=d.t}rows.push([A.map(k=>v[k]),[f]])}return{titre:'Table de vérité',note:'S recopie l’entrée désignée par l’adresse.',ins:A.map(k=>I[k]),cols:['S'],rows}}
  if(id==='3T3_A4'){const O=outs(sp,true).reverse(),off=I.map(i=>i.lo?1:0),rows=[];for(let k=-1;k<9;k++){const v=[...off];if(k>=0)v[k]=1-v[k];go(v);rows.push([v,O.map(o=>o[1](c))])}return{titre:'Table de vérité',note:'Une seule touche à la fois. Si plusieurs sont actives, la plus grande l’emporte.',ins:I,cols:O.map(o=>o[0]),rows}}
  if(bits<=5){const O=outs(sp,true),rows=[];/* poids fort à gauche */const ord=/^[ABCD]+$/.test(I.map(i=>i.n).join(''))&&n>2&&I[0].n==='A'&&!/3T3_A8/.test(id)?[...I].reverse():[...I];if(ord[0]!==I[0]&&O.length===0)return null;
    for(let r=0;r<2**n;r++){ord.forEach((i,j)=>setIn(c,i,r>>(n-1-j)&1));c.run(us);rows.push([ord.map((i,j)=>r>>(n-1-j)&1),O.map(o=>o[1](c))])}return{titre:'Table de vérité',note:'',ins:ord,cols:O.map(o=>o[0]),rows}}
  const O=outs(sp,false),B=I.filter(i=>i.k==='bus'),mx=B.map(i=>i.bcd?99:2**i.s.length-1),base=I.map(i=>getIn(c,i)),S=[];const add=(o)=>{const v=[...base];for(const k in o)v[I.findIndex(i=>(i.t===k||i.n===k))]=o[k];S.push(v)};
  if(id==='BT2_A8')for(let s=0;s<8;s++)add({A:9,B:4,S:s,Cn:s===1||s===2?1:0});else if(id==='BT2_A9')for(let s=1;s<8;s++)add({A:5,B:3,E:s});else if(id==='BPROJ2'){add({Nc:40,Na:10,Np:15});add({Nc:40,Na:10,Np:20});add({Nc:40,Na:10,Np:21});add({Nc:150,Na:100,Np:7})}
  else if(id==='BT2_A4'){const[a,b]=[B[0].t,B[1].t],m=mx[0]>20?30:9;add({[a]:m+1,[b]:m});add({[a]:m,[b]:m});add({[a]:m-1,[b]:m})}
  else if(id==='BT2_A3'){add({Nt:50,Np:20});add({Nt:50,Np:50});add({Nt:4,Np:5});add({Nt:255,Np:1})}
  else{const[a,b]=[B[0].t,B[1].t],m=sp.u[0][0]==='4560'?Math.min(mx[0],99)>15?99:9:mx[0];add({[a]:0,[b]:0});add({[a]:5,[b]:3});add({[a]:9,[b]:7});add({[a]:m,[b]:1});add({[a]:m,[b]:m})}
  return{titre:'Table de valeurs',note:'Changez les entrées : chaque essai s’ajoute à la table.',ins:I,cols:O.map(o=>o[0]),rows:S.map(v=>{go(v);return[v,O.map(o=>o[1](c))]}),libre:O.map(o=>o[1])}}
/* tables de fonctionnement (circuits séquentiels) */
const U='↑',F={
RS:['S','R','Q',[['0','0','Q (mémoire)'],['1','0','1'],['0','1','0'],['1','1','interdit']]],
JK:['J','K','H','Q suivant',[['0','0','⎍','Q (mémoire)'],['0','1','⎍','0'],['1','0','⎍','1'],['1','1','⎍','Q̅ (bascule)']]],
D:['H','D','Q suivant',[[U,'0','0'],[U,'1','1'],['0 ou 1','×','Q (mémoire)']]],
7493:['R0(1)','R0(2)','H','Sorties',[['1','1','×','0 0 0 0'],['0','×','↓','comptage'],['×','0','↓','comptage']]],
7490:['R0(1)·R0(2)','R9(1)·R9(2)','H','Sorties',[['×','1','×','9'],['1','0','×','0'],['0','0','↓','comptage']]],
4510:['MR','PL','CE','U/D','CP','Sorties',[['1','×','×','×','×','0'],['0','1','×','×','×','P3 P2 P1 P0'],['0','0','1','×','×','mémoire'],['0','0','0','1',U,'comptage'],['0','0','0','0',U,'décomptage']]],
74193:['CLR','PL','UP','DOWN','Sorties',[['1','×','×','×','0'],['0','0','×','×','D C B A'],['0','1',U,'1','comptage'],['0','1','1',U,'décomptage']]],
74160:['CLR','LOAD','ENP·ENT','CLK','Sorties',[['0','×','×','×','0'],['1','0','×',U,'D C B A'],['1','1','1',U,'comptage'],['1','1','0','×','mémoire']]],
74163:['CLR','LOAD','ENP·ENT','CLK','Sorties',[['0','×','×',U,'0'],['1','0','×',U,'D C B A'],['1','1','1',U,'comptage'],['1','1','0','×','mémoire']]],
74164:['MR','CLK','A·B','Q0','Q1 à Q7',[['0','×','×','0','0'],['1',U,'0','0','Q0 à Q6'],['1',U,'1','1','Q0 à Q6']]]};
function fonct(id,sp){const t=id==='3T4_A2'?'RS':(sp.u||[]).map(u=>u[0]).find(k=>F[k]);if(!t)return null;const f=F[t],rows=f[f.length-1];return{titre:'Table de fonctionnement',note:t==='RS'?'':`Circuit ${{D:'4013',JK:'74111'}[t]||t}. × : niveau indifférent. ${JSON.stringify(rows).includes(U)?'↑ : front montant.':JSON.stringify(rows).includes('↓')?'↓ : front descendant.':'⎍ : impulsion.'}`,fixe:1,cols:f.slice(0,-1),rows}}
G.Tables={make,fonct,shown,num,getIn,setIn};if(typeof module!=='undefined')module.exports=G.Tables;
})(typeof window!=='undefined'?window:globalThis);
