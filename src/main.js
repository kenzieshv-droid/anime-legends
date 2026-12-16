import './style.css';
import Phaser from 'phaser';
import { supabase, isSupabaseConfigured } from './supabase.js';
import { BattleScene } from './battle.js';
import { STARTER_LEGENDS, STARTER_SAVE } from './data.js';

const $ = (id) => document.getElementById(id);
let mode='login', user=null, save={...STARTER_SAVE}, battle=null, game=null, battleWon=false;
const toast=(msg)=>{const el=$('toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)};
function authMessage(msg){$('auth-message').textContent=msg}
function setMode(next){mode=next;$('login-tab').classList.toggle('active',mode==='login');$('register-tab').classList.toggle('active',mode==='register');$('username-wrap').classList.toggle('hidden',mode!=='register');$('auth-submit').textContent=mode==='login'?'ENTER THE WORLD':'CREATE ACCOUNT';authMessage('')}
$('login-tab').onclick=()=>setMode('login');$('register-tab').onclick=()=>setMode('register');

$('auth-form').addEventListener('submit',async e=>{
 e.preventDefault();const email=$('email').value.trim(),password=$('password').value,username=$('username').value.trim();
 if(!isSupabaseConfigured){authMessage('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.');return}
 $('auth-submit').disabled=true;$('auth-submit').textContent='PLEASE WAIT…';
 try{
  if(mode==='register'){
   const {data,error}=await supabase.auth.signUp({email,password,options:{data:{username:username||email.split('@')[0]}}});
   if(error)throw error;
   if(data.session){user=data.user;await ensurePlayer();await enterGame()}
   else authMessage('Akun dibuat. Periksa email untuk verifikasi, lalu login.');
  }else{
   const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;await ensurePlayer();await enterGame();
  }
 }catch(err){authMessage(err.message||'Authentication failed.')}finally{$('auth-submit').disabled=false;$('auth-submit').textContent=mode==='login'?'ENTER THE WORLD':'CREATE ACCOUNT'}
});

async function ensurePlayer(){
 const {data,error}=await supabase.from('player_profiles').select('*').eq('user_id',user.id).maybeSingle();if(error)throw error;
 if(!data){
  const name=user.user_metadata?.username||user.email.split('@')[0];
  const {error:insertError}=await supabase.from('player_profiles').insert({user_id:user.id,username:name});
  if(insertError)throw insertError;
 }
 const {data:profile,error:profileErr}=await supabase.from('player_profiles').select('*').eq('user_id',user.id).single();if(profileErr)throw profileErr;
 const {data:progress,error:progressErr}=await supabase.from('player_progress').select('*').eq('user_id',user.id).maybeSingle();if(progressErr)throw progressErr;
 if(!progress){const {error:e}=await supabase.from('player_progress').insert({user_id:user.id,...STARTER_SAVE});if(e)throw e;save={...STARTER_SAVE}}
 else save={...STARTER_SAVE,...progress};
 window.playerProfile=profile;
}
async function loadSession(session){if(!session)return;user=session.user;try{await ensurePlayer();await enterGame()}catch(e){toast('Could not load player data: '+e.message)}}
async function enterGame(){
 $('auth-screen').classList.add('hidden');$('game-screen').classList.remove('hidden');
 const p=window.playerProfile;$('player-name').textContent=p.username.toUpperCase();$('profile-name').textContent=p.username;$('profile-email').textContent=user.email;
 updateUI();initGame();renderLegends();$('save-status').textContent='● CONNECTED';
}
function updateUI(){
 $('player-level').textContent=save.player_level;$('player-gems').textContent=save.gems;$('player-gold').textContent=save.gold;
 $('profile-level').textContent=save.player_level;$('profile-gems').textContent=save.gems;$('profile-gold').textContent=save.gold;$('profile-stage').textContent=save.stage;
 $('stage-number').textContent=save.stage;$('stage-title').innerHTML=`PIRATE FRONTIER <span>01-${String(save.stage).padStart(2,'0')}</span>`;
}
async function persist(){
 if(!user||!supabase)return;
 const payload={player_level:save.player_level,exp:save.exp,gold:save.gold,gems:save.gems,chapter_id:save.chapter_id,stage:save.stage,owned_legends:save.owned_legends,party:save.party,updated_at:new Date().toISOString()};
 const {error}=await supabase.from('player_progress').upsert({user_id:user.id,...payload},{onConflict:'user_id'});
 if(error){$('save-status').textContent='● SAVE ERROR';toast('Save failed: '+error.message)}else{$('save-status').textContent='● SAVED'}
}
function initGame(){
 if(game)return;
 const config={type:Phaser.AUTO,parent:'phaser-game',width:960,height:540,pixelArt:true,roundPixels:true,backgroundColor:'#182a50',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[BattleScene]};
 game=new Phaser.Game(config);game.events.on('battle-ui',({type,payload})=>{
  if(type==='enemy'){const pct=Math.max(0,payload/600*100);$('enemy-hp-bar').style.width=pct+'%';$('enemy-hp-text').textContent=`${payload} / 600 HP`}
  if(type==='log')$('battle-log').textContent=payload;
  if(type==='win')claimVictory();
 });
 battle=game.scene.getScene('BattleScene');
}
$('start-battle').onclick=()=>{battleWon=false;battle.start();$('battle-state').textContent='IN BATTLE';$('start-battle').textContent='BATTLE RUNNING';$('start-battle').disabled=true};
document.querySelectorAll('.skill-btn').forEach(btn=>btn.onclick=()=>battle?.cast(btn.dataset.skill));
window.addEventListener('keydown',e=>{const map={q:'slash',w:'burst',e:'guard',r:'ultimate'};if(map[e.key.toLowerCase()])battle?.cast(map[e.key.toLowerCase()])});
async function claimVictory(){
 if(battleWon)return;battleWon=true;save.gold+=100;save.exp+=50;
 if(save.exp>=100){save.exp-=100;save.player_level++}
 save.stage=Math.min(10,save.stage+1);updateUI();await persist();$('battle-state').textContent='VICTORY';$('start-battle').disabled=false;$('start-battle').textContent='NEXT BATTLE';toast('Victory! +100 Gold · +50 EXP');
}
function renderLegends(){
 const owned=save.owned_legends||['kai-starblade'];const list=STARTER_LEGENDS.filter(x=>owned.includes(x.id));
 $('legend-count').textContent=`${list.length} / ${STARTER_LEGENDS.length}`;
 $('legend-grid').innerHTML=list.map(x=>`<article class="legend-card"><div class="portrait">${x.icon}</div><span class="rarity">${x.rarity}</span><h3>${x.name}</h3><p>${x.title} · ${x.role}</p><p>LV. ${x.level} · ATK ${x.atk} · HP ${x.hp}</p><button type="button">SELECT LEGEND</button></article>`).join('');
 if(!list.length)$('legend-grid').innerHTML='<p>No Legends owned yet.</p>';
}
document.querySelectorAll('.nav-btn').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('.nav-btn').forEach(x=>x.classList.remove('active'));btn.classList.add('active');
 document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));$(btn.dataset.panel+'-panel').classList.add('active');
 if(btn.dataset.panel==='battle'&&game)game.scale.refresh();
});
$('logout-btn').onclick=async()=>{if(supabase)await supabase.auth.signOut();location.reload()};
if(isSupabaseConfigured){supabase.auth.getSession().then(({data})=>loadSession(data.session));supabase.auth.onAuthStateChange((_event,session)=>{if(session&&!user)loadSession(session)})}
else authMessage('Mode setup: konfigurasi Supabase terlebih dahulu. Lihat README.md.');
