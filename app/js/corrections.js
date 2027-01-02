/* Symboles de la feuille de simulation, dessinés par nous */
window.SY=(()=>{const T=(x,y,t,a='start',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`,w=(n,d)=>`<path class="w" data-n="${n}" d="${d}"/>`,g=(k,b,s)=>`<g class="cmp" data-k="${k}"><rect class="hz" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>${s}</g>`,vdd=(x,y)=>`<path class="s" d="M${x-12} ${y}h24M${x} ${y}v14"/>`+T(x,y-7,'VDD','middle','v'),gnd=(x,y)=>`<path class="s" d="M${x} ${y}v8m-12 0h24m-19 5h14m-10 5h6"/>`,r=(x,y,n,v)=>`<path class="s" d="M${x} ${y-14}v14M${x} ${y+46}v14"/><rect class="b" x="${x-8}" y="${y}" width="16" height="46"/>`+T(x+14,y+20,n,'start','h')+T(x+14,y+36,v,'start','r'),sw=(x,y,n)=>`<path class="s" d="M${x} ${y}v14"/><path class="s" d="M${x} ${y+54}v14"/><circle class="d" cx="${x}" cy="${y+14}" r="3.5"/><circle class="d" cx="${x}" cy="${y+54}" r="3.5"/><path class="s" data-sw="${n}" d="M${x} ${y+54}L${x-20} ${y+18}" style="stroke-width:3"/>`+T(x+14,y+40,n,'start','h'),led=(x,y,n,c)=>`<path class="s" d="M${x} ${y}v14M${x} ${y+44}v16"/><circle class="led" data-l="${n}" data-c="${c}" data-lo="0" cx="${x}" cy="${y+29}" r="17"/><path class="s" d="M${x-9} ${y+21}h18l-9 15zM${x-9} ${y+37}h18M${x+20} ${y+20}l12 -8m-6 1l6 -1l-2 6"/>`+T(x-24,y+34,n,'end','h'),dot=(n,x,y)=>`<circle class="j" data-n="${n}" cx="${x}" cy="${y}" r="4"/>`;return{T,w,g,vdd,gnd,r,sw,led,dot}})();
/* Corrections détaillées, rédigées par nous. Clé = activité. Les autres activités utilisent la correction générée.
   io : [repère, broche, rôle] ; prog : [lignes, commentaire] ; plan : étapes affichées. */
window.CORR={
'3T6_A4':{
 but:'Les parents autorisent ou coupent la prise et la lampe du plafond depuis leur chambre.',
 in:[['SP','RA0','commande de la prise'],['SL','RA1','commande de la lampe']],
 out:[['P','RB0','témoin de la prise'],['L','RB1','témoin de la lampe']],
 cle:'Un interrupteur à 0 autorise, un interrupteur à 1 coupe.',
 cols:['PORTA','SL','SP','P','L','L’enfant peut utiliser'],
 rows:[['0','0','0','1','1','la prise et la lampe'],['1','0','1','0','1','la lampe seulement'],['2','1','0','1','0','la prise seulement'],['3','1','1','0','0','rien']],
 etats:[[0,0],[1,0],[0,1],[1,1]],ent:['SP','SL'],
 sch:['Le PIC et son alimentation','Les deux interrupteurs : SP sur RA0, SL sur RA1','Les deux LED : P sur RB0, L sur RB1'],
 code:`void main() {
  TRISA = 0b00011111;
  TRISB = 0x00;
  PORTB.B0 = 0;
  PORTB.B1 = 0;
  while (1) {
    switch (PORTA) {
      case 1  : PORTB.B0 = 0; PORTB.B1 = 1; break;
      case 2  : PORTB.B0 = 1; PORTB.B1 = 0; break;
      case 3  : PORTB.B0 = 0; PORTB.B1 = 0; break;
      default : PORTB.B0 = 1; PORTB.B1 = 1; break;
    }
  }
}`,
 prog:[[[2],'Le port A lit les interrupteurs : bits à 1, donc entrées.'],[[3],'Le port B commande les LED : tout à 0, donc sorties.'],[[4,5],'Au départ, les deux sorties sont éteintes.'],[[7],'« Selon PORTA faire » s’écrit switch.'],[[8],'PORTA = 1 : SP est fermé. La prise est coupée, la lampe autorisée.'],[[9],'PORTA = 2 : SL est fermé. La lampe est coupée, la prise autorisée.'],[[10],'PORTA = 3 : les deux sont fermés. Tout est coupé.'],[[11],'Sinon, PORTA = 0 : tout est autorisé.']],
 trous:{2:['00011111'],3:['00'],4:['0;'],5:['0;'],7:['switch'],8:['= 0;','= 1;'],9:['2','= 1;','= 0;'],10:['3','= 0;','= 0;'],11:['= 1;','= 1;']},
 prof:'Dans l’en-tête du tableau page 143, les broches imprimées ne correspondent ni à la figure 14 ni à l’algorithme. Il faut lire SP = RA0, SL = RA1, P = RB0 et L = RB1.'}
};
{const{T,w,g,vdd,gnd,r,sw,led,dot}=SY,pin=(x,y,n,t,s)=>`<path class="s" d="M${x} ${y}h${s*20}"/>`+T(x-s*8,y+4,t,s<0?'start':'end','p')+T(x+s*10,y-4,n,'middle','n'),ML='<tspan text-decoration="overline">MCLR</tspan>';
/* in : [repère, broche, n°, résistance] ; out : [repère, broche, n°, résistance, couleur] */
const feuille=(lab,I,O,X)=>`<svg viewBox="40 10 920 ${X?550:480}" width="920" height="${X?550:480}" role="img" aria-label="${lab}">`+
 g('u:U1',[430,140,240,280],`<rect class="c" x="460" y="160" width="180" height="240"/>`+T(550,150,'U1','middle','r')+T(550,X?345:392,'PIC16F84A','middle','h')+pin(460,200,4,ML,-1)+T(434,204,'VDD','end','v')+I.map((q,i)=>pin(460,240+i*40,q[2],q[1],-1)).join('')+O.map((q,i)=>pin(640,240+i*40,q[2],q[1],1)).join('')+(X?`<path class="s" d="M510 400v44M590 400v44M510 444h22M590 444h-22M532 428v32M568 428v32M510 444v28M590 444v28M494 472h32M494 482h32M574 472h32M574 482h32M510 482v18M590 482v18"/><rect class="b" x="540" y="426" width="20" height="36"/>`+T(510,390,'OSC1','middle','p')+T(590,390,'OSC2','middle','p')+T(524,416,'16','start','n')+T(596,416,'15','start','n')+T(550,420,'X1','middle','h')+T(486,482,'C2 22p','end','r')+T(614,482,'C1 22p','start','r')+gnd(510,500)+gnd(590,500):pin(460,320,16,'OSC1',-1)+pin(460,360,15,'OSC2',-1)))+
 I.map((q,i)=>{const x=140+i*150,y=240+i*40;return g('i:'+q[0],[x-55,30,95,y+140],vdd(x,50)+sw(x,64,q[0])+gnd(x,y+114)+r(x,y+54,q[3],'4,7k'))+w(q[0],`M${x} 132V${y+40}M${x} ${y}H440`)+dot(q[0],x,y)}).join('')+
 O.map((q,i)=>{const x=880-i*120,y=240+i*40,t=270+i*16;return w(q[0],`M660 ${y}H${x}V${t}`)+g('o:'+q[0],[x-50,t-8,100,170],led(x,t,q[0],q[4])+r(x,t+74,q[3],'330')+gnd(x,t+134))}).join('')+`</svg>`;
CORR['3T6_A4'].svg=feuille('Schéma de la commande de la chambre d’enfant',[['SP','RA0',17,'R4'],['SL','RA1',18,'R5']],[['P','RB0',6,'R1','#ff9a1e'],['L','RB1',7,'R2','#e5202b']]);
CORR['3T6_A2']={
 but:'Chaque interrupteur commande sa lampe : S1 pour V1, S2 pour V2.',
 in:[['S1','RA0','interrupteur de la lampe V1'],['S2','RA1','interrupteur de la lampe V2']],
 out:[['V1','RA3','LED rouge, première lampe'],['V2','RA2','LED jaune, deuxième lampe']],
 cle:'Tout est sur le port A : RA0 et RA1 en entrée, RA2 et RA3 en sortie.',
 cols:['S2','S1','V2','V1','Lampes allumées'],
 rows:[['0','0','0','0','aucune'],['0','1','0','1','V1 seulement'],['1','0','1','0','V2 seulement'],['1','1','1','1','les deux']],
 etats:[[0,0],[1,0],[0,1],[1,1]],ent:['S1','S2'],
 sch:['Le PIC, son alimentation et le quartz','Les deux interrupteurs : S1 sur RA0, S2 sur RA1','Les deux LED : V2 sur RA2, V1 sur RA3'],
 code:`sbit S1 at RA0_bit;
sbit S2 at RA1_bit;
sbit V1 at RA3_bit;
sbit V2 at RA2_bit;
void main() {
  TRISA = 0b00010011;
  V1 = 0;
  V2 = 0;
  while (1) {
    if (S1 == 1) V1 = 1; else V1 = 0;
    if (S2 == 1) V2 = 1; else V2 = 0;
  }
}`,
 prog:[[[1,2],'On nomme les deux entrées : S1 sur RA0, S2 sur RA1.'],[[3,4],'On nomme les deux sorties : V1 sur RA3, V2 sur RA2.'],[[6],'RA0 et RA1 à 1 : entrées. RA2 et RA3 à 0 : sorties.'],[[7,8],'Au départ, les deux lampes sont éteintes.'],[[10],'Si S1 est fermé, V1 s’allume. Sinon, elle s’éteint.'],[[11],'Même test pour S2 et V2.']],
 trous:{1:['RA0'],2:['RA1'],3:['RA3'],4:['RA2'],6:['00010011'],7:['0;'],8:['0;'],10:['== 1','= 1;','= 0;'],11:['== 1','= 1;','= 0;']},
 qr:[['Mémoire et quartz',[['1 f','Où est stocké le fichier Act2.hex ?','Dans la mémoire programme du microcontrôleur.'],['1 g','Comment s’appelle le passage du texte au langage machine ?','La compilation.'],['3','À quoi sert le quartz avec C1 et C2 ?','À fournir une horloge stable, qui rythme l’exécution du programme.']]],
  ['Architecture',[['2 a','Ordre des éléments pour un calcul','2, 1, 3, 4, 5, 6 puis 7 : compteur, mémoire programme, décodage, données, UAL, registre de travail, registre d’état.'],['2 b','Noms manquants de la figure 6','1 : mémoire programme. 8 : registre de décodage. 9 : registre d’état. 10 : registre de travail. 11 : registre d’instruction.']]],
  ['Fonctions',[['','Mémoire programme','stocker le programme'],['','Compteur de programme','choisir l’instruction à exécuter'],['','Ports d’entrée / sortie','communiquer les informations'],['','Unité de calcul','faire les opérations arithmétiques et logiques'],['','Horloge','rythmer le cycle d’exécution'],['','Registre de décodage','décoder une instruction'],['','Registre d’état','mémoriser le dernier état du calculateur'],['','Registre de travail','mémoriser le dernier résultat'],['','Registre d’instruction','stocker une instruction à exécuter'],['','Bus interne','nappe pour le transfert des informations'],['','Reset','initialiser le microcontrôleur']]],
  ['Paragraphe',[['4','Mots à placer, dans l’ordre','de calcul ; mémoires ; bus internes ; étapes ; horloge ; externe ; fréquence']]]],
 prof:'Sur la figure 3, V1 est reliée à RA3 et V2 à RA2 : l’ordre est croisé. Le manuel renvoie à une aide numérique pour le programme ; celui-ci est le nôtre. Les réponses 2 a et 2 b sont à valider selon votre lecture des figures 5 et 6.',
 svg:feuille('Schéma de l’éclairage d’une maison',[['S1','RA0',17,'R3'],['S2','RA1',18,'R4']],[['V2','RA2',1,'R2','#ffd21a'],['V1','RA3',2,'R1','#e5202b']],1)};
/* feu tricolore : six LED en ligne, sélecteur S1, voyant J */
const lh=(y,n,nom,c)=>w(n,`M660 ${y}H740`)+g('o:'+n,[668,y-20,232,40],`<path class="s" d="M740 ${y}h12M788 ${y}h22M856 ${y}h24"/><circle class="led" data-l="${n}" data-c="${c}" data-lo="0" cx="770" cy="${y}" r="17"/><path class="s" d="M762 ${y-9}v18l15 -9zM778 ${y-9}v18"/><rect class="b" x="810" y="${y-8}" width="46" height="16"/>`+T(708,y-6,nom,'middle','h')),V=[['T1','R1','RB0',6,'#e5202b'],['O1','O1','RB1',7,'#ff9a1e'],['V1','V1','RB2',8,'#12a84a'],['T2','R2','RB4',10,'#e5202b'],['O2','O2','RB5',11,'#ff9a1e'],['V2','V2','RB6',12,'#12a84a'],['J','J','RA3',2,'#ffd21a']],yv=i=>190+i*44;
CORR['3T6_A3']={
 but:'Le sélecteur S1 choisit le mode du carrefour ; le voyant J indique ce mode.',
 in:[['S1','RA0','sélecteur : 1 = jour, 0 = nuit']],
 out:[['R1, O1, V1','RB0, RB1, RB2','feu 1'],['R2, O2, V2','RB4, RB5, RB6','feu 2'],['J','RA3','voyant du mode jour']],
 cle:'La nuit, seuls les deux feux orange clignotent.',
 cols:['S1','Mode','Feux','J'],rows:[['0','nuit','orange clignotant','0'],['1','jour','vert, orange, rouge','1']],
 etats:[[0],[1]],ent:['S1'],
 sch:['Le PIC et son alimentation','Le sélecteur S1 sur RA0','Les deux feux sur le port B, le voyant J sur RA3'],
 progs:[{n:'1. Mode nuit',code:`sbit O1 at RB1_bit;
sbit O2 at RB5_bit;
void main() {
  TRISB = 0b00000000;
  PORTB.B0 = 0;
  O1 = 0;
  PORTB.B2 = 0;
  PORTB.B4 = 0;
  O2 = 0;
  PORTB.B6 = 0;
  while (1) {
    O1 = 1;
    O2 = 1;
    Delay_ms(1000);
    O1 = 0;
    O2 = 0;
    Delay_ms(1000);
  }
}`,prog:[[[4],'Le port B commande des LED : huit bits à 0, donc sorties.'],[[5,6,7,8,9,10],'Au départ, tous les feux sont éteints.'],[[12,13],'On allume les deux feux orange.'],[[14],'On attend 1 seconde.'],[[15,16],'On éteint les deux feux orange.'],[[17],'On attend 1 seconde, puis la boucle recommence.']],trous:{4:['00000000'],12:['= 1'],13:['O2 = 1'],15:['O1 = 0'],16:['O2 = 0'],17:['Delay_ms(1000)']}},
 {n:'6 d. Sélecteur S1',code:`sbit S1 at RA0_bit;
sbit J  at RA3_bit;
void main() {
  TRISA = 0b00010111;
  J = 0;
  while (1) {
    if (S1 == 1) {
      J = 1;
    }
    else {
      J = 0;
    }
  }
}`,prog:[[[4],'RA0 est une entrée : bit à 1. RA3 est une sortie : bit à 0.'],[[7],'« Si S1 = 1 » : le sélecteur est fermé, mode jour.'],[[8],'Le voyant J s’allume.'],[[10],'« Sinon » : le sélecteur est ouvert, mode nuit.'],[[11],'Le voyant J s’éteint.']],trous:{4:['00010111'],7:['if','== 1'],8:['1'],10:['else'],11:['J = 0']}}],
 aff:{n:'6 a. Affectations',cols:['Variable','Affectation','Type','Configuration'],rows:[['S1','RA0','entrée','TRISA, bit 0 = 1'],['J','RA3','sortie','TRISA, bit 3 = 0']]},
 qr:[['7. Paragraphe',[['7','Mots à placer, dans l’ordre','programmable ; PORTA ; PORTB ; RA0…RA4 ; configurées ; entrées ; sorties ; bidirectionnel ; TRISA'],['','Suite, pour le port B','bidirectionnel ; RB0…RB7 ; entrées ; sorties ; TRISB']]]],
 prof:'Le manuel écrit PortB.0 ; la notation de mikroC PRO est PORTB.B0. Dans la simulation, les feux rouges portent les noms T1 et T2 (R1 et R2 dans le manuel). TRISA = 0b00010111 laisse les broches libres en entrée ; seuls les bits 0 et 3 sont imposés.',
 svg:`<svg viewBox="60 10 860 510" width="860" height="510" role="img" aria-label="Schéma du feu tricolore">`+g('u:U1',[380,120,290,390],`<rect class="c" x="440" y="150" width="200" height="350"/>`+T(540,140,'U1','middle','r')+T(540,490,'PIC16F84A','middle','h')+pin(440,190,4,ML,-1)+T(414,194,'VDD','end','v')+pin(440,240,17,'RA0',-1)+pin(440,290,16,'OSC1',-1)+pin(440,330,15,'OSC2',-1)+V.map((v,i)=>pin(640,yv(i),v[3],v[2],1)).join(''))+g('i:S1',[165,30,95,350],vdd(220,50)+sw(220,64,'S1')+gnd(220,354)+r(220,294,'R','4,7k'))+w('S1','M220 132V280M220 240H420')+dot('S1',220,240)+V.map((v,i)=>lh(yv(i),v[0],v[1],v[4])).join('')+g('o:masse',[868,170,30,330],`<path class="s" d="M880 ${yv(0)}V${yv(6)+10}"/>`+gnd(880,yv(6)+10)+T(833,174,'330','middle','r'))+`</svg>`};
}
/* ---------- Thème 3 ---------- ‹ › entoure une variable complémentée (surlignée) */
{const T9=n=>Array.from({length:9},(_,k)=>+(k+1===n)),E9=['t1','t2','t3','t4','t5','t6','t7','t8','t9'],bcd=[[0,'aucune','0','0','0','0'],[9,'9','1','0','0','1'],[8,'8','1','0','0','0'],[7,'7','0','1','1','1'],[4,'4','0','1','0','0'],[1,'1','0','0','0','1']];
CORR['3T3_A2']={var:[{
 but:'Additionner deux nombres d’un seul bit : A0 et B0.',ioh:['Repère','Porte','Rôle'],
 in:[['A0','OU exclusif et ET','premier nombre'],['B0','OU exclusif et ET','deuxième nombre']],out:[['S0','OU exclusif','somme'],['C1','ET','retenue']],cle:'On lit le résultat dans l’ordre C1 S0.',
 cols:['B0','A0','C1','S0','C1 S0 en décimal'],rows:[['0','0','0','0','0'],['0','1','0','1','1'],['1','1','1','0','2'],['1','0','0','1','1']],etats:[[0,0],[1,0],[1,1],[0,1]],ent:['A0','B0'],
 sch:['Les deux portes : OU exclusif et ET','Les entrées A0 et B0 vont aux deux portes','Les LED S0 et C1'],
 qr:[['Réponses d, e, f',[['1 d','Nom de la fonction','Le demi-additionneur.'],['1 e','S0 en fonction de A0 et B0','S0 = ‹A0›·B0 + A0·‹B0› = A0 ⊕ B0'],['1 e','C1 en fonction de A0 et B0','C1 = A0·B0'],['1 f','Modèle fonctionnel','Un bloc « Additionner deux bits » : entrées A0 et B0, sorties S0 et C1.']]]]},{
 but:'Additionner deux bits et la retenue de la colonne précédente.',ioh:['Repère','Porte','Rôle'],
 in:[['Ai, Bi','premier étage','les deux bits à additionner'],['Ci','deuxième étage','retenue précédente']],out:[['Si','OU exclusif','somme'],['Ci+1','OU','nouvelle retenue']],cle:'Deux demi-additionneurs et une porte OU.',
 cols:['Bi','Ai','Ci','Ci+1','Si','Décimal'],rows:[['0','0','0','0','0','0'],['0','0','1','0','1','1'],['0','1','0','0','1','1'],['0','1','1','1','0','2'],['1','0','0','0','1','1'],['1','0','1','1','0','2'],['1','1','0','1','0','2'],['1','1','1','1','1','3']],etats:[0,1,2,3,4,5,6,7].map(k=>[k>>2&1,k>>1&1,k&1]),ent:['Bi','Ai','Ci'],
 sch:['Les cinq portes','Les entrées Ai, Bi et Ci','Les LED Si et Ci+1'],
 qr:[['Réponses c, d',[['2 c','Le circuit réalise-t-il l’addition binaire ?','Oui : il additionne Ai, Bi et la retenue Ci.'],['','Somme','Si = Ai ⊕ Bi ⊕ Ci'],['','Retenue','Ci+1 = Ai·Bi + Ci·(Ai ⊕ Bi)'],['2 d','Modèle fonctionnel','Un bloc « Additionner » : entrées Ai, Bi et Ci, sorties Si et Ci+1.']]]]}]};
CORR['3T3_A3']={
 but:'Le PIC calcule NS = NA + NB + C0, avec deux nombres de 4 bits.',
 in:[['NA','RB0 à RB3','A0 à A3'],['NB','RB4 à RB7','B0 à B3'],['C0','RC0','retenue précédente']],out:[['S0 à S3','RA0 à RA3','somme'],['C4','RA4','retenue finale']],cle:'NA et NB arrivent ensemble sur le port B : il faut les séparer.',
 cols:['NA','NB','C0','C4 S3 S2 S1 S0','NS'],rows:[['3','2','0','0 0 1 0 1','5'],['8','4','1','0 1 1 0 1','13'],['9','7','0','1 0 0 0 0','16'],['15','15','1','1 1 1 1 1','31']],etats:[[3,2,0],[8,4,1],[9,7,0],[15,15,1]],ent:['NA','NB','C0'],libre:1,
 sch:['Le PIC16F876A','NA et NB sur le port B, C0 sur RC0','Le résultat sur le port A'],
 code:`unsigned char NA, NB, C0, NS;
void main() {
  trisB = 0b11111111;
  trisC = 0b11111111;
  trisA = 0b00000000;
  adcon1 = 0x06;
  NS = 0;
  while (1) {
    NA = PortB;
    NA = NA & 0x0F;
    NB = PortB;
    NB = NB >> 4;
    C0 = PortC.B0;
    NS = NA + NB + C0;
    PortA = NS;
  }
}`,
 prog:[[[1],'Quatre variables sur un octet : NA, NB, C0 et NS.'],[[3,4],'Les ports B et C reçoivent les nombres : tout à 1, donc entrées.'],[[5],'Le port A donne le résultat : tout à 0, donc sorties.'],[[6,7],'Port A en numérique, et NS commence à 0.'],[[9,10],'Le masque 0x0F garde les 4 bits de droite : c’est NA.'],[[11,12],'Le décalage de 4 bits amène B0 à B3 à droite : c’est NB.'],[[13],'C0 est lu sur RC0.'],[[14],'On additionne les trois valeurs.'],[[15],'Le résultat sort sur le port A.']],
 trous:{1:['NA, NB, C0, NS'],2:['void main'],3:['11111111'],4:['11111111'],5:['00000000'],7:['NS = 0'],8:['while'],11:['PortB'],14:['NA + NB + C0']},
 qr:[['6. Récapitulation',[['6','Mots à placer, dans l’ordre','addition ; faible ; supérieur']]]],
 prof:'RA4 est une sortie à drain ouvert : il faut la résistance de rappel vers 5 V de la figure 4 pour allumer la LED C4. La boucle se ferme par deux accolades, une pour while et une pour main.'};
CORR['3T3_A4']={var:[{
 but:'Le 74147 donne le code BCD de la touche appuyée.',ioh:['Repère','Broche','Rôle'],
 in:[['1 à 9','entrées 1 à 9','bouton appuyé = entrée à 0']],out:[['A, B, C, D','Q0, Q1, Q2, Q3','LED allumée = sortie à 0']],cle:'Priorité : la plus grande touche appuyée l’emporte.',
 cols:['Touche','D','C','B','A'],rows:bcd.map(r=>r.slice(1)),etats:bcd.map(r=>T9(r[0])),ent:E9,
 sch:['Le codeur 74147','Les neuf boutons','Les quatre LED du code BCD'],
 qr:[['4. Datasheet',[['4','Dans la datasheet, la touche 9 donne 0110. Pourquoi ?','Les entrées et les sorties du 74147 sont actives au niveau bas.'],['','Et nos LED ?','Elles sont reliées à VCC : elles s’allument quand la sortie vaut 0. On lit donc le complément, 1001.']]]],
 prof:'Dans le tableau de la figure 6, 1 signifie « bouton appuyé » et « LED allumée », pas un niveau logique haut. C’est la clé de la question 4.'},{
 but:'Le même codeur, avec un PIC16F628A.',
 in:[['Touche 1','RA4','appuyée = 1'],['Touches 2 à 9','RB0 à RB7','appuyée = 1']],out:[['A','RA0','poids 1'],['B','RA1','poids 2'],['C','RA2','poids 4'],['D','RA3','poids 8']],cle:'On teste de 9 vers 1 : le premier test vrai gagne.',
 cols:['Touche','D','C','B','A'],rows:bcd.map(r=>r.slice(1)),etats:bcd.map(r=>T9(r[0])),ent:E9,
 sch:['Le PIC16F628A','La touche 1 sur RA4, les touches 2 à 9 sur le port B','Le code BCD sur RA0 à RA3'],
 code:`sbit S1 at RA4_bit;
unsigned char S2;
void main() {
  trisA = 0xF0;
  trisB = 0xFF;
  CMCON = 0x07;
  S2 = 0;
  while (1) {
    if (PortB.B7) S2 = 9;
    else if (PortB.B6) S2 = 8;
    else if (PortB.B5) S2 = 7;
    else if (PortB.B4) S2 = 6;
    else if (PortB.B3) S2 = 5;
    else if (PortB.B2) S2 = 4;
    else if (PortB.B1) S2 = 3;
    else if (PortB.B0) S2 = 2;
    else if (S1) S2 = 1;
    else S2 = 0;
    PortA = S2;
  }
}`,
 prog:[[[1,2],'S1 est la touche 1, sur RA4. S2 est un octet : il recevra le chiffre.'],[[4],'RA0 à RA3 en sortie, RA4 en entrée.'],[[5],'Tout le port B en entrée : 0xFF.'],[[6,7],'Comparateurs désactivés, et S2 commence à 0.'],[[9],'La touche 9 est testée en premier : elle est prioritaire.'],[[10,11,12,13],'Sinon la 8, sinon la 7, puis la 6 et la 5.'],[[14,15,16,17],'Puis la 4, la 3, la 2, et enfin la 1 sur RA4.'],[[18],'Aucune touche : S2 = 0.'],[[19],'Le code sort sur le port A.']],
 trous:{2:['unsigned char'],3:['void main'],5:['FF'],7:['S2 = 0'],8:['while (1)'],10:['PortB.B6'],11:['PortB.B5'],12:['PortB.B4'],13:['PortB.B3','5'],14:['PortB.B2','4'],15:['PortB.B1','3'],16:['PortB.B0','= 2'],17:['(S1)','= 1'],18:['0']},
 qr:[['5 g. Comparaison',[['5 g','Solution programmée','Même table. Un seul PIC, en niveaux hauts, et on modifie le programme sans recâbler.'],['','Solution câblée','Pas de programme à écrire, et une réponse plus rapide.']]]]}]}}

/* lignes du sommaire « Corrections du livre » quand une activité a plusieurs montages : [page, titre] */
CORR['3T3_A2'].livre=[[48,'Le demi-additionneur'],[49,'L’additionneur complet']];
CORR['3T3_A4'].livre=[[51,'Codeur décimal/BCD avec le 74147'],[52,'Codeur décimal/BCD avec un PIC16F628A']];
