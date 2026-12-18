'use strict';
// Hungriger Drache – App: Profil (das Gerät ist der Login), Start, Lucky Boxen, Sammlung, Aufgaben, Erfolge, Codes, Bestenliste, Sound
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clean=v=>String(v||'').replace(/\s+/g,' ').trim().slice(0,12);
const pad=n=>String(n).padStart(2,'0');
const dayStr=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayStr(d)};
const tint=(hex,a)=>{const[r,g,b]=hexRgb(hex);return`rgba(${r},${g},${b},${a})`};
const skinById=id=>SKINS.find(s=>s.id===id),mapById=id=>MAPS.find(m=>m.id===id),modeById=id=>MODES.find(m=>m.id===id)||MODES[0];
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const TB=1800,TB_AMT=15;// Zeitbonus: alle 30 Minuten aktiver Zeit 15 Münzen
const START_MAPS=['mat','gold'];// diese Maps hat jeder von Anfang an
// Cloud-Speicher auf dem Claude-Link (db): Fortschritt pro Konto, Bestenliste für alle
const CLOUD={db:null,uid:null,ready:false,busy:false,dirty:false,t:0,lastScore:''};

// ---- Profil: liegt nur auf diesem Gerät ----
function newId(){const a=new Uint8Array(16);try{crypto.getRandomValues(a)}catch(e){for(let i=0;i<16;i++)a[i]=Math.random()*256}return[...a].map(b=>b.toString(16).padStart(2,'0')).join('')}
function freshProfile(){return{v:2,id:newId(),name:'',askedName:false,coins:50,skins:['red'],maps:[...START_MAPS],skin:'red',map:'mat',mode:'classic',free:0,
  stats:{games:0,food:0,doener:0,ayran:0,pizza:0,jalapeno:0,longest:0,earned:0,secs:0,boxes:0,legendaries:0,codes:0,modes:[]},
  best:{classic:0,wrap:0,chess:0,time:0},ach:{},codes:[],daily:{last:'',streak:0},tb:0,mis:null,sound:true,god:false}}
// alte Version (Münzen, Skins, Maps, Name) übernehmen
function migrate(){let nm='';try{nm=localStorage.getItem('drache-name')||''}catch(e){}
  const old=LS.get('drache-profiles',null),out={name:clean(nm),askedName:!!clean(nm)};
  if(old&&typeof old==='object'){const p=old[(nm||'drache').trim().toLowerCase()]||Object.values(old).sort((a,b)=>(+b.c||0)-(+a.c||0))[0];
    if(p&&typeof p==='object')Object.assign(out,{coins:Math.max(50,Math.floor(+p.c||0)),skins:Array.isArray(p.sk)?p.sk:['red'],maps:Array.isArray(p.mp)?p.mp:[],skin:p.s||'red',map:p.m&&p.m!=='gold'?p.m:'mat'})}
  return out}
function loadProfile(){let p=LS.get('hd2-profile',null);if(!p||typeof p!=='object'||Array.isArray(p))p=Object.assign(freshProfile(),migrate());return normProfile(p)}
function normProfile(p){
  const d=freshProfile();for(const k in d)if(p[k]===undefined||(p[k]===null&&k!=='mis'))p[k]=d[k];
  for(const k of['stats','best']){if(!p[k]||typeof p[k]!=='object')p[k]=d[k];for(const j in d[k])if(typeof p[k][j]!==typeof d[k][j])p[k][j]=d[k][j]}
  if(!Array.isArray(p.stats.modes))p.stats.modes=[];if(!Array.isArray(p.codes))p.codes=[];if(!p.ach||typeof p.ach!=='object')p.ach={};if(!p.daily||typeof p.daily!=='object')p.daily={last:'',streak:0};
  p.skins=[...new Set(['red',...(Array.isArray(p.skins)?p.skins:[])])].filter(skinById);
  p.maps=[...new Set([...START_MAPS,...(Array.isArray(p.maps)?p.maps:[])])].filter(mapById);
  if(!p.skins.includes(p.skin))p.skin='red';if(!p.maps.includes(p.map))p.map='mat';if(!MODES.some(m=>m.id===p.mode))p.mode='classic';
  p.coins=Math.max(0,Math.floor(+p.coins||0));p.free=Math.max(0,Math.floor(+p.free||0));p.tb=Math.min(TB,Math.max(0,+p.tb||0));p.name=clean(p.name);if(p.name)p.askedName=true;
  return p}
const P=loadProfile();
function save(){LS.set('hd2-profile',P);cloudQueue()}
function curSkin(){return skinById(P.skin)||SKINS[0]}
function curMap(){return mapById(P.map)||MAPS[0]}
const BOARD=(()=>{let b=LS.get('hd2-board',null);
  if(!b||typeof b!=='object'||Array.isArray(b)){b={};const ob=LS.get('drache-board',[]);
    if(Array.isArray(ob))b.classic=ob.filter(r=>r&&Number.isFinite(+r.s)).map(r=>({n:clean(r.n)||'Drache',s:Math.max(0,Math.floor(+r.s)),id:+r.id||1})).sort((x,y)=>y.s-x.s).slice(0,10)}
  for(const m of MODES)if(!Array.isArray(b[m.id]))b[m.id]=[];return b})();
LS.set('hd2-board',BOARD);
if(BOARD.classic[0])P.best.classic=Math.max(P.best.classic,BOARD.classic[0].s);
save();

// ---- Sound (alles synthetisch, keine Dateien) ----
const SFX=(()=>{let ac=null,out=null,nb=null;
  function A(){if(!P.sound)return null;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();out=ac.createGain();out.gain.value=.55;out.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
  function tone(f,d,o={}){const a=A();if(!a)return;const{type='triangle',v=.2,to=0,delay=0}=o,t=a.currentTime+delay,os=a.createOscillator(),g=a.createGain();
    os.type=type;os.frequency.setValueAtTime(f,t);if(to)os.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);os.connect(g).connect(out);os.start(t);os.stop(t+d+.03)}
  function noise(d,o={}){const a=A();if(!a)return;const{v=.15,f=1200,q=1,type='bandpass',delay=0}=o,t=a.currentTime+delay;
    if(!nb){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
    const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(out);s.start(t);s.stop(t+d+.03)}
  // Grunzen: Sägezahn durch ein Filter, schnell gezittert
  function grunt(delay,f0){const a=A();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),fl=a.createBiquadFilter(),tr=a.createGain(),lfo=a.createOscillator(),lg=a.createGain(),g=a.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.6,t+.17);
    fl.type='bandpass';fl.Q.value=4;fl.frequency.setValueAtTime(1000,t);fl.frequency.exponentialRampToValueAtTime(520,t+.17);
    tr.gain.value=.55;lfo.frequency.value=34;lg.gain.value=.45;lfo.connect(lg).connect(tr.gain);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
    o.connect(fl).connect(tr).connect(g).connect(out);o.start(t);lfo.start(t);o.stop(t+.22);lfo.stop(t+.22);noise(.1,{v:.05,f:800,q:2,delay})}
  return{unlock:()=>{A()},
    eat:len=>tone(520+Math.min(len,40)*9,.09,{v:.2,to:760+Math.min(len,40)*9}),
    ayran:()=>{tone(620,.07,{type:'sine',v:.2,to:980});tone(820,.07,{type:'sine',v:.15,to:1300,delay:.06})},
    pizza:()=>{tone(330,.35,{type:'square',v:.07,to:990});tone(660,.28,{v:.12,to:1320,delay:.08})},
    chili:()=>{tone(520,.42,{type:'sawtooth',v:.09,to:140});noise(.4,{v:.12,f:3500,q:.6,type:'highpass'})},
    die:()=>{tone(300,.5,{type:'sawtooth',v:.11,to:80});noise(.25,{v:.1,f:300})},
    time:()=>{tone(880,.5,{type:'sine',v:.18});tone(660,.6,{type:'sine',v:.15,delay:.18})},
    tick:()=>tone(1500,.035,{type:'square',v:.04}),
    start:()=>{tone(523,.1,{v:.15});tone(784,.16,{v:.15,delay:.1})},
    click:()=>tone(1300,.03,{type:'sine',v:.05}),
    coin:()=>{tone(988,.08,{type:'square',v:.05});tone(1319,.2,{type:'square',v:.05,delay:.08})},
    err:()=>tone(200,.18,{type:'square',v:.05,to:150}),
    shake:()=>{for(let i=0;i<4;i++)noise(.07,{v:.09,f:600+i*120,q:1.5,delay:i*.24})},
    reveal:o=>{noise(.5,{v:.12,f:2500,q:.5,type:'highpass'});const f=[523,659,784,1047,1319,1568];for(let i=0;i<=Math.min(5,o+2);i++)tone(f[i],.22,{v:.11,delay:.05+i*.08})},
    ach:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.15,{v:.09,delay:i*.07})),
    oink:()=>{grunt(0,210);grunt(.17,180)},
    shield:()=>{tone(880,.12,{type:'sine',v:.12,to:440});tone(1320,.18,{type:'triangle',v:.08,delay:.05})},
    power:()=>{tone(660,.08,{v:.12});tone(880,.08,{v:.12,delay:.07});tone(1320,.14,{v:.12,delay:.14})},
    warn:()=>{tone(420,.12,{type:'square',v:.06});tone(420,.12,{type:'square',v:.06,delay:.18})},
    steal:()=>{tone(700,.15,{type:'sawtooth',v:.06,to:350})},
    crunch:()=>{noise(.07,{v:.2,f:2600,q:.8});noise(.06,{v:.16,f:1800,q:.9,delay:.08});noise(.08,{v:.14,f:3200,q:.7,delay:.15})},
    chirp:()=>{tone(2300,.07,{type:'sine',v:.09,to:3200});tone(2500,.08,{type:'sine',v:.08,to:3400,delay:.1})}}})();

// ---- kleine Helfer für die Oberfläche ----
const coinI=()=>ic('coin');
function fillIcons(root=document){for(const el of root.querySelectorAll('span[class^="ic-"]'))el.outerHTML=ic(el.className.slice(3))}
function cv2(cnv,w,h){cnv.width=Math.round(w*dpr);cnv.height=Math.round(h*dpr);const c=cnv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return c}
function rarChip(el,r){el.textContent=RAR[r].n;el.style.background=RAR[r].g}
function toast(icon,title,sub=''){const t=$('toasts'),el=document.createElement('div');el.className='toast';
  el.innerHTML=`${ic(icon)}<span><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`;
  t.append(el);while(t.children.length>3)t.firstChild.remove();
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')));setTimeout(()=>{el.classList.remove('in');setTimeout(()=>el.remove(),400)},2900)}
function coinsUI(){for(const el of document.querySelectorAll('.cv'))el.textContent=P.coins}
function bump(){for(const el of document.querySelectorAll('.cv')){const b=el.parentElement;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}
function addCoins(n){P.coins+=n;coinsUI();bump()}
function setBadge(id,n){const el=$(id);el.hidden=!n;el.textContent=n}
function badges(){const ds=dailyState(),mb=misDone()&&!P.mis.claimed?1:0;
  setBadge('bTasks',(ds.ready?1:0)+(P.tb>=TB?1:0)+mb);setBadge('bBoxes',P.free);setBadge('bGift',(ds.ready?1:0)+mb+P.free);bonusBadge()}
function bonusBadge(){const b=$('bBonus');b.hidden=false;b.textContent=P.tb>=TB?'!':Math.ceil((TB-P.tb)/60)+'m';b.style.background=P.tb>=TB?'var(--red)':''}

// ---- Himmel im Hintergrund: schwebende Klötzchen und Funkeln, dezent ----
function sparkle(c,x,y,r){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()}
function drawSky(){const cnv=$('sky'),w=innerWidth,h=innerHeight,q=Math.min(devicePixelRatio||1,1.5);cnv.width=Math.round(w*q);cnv.height=Math.round(h*q);
  const c=cnv.getContext('2d'),R=rng(11);c.setTransform(q,0,0,q,0,0);
  for(let i=0;i<6;i++){const x=R()*w,y=R()*h,r=90+R()*160,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
  const n=Math.round(w*h/26000);
  for(let i=0;i<n;i++){const x=R()*w,y=R()*h,s=16+R()*40;c.save();c.translate(x,y);c.rotate(R()*6.28);c.fillStyle=`rgba(255,255,255,${.05+R()*.07})`;rrc(c,-s/2,-s/2,s,s,s*.3);c.fill();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;c.stroke();c.restore()}
  for(let i=0;i<n*1.6;i++){c.fillStyle=`rgba(255,255,255,${.25+R()*.4})`;sparkle(c,R()*w,R()*h,2+R()*4.5)}}

// ---- Tabs ----
let curTab='play';
function showTab(t){curTab=t;for(const b of document.querySelectorAll('.tabbar button'))b.setAttribute('aria-selected',String(b.dataset.tab===t));
  for(const v of document.querySelectorAll('.view'))v.hidden=v.id!=='v-'+t;
  ({play:renderLobby,boxes:renderBoxes,coll:renderColl,tasks:renderTasks,me:renderMe})[t]();window.scrollTo(0,0)}

// ---- Start: dein Skin auf dem Podest ----
function avatar(cnv,sk,css){const c=setupCanvas(cnv,css),s=css*.5,pts=[];for(let i=0;i<4;i++)pts.push({x:css*.66-i*s*.72,y:css*.54+i*s*.08});
  withCtx(c,()=>drawSnake(pts,sk,Math.atan2(pts[0].y-pts[1].y,pts[0].x-pts[1].x),null,false),s)}
function drawHero(){const cnv=$('heroCv'),w=cnv.clientWidth,h=cnv.clientHeight;if(!w||!h)return;
  let c;if(cnv.width!==Math.round(w*dpr)||cnv.height!==Math.round(h*dpr))c=cv2(cnv,w,h);else{c=cnv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)}
  const tt=rm?0:time;
  const px=w/2,py=h-52,rx=Math.max(70,Math.min(124,w*.33,h*.34)),ry=rx*.25,ph=rx*.21,k=rx/96;
  c.save();c.translate(px,py-40*k);const rg=c.createRadialGradient(0,0,0,0,0,Math.min(w*.55,h*.9));rg.addColorStop(0,'rgba(255,255,255,.5)');rg.addColorStop(.6,'rgba(255,255,255,.18)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;
  for(let i=0;i<14;i++){const o=.1+tt*.06;c.beginPath();c.moveTo(0,0);c.arc(0,0,Math.min(w*.55,h*.9),i*Math.PI/7+o,(i+.5)*Math.PI/7+o);c.closePath();c.fill()}c.restore();
  c.lineWidth=3;c.strokeStyle=INK;c.lineJoin='round';
  c.fillStyle='rgba(29,27,76,.3)';c.beginPath();c.ellipse(px,py+ph+8,rx+6,ry+4,0,0,7);c.fill();
  const sg=c.createLinearGradient(px-rx,0,px+rx,0);sg.addColorStop(0,'#734ede');sg.addColorStop(.35,'#a07af0');sg.addColorStop(1,'#5235b1');
  c.fillStyle=sg;c.beginPath();c.moveTo(px-rx,py);c.lineTo(px-rx,py+ph);c.ellipse(px,py+ph,rx,ry,0,Math.PI,0,true);c.lineTo(px+rx,py);c.ellipse(px,py,rx,ry,0,0,Math.PI,true);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ecc852';for(let i=0;i<9;i++){const a=Math.PI*(.12+i*.095);c.beginPath();c.arc(px-Math.cos(a)*rx*.98,py+ph*.5+Math.sin(a)*ry*.95,2.6*k+.4,0,7);c.fill()}
  const tg=c.createLinearGradient(0,py-ry,0,py+ry);tg.addColorStop(0,'#e3d1fa');tg.addColorStop(1,'#b897f4');c.fillStyle=tg;c.beginPath();c.ellipse(px,py,rx,ry,0,0,7);c.fill();c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();c.ellipse(px,py,rx-12*k,ry-6*k,0,0,7);c.stroke();
  c.fillStyle='rgba(29,27,76,.22)';c.beginPath();c.ellipse(px,py+2,rx-20*k,ry-8*k,0,0,7);c.fill();
  const s=36*k,pts=[],bob=Math.sin(tt*2)*3*k;for(let i=0;i<7;i++)pts.push({x:px+80*k-i*26*k+Math.sin(tt*1.3+i*.5)*3*k,y:py-16*k+bob+Math.sin(i*1.05+.4-tt*2.4)*12*k-(i===0?6*k+Math.abs(Math.sin(tt*1.7))*4*k:0)});
  withCtx(c,()=>drawSnake(pts,curSkin(),Math.atan2(pts[0].y-pts[1].y,pts[0].x-pts[1].x),'#2a1a6a',false),s);
  c.fillStyle='#fff';const R=rng(4);for(let i=0;i<6;i++){const ph=R()*6;c.globalAlpha=.45+.55*Math.abs(Math.sin(tt*1.5+ph));sparkle(c,w*(.22+R()*.56),h*(.04+R()*.4),(3+R()*5)*(.8+.3*Math.sin(tt*2+ph)))}c.globalAlpha=1}
// Start-Bild läuft mit etwa 30 Bildern pro Sekunde, solange es sichtbar ist
let heroT=0;function heroLoop(t){requestAnimationFrame(heroLoop);if(rm||document.hidden||curTab!=='play'||document.body.classList.contains('ingame')||t-heroT<33)return;heroT=t;drawHero()}
// Lobby-Hintergrund passt sich der Map an: zwei Ebenen, die weich überblenden
let ambOn=0,ambId='';function ambUI(){const m=curMap();if(m.id===ambId)return;ambId=m.id;const el=[$('amb0'),$('amb1')],nx=el[1-ambOn],cl=m.bg;
  if(cl){nx.style.backgroundImage=`radial-gradient(60% 45% at 20% 25%,${cl[0]}cc,transparent 70%),radial-gradient(55% 50% at 85% 70%,${cl[2]}cc,transparent 70%),linear-gradient(160deg,${cl[0]},${cl[1]} 55%,${cl[2]})`;nx.classList.add('on');}
  el[ambOn].classList.remove('on');if(cl)ambOn=1-ambOn}

function renderMode(){const m=modeById(P.mode),mi=$('modeIc');mi.style.background=`linear-gradient(${m.c[0]},${m.c[1]})`;mi.innerHTML=ic(m.i);
  $('modeName').textContent=m.n;$('modeDesc').textContent=m.d}
function renderLobby(){const sk=curSkin();$('whoName').textContent=P.name||'Spieler';$('whoBest').textContent='Rekord '+Math.max(0,...Object.values(P.best));
  avatar($('avaCv'),sk,32);drawHero();$('heroName').textContent=sk.n;rarChip($('heroRar'),sk.r);
  mapPreview($('mapCv'),curMap(),false,38);renderMode();badges();ambUI()}

// ---- Modus wählen ----
function openModes(){$('modeList').innerHTML=MODES.map(m=>`<button class="mopt" type="button" data-mode="${m.id}" aria-pressed="${m.id===P.mode}"><span class="mtile" style="background:linear-gradient(${m.c[0]},${m.c[1]})">${ic(m.i)}</span><span class="mt"><b>${esc(m.n)}</b><small>${esc(m.d)}</small></span><span class="rec">${ic('trophy')}${P.best[m.id]||0}</span></button>`).join('');
  openModal('modeSheet');setTimeout(()=>$('modeList').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true}),40)}
function openModal(id){$(id).hidden=false}
function openSkins(){const own=SKINS.filter(s=>P.skins.includes(s.id)).sort((a,b)=>RAR[b.r].o-RAR[a.r].o);
  $('skinList').innerHTML=own.map(s=>`<button class="sopt" type="button" data-skin="${s.id}" aria-pressed="${s.id===P.skin}" style="--rc:${RAR[s.r].c}"><canvas></canvas><b>${esc(s.n)}</b></button>`).join('');
  [...$('skinList').querySelectorAll('canvas')].forEach((c,i)=>skinPreview(c,own[i],false,84));
  $('skinMore').textContent=`${own.length} von ${SKINS.length} · Mehr in der Sammlung`;openModal('skinSheet')}
function closeModal(id){$(id).hidden=true}

// ---- Spiel-Anbindung ----
const hudC={};function setT(id,v){v=String(v);if(hudC[id]!==v){hudC[id]=v;$(id).textContent=v}}
let thirdK='';
HOOK.hud=()=>{setT('sc',G.score);setT('hi',Math.max(P.best[G.mode]||0,G.score));const tm=G.mode==='time';
  if(thirdK!==(tm?'clock':'length')){thirdK=tm?'clock':'length';$('thirdIc').innerHTML=ic(thirdK)}
  if(tm){const s=Math.ceil(G.tLeft);setT('thirdL','Zeit');setT('third',Math.floor(s/60)+':'+pad(s%60));$('thirdBox').classList.toggle('warn',G.state==='play'&&s<=10)}
  else{setT('thirdL','Länge');setT('third',G.snake.length);$('thirdBox').classList.remove('warn')}
  const tb=G.boost>0&&G.state==='play';$('turbo').hidden=!tb;if(tb)setT('turboT',G.boost.toFixed(1)+' s')};
HOOK.eat=k=>{const s=P.stats;if(k==='chili')s.jalapeno++;else if(k==='rival'||k==='power'||k==='challenge'){s[k+'s']=(s[k+'s']||0)+1;mEv(k,1);if(k==='challenge')addCoins(20)}else{s.food++;s[k]=(s[k]||0)+1;mEv(k,1)}checkAch()};
HOOK.tick=dt=>{P.stats.secs+=dt};
HOOK.pause=on=>{$('ovPause').hidden=!on;if(on)setTimeout(()=>$('resume').focus({preventScroll:true}),30)};
HOOK.over=finishRound;

const ingame=()=>document.body.classList.contains('ingame');
function commitName(v){P.name=clean(v);P.askedName=true;$('name').value=P.name;$('meName').value=P.name;save()}
function play(){if(G.state==='play'||G.state==='dying')return;SFX.unlock();
  if(!P.askedName){$('name').value=P.name;openModal('nameSheet');setTimeout(()=>$('name').focus(),60);return}
  document.activeElement?.blur?.();for(const id of['ovPause','ovOver'])$(id).hidden=true;
  document.body.classList.add('ingame');$('toasts').textContent='';window.scrollTo(0,0);G.mode=P.mode;fitBoard(true);startGame();HOOK.hud();SFX.start()}
function toMenu(){G.state='start';for(const id of['ovOver','ovPause'])$(id).hidden=true;document.body.classList.remove('ingame');showTab('play')}
let lastId=null;
function finishRound(){const sc=G.score,m=G.mode,r=G.round,s=P.stats;
  s.games++;if(!s.modes.includes(m))s.modes.push(m);s.longest=Math.max(s.longest,r.len);
  const nb=sc>(P.best[m]||0);if(nb)P.best[m]=sc;
  P.coins+=sc;s.earned+=sc;coinsUI();
  let rank=0;if(sc>0){lastId=Date.now();const b=BOARD[m];b.push({n:P.name||'Drache',s:sc,id:lastId});b.sort((a,c)=>c.s-a.s||a.id-c.id);BOARD[m]=b.slice(0,10);LS.set('hd2-board',BOARD);rank=BOARD[m].findIndex(x=>x.id===lastId)+1}
  save();
  mEv('round');if(m==='wrap')mEv('round_wrap');mEv('score',sc);if(m==='chess')mEv('score_chess',sc);if(m==='time')mEv('score_time',sc);if(!r.chili)mEv('clean',sc);mEv('length',r.len);if(sc)mEv('coins',sc);
  checkAch();if(sc>0)submitOnline(m,sc);
  $('ovTitle').textContent={time:'Zeit um!',piece:'Schachmatt!',quit:'Aufgegeben',hot:'Zu wenig Schärfe!',hunger:'Verhungert!',challenge:'Challenge verloren!',rival:'Vom Rivalen erwischt!',wasp:'Gestochen!'}[G.cause]||'Vorbei!';
  $('final').textContent=sc;
  $('msg').textContent=nb&&sc>0?'Neuer Rekord!':rank===1?'Platz 1 auf diesem Gerät!':rank?`Platz ${rank} auf diesem Gerät`:sc>0?'Knapp! Versuch es nochmal.':'Iss mehr Döner!';
  const e=$('earn');e.className='earn'+(sc>0?'':' none');e.innerHTML=sc>0?`+${sc} ${coinI()}`:'Diesmal keine Münzen';
  $('ovOver').hidden=false;HOOK.hud();badges();if(nb&&sc>0)SFX.ach();
  setTimeout(()=>$('again').focus({preventScroll:true}),60)}

// ---- Bestenliste: Gerät, und online wenn eingerichtet (Supabase) ----
const online=()=>CLOUD.ready||!!(ONLINE.url&&ONLINE.key);
let lbSrc='local',lbReq=0,lbMode='classic';
async function sb(path,opt={}){const r=await fetch(ONLINE.url.replace(/\/+$/,'')+path,{...opt,headers:{apikey:ONLINE.key,Authorization:'Bearer '+ONLINE.key,'Content-Type':'application/json'}});
  if(!r.ok)throw new Error('HTTP '+r.status);const t=await r.text();return t?JSON.parse(t):null}
function submitOnline(mode,score){if(CLOUD.ready||!online())return;sb('/rest/v1/rpc/submit_score',{method:'POST',body:JSON.stringify({p_device:P.id,p_name:P.name||'Drache',p_mode:mode,p_score:score})}).then(()=>{if(lbSrc==='online'&&!$('lbSheet').hidden)renderLB()}).catch(()=>{})}
const lbRow=(n,s,i,me)=>`<li class="${me?'me':''}"><span class="rk">${i<3?rankIc(i):i+1}</span><span class="nm">${esc(n)}</span><b>${Math.floor(+s)||0}</b></li>`;
function openLB(){lbMode=P.mode;if(online())lbSrc='online';openModal('lbSheet');renderLB()}
function renderLB(){const m=lbMode,el=$('lb');$('lbSeg').hidden=!online();
  $('lbModes').innerHTML=MODES.map(x=>`<button type="button" data-lbm="${x.id}" aria-pressed="${x.id===m}">${esc(x.n)}</button>`).join('');
  for(const b of $('lbSeg').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.src===lbSrc));
  if(lbSrc==='online'&&CLOUD.ready){const req=++lbReq;el.innerHTML='<li class="empty">Lädt …</li>';
    timed(CLOUD.db.collection('scores').get(),10000).then(q=>{if(req!==lbReq)return;
      const rows=q.docs.map(d=>({id:d.id,b:d.data()||{}})).map(r=>({id:r.id,n:clean(r.b.n)||'Drache',s:Math.max(0,Math.floor(+r.b[m]||0))})).filter(r=>r.s>0).sort((a,c)=>c.s-a.s).slice(0,10);
      el.innerHTML=rows.length?rows.map((r,i)=>lbRow(r.n,r.s,i,r.id===CLOUD.uid)).join(''):'<li class="empty">Noch niemand online. Sei der Erste!</li>'})
      .catch(()=>{if(req===lbReq)el.innerHTML='<li class="empty">Online-Bestenliste gerade nicht erreichbar.</li>'});return}
  if(lbSrc==='online'&&online()){const req=++lbReq;el.innerHTML='<li class="empty">Lädt …</li>';
    sb(`/rest/v1/scores?select=name,score&mode=eq.${encodeURIComponent(m)}&order=score.desc,updated_at.asc&limit=10`)
      .then(rows=>{if(req!==lbReq)return;el.innerHTML=rows&&rows.length?rows.map((r,i)=>lbRow(r.name,r.score,i,r.name===(P.name||'Drache')&&r.score===P.best[m])).join(''):'<li class="empty">Noch niemand online. Sei der Erste!</li>'})
      .catch(()=>{if(req===lbReq)el.innerHTML='<li class="empty">Online-Bestenliste gerade nicht erreichbar.</li>'});return}
  const b=BOARD[m]||[];el.innerHTML=b.length?b.slice(0,10).map((r,j)=>lbRow(r.n,r.s,j,r.id===lastId)).join(''):'<li class="empty">Noch keine Einträge. Sei der Erste!</li>'}

// ---- Lucky Boxen (nur Skins; Doppelte gibt es als Münzen zurück) ----
const spk=(x,y,r,f)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}z" fill="${f}" stroke="#1d1b4c" stroke-width="2"/>`;
// Box-Bild: normale Box schlicht, Goldbox mit Metallglanz und wanderndem Lichtstreifen
function boxArt(id,u){const g=id==='gold',body=g?`url(#${u}b)`:'#ef7070',lid=g?`url(#${u}l)`:'#f4a2a2',dark=g?'#a8740f':'#c23030',rib=g?'#ed61a4':'#ecc852',ribD=g?'#b12b70':'#ca9216';
  const defs=g?`<defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".32" stop-color="#ecc852"/><stop offset=".66" stop-color="#c48c1c"/><stop offset="1" stop-color="#f0d06a"/></linearGradient>
    <linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8d6"/><stop offset=".5" stop-color="#f0d06a"/><stop offset="1" stop-color="#d9a52a"/></linearGradient>
    <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${u}c"><rect x="28" y="64" width="94" height="70" rx="9"/><rect x="20" y="44" width="110" height="28" rx="9"/></clipPath></defs>`:'';
  return`<svg viewBox="0 0 150 150" aria-hidden="true" class="${g?'shinebox':''}">${defs}
  <ellipse cx="75" cy="138" rx="54" ry="9" fill="#1d1b4c" opacity=".3"/>
  <g stroke="#1d1b4c" stroke-width="4" stroke-linejoin="round">
    <rect x="28" y="64" width="94" height="70" rx="9" fill="${body}"/>
    <path d="M30 104h90v20a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" fill="${dark}" stroke="none" opacity=".45"/>
    <rect x="28" y="64" width="94" height="70" rx="9" fill="none"/>
    <rect x="65" y="64" width="20" height="70" fill="${rib}"/>
    <path d="M47 28c-16-10-26 6-14 13 6 3 18 2 40 1C64 35 56 32 47 28z" fill="${rib}"/>
    <path d="M103 28c16-10 26 6 14 13-6 3-18 2-40 1 9-7 17-10 26-14z" fill="${rib}"/>
    <rect x="20" y="44" width="110" height="28" rx="9" fill="${lid}"/>
    <rect x="65" y="44" width="20" height="28" fill="${rib}"/>
    <circle cx="75" cy="40" r="9" fill="${ribD}"/>
    <circle cx="75" cy="100" r="18" fill="#fff"/>
  </g>
  ${g?`<g clip-path="url(#${u}c)"><path class="sweep" d="M-6 30h26l-32 120h-26z" fill="url(#${u}s)"/></g>`:''}
  <rect x="27" y="48" width="34" height="7" rx="3.5" fill="#fff" opacity=".55"/>
  <rect x="33" y="70" width="8" height="30" rx="4" fill="#fff" opacity="${g?.55:.3}"/>
  <text x="75" y="111" text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" font-size="30" fill="#1d1b4c">?</text>
  ${g?spk(18,30,9,'#fff')+spk(134,32,7,'#f5eda4')+spk(138,94,6,'#fff'):''}</svg>`}
const TW=[[12,48,0],[84,40,.6],[22,150,1.1],[88,132,.3],[50,24,1.4]];
function roll(odds){const tot=Object.values(odds).reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(const k of RAR_ORDER){if(!odds[k])continue;if((r-=odds[k])<0)return k}return'common'}
function renderBoxes(){const g=$('boxGrid');ensureMissions();
  if(!g.dataset.done){g.dataset.done='1';
    g.innerHTML=BOXES.map(b=>`<article class="bcard ${b.id}">${b.id==='gold'?`<div class="rays"></div><div class="glow"></div>${TW.map(([x,y,d])=>`<span class="tw" style="left:${x}%;top:${y}px;animation-delay:${d}s"><svg viewBox="0 0 20 20"><path d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0z" fill="#fff4c2"/></svg></span>`).join('')}`:''}
      <h3>${esc(b.n)}</h3><div class="art">${boxArt(b.id,'v'+b.id)}</div><button class="btn" type="button" data-box="${b.id}"></button></article>`).join('')}
  for(const b of BOXES){const btn=g.querySelector(`[data-box="${b.id}"]`),free=b.id==='normal'&&P.free>0,poor=!free&&P.coins<b.p;
    btn.innerHTML=free?`${ic('gift')}Gratis${P.free>1?' ×'+P.free:''}`:`${coinI()}${b.p}`;btn.classList.toggle('poor',poor);
    btn.setAttribute('aria-label',free?'Normale Box gratis öffnen':`${b.n} für ${b.p} Münzen öffnen`+(poor?`, dir fehlen ${b.p-P.coins}`:''))}
  const dn=P.mis.list.filter(m=>m.p>=m.n).length,fb=$('freebar');
  fb.innerHTML=`${ic('gift')}<div><b>Gratis-Box</b><div class="dots">${[0,1,2].map(i=>`<i class="${i<dn?'on':''}"></i>`).join('')}</div></div><small>${P.free>0?'Bereit!<br>Normale Box gratis':misDone()&&!P.mis.claimed?'Geschafft!<br>Bei Aufgaben abholen':`${dn} von 3<br>Aufgaben`}</small>`;
  const od=$('odds');if(!od.dataset.done){od.dataset.done='1';
    od.innerHTML=`<thead><tr><th>Seltenheit</th><th>Normal</th><th>Gold</th></tr></thead><tbody>${RAR_ORDER.filter(r=>r!=='mythic').map(r=>`<tr><td><span class="rar" style="background:${RAR[r].g}">${RAR[r].n}</span></td>${BOXES.map(b=>`<td class="${b.id==='gold'?'g':''}">${b.odds[r]}%</td>`).join('')}</tr>`).join('')}
      <tr><td><span class="rar" style="background:${RAR.mythic.g}">${RAR.mythic.n}</span></td><td class="code" colspan="2">nur mit Code</td></tr></tbody>`}}
function openBox(id){const b=BOXES.find(x=>x.id===id),free=id==='normal'&&P.free>0;if(!b)return;
  if(!free&&P.coins<b.p){toast('coin','Zu wenig Münzen',`Dir fehlen ${b.p-P.coins} Münzen`);SFX.err();return}
  SFX.unlock();if(free)P.free--;else P.coins-=b.p;coinsUI();
  const rar=roll(b.odds),pool=SKINS.filter(s=>s.r===rar),sk=pool[Math.floor(Math.random()*pool.length)],dup=P.skins.includes(sk.id);
  if(dup)P.coins+=RAR[rar].dup;else P.skins.push(sk.id);
  P.stats.boxes++;if(rar==='legendary')P.stats.legendaries++;save();mEv('box',1);badges();reveal(id,sk,dup)}
let rvSk=null,rvT=0;
function reveal(boxId,sk,dup){rvSk=sk;const md=$('reveal'),r=RAR[sk.r];md.style.setProperty('--rcA',tint(r.c,.5));md.className='modal'+(boxId?' shaking':' open');md.hidden=false;
  $('rvBox').innerHTML=boxId?boxArt(boxId,'r'+boxId):'';rarChip($('rvRar'),sk.r);$('rvName').textContent=sk.n;
  $('rvDup').innerHTML=dup?`Hast du schon: +${r.dup} ${coinI()} zurück`:boxId?'Neu in deiner Sammlung!':'Freigeschaltet!';
  $('rvEquip').hidden=P.skin===sk.id;skinPreview($('rvCv'),sk,false,200);
  clearTimeout(rvT);if(boxId){SFX.shake();rvT=setTimeout(rvOpen,1100)}else SFX.reveal(r.o);
  setTimeout(()=>$('rvOk').focus({preventScroll:true}),40)}
function rvOpen(){const md=$('reveal');if(!md.classList.contains('shaking'))return;md.classList.remove('shaking');md.classList.add('open');SFX.reveal(RAR[rvSk.r].o);coinsUI()}
function closeReveal(){clearTimeout(rvT);$('reveal').hidden=true;coinsUI();if(curTab==='boxes')renderBoxes();if(curTab==='coll')renderColl();if(curTab==='play')renderLobby();checkAch()}

// ---- Sammlung: was du hast in Farbe, der Rest als schwarze Silhouette ----
let collKind='skins';
function itemState(it,sk){const own=sk?P.skins:P.maps,sel=sk?P.skin:P.map,has=own.includes(it.id),on=it.id===sel;
  return{has,on,st:on?`${ic('check')}Aktiv`:has?'Antippen':sk?(it.r==='mythic'?`${ic('key')}Nur Code`:`${ic('gift')}Aus Boxen`):`${coinI()}${MAP_PRICE[it.r]}`}}
function renderColl(){const sk=collKind==='skins',list=sk?SKINS:MAPS,g=$('collGrid');
  $('segSkins').textContent=`Skins ${P.skins.length}/${SKINS.length}`;$('segMaps').textContent=`Maps ${P.maps.length}/${MAPS.length}`;
  for(const b of $('collSeg').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.k===collKind));
  $('collHint').textContent=sk?'Skins bekommst du aus den Lucky Boxen. Mythische nur mit Code.':'Maps kaufst du direkt mit Münzen.';
  g.innerHTML='';
  for(const it of list){const s=itemState(it,sk),b=document.createElement('button');b.type='button';
    b.className='item'+(s.has?'':' locked')+(s.on?' active':'');b.dataset.id=it.id;
    b.innerHTML=`<canvas></canvas>${s.has?'':`<span class="lk">${ic('lock')}</span>`}<span class="nm">${s.has?esc(it.n):'???'}</span><span class="rar" style="background:${RAR[it.r].g}">${RAR[it.r].n}</span><span class="st">${s.st}</span>`;
    b.setAttribute('aria-label',`${s.has?it.n:'Unbekannt'}, ${RAR[it.r].n}, ${s.has?(s.on?'aktiv':'freigeschaltet'):'gesperrt'}`);g.append(b);
    const c=b.querySelector('canvas');sk?skinPreview(c,it,!s.has,84):mapPreview(c,it,!s.has,84)}}
function markColl(){const sk=collKind==='skins';for(const b of $('collGrid').children){const it=sk?skinById(b.dataset.id):mapById(b.dataset.id),s=itemState(it,sk);
  b.classList.toggle('active',s.on);b.querySelector('.st').innerHTML=s.st}}
let buyMap=null;
function openBuy(m){buyMap=m;const pr=MAP_PRICE[m.r],miss=pr-P.coins;openModal('sheet');mapPreview($('shCv'),m,true,150);
  $('shT').textContent='???';rarChip($('shR'),m.r);
  $('shOk').innerHTML=miss>0?`Dir fehlen ${miss} ${coinI()}`:`Kaufen für ${pr} ${coinI()}`;$('shOk').disabled=miss>0;setTimeout(()=>$('shNo').focus({preventScroll:true}),40)}
function closeSheet(){closeModal('sheet');buyMap=null}

// ---- Aufgaben: jeden Tag 3, alle geschafft = Gratis-Box ----
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function ensureMissions(){const d=dayStr();if(P.mis&&P.mis.day===d&&Array.isArray(P.mis.list))return;const R=rng(hashStr(d)%233279+1),pool=[...MISSIONS],list=[];
  while(list.length<3&&pool.length){const m=pool.splice(Math.floor(R()*pool.length),1)[0];list.push({id:m.id,n:m.n[Math.floor(R()*m.n.length)],p:0})}
  P.mis={day:d,list,claimed:false};save()}
const mText=(d,n)=>d.t.replace('{n}',n);
const misDone=()=>!!P.mis&&P.mis.list.every(m=>m.p>=m.n);
function mEv(ev,v=1){ensureMissions();let ch=false;
  for(const m of P.mis.list){const d=MISSIONS.find(x=>x.id===m.id);if(!d||d.ev!==ev||m.p>=m.n)continue;const np=Math.min(m.n,d.max?Math.max(m.p,v):m.p+v);
    if(np!==m.p){m.p=np;ch=true;if(m.p>=m.n){toast('check','Aufgabe geschafft!',mText(d,m.n));SFX.coin()}}}
  if(ch){save();badges();if(curTab==='tasks')renderTasks()}}
function claimMissionBox(){if(!misDone()||P.mis.claimed)return;P.mis.claimed=true;P.free++;save();toast('gift','Gratis-Box bekommen!','Öffne sie bei „Boxen“');SFX.ach();badges();renderTasks()}
const dailyAmt=s=>Math.min(50,20+5*(Math.max(1,s)-1));
function dailyState(){const d=dayStr(),last=P.daily.last;if(last===d)return{ready:false,streak:P.daily.streak,amt:dailyAmt(P.daily.streak)};const st=last===yday()?P.daily.streak+1:1;return{ready:true,streak:st,amt:dailyAmt(st)}}
function claimDaily(){const ds=dailyState();if(!ds.ready)return;P.daily={last:dayStr(),streak:ds.streak};addCoins(ds.amt);save();toast('calendar',`+${ds.amt} Münzen`,`Tag ${ds.streak} in Folge`);SFX.coin();checkAch();badges();renderTasks()}
function claimTime(){if(P.tb<TB)return;P.tb=0;addCoins(TB_AMT);save();toast('clock',`+${TB_AMT} Münzen`,'Zeitbonus abgeholt');SFX.coin();badges();renderTasks()}
function renderTimeBar(){$('tbBar').style.width=Math.round(P.tb/TB*100)+'%';$('tbLeft').textContent=P.tb>=TB?'Bereit zum Abholen!':`Noch ${Math.ceil((TB-P.tb)/60)} Min · zählt, solange du spielst`;$('tbBtn').disabled=P.tb<TB}
function renderTasks(){ensureMissions();const ds=dailyState();
  $('dlTxt').innerHTML=`${ic('flame')}Tag ${ds.streak} in Folge · <span class="nw">${ds.ready?'heute':'morgen'} +${ds.ready?ds.amt:dailyAmt(ds.streak+1)} ${coinI()}</span>`;
  $('dlBtn').disabled=!ds.ready;$('dlBtn').textContent=ds.ready?'Abholen':'Erledigt';$('tbTitle').innerHTML=`Zeitbonus +${TB_AMT}`;renderTimeBar();
  $('misList').innerHTML=P.mis.list.map(m=>{const d=MISSIONS.find(x=>x.id===m.id),done=m.p>=m.n;
    return`<li class="${done?'done':''}"><span class="mi">${ic(done?'check':'target')}</span><span class="mt">${esc(mText(d,m.n))}<span class="bar"><i style="width:${Math.round(m.p/m.n*100)}%"></i></span></span><span class="mp">${m.p}/${m.n}</span></li>`}).join('');
  const dn=P.mis.list.filter(m=>m.p>=m.n).length,mb=$('misBtn');$('misCount').textContent=`${dn}/3`;
  mb.disabled=!(dn===3&&!P.mis.claimed);mb.innerHTML=P.mis.claimed?'Box abgeholt – morgen gibt es neue':dn===3?`${ic('gift')}Gratis-Box abholen`:`Noch ${3-dn} bis zur Gratis-Box`;
  const got=ACH.filter(a=>P.ach[a.id]).length;$('achCount').textContent=`${got}/${ACH.length}`;
  $('achList').innerHTML=ACH.map(a=>{const v=Math.min(a.v,achVal(a.k)),ok=!!P.ach[a.id];
    return`<li class="${ok?'done':''}"><span class="mi">${ic(a.i)}</span><span class="mt"><b>${esc(a.n)}</b><small>${esc(a.d)} · +25 ${coinI()}</small>${ok?'':`<span class="bar"><i style="width:${Math.round(v/a.v*100)}%"></i></span>`}</span><span class="mp">${ok?ic('check'):v+'/'+a.v}</span></li>`}).join('')}

// ---- Erfolge: jeder bringt 25 Münzen ----
function achVal(k){const s=P.stats;switch(k){case'bestAny':return Math.max(0,...Object.values(P.best));case'modes':return s.modes.length;case'skins':return P.skins.length;case'maps':return P.maps.length;case'streak':return P.daily.streak;default:return s[k]||0}}
function checkAch(){let got=0;for(const a of ACH){if(P.ach[a.id]||achVal(a.k)<a.v)continue;P.ach[a.id]=Date.now();P.coins+=25;got++;toast(a.i,'Erfolg: '+a.n,a.d+' · +25 Münzen')}
  if(got){SFX.ach();save();coinsUI();bump();badges()}}

// ---- Codes (eingelöst wird bei den Lucky Boxen) ----
function redeem(){const inp=$('code'),raw=inp.value,msg=$('codeMsg');if(!raw.trim())return;const k=codeKey(raw),c=CODES[k];
  const say2=(t,ok)=>{msg.textContent=t;msg.className='cmsg '+(ok?'ok':'err')};
  if(!c){say2('Diesen Code gibt es nicht.',false);SFX.err();return}
  if(P.codes.includes(k)){say2('Diesen Code hast du schon eingelöst.',false);SFX.err();return}
  P.codes.push(k);P.stats.codes++;
  if(c.skin&&!P.skins.includes(c.skin))P.skins.push(c.skin);
  if(c.coins)addCoins(c.coins);
  if(c.god){P.god=true;for(const s of SKINS)if(!P.skins.includes(s.id))P.skins.push(s.id);for(const m of MAPS)if(!P.maps.includes(m.id))P.maps.push(m.id)}
  save();coinsUI();say2(c.msg,true);inp.value='';inp.blur();
  if(c.skin)reveal(null,skinById(c.skin),false);else{toast(c.god?'sparkle':'coin','Code eingelöst',c.msg);SFX.ach()}
  checkAch();renderBoxes()}

// ---- Profil ----
const fmtTime=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:`${m} min`};
function renderMe(){const s=P.stats;avatar($('meAva'),curSkin(),64);
  $('stats').innerHTML=[['dragon','Runden',s.games],['f-doener','Döner',s.doener],['f-ayran','Ayran',s.ayran],['f-pizza','Pizzen',s.pizza],['f-chili','Jalapeños',s.jalapeno],['length','Längster Drache',s.longest],
    ['clock','Spielzeit',fmtTime(s.secs)],['coin','Münzen verdient',s.earned],['gift','Boxen',s.boxes],['cards','Skins',`${P.skins.length}/${SKINS.length}`],['map','Maps',`${P.maps.length}/${MAPS.length}`],['medal','Erfolge',`${Object.keys(P.ach).length}/${ACH.length}`]]
    .map(([i,l,v])=>`<div class="tile">${ic(i)}<b>${esc(v)}</b><small>${l}</small></div>`).join('');
  $('records').innerHTML=MODES.map(m=>`<li><span class="mtile" style="width:38px;height:38px;border-radius:12px;background:linear-gradient(${m.c[0]},${m.c[1]})">${ic(m.i)}</span><span class="mt">${m.n}</span><b class="mp">${P.best[m.id]||0}</b></li>`).join('');
  $('onlineSt').textContent=online()?'Verbunden':'Noch nicht eingerichtet';$('onlineSt').className=online()?'ok':'muted';
  $('saveNote').textContent=CLOUD.ready?'Dein Fortschritt wird in deinem Claude-Konto gespeichert und ist auf jedem Gerät da, wenn du dich anmeldest.':'Dein Fortschritt wird auf diesem Gerät gespeichert.'}
function soundUI(){$('sndBtn').innerHTML=ic(P.sound?'snd1':'snd0');$('sndBtn').setAttribute('aria-label',P.sound?'Sound ausschalten':'Sound einschalten');$('sndSw').checked=P.sound}
function setSound(on){P.sound=on;save();soundUI();if(on){SFX.unlock();SFX.click()}}

// ---- Cloud-Speicher (nur auf dem Claude-Link; sonst bleibt alles im Gerät) ----
const timed=(pr,ms)=>Promise.race([pr,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
function cloudQueue(){if(!CLOUD.ready)return;CLOUD.dirty=true;clearTimeout(CLOUD.t);CLOUD.t=setTimeout(cloudFlush,1200)}
function scoreBody(){const b={n:P.name||'Drache'};for(const m of MODES)b[m.id]=Math.max(0,Math.floor(+P.best[m.id]||0));return b}
async function cloudFlush(){if(!CLOUD.ready||CLOUD.busy||!CLOUD.dirty)return;CLOUD.busy=true;CLOUD.dirty=false;
  try{await CLOUD.db.doc('data/users/'+CLOUD.uid+'/profile').set({p:JSON.stringify(P),t:Date.now()});
    const sb=scoreBody(),k=JSON.stringify(sb);
    if(k!==CLOUD.lastScore&&MODES.some(m=>sb[m.id]>0)){await CLOUD.db.doc('scores/'+CLOUD.uid).set({...sb,t:Date.now()});CLOUD.lastScore=k}}
  catch(e){const c=e&&e.code;if(c==='invalid_argument'||c==='revoked'||c==='not_granted'||c==='quota_exceeded'||c==='capability_disabled'){CLOUD.ready=false;cloudUI()}else CLOUD.dirty=true}
  CLOUD.busy=false;if(CLOUD.dirty&&CLOUD.ready)cloudQueue()}
function cloudUI(){if(curTab==='me'&&!document.body.classList.contains('ingame'))renderMe();if(!$('lbSheet').hidden)renderLB()}
// Spielstand aus der Cloud übernehmen: es gewinnt der Stand mit mehr Spielzeit
function applyRemote(r){for(const k of Object.keys(P))delete P[k];Object.assign(P,normProfile(r));LS.set('hd2-profile',P);
  G.mode=P.mode;$('name').value=P.name;$('meName').value=P.name;coinsUI();soundUI();badges();renderLobby();
  if(!document.body.classList.contains('ingame'))showTab(curTab)}
async function cloudInit(){const c=window.claude;if(!c||typeof c.use!=='function')return;
  try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
    const uid=await user.id();if(!uid)return;CLOUD.db=db;CLOUD.uid=uid;
    const snap=await timed(db.doc('data/users/'+uid+'/profile').get(),10000);
    let take=false;if(snap.exists){const d=snap.data()||{};let r=null;try{r=JSON.parse(d.p)}catch(e){}
      if(r&&typeof r==='object'&&!Array.isArray(r)){const rs=+(r.stats&&r.stats.secs)||0,ls=+P.stats.secs||0;
        if(rs>=ls){applyRemote(r);take=true}}}
    else if(snap.metadata&&snap.metadata.fromCache)return;// noch nichts Sicheres gelesen: nichts überschreiben
    CLOUD.ready=true;cloudQueue();cloudUI();
    if(take)toast('check','Spielstand geladen','Aus deinem Claude-Konto')}catch(e){}}

// ---- Bedienung ----
// Spielstand-Code: Profil als Text, mit Prüfsumme
const b64e=t=>btoa(unescape(encodeURIComponent(t))),b64d=t=>decodeURIComponent(escape(atob(t)));
function saveCode(){const j=JSON.stringify(P);return'HD2-'+cyrb53(j).toString(36)+'-'+b64e(j)}
function readCode(t){const m=String(t).replace(/\s+/g,'').match(/^HD2-([a-z0-9]+)-(.+)$/);if(!m)return null;try{const j=b64d(m[2]);if(cyrb53(j).toString(36)!==m[1])return null;const o=JSON.parse(j);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}
$('saveBtn').onclick=()=>{$('saveCode').value=saveCode();$('saveMsg').textContent='';$('saveMsg').className='cmsg';SFX.click();openModal('saveSheet')};
$('saveCopy').onclick=async()=>{const ta=$('saveCode');ta.value=saveCode();let ok=false;try{await navigator.clipboard.writeText(ta.value);ok=true}catch(e){ta.focus();ta.select();try{ok=document.execCommand('copy')}catch(e2){}}
  $('saveMsg').textContent=ok?'Kopiert! Heb den Code gut auf.':'Markier den Code und kopier ihn selbst.';$('saveMsg').className='cmsg '+(ok?'ok':'err')};
$('saveLoad').onclick=()=>{const r=readCode($('saveCode').value);if(!r){$('saveMsg').textContent='Dieser Code passt nicht.';$('saveMsg').className='cmsg err';SFX.err();return}
  const myId=P.id;applyRemote(r);P.id=myId;save();closeModal('saveSheet');SFX.coin();toast('check','Spielstand geladen',`${P.coins} Münzen · ${P.skins.length} Skins`)};
// beim Verlassen sofort sichern
function flushNow(){LS.set('hd2-profile',P);if(CLOUD.ready&&CLOUD.dirty){clearTimeout(CLOUD.t);cloudFlush()}}
addEventListener('pagehide',flushNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushNow()});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
$('heroBtn').onclick=()=>{SFX.click();openSkins()};
$('skinList').addEventListener('click',e=>{const b=e.target.closest('button[data-skin]');if(!b)return;P.skin=b.dataset.skin;save();SFX.click();closeModal('skinSheet');renderLobby();toast('sparkle','Ausgerüstet',curSkin().n)});
$('skinMore').onclick=()=>{closeModal('skinSheet');collKind='skins';showTab('coll')};
$('go').onclick=play;$('again').onclick=play;$('menu').onclick=toMenu;$('resume').onclick=resumeGame;
$('quit').onclick=()=>{if(G.state!=='pause')return;$('ovPause').hidden=true;G.state='play';endGame('quit')};
$('pauseBtn').onclick=()=>G.state==='play'?pauseGame():resumeGame();
function nameDone(){commitName($('name').value);closeModal('nameSheet');renderLobby();play()}
$('nameOk').onclick=nameDone;
$('meName').addEventListener('change',()=>commitName($('meName').value));
$('sndBtn').onclick=()=>setSound(!P.sound);$('sndSw').onchange=e=>setSound(e.target.checked);
const go=t=>{SFX.click();showTab(t)};
$('coinsBtn').onclick=()=>go('boxes');$('whoBtn').onclick=()=>go('me');
$('fbGift').onclick=()=>go(P.free>0&&!dailyState().ready?'boxes':'tasks');$('fbBonus').onclick=()=>go('tasks');
$('fbTop').onclick=()=>{SFX.click();openLB()};$('fbMap').onclick=()=>{collKind='maps';go('coll')};
$('modeBtn').onclick=()=>{SFX.click();openModes()};
$('modeList').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;P.mode=G.mode=b.dataset.mode;save();SFX.click();closeModal('modeSheet');renderMode()});
$('freebar').onclick=()=>{if(P.free<=0)go('tasks')};
document.querySelector('.tabbar').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b&&b.dataset.tab!==curTab)go(b.dataset.tab)});
$('lbModes').addEventListener('click',e=>{const b=e.target.closest('[data-lbm]');if(!b)return;lbMode=b.dataset.lbm;SFX.click();renderLB()});
$('lbSeg').addEventListener('click',e=>{const b=e.target.closest('button[data-src]');if(!b)return;lbSrc=b.dataset.src;SFX.click();renderLB()});
for(const id of['modeSheet','lbSheet','nameSheet','skinSheet','saveSheet'])$(id).addEventListener('click',e=>{if(e.target.id===id||e.target.closest('[data-close]'))closeModal(id)});
$('boxGrid').addEventListener('click',e=>{const b=e.target.closest('[data-box]');if(b)openBox(b.dataset.box)});
$('reveal').addEventListener('click',e=>{if(e.target.closest('#rvEquip')){P.skin=rvSk.id;save();SFX.click();toast('sparkle','Ausgerüstet',rvSk.n);closeReveal();return}
  if(e.target.closest('#rvOk')){closeReveal();return}rvOpen()});
$('collSeg').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b||b.dataset.k===collKind)return;collKind=b.dataset.k;SFX.click();renderColl()});
$('collGrid').addEventListener('click',e=>{const b=e.target.closest('.item');if(!b)return;const id=b.dataset.id;
  if(collKind==='skins'){if(P.skins.includes(id)){P.skin=id;save();SFX.click();markColl()}else{const s=skinById(id);SFX.err();s.r==='mythic'?toast('key','Nur mit Code','Codes löst du bei „Boxen“ ein'):toast('gift','Nur aus Lucky Boxen','Öffne Boxen bei „Boxen“')}}
  else{if(P.maps.includes(id)){P.map=id;save();SFX.click();markColl()}else openBuy(mapById(id))}});
$('shOk').onclick=()=>{const m=buyMap;if(!m)return;const pr=MAP_PRICE[m.r];if(P.coins<pr)return;P.coins-=pr;P.maps.push(m.id);P.map=m.id;save();coinsUI();closeSheet();toast('map','Map gekauft!',m.n+' ist jetzt aktiv');SFX.coin();checkAch();renderColl()};
$('shNo').onclick=closeSheet;$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
$('dlBtn').onclick=claimDaily;$('tbBtn').onclick=claimTime;$('misBtn').onclick=claimMissionBox;$('codeBtn').onclick=redeem;
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase(),tag=e.target.tagName||'';lastInput=Date.now();
  if(!$('reveal').hidden){if(k==='escape'||k==='enter'){e.preventDefault();$('reveal').classList.contains('shaking')?rvOpen():closeReveal()}return}
  if(tag==='INPUT'){if(k==='enter'){e.preventDefault();if(e.target.id==='name')nameDone();else if(e.target.id==='code')redeem();else e.target.blur()}else if(k==='escape'&&e.target.id==='name')closeModal('nameSheet');return}
  const open=['sheet','modeSheet','lbSheet','nameSheet'].find(id=>!$(id).hidden);
  if(open){if(k==='escape'){e.preventDefault();open==='sheet'?closeSheet():closeModal(open)}return}
  if(ingame()){
    if(KEYS[k]){if(G.state==='play'){e.preventDefault();turn(...KEYS[k])}else if(k.startsWith('arrow'))e.preventDefault();return}
    if(k===' '||k==='p'||k==='escape'){if(G.state==='play'){e.preventDefault();pauseGame()}else if(G.state==='pause'&&!(k===' '&&tag==='BUTTON')){e.preventDefault();resumeGame()}else if(G.state==='over'&&k==='escape'){e.preventDefault();toMenu()}return}
    if(k==='enter'&&G.state==='over'&&tag!=='BUTTON'){e.preventDefault();play()}return}
  if(curTab==='play'&&k==='enter'&&tag!=='BUTTON'){e.preventDefault();play()}});

// Zeitbonus zählt nur, solange jemand wirklich spielt oder tippt
setInterval(()=>{if(document.hidden||P.tb>=TB||(G.state!=='play'&&Date.now()-lastInput>60000))return;P.tb=Math.min(TB,P.tb+1);
  if(P.tb>=TB){save();badges();toast('clock','Zeitbonus bereit!',`Hol dir ${TB_AMT} Münzen bei „Aufgaben“`)}else{if(P.tb%20===0)save();if(P.tb%60===0)bonusBadge()}if(curTab==='tasks')renderTimeBar()},1000);
setInterval(()=>{ensureMissions();badges()},60000);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{drawSky();if(curTab==='play'&&!ingame())drawHero()},120)});

// ---- als App installierbar ----
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
$('installBtn').onclick=()=>{if(instEv){instEv.prompt();instEv=null;return}toast('phone','Als App installieren',isIOS?'In Safari: Teilen-Symbol → „Zum Home-Bildschirm“':'Im Browser-Menü: „App installieren“')};
if('serviceWorker'in navigator&&/\.github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});

function boot(){fillIcons();ensureMissions();G.mode=P.mode;$('name').value=P.name;$('meName').value=P.name;
  reset();coinsUI();soundUI();drawSky();showTab('play');
  requestAnimationFrame(t=>{lastT=t;requestAnimationFrame(loop)});
  // Schrift fertig geladen: Start-Bild neu zeichnen
  document.fonts?.ready?.then(()=>{if(curTab==='play'&&!ingame())renderLobby()});
  const ds=dailyState();if(ds.ready)setTimeout(()=>{if(!document.body.classList.contains('ingame'))toast('gift','Tägliche Belohnung wartet!',`+${ds.amt} Münzen bei „Aufgaben“`)},900);
  checkAch();cloudInit();requestAnimationFrame(heroLoop)}
const hot=window.claude?.hot;
hot?.ready?hot.ready(boot):boot();
