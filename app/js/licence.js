/* Codes d'activation GE Lab : vérification hors ligne d'une signature (Schnorr, courbe secp128r1).
   Seule la clé publique est ici ; la clé qui crée les codes reste chez l'administrateur. */
window.GEL=(()=>{
const P=0xFFFFFFFDFFFFFFFFFFFFFFFFFFFFFFFFn,A=P-3n,B=0xE87579C11079F43DD824993C2CEE5ED3n,G=[0x161FF7528B899B2D0C28607CA52C5B86n,0xCF5AC8395BAFEB13C02DA292DDED7A83n],N=0xFFFFFFFE0000000075A30D1B9038A115n;
const m=(a,n=P)=>((a%n)+n)%n,inv=(a,n=P)=>{let r=n,q=m(a,n),x=0n,y=1n;while(q){const k=r/q;[r,q]=[q,r-k*q];[x,y]=[y,x-k*y]}return m(x,n)};
const add=(p,q)=>{if(!p)return q;if(!q)return p;let l;if(p[0]===q[0]){if(m(p[1]+q[1])===0n)return null;l=m((3n*p[0]*p[0]+A)*inv(2n*p[1]))}else l=m((q[1]-p[1])*inv(q[0]-p[0]));const x=m(l*l-p[0]-q[0]);return[x,m(l*(p[0]-x)-p[1])]};
const mul=(k,p)=>{let r=null;while(k>0n){if(k&1n)r=add(r,p);p=add(p,p);k>>=1n}return r};
/* SHA-256 */
const K=(()=>{const k=[],p=[];for(let n=2;k.length<64;n++){if(p.every(q=>n%q)){p.push(n);const f=Math.cbrt(n);k.push((f-Math.floor(f))*2**32>>>0)}}return k})();
function sha(t){const u=typeof t==='string'?new TextEncoder().encode(t):t,l=u.length,b=new Uint8Array((l+72>>6)*64);b.set(u);b[l]=128;const d=new DataView(b.buffer);d.setUint32(b.length-8,Math.floor(l/2**29));d.setUint32(b.length-4,l<<3>>>0);let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const w=new Int32Array(64),r=(x,n)=>x>>>n|x<<32-n;
 for(let o=0;o<b.length;o+=64){for(let i=0;i<64;i++){if(i<16)w[i]=d.getInt32(o+i*4);else{const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10)|0}}let[a,B,c,D,e,f,g,H]=h;for(let i=0;i<64;i++){const x=H+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+w[i]|0,y=(r(a,2)^r(a,13)^r(a,22))+(a&B^a&c^B&c)|0;H=g;g=f;f=e;e=D+x|0;D=c;c=B;B=a;a=x+y|0}h=[a,B,c,D,e,f,g,H].map((v,i)=>v+h[i]|0)}
 return h.reduce((s,v)=>s<<32n|BigInt(v>>>0),0n)}
const Z='0123456789ABCDEFGHJKMNPQRSTVWXYZ',enc=(v,n)=>{let s='';for(let i=0;i<n;i++){s=Z[Number(v&31n)]+s;v>>=5n}return s},net=s=>String(s||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V').replace(/[^0-9A-Z]/g,''),dec=s=>{let v=0n;for(const c of s){const i=Z.indexOf(c);if(i<0)return null;v=v<<5n|BigInt(i)}return v};
const appareil=id=>{const c=enc(sha('GELAB-APPAREIL|'+id)>>216n,8);return c.slice(0,4)+'-'+c.slice(4)};
/* contenu : type (0 élève, 1 professeur, 2 code de groupe, 3 essai), niveau (1 = 3e, 2 = 4e, 3 = les deux), fin (mois depuis janvier 2027, 255 = sans limite) */
const msg=(ap,c)=>`GELAB1|${c>>10===2?'*':net(ap)}|${c}`,E=60n,hs=(R,t)=>sha(enc(R[0],26)+'|'+t)>>(256n-E);
const finDe=x=>x===255?null:new Date(2027,x+1,0,23,59,59);
function lire(code,ap,Q){const t=net(code);if(t.length!==40)return{ok:false,r:t.length?'longueur':'vide'};const v=dec(t);if(v===null)return{ok:false,r:'faux'};const s=v&((1n<<128n)-1n),e=v>>128n&((1n<<E)-1n),c=Number(v>>188n);if(s>=N)return{ok:false,r:'faux'};const R=add(mul(s,G),mul(m(-e,N),Q));if(!R||hs(R,msg(ap,c))!==e)return{ok:false,r:'faux'};const x=c&255;return{ok:true,type:c>>10,niveau:c>>8&3,mois:x,fin:finDe(x)}}
function creer(o,ap,d){const c=o.type<<10|o.niveau<<8|o.mois,t=msg(ap,c);let k=m(sha('k|'+d.toString(16)+'|'+t),N)||1n;const R=mul(k,G),e=hs(R,t),s=m(k+e*d,N),z=enc(BigInt(c)<<188n|e<<128n|s,40);return z.match(/.{5}/g).join('-')}
return{lire,creer,appareil,net,sha,mul,G,N,P,A,B,finDe,TYPES:['Élève','Professeur','Groupe de professeurs','Essai']}
})();
