/* Parties opératives : cinématique et capteurs. step(dt en s, circuit). */
(function(G){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D={};
const drive=(c,o)=>{for(const n in o){const i=c.inp.find(i=>i.n===n);if(i)i.on=o[n];c.set(n,o[n])}};
D.porte=()=>({pos:0,reset(){this.pos=0},step(dt,c){const N=c.N;this.pos=cl(this.pos+((N.KA1?1:0)-(N.KA2?1:0))*dt*.35,0,1);drive(c,{FO:+(this.pos<=.001),FF:+(this.pos>=.999)})}});
D.monte=()=>({pos:0,reset(){this.pos=0},step(dt,c){const N=c.N;this.pos=cl(this.pos+((N.MON?1:0)-(N.DES?1:0))*dt*.45,0,2.05);const e={};for(const k of[0,1,2])e['E'+k]=+(Math.abs(this.pos-k)<.05);drive(c,e)}});
D.pas=()=>({a:0,i:null,t:0,reset(){this.i=null;this.t=0},step(dt,c){const N=c.N,s=N.b3<<3|N.b2<<2|N.b1<<1|N.b0,k=[9,12,6,3].indexOf(s);if(k>=0){if(this.i!==null){const d=(k-this.i+4)%4;if(d===1)this.t++;if(d===3)this.t--}this.i=k}this.a+=(this.t-this.a)*Math.min(1,dt*18)}});
D.essuie=()=>({a:0,v:0,reset(){},step(dt,c,du){const d=du??(c.cpu.pwm?c.cpu.duty/255:0);this.duty=d;this.v+=(d-this.v)*Math.min(1,dt*3);this.a+=this.v*dt*5}});
D.maison=D.chambre=D.navire=()=>({reset(){},step(){}});
// tri 3e : pièce sur tapis, capteurs In (métal) / I0 (plastique) à 2, I4+Cp à 5, I5 à 8
D.rejet=()=>({ctl:[['good','Pièce assemblée',1],['metal','Pièce métallique',1]],good:1,metal:1,x:-1,out:0,cyl:0,reset(){this.x=-1;this.out=0},step(dt,c){const N=c.N;if(N.Dcy&&this.x<0){this.x=0;this.out=0}
  this.cyl=cl(this.cyl+(N.M1?3:-3)*dt,0,1);if(this.x>=0){if(this.out||this.cyl>.3&&Math.abs(this.x-8)<.7){this.out+=dt*2.2;if(this.out>1.4)this.x=-1}else if(!N.M1)this.x+=dt*1.7;if(this.x>11)this.x=-1}
  const at=p=>+(this.x>=0&&!this.out&&Math.abs(this.x-p)<.6);drive(c,{In:at(2)&this.metal,I0:at(2)&(1-this.metal),I4:at(5),Cp:at(5)&this.good,I5:at(8)})}});
// tri bac : chargement G1, détection à 4, aiguillages 6/8/10, fin 12
D.tapis=()=>({ctl:[['type','Type de pièce',4]],type:1,x:null,g:0,ev:0,z:0,cur:1,reset(){this.x=null;this.g=0;this.ev=0;this.z=0;this.n=[0,0,0,0]},n:[0,0,0,0],step(dt,c){const N=c.N;const p=this.g;this.g=cl(this.g+(N.YV1?2:-2)*dt,0,1);if(this.g>=1&&this.x===null){this.x=0;this.cur=this.type;this.z=0}
  this.ev=Math.max(0,this.ev-dt);if(this.x!==null){const t=this.cur,gate=t<4?4+2*t:12;if(this.z||t<4&&this.x>=gate&&N['YV'+(t+1)]){this.z+=dt*1.8;if(this.z>1.2){this.x=null;this.z=0;this.ev=.4;this.n[t-1]++}}else if(N.KA1){this.x+=dt*2.2;if(this.x>=12.5&&t===4||this.x>13.5){this.x=null;this.ev=.4;this.n[t-1]++}}}
  const q=+(this.x!==null&&Math.abs(this.x-4)<.55),t=this.cur-1;drive(c,{SQ1:+(this.x===null||this.g>0),SQ6:+(this.g>=1),SQ5:+(this.g<=0),SQ2:q&t>>1,SQ3:q&t&1,SQ4:q,SQ13:+(this.ev>0)})}});
G.DEV=D;if(typeof module!=='undefined')module.exports=D;
})(typeof window!=='undefined'?window:globalThis);
