// Genesis Tales — comptes joueurs et sauvegarde en ligne (Supabase)
{
const CFG=window.GT_SB||{};
const ON=!!(CFG.url&&CFG.key&&window.supabase);
const $=s=>document.querySelector(s);
const say=(t,ms)=>window.GTN&&GTN.say(t,ms||3200);
const btn=$('#acc-btn');
if(!ON){if(btn)btn.hidden=true}
else{
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const SKIP=new Set(['gt_creator']);
const keys=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('gt_')&&!SKIP.has(k))o[k]=localStorage.getItem(k)}}catch(e){}return o};
const hasProgress=o=>!!(o.gt_col||o.gt_camp||o.gt_mast);
let user=null,lastSync=null,timer=null,busy=false,ready=false;
// ----- envoi -----
const push=async()=>{if(!user||busy||!ready)return;busy=true;
  try{const {error}=await sb.from('saves').upsert({user_id:user.id,data:keys(),updated_at:new Date().toISOString()});
    if(!error){lastSync=new Date();paint()}}catch(e){}busy=false};
const schedule=()=>{if(!user||!ready)return;clearTimeout(timer);timer=setTimeout(push,2500)};
// toute écriture gt_* déclenche une sauvegarde différée
try{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){orig.call(this,k,v);if(this===localStorage&&typeof k==='string'&&k.startsWith('gt_')&&!SKIP.has(k))schedule()}}catch(e){}
// ----- chargement -----
const apply=data=>{try{Object.keys(keys()).forEach(k=>localStorage.removeItem(k));Object.entries(data||{}).forEach(([k,v])=>{if(k.startsWith('gt_')&&!SKIP.has(k))localStorage.setItem(k,v)})}catch(e){}location.reload()};
const choose=(cloudAt)=>new Promise(res=>{const d=$('#acc-merge');d.hidden=false;
  $('#acc-merge-t').textContent='Ton compte a déjà une sauvegarde'+(cloudAt?' (du '+new Date(cloudAt).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+')':'')+', et cet appareil a aussi une progression. Laquelle veux-tu garder ?';
  const f=e=>{const b=e.target.closest('button[data-m]');if(!b)return;d.hidden=true;d.removeEventListener('click',f);res(b.dataset.m)};d.addEventListener('click',f)});
const pull=async()=>{const {data,error}=await sb.from('saves').select('data,updated_at').eq('user_id',user.id).maybeSingle();
  if(error){say('Impossible de lire ta sauvegarde en ligne pour le moment.');return}
  const local=keys();
  if(!data){ready=true;await push();say('Compte prêt : ta progression est maintenant sauvegardée en ligne.');return}
  const same=JSON.stringify(data.data)===JSON.stringify(local);
  if(same){ready=true;lastSync=new Date(data.updated_at);paint();return}
  if(!hasProgress(local)){apply(data.data);return}
  const m=await choose(data.updated_at);
  if(m==='cloud'){apply(data.data);return}
  ready=true;await push();say('La progression de cet appareil a remplacé celle du compte.')};
// ----- interface -----
const dlg=$('#acc'),form=$('#acc-form'),err=$('#acc-err');
const paint=()=>{if(!btn)return;btn.hidden=false;btn.classList.toggle('in',!!user);btn.setAttribute('aria-label',user?'Ton compte':'Créer un compte ou se connecter');
  $('#acc-out').hidden=!!user;$('#acc-inn').hidden=!user;
  if(user){$('#acc-mail').textContent=user.email||'';$('#acc-sync').textContent=lastSync?'Dernière sauvegarde : '+lastSync.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'Sauvegarde en cours…'}};
const openAcc=()=>{err.textContent='';dlg.hidden=false;paint();setTimeout(()=>{const f=user?$('#acc-close'):$('#acc-email');f&&f.focus()},50)};
const closeAcc=()=>{dlg.hidden=true;btn&&btn.focus()};
btn&&btn.addEventListener('click',openAcc);
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('#acc-close'))closeAcc()});
dlg.addEventListener('keydown',e=>{if(e.key==='Escape')closeAcc()});
$('#acc-logout').addEventListener('click',async()=>{await push();await sb.auth.signOut();user=null;ready=false;paint();say('Déconnecté. Ta progression reste sur cet appareil.');closeAcc()});
$('#acc-reset').addEventListener('click',async()=>{const m=$('#acc-email').value.trim();if(!m){err.textContent='Entre d’abord ton e-mail.';return}
  const {error}=await sb.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname});err.textContent=error?'Envoi impossible : '+error.message:'Un e-mail pour choisir un nouveau mot de passe vient de partir.'});
form.addEventListener('submit',async e=>{e.preventDefault();const mode=e.submitter&&e.submitter.dataset.a||'in';
  const email=$('#acc-email').value.trim(),password=$('#acc-pass').value;err.textContent='';
  if(!email||password.length<6){err.textContent='Entre ton e-mail et un mot de passe d’au moins 6 caractères.';return}
  form.classList.add('wait');
  try{if(mode==='up'){const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
      if(error)throw error;if(!data.session){err.textContent='Compte créé ! Ouvre l’e-mail de confirmation que tu viens de recevoir, puis reviens te connecter.';return}}
    else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}
    closeAcc()}
  catch(x){const m=String(x.message||x);err.textContent=/Invalid login/i.test(m)?'E-mail ou mot de passe incorrect.':/registered/i.test(m)?'Un compte existe déjà avec cet e-mail : connecte-toi.':/confirm/i.test(m)?'Confirme d’abord ton e-mail (regarde ta boîte de réception).':'Erreur : '+m}
  finally{form.classList.remove('wait')}});
// recovery : nouveau mot de passe
sb.auth.onAuthStateChange(async(ev,session)=>{
  if(ev==='PASSWORD_RECOVERY'){const p=prompt('Choisis ton nouveau mot de passe (6 caractères minimum) :');if(p&&p.length>=6){const {error}=await sb.auth.updateUser({password:p});say(error?'Changement impossible : '+error.message:'Mot de passe changé.')}}
  const u=session&&session.user||null;
  if(u&&(!user||user.id!==u.id)){user=u;paint();await pull()}
  else if(!u&&user){user=null;ready=false;paint()}
  else paint()});
// invitation douce après quelques duels, une seule fois
window.GTA={nudge:()=>{if(user)return;try{if(localStorage.getItem('gt_acc_nudge'))return;localStorage.setItem('gt_acc_nudge','1')}catch(e){}setTimeout(()=>say('Crée un compte (icône en haut à gauche) pour garder tes cartes sur tous tes appareils.',5000),1500)},user:()=>user};
paint();
}
}
