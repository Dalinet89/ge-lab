/* Les 66 activités : titres, recherche, montages (u = circuits, i = entrées, o = sorties, p = programme, dev = partie opérative). */
(function(G){
const R='#e5202b',V='#12a84a',O='#ff8a00',B='#1f78ff',Y='#f7c400';
const sw=(n,t=n,x={})=>({k:'sw',n,t,...x}),bt=(n,t=n,x={})=>({k:'btn',n,t,...x}),ck=(n='H',f=1,t=n,x={})=>({k:'clk',n,f,t,...x}),pot=(n,v,t=n,x={})=>({k:'pot',n,v,t,...x}),bus=(t,s,v=0)=>({k:'bus',t,s,v});
const led=(n,c=R,t=n,x={})=>({k:'led',n,c,t,...x}),bcd=(t,s)=>({k:'bcd',t,s}),seg=(t,s,x={})=>({k:'seg',t,s,...x}),num=(t,s)=>({k:'num',t,s});
const nn=(p,a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(p+i);return o};
const W=(pins,nets,o={})=>{pins.forEach((p,i)=>o[p]=nets[i]);return o};
const RB=(a,b,q='B')=>nn('R'+q,a,b),Q7=['QA','QB','QC','QD','QE','QF','QG'],sg=['a','b','c','d','e','f','g'],gnd=n=>Array(n).fill('GND');
const pic=(m,w)=>['PIC'+m,'U1',{'~MCLR':'VCC',...w}];
const d11=(ref,abcd,pre)=>['4511',ref,W(['A','B','C','D',...Q7],[...abcd,...sg.map(x=>pre+x)],{'~LT':'VCC','~BI':'VCC',LE:'GND'})],s7=(t,pre,x)=>seg(t,sg.map(q=>pre+q),x);
const ABCD=['A','B','C','D'],QQ=['QA','QB','QC','QD'];
const cc=(ref,w)=>['4510',ref,w],PP=nn('P',0,3),Q03=nn('Q',0,3);
const A=[];const add=(id,ar,obj,kw,c)=>A.push({id,ar,obj,kw,c});
const N2=(r,a,b,y)=>['NAND2',r,{A:a,B:b,Y:y}];

add('3T2_A2','لوحة البوابات NAND بالدارة 7400','تحقيق دارة مطبوعة للبوابات المنطقية وتجربتها','carte circuit imprimé ARES typon لوحة مطبوعة بوابة',[
 {t:'7400',u:[N2('U1A','SW1','SW2','S1'),N2('U1B','S1','S1','S2')],i:[sw('SW1'),sw('SW2')],o:[led('S1',R,'D1 = NAND'),led('S2',V,'D2 = AND')]}]);
add('3T3_A2','الجامع النصفي والجامع الكامل','جمع عددين ثنائيين من بت واحد','additionneur demi XOR somme retenue جمع ثنائي',[
 {t:'Demi-additionneur',u:[['XOR2','U1A',{A:'A0',B:'B0',Y:'S0'}],['AND2','U2A',{A:'A0',B:'B0',Y:'C1'}]],i:[sw('A0'),sw('B0',undefined,{on:1})],o:[led('S0'),led('C1',B)]},
 {t:'Additionneur complet',u:[['XOR2','U1A',{A:'Ai',B:'Bi',Y:'x'}],['AND2','U2A',{A:'Ai',B:'Bi',Y:'y'}],['XOR2','U1B',{A:'x',B:'Ci',Y:'Si'}],['AND2','U2B',{A:'x',B:'Ci',Y:'z'}],['OR2','U3A',{A:'z',B:'y',Y:'Ci+1'}]],i:[sw('Ci'),sw('Ai',undefined,{on:1}),sw('Bi',undefined,{on:1})],o:[led('Si'),led('Ci+1',B)]}]);
add('3T3_A3','جامع 4 بت مبرمج','جمع عددين من 4 بت بالمتحكم','additionneur addition programmée جمع',[
 {t:'PIC16F876A',p:'3T3_A3',u:[pic('16F876A',W([...RB(0,7),'RC0',...nn('RA',0,4)],['A0','A1','A2','A3','B0','B1','B2','B3','C0','S0','S1','S2','S3','C4']))],i:[bus('NA',nn('A',0,3),9),bus('NB',nn('B',0,3),7),sw('C0')],o:[...nn('S',0,3).map(n=>led(n,V)),led('C4',R),num('NS',['S0','S1','S2','S3','C4'])]}]);
{const k=nn('t',1,9);add('3T3_A4','المشفّر من عشري إلى BCD','تحويل المفتاح المضغوط إلى رمز BCD','codeur codage décimal BCD 74147 clavier تشفير',[
 {t:'74147',u:[['74147','U1',W([...nn('~',1,9),'~A','~B','~C','~D'],[...k,'A','B','C','D'])]],i:k.map((n,i)=>sw(n,''+(i+1),{lo:1,on:i===4})),o:ABCD.map(n=>led(n,V,n,{lo:1}))},
 {t:'PIC16F628A',p:'3T3_A4',u:[pic('16F628A',W(['RA4',...RB(0,7),...nn('RA',0,3)],[...k,...ABCD]))],i:k.map((n,i)=>sw(n,''+(i+1),{on:i===4})),o:ABCD.map(n=>led(n,V))}])}
{const y=nn('L',0,9);add('3T3_A5','مفكك الترميز من BCD إلى عشري','إضاءة مصباح واحد حسب الرمز','décodeur décodage 7442 فك الترميز',[
 {t:'7442',u:[['7442','U1',W([...ABCD,...nn('~',0,9)],[...ABCD,...y])]],i:ABCD.map((n,i)=>sw(n,n,{on:i===1})),o:y.map((n,i)=>led(n,V,''+i,{lo:1}))},
 {t:'PIC16F876A',p:'3T3_A5',u:[pic('16F876A',W([...nn('RA',0,3),...RB(0,7),'RC0','RC1'],[...ABCD,...y]))],i:ABCD.map((n,i)=>sw(n,n,{on:i===1})),o:y.map((n,i)=>led(n,V,''+i))}])}
{const i=ABCD.map((n,i)=>sw(n,n,{on:i!==1&&i!==3})),x={'~BI':'VCC','~RBI':'VCC','~LT':'VCC'};add('3T3_A6','من BCD إلى شاشة 7 قطع','عرض رقم على شاشة سباعية القطع','transcodage transcodeur 7 segments 7448 7447 afficheur شاشة رقمية',[
 {t:'7448 (cathodes communes)',u:[['7448','U1',W([...ABCD,...Q7],[...ABCD,...sg],{...x})]],i,o:[seg('',sg)]},
 {t:'7447 (anodes communes)',u:[['7447','U1',W([...ABCD,...Q7.map(q=>'~'+q)],[...ABCD,...sg],{...x})]],i,o:[seg('',sg,{inv:1})]},
 {t:'PIC16F876A',p:'3T3_A6',u:[pic('16F876A',W([...RB(0,3),...RB(0,6,'C')],[...ABCD,...sg]))],i,o:[seg('',sg)]}])}
add('3T3_A7','عدد القطع في العلبة','عرض عدد القطع حسب 3 لاقطات','carton pièces capteurs afficheur علبة لاقط',[
 {t:'PIC16F876A',p:'3T3_A7',u:[pic('16F876A',W([...RB(0,2),...RB(0,6,'C')],['S1','S2','S3',...sg]))],i:[sw('S1','S1',{on:1}),sw('S2','S2',{on:1}),sw('S3')],o:[seg('',sg)]}]);
{const af=[sw('A','A',{on:1}),sw('F'),sw('O','O',{on:1})],s=[{k:'buz',n:'S',t:'S'},led('S',O)];
 const eq=(i,a,b,c,y,z,L)=>[N2(i+'1',a,b,L+'1'),N2(i+'2',L+'1',L+'1',L+'2'),N2(i+'3',c,c,L+'3'),N2(i+'4',z,z,L+'4'),N2(i+'5',L+'3',L+'4',L+'5'),N2(i+'6',L+'5',L+'5',L+'6'),N2(i+'7',L+'2',L+'6',L+'7'),N2(i+'8',L+'7',L+'7',y)];
 const lim=[sw('FO','FO',{on:1,auto:1}),sw('FF','FF',{auto:1})];
 add('3T3_A8','الباب المنزلق','التحكم في محرك الباب والجرس','porte coulissante moteur KA1 KA2 sonnerie NAND 74151 باب محرك',[
 {t:'PIC16F84A',p:'3T3_A8',dev:'porte',u:[pic('16F84A',W([...RB(0,4),'RA0','RA1','RA2'],['FO','A','O','F','FF','KA1','KA2','S']))],i:[sw('A','A',{on:1}),sw('F'),sw('O'),...lim],o:[led('KA1',B,'KA1'),led('KA2',V,'KA2'),{k:'buz',n:'S',t:'S'}]},
 {t:'KA1 et KA2 en NAND',dev:'porte',u:[...eq('U1.','A','F','O','KA1','FF','m'),...eq('U2.','A','O','F','KA2','FO','n')],i:[sw('A','A',{on:1}),sw('F'),sw('O'),...lim],o:[led('KA1',B),led('KA2',V)]},
 {t:'Alarme en NAND',u:[N2('U1','F','O','n1'),N2('U2','F','F','n2'),N2('U3','O','O','n3'),N2('U4','A','A','n4'),N2('U5','n2','n3','n5'),N2('U6','n5','n4','n6'),N2('U7','n1','n6','S')],i:af,o:s},
 {t:'Alarme avec 74151',u:[['74151','U1',W([...nn('X',0,7),'A','B','C','~E','Y'],['GND','VCC','VCC','VCC','GND','GND','GND','VCC','O','F','A','GND','S'])]],i:af,o:s}])}
{const x=v=>nn('X',0,15).map((_,i)=>[0,6,9,15].includes(i)===v?'VCC':'GND'),i=['A','B','C','D','~EN'];add('3T3_A9','عنابر السفينة','مراقبة توازن الحمولة بين 4 عنابر','soutes navire équilibre multiplexeur 4067 سفينة توازن',[
 {t:'2 × 4067',dev:'navire',u:[['4067','U1',W([...nn('X',0,15),...i,'X'],[...x(true),'a','b','c','d','GND','AE'])],['4067','U2',W([...nn('X',0,15),...i,'X'],[...x(false),'a','b','c','d','GND','AD'])]],i:['a','b','c','d'].map((n,k)=>sw(n,n,{on:k===0||k===3})),o:[led('AE',V,'AE'),led('AD',R,'AD')]}])}
add('3T4_A2','القلاب RS','ذاكرة بسيطة ببوابات NAND','bascule RS mémoire Set Reset قلاب ذاكرة',[
 {t:'4 NAND',u:[N2('U1A','S','S','s'),N2('U1B','R','R','r'),N2('U1C','s','Qb','Q'),N2('U1D','r','Q','Qb')],i:[bt('S'),bt('R')],o:[led('Q',R),led('Qb',Y,'Q̅')]}]);
add('3T4_A3','القلاب JK','قلاب متزامن بمدخلين J وK','bascule JK 74111 synchrone front قلاب',[
 {t:'74111',u:[['JK','U1',{J:'J',CLK:'H',K:'K',Q:'Q','~Q':'Qb'}]],i:[sw('J','J',{on:1}),sw('K','K',{on:1}),bt('H')],o:[led('Q',R),led('Qb',Y,'Q̅')]}]);
add('3T4_A4','القلاب D','نقل D إلى Q عند الجبهة الصاعدة','bascule D 4013 front montant قلاب',[
 {t:'4013',u:[['D','U1',{D:'D',CLK:'H',R:'GND',Q:'Q','~Q':'Qb'}]],i:[sw('D','D',{on:1}),bt('H')],o:[led('Q',R),led('Qb',B,'Q̅')]}]);
add('3T4_A5','القلاب T','قسمة تردد الساعة على 2','bascule T diviseur fréquence D JK قلاب قسمة التردد',[
 {t:'Bascule D (4013)',u:[['D','U1',{D:'Qb',CLK:'X',R:'GND',Q:'Y','~Q':'Qb'}]],i:[ck('X',2)],o:[led('X',B),led('Y',R)]},
 {t:'Bascule JK (74111)',u:[['JK','U1',{J:'VCC',CLK:'X',K:'VCC',Q:'Y'}]],i:[ck('X',2)],o:[led('X',B),led('Y',R)]}]);
{const q=(w)=>['7493','U1',W([...QQ,'CLKA','CLKB'],[...QQ,'H','QA'],w)],L=[led('QD',O),led('QC',V),led('QB',R),led('QA',B),num('N',QQ)];
 add('3T4_A6','عدّاد modulo 16','العد من 0 إلى 15','compteur 7493 modulo 16 asynchrone عداد',[{t:'7493',u:[q({'R0(1)':'GND','R0(2)':'GND'})],i:[ck('H',2)],o:L}]);
 add('3T4_A7','عدّاد modulo 10 و modulo 8','تقصير دورة العدّاد 7493','compteur 7493 modulo 10 modulo 8 عداد',[{t:'Modulo 10',u:[q({'R0(1)':'QB','R0(2)':'QD'})],i:[ck('H',2)],o:L},
  {t:'Modulo 8',u:[['7493','U1',W(['QB','QC','QD','CLKB','CLKA','R0(1)','R0(2)'],['QB','QC','QD','H','GND','GND','GND'])]],i:[ck('H',2)],o:[led('QD',B),led('QC',Y),led('QB',V),num('N',['QB','QC','QD'])]}]);
 const z={'R0(1)':'GND','R0(2)':'GND','R9(1)':'GND','R9(2)':'GND'},d=(a)=>['7448','U2',W([...ABCD,...Q7],[...a,...sg],{'~BI':'VCC','~RBI':'VCC','~LT':'VCC'})];
 add('3T4_A8','عدّاد مع شاشة رقمية','عد القطع وعرض العدد','compteur 7490 7448 afficheur modulo 10 modulo 5 عداد شاشة',[{t:'Modulo 10',u:[['7490','U1',W([...QQ,'CLKA','CLKB'],[...QQ,'H','QA'],{...z})],d(QQ)],i:[ck('H',2)],o:[seg('',sg),num('N',QQ)]},
  {t:'Modulo 5',u:[['7490','U1',W(['QB','QC','QD','CLKB','CLKA'],['QB','QC','QD','H','GND'],{...z})],d(['QB','QC','QD','GND'])],i:[ck('H',2)],o:[seg('',sg),num('N',['QB','QC','QD'])]}])}
add('3T4_A9','سجل الإزاحة بقلابات D','إزاحة المعلومة من قلاب إلى آخر','registre à décalage bascules D سجل إزاحة',[
 {t:'3 bascules D',u:[['D','A',{D:'C',CLK:'CLK',R:'RAZ',Q:'QA'}],['D','B',{D:'QA',CLK:'CLK',R:'RAZ',Q:'QB'}],['D','C',{D:'QB',CLK:'CLK',R:'RAZ',Q:'QC'}]],i:[sw('C','C',{on:1}),bt('CLK'),bt('RAZ')],o:[led('QA',B),led('QB',R),led('QC',O)]}]);
add('3T4_A10','سجل الإزاحة 74164','تحويل تسلسلي إلى متوازٍ على 8 بت','registre 74164 série parallèle سجل إزاحة',[
 {t:'74164',u:[['74164','U1',W(['A','B','CLK','~MR',...nn('Q',0,7)],['A','A','CLK','MR',...nn('Q',0,7)])]],i:[sw('A','A',{on:1}),bt('CLK'),bt('MR','M̅R̅',{lo:1})],o:nn('Q',0,7).map(n=>led(n,V))}]);
add('3T4_A11','عدّاد بالمؤقت TIMER0','عد النبضات على RA4','TIMER0 compteur RA4 T0CKI مؤقت عداد',[
 {t:'PIC16F84A',p:'3T4_A11',u:[pic('16F84A',W(['RA4',...RB(0,6)],['A',...sg]))],i:[bt('A','A (RA4)')],o:[seg('',sg)]}]);
add('3T42_A8','منظومة فرز: منطقة الطرد','طرد القطعة غير المجمّعة بالذراع C2','système de tri rejet GRAFCET vérin tapis فرز طرد سير ناقل',[
 {t:'PIC16F876',p:'3T4_A8',dev:'rejet',u:[pic('16F876',W([...RB(0,5,'C'),'RB0'],['Dcy','Cp','In','I0','I4','I5','M1']))],i:[bt('Dcy'),...['In','I0','I4','Cp','I5'].map(n=>sw(n,n,{auto:1}))],o:[led('M1',R,'M1 (C2)')]}]);
add('3T6_A2','إنارة منزل','تشغيل مصباحين بقاطعين','éclairage maison lampe S1 S2 إنارة منزل مصباح',[
 {t:'PIC16F84A',p:'3T6_A2',dev:'maison',u:[pic('16F84A',W(nn('RA',0,3),['S1','S2','V2','V1']))],i:[sw('S1','S1',{on:1}),sw('S2')],o:[led('V1',R),led('V2',Y)]}]);
add('3T6_A3','إشارة المرور','تنظيم تقاطع في وضعي النهار والليل','feu tricolore carrefour mode jour nuit إشارة ضوئية تقاطع مرور',[
 {t:'Carrefour',frame:'feu.html',p:'3T6_A3_complet',more:['3T6_A3_jour','3T6_A3_nuit','3T6_A3_voyant'],u:[pic('16F84A',W(['RA0','RA3','RB0','RB1','RB2','RB4','RB5','RB6'],['S1','J','T1','O1','V1','T2','O2','V2']))],i:[sw('S1','S1',{on:1})],o:[led('T1',R),led('O1',O),led('V1',V),led('T2',R),led('O2',O),led('V2',V),led('J',Y)]},
 {t:'Carte',p:'3T6_A3_complet',more:['3T6_A3_jour','3T6_A3_nuit','3T6_A3_voyant'],u:[pic('16F84A',W(['RA0','RA3','RB0','RB1','RB2','RB4','RB5','RB6'],['S1','J','T1','O1','V1','T2','O2','V2']))],i:[sw('S1','S1',{on:1})],o:[led('T1',R),led('O1',O),led('V1',V),led('T2',R),led('O2',O),led('V2',V),led('J',Y)]}]);
add('3T6_A4','غرفة الطفل','التحكم في مصباح السقف والمقبس','chambre enfant prise plafond lampe غرفة طفل مقبس',[
 {t:'PIC16F84A',p:'3T6_A4',dev:'chambre',u:[pic('16F84A',W(['RA0','RA1','RB0','RB1'],['SP','SL','P','L']))],i:[sw('SP'),sw('SL')],o:[led('L',R,'L'),led('P',O,'P')]}]);
{const u=w=>[pic('16F84A',{...W(RB(0,3),['b0','b1','b2','b3']),...w}),['ULN2803','U2',W(['1B','2B','3B','4B','1C','2C','3C','4C'],['b0','b1','b2','b3','P','Q','R','S'])]],o=['b0','b1','b2','b3'].map((n,i)=>led(n,O,'RB'+i));
 add('3T9_A2','محرك الخطوة في اتجاه واحد','تدوير محرك الخطوة خطوة خطوة','moteur pas à pas sens horaire ULN2803 محرك خطوة',[{t:'PIC16F84A',p:'3T9_A2',dev:'pas',u:u({}),i:[],o}]);
 add('3T9_A3','محرك الخطوة في الاتجاهين','اختيار اتجاه الدوران بقاطعين','moteur pas à pas inversion sens trigonométrique محرك خطوة اتجاه',[{t:'PIC16F84A',p:'3T9_A3',dev:'pas',u:u({RA0:'SH',RA1:'ST'}),i:[sw('SH','SH',{lo:1,on:1}),sw('ST','ST',{lo:1})],o}])}
/* ---------------- BAC ---------------- */
{const o=[led('veille',V,'mode_veille'),led('flash',O,'voyant_flash'),{k:'buz',snd:1,t:'sirène'}],reg=RB(0,7,'C'),rn=['RBIF','INTF','T0IF','RBIE','INTE','T0IE','PEIE','GIE'],rg=rn.map(n=>led(n,R));
 const w=x=>W(['RA0','RB1','RB2','RB3'],['armer','veille','flash','sirene'],x),k='interruption INTCON alarme مقاطعة إنذار ';
 add('BT1S1_A2','المقاطعة على RB0','إطلاق الإنذار فور كشف الدخيل',k+'RB0 INT intrusion',[{t:'PIC16F876A',p:'BT1S1_A2',u:[pic('16F876A',w({RB0:'intrusion'}))],i:[sw('armer','icone_armer',{on:1}),bt('intrusion','detect_intrusion')],o}]);
 add('BT1S1_A4','بتات السجل INTCON','متابعة GIE وINTE وINTF أثناء المقاطعة',k+'GIE INTE INTF registre سجل',[{t:'PIC16F876A',p:'BT1S1_A4',u:[pic('16F876A',w({RB0:'intrusion',...W(reg,rn)}))],i:[sw('armer','icone_armer',{on:1}),bt('intrusion','detect_intrusion')],o:[...o,...rg]}]);
 const z=nn('zone',1,4);add('BT1S1_A5','المقاطعة على RB4 إلى RB7','مراقبة 4 مناطق بمقاطعة واحدة',k+'RBI zones مناطق',[{t:'PIC16F876A',p:'BT1S1_A5',u:[pic('16F876A',w({...W(RB(4,7),z),...W(reg,rn)}))],i:[sw('armer','icone_armer',{on:1}),...z.map(n=>bt(n,'Detect_'+n))],o:[...o,...rg]}])}
{const c=(id,ar,obj,kw)=>add(id,ar,obj,'TIMER0 temporisation prédiviseur مؤقت توقيت '+kw,[{t:'PIC16F876A',p:id,u:[pic('16F876A',W(['RA0','RB1','RB6','RB7'],['armer','veille','CE','RST']))],i:[sw('armer','icone_armer')],o:[led('veille',V,'mode_veille'),led('CE',B),led('RST',R),{k:'chrono',ce:'CE',rst:'RST',t:'afficheur_tempo'}]}]);
 c('BT1S2_A2','مدة دورة TIMER0','قياس زمن دورة عدّ واحدة (1024 µs)','cycle comptage');c('BT1S2_A3','تأخير 0,5 ثانية','عد 8 دورات للحصول على 0,52 ثانية','0,5 s');c('BT1S2_A4','تأخير 30 ثانية','وميض ثم تفعيل الحراسة بعد 30 ثانية','30 s')}
{const b=[...nn('d',0,9)];add('BT1S3_A3','التحويل من تماثلي إلى رقمي','قراءة الجهد على 10 بت','CAN conversion analogique numérique ADRESH ADRESL تحويل رقمي',[{t:'PIC16F876A',p:'BT1S3_A3',u:[pic('16F876A',W(['RA2',...RB(0,7),'RC0','RC1'],['Uc',...b]))],i:[pot('Uc',2.5,'Uc')],o:[...b.map((n,i)=>led(n,i>7?O:V,''+i)),num('N',b)]}]);
 const xy=[pot('Vx',1.35),pot('Vy',3.4)],l=['RS','EN','D4','D5','D6','D7'];
 add('BT1S3_A4','أيقونة شاشة اللمس','تحديد موضع اللمس وعرضه على LCD','icône tactile écran LCD Px Py شاشة لمس',[{t:'Avec LCD',p:'BT1S3_A4_prog3',u:[pic('16F876A',W(['RA0','RA1','RB0',...RB(0,5,'C')],['Vx','Vy','armer',...l]))],i:xy,o:[led('armer',V,'icone_armer'),{k:'lcd',s:l}]},
  {t:'Sans LCD',p:'BT1S3_A4_prog2',u:[pic('16F876A',W(['RA0','RA1','RB0'],['Vx','Vy','armer']))],i:xy,o:[led('armer',V,'icone_armer')]}]);
 add('BPROJ1','مشروع: نظام إنذار','تفعيل باللمس، ثم 30 ثانية، ثم حراسة وإنذار','projet alarme maison sirène مشروع إنذار',[{t:'PIC16F876A',p:'BPROJ1',u:[pic('16F876A',W(['RA0','RA1','RB0','RC0','RC1','RC2','RC3','RC6','RC7'],['Vx','Vy','intrusion','armer','veille','flash','sirene','CE','RST']))],i:[...xy,sw('intrusion','detect_intrusion')],o:[led('armer',B,'icone_armer'),led('veille',V,'mode_veille'),led('flash',O,'voyant_flash'),{k:'buz',snd:1,t:'sirène'},{k:'chrono',ce:'CE',rst:'RST',t:'compteur temps'}]}])}
{const a=nn('a',0,7),b=nn('b',0,7),s=nn('s',0,8),L=(q,c=R)=>q.map(n=>led(n,c));
 const add4=(r,A,B,c0,S,c4)=>['74283',r,W([...nn('A',0,3),...nn('B',0,3),'C0',...nn('S',0,3),'C4'],[...A,...B,c0,...S,...(c4?[c4]:[])].concat(c4?[]:['nc4']))];
 const bc=(r,A,B,ci,S,co)=>['4560',r,W([...nn('A',1,4),...nn('B',1,4),'CI',...nn('S',1,4),'CO'],[...A,...B,ci,...S,co])];
 add('BT2_A2','جمع الوقود المضاف (FP1)','Nt = Nc + Na بالدارات وبالمتحكم','addition additionneur 74283 7483 4560 BCD FP1 autonomie جمع وقود',[
 {t:'PIC16F877A',p:'BT2_A2',u:[pic('16F877A',W([...RB(0,7),...RB(0,7,'C'),...RB(0,7,'D'),'RA0'],[...s.slice(0,8),...a,...b,'s8']))],i:[bus('Nc',a,41),bus('Na',b,66)],o:[...L(s),num('Nt',s)]},
 {t:'74283 (8 bits)',u:[add4('U1',a.slice(0,4),b.slice(0,4),'GND',s.slice(0,4),'c4'),add4('U2',a.slice(4),b.slice(4),'c4',s.slice(4,8),'s8')],i:[bus('Nc',a,41),bus('Na',b,66)],o:[...L(s),num('Nt',s)]},
 {t:'74283 (4 bits)',u:[add4('U1',a.slice(0,4),b.slice(0,4),'C0',s.slice(0,4),'s4')],i:[bus('Nc',a.slice(0,4),5),bus('Na',b.slice(0,4),9),sw('C0')],o:[...L(s.slice(0,5)),num('Nt',s.slice(0,5))]},
 {t:'4560 (1 chiffre)',u:[bc('U1',a.slice(0,4),b.slice(0,4),'C0',s.slice(0,4),'co'),d11('U2',s.slice(0,4),'u'),d11('U3',['co','GND','GND','GND'],'d')],i:[bus('Nc',a.slice(0,4),7),bus('Na',b.slice(0,4),6),sw('C0')],o:[s7('10','d'),s7('1','u')]},
 {t:'4560 (2 chiffres)',u:[bc('U1',a.slice(0,4),b.slice(0,4),'GND',s.slice(0,4),'c1'),bc('U2',a.slice(4),b.slice(4),'c1',s.slice(4,8),'c2'),d11('U3',s.slice(0,4),'u'),d11('U4',s.slice(4,8),'d'),d11('U5',['c2','GND','GND','GND'],'c')],i:[{...bus('Nc',a,0x41),bcd:1},{...bus('Na',b,0x66),bcd:1}],o:[s7('100','c'),s7('10','d'),s7('1','u')]}]);
 const m=nn('m',0,7),r=nn('r',0,7);
 add('BT2_A3','طرح المسافة المقطوعة (FP2)','Nr = Nt − Np بالمتمّم إلى 2','soustraction soustracteur complément 74283 FP2 طرح',[
 {t:'PIC16F877A',p:'BT2_A3',u:[pic('16F877A',W([...RB(0,7),...RB(0,7,'C'),...RB(0,7,'D')],[...r,...a,...b]))],i:[bus('Nt',a,112),bus('Np',b,79)],o:[...L(r),num('Nr',r)]},
 {t:'74283 + inverseurs',u:[...b.map((n,i)=>['INV','U'+(3+(i>5))+'.'+(i%6+1),{A:n,Y:m[i]}]),add4('U1',a.slice(0,4),m.slice(0,4),'VCC',r.slice(0,4),'c4'),['74283','U2',W([...nn('A',0,3),...nn('B',0,3),'C0',...nn('S',0,3)],[...a.slice(4),...m.slice(4),'c4',...r.slice(4)])]],i:[bus('Nt',a,112),bus('Np',b,79)],o:[...L(r),num('Nr',r)]}]);
 const cp=(r,A,B,ci,co)=>['7485',r,W([...nn('A',0,3),...nn('B',0,3),'A<B','A=B','A>B','QA<B','QA=B','QA>B'],[...A,...B,...ci,...co])];
 add('BT2_A4','مقارنة المسافة المتبقية (FP3)','تنبيه السائق عندما Nr أصغر من Nm','comparaison comparateur 7485 FP3 مقارنة',[
 {t:'PIC16F877A',p:'BT2_A4',u:[pic('16F877A',W([...RB(0,7),...RB(0,7,'C'),'RA0','RA1','RA2','RE0'],[...a,...b,'H1','H2','H3','EV']))],i:[bus('Nr',a,25),bus('Nm',b,30),sw('EV','EV',{on:1})],o:[led('H1',R,'Nr>Nm'),led('H2',V,'Nr=Nm'),led('H3',O,'Nr<Nm')]},
 {t:'7485 (8 bits)',u:[cp('U1',a.slice(0,4),b.slice(0,4),['GND','VCC','GND'],['lt','eq','gt']),cp('U2',a.slice(4),b.slice(4),['lt','eq','gt'],['T','x1','x2'])],i:[bus('Nr',a,25),bus('Nm',b,30)],o:[led('T',O,'Nr<Nm')]},
 {t:'7485 (4 bits)',u:[cp('U1',a.slice(0,4),b.slice(0,4),['cl','ce','cg'],['lt','eq','gt'])],i:[bus('Nr',a.slice(0,4),5),bus('Nm',b.slice(0,4),9),sw('cl','A<B'),sw('ce','A=B',{on:1}),sw('cg','A>B')],o:[led('lt',O,'Q A<B'),led('eq',V,'Q A=B'),led('gt',R,'Q A>B')]}]);
 const x=nn('BT',0,7);add('BT2_A6','المنتقي 74151','اختيار مدخل واحد من 8','multiplexeur 74151 منتقي',[{t:'74151',u:[['74151','U2',W([...nn('X',0,7),'A','B','C','~E','Y'],[...x,'A','B','C','GND','S'])]],i:[...x.map((n,i)=>sw(n,n,{on:i===5})),sw('A','A',{on:1}),sw('B'),sw('C','C',{on:1})],o:[led('S',O)]}]);
 const y=nn('Q',0,7);add('BT2_A7','الموزّع 74138','تفعيل مخرج واحد من 8','démultiplexeur décodeur 74138 موزع',[{t:'74138',u:[['74138','U1',W(['A','B','C','E1','~E2','~E3',...nn('~Y',0,7)],['A','B','C','VCC','GND','GND',...y])]],i:[sw('A'),sw('B','B',{on:1}),sw('C')],o:y.map(n=>led(n,O,n+' = 0',{lo:1}))}]);
 const F=nn('F',0,3);add('BT2_A8','وحدة الحساب والمنطق 74381','عمليات حسابية ومنطقية على 4 بت','UAL unité arithmétique logique 74381 حساب منطق',[{t:'74381',u:[['74381','U1',W([...nn('A',0,3),...nn('B',0,3),'CN','S0','S1','S2',...F],[...nn('A',0,3),...nn('B',0,3),'Cn','S0','S1','S2',...F])]],i:[bus('A',nn('A',0,3),5),bus('B',nn('B',0,3),3),sw('Cn'),bus('S',['S0','S1','S2'],3)],o:[...F.map(n=>led(n,O)),num('F',F)]}]);
 const f5=nn('F',0,4);add('BT2_A9','وحدة حساب بالمتحكم','7 عمليات مبرمجة على عددين','UAL PIC16F877A حساب منطق عمليات',[{t:'PIC16F877A',p:'BT2_A9',u:[pic('16F877A',W([...RB(0,4),...RB(0,3,'C'),...RB(0,3,'D'),...nn('RE',0,2)],[...f5,...nn('A',0,3),...nn('B',0,3),'E0','E1','E2']))],i:[bus('A',nn('A',0,3),6),bus('B',nn('B',0,3),3),bus('E',['E0','E1','E2'],4)],o:[...f5.map(n=>led(n,O)),num('F',f5)]}]);
 const c=nn('c',0,7),h=nn('h',0,3);add('BPROJ2','مشروع: مسافة السير المتبقية','حساب المسافة المتبقية وعرضها على 3 شاشات','projet autonomie voiture FP1 FP2 FP3 multiplexage مشروع سيارة وقود',[{t:'PIC16F877A',p:'BPROJ2',u:[pic('16F877A',W([...RB(0,7),...RB(0,7,'C'),...RB(0,7,'D'),...nn('RA',0,3),'RA5','RE0','RE1','RE2'],[...a,...c,...b,...h,'T','ku','kd','kc'])),['7447','U2',W([...ABCD,...Q7.map(q=>'~'+q)],[...h,...sg],{'~BI':'VCC','~RBI':'VCC','~LT':'VCC'})]],i:[bus('Nc',c,41),bus('Na',a,66),bus('Np',b,30)],o:[{k:'mux',t:'100',s:sg,inv:1,com:'kc',lo:1},{k:'mux',t:'10',s:sg,inv:1,com:'kd',lo:1},{k:'mux',t:'1',s:sg,inv:1,com:'ku',lo:1},led('T',O,'Nr<30')]}])}
{const u=nn('u',0,3),d=nn('d',0,3),dd=[d11('U3',u,'u'),d11('U4',d,'d')],so=[s7('10','d'),s7('1','u')],two=(w1,w2)=>[cc('U1',W([...PP,...Q03],[...gnd(4),...u],w1)),cc('U2',W([...PP,...Q03],[...gnd(4),...d],w2)),...dd],H=(f=2)=>ck('H',f);
 add('BT3S1_A2','العدّاد التصاعدي والتنازلي 4510','عد وعد تنازلي مع تغيير الدورة','compteur décompteur 4510 modulo 5 modulo 24 modulo 100 cascade عداد تنازلي',[
 {t:'Essai du 4510',u:[cc('U1',W(['MR','U/~D','~CE','PL','CP',...PP,...Q03],['MR','UD','CE','PL','CP','VCC','GND','VCC','GND',...u]))],i:[bt('CP'),sw('UD','U/D̅',{on:1}),sw('CE','C̅E̅'),bt('PL','PL (5)'),bt('MR')],o:[...u.slice().reverse().map(n=>led(n,O,'Q'+n[1])),num('N',u)]},
 {t:'Compteur modulo 5',u:[cc('U1',W([...PP,...Q03],[...gnd(4),...u],{MR:'r','U/~D':'VCC','~CE':'GND',PL:'GND',CP:'H'})),['AND2','U2',{A:'u0',B:'u2',Y:'r'}]],i:[H()],o:[bcd('',u)]},
 {t:'Décompteur modulo 5',u:[cc('U1',W([...PP,...Q03],['GND','GND','VCC','GND',...u],{MR:'GND','U/~D':'GND','~CE':'GND',PL:'r',CP:'H'})),['AND2','U2',{A:'u0',B:'u3',Y:'r'}]],i:[H()],o:[bcd('',u)]},
 {t:'Modulo 100 (synchrone)',u:two({MR:'RAZ','U/~D':'VCC','~CE':'GND',PL:'GND',CP:'H','~TC':'tc'},{MR:'RAZ','U/~D':'VCC','~CE':'tc',PL:'GND',CP:'H'}),i:[H(4),bt('RAZ')],o:so},
 {t:'Modulo 24 (asynchrone)',u:[...two({MR:'r','U/~D':'VCC','~CE':'GND',PL:'GND',CP:'H','~TC':'tc'},{MR:'r','U/~D':'VCC','~CE':'GND',PL:'GND',CP:'tc'}),['AND2','U5',{A:'u2',B:'d1',Y:'x'}],['OR2','U6',{A:'RAZ',B:'x',Y:'r'}]],i:[H(4),bt('RAZ')],o:so},
 {t:'Décompteur modulo 100',u:[cc('U1',W([...PP,...Q03],['VCC','GND','GND','VCC',...u],{MR:'GND','U/~D':'GND','~CE':'GND',PL:'Init',CP:'H','~TC':'tc'})),cc('U2',W([...PP,...Q03],['VCC','GND','GND','VCC',...d],{MR:'GND','U/~D':'GND','~CE':'tc',PL:'Init',CP:'H'})),...dd],i:[H(4),bt('Init')],o:so}]);
 const q=nn('Q',0,7),L8=[...q.slice().reverse().map(n=>led(n,O)),num('N',q)],g=(r,w,ab,o)=>['74193',r,W([...ABCD,...QQ],[...ab,...o],w)],lo=q.slice(0,4),hi=q.slice(4);
 add('BT3S1_A4','العدّاد 74193','ربط عدّادين ثنائيين على التتالي','compteur décompteur 74193 modulo 24 cascade عداد تنازلي',[
 {t:'Essai du 74193',u:[g('U1',{CLR:'CLR',UP:'UP',DN:'DN','~PL':'PL'},['VCC','GND','VCC','GND'],lo)],i:[bt('UP','UP',{lo:1}),bt('DN','DOWN',{lo:1}),bt('CLR'),bt('PL','P̅L̅ (5)',{lo:1})],o:[...lo.slice().reverse().map(n=>led(n,O)),num('N',lo)]},
 {t:'Compteur modulo 24',u:[g('U1',{CLR:'GND',UP:'H',DN:'VCC','~PL':'pl','~CO':'co'},gnd(4),lo),g('U2',{CLR:'GND',UP:'co',DN:'VCC','~PL':'pl'},gnd(4),hi),['AND2','U3',{A:'Q3',B:'Q4',Y:'x'}],['NOR2','U4',{A:'Init',B:'x',Y:'pl'}]],i:[H(4),bt('Init')],o:L8},
 {t:'Décompteur modulo 24',u:[g('U1',{CLR:'GND',UP:'VCC',DN:'H','~PL':'pl','~BO':'bo'},['VCC','VCC','VCC','GND'],lo),g('U2',{CLR:'GND',UP:'VCC',DN:'bo','~PL':'pl'},['VCC','GND','GND','GND'],hi),['AND4','U3A',W([...ABCD,'Y'],[...lo,'x'])],['AND4','U3B',W([...ABCD,'Y'],[...hi,'y'])],['AND2','U4',{A:'x',B:'y',Y:'z'}],['NOR2','U5',{A:'Init',B:'z',Y:'pl'}]],i:[H(4),bt('Init')],o:L8}]);
 const s0=(t,r,w,o,ab=gnd(4))=>[t,r,W([...ABCD,...QQ],[...ab,...o],{CLK:'H',...w})];
 add('BT3S1_A6','العدّاد المتزامن 74160','دورة 8 بطريقتين، ثم دورة 24','compteur synchrone 74160 modulo 8 modulo 24 LOAD CLR عداد متزامن',[
 {t:'Modulo 8 (C̅L̅R̅)',u:[s0('74160','U1',{'~CLR':'r','~LOAD':'VCC',ENT:'VCC',ENP:'VCC'},u),['NOR2','U2',{A:'Init',B:'u3',Y:'r'}]],i:[H(),bt('Init')],o:[bcd('',u)]},
 {t:'Modulo 8 (L̅O̅A̅D̅)',u:[s0('74160','U1',{'~CLR':'VCC','~LOAD':'r',ENT:'VCC',ENP:'VCC'},u),['AND3','U2',{A:'u0',B:'u1',C:'u2',Y:'x'}],['NOR2','U3',{A:'Init',B:'x',Y:'r'}]],i:[H(),bt('Init')],o:[bcd('',u)]},
 {t:'Modulo 24',u:[s0('74160','U1',{'~CLR':'VCC','~LOAD':'r',ENT:'VCC',ENP:'VCC',RCO:'rc'},u),s0('74160','U2',{'~CLR':'VCC','~LOAD':'r',ENT:'rc',ENP:'rc'},d),['AND3','U3',{A:'u0',B:'u1',C:'d1',Y:'x'}],['NOR2','U4',{A:'Init',B:'x',Y:'r'}]],i:[H(4),bt('Init')],o:[bcd('10',d),bcd('1',u)]}]);
 add('BT3S1_A7','العدّاد 74163 بدورة 46','عدّادان متزامنان من 0 إلى 45','compteur synchrone 74163 modulo 46 عداد متزامن',[
 {t:'Modulo 46',u:[s0('74163','U1',{'~CLR':'r','~LOAD':'VCC',ENT:'VCC',ENP:'VCC',RCO:'rc'},lo),s0('74163','U2',{'~CLR':'r','~LOAD':'VCC',ENT:'rc',ENP:'rc'},hi),['AND4','U3',{A:'Q0',B:'Q2',C:'Q3',D:'Q5',Y:'x'}],['NOR2','U4',{A:'Init',B:'x',Y:'r'}]],i:[H(4),bt('Init')],o:L8}])}
{const hall=(n,f)=>ck(n,f,'Capteur Hall');
 add('BT3S1_A8','عدّاد modulo 5 بالمؤقت','عد نبضات لاقط Hall على RA4','TIMER0 compteur modulo 5 capteur Hall مؤقت عداد',[{t:'PIC16F876A',p:'BT3S1_A8',u:[pic('16F876A',W(['RA4',...RB(0,3)],['H',...nn('q',0,3)]))],i:[hall('H',1)],o:[bcd('',nn('q',0,3))]}]);
 const h=nn('h',0,3);add('BT3S1_A9','عدّاد المسافة اليومي','4 أرقام بالعرض المتناوب','TIMER0 compteur journalier multiplexage kilométrique عداد مسافة سيارة',[{t:'PIC16F876A',p:'BT3S1_A9',u:[pic('16F876A',W(['RA0','RA4',...RB(0,3),...RB(0,3,'C')],['RAZ','H',...h,'k0','k1','k2','k3'])),['7447','U2',W([...ABCD,...Q7.map(q=>'~'+q)],[...h,...sg],{'~BI':'VCC','~RBI':'VCC','~LT':'VCC'})]],i:[hall('H',2560),bt('RAZ')],o:['1000','100','10','1'].map((t,i)=>({k:'mux',t,s:sg,inv:1,com:'k'+(3-i),lo:1}))}]);
 const q=nn('q',0,7),o=[bcd('10',q.slice(4)),bcd('1',q.slice(0,4))];
 add('BT3S1_A10','عدّاد تنازلي من 29','المؤقت مع قسمة على 128','TIMER0 décompteur modulo 30 prédivision 128 عداد تنازلي',[{t:'PIC16F876A',p:'BT3S1_A10',u:[pic('16F876A',W(['RA4',...RB(0,7,'C')],['H',...q]))],i:[hall('H',256)],o}]);
 add('BT3S1_A11','عدّاد تنازلي بالمقاطعة','إنقاص العدد كل 128 مقاطعة','interruption RB0 décompteur modulo 30 مقاطعة عداد تنازلي',[{t:'PIC16F876A',p:'BT3S1_A11',u:[pic('16F876A',W(['RB0',...RB(0,7,'C')],['H',...q]))],i:[hall('H',256)],o}])}
{const c=['SB1','SQ1','SQ6','SQ5','SQ4','SQ3','SQ2','SQ13'],y=['YV1','KA1','YV2','YV3','YV4'];
 add('BT3S2_A4','الفرز الآلي بغرافسات متزامنة','فرز 4 أنواع من القطع على سير ناقل','GRAFCET synchronisé tri tapis vérin aiguillage فرز سير ناقل',[{t:'PIC16F876A',p:'BT3S2_A4',dev:'tapis',u:[pic('16F876A',W([...RB(0,7,'C'),...RB(0,4)],[...c,...y]))],i:[bt('SB1','SB1'),...c.slice(1).map(n=>sw(n,n,{auto:1}))],o:y.map((n,i)=>led(n,[B,V,O,Y,R][i]))}])}
add('BPROJ3','مشروع: رافعة الأحمال','رفع الحمولة بين 3 طوابق يدويًا أو آليًا','projet monte-charge ascenseur GRAFCET مشروع مصعد رافعة',[
 {t:'PIC16F84A',p:'BPROJ3',dev:'monte',u:[pic('16F84A',W([...nn('RA',0,4),...RB(1,7)],['MON','DES','E2','E1','E0','CY1','CY2','CY3','AUTO','AE0','AE1','AE2'])),['ULN2003','U2',{'1B':'MON','2B':'DES','1C':'RL-MON','2C':'RL-DES'}]],i:[bt('AE0'),bt('AE1'),bt('AE2'),sw('AUTO','MAN/AUTO'),bt('CY1'),bt('CY2'),bt('CY3'),...['E0','E1','E2'].map(n=>sw(n,n,{auto:1}))],o:[led('MON',V),led('DES',R)]}]);
/* ---------------- analogique ---------------- */
const sat=(v,m=12)=>Math.max(-m,Math.min(m,v)),w=2*Math.PI,cv=['#1f78ff','#e08a00','#e5202b','#12a84a'];
const S=(n,t,v,a,b,s,u)=>({n,t,v,a,b,s,u}),Re=(n,v,m=20)=>S(n,n,v,.5,m,.5,'kΩ');
const an=(id,ar,obj,kw,sch,sl,ch,f,x={})=>add(id,ar,obj,'ALI amplificateur opérationnel analogique مضخم عملياتي '+kw,[{t:x.t||'Montage',an:{sch,sl,ch,f,T:.008,Y:12,...x}}]);
const VE=S('Ve','Ve',1,.1,8,.1,'V'),V1=S('Ve1','Ve1',1,0,6,.1,'V'),V2=S('Ve2','Ve2',2,0,6,.1,'V'),FQ=S('f','f',250,50,500,10,'Hz');
an('BT4_A2','تضخيم الإشارة الصوتية','تكبير إشارة ضعيفة بمضخم غير عاكس','amplification audio gain صوت تضخيم','audio',[S('Ve','Ve',.1,.02,.5,.01,'V'),Re('R1',1,10),S('RV','RV',50,1,100,1,'kΩ'),FQ],['Ve','Vs'],(t,p)=>{const v=p.Ve*Math.sin(w*p.f*t);return[v,sat(v*(1+p.RV/p.R1))]});
add('BT4_A3','مراقبة حرارة البطارية','تبريد فوق 40 °C وتسخين تحت 20 °C','calculateur analogique LM35 température batterie comparateur ALI حرارة بطارية',[{t:'LM35 + 3 ALI',an:{sch:'temp',sl:[S('T','T',30,0,60,1,'°C')],ch:['VT','Vmax','Vmin'],T:.008,Y:6,f:(t,p)=>[p.T*.1,4,2],leds:[['D1 froid',R,p=>p.T*.1>4],['D2 chaud',V,p=>p.T*.1<2]]}}]);
an('BT4_A4','المضخم العاكس','Vs = −(R2/R1)·Ve','inverseur montage 1 عاكس','inv',[VE,Re('R1',1),Re('R2',2),FQ],['Ve','Vs'],(t,p)=>{const v=p.Ve*Math.sin(w*p.f*t);return[v,sat(-v*p.R2/p.R1)]});
an('BT4_A5','الجامع العاكس','Vs = −(R2/R1)·(Ve1 + Ve2)','sommateur inverseur montage 2 جامع','sominv',[V1,V2,Re('R1',1),Re('R2',1),FQ],['Ve1','Ve2','Vs'],(t,p)=>{const s=Math.sin(w*p.f*t);return[p.Ve1*s,p.Ve2*s,sat(-(p.Ve1+p.Ve2)*s*p.R2/p.R1)]});
an('BT4_A6','المضخم غير العاكس','Vs = (1 + R2/R1)·Ve','non inverseur montage 3 غير عاكس','noninv',[VE,Re('R1',1),Re('R2',2),FQ],['Ve','Vs'],(t,p)=>{const v=p.Ve*Math.sin(w*p.f*t);return[v,sat(v*(1+p.R2/p.R1))]});
an('BT4_A7','الجامع غير العاكس','Vs = Ve1 + Ve2','sommateur non inverseur montage 4 جامع','som',[V1,V2,FQ],['Ve1','Ve2','Vs'],(t,p)=>{const s=Math.sin(w*p.f*t);return[p.Ve1*s,p.Ve2*s,sat((p.Ve1+p.Ve2)*s)]});
an('BT4_A8','الطارح','Vs = (R2/R1)·(Ve2 − Ve1)','soustracteur différence montage 5 طارح','dif',[V1,V2,Re('R1',1),Re('R2',3),FQ],['Ve1','Ve2','Vs'],(t,p)=>{const s=Math.sin(w*p.f*t);return[p.Ve1*s,p.Ve2*s,sat((p.Ve2-p.Ve1)*s*p.R2/p.R1)]});
an('BT4_A9','المقارن','Vs = +12V إذا كان Ve أكبر من Vref','comparateur montage 7 مقارن','cmp',[S('Ve','Ve',10,0,12,.5,'V'),S('Vref','Vref',5,-12,12,.5,'V'),FQ],['Ve','Vref','Vs'],(t,p)=>{const v=p.Ve*Math.sin(w*p.f*t);return[v,p.Vref,v>p.Vref?12:-12]});
const hys=(inv)=>(t,p)=>{const v=p.Ve*Math.sin(w*p.f*t),th=inv?12*p.R1/(p.R1+p.R2):12*p.R1/p.R2,x=((p.f*t+.25)%1+1)%1,A=p.Ve;/* x=0 : minimum */let hi;if(A<=th)hi=false;else hi=x<.5?v>=th:v>-th;return[v,(hi!==!!inv)?12:-12]};
an('BT4_A10','المقارن ذو العتبتين العاكس','عتبتا التبديل +4V و −4V','trigger comparateur deux seuils inverseur montage 8 hystérésis عتبتان','triginv',[S('Ve','Ve',8,0,12,.5,'V'),Re('R1',1),Re('R2',2),FQ],['Ve','Vs'],hys(1));
an('BT4_A11','المقارن ذو العتبتين غير العاكس','عتبتا التبديل +4V و −4V','trigger comparateur deux seuils non inverseur montage 9 hystérésis عتبتان','trig',[S('Ve','Ve',8,0,12,.5,'V'),Re('R1',1),Re('R2',3),FQ],['Ve','Vs'],hys(0));
an('BT4_A12','المولّد المربّع Astable','إشارة مربعة دون مدخل','astable oscillateur condensateur مذبذب مربع','astable',[Re('R1',5),Re('R2',10),S('RV1','RV1',10,1,20,.5,'kΩ'),S('C1','C1',400,50,1000,10,'nF')],['Vc','Vs'],(t,p)=>{const b=p.R2/(p.R1+p.R2),tau=p.RV1*p.C1*1e-6,H=tau*Math.log((1+b)/(1-b)),k=Math.floor(t/H),x=t-k*H,s=k%2?-1:1;return[12*s*(1-(1+b)*Math.exp(-x/tau)),12*s]},{T:.04,info:p=>{const b=p.R2/(p.R1+p.R2),T=2*p.RV1*p.C1*1e-3*Math.log((1+b)/(1-b));return`T = ${T.toFixed(2)} ms   f = ${(1000/T).toFixed(1)} Hz`}});
add('BT4_A13','المقارن داخل المتحكم','مقارنة Ue مع Vref على RA2 وRA1','comparateur analogique CMCON PIC16F876A مقارن',[{t:'PIC16F876A',p:'BT4_A13',u:[pic('16F876A',{RA1:'Vref',RA2:'Ue',RA5:'Vs'})],ext:['Ue','Vref'],i:[],o:[led('Vs',R)],an:{sl:[S('Vref','Vref',2.5,0,5,.1,'V'),S('Um','Ue max',5,0,5,.1,'V'),FQ],ch:['Ue','Vref','Vs'],T:.008,Y:6,f:(t,p,c)=>{const v=p.Um*Math.sin(w*p.f*t),on=c&&(c.R.cmcon&7)===3&&!(c.R.trisa&32);return[v,p.Vref,on?(+(v>p.Vref)^(c.R.cmcon>>5&1))*5:0]}}}]);
add('BT5_A3','التوترات ثلاثية الطور','3 توترات بفارق 120° وبين طورين','réseau triphasé tension simple composée 230 400 ثلاثي الطور توتر',[{t:'Réseau 50 Hz',an:{sch:'tri',sl:[S('V','V',230,50,250,5,'V'),FQ.n&&S('f','f',50,25,100,1,'Hz')],ch:['v1','v2','v3','u12'],T:.04,Y:650,f:(t,p)=>{const m=p.V*Math.SQRT2,v=k=>m*Math.sin(w*p.f*t-k*w/3);return[v(0),v(1),v(2),v(0)-v(1)]},info:p=>`V = ${p.V} V   U = √3·V = ${(p.V*Math.sqrt(3)).toFixed(0)} V`}}]);
const al=v=>Math.max(0,Math.min(1,(v+10)/20));
add('BT6_A7','سرعة ماسحات الزجاج','تغيير سرعة المحرك بالنسبة الدورية','variateur vitesse moteur courant continu essuie-glace MLI PWM hacheur محرك سرعة ماسحة',[
 {t:'PIC16F876A',p:'BT6_A7',dev:'essuie',u:[pic('16F876A',W(['RA0',...['RB0','RB1','RB4','RB5','RB6','RB7'],'RC2'],['Vref','RS','EN','D4','D5','D6','D7','PWM']))],i:[pot('Vref',2.5)],o:[{k:'lcd',s:['RS','EN','D4','D5','D6','D7']},{k:'pwm',n:'PWM',t:'MLI'}]},
 {t:'3 ALI',an:{sch:'mli',dev:'essuie',sl:[S('SW1','SW1',2,1,4,1,'')],ch:['V3','Vref','V4'],T:.008,Y:16,duty:p=>al([-15,0,3.75,15][p.SW1-1]),f:(t,p)=>{const r=[-15,0,3.75,15][p.SW1-1],T=80/15000*.5,x=(t/T)%1,v=x<.5?-10+40*x:30-40*x;return[v,r,r>v?15:-15]},info:p=>{const a=al([-15,0,3.75,15][p.SW1-1]);return`α = ${a.toFixed(2)}   <v> = 24·α = ${(24*a).toFixed(1)} V`}}}]);
for(const a of A)a.note={'BPROJ1':1,'BPROJ2':1,'BPROJ3':1}[a.id]?'Le manuel donne seulement le schéma. Ce programme est une proposition.':a.id==='3T3_A9'?'Hypothèse retenue : le navire est en équilibre quand la charge est symétrique. À comparer avec la table du manuel.':'';
G.ACTS=A;G.COL=cv;if(typeof module!=='undefined')module.exports=A;
})(typeof window!=='undefined'?window:globalThis);
