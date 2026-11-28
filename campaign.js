// Genesis Tales — mode Histoire (v0.9)
{
const {esc,art,card}=window.GT;
const {coach,seen,mark,NAV}=window.GTN;
const {byId}=window.GTD;
const $=s=>document.querySelector(s);
const K='gt_camp';let PR={done:[]};try{PR=JSON.parse(localStorage.getItem(K))||PR}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(PR))}catch(e){}};
const ARCS=[
{id:'a1',n:'Lady Victory · L’Héritière',hero:'lady-victory',sum:'Mary Warren devient Lady Victory. Mais le jour de sa première mission avec les Paladins, tout bascule.',ch:[
 {id:'a1c1',n:'Le nom de Victory',sub:'Mary contre Grim Omen',
  intro:[{img:'lady-victory',t:'Chaque Cycle a son commencement. Celui-ci commence avec une jeune femme de vingt-trois ans.'},
   {img:'lady-victory',t:'Mary Warren connaît ses pouvoirs depuis longtemps. Elle est la fille de Grace Moore et de Mighty Prime, le chef des Paladins venu d’Elarion.'},
   {img:'grim-omen',t:'Ce soir, un homme au masque fissuré pose ses Sceaux sur la ville : Grim Omen. Mighty Prime est loin. Mary décide de ne plus attendre.'}],
  rule:{n:'Premier envol',t:'Lady Victory est dans ta main de départ et coûte 1 de moins.'},
  cfg:{locs:['ville','port','qg'],rules:{envol:1},me:['lady-victory','secouriste','garde','garde','secouriste','veteran','garde','secouriste','garde'],ai:['acolyte','acolyte','grim-omen','acolyte','acolyte','acolyte']},
  outro:[{img:'lady-victory',t:'Les caméras ont tout filmé. Le lendemain, la ville entière connaît son nom : Lady Victory.'},
   {img:'mighty-prime',t:'Quelque part, son père a souri. C’est la dernière fois que je l’ai vu sourire ainsi.'}]},
 {id:'a1c2',n:'La Chute',sub:'Aux côtés des Paladins',
  intro:[{img:'lady-victory',t:'Quelques semaines plus tard, Mary combat pour la première fois aux côtés des Paladins. Son père la regarde avec fierté.'},
   {img:'mighty-prime',t:'La mission semble simple : repousser les unités de l’Axiome qui encerclent le quartier général.'},
   {img:'mighty-prime',t:'Mais je connais la fin de cette histoire. Et toi, tu vas la vivre.'}],
  rule:{n:'???',t:'Mighty Prime commence en jeu au QG des Paladins. Une règle cachée se révélera à la fin du tour 4.'},
  cfg:{locs:['qg','tour','ville'],rules:{twist:1},pre:[{id:'mighty-prime',side:0,loc:0}],me:['lady-victory','firewall','hope-giver','garde','solar-storm','lady-gravity','veteran','thunder-lord','secouriste'],ai:['drone','chasseur','drone','chasseur','commandant','drone']},
  outro:[{img:'sovereign',t:'Les Paladins sont tombés ce jour-là. Mary a survécu.'},
   {img:'sovereign',t:'Mais l’homme qui l’a portée enfant dirige désormais la chasse aux héros. Il se fait appeler Sovereign.'}]},
 {id:'a1c3',n:'La Chasse',sub:'Traquée par l’Axiome',
  intro:[{img:'sovereign',t:'L’Axiome a reçu son mandat. Les héros sont traqués, et Mary est la première sur la liste de Sovereign.'},
   {img:'firewall',t:'Seule, épuisée, elle trouve refuge auprès de deux survivants : Firewall, le stratège à l’Omnikey, et Hope Giver, la guérisseuse.'}],
  rule:{n:'Traquée',t:'L’adversaire révèle toujours en premier, et un Drone de l’Axiome le rejoint gratuitement tous les deux tours.'},
  cfg:{locs:['ruines','ville','tour'],rules:{hunted:1},me:['lady-victory','secouriste','firewall','hope-giver','garde','veteran','garde','secouriste','garde'],ai:['chasseur','drone','chasseur','drone','commandant','chasseur']},
  outro:[{img:'lady-victory',t:'Ils s’échappent. Pour la première fois depuis la Chute, Mary n’est plus seule.'}]},
 {id:'a1c4',n:'Les Héritiers',sub:'Le rassemblement',
  intro:[{img:'lady-victory',t:'Mary refuse de fuir pour toujours. Si l’Axiome chasse les héros un par un, les héros se battront ensemble.'},
   {img:'lady-gravity',t:'Lady Gravity, Solar Storm, Thunder Lord… Les héritiers d’une génération brisée répondent à son appel.'}],
  rule:{n:'Ensemble',t:'Chaque Paladin gagne +1 puissance pour chaque autre Paladin sur son lieu.'},
  cfg:{locs:['port','ville','olympe'],rules:{together:1},me:['lady-victory','lady-gravity','solar-storm','firewall','hope-giver','thunder-lord','veteran','garde','secouriste'],ai:['chasseur','drone','chasseur','commandant','drone','chasseur','commandant']},
  outro:[{img:'thunder-lord',t:'Ce jour-là, je l’ai entendue prononcer un nom que tout le monde croyait mort : les Paladins.'}]},
 {id:'a1c5',n:'Face au père',sub:'Duel de boss contre Sovereign',
  intro:[{img:'sovereign',t:'Sovereign vient en personne. Il ne cherche pas à capturer sa fille. Il veut la convaincre.'},
   {img:'lady-victory',t:'Pour Mary, il n’y a qu’une réponse.'}],
  rule:{n:'Héritage',t:'Sovereign commence en jeu à la Tour de l’Axiome, renforcé (+5). Lady Victory gagne +4 sur le lieu où se trouve Sovereign.'},
  cfg:{locs:['tour','ruines','ville'],rules:{heritage:1},pre:[{id:'sovereign',side:1,loc:0,mod:5}],me:['lady-victory','firewall','hope-giver','lady-gravity','solar-storm','veteran','thunder-lord','garde','secouriste'],ai:['chasseur','drone','chasseur','commandant','drone','chasseur']},
  outro:[{img:'sovereign',t:'Sovereign se retire, mais il reviendra.'},
   {img:'lady-victory',t:'Mary, elle, a choisi son camp : elle mènera les nouveaux Paladins. Ainsi se termine le premier arc. Le Cycle, lui, continue.'}],
  card:'lady-victory-heritiere'}]},
{id:'a2',n:'Thunder Lord',hero:'thunder-lord',sum:'Le Héraut de Zeus pendant la Chute. À écrire ensemble.',soon:1},
{id:'a3',n:'Anomalia',hero:'anomalia',sum:'La porteuse de la Radiance Primordiale. À écrire ensemble.',soon:1}];
const PHASES=[{n:'Arc 1 · La Chute des Paladins',sum:'Chaque chapitre suit un héros pendant la Chute. L’arc se termine par un événement qui les réunit.',ch:[0,1,2],ev:[{n:'Événement final',sum:'Les héros des chapitres se retrouvent face à l’Axiome. À écrire ensemble.'}]},
{n:'Arc 2',sum:'À venir : Seraphin, Merlin et les Mystics, le Voile et les Faucheurs.',ch:[],ev:[],soon:1}];
const pic=(id,i)=>{const c=byId(id);if(!c)return'';GT.discover(id);return c.img?`<img src="img/${c.im||c.id}.jpg?v=16" alt="">`:art(c,'st'+i+Date.now())};
// ----- lecteur d'histoire -----
const story=(title,pages)=>new Promise(done=>{const o=$('#story');let i=0;o.hidden=false;document.body.style.overflow='hidden';
  const show=()=>{const p=pages[i],tx=$('#st-text');$('#st-title').textContent=title;$('#st-n').textContent=(i+1)+' / '+pages.length;
    if(p.img||!p.rule&&!p.reward)$('#st-img').innerHTML=p.img?pic(p.img,i):$('#st-img').innerHTML;
    tx.className='';tx.innerHTML=p.rule?`<div class="rbox"><b>Règle du chapitre · ${esc(p.rule.n)}</b>${esc(p.rule.t)}</div>`:p.reward?`<div class="rw">${p.reward.card?card(byId(p.reward.card),'rw'+Date.now(),false):''}<div><b class="ox" style="color:var(--gold);font-size:20px">Récompense</b><br>${esc(p.reward.t)}</div></div>`:esc(p.t);
    if(p.rule||p.reward)tx.classList.add('rule');void tx.offsetWidth;tx.classList.add('in');
    $('#st-next').textContent=p.btn||(i===pages.length-1?'Continuer':'Suivant');$('#st-skip').hidden=i===pages.length-1};
  const fin=()=>{o.hidden=true;document.body.style.overflow='';n.removeEventListener('click',nx);k.removeEventListener('click',sk);done()};
  const n=$('#st-next'),k=$('#st-skip');
  const nx=()=>{if(++i>=pages.length)fin();else show()};
  const sk=()=>{i=pages.length-1;show()};
  n.addEventListener('click',nx);k.addEventListener('click',sk);show()});
const unlocked=(arc,j)=>j===0||PR.done.includes(arc.ch[j-1].id);
const play=async(arc,j)=>{const ch=arc.ch[j];
  const mc=GT.mainCard&&GT.mainCard(),sup=[];
  if(mc){const inD=(ch.cfg.me||[]).some(id=>byId(id)&&byId(id).n===mc.n);const tx=mc.id===arc.hero?'Ce chapitre est celui de ton main. '+mc.n+' se bat ici avec toute sa maîtrise.':mc.f==='mystics'?mc.n+' a senti le Cycle trembler. Sa magie t’accompagne dans ce combat.':mc.f==='menaces'?'Même '+mc.n+' observe ce combat. Les ennemis d’hier savent reconnaître un adversaire digne.':mc.n+' veille sur toi. Quand le combat commencera, sa force sera à portée de main.';sup.push({img:mc.id,t:'Soutien de ton main. '+tx+(inD?' Ce perso fait partie du deck de l’épisode : il commencera dans ta main.':' Ce perso n’est pas dans le deck de l’épisode, mais sa maîtrise compte : chaque victoire le fait progresser.')})}
  await story(arc.n+' · Épisode '+(j+1),[...ch.intro,...sup,{rule:ch.rule,btn:'Lancer le duel'}]);
  GTD.campaign({...ch.cfg,f:'paladins',onWin:async()=>{
    const first=!PR.done.includes(ch.id);let rw=[];
    if(first){PR.done.push(ch.id);save();const okEc=GTC.addEc(50);let t='+50 Éclats.';
      if(ch.card){GTC.grant(ch.card);t+=' Et la carte exclusive '+byId(ch.card).n+' · '+(byId(ch.card).vn||'')+', ajoutée à ta collection.'}
      if(!okEc)t+=' Elle t’attend : choisis ton camp dans Collection pour la recevoir.';
      rw=[{reward:{t,card:ch.card}}]}
    await story(arc.n+' · Épisode '+(j+1),[...ch.outro,...rw]);render()}})};
const chap=(a,ai)=>{const d=a.ch?a.ch.filter(c=>PR.done.includes(c.id)).length:0;
  return`<div class="arc${a.soon?' soon':''}"><div class="ban">${pic(a.hero,'b'+ai)}</div><div class="inf"><small class="kick">Chapitre ${ai+1}</small><h3><span class="${byId(a.hero)?GT.lgc(byId(a.hero)):''}">${esc(a.n)}</span></h3><p>${esc(a.sum)}</p>
  ${a.soon?'<p><b>Bientôt</b></p>':`<div class="prog" style="margin-bottom:12px"><b>${d} / ${a.ch.length}</b> épisodes<div class="bar"><i style="width:${d/a.ch.length*100}%"></i></div></div><div class="chs">${a.ch.map((c,j)=>{const done=PR.done.includes(c.id),ok=unlocked(a,j),nx=ok&&!done;
    return`<button class="ch${done?' done':''}${nx?' next':''}${ok?'':' lock'}" data-a="${ai}" data-c="${j}" ${ok?'':'aria-disabled="true"'}><span class="no">${done?'✓':j+1}</span><span><b>${ok?esc(c.n):'???'}</b><small>Épisode ${j+1}${ok?' · '+esc(c.sub):' · termine l’épisode précédent'}</small></span><span class="st">${done?'Rejouer':nx?'Jouer':'Verrouillé'}</span></button>`}).join('')}</div>`}</div></div>`};
const render=()=>{const v=$('#arcs');if(!v)return;
  v.innerHTML=PHASES.map(ph=>`<section class="phase${ph.soon?' soon':''}"><h3 class="ph">${esc(ph.n)}</h3><p class="lead">${esc(ph.sum)}</p>${ph.ch.map(i=>chap(ARCS[i],i)).join('')}${ph.ev.map(e=>`<div class="evt"><span class="ecs"></span><div><b>${esc(e.n)}</b><p>${esc(e.sum)}</p></div><span class="st">Verrouillé</span></div>`).join('')}</section>`).join('')};
$('#arcs').addEventListener('click',e=>{const b=e.target.closest('.ch');if(!b)return;const a=ARCS[+b.dataset.a],j=+b.dataset.c;if(!unlocked(a,j)){GTN.say('Termine d’abord le chapitre précédent.',2400);return}play(a,j)});
document.querySelectorAll('#story .navslot').forEach(e=>e.innerHTML=NAV);
const TCAMP=[{t:'Voici le mode Histoire. Le Genesis Verse se raconte en arcs. Chaque arc suit plusieurs héros, un chapitre par héros, et se termine par un grand événement.',el:'#arcs .arc'},
{t:'Chaque épisode est un duel avec sa propre règle, tirée de l’histoire. Gagne-le pour débloquer la suite et des récompenses. Commence par le premier.',el:'.ch.next',last:'Commencer'}];
const check=()=>{if(location.hash==='#histoire'&&!seen('gt_tuto_camp')&&seen('gt_intro')){mark('gt_tuto_camp');setTimeout(()=>coach(TCAMP),350)}};
addEventListener('hashchange',check);render();check();
}
