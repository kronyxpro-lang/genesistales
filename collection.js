// Genesis Tales — collection, Éclats, boosters (v0.8)
{
const {C,F,R,card,esc,open}=window.GT;
const {coach,seen,mark,NAV,NAR,say}=window.GTN;
const $=s=>document.querySelector(s);
const K='gt_col',PRICE=100,PACK=4,START=150;
const DUP={c:5,r:10,e:25,l:50},W={c:55,r:30,e:12,l:3};
const RN={c:'Commune',r:'Rare',e:'Épique',l:'Légendaire'};
const MIS=[{id:'p1',t:'Joue un duel',k:'p',n:1,r:20},{id:'w1',t:'Gagne un duel',k:'w',n:1,r:40},{id:'p3',t:'Joue 3 duels',k:'p',n:3,r:30},{id:'mn',t:'Gagne un lieu avec ton main',k:'mn',n:1,r:25}];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let P=null;try{P=JSON.parse(localStorage.getItem(K))}catch(e){}
let mem=false;
let lastEc=null;
const updEc=()=>{const v=P?P.ec:0;document.querySelectorAll('[data-ecb]').forEach(e=>{e.querySelector('b').textContent=v;if(lastEc!==null&&v>lastEc){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}});lastEc=v};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){mem=true}updEc();if(P)Object.keys(P.own).forEach(id=>GT.discover(id))};
const day=()=>{if(P&&P.day!==today()){P.day=today();P.m={p:0,w:0,got:[]};save()}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ownIds=()=>P?Object.keys(P.own):[];
const STARTER=['lady-victory','firewall','hope-giver','fulgur','lady-gravity','star-sentinel','solar-storm','rush','brisa','faucheur-rodeur'];
const starter=f=>{const own=STARTER.filter(id=>C.some(c=>c.id===id&&!c.hold));
  P={ec:START,own:Object.fromEntries(own.map(id=>[id,1])),camp:f,day:today(),m:{p:0,w:0,got:[]},packs:0};
  let pend=null;try{pend=JSON.parse(localStorage.getItem('gt_pend'))}catch(e){}if(pend){P.ec+=pend.ec||0;(pend.cards||[]).forEach(id=>P.own[id]=(P.own[id]||0)+1);try{localStorage.removeItem('gt_pend')}catch(e){}}
  save();render();
  if(!seen('gt_tuto_col'))setTimeout(()=>coach(TCOL).then(()=>mark('gt_tuto_col')),300)};
// ----- API duel -----
const DMAX=12;
const uniq=c=>c.og==='Faucheur'?c.id:c.n;
const playable=c=>c&&!c.hold&&GT.avail(c);
const dIds=()=>P&&Array.isArray(P.deck)?P.deck.filter(id=>P.own[id]&&playable(C.find(c=>c.id===id))):[];
const autoFill=(base,f)=>{const seenN=new Set(base.map(uniq)),own=ownIds().map(id=>C.find(c=>c.id===id)).filter(c=>playable(c)&&!base.includes(c));
  const a=shuffle(own.filter(c=>c.f===f)),b=shuffle(own.filter(c=>c.f!==f));return [...base,...[...a,...b].filter(c=>!seenN.has(uniq(c))&&seenN.add(uniq(c)))].slice(0,DMAX)};
const deck=f=>{const mine=dIds().map(id=>C.find(c=>c.id===id));return autoFill(mine,f||(P&&P.camp)||'paladins')};
const pend=(ec,id)=>{let q={ec:0,cards:[]};try{q=JSON.parse(localStorage.getItem('gt_pend'))||q}catch(e){}q.ec+=ec;if(id)q.cards.push(id);try{localStorage.setItem('gt_pend',JSON.stringify(q))}catch(e){}};
const addEc=n=>{if(!P){pend(n);return false}P.ec+=n;save();render();return true};
const grant=id=>{if(!P){pend(0,id);return false}P.own[id]=(P.own[id]||0)+1;save();render();return true};
const reward=(out,tuto,mLoc)=>{if(!P)return null;day();
  const base=tuto?100:out>0?30:out<0?10:15;P.ec+=base;P.m.p++;if(out>0)P.m.w++;if(mLoc)P.m.mn=(P.m.mn||0)+1;
  const done=[];for(const m of MIS){if(!P.m.got.includes(m.id)&&(P.m[m.k]||0)>=m.n){P.m.got.push(m.id);P.ec+=m.r;done.push(m)}}
  save();render();if(window.GTA&&P.m.p>=2)GTA.nudge();return{base,done,ec:P.ec}};
window.GTC={render:()=>render(),has:()=>!!P,deck,openDeck:()=>openDeck(),dcount:()=>dIds().length,reward,addEc,grant,owns:id=>!!(P&&P.own[id]),count:f=>ownIds().filter(id=>{const c=C.find(x=>x.id===id);return c&&c.f===f}).length};
// ----- booster -----
const roll=(min)=>{const ks=min?['r','e','l']:['c','r','e','l'];let t=ks.reduce((a,k)=>a+W[k],0)*Math.random();for(const k of ks){if((t-=W[k])<0)return k}return'c'};
const buy=(free)=>{if(!P||(!free&&P.ec<PRICE))return null;if(!free)P.ec-=PRICE;P.packs=(P.packs||0)+1;const out=[];let good=false;
  for(let i=0;i<PACK;i++){const r=roll(i===PACK-1&&!good);if(r!=='c')good=true;const pool=C.filter(c=>c.r===r&&!c.x&&GT.avail(c));const c=pool[Math.random()*pool.length|0];
    const dup=!!P.own[c.id];if(dup){P.ec+=DUP[r];P.own[c.id]++}else P.own[c.id]=1;out.push({c,dup,gain:dup?DUP[r]:0})}
  save();return out};
const BACK=GT.BACK;
let cur=null,firstPack=false;
const pg=t=>{const g=$('#pk-guide');g.hidden=!firstPack||!t;if(t)g.querySelector('p').textContent=t};
const openPack=(free)=>{if(!P)return;if(!free&&P.ec<PRICE){say('Il te faut '+PRICE+' Éclats pour un booster. Joue des duels et remplis tes missions.',3200);return}
  cur=buy(free);firstPack=!seen('gt_tuto_pack');const o=$('#pack');o.hidden=false;document.body.style.overflow='hidden';
  $('#pk-stage').innerHTML=`<div class="pk-rays" id="pk-rays"></div><button class="pack" id="pk-open" aria-label="Ouvrir le booster"><span class="pk-piece pk-bot"><svg viewBox="0 0 120 170" aria-hidden="true"><defs><linearGradient id="pkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2210"/><stop offset=".5" stop-color="#07070a"/><stop offset="1" stop-color="#1a1408"/></linearGradient></defs><rect x="2" y="2" width="116" height="166" rx="12" fill="url(#pkg)" stroke="#f7be38" stroke-width="2"/><path d="M60 40C62 70 65 73 95 75 65 77 62 80 60 110 58 80 55 77 25 75 55 73 58 70 60 40Z" fill="#f7be38"/><text x="60" y="140" text-anchor="middle" fill="#f6f1e3" font-family="Oxanium,sans-serif" font-weight="800" font-size="11">BOOSTER</text><text x="60" y="154" text-anchor="middle" fill="#a9a59a" font-family="Manrope,sans-serif" font-size="8">Set 1 · La Chute</text></svg></span><span class="pk-piece pk-top"><svg viewBox="0 0 120 170" aria-hidden="true"><defs><linearGradient id="pkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2210"/><stop offset=".5" stop-color="#07070a"/><stop offset="1" stop-color="#1a1408"/></linearGradient></defs><rect x="2" y="2" width="116" height="166" rx="12" fill="url(#pkg)" stroke="#f7be38" stroke-width="2"/><path d="M60 40C62 70 65 73 95 75 65 77 62 80 60 110 58 80 55 77 25 75 55 73 58 70 60 40Z" fill="#f7be38"/><text x="60" y="140" text-anchor="middle" fill="#f6f1e3" font-family="Oxanium,sans-serif" font-weight="800" font-size="11">BOOSTER</text><text x="60" y="154" text-anchor="middle" fill="#a9a59a" font-family="Manrope,sans-serif" font-size="8">Set 1 · La Chute</text></svg></span><span class="pk-shine"></span></button><p class="pk-hint">Touche le booster pour l’ouvrir</p>`;
  $('#pk-foot').innerHTML='';
  pg('Voici ton premier booster : 4 cartes, dont au moins une Rare ou mieux. Touche-le pour l’ouvrir.');
  $('#pk-open').classList.add('pulse');renderTop()};
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;const wait=ms=>new Promise(r=>setTimeout(r,RMo?0:ms));
const reveal=async()=>{const b=$('#pk-open');if(!b||b.disabled)return;b.disabled=true;b.classList.remove('pulse');
  b.classList.add('shake');await wait(520);b.classList.remove('shake');b.classList.add('torn');$('#pk-rays').classList.add('on');
  if(window.GTFX)GTFX.spawn('fx-flash',{left:0,top:0,width:innerWidth,height:innerHeight},'',700);
  const pr=b.getBoundingClientRect();await wait(560);
  $('#pk-stage').innerHTML=`<div class="pk-row">${cur.map((x,i)=>`<div class="fc r-${x.c.r}" data-i="${i}" role="button" tabindex="0" aria-label="Retourner la carte ${i+1}"><span class="face back">${BACK}</span><span class="face front">${card(x.c,'pk'+i+Date.now(),false)}${x.dup?`<span class="tagd">Doublon · +${x.gain} Éclats</span>`:'<span class="tagn">Nouvelle !</span>'}</span></div>`).join('')}</div>`;
  if(!RMo){const cx=pr.left+pr.width/2,cy=pr.top+pr.height/2;document.querySelectorAll('.fc').forEach((f,k)=>{const r=f.getBoundingClientRect();f.style.opacity='0';
    setTimeout(()=>{f.style.opacity='';f.animate([{transform:`translate(${cx-(r.left+r.width/2)}px,${cy-(r.top+r.height/2)}px) scale(.35) rotate(${(k%2?1:-1)*25}deg)`,opacity:0},{opacity:1,offset:.25},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.25,1.15)'})},120+k*140)})}
  setTimeout(()=>$('#pk-rays')&&$('#pk-rays').classList.add('fade'),900);
  $('#pk-foot').innerHTML='<button class="btn ghost" id="pk-all">Tout révéler</button>';
  pg('Touche chaque carte pour la retourner. Le halo indique la rareté. Une carte que tu as déjà devient un doublon, converti en Éclats.');
  document.querySelector('.fc').classList.add('pulse')};
const flip=b=>{if(b.classList.contains('on')||b.dataset.busy)return;b.classList.remove('pulse');const x=cur[+b.dataset.i];
  GT.flipAnim(b,()=>{b.classList.add('on');
    if(x.c.r==='l'){say(NAR[x.c.id]||'Une Légendaire… Le Cycle t’a choisi.',3200);if(window.GTFX){GTFX.spawn('fx-legend',b.getBoundingClientRect(),'<i></i><i></i>',1500);GTFX.spawn('fx-flash',{left:0,top:0,width:innerWidth,height:innerHeight},'',700)}}else if(x.c.r==='e'&&window.GTFX)GTFX.spawn('fx-epic',b.getBoundingClientRect(),'',1000);
    const nx=document.querySelector('.fc:not(.on)');if(nx&&firstPack)nx.classList.add('pulse');
    if(!nx)done()})};
const done=()=>{const nw=cur.filter(x=>!x.dup).length,g=cur.reduce((a,x)=>a+x.gain,0);
  $('#pk-foot').innerHTML=`<p class="pk-sum">${nw} nouvelle${nw>1?'s':''} carte${nw>1?'s':''}${g?' · +'+g+' Éclats de doublons':''}</p><div class="row">${P.ec>=PRICE?'<button class="btn ghost" id="pk-again">Un autre ('+PRICE+')</button>':''}<button class="btn" id="pk-close">Voir ma collection</button></div>`;
  pg('Ces cartes sont maintenant dans ta collection et dans tes decks de duel. Gagne des Éclats en jouant pour ouvrir d’autres boosters.');
  if(firstPack){mark('gt_tuto_pack');$('#pk-close').classList.add('pulse')}renderTop()};
const closePack=()=>{$('#pack').hidden=true;document.body.style.overflow='';cur=null;firstPack=false;render()};
$('#pack').addEventListener('keydown',e=>{const f=e.target.closest&&e.target.closest('.fc');if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flip(f)}});
$('#pack').addEventListener('click',e=>{const f=e.target.closest('.fc');if(f){flip(f);return}const t=e.target.closest('button');if(!t)return;
  if(t.id==='pk-open')reveal();
  else if(t.id==='pk-all')document.querySelectorAll('.fc:not(.on)').forEach((b,i)=>setTimeout(()=>flip(b),i*220));
  else if(t.id==='pk-again'){closePack();openPack()}else if(t.id==='pk-close'||t.id==='pk-x')closePack()});
// ----- vue collection -----
const TCOL=[{t:'Voici ta collection. Ces cartes sont les tiennes : ce sont elles que tu joues en duel.',el:'#col-grid'},
{t:'Les Éclats sont la monnaie du Genesis Verse. Tu en gagnes à chaque duel : 30 pour une victoire, 15 pour une égalité, 10 pour une défaite.',el:'#col-ec'},
{t:'Chaque jour, de nouvelles missions te rapportent des Éclats en plus.',el:'#col-mis'},
{t:'Avec 100 Éclats, tu ouvres un booster de 4 cartes. Tu en as assez pour le premier : essaie !',el:'#col-buy',last:'Compris'}];
const renderTop=()=>{const e=$('#col-ec b');if(e&&P)e.textContent=P.ec};
const render=()=>{const v=$('#col-body');if(!v)return;
  if(!P){v.innerHTML=`<div class="pickwrap" style="padding:0"><p class="lead">Ton aventure commence avec les héros du début de l’histoire : Lady Victory et ses premiers alliés, plus ${START} Éclats pour tes premiers boosters. Les autres persos se découvrent dans le mode Histoire, en duel et dans les boosters.</p><div class="picks"><button class="pick" data-start="paladins" style="--c:var(--gold)"><b>Recevoir mes cartes de départ</b><span>${STARTER.length} cartes et ${START} Éclats</span></button></div></div>`;return}
  day();const n=ownIds().length;
  const M=GT.M,mn=M.MS.main&&C.find(c=>c.n===M.MS.main&&!c.x);
  v.innerHTML=`${mn?`<div class="mainbox">${card(mn,'main',false)}<div><small>Ton main</small><b class="${GT.lgc(mn)}">${esc(mn.n)}</b><small>Maîtrise niveau ${M.mlv(mn.n)} / 5${M.mlv(mn.n)>=5?' · '+esc(M.TITLE[mn.n]||''):''}</small></div></div>`:'<p class="mute">Choisis ton main depuis la fiche d’un perso : il s’affichera ici avec sa maîtrise.</p>'}<div class="col-top"><div class="ec" id="col-ec"><span class="ecs" aria-hidden="true"></span><b>${P.ec}</b><span>Éclats</span></div>
  <div class="prog"><b>${n} / ${GT.live().length}</b> cartes<div class="bar"><i style="width:${n/GT.live().length*100}%"></i></div></div>
  ${!GTN.seen('gt_gift1')?'<button class="btn gift" id="col-gift">Booster offert · ouvrir</button>':''}<button class="btn ghost" id="col-deck">Mon deck · ${dIds().length} / ${DMAX}</button><button class="btn" id="col-buy" ${P.ec<PRICE?'disabled':''}>Ouvrir un booster · ${PRICE} Éclats</button></div>
  <div class="mis" id="col-mis"><h3>Missions du jour</h3>${MIS.map(m=>{const v2=Math.min(P.m[m.k]||0,m.n),ok=P.m.got.includes(m.id);return`<div class="mi${ok?' ok':''}"><span>${m.t}${m.id==='mn'&&!M.MS.main?' <small class="mute">(choisis d’abord ton main)</small>':''}</span><span class="mb"><i style="width:${v2/m.n*100}%"></i></span><b>${ok?'Fait':v2+'/'+m.n} · +${m.r}</b></div>`}).join('')}</div>
  ${mem?'<p class="mute">Ce navigateur ne permet pas de sauvegarder : ta collection sera perdue en fermant la page.</p>':''}
  <div class="grid" id="col-grid">${GT.live().map((c,i)=>{const o=P.own[c.id];if(!o&&!GT.known(c))return`<div class="cw" data-myst="1">${GT.MYST}</div>`;return`<div class="cw${o?'':' lockd'}" data-id="${c.id}">${card(c,'col'+i,!!o)}${o?(o>1?`<span class="cnt">×${o}</span>`:''):'<span class="qm">?</span>'}</div>`}).join('')}</div>`};
$('#col-body').addEventListener('click',e=>{const s=e.target.closest('[data-start]');if(s){starter(s.dataset.start);return}
  if(e.target.closest('#col-gift')){GTN.mark('gt_gift1');openPack(true);return}
  if(e.target.closest('#col-buy')){openPack();return}
  if(e.target.closest('#col-deck')){openDeck();return}
  if(e.target.closest('[data-myst]')){GTN.say('Carte encore inconnue. Découvre-la dans le mode Histoire, en duel ou dans un booster.',3000);return}
  const w=e.target.closest('.cw');if(w)open(w.dataset.id)});
document.querySelectorAll('button[data-ecb]').forEach(b=>b.addEventListener('click',()=>{location.hash='collection'}));updEc();
document.querySelectorAll('[data-col]').forEach(b=>b.addEventListener('click',()=>{location.hash='collection'}));
// ----- construction de deck -----
let dkF='all';
const TDECK=[{t:'Voici ton deck : les 12 cartes que tu emmènes en duel. Touche une place pour retirer la carte qui s’y trouve.',el:'#dk-slots'},
{t:'En dessous, toute ta collection. Touche une carte pour l’ajouter à ton deck. Un même perso ne peut y être qu’une fois, toutes versions confondues.',el:'#dk-list'},
{t:'Pense à l’Union : 3 cartes d’une même faction sur un lieu gagnent +1 chacune. Ce compteur t’aide à équilibrer tes factions.',el:'#dk-fac'},
{t:'Pas le temps ? « Compléter » remplit les places vides pour toi. Ton deck est enregistré tout seul, à chaque changement.',el:'#dk-auto',last:'Compris'}];
const dkSave=ids=>{P.deck=ids;save();renderDeck();render()};
const renderDeck=()=>{const w=$('#dk');if(!w||w.hidden||!P)return;const ids=dIds(),cs=ids.map(id=>C.find(c=>c.id===id)),used=new Set(cs.map(uniq));
  const fc={paladins:0,mystics:0,menaces:0};cs.forEach(c=>fc[c.f]++);
  const cost=cs.reduce((a,c)=>a+c.k,0);
  $('#dk-n').textContent=ids.length+' / '+DMAX;
  $('#dk-slots').innerHTML=Array.from({length:DMAX},(_,i)=>{const c=cs[i];return c?`<button class="dks" data-rm="${c.id}" aria-label="Retirer ${esc(c.n)}" style="--fc:${F[c.f].c}"><span class="k">${c.k}</span>${c.img?`<img src="img/${c.im||c.id}.jpg?v=16" alt="">`:`<b>${esc(c.n)}</b>`}<span class="nm">${esc(c.vn?c.n+' · '+c.vn:c.n)}</span></button>`:`<span class="dks empty" aria-hidden="true">+</span>`}).join('');
  $('#dk-fac').innerHTML=Object.entries(fc).map(([f,n])=>`<span class="dfc${n>=3?' on':''}" style="--c:${F[f].c}"><i></i>${F[f].n} <b>${n}</b></span>`).join('')+`<span class="dfc cost">Coût moyen <b>${cs.length?(cost/cs.length).toFixed(1):'–'}</b></span>`;
  $('#dk-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===dkF));
  const own=ownIds().map(id=>C.find(c=>c.id===id)).filter(c=>playable(c)&&(dkF==='all'||c.f===dkF)).sort((a,b)=>a.k-b.k||a.n.localeCompare(b.n));
  $('#dk-list').innerHTML=own.length?own.map((c,i)=>{const inD=ids.includes(c.id),blocked=!inD&&used.has(uniq(c)),full=!inD&&ids.length>=DMAX;
    return`<div role="button" tabindex="0" class="dkc${inD?' in':''}${blocked||full?' off':''}" data-add="${c.id}" aria-pressed="${inD}" aria-label="${esc(c.n)}${inD?', dans ton deck':blocked?', une autre version est déjà dans ton deck':''}">${card(c,'dk'+i,true)}${inD?'<span class="ok">✓</span>':''}</div>`}).join(''):'<p class="mute">Aucune carte de cette faction dans ta collection.</p>'};
const openDeck=()=>{if(!P){say('Récupère d’abord tes cartes de départ dans la collection.',3000);return}
  const w=$('#dk');w.hidden=false;document.body.style.overflow='hidden';renderDeck();$('#dk-x').focus();
  if(!seen('gt_tuto_deck'))setTimeout(()=>coach(TDECK).then(()=>mark('gt_tuto_deck')),250)};
const closeDeck=()=>{$('#dk').hidden=true;document.body.style.overflow='';const b=$('#col-deck');b&&b.focus()};
$('#dk').addEventListener('click',e=>{
  if(e.target.closest('#dk-x')){closeDeck();return}
  const t=e.target.closest('#dk-tabs button');if(t){dkF=t.dataset.f;renderDeck();return}
  if(e.target.closest('#dk-auto')){const f=(()=>{const cs=dIds().map(id=>C.find(c=>c.id===id)),fc={};cs.forEach(c=>fc[c.f]=(fc[c.f]||0)+1);return Object.entries(fc).sort((a,b)=>b[1]-a[1])[0]?.[0]||P.camp||'paladins'})();dkSave(autoFill(dIds().map(id=>C.find(c=>c.id===id)),f).map(c=>c.id));say('Deck complété.',1600);return}
  if(e.target.closest('#dk-clear')){dkSave([]);return}
  const r=e.target.closest('[data-rm]');if(r){dkSave(dIds().filter(id=>id!==r.dataset.rm));return}
  const a=e.target.closest('[data-add]');if(a){const id=a.dataset.add,ids=dIds();
    if(ids.includes(id)){dkSave(ids.filter(x=>x!==id));return}
    const c=C.find(x=>x.id===id);
    if(ids.some(x=>uniq(C.find(y=>y.id===x))===uniq(c))){say('Une version de '+c.n+' est déjà dans ton deck : un seul exemplaire par perso.',3000);return}
    if(ids.length>=DMAX){say('Ton deck est complet : retire d’abord une carte.',2600);return}
    dkSave([...ids,id])}});
$('#dk').addEventListener('keydown',e=>{if(e.key==='Escape')closeDeck();else if((e.key==='Enter'||e.key===' ')&&e.target.matches('.dkc')){e.preventDefault();e.target.click()}});
document.querySelectorAll('#pack .navslot').forEach(e=>e.innerHTML=NAV);
render();
}
