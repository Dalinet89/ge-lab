/* Simulation d'un montage décrit par sa liste de liaisons. */
(function(G){
const C=G.CHIPS||require('./chips.js'),Cpu=G.Cpu||require('./cpu.js').Cpu;
class Circuit{
  constructor(sp,src){this.sp=sp;this.N={VCC:1,GND:0};this.V={};this.T=0;this.dig={};
    this.u=sp.u.map(([type,ref,w])=>({type,ref,w,m:C[type],s:{}}));this.pic=this.u.find(u=>u.m.pic);
    for(const u of this.u)for(const n of Object.values(u.w))if(!(n in this.N))this.N[n]=0;
    this.inp=(sp.i||[]).map(i=>({...i}));this.clk=[];
    for(const i of this.inp){if(i.k==='pot'){this.V[i.n]=i.v;this.N[i.n]=i.v>2?1:0}else if(i.k==='clk'){i.f??=1;i.ph=0;this.N[i.n]=0;this.clk.push(i)}else{i.on=i.on?1:0;this.N[i.n]=i.lo?1-i.on:i.on}}
    this.load(src??null);
  }
  load(src){if(this.pic){const w=this.pic.w,map={};for(const k in w){const m=/^R([A-E])(\d)$/.exec(k);if(m)(map[m[1].toLowerCase()]??=[]).push([+m[2],w[k]])}this.map=map;
      this.inPins=[];
      const hw={pin:q=>{let v=0;for(const[b,n]of map[q]||[])if(this.N[n])v|=1<<b;return v},an:c=>{const n=w['RA'+(c>3?c+1:c)];return this.V[n]??(this.N[n]?5:0)},change:()=>{if(this.cpu)this.settle()}};
      const c=new Cpu(src,hw);this.cpu=c;this.prev={};this.settle()}else this.settle();this.T=0}
  reset(){for(const u of this.u)u.s={};this.T=0;for(const c of this.clk){c.ph=0}if(this.cpu){this.prev={};this.cpu.reset()}this.settle();this.dev?.reset?.()}
  settle(){const N=this.N;
    for(let k=0;k<60;k++){const w=[];
      for(const u of this.u){let o;if(u.m.pic){o={};if(this.cpu)for(const q in this.map)for(const[b]of this.map[q]){const v=this.cpu.out(q,b);if(v!==null)o['R'+q.toUpperCase()+b]=v;}
          if(this.cpu&&u.w.RA5&&(this.cpu.R.cmcon&7)===3){const a=this.V[u.w.RA2]??0,b=this.V[u.w.RA1]??0;o.RA5=+(a>b)^(this.cpu.R.cmcon>>5&1)}}
        else{const p={};for(const x of u.m.L)p[x]=N[u.w[x]]??0;o=u.m.f(p,u.s)}
        for(const x in o)if(u.w[x]!==undefined&&N[u.w[x]]!==o[x])w.push([u.w[x],o[x]])}
      if(!w.length)break;for(const[n,v]of w)N[n]=v}
    if(this.cpu)for(const q in this.map)for(const[b,n]of this.map[q]){const v=N[n]?1:0,k=q+b;if(this.prev[k]!==undefined&&this.prev[k]!==v&&(this.cpu.R['tris'+q]>>b&1)){this.prev[k]=v;this.cpu.edge(q,b,v)}else this.prev[k]=v}
    for(const o of this.sp.o||[])if(o.k==='mux'&&N[o.com]===(o.lo?0:1)){let v=0;o.s.forEach((n,i)=>{if(N[n]^(o.inv?1:0))v|=1<<i});this.dig[o.com]=[v,this.now()]}
    this.onch?.();
  }
  now(){return this.cpu?this.cpu.T:this.T}
  set(n,v){if(this.N[n]===v)return;this.N[n]=v;this.settle()}
  volt(n,v){this.V[n]=v;const d=v>2?1:0;if(this.N[n]!==d)this.N[n]=d;this.settle()}
  sw(i,on){i.on=on;this.set(i.n,i.lo?1-on:on)}
  step(us){while(us>0){let d=us;for(const c of this.clk)if(c.f>0&&!c.off){const h=5e5/c.f;d=Math.min(d,h-c.ph)}d=Math.max(d,1);if(this.cpu)this.cpu.run(d);this.T+=d;us-=d;
      for(const c of this.clk)if(c.f>0&&!c.off){c.ph+=d;if(c.ph>=5e5/c.f-1e-6){c.ph=0;this.set(c.n,1-this.N[c.n])}}}}
  run(us){while(us>0){const d=Math.min(us,20000);this.step(d);us-=d;if(this.dev)this.dev.step(d/1e6,this)}}
}
G.Circuit=Circuit;if(typeof module!=='undefined')module.exports={Circuit};
})(typeof window!=='undefined'?window:globalThis);
