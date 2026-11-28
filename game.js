// Genesis Tales — moteur de duel (v0.5)
{
const {C,F,R,art,esc,open}=window.GT;
const $=s=>document.querySelector(s);
const LOCS=[
{id:'lyssar',n:'Lyssar',e:'Les cartes qui coûtent 2 ou moins gagnent +1 puissance ici.',c:'#3d8bff'},
{id:'haut-voile',n:'Haut-Voile',e:'Les cartes Mystics gagnent +2 puissance ici.',c:'#e5383b'},
{id:'camelot',n:'Camelot',e:'Les Faucheurs gagnent +2 puissance ici.',c:'#c79a3a'},
{id:'neferis',n:'Néferis',e:'Les cartes adverses jouées ici restent cachées jusqu’à la fin de la partie.',c:'#e0b04a'},
{id:'olympe',n:'Olympe',e:'La carte la plus puissante ici gagne +3 puissance.',c:'#9fd0ff'},
{id:'abysses',n:'Abysses',e:'À la fin de chaque tour, chaque carte ici perd 1 puissance.',c:'#8e1b2a'},
{id:'arche',n:'Île de l’ARCHE',e:'Après le tour 4, l’île plonge : plus aucune carte ne peut y être jouée.',c:'#aeb8c6'}];
LOCS.push(
{id:'ville',camp:1,n:'Centre-ville',e:'Aucun effet. Le cœur de la bataille.',c:'#7f8ea3'},
{id:'port',camp:1,n:'Port',e:'Les cartes qui coûtent 2 ou moins gagnent +1 puissance ici.',c:'#3aa0c8'},
{id:'qg',camp:1,n:'QG des Paladins',e:'Les Paladins gagnent +1 puissance ici.',c:'#3d8bff'},
{id:'ruines',camp:1,n:'QG en ruines',e:'À la fin de chaque tour, chaque carte ici perd 1 puissance.',c:'#6b5a3a'},
{id:'tour',camp:1,n:'Tour de l’Axiome',e:'Les unités de l’Axiome gagnent +2 puissance ici.',c:'#aeb8c6'});
const UNITS=[
{id:'garde',n:'Garde des Paladins',w:'Unité',og:'Humain',f:'paladins',r:'c',k:2,p:3,g:'shield',a:['Unité','Aucune capacité.']},
{id:'secouriste',n:'Secouriste',w:'Unité',og:'Humain',f:'paladins',r:'c',k:1,p:1,g:'heart',a:['Révélation','+1 puissance à une autre de tes cartes ici.']},
{id:'veteran',n:'Vétéran des Paladins',w:'Unité',og:'Humain',f:'paladins',r:'r',k:3,p:4,g:'star',a:['Permanent','+1 puissance à tes autres Paladins ici.']},
{id:'acolyte',n:'Acolyte des Sceaux',w:'Unité',og:'Sceaux',f:'menaces',r:'c',k:2,p:2,g:'seal',a:['Révélation','+2 puissance si Grim Omen est en jeu.']},
{id:'drone',n:'Drone de l’Axiome',w:'Unité',og:'Axiome',f:'menaces',r:'c',k:1,p:2,g:'eye',a:['Mobile','Peut changer de lieu.']},
{id:'chasseur',n:'Chasseur de l’Axiome',w:'Unité',og:'Axiome',f:'menaces',r:'c',k:2,p:3,g:'shield',a:['Unité','Aucune capacité.']},
{id:'commandant',n:'Commandant de l’Axiome',w:'Unité',og:'Axiome',f:'menaces',r:'r',k:4,p:5,g:'crown',a:['Révélation','+1 puissance aux autres unités de l’Axiome ici.']}];
const byId=id=>C.find(c=>c.id===id)||UNITS.find(c=>c.id===id);
const info=c=>{if(C.some(x=>x.id===c.id))open(c.id);else if(S){S.msg=c.n+' : '+c.a[0]+' — '+c.a[1];render()}};
const ENEMY=['lady-gravity','thunder-lord','anomalia','axiom','faucheur-rodeur','faucheur-calamite','hot-shot','dissonance'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FXK={'thunder-lord':'bolt','hot-shot':'fire','ice-queen':'ice','quantum-shift':'quant','hope-giver':'hope','faucheur-calamite':'slash','faucheur-rodeur':'slash','lady-gravity':'grav','seraphin':'tele','voidstar':'void','anomalia':'wave','malach':'wave','sovereign':'crush','axiom':'drain','dissonance':'silence','grim-omen':'seal','acolyte':'seal','star-sentinel':'rescue','starwarden':'star','silver-sphynx':'star','zentor':'drain','fairy-dust':'star'};
const spawn=(cls,r,html='',ms=900)=>{if(RM||!r)return null;const e=document.createElement('div');e.className='fx '+cls;e.style.left=r.left+'px';e.style.top=r.top+'px';e.style.width=r.width+'px';e.style.height=r.height+'px';e.innerHTML=html;document.body.appendChild(e);setTimeout(()=>e.remove(),ms);return e};
const miniR=u=>{const e=document.querySelector('#d-board .mini[data-u="'+u+'"]');return e&&e.getBoundingClientRect()};
const colR=l=>{const e=document.querySelectorAll('#d-board .col')[l];return e&&e.getBoundingClientRect()};
const BOLT='<svg viewBox="0 0 40 100" preserveAspectRatio="none"><path d="M24 0 8 46h12L10 100 34 38H21L30 0Z"/></svg>';
const SEAL='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="M50 8 86 71H14Z"/><path d="M50 92 14 29H86Z"/></svg>';
const powerFX=async(k,fx)=>{if(RM)return;const kind=FXK[k.c.id],src=miniR(k.u),ts=Object.entries(fx||{}).map(([u,d])=>({u:+u,d,r:miniR(u),c:all().find(o=>o.u==u)}));
  if(!kind&&!ts.length)return;
  if(kind==='tele')spawn('fx-tele',src,'',800);
  if(kind==='void')spawn('fx-void',colR(k.loc),'',1000);
  if(kind==='silence')spawn('fx-silence',colR(k.loc),'',1000);
  if(kind==='seal'&&k.c.id==='grim-omen')spawn('fx-seal',colR(k.loc),SEAL,1100);
  if(kind==='wave')spawn('fx-wave',src,'',900);
  if(kind==='hope'){const t=ts.find(x=>x.d>0);spawn('fx-hope',t?t.r:src,'',900)}
  if(kind==='quant')spawn('fx-quant',src,'',800);
  if(kind==='ice'){spawn('fx-ice',src,'',800);spawn('fx-frost',colR(k.loc),'',1000)}
  for(const t of ts){let c=t.d<0?'fx-hit':'fx-heal',h='';
    if(t.c&&t.c.c.id==='solar-storm'&&t.d>0)c='fx-sun';
    else if(t.d<0&&kind==='bolt'){c='fx-bolt';h=BOLT}
    else if(t.d<0&&kind==='fire')c='fx-fire';
    else if(t.d<0&&kind==='slash'){c='fx-slash';h='<i></i><i></i><i></i>'}
    else if(t.d<0&&kind==='crush'){c='fx-crush';h='<b>S</b>'}
    else if(t.d<0&&kind==='drain')c='fx-drain';
    else if(kind==='grav')c='fx-grav';
    if(kind==='rescue'&&t.d>0)c='fx-shield';
    if(kind==='star'&&t.d>0)c='fx-sun';
    if(c==='fx-heal')h='<i></i><i></i><i></i><i></i>';
    spawn(c,t.r,h,900)}
  await sleep(ts.length||kind?600:0)};
const flyTo=(fr,k)=>{if(RM||!fr)return;const to=miniR(k.u);if(!to)return;const tgt=document.querySelector('#d-board .mini[data-u="'+k.u+'"]');tgt.style.visibility='hidden';
  const g=document.createElement('div');g.className='fx fx-fly';g.style.left=fr.left+'px';g.style.top=fr.top+'px';g.style.width=fr.width+'px';g.style.height=fr.height+'px';g.innerHTML=GT.card(k.c,'fly'+k.u,false);document.body.appendChild(g);
  const a=g.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${to.left-fr.left}px,${to.top-fr.top}px) scale(${to.width/fr.width})`,opacity:.9}],{duration:320,easing:'cubic-bezier(.3,.7,.2,1)'});
  a.onfinish=()=>{g.remove();tgt.style.visibility=''}};
const rain=()=>{if(RM)return;const box=$('#duel-end');for(let i=0;i<40;i++){const e=document.createElement('i');e.className='star-rain';e.style.left=Math.random()*100+'%';e.style.animationDelay=(Math.random()*1.2)+'s';e.style.animationDuration=(1.6+Math.random()*1.4)+'s';e.style.transform='scale('+(0.5+Math.random())+')';box.appendChild(e);setTimeout(()=>e.remove(),4200)}};
window.GTFX={spawn};
let S=null,uid=0;
const NAV=`<svg class="nav" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="nvg" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#2b2350"/><stop offset="1" stop-color="#07070a"/></radialGradient><radialGradient id="nvs" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#f7be38" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#nvg)"/><g fill="#fff" opacity=".6"><circle cx="12" cy="18" r=".8"/><circle cx="52" cy="14" r="1"/><circle cx="48" cy="40" r=".7"/><circle cx="9" cy="42" r=".7"/></g><path d="M32 9C19 11 15 26 16 42L12 64H52L48 42C49 26 45 11 32 9Z" fill="#0b0b12" stroke="#f7be38" stroke-opacity=".7" stroke-width="1.2"/><ellipse cx="32" cy="31" rx="8.5" ry="10.5" fill="#000"/><circle cx="32" cy="31" r="7" fill="url(#nvs)"/><path d="M32 24C32.6 29.6 33.4 30.4 39 31 33.4 31.6 32.6 32.4 32 38 31.4 32.4 30.6 31.6 25 31 30.6 30.4 31.4 29.6 32 24Z" fill="#fff4d0"/></svg>`;
const NAR={
'sovereign':'Le père qui a trahi les siens entre en scène… La chasse est ouverte.',
'mighty-prime':'Mighty Prime, le plus grand des Paladins. Profite de cette lumière tant qu’elle brille.',
'lady-victory':'La fille de Prime entre dans l’histoire. Son héritage reste à écrire.',
'seraphin':'Excalibur répond à l’appel de son porteur.',
'merlin':'Le vieux mage veille encore sur les Éveillés.',
'thunder-lord':'L’orage de l’Olympe gronde au-dessus du champ de bataille.',
'axiom':'Caelan Arveth revient de derrière le Voile. Merlin s’en souvient.',
'anomalia':'La Radiance Primordiale plie la matière à sa volonté.',
'faucheur-calamite':'Une Calamité… La Seconde Moisson approche.',
'malach':'Malach observe, et prend ce qui ne lui appartient pas.','fairy-dust':'La poussière née avec le multivers se lève. Fairy Dust réécrit ce qui est.','firewall':'Elijah Cross tient la ligne. Tant qu’il est là, rien ne passe.','hot-shot':'Hot Shot ne recule jamais. Elle avance, et le feu la suit.','ice-queen':'Le froid arrive avant elle. Quand Ice Queen se lève, le champ de bataille se fige.','quantum-shift':'Naomi Carter vient de changer d’échelle. Le monde, lui, n’était pas prêt.','hope-giver':'Elara Voss tend les mains. Là où passe sa lumière, personne ne tombe.','zentor':'« Je ne veux pas gouverner la galaxie. Je veux être la galaxie. » Zentor est arrivé.'};
let stoT=0;
const say=(t,ms=3200)=>{const b=$('#narr');if(!b)return;b.querySelector('p').textContent=t;b.hidden=false;b.classList.remove('in');void b.offsetWidth;b.classList.add('in');clearTimeout(stoT);stoT=setTimeout(()=>b.hidden=true,ms)};
const seen=k=>{try{return localStorage.getItem(k)==='1'}catch(e){return false}};
const mark=k=>{try{localStorage.setItem(k,'1')}catch(e){}};
const coach=steps=>new Promise(done=>{const w=$('#coach'),sp=w.querySelector('.spot'),bx=w.querySelector('.cbox'),nb=w.querySelector('.cnext'),kb=w.querySelector('.cskip');
  let i=0,lock=0;w.hidden=false;
  const vh=()=>(window.visualViewport&&visualViewport.height)||innerHeight;
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const place=()=>{const st=steps[i],el=st.el&&document.querySelector(st.el);
    if(!el){sp.style.display='none';bx.style.top='';w.classList.add('center');return}
    w.classList.remove('center');const r=el.getBoundingClientRect(),H=vh(),bh=bx.offsetHeight;
    const t=cl(r.top-6,4,H-20),btm=cl(r.bottom+6,t+20,H-4);
    Object.assign(sp.style,{display:'block',left:cl(r.left-6,4,innerWidth-24)+'px',top:t+'px',width:Math.min(r.width+12,innerWidth-8)+'px',height:(btm-t)+'px'});
    const up=(t+btm)/2>H/2;bx.style.top=cl(up?t-bh-14:btm+14,10,H-bh-10)+'px'};
  const show=()=>{const st=steps[i];w.querySelector('.ct').textContent=st.t;w.querySelector('.cn').textContent=(i+1)+' / '+steps.length;
    nb.textContent=i===steps.length-1?(st.last||'C’est parti'):'Suivant';
    const el=st.el&&document.querySelector(st.el);if(el&&el.scrollIntoView)el.scrollIntoView({block:'center'});
    place();requestAnimationFrame(()=>requestAnimationFrame(place));setTimeout(place,350);
    bx.classList.remove('in');void bx.offsetWidth;bx.classList.add('in')};
  const go=skip=>{const now=Date.now();if(now-lock<300)return;lock=now;if(skip||++i>=steps.length)end();else show()};
  const hN=e=>{e.preventDefault();e.stopPropagation();go(false)},hK=e=>{e.preventDefault();e.stopPropagation();go(true)};
  const hW=e=>{if(!bx.contains(e.target))go(false)};
  const end=()=>{w.hidden=true;w.classList.remove('center');sp.style.display='none';const xb=w.querySelector('.cx');nb.removeEventListener('click',hN);kb.removeEventListener('click',hK);xb&&xb.removeEventListener('click',hK);const sw=e=>{e.stopPropagation();e.preventDefault()};document.addEventListener('click',sw,true);setTimeout(()=>document.removeEventListener('click',sw,true),450);w.removeEventListener('click',hW);removeEventListener('resize',place);done()};
  const xb=w.querySelector('.cx');nb.addEventListener('click',hN);kb.addEventListener('click',hK);xb&&xb.addEventListener('click',hK);w.addEventListener('click',hW);addEventListener('resize',place);
  show()});
const INTRO=[{t:'Je suis le Narrateur. J’existe au-dessus du multivers et du temps, et j’observe chaque Cycle.'},
{t:'Ce codex rassemble les héros, les Éveillés et les menaces du Genesis Verse. Touche une carte pour lire son dossier.',el:'#grid'},
{t:'Les couleurs révèlent les camps : bleu pour les Paladins, rouge pour les Mystics, argent pour les Menaces.',el:'#filters'},
{t:'Et quand tu te sentiras prêt, affronte-moi en duel. Je serai ton guide.',el:'header .btn[data-duel]',last:'Compris'}];
const TUTO=[{t:'Bienvenue dans ton duel d’entraînement. Trois lieux, six tours : celui qui contrôle deux lieux sur trois gagne. Je vais te guider à chaque étape.',el:'#d-board'},
{t:'Voici ta main. Chaque carte a un coût, le rond bleu, et une puissance, l’hexagone doré.',el:'#d-hand'},
{t:'Ici, ton énergie : ce qu’il te reste sur ce que tu as ce tour-ci. Elle augmente à chaque tour, de 1 jusqu’à 6.',el:'.dtop .en',last:'Je suis prêt'}];
const TMAST=[{t:'Chaque perso que tu joues gagne de l’expérience : plus encore s’il remporte son lieu ou si tu gagnes le duel.',el:'#xpl'},
{t:'Les niveaux débloquent des cadres, des révélations spectaculaires, mes répliques et une édition alternative. Jamais de puissance en plus en duel. Choisis ton main depuis la fiche d’un perso.',el:'#xpl',last:'Compris'}];
const TP=['rush','brisa','dissonance','hot-shot','seraphin','anomalia','merlin','chimere','voidstar','lady-gravity','solar-storm','firewall'];
const TA=['faucheur-rodeur','malach','grim-omen','axiom','faucheur-calamite','sovereign','lady-victory','mighty-prime','hope-giver','thunder-lord','solar-storm','firewall'];
const TPLAN={1:[['faucheur-rodeur',0]],2:[],3:[['malach',2]],4:[['grim-omen',0]],5:[['axiom',1]],6:[['faucheur-rodeur',2]]};
const TNOTE={2:'Le Faucheur Rôdeur a affaibli Rush : son chiffre est passé en rouge. Sur chaque lieu, la puissance totale de chaque camp s’affiche en haut (adversaire) et en bas (toi).',
3:'Olympe est apparu : la carte la plus forte de ce lieu y gagne +3.',
4:'Malach a copié l’effet de ta dernière carte jouée : c’est sa Greffe.',
5:'Grim Omen a scellé Lyssar : plus personne ne peut y jouer. Regarde l’étiquette « Scellé ».',
6:'Axiom a volé 1 puissance à tes cartes du Haut-Voile.'};
window.GTN={coach,INTRO,TUTO,seen,mark,NAV,NAR,say};
const inst=(c,side)=>({c,side,loc:-1,mod:0,rev:false,moved:0,mt:0,u:++uid,fresh:false});
const deckFor=(f,side)=>{const pool=C.filter(c=>GT.avail(c)&&!c.x),own=pool.filter(c=>c.f===f),rest=shuffle(pool.filter(c=>c.f!==f));return shuffle([...own,...rest].slice(0,12)).map(c=>inst(c,side))};
// ---------- calcul de puissance ----------
const all=()=>[0,1].flatMap(s=>S.board[s].flat());
const act=k=>k.rev&&!S.sil[k.side][k.loc];
const L=l=>S.locs[l];
const union=(s,l,f)=>f&&S.board[s][l].filter(o=>o.rev&&o.c.f===f).length>=3;
const UN={paladins:'Union des Paladins',mystics:'Cercle des Mystics',menaces:'Alliance des Menaces'};
const p1=k=>{let b=k.c.p+k.mod;const lc=L(k.loc);if(k.rev&&union(k.side,k.loc,k.c.f))b+=1;
  for(const o of S.board[k.side].flat()){if(o===k||!act(o))continue;
    if(o.c.id==='merlin'&&k.c.f==='mystics')b+=1;
    if(o.c.id==='mighty-prime'&&o.loc===k.loc&&k.c.f==='paladins')b+=2;
    if(o.c.id==='veteran'&&o.loc===k.loc&&k.c.f==='paladins')b+=1;
    if(o.c.id==='crownforge'&&(k.c.og==='Science'||k.c.og==='Technologie'))b+=1}
  const ru=S.cfg&&S.cfg.rules||{};
  if(S.cfg&&k.side===0){const ml=GT.M.mlv(k.c.n);if(ml>=5)b+=2;else if(ml>=3)b+=1}
  if(ru.together&&k.c.f==='paladins')b+=S.board[k.side][k.loc].filter(o=>o!==k&&o.c.f==='paladins').length;
  if(ru.heritage&&k.c.n==='Lady Victory'&&S.board[1-k.side][k.loc].some(o=>o.c.id==='sovereign'))b+=4;
  if(lc.rev){if(lc.d.id==='lyssar'&&k.c.k<=2)b+=1;if(lc.d.id==='haut-voile'&&k.c.f==='mystics')b+=2;if(lc.d.id==='camelot'&&k.c.og==='Faucheur')b+=2;if(lc.d.id==='port'&&k.c.k<=2)b+=1;if(lc.d.id==='qg'&&k.c.f==='paladins')b+=1;if(lc.d.id==='tour'&&k.c.og==='Axiome')b+=2}
  return b};
const p2=k=>{let b=p1(k);if(k.c.id==='lady-victory'&&act(k)&&S.board[k.side][k.loc].every(o=>o===k||p1(o)<b))b+=3;return b};
const pow=k=>{let b=p2(k);const lc=L(k.loc);if(lc.rev&&lc.d.id==='olympe'){const here=[...S.board[0][k.loc],...S.board[1][k.loc]];const mx=Math.max(...here.map(p2));if(p2(k)===mx&&here.filter(o=>p2(o)===mx).length===1)b+=3}return b};
const tot=(s,l)=>S.board[s][l].reduce((a,k)=>a+pow(k),0);
const prot=k=>S.board[k.side][k.loc].some(o=>o.c.id==='firewall'&&act(o));
const add=(k,d)=>{if(!k||!d)return 0;if(d<0&&prot(k)){spawn('fx-wall',miniR(k.u),'',800);return 0}k.mod+=d;return d};
const strongest=a=>a.length?a.reduce((m,k)=>pow(k)>pow(m)?k:m):null;
const room=(s,l,extra=0)=>S.board[s][l].length+extra<4;
const playable=(l,s=0)=>!L(l).sealed&&L(l).frozen!==s&&!(L(l).d.id==='arche'&&S.turn>4);
const stagedAt=(arr,l)=>arr.filter(x=>x.loc===l).length;
const move=(k,to)=>{if(to===k.loc||!room(k.side,to))return false;const a=S.board[k.side][k.loc];a.splice(a.indexOf(k),1);k.loc=to;S.board[k.side][to].push(k);return true};
// ---------- effets ----------
const eff=(k,id)=>{const s=k.side,l=k.loc,en=S.board[1-s][l],me=S.board[s][l].filter(o=>o!==k);let t;
  switch(id){
  case'lady-gravity':t=strongest(en);if(t){const o=shuffle([0,1,2].filter(x=>x!==l&&room(t.side,x)));if(o.length){move(t,o[0]);return t.c.n+' est projeté vers '+L(o[0]).d.n}}return'Aucune cible à déplacer';
  case'thunder-lord':en.forEach(e=>add(e,-1));return'La foudre frappe le camp adverse';
  case'solar-storm':me.forEach(e=>add(e,1));return'Rayonnement solaire : +1 aux alliés';
  case'hope-giver':t=strongest(me);if(t){add(t,2);return t.c.n+' est soigné : +2'}return'Personne à soigner';
  case'seraphin':{const c=S.board[s].flat().filter(o=>o.loc!==l);t=strongest(c);if(t&&room(s,l)){move(t,l);add(t,2);return'Ancrage : '+t.c.n+' rejoint Seraphin (+2)'}return'Ancrage sans cible'}
  case'anomalia':t=strongest(en);if(t&&pow(t)>1){add(t,1-pow(t));return'Dominion : '+t.c.n+' tombe à 1'}return'Dominion sans cible';
  case'chimere':if(all().some(o=>o.side!==s&&o.c.og==='Faucheur')){add(k,3);return'Sens prédateurs : +3'}return'Aucun Faucheur repéré';
  case'voidstar':[...en,...me].forEach(e=>add(e,-2));return'Singularité : −2 à tout le lieu';
  case'sovereign':S.board[1-s].flat().filter(o=>o.c.f==='paladins').forEach(e=>add(e,-2));return'La chasse commence : −2 aux Paladins';
  case'axiom':{let g=0;en.forEach(e=>{g-=add(e,-1)});add(k,g);return'Absorption : +'+g}
  case'malach':{const src=S.last[1-s];if(src&&src!=='malach'){const r=eff(k,src);return'Greffe ('+C.find(c=>c.id===src).n+') : '+r}return'Rien à copier'}
  case'quantum-shift':if(en.length>me.length+1){add(k,4);return'Changement d’échelle : elle devient géante, +4'}return'Elle garde sa taille';
  case'ice-queen':L(l).frozen=1-s;return L(l).d.n+' est gelé pour '+(s?'toi':'l’adversaire');
  case'grim-omen':L(l).sealed=true;return L(l).d.n+' est scellé';
  case'faucheur-rodeur':t=strongest(en);if(t&&add(t,-1))add(k,1);return'Le Rôdeur se nourrit';
  case'faucheur-calamite':t=strongest(en);if(t)add(t,-3);return'Moisson : −3';
  case'hot-shot':t=strongest(en);if(t)add(t,-2);add(k,2);return'Frappe embrasée !';
  case'dissonance':S.sil[1-s][l]=true;return'Zone de silence';
  case'fairy-dust':{t=strongest(en);const mine=[k,...me];const w=mine.reduce((m,o)=>pow(o)<pow(m)?o:m);if(t&&pow(t)>pow(w)){const d=pow(t)-pow(w);add(w,d);add(t,-d);return'Altération du réel : '+w.c.n+' et '+t.c.n+' échangent leur puissance'}return'La réalité reste en place'}
  case'zentor':{let g=0;S.board[1-s].flat().forEach(e=>{g-=add(e,-1)});add(k,g);return'Siphon des mondes : +'+g}
  case'silver-sphynx':{const n=en.length;if(n)add(k,2*n);return n?'Cœur du Sphinx : +'+(2*n)+' face à '+n+' adversaire'+(n>1?'s':''):'Aucun adversaire à affronter'}
  case'starwarden':S.board[s].flat().forEach(o=>{if(o!==k)add(o,1)});return'Projection stellaire : +1 à tous tes alliés';
  case'star-sentinel':{let n=0;me.forEach(o=>{if(o.mod<0){n++;o.mod=0}});return n?'Sauvetage : '+n+' allié'+(n>1?'s':'')+' remis sur pied':'Personne à sauver'}
  case'secouriste':t=strongest(me);if(t){add(t,1);return t.c.n+' est soutenu : +1'}return'Personne à aider';
  case'acolyte':if(all().some(o=>o.side===s&&o.c.id==='grim-omen')){add(k,2);return'Les Sceaux répondent : +2'}return'Grim Omen n’est pas là';
  case'commandant':me.filter(o=>o.c.og==='Axiome').forEach(o=>add(o,1));return'Les unités se regroupent : +1';
  case'lady-victory-heritiere':me.filter(o=>o.c.f==='paladins').forEach(o=>add(o,1+1));if(all().some(o=>o.c.id==='sovereign'))add(k,4);return'L’Héritière rallie les Paladins';
  }return''};
// ---------- partie ----------
const start=(f,tuto=false,cfg=null)=>{const fo=tuto||cfg?'menaces':shuffle(Object.keys(F).filter(x=>x!==f))[0];
  const fixed=(ids,side)=>ids.slice().reverse().map(id=>{let c=byId(id);if(cfg&&cfg.rules&&cfg.rules.envol&&side===0&&id==='lady-victory')c={...c,k:c.k-1};return inst(c,side)});
  S={un:{},tuto,cfg,note:'',f:[f,fo],turn:0,energy:0,locs:(cfg?cfg.locs.map(id=>LOCS.find(x=>x.id===id)):tuto?['lyssar','haut-voile','olympe'].map(id=>LOCS.find(x=>x.id===id)):shuffle(LOCS.filter(x=>!x.camp)).slice(0,3)).map(d=>({d,rev:false,sealed:false})),
    board:[[[],[],[]],[[],[],[]]],hand:[[],[]],deck:cfg?[fixed(cfg.me,0),fixed(cfg.ai,1)]:tuto?[fixed(TP,0),fixed(TA,1)]:[window.GTC&&GTC.has()?shuffle(GTC.deck(f).map(c=>inst(c,0))):deckFor(f,0),deckFor(fo,1)],st:[],ai:[],sel:-1,msel:null,
    sil:[[0,0,0],[0,0,0]],last:[null,null],phase:'plan',msg:'',over:false};
  for(let i=0;i<3;i++)[0,1].forEach(draw);
  if(cfg&&GT.M.MS.main&&!S.hand[0].some(k=>k.c.n===GT.M.MS.main)){const di=S.deck[0].findIndex(k=>k.c.n===GT.M.MS.main);if(di>=0){const mk=S.deck[0].splice(di,1)[0];S.deck[0].push(S.hand[0].pop());S.hand[0].push(mk)}}
  if(cfg&&cfg.pre)cfg.pre.forEach(x=>{const k=inst(byId(x.id),x.side);k.loc=x.loc;k.rev=true;k.mod=x.mod||0;S.board[x.side][x.loc].push(k)});
  $('#duel-pick').hidden=true;$('#duel-game').hidden=false;$('#duel-end').hidden=true;
  turn();if(tuto)coach(TUTO).then(render);else if(!cfg)say('Que le Cycle commence.',2200)};
const draw=s=>{if(S.deck[s].length&&S.hand[s].length<7)S.hand[s].push(S.deck[s].pop())};
const turn=()=>{S.turn++;S.energy=S.turn;S.just=S.turn<=3?S.turn-1:-1;setTimeout(()=>{if(S)S.just=-1},900);S.note=S.tuto&&TNOTE[S.turn]||'';if(S.turn<=3){S.locs[S.turn-1].rev=true;S.msg='Nouveau lieu : '+S.locs[S.turn-1].d.n+' — '+S.locs[S.turn-1].d.e;if(S.turn>1)say('Un nouveau lieu se dévoile : '+S.locs[S.turn-1].d.n+'.',2600)}else S.msg='Tour '+S.turn+' : '+S.energy+' énergie.';
  if(S.cfg&&S.cfg.rules&&S.cfg.rules.hunted&&S.turn%2===0){const ls=[0,1,2].filter(l=>room(1,l));if(ls.length){const d=inst(byId('drone'),1);d.loc=ls[Math.random()*ls.length|0];d.rev=true;d.fresh=true;S.board[1][d.loc].push(d);S.msg='Traquée : un Drone de l’Axiome rejoint la chasse à '+L(d.loc).d.n+'.'}}
  if(S.turn===6)say('Dernier tour. Tout se joue maintenant.',2600);[0,1].forEach(draw);S.st=[];S.ai=[];S.sel=-1;S.msel=null;S.phase='plan';all().forEach(k=>k.fresh=false);render()};
const spent=()=>S.st.reduce((a,x)=>a+x.k.c.k,0);
const left=()=>S.energy-spent();
// IA
const aiPlan=()=>{const h=S.hand[1],n=h.length;let best=[],bs=-1;
  for(let m=0;m<1<<n;m++){let c=0,p=0,ids=[];for(let i=0;i<n;i++)if(m>>i&1){c+=h[i].c.k;p+=h[i].c.p;ids.push(i)}if(c<=S.energy){const sc=c*10+p+Math.random()*3;if(sc>bs){bs=sc;best=ids}}}
  const pick=best.map(i=>h[i]).sort((a,b)=>b.c.k-a.c.k);
  for(const k of pick){let bl=-1,bv=-1e9;
    for(let l=0;l<3;l++){if(!playable(l,1)||!room(1,l,stagedAt(S.ai,l)))continue;
      const cur=tot(1,l)+S.ai.filter(x=>x.loc===l).reduce((a,x)=>a+x.k.c.p,0)-tot(0,l);const id=k.c.id,ld=L(l).rev?L(l).d.id:'';
      let v=Math.random()*3;if(cur<0&&cur>-12)v+=6;else if(cur>=0&&cur<5)v+=4;else if(cur>14)v-=6;
      if(ENEMY.includes(id))v+=S.board[0][l].length*2.5;
      if(ld==='haut-voile'&&k.c.f==='mystics')v+=3;if(ld==='camelot'&&k.c.og==='Faucheur')v+=3;if(ld==='abysses')v-=2;if(ld==='lyssar'&&k.c.k<=2)v+=2;
      if(id==='mighty-prime')v+=S.board[1][l].filter(o=>o.c.f==='paladins').length*3;
      if(id==='solar-storm'||id==='hope-giver')v+=S.board[1][l].length*2;
      if(id==='grim-omen'&&cur>=0)v+=4;
      if(v>bv){bv=v;bl=l}}
    if(bl>=0){S.ai.push({k,loc:bl});h.splice(h.indexOf(k),1)}}};
const aiScript=()=>{for(const[id,l]of TPLAN[S.turn]||[]){const k=S.hand[1].find(x=>x.c.id===id);if(!k||k.c.k>S.energy)continue;const ls=[l,0,1,2].filter(x=>playable(x,1)&&room(1,x,stagedAt(S.ai,x)));if(ls.length){S.ai.push({k,loc:ls[0]});S.hand[1].splice(S.hand[1].indexOf(k),1)}}};
const twist=async()=>{const pr=S.board[0].flat().find(k=>k.c.id==='mighty-prime');if(!pr)return;
  const l0=pr.loc,a=S.board[0][l0];a.splice(a.indexOf(pr),1);const l=room(1,l0)?l0:[0,1,2].find(x=>room(1,x));if(l==null)return;
  GT.discover('sovereign');const sv=inst(byId('sovereign'),1);sv.loc=l;sv.rev=true;sv.fresh=true;S.board[1][l].push(sv);
  const before=new Map(all().map(o=>[o.u,pow(o)]));const r=eff(sv,'sovereign');S.last[1]='sovereign';
  S.fx={};all().forEach(o=>{if(o!==sv&&before.has(o.u)){const d=pow(o)-before.get(o.u);if(d)S.fx[o.u]=d}});
  await splash(sv,false,'Mighty Prime trahit les Paladins et devient Sovereign. '+r,1);
  S.msg='La trahison : Mighty Prime rejoint l’Axiome sous le nom de Sovereign.';render();await powerFX(sv,S.fx);S.fx={};await sleep(500)};
const endTurn=async()=>{if(!S||S.phase!=='plan')return;S.phase='reveal';S.sel=-1;S.msel=null;S.tuto?aiScript():aiPlan();
  const lead=s=>[0,1,2].filter(l=>tot(s,l)>tot(1-s,l)).length;
  const a=lead(0),b=lead(1),first=S.cfg&&S.cfg.rules&&S.cfg.rules.hunted?1:a>b?0:b>a?1:Math.random()*2|0;
  S.msg=first===0?'Tu révèles en premier.':'L’adversaire révèle en premier.';render();await sleep(700);
  for(const s of [first,1-first]){for(const x of (s?S.ai:S.st)){const k=x.k;
      if(!room(s,x.loc)){S.msg=k.c.n+' ne trouve pas de place';S.hand[s].push(k);continue}
      const before=new Map(all().map(o=>[o.u,pow(o)]));
      k.loc=x.loc;k.rev=true;k.fresh=true;S.board[s][x.loc].push(k);if(!(s===1&&L(x.loc).d.id==='neferis'))GT.discover(k.c.id);
      [0,1].forEach(sd=>S.board[sd][x.loc].forEach(o=>{if(o!==k&&o.c.id==='solar-storm'&&act(o))add(o,1)}));
      let m=k.c.n+' entre en jeu',r='';
      if(k.c.a[0]==='Révélation'){r=eff(k,k.c.id);if(r)m=k.c.n+' — '+r;if(k.c.id!=='malach')S.last[s]=k.c.id}
      S.fx={};all().forEach(o=>{if(o!==k&&before.has(o.u)){const d=pow(o)-before.get(o.u);if(d)S.fx[o.u]=d}});
      const hid=s===1&&L(x.loc).d.id==='neferis';
      S.st=s?S.st:S.st.filter(y=>y!==x);
      await splash(k,hid,hid?'Une carte se cache dans le Voile du Sphinx.':(k.c.a[0]==='Révélation'?r:k.c.a[0]+' : '+k.c.a[1]),s);
      S.msg=(s?'Adversaire : ':'')+(hid?'carte cachée à Néferis':m);render();if(!hid)await powerFX(k,S.fx);S.fx={};
      if(!hid&&union(s,x.loc,k.c.f)&&!S.un[s+k.c.f+x.loc]){S.un[s+k.c.f+x.loc]=1;S.msg=UN[k.c.f]+(s?' (adversaire)':'')+' à '+L(x.loc).d.n+' : +1 à chaque carte '+F[k.c.f].n+' du lieu';render();if(!RM)S.board[s][x.loc].filter(o=>o.c.f===k.c.f).forEach(o=>spawn('fx-union',miniR(o.u),'',900));if(!s&&!GTN.seen('gt_union')){GTN.mark('gt_union');say('Union ! 3 cartes de la même faction sur un lieu gagnent +1 chacune. Joue en équipe.',4200)}await sleep(500)}
      await sleep(380)}}
  S.st=[];S.ai=[];
  if(S.cfg&&S.cfg.rules&&S.cfg.rules.twist&&S.turn===4)await twist();
  S.locs.forEach((lc,l)=>{if(lc.rev&&(lc.d.id==='abysses'||lc.d.id==='ruines'))all().filter(k=>k.loc===l).forEach(k=>add(k,-1))});
  if(S.turn>=6)finish();else turn()};
const finish=async()=>{S.phase='end';S.over=true;render();
  const res=[0,1,2].map(l=>Math.sign(tot(0,l)-tot(1,l)));
  if(!RM){const ls=document.querySelectorAll('#d-board .loc');for(let l=0;l<3;l++){await sleep(380);ls[l]&&ls[l].classList.add(res[l]>0?'lw':res[l]<0?'ll':'lt')}await sleep(650)}let w=res.filter(x=>x>0).length,ls=res.filter(x=>x<0).length;
  let out=w>ls?1:ls>w?-1:Math.sign([0,1,2].reduce((a,l)=>a+tot(0,l)-tot(1,l),0));
  const xr=GT.M.award(S.board[0].flat(),res,out);
  if(out>0)setTimeout(rain,150);
  const xh=xr.lines.length?`<div class="xpl" id="xpl"><b>Maîtrise</b>${xr.lines.sort((a,b)=>b.xp-a.xp).slice(0,5).map(x=>`<div>${esc(x.n)} +${x.xp} XP${x.main?'<span class="mn">★ main +25 %</span>':''}${x.up?` <span class="up">→ niveau ${x.up} : ${esc(GT.M.MRW[x.up-1])} !</span>`:''}</div>`).join('')}${xr.defis.map(d=>`<div class="up">Défi réussi · ${esc(d.n)} : ${esc(d.t)} (+${d.xp} XP, +${d.ec} Éclats)</div>`).join('')}</div>`:'';
  setTimeout(()=>{if(xh&&!seen('gt_tuto_mast')){mark('gt_tuto_mast');coach(TMAST)}},700);
  if(S.cfg){$('#duel-end').hidden=false;$('#narr').hidden=true;
    $('#duel-end').innerHTML=`<div class="endbox"><h3>${out>0?'Épisode réussi':'Défaite'}</h3><p>${S.locs.map((lc,l)=>`${esc(lc.d.n)} : ${tot(0,l)} contre ${tot(1,l)} ${res[l]>0?'✓':res[l]<0?'✗':'='}`).join('<br>')}</p><div class="sn"><span class="navslot">${NAV}</span><p>${out>0?'L’épisode est accompli. La suite t’attend.':'Ce n’est pas ainsi que cette histoire se termine. Recommence.'}</p></div>${xh}<div class="row">${out>0?'<button class="btn" id="d-story">Suite de l’histoire</button>':'<button class="btn" id="d-retry">Réessayer</button><button class="btn ghost" id="d-quit">Retour</button>'}</div></div>`;return}
  $('#duel-end').hidden=false;$('#narr').hidden=true;const wasT=S.tuto;if(S.tuto){mark('gt_tuto_duel');S.tuto=false}const mLoc=!!GT.M.MS.main&&S.board[0].some((a,l)=>res[l]>0&&a.some(k=>k.c.n===GT.M.MS.main));const rw=window.GTC&&GTC.reward(out,wasT,mLoc);const tdone=!seen('gt_tuto_done');mark('gt_tuto_done');const nl=out>0?'Ce Cycle s’achève en ta faveur. Je m’en souviendrai.':out<0?'Ce Cycle ne t’appartient pas… pas encore.':'Un équilibre parfait. Rare, même pour moi.';
  $('#duel-end').innerHTML=`<div class="endbox"><h3>${out>0?'Victoire !':out<0?'Défaite':'Égalité'}</h3><p>${S.locs.map((lc,l)=>`${esc(lc.d.n)} : ${tot(0,l)} contre ${tot(1,l)} ${res[l]>0?'✓':res[l]<0?'✗':'='}`).join('<br>')}</p>${w===ls&&out?'<p class="mute">Lieux à égalité : la puissance totale départage.</p>':''}<div class="sn"><span class="navslot">${NAV}</span><p>${nl}</p></div>${xh}${tdone?'<p class="mute">Entraînement terminé. Tes prochains duels sont libres : choisis ton camp, le deck est mélangé.</p>':''}${rw?`<p class="gain">+${rw.base} Éclats${rw.done.map(m=>` · mission « ${m.t} » +${m.r}`).join('')}</p>`:''}${!(window.GTC&&GTC.has())?'<p class="mute">Choisis maintenant ton camp de départ pour recevoir tes propres cartes.</p><div class="row"><button class="btn" id="d-col">Recevoir mes cartes</button></div>':''}<div class="row"><button class="btn" id="d-again">Rejouer</button><button class="btn ghost" id="d-quit">Quitter</button></div></div>`};
const MAINL=c=>c.f==='mystics'?'Ton main, '+c.n+'. La magie du Cycle se plie à sa volonté… et à la tienne.':c.f==='menaces'?'Ton main, '+c.n+'. Même les ombres ont un champion. Le tien vient d’entrer.':'Ton main, '+c.n+'. Ce nom s’est relevé mille fois dans le Cycle. Il ne tombera pas aujourd’hui.';
let skip=null;
const splash=(k,hid,txt,s)=>new Promise(res=>{const el=$('#splash');const ml=!s&&!hid?GT.M.mlv(k.c.n):1;
  el.querySelector('.sc').innerHTML=hid?GT.BACK:GT.card(k.c,'sp'+k.u,false);
  const stl=el.querySelector('.st');stl.textContent=hid?'Carte cachée':k.c.n;stl.className='st ox '+(hid?'':GT.lgc(k.c));
  el.querySelector('.se').textContent=txt||'';
  const isMain=!s&&!hid&&GT.M.MS.main===k.c.n;const line=!hid&&(ml>=4&&GT.M.TITLE[k.c.n]?'« '+GT.M.TITLE[k.c.n]+' ». '+k.c.n+' entre en scène, et le Cycle retient son souffle.':isMain?MAINL(k.c):NAR[k.c.id]);el.querySelector('.sn').hidden=!line;el.querySelector('.sn p').textContent=line||'';
  el.className='splash '+(s?'foe':'me')+(ml>=3?' mx':'');el.hidden=false;void el.offsetWidth;el.classList.add('in');
  const t=setTimeout(fin,line?2300:1300);function fin(){clearTimeout(t);skip=null;el.classList.remove('in');el.classList.add('out');setTimeout(()=>{el.hidden=true;res()},220)}skip=fin});
const guide=()=>{if(!S||!S.tuto||S.over)return null;const T=S.turn,st=S.st.map(x=>x.k.c.id),sel=S.sel>=0?S.hand[0][S.sel].c.id:null,pre=S.note?S.note+' ':'';
  if(S.phase==='reveal')return{t:T===1?'Les cartes se révèlent une par une. Le camp qui mène sur le plus de lieux révèle en premier. Touche l’écran pour accélérer.':'Révélation en cours… observe les chiffres qui changent.'};
  const step=(id,z,txt)=>{if(st.includes(id))return{t:'Bien joué. '+(left()>0?'Il te reste '+left()+' énergie. ':'Ton énergie est à 0. ')+'Appuie sur « Fin du tour » pour révéler.',e:1};
    if(!S.hand[0].some(k=>k.c.id===id))return null;
    if(sel!==id)return{t:pre+txt,h:id};
    return{t:z==null?'Touche maintenant ta zone sous le lieu de ton choix : les zones encadrées en or sont disponibles.':'Touche maintenant ta zone sous '+L(z).d.n+', encadrée en or.',z:z==null?-1:z}};
  const ok=[0,1,2].filter(l=>playable(l)&&room(0,l,stagedAt(S.st,l))),best=f=>ok.length?ok.reduce((a,l)=>f(l)>f(a)?l:a):null;
  let r=null;
  if(T===1)r=step('rush',0,'Tour 1 : tu as 1 énergie. Les cartes grisées avec un cadenas coûtent trop cher pour l’instant. Touche Rush, qui coûte 1.');
  if(T===2)r=step('brisa',1,'Le Haut-Voile vient d’apparaître : les Mystics y gagnent +2 puissance. Touche Brisa, qui coûte 2.');
  if(T===3){const rush=S.board[0].flat().find(k=>k.c.id==='rush');
    if(rush&&rush.mt!==3&&rush.loc!==2&&!st.length)r=S.msel===rush?{t:'Touche ta zone sous Olympe pour y déplacer Rush.',z:2}:{t:pre+'Rush est Mobile : il peut changer de lieu à chaque tour, gratuitement. Touche Rush sur le plateau.',u:rush.u};
    else r=step('dissonance',null,'Tu as 3 énergie. Dissonance (coût 3) coupe les effets Permanent adverses sur son lieu. Touche-la.')}
  if(T===4)r=step('hot-shot',playable(2)&&room(0,2,stagedAt(S.st,2))?2:best(l=>tot(1,l)),'Tu as 4 énergie. Hot Shot frappe la carte adverse la plus forte de son lieu (−2) et gagne +2. Touche-la, puis vise un lieu où l’adversaire a des cartes.');
  if(T===5)r=step('seraphin',best(l=>tot(1,l)-tot(0,l)),'Tu as 5 énergie. Seraphin téléporte ta carte la plus forte d’un autre lieu jusqu’à lui, avec +2. Pose-le là où il te faut des renforts.');
  if(T===6)r=step('anomalia',best(l=>tot(1,l)-tot(0,l)),'Dernier tour, 6 énergie ! Anomalia fait tomber à 1 la carte adverse la plus forte de son lieu. Regarde les totaux : il te faut 2 lieux sur 3.');
  return r||{t:pre+(left()>0?'Il te reste '+left()+' énergie. Pose une carte ou appuie sur « Fin du tour ».':'Plus d’énergie : appuie sur « Fin du tour ».'),e:left()===0?1:0}};
const why=l=>L(l).sealed?'Scellé':L(l).frozen===0?'Gelé':!playable(l)?'Plongée':!room(0,l,stagedAt(S.st,l))?'Plein (4 max)':'';
// ---------- rendu ----------
const mini=(k,cls='')=>{const hidden=k.side===1&&L(k.loc>=0?k.loc:0).d.id==='neferis'&&k.loc>=0&&!S.over;
  if(hidden)return`<span class="mini back" title="Carte cachée">?</span>`;
  const p=k.rev?pow(k):k.c.p,d=k.rev?p-k.c.p:0;
  const fx=S.fx&&S.fx[k.u];
  return`<button class="mini ${cls}${k.rev&&k.loc>=0&&union(k.side,k.loc,k.c.f)?' un':''}${k.side===0?GT.M.mcls(k.c):''}${k.fresh?' new':''}${fx?' hit':''}" data-u="${k.u}" style="--fc:${F[k.c.f].c}" aria-label="${esc(k.c.n)}, puissance ${p}">${k.c.img?`<img src="img/${k.c.im||k.c.id}.jpg?v=16" alt="">`:art(k.c,'m'+k.u)}<span class="mp${d>0?' up':d<0?' down':''}">${p}</span>${fx?`<span class="fl ${fx>0?'pos':'neg'}">${fx>0?'+':''}${fx}</span>`:''}</button>`};
const render=()=>{$('#d-end').hidden=!S||S.over;$('#d-en').parentNode.hidden=!S;if(!S){$('#d-turn').textContent='Duel';return}
  $('#d-turn').textContent='Tour '+S.turn+'/6';
  $('#d-en').textContent=left();$('#d-emax').textContent='/'+S.energy;
  const g=guide();$('#guide').hidden=!g;if(g)$('#guide p').textContent=g.t;
  $('#d-end').disabled=S.phase!=='plan';$('#d-end').classList.toggle('pulse',!!(g&&g.e));$('#d-end').textContent=S.turn===6?'Révéler et finir':'Fin du tour';
  $('#d-msg').textContent=S.msg;
  $('#d-board').innerHTML=S.locs.map((lc,l)=>{const a=tot(1,l),m=tot(0,l),hideA=lc.d.id==='neferis'&&!S.over&&lc.rev;
    const picking=S.phase==='plan'&&(S.sel>=0||S.msel),can=picking&&playable(l)&&room(0,l,stagedAt(S.st,l)),pz=g&&g.z!=null&&can&&(g.z===-1||g.z===l);
    return`<div class="col"><div class="side ai">${S.board[1][l].map(k=>mini(k)).join('')}</div>
    <button class="loc${lc.rev?' art':' hid'}${S.just===l?' just':''}" data-li="${l}" style="--lc:${lc.d.c}${lc.rev?`;background-image:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.2) 45%,rgba(0,0,0,.7)),url(img/loc/${lc.d.id}.svg?v=1)`:''}"><span class="tt ${!hideA&&a>m?'win':''}">${hideA?'?':a}</span><span class="ln">${lc.rev?esc(lc.d.n):'Lieu caché'}</span>${lc.sealed?'<span class="tag">Scellé</span>':lc.frozen!=null?'<span class="tag ice">Gelé</span>':lc.d.id==='arche'&&S.turn>4&&lc.rev?'<span class="tag">Plongée</span>':''}<span class="tt ${m>a?'win':''}">${m}</span></button>
    <div class="side me${can?' can':''}${pz?' pulse':''}${picking&&!can?' off':''}" data-l="${l}">${picking&&!can?`<span class="why">${why(l)}</span>`:''}${S.board[0][l].map(k=>mini(k,(S.msel===k?'sel':'')+(g&&g.u===k.u?' pulse':''))).join('')}${S.st.filter(x=>x.loc===l).map(x=>mini(x.k,'staged')).join('')}</div></div>`}).join('');
  $('#d-hand').innerHTML=S.hand[0].map((k,i)=>`<div class="hw${S.sel===i?' sel':''}${k.c.k>left()?' no':''}${g&&g.h===k.c.id&&S.sel!==i?' pulse':''}" data-h="${i}">${GT.card(k.c,'h'+k.u,false)}${k.c.k>left()?'<span class="lock" aria-label="Trop cher"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span>':''}</div>`).join('')||'<p class="mute">Plus de cartes en main.</p>'};
// ---------- interactions ----------
const find=u=>all().find(k=>k.u==u)||S.st.map(x=>x.k).find(k=>k.u==u);
$('#d-hand').addEventListener('click',e=>{const w=e.target.closest('[data-h]');if(!w||S.phase!=='plan')return;const i=+w.dataset.h,k=S.hand[0][i];
  if(S.sel===i){info(k.c);return}S.msel=null;
  if(k.c.k>left()){S.msg='Pas assez d’énergie pour '+k.c.n+' (coût '+k.c.k+').';S.sel=-1}else{S.sel=i;S.msg=k.c.n+' : '+k.c.a[0]+' — '+k.c.a[1]+' Touche ta zone sur un lieu pour la poser.'}render()});
$('#d-board').addEventListener('click',e=>{if(!S)return;
  const li=e.target.closest('[data-li]');if(li){const lc=L(+li.dataset.li);S.msg=lc.rev?lc.d.n+' : '+lc.d.e:'Ce lieu sera révélé au tour '+(+li.dataset.li+1)+'.';render();return}
  const mb=e.target.closest('.mini[data-u]'),zone=e.target.closest('.side.me');
  if(mb&&S.phase==='plan'){const k=find(mb.dataset.u);
    const sx=S.st.find(x=>x.k===k);if(sx){S.st.splice(S.st.indexOf(sx),1);S.hand[0].push(k);S.msg=k.c.n+' revient dans ta main.';render();return}
    if(k.side===0&&k.c.a[0]==='Mobile'&&S.msel!==k&&k.mt!==S.turn&&(k.c.id==='rush'||k.c.id==='fulgur'||k.moved<1)&&S.sel<0){S.msel=k;S.msg='Touche ta zone sur un autre lieu pour déplacer '+k.c.n+'.';render();return}
    if(!(zone&&(S.sel>=0||S.msel))){S.msel=null;info(k.c);render();return}}
  else if(mb){info(find(mb.dataset.u).c);return}
  if(zone&&S.phase==='plan'){const l=+zone.dataset.l;
    if(!playable(l)){S.msg=L(l).frozen===0?'Ce lieu est gelé : tu ne peux plus y jouer de carte.':'On ne peut plus jouer de carte sur ce lieu.';render();return}
    if(!L(l).rev&&S.sel>=0){}
    if(S.msel){const k=S.msel;if(room(0,l,stagedAt(S.st,l))&&move(k,l)){k.moved++;k.mt=S.turn;S.msg=k.c.n+' se déplace vers '+L(l).d.n+'.';if(k.c.id==='fulgur'){S.board[0][l].forEach(o=>{if(o!==k)add(o,1)});S.msg='Relais : Fulgur file vers '+L(l).d.n+' et donne +1 à tes cartes.';S.msel=null;render();spawn('fx-speed',colR(l),'',700);return}}else S.msg='Impossible de déplacer ici.';S.msel=null;render();return}
    if(S.sel>=0){const k=S.hand[0][S.sel];if(!room(0,l,stagedAt(S.st,l))){S.msg='Ce lieu est plein (4 cartes maximum).';render();return}
      const fe=document.querySelector('.hw[data-h="'+S.sel+'"] .card'),fr=fe&&fe.getBoundingClientRect();
      S.hand[0].splice(S.sel,1);S.st.push({k,loc:l});S.sel=-1;S.msg='Carte posée face cachée : '+k.c.n+'. Touche-la pour l’annuler.';render();flyTo(fr,k)}}});
$('#d-end').addEventListener('click',endTurn);
$('#splash').addEventListener('click',()=>skip&&skip());
$('#duel').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.pick)start(t.dataset.pick);
  if(t.id==='dp-edit'){closeDuelForDeck();return}
  if(t.id==='d-again'){$('#duel-end').hidden=true;$('#duel-pick').hidden=false;$('#duel-game').hidden=true;S=null;render()}
  if(t.id==='d-quit'||t.id==='d-close')closeDuel();
  if(t.id==='d-story'&&S){const c=S.cfg;closeDuel();S=null;c.onWin&&c.onWin()}
  if(t.id==='d-retry'&&S){const c=S.cfg;$('#duel-end').hidden=true;start(c.f||'paladins',false,c)}
  if(t.id==='d-col'){closeDuel();S=null;location.hash='collection'}
  if(t.id==='g-skip'&&S){S.tuto=false;mark('gt_tuto_duel');say('Très bien. Je te laisse jouer.',2200);render()}});
const closeDuelForDeck=()=>{closeDuel();location.hash='collection';setTimeout(()=>window.GTC&&GTC.openDeck(),200)};
const openDuel=()=>{const dn=window.GTC&&GTC.has()?GTC.dcount():0;const dl=$('#dp-deck');if(dl){dl.hidden=!(window.GTC&&GTC.has());dl.querySelector('span').textContent=dn>=12?'Tu joues avec ton deck de 12 cartes.':dn?'Ton deck : '+dn+' / 12 cartes. Les places vides sont complétées avec ta collection, en priorité dans le camp choisi.':'Tu n’as pas encore construit de deck : il est composé automatiquement à partir du camp choisi.'}
  document.querySelectorAll('.pk-c').forEach(e=>{if(window.GTC&&GTC.has()){const n=GTC.count(e.dataset.f);e.textContent=dn>=12?'Ton deck complet · l’adversaire prend un autre camp':n+' carte'+(n>1?'s':'')+' de cette faction dans ta collection'}});$('#duel').hidden=false;document.body.style.overflow='hidden';if(!S&&!seen('gt_tuto_duel')){start('mystics',true);return}if(!S){$('#duel-pick').hidden=false;$('#duel-game').hidden=true;$('#duel-end').hidden=true}render()};
const closeDuel=()=>{$('#duel').hidden=true;document.body.style.overflow='';if(S&&S.over)S=null};
document.querySelectorAll('[data-duel]').forEach(b=>b.addEventListener('click',openDuel));
window.GTD={campaign:cfg=>{$('#duel').hidden=false;document.body.style.overflow='hidden';start(cfg.f||'paladins',false,cfg)},byId,LOCS};
$('#duel-pick').insertAdjacentHTML('beforeend','<div class="dp-deck" id="dp-deck" hidden><span></span><button class="btn ghost" id="dp-edit">Modifier mon deck</button></div><div class="picks">'+Object.entries(F).map(([k,v])=>`<button class="pick" data-pick="${k}" style="--c:${v.c}"><b>${v.n}</b><span class="pk-c" data-f="${k}">${C.filter(c=>c.f===k).length} cartes de faction, complétées jusqu’à 12</span></button>`).join('')+'</div>');
document.querySelectorAll('.navslot').forEach(e=>e.innerHTML=NAV);
if(!seen('gt_intro'))setTimeout(()=>coach(INTRO).then(()=>mark('gt_intro')),600);
document.querySelectorAll('[data-replay]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.removeItem('gt_tuto_duel')}catch(e){}coach(INTRO)}));
}
