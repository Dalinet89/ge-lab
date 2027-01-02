/* Bibliothèque de circuits intégrés : L/R = broches à gauche/droite ; « ~ » = barre (actif bas). f(p,s) lit p.X et renvoie les sorties. */
(function(G){
const SEG=[0x3f,6,0x5b,0x4f,0x66,0x6d,0x7d,7,0x7f,0x6f,0,0,0,0,0,0];
const n4=(p,a)=>p[a[0]]|p[a[1]]<<1|p[a[2]]<<2|p[a[3]]<<3, o4=(v,a,o={})=>{a.forEach((k,i)=>o[k]=v>>i&1);return o};
const up=(p,s,k)=>{const o=s['_'+k];s['_'+k]=p[k];return o===0&&p[k]===1},dn=(p,s,k)=>{const o=s['_'+k];s['_'+k]=p[k];return o===1&&p[k]===0};
const seg7=(v,inv,Q)=>{const o={};Q.forEach((k,i)=>o[k]=(v>>i&1)^inv);return o};
const Q7=['QA','QB','QC','QD','QE','QF','QG'];
const gate=(sym,n,f,neg)=>({g:sym,neg,L:n===1?['A']:['A','B','C','D'].slice(0,n),R:['Y'],f:p=>({Y:f(p)?1:0})});
const all=p=>p.A&p.B&(p.C??1)&(p.D??1),any=p=>p.A|p.B|(p.C??0)|(p.D??0);
const sync=(mod,clr)=>({L:['~CLR','~LOAD','ENT','ENP','CLK','A','B','C','D'],R:['QA','QB','QC','QD','RCO'],f(p,s){s.q??=0;const e=up(p,s,'CLK');
  if(!clr&&!p['~CLR'])s.q=0;else if(e){if(clr&&!p['~CLR'])s.q=0;else if(!p['~LOAD'])s.q=n4(p,['A','B','C','D']);else if(p.ENT&&p.ENP)s.q=s.q===mod-1?0:(s.q+1)&15}
  return o4(s.q,['QA','QB','QC','QD'],{RCO:+(p.ENT&&s.q===mod-1)})}});
const C={
  NAND2:gate('&',2,p=>!all(p),1),NAND1:gate('&',1,p=>!p.A,1),AND2:gate('&',2,all),AND3:gate('&',3,all),AND4:gate('&',4,all),OR2:gate('≥1',2,any),NOR2:gate('≥1',2,p=>!any(p),1),XOR2:gate('=1',2,p=>p.A^p.B),INV:gate('1',1,p=>!p.A,1),
  D:{t:'4013',L:['D','CLK','R'],R:['Q','~Q'],f(p,s){s.q??=0;if(up(p,s,'CLK'))s.q=p.D;if(p.R)s.q=0;return{Q:s.q,'~Q':1-s.q}}},
  JK:{t:'74111',L:['J','CLK','K'],R:['Q','~Q'],f(p,s){s.q??=0;const a=s._CLK;s._CLK=p.CLK;if(a===0&&p.CLK===1){s.j=p.J;s.k=p.K}if(a===1&&p.CLK===0&&s.j!==undefined)s.q=s.j?(s.k?1-s.q:1):s.k?0:s.q;return{Q:s.q,'~Q':1-s.q}}},
  74147:{L:['~1','~2','~3','~4','~5','~6','~7','~8','~9'],R:['~A','~B','~C','~D'],f(p){let n=0;for(let i=1;i<10;i++)if(!p['~'+i])n=i;return o4(~n&15,['~A','~B','~C','~D'])}},
  7442:{L:['A','B','C','D'],R:[0,1,2,3,4,5,6,7,8,9].map(i=>'~'+i),f(p){const v=n4(p,['A','B','C','D']),o={};for(let i=0;i<10;i++)o['~'+i]=+(v!==i);return o}},
  7448:{L:['A','B','C','D','~BI','~RBI','~LT'],R:Q7,f(p){let v=n4(p,['A','B','C','D']);v=!p['~BI']?0:!p['~LT']?127:!p['~RBI']&&!v?0:SEG[v];return seg7(v,0,Q7)}},
  7447:{L:['A','B','C','D','~BI','~RBI','~LT'],R:Q7.map(q=>'~'+q),f(p){let v=n4(p,['A','B','C','D']);v=!p['~BI']?0:!p['~LT']?127:!p['~RBI']&&!v?0:SEG[v];return seg7(v,1,Q7.map(q=>'~'+q))}},
  4511:{L:['A','B','C','D','~LT','~BI','LE'],R:Q7,f(p,s){if(!p.LE)s.v=SEG[n4(p,['A','B','C','D'])];return seg7(!p['~LT']?127:!p['~BI']?0:s.v??0,0,Q7)}},
  74151:{L:['X0','X1','X2','X3','X4','X5','X6','X7','A','B','C','~E'],R:['Y','~Y'],f(p){const y=p['~E']?0:p['X'+(p.A|p.B<<1|p.C<<2)];return{Y:y,'~Y':1-y}}},
  74138:{L:['A','B','C','E1','~E2','~E3'],R:[0,1,2,3,4,5,6,7].map(i=>'~Y'+i),f(p){const v=p.E1&&!p['~E2']&&!p['~E3']?p.A|p.B<<1|p.C<<2:-1,o={};for(let i=0;i<8;i++)o['~Y'+i]=+(v!==i);return o}},
  4067:{L:[...Array(16).keys()].map(i=>'X'+i).concat('A','B','C','D','~EN'),R:['X'],f(p){return{X:p['~EN']?0:p['X'+n4(p,['A','B','C','D'])]}}},
  74283:{L:['A0','A1','A2','A3','B0','B1','B2','B3','C0'],R:['S0','S1','S2','S3','C4'],f(p){const v=n4(p,['A0','A1','A2','A3'])+n4(p,['B0','B1','B2','B3'])+p.C0;return o4(v,['S0','S1','S2','S3','C4'])}},
  4560:{L:['A1','A2','A3','A4','B1','B2','B3','B4','CI'],R:['S1','S2','S3','S4','CO'],f(p){const v=n4(p,['A1','A2','A3','A4'])+n4(p,['B1','B2','B3','B4'])+p.CI,c=+(v>9);return o4(c?v+6&15:v,['S1','S2','S3','S4'],{CO:c})}},
  7485:{L:['A0','A1','A2','A3','B0','B1','B2','B3','A<B','A=B','A>B'],R:['QA<B','QA=B','QA>B'],f(p){const a=n4(p,['A0','A1','A2','A3']),b=n4(p,['B0','B1','B2','B3']);return a<b?{'QA<B':1,'QA=B':0,'QA>B':0}:a>b?{'QA<B':0,'QA=B':0,'QA>B':1}:p['A=B']?{'QA<B':0,'QA=B':1,'QA>B':0}:{'QA<B':+!p['A>B'],'QA=B':0,'QA>B':+!p['A<B']}}},
  74381:{L:['A0','A1','A2','A3','B0','B1','B2','B3','CN','S0','S1','S2'],R:['F0','F1','F2','F3','~P','~G'],f(p){const a=n4(p,['A0','A1','A2','A3']),b=n4(p,['B0','B1','B2','B3']),s=p.S0|p.S1<<1|p.S2<<2,f=[0,(b+(a^15)+p.CN),(a+(b^15)+p.CN),a+b+p.CN,a^b,a|b,a&b,15][s];const x=[0,a^15,a,a,a,a,a,15][s],y=[0,b,b^15,b,b,b,b,15][s];return o4(f,['F0','F1','F2','F3'],{'~P':+((x|y)!==15),'~G':+(!(x+y>15))})}},
  4510:{L:['MR','U/~D','~CE','PL','CP','P0','P1','P2','P3'],R:['Q0','Q1','Q2','Q3','~TC'],f(p,s){s.q??=0;const e=up(p,s,'CP'),u=p['U/~D'];if(e&&!p['~CE'])s.q=u?(s.q>=9?0:s.q+1):s.q?s.q-1:9;if(p.PL)s.q=n4(p,['P0','P1','P2','P3']);if(p.MR)s.q=0;return o4(s.q,['Q0','Q1','Q2','Q3'],{'~TC':+!(!p['~CE']&&(u?s.q===9:s.q===0))})}},
  74193:{L:['CLR','UP','DN','~PL','A','B','C','D'],R:['QA','QB','QC','QD','~CO','~BO'],f(p,s){s.q??=0;const u=up(p,s,'UP'),d=up(p,s,'DN');if(u&&p.DN)s.q=s.q+1&15;if(d&&p.UP)s.q=s.q-1&15;if(!p['~PL'])s.q=n4(p,['A','B','C','D']);if(p.CLR)s.q=0;return o4(s.q,['QA','QB','QC','QD'],{'~CO':+!(s.q===15&&!p.UP),'~BO':+!(s.q===0&&!p.DN)})}},
  74160:sync(10,0),74163:sync(16,1),
  7493:{L:['R0(1)','R0(2)','CLKA','CLKB'],R:['QA','QB','QC','QD'],f(p,s){s.a??=0;s.b??=0;if(dn(p,s,'CLKA'))s.a^=1;if(dn(p,s,'CLKB'))s.b=s.b+1&7;if(p['R0(1)']&&p['R0(2)'])s.a=s.b=0;return{QA:s.a,QB:s.b&1,QC:s.b>>1&1,QD:s.b>>2}}},
  7490:{L:['R0(1)','R0(2)','R9(1)','R9(2)','CLKA','CLKB'],R:['QA','QB','QC','QD'],f(p,s){s.a??=0;s.b??=0;if(dn(p,s,'CLKA'))s.a^=1;if(dn(p,s,'CLKB'))s.b=(s.b+1)%5;if(p['R0(1)']&&p['R0(2)'])s.a=s.b=0;if(p['R9(1)']&&p['R9(2)']){s.a=1;s.b=4}return{QA:s.a,QB:s.b&1,QC:s.b>>1&1,QD:s.b>>2}}},
  74164:{L:['A','B','CLK','~MR'],R:[0,1,2,3,4,5,6,7].map(i=>'Q'+i),f(p,s){s.q??=0;if(up(p,s,'CLK'))s.q=(s.q<<1|p.A&p.B)&255;if(!p['~MR'])s.q=0;const o={};for(let i=0;i<8;i++)o['Q'+i]=s.q>>i&1;return o}},
  ULN2803:{L:['1B','2B','3B','4B'],R:['1C','2C','3C','4C'],f(p){return{'1C':1-p['1B'],'2C':1-p['2B'],'3C':1-p['3B'],'4C':1-p['4B']}}},
  ULN2003:{L:['1B','2B'],R:['1C','2C'],f(p){return{'1C':1-p['1B'],'2C':1-p['2B']}}}
};
const A5=['RA0','RA1','RA2','RA3','RA4'],r=(q,a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push('R'+q+i);return o};
const PIC={PIC16F84A:{L:['OSC1','OSC2','~MCLR'],R:[...A5,...r('B',0,7)]},PIC16F628A:{L:['OSC1','OSC2','~MCLR'],R:[...A5,...r('B',0,7)]},
  PIC16F876A:{L:['OSC1','OSC2',...r('A',0,5),'~MCLR'],R:[...r('B',0,7),...r('C',0,7)]},PIC16F877A:{L:['OSC1','OSC2',...r('A',0,5),...r('E',0,2),'~MCLR'],R:[...r('B',0,7),...r('C',0,7),...r('D',0,7)]}};
PIC.PIC16F876=PIC.PIC16F876A;for(const k in PIC)C[k]={...PIC[k],pic:1};
G.CHIPS=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
