/* Interpréteur mikroC + modèle simplifié des PIC16F (ports, TIMER0, interruptions, CAN, LCD, PWM, son). Horloge 4 MHz : 1 cycle = 1 µs. */
(function(G){
const PORTS='abcde';
const REG=['adcon0','adcon1','cmcon','option_reg','intcon','tmr0','adresl','adresh',...[...PORTS].flatMap(p=>['port'+p,'tris'+p])];
const BITN={t0if:2,intf:1,rbif:0,rbie:3,inte:4,t0ie:5,gie:7,peie:6};
const CONST={_lcd_cursor_off:1,_lcd_clear:2,_lcd_return_home:3};
class Cpu{
  constructor(src,hw={}){this.hw=Object.assign({pin:()=>0,an:()=>0,change(){},digit(){}},hw);this.compile(src);this.reset()}
  compile(src){
    const T=[];let line=1,m;const def={};
    src=src.replace(/^[ \t]*#define[ \t]+(\w+)[ \t]+([^\n\/]+?)[ \t]*(?=\n|\/\/|$)/gmi,(q,a,b)=>{def[a.toLowerCase()]=b;return ''});
    const lex=(s,l0,out)=>{line=l0;const re=/(\n)|[ \t\r]+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"([^"\n]*)"|(0b[01]+|0x[0-9a-f]+|\d+\.\d*|\d+)|([a-z_]\w*)|(\+\+|--|<<|>>|[-+*\/%&|^]=|==|!=|<=|>=|&&|\|\||[-+*\/%&|^~!<>=(){};,.:?\[\]])|([\s\S])/gi;
      while(m=re.exec(s)){if(m[1])line++;else if(m[0].startsWith('/*'))line+=m[0].split('\n').length-1;
        else if(m[2]!==undefined)out.push({t:'s',v:m[2],l:line});
        else if(m[3])out.push({t:'n',v:/^0b/i.test(m[3])?parseInt(m[3].slice(2),2):Number(m[3]),f:m[3].includes('.'),l:line});
        else if(m[4]){const v=m[4].toLowerCase();if(def[v]!==undefined&&l0===1){const L=line,li=re.lastIndex,sub=[];lex(def[v],L,sub);sub.forEach(q=>{q.l=L;out.push(q)});line=L;re.lastIndex=li}else out.push({t:'i',v,l:line})}
        else if(m[5])out.push({t:'p',v:m[5],l:line});
        else if(m[6])throw Error(`Ligne ${line}: symbole inconnu «${m[6]}»`)}};
    lex(src,1,T);
    let p=0;const end={t:'e',v:'fin du programme',l:line},cpu=this,alias={},V={},FN={},code=[];
    const E=(l,x)=>{throw Error(`Ligne ${l}: ${x}`)},pk=(k=0)=>T[p+k]||end,is=(v,k=0)=>pk(k).v===v&&pk(k).t==='p',kw=v=>pk().v===v&&pk().t==='i';
    const eat=v=>{if(!is(v)){const a=v===';'&&p?T[p-1]:pk();E(a.l,`il manque le symbole «${v}»`)}return T[p++]};
    const id=()=>pk().t==='i'?T[p++]:E(pk().l,'il manque un nom');
    const TY=/^(const|unsigned|signed|char|int|short|bit|long|float|volatile)$/;
    this.init=[];
    const type=()=>{const w=[];while(pk().t==='i'&&TY.test(pk().v))w.push(T[p++].v);const u=w.includes('unsigned');
      return w.includes('float')?'f':w.includes('bit')?'b':w.includes('char')?(w.includes('signed')?'s8':'u8'):w.includes('short')?(u?'u8':'s8'):w.includes('long')?'l':u?'u16':'s16'};
    const wrap={f:x=>x,b:x=>x&1,u8:x=>x&255,s8:x=>x<<24>>24,u16:x=>x&65535,s16:x=>x<<16>>16,l:x=>Math.trunc(x)};
    const tr=x=>x<0?Math.ceil(x):Math.floor(x);
    const bitRef=(r,b)=>({fl:0,g:()=>{cpu.tick(3);return cpu.rd(r)>>b&1},s:v=>{const o=cpu.R[r];cpu.wr(r,v&1?o|1<<b:o&~(1<<b))}});
    const regRef=r=>({fl:0,g:()=>{cpu.tick(3);return cpu.rd(r)},s:v=>cpu.wr(r,v&255)});
    function bitNo(n,l){let q;if(/^[0-7]$/.test(n))return +n;if(q=/^[bf]([0-7])$/.exec(n))return +q[1];if(q=/^r[a-e]([0-7])$/.exec(n))return +q[1];if(n in BITN)return BITN[n];E(l,`bit «${n}» inconnu`)}
    function ref(){
      const k=id();let n=k.v,q;
      if(alias[n]){const a=alias[n];return a.b===null?regRef(a.r):bitRef(a.r,a.b)}
      if(q=/^r([a-e])([0-7])_bit$/.exec(n))return bitRef('port'+q[1],+q[2]);
      if(q=/^tris([a-e])([0-7])_bit$/.exec(n))return bitRef('tris'+q[1],+q[2]);
      if(q=/^(t0if|intf|rbif|rbie|inte|t0ie|gie|peie)_bit$/.exec(n))return bitRef('intcon',BITN[q[1]]);
      if(REG.includes(n)){if(is('.')){p++;const b=T[p++]||end;return bitRef(n,bitNo(String(b.v),b.l))}return regRef(n)}
      if(n in V){const v=V[n];
        if(is('[')){p++;const i=expr();eat(']');return{fl:0,g:()=>{const a=cpu.M[n];return a[i.g()]??0},s:x=>{cpu.M[n][i.g()]=x&255}}}
        if(v.arr)return{arr:n,fl:0,g:()=>0,s(){}};
        const w=wrap[v.ty];return{fl:v.ty==='f',g:()=>cpu.M[n],s:x=>{cpu.M[n]=w(v.ty==='f'?x:tr(x))}}}
      if(n in CONST)return{fl:0,g:()=>CONST[n]};
      E(k.l,`«${k.v}» n’est pas déclaré`);
    }
    const PR=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
    const OP={'|':(a,b)=>a|b,'^':(a,b)=>a^b,'&':(a,b)=>a&b,'==':(a,b)=>+(a===b),'!=':(a,b)=>+(a!==b),'<':(a,b)=>+(a<b),'>':(a,b)=>+(a>b),'<=':(a,b)=>+(a<=b),'>=':(a,b)=>+(a>=b),'<<':(a,b)=>a<<b,'>>':(a,b)=>a>>b,'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'%':(a,b)=>b?a%b:0};
    function bin(o,a,b){
      if(o==='||')return{fl:0,g:()=>a.g()?1:b.g()?1:0};if(o==='&&')return{fl:0,g:()=>a.g()?(b.g()?1:0):0};
      const fl=(a.fl||b.fl)&&'+-*/'.includes(o);if(o==='/')return fl?{fl,g:()=>{const x=a.g(),y=b.g();return y?x/y:0}}:{fl:0,g:()=>{const x=a.g(),y=b.g();return y?tr(x/y):0}};
      const f=OP[o];return{fl,g:()=>{const x=a.g();return f(x,b.g())}};
    }
    function expr(d=0){if(d===10)return un();let a=expr(d+1);while(pk().t==='p'&&PR[d].includes(pk().v)){const o=T[p++].v;a=bin(o,a,expr(d+1))}
      if(d===0&&is('?')){p++;const b=expr();eat(':');const c=expr(),q=a;a={fl:b.fl||c.fl,g:()=>q.g()?b.g():c.g()}}return a}
    const BE={adc_read:a=>()=>cpu.adc(a[0].g()),adc_get_sample:a=>()=>{const n=cpu.adc(a[0].g());if(cpu.R.adcon1&128){cpu.R.adresl=n&255;cpu.R.adresh=n>>8}else{cpu.R.adresh=n>>2;cpu.R.adresl=n<<6&255}return n},dec2bcd:a=>()=>{const v=a[0].g()&255;return(Math.trunc(v/10)*16+v%10)&255},bcd2dec:a=>()=>{const v=a[0].g();return(v>>4)*10+(v&15)}};
    function args(){eat('(');const a=[];while(!is(')')){if(is('&')){p++;id();a.push({g:()=>0})}else if(pk().t==='s'){const s=T[p++].v;a.push({str:()=>s,g:()=>0})}else{const e=expr();if(e.arr){const n=e.arr;e.str=()=>{const m=cpu.M[n];let s='';for(const c of m){if(!c)break;s+=String.fromCharCode(c)}return s}}a.push(e)}if(is(','))p++;else if(!is(')'))eat(')')}p++;return a}
    function un(){
      if(is('!')){p++;const a=un();return{fl:0,g:()=>a.g()?0:1}}if(is('~')){p++;const a=un();return{fl:0,g:()=>~a.g()}}if(is('-')){p++;const a=un();return{fl:a.fl,g:()=>-a.g()}}
      if(is('(')){if(pk(1).t==='i'&&TY.test(pk(1).v)){p++;const t=type();eat(')');const a=un(),w=wrap[t];return{fl:t==='f',g:()=>w(t==='f'?a.g():tr(a.g()))}}p++;const e=expr();eat(')');return e}
      if(pk().t==='n'){const n=T[p++];return{fl:n.f,g:()=>n.v,k:n.v}}
      if(pk().t==='i'&&BE[pk().v]&&is('(',1)){const f=BE[T[p++].v];return{fl:0,g:f(args())}}
      return ref();
    }
    function decl(){const ty=type(),loc=[];for(;;){const n=id();
        if(kw('at')){p++;const r=id().v;if(!REG.includes(r))E(n.l,`registre «${r}» inconnu`);alias[n.v]={r,b:null}}
        else{let len=null,ini=null;if(is('[')){p++;len=is(']')?0:expr().g();eat(']')}
          V[n.v]={ty,arr:len!==null};
          if(is('=')){p++;if(is('{')){p++;ini=[];while(!is('}')){ini.push(expr().g());if(is(','))p++}p++}else if(pk().t==='s'){ini=[...T[p++].v].map(c=>c.charCodeAt(0)).concat(0)}else{ini=expr()}}
          const nm=n.v;cpu.init.push(()=>{cpu.M[nm]=len!==null?Object.assign(new Array(Math.max(len,ini?ini.length:0)).fill(0),ini||[]):ini?wrap[ty](ini.g()):0});if(ini&&len===null){const w=wrap[ty];loc.push({l:n.l,f:()=>{cpu.M[nm]=w(ini.g())}})}}
        if(is(',')){p++;continue}eat(';');break}return loc}
    const em=(o)=>{code.push(o);return o};let brk=[],cnt=[];
    const BS={delay_ms:a=>({d:()=>a[0].g()*1000}),delay_us:a=>({d:()=>a[0].g()}),
      sound_init:()=>({f(){}}),sound_play:a=>({d:()=>{cpu.freq=a[0].g();cpu.sound=1;return a[1].g()*1000},end(){cpu.sound=0}}),
      adc_init:()=>({f(){}}),pwm1_init:a=>({f(){cpu.pwmf=a[0].g()}}),pwm1_start:()=>({f(){cpu.pwm=1}}),pwm1_stop:()=>({f(){cpu.pwm=0}}),pwm1_set_duty:a=>({f(){cpu.duty=a[0].g()&255;cpu.tick(10)}}),
      lcd_init:()=>({f(){cpu.lcd=[' '.repeat(16),' '.repeat(16)];cpu.tick(2000)}}),lcd_cmd:a=>({f(){if(a[0].g()===2)cpu.lcd=[' '.repeat(16),' '.repeat(16)];cpu.tick(1500)}}),
      lcd_out:a=>({f(){const r=a[0].g()-1,c=a[1].g()-1,s=a[2].str(),o=cpu.lcd[r]||' '.repeat(16);cpu.lcd[r]=(o.slice(0,c)+s+o.slice(c+s.length)).slice(0,16);cpu.tick(400)}}),
      inttostr:a=>cv(a,6),wordtostr:a=>cv(a,5),bytetostr:a=>cv(a,3),shorttostr:a=>cv(a,4)};
    const cv=(a,w)=>({f(){const s=String(a[0].g()).padStart(w);cpu.M[a[1].arr]=[...s].map(c=>c.charCodeAt(0)).concat(0);cpu.tick(60)}});
    function simple(){ // affectation / appel sans ';'
      const l=pk().l;
      if(is('++')||is('--')){const o=T[p++].v[0],r=ref();em({l,f(){r.s(OP[o](r.g(),1))}});return}
      if(pk().t==='i'&&is('(',1)){const n=T[p++];if(BS[n.v]){em({l,...BS[n.v](args())});return}if(BE[n.v]){const f=BE[n.v](args());em({l,f});return}const a=args();if(a.length)E(l,'ici, les fonctions n’acceptent pas d’argument');em({l,call:n.v});return}
      const r=ref();if(!r.s)E(l,'affectation impossible ici');
      if(is('++')||is('--')){const o=T[p++].v[0];em({l,f(){r.s(OP[o](r.g(),1))}});return}
      if(pk().t==='p'&&/^[-+*\/%&|^]=$/.test(pk().v)){const o=T[p++].v[0],e=expr(),q=bin(o,{fl:r.fl,g:r.g},e);em({l,f(){r.s(q.g())}});return}
      eat('=');
      if(pk().t==='i'&&is('=',1)){const s=p;simple();const e=p;p=s;const r2=ref();p=e;em({l,f(){r.s(r2.g())}});return}
      const e=expr();em({l,f(){const v=e.g();r.s(v)}});
    }
    function st(){
      const l=pk().l;
      if(is('{')){p++;while(!is('}')){if(pk()===end)eat('}');st()}p++;return}
      if(is(';')){p++;return}
      if(pk().t==='i'&&TY.test(pk().v)){decl().forEach(em);return}
      if(kw('if')){p++;eat('(');const c=expr();eat(')');const j=em({l,z:c});st();if(kw('else')){p++;const k=em({l:0,j:0});j.to=code.length;st();k.to=code.length}else j.to=code.length;return}
      if(kw('while')){p++;eat('(');const at=code.length,c=expr();eat(')');const j=em({l,z:c});brk.push([]);cnt.push([]);st();cnt.pop().forEach(k=>k.to=at);em({l,j:1,to:at});j.to=code.length;brk.pop().forEach(k=>k.to=code.length);return}
      if(kw('do')){p++;const at=code.length;brk.push([]);cnt.push([]);st();if(!kw('while'))E(pk().l,'il manque while');p++;eat('(');const c=expr();eat(')');eat(';');const q=code.length;cnt.pop().forEach(k=>k.to=q);const j=em({l,z:c});em({l,j:1,to:at});j.to=code.length;brk.pop().forEach(k=>k.to=code.length);return}
      if(kw('for')){p++;eat('(');if(!is(';'))simple();eat(';');const at=code.length,c=is(';')?{g:()=>1}:expr();eat(';');const j=em({l,z:c}),s=p;let d=0;while(!(is(')')&&d===0)){if(pk()===end)eat(')');if(is('('))d++;if(is(')'))d--;p++}const inc=s,has=p>s;p++;brk.push([]);cnt.push([]);st();const q=code.length;cnt.pop().forEach(k=>k.to=q);if(has){const e=p;p=inc;simple();p=e}em({l,j:1,to:at});j.to=code.length;brk.pop().forEach(k=>k.to=code.length);return}
      if(kw('switch')){p++;eat('(');const c=expr();eat(')');eat('{');const cs=[];let df=null;const sw=em({l,sw:c,cs});brk.push([]);while(!is('}')){if(pk()===end)eat('}');if(kw('case')){p++;const v=expr();eat(':');cs.push([v.g(),code.length])}else if(kw('default')){p++;eat(':');df=code.length}else st()}p++;sw.to=df===null?code.length:df;brk.pop().forEach(k=>k.to=code.length);return}
      if(kw('break')){p++;eat(';');if(!brk.length)E(l,'break en dehors d’une boucle');brk[brk.length-1].push(em({l,j:1}));return}
      if(kw('continue')){p++;eat(';');if(!cnt.length)E(l,'continue en dehors d’une boucle');cnt[cnt.length-1].push(em({l,j:1}));return}
      if(kw('return')){p++;eat(';');em({l,ret:1});return}
      simple();eat(';');
    }
    while(p<T.length){
      if(kw('sbit')){p++;const n=id().v;if(!kw('at'))E(pk().l,'il manque at');p++;const l=pk().l,r=id().v;let q;
        if(q=/^r([a-e])([0-7])_bit$/.exec(r))alias[n]={r:'port'+q[1],b:+q[2]};else if(q=/^tris([a-e])([0-7])_bit$/.exec(r))alias[n]={r:'tris'+q[1],b:+q[2]};
        else if(REG.includes(r)&&is('.')){p++;const b=T[p++];alias[n]={r,b:bitNo(String(b.v),b.l)}}else E(l,`broche «${r}» inconnue`);eat(';')}
      else if(kw('void')){p++;const n=id();eat('(');if(kw('void'))p++;eat(')');if(!is('{'))eat('{');FN[n.v]=code.length;st();em({l:T[p-1].l,ret:1})}
      else if(pk().t==='i'&&TY.test(pk().v))decl();
      else E(pk().l,`instruction inattendue «${pk().v}»`);
    }
    if(FN.main===undefined)throw Error('La fonction main est absente');
    for(const o of code)if(o.call){if(FN[o.call]===undefined)E(o.l,`la fonction «${o.call}» n’est pas définie`);o.to=FN[o.call]}
    this.code=code;this.FN=FN;
  }
  reset(){this.R={};for(const r of REG)this.R[r]=r.startsWith('tris')||r==='option_reg'?255:0;this.M={};this.init.forEach(f=>f());this.pc=this.FN.main;this.st=[];this.left=0;this.full=0;this.dend=null;this.T=0;this.bud=0;this.acc=0;this.line=0;this.lcd=[' '.repeat(16),' '.repeat(16)];this.duty=0;this.pwm=0;this.sound=0;this.freq=0;this.halt=false;this.isr=0;this.hw.change()}
  div(){return this.R.option_reg&8?1:2<<(this.R.option_reg&7)}
  t0(n){const d=this.div();this.acc+=n;const k=Math.floor(this.acc/d);if(k){this.acc-=k*d;const v=this.R.tmr0+k;if(v>255)this.R.intcon|=4;this.R.tmr0=v&255}}
  tick(us){this.bud-=us;this.T+=us;if(!(this.R.option_reg&32))this.t0(us)}
  rd(r){const q=r.startsWith('port')&&r[4];if(!q)return this.R[r];const t=this.R['tris'+q];return(this.R[r]&~t|this.hw.pin(q)&t)&255}
  wr(r,v){this.tick(2);if(r==='tmr0')this.acc=0;const o=this.R[r];this.R[r]=v&255;if(o!==this.R[r]&&(r[0]==='p'||r.startsWith('tris')||r==='cmcon'))this.hw.change()}
  out(q,b){return this.R['tris'+q]>>b&1?null:this.R['port'+q]>>b&1}
  adc(c){this.tick(40);const v=Math.max(0,Math.min(5,this.hw.an(c)));return Math.round(v/5*1023)}
  edge(q,b,v){if(q==='a'&&b===4&&this.R.option_reg&32&&v===(this.R.option_reg&16?0:1))this.t0(1);if(q==='b'&&b===0&&v===(this.R.option_reg&64||!(this.R.option_reg!==255)?1:0))this.R.intcon|=2;if(q==='b'&&b>3&&this.R.trisb>>b&1)this.R.intcon|=1}
  irq(){const i=this.R.intcon;return this.FN.interrupt!==undefined&&!this.isr&&i&128&&(i&16&&i&2||i&8&&i&1||i&32&&i&4)}
  run(us){
    this.bud=Math.min(this.bud,0)+us;let n=0;
    while(this.bud>0&&!this.halt){
      if(this.irq()){this.isr=1;this.R.intcon&=127;this.st.push({pc:this.pc,left:this.left,full:this.full,dend:this.dend,i:1});this.pc=this.FN.interrupt;this.left=0;this.full=0;this.dend=null}
      if(this.left>0){let d=Math.min(this.left,this.bud);if(!(this.R.option_reg&32)&&this.R.intcon&32)d=Math.min(d,Math.max(1,(256-this.R.tmr0)*this.div()-this.acc));this.left-=d;this.tick(d);if(this.left<=0){this.left=0;if(this.dend){this.dend();this.dend=null}}continue}
      if(++n>200000){this.T+=this.bud;this.bud=0;break}
      const o=this.code[this.pc];if(!o){this.halt=true;break}if(o.l)this.line=o.l;this.full=0;this.tick(1);
      if(o.f){this.pc++;o.f()}
      else if(o.d){this.pc++;this.full=this.left=o.d();this.dend=o.end||null}
      else if(o.z){this.pc=o.z.g()?this.pc+1:o.to}
      else if(o.call){if(this.st.length>=8){this.halt=true;break}this.st.push({pc:this.pc+1});this.pc=o.to}
      else if(o.ret){const s=this.st.pop();if(!s){this.halt=true;break}this.pc=s.pc;if(s.i){this.isr=0;this.R.intcon|=128;this.left=s.left;this.full=s.full;this.dend=s.dend}}
      else if(o.sw){const v=o.sw.g(),c=o.cs.find(c=>c[0]===v);this.pc=c?c[1]:o.to}
      else{this.pc=o.to;if(o.to===this.pc&&this.code[o.to]===o){this.tick(this.bud);break}}
    }
  }
}
G.Cpu=Cpu;if(typeof module!=='undefined')module.exports={Cpu};
})(typeof window!=='undefined'?window:globalThis);
