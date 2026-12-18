'use strict';
// Hungriger Drache – Spiel: Modi, Essen, Jalapeño, Schachfiguren, Steuerung, Schleife
const $=id=>document.getElementById(id);
const cv=$('cv'),box=$('box');
ctx=cv.getContext('2d');dpr=Math.min(devicePixelRatio||1,2);
const HOOK={};// app.js hängt sich hier ein: hud, eat, pause, over, tick
const G={state:'start',mode:'classic',snake:[],prev:null,dir:{x:1,y:0},queue:[],score:0,boost:0,foods:[],pizza:null,pizzaT:0,chili:null,chiliT:0,
  pieces:[],parts:[],texts:[],crits:[],acc:0,tLeft:0,flash:0,shake:0,dieT:0,cause:'',round:null,
  items:[],itemT:0,eff:{magnet:0,shield:0,slow:0,double:0},rival:null,rivalT:0,wasps:[],hot:0,hunger:0,ch:null,chT:0};
const HOT_MAX=40;// so lange hält man ohne Jalapeño durch
const HUNGER_MAX=15,CH_TIME=40,CH_NEED=3;// Hunger-Leiste in Sekunden; Scharf-Challenge
let lastInput=Date.now(),lastT=performance.now();

// Brett: immer 14 Spalten; wie viele Reihen, hängt von der Höhe ab (nur vor einer Runde neu berechnet)
function fitBoard(newRows){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return false;dpr=Math.min(devicePixelRatio||1,2);
  M=Math.round(Math.max(5,Math.min(8,w*.016)));
  if(newRows){const s=(w-2*M)/NX;NY=Math.max(10,Math.min(40,Math.floor((h-2*M)/s)))}
  S=Math.min((w-2*M)/NX,(h-2*M)/NY);W=NX*S+2*M;H=NY*S+2*M;
  cv.style.width=W+'px';cv.style.height=H+'px';cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);bgc=null;spr=null;return true}
function resize(){fitBoard(false)}
new ResizeObserver(resize).observe(box);

// ---- Felder finden ----
const ck=(x,y)=>x+','+y;
function taken(){const o=new Set(G.snake.map(s=>ck(s.x,s.y)));for(const f of G.foods)o.add(ck(f.x,f.y));for(const it of[G.pizza,G.chili,...G.items])if(it)o.add(ck(it.x,it.y));for(const p of G.pieces)o.add(ck(p.x,p.y));
  if(G.rival)for(const b of G.rival.body)o.add(ck(b.x,b.y));for(const w of G.wasps)o.add(ck(w.x,w.y));return o}
function freeCell(minD=0){const o=taken(),h=G.snake[0],c=[];
  for(let x=0;x<NX;x++)for(let y=0;y<NY;y++){if(o.has(ck(x,y)))continue;if(h&&minD&&Math.abs(x-h.x)+Math.abs(y-h.y)<minD)continue;c.push({x,y})}
  if(!c.length&&minD)return freeCell(0);return c[Math.floor(Math.random()*c.length)]||null}
function spawnFood(){const p=freeCell(2);if(p)G.foods.push({...p,k:Math.random()<.5?'doener':'ayran'})}
// Schach-Modus: Figuren nie direkt vor dem Kopf, nie neben Essen oder anderen Figuren
function placePiece(){const h=G.snake[0],d=G.dir,o=taken(),c=[];
  for(let x=0;x<NX;x++)for(let y=0;y<NY;y++){if(o.has(ck(x,y))||Math.abs(x-h.x)+Math.abs(y-h.y)<5)continue;
    let ahead=false;for(let k=1;k<=7;k++)if(h.x+d.x*k===x&&h.y+d.y*k===y)ahead=true;if(ahead)continue;
    if(G.foods.some(f=>Math.abs(f.x-x)+Math.abs(f.y-y)<=1)||G.pieces.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<=1))continue;c.push({x,y})}
  const p=c[Math.floor(Math.random()*c.length)];if(!p)return false;
  const r=Math.random(),k=r<.4?'pawn':r<.55?'knight':r<.7?'bishop':r<.85?'rook':r<.93?'queen':'king';
  G.pieces.push({...p,k,w:G.pieces.length%2===0,t0:time});return true}

function reset(){const y=Math.floor(NY/2);
  Object.assign(G,{snake:[{x:6,y},{x:5,y},{x:4,y},{x:3,y}],prev:null,dir:{x:1,y:0},queue:[],score:0,boost:0,foods:[],pizza:null,chili:null,pieces:[],
    parts:[],texts:[],crits:[],acc:0,flash:0,shake:0,cause:'',pizzaT:9+Math.random()*8,chiliT:11+Math.random()*8,tLeft:G.mode==='time'?90:0,
    items:[],itemT:6+Math.random()*4,eff:{magnet:0,shield:0,slow:0,double:0},rival:null,rivalT:0,wasps:[],hot:HOT_MAX,hunger:HUNGER_MAX,ch:null,chT:0,
    round:{doener:0,ayran:0,pizza:0,chili:0,len:4,rivals:0,power:0,ch:0}});
  for(let i=G.mode==='time'?2:1;i>0;i--)spawnFood();
  if(G.mode==='chess')for(let i=0;i<3;i++)placePiece();
  HOOK.hud?.()}
// schneller, je länger der Drache wird; Pizza gibt Turbo
function stepTime(){const base=Math.max(.072,.155-(G.snake.length-4)*.0019);return(G.boost>0?base*.6:base)*(G.eff.slow>0?1.4:1)}

function startGame(){reset();G.state='play';G.acc=0}
function pauseGame(){if(G.state==='play'){G.state='pause';HOOK.pause?.(true)}}
function resumeGame(){if(G.state==='pause'){G.state='play';HOOK.pause?.(false)}}
function endGame(cause){if(G.state!=='play')return;G.cause=cause;G.state='dying';G.queue=[];
  if(cause==='time'||cause==='quit'){G.dieT=.35;if(cause==='time')SFX.time()}
  else{G.dieT=.75;G.shake=.4;if(cause==='hunger')say((G.snake[0].x+.5)*S,(G.snake[0].y-.5)*S,'Verhungert!','#ea993d',1.4);if(cause==='challenge')say((G.snake[0].x+.5)*S,(G.snake[0].y-.5)*S,'Challenge verloren!','#eb4f4f',1.4);if(cause==='hot')say((G.snake[0].x+.5)*S,(G.snake[0].y-.5)*S,'Zu wenig Schärfe!','#eb4f4f',1.4);const h=G.snake[0],x=(h.x+.5)*S,y=(h.y+.5)*S;burst(x,y,'#ffffff',16);burst(x,y,'#ff3b30',14);SFX.die()}}

function burst(x,y,c,n=14){if(rm)n=Math.ceil(n/3);const k=S/22;for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(40+Math.random()*140)*k;G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5+Math.random()*.4,c})}}
function say(x,y,s,c,l=1,bub=false){G.texts.push({x:Math.min(Math.max(x,S*2.2),NX*S-S*2.2),y:Math.max(y,S*1.1),s,c,l,l0:l,bub})}
// bunte Schnipsel beim Essen
const CONF=['#ed61a4','#ecc852','#40d471','#4ea6eb','#9f6cef','#ea993d','#ffffff'];
function confetti(x,y,n=12){if(rm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=S*(2+Math.random()*4);
  G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-S*2,l:.7+Math.random()*.4,c:CONF[i%CONF.length],sh:'conf',rot:Math.random()*6,vr:(Math.random()-.5)*14})}}
// Sprechblase und Ess-Sound gibt es nur bei mythischen Skins
function eatFx(cx,cy,k){const sk=curSkin();burst(cx,cy,k==='doener'?'#e8a050':'#ffffff',10);confetti(cx,cy);
  if(sk.t==='pig'){say(cx,cy-S*.9,'Oink!','#ed61a4',1.1,true);burst(cx,cy,'#ffb3c1',10);SFX.oink()}
  else if(sk.t==='eggs'){G.crits.push({x:cx,y:cy,vx:(Math.random()<.5?-1:1)*S*(1.1+Math.random()),l:1.9,ph:Math.random()*6});say(cx,cy-S*.9,'Piep!','#e9ab35',1,true);SFX.chirp()}
  else if(sk.t==='simit'){say(cx,cy-S*.9,'Knusper!','#c9772a',1.05,true);burst(cx,cy,'#fff4d6',12);SFX.crunch()}
  else say(cx,cy-S*.2,'+1','#ecc852',.9)}

// ---- Items: Golddöner, Baklava, Magnet, Schild, Eis, Doppelte Punkte ----
const ITEMS=[['gold',22],['baklava',22],['magnet',14],['shield',16],['slow',12],['double',14]];
const ITEM_TXT={gold:'+3 Gold!',baklava:'+2 Baklava',magnet:'Magnet!',shield:'Schild!',slow:'Zeitlupe!',double:'Doppelte Punkte!'};
function spawnItem(){if(G.items.length>=2)return;let r=Math.random()*ITEMS.reduce((a,i)=>a+i[1],0),k='gold';for(const[i,w]of ITEMS){if((r-=w)<0){k=i;break}}
  const p=freeCell(3);if(p)G.items.push({...p,k,life:9})}
const mul=()=>G.eff.double>0?2:1;
function feed(n){G.hunger=Math.min(HUNGER_MAX,G.hunger+n)}
// Scharf-Challenge: X Jalapeños in Y Sekunden essen, ohne unter die Punktegrenze zu fallen
function chStart(){G.ch={t:CH_TIME,need:CH_NEED,got:0,floor:Math.max(0,G.score-10)};const h=G.snake[0];say((h.x+.5)*S,(h.y-1)*S,'Scharf-Challenge!','#eb4f4f',1.8);G.flash=.5;SFX.warn();HOOK.hud?.()}
function chGot(x,y){G.ch.got++;if(G.ch.got>=G.ch.need){G.ch=null;G.chT=55;G.round.ch++;G.score+=10;burst(x,y,'#ecc852',30);confetti(x,y,30);say(x,y-S,'Challenge geschafft! +10','#40d471',2);SFX.ach();HOOK.eat?.('challenge')}
  else{say(x,y-S*.9,`${G.ch.got}/${G.ch.need}`,'#eb4f4f',1.2);G.chiliT=Math.min(G.chiliT,1.5)}}
// Was wäre tödlich, wenn der Kopf auf h geht?
function fatal(h,grow){if(h.x<0||h.y<0||h.x>=NX||h.y>=NY)return'wall';
  if(G.pieces.some(p=>p.x===h.x&&p.y===h.y))return'piece';
  if(G.wasps.some(w=>w.x===h.x&&w.y===h.y))return'wasp';
  if(G.rival&&G.rival.body.some(b=>b.x===h.x&&b.y===h.y))return'rival';
  if((grow?G.snake:G.snake.slice(0,-1)).some(s=>s.x===h.x&&s.y===h.y))return'self';return''}
function wrapH(h){if(G.mode==='wrap'){h.x=(h.x+NX)%NX;h.y=(h.y+NY)%NY}return h}
function growAt(h){return G.foods.some(f=>f.x===h.x&&f.y===h.y)||(!!G.pizza&&G.pizza.x===h.x&&G.pizza.y===h.y)||G.items.some(i=>(i.k==='gold'||i.k==='baklava')&&i.x===h.x&&i.y===h.y)}
function step(){G.prev=G.snake.map(s=>({...s}));if(G.queue.length)G.dir=G.queue.shift();
  let d=G.dir,h=wrapH({x:G.snake[0].x+d.x,y:G.snake[0].y+d.y}),bad=fatal(h,growAt(h));
  if(bad&&G.eff.shield>0){// Schild: weicht automatisch aus, wenn es geht
    G.eff.shield=0;const hx=(G.snake[0].x+.5)*S,hy=(G.snake[0].y+.5)*S;burst(hx,hy,'#4ea6eb',18);say(hx,hy-S*.6,'Schild!','#4ea6eb',1.1);SFX.shield();G.queue=[];
    let ok=false;for(const d2 of[{x:d.y,y:-d.x},{x:-d.y,y:d.x}]){const h2=wrapH({x:G.snake[0].x+d2.x,y:G.snake[0].y+d2.y});if(!fatal(h2,growAt(h2))){G.dir=d=d2;h=h2;ok=true;break}}
    if(!ok){G.prev=null;HOOK.hud?.();return}bad=''}
  if(bad)return endGame(bad);
  const fi=G.foods.findIndex(f=>f.x===h.x&&f.y===h.y),onPizza=!!G.pizza&&G.pizza.x===h.x&&G.pizza.y===h.y,onChili=!!G.chili&&G.chili.x===h.x&&G.chili.y===h.y,ii=G.items.findIndex(i=>i.x===h.x&&i.y===h.y),grow=growAt(h);
  G.snake.unshift(h);if(!grow)G.snake.pop();
  const cx=(h.x+.5)*S,cy=(h.y+.5)*S;
  if(fi>=0){const f=G.foods.splice(fi,1)[0],n=mul();G.score+=n;G.round[f.k]++;feed(7);eatFx(cx,cy,f.k);if(n>1)say(cx,cy-S*.2,'+2','#b07aff',.9);spawnFood();HOOK.eat?.(f.k)}
  else if(onPizza){G.pizza=null;G.pizzaT=12+Math.random()*10;G.score+=5*mul();G.boost=6;feed(HUNGER_MAX);G.round.pizza++;burst(cx,cy,'#ffb020',26);burst(cx,cy,'#e33',12);say(cx,cy,`+${5*mul()} Turbo!`,'#ea993d',1.3);confetti(cx,cy,18);SFX.pizza();HOOK.eat?.('pizza')}
  else if(onChili){G.chili=null;G.chiliT=13+Math.random()*10;G.score=Math.max(0,G.score-5);G.hot=HOT_MAX;G.round.chili++;if(G.ch)chGot(cx,cy);G.flash=1;G.shake=.25;burst(cx,cy,'#ff3b30',22);burst(cx,cy,'#2f9a22',10);say(cx,cy,'−5 Scharf!','#eb4f4f',1.5);SFX.chili();HOOK.eat?.('chili')}
  if(ii>=0){const it=G.items.splice(ii,1)[0],k=it.k;G.round.power++;burst(cx,cy,(ITC[k]||['','#fff'])[1],20);confetti(cx,cy,14);
    if(k==='gold'){const n=3*mul();G.score+=n;feed(6);say(cx,cy,`+${n} Gold!`,'#ecc852',1.3);SFX.pizza();HOOK.eat?.('gold')}
    else if(k==='baklava'){const n=2*mul();G.score+=n;feed(6);say(cx,cy,`+${n} Baklava`,'#e8a840',1.2);SFX.coin();HOOK.eat?.('baklava')}
    else{G.eff[k]={magnet:8,shield:15,slow:6,double:10}[k];say(cx,cy,ITEM_TXT[k],(ITC[k]||['','#fff'])[1],1.3);SFX.power();HOOK.eat?.('power')}}
  if(G.eff.magnet>0)for(const f of G.foods){const dx=h.x-f.x,dy=h.y-f.y;if(Math.abs(dx)+Math.abs(dy)>6||Math.abs(dx)+Math.abs(dy)<=1)continue;
    const n={x:f.x+(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0),y:f.y+(Math.abs(dx)<Math.abs(dy)?Math.sign(dy):0)};if(!taken().has(ck(n.x,n.y))){f.x=n.x;f.y=n.y}}
  G.round.len=Math.max(G.round.len,G.snake.length);
  if(G.mode==='chess'){const want=Math.min(14,3+Math.floor(G.score/4));while(G.pieces.length<want&&placePiece());}
  HOOK.hud?.()}

// ---- Rivale: eine fremde Schlange, die dir das Essen wegschnappt ----
const RIVAL={t:'snake',body:'#6d4ac2',dark:'#241046',hi:'#b9a0ff',pat:'stripe',pc:'#3f2580',eye:'#ff3b30'};
function spawnRival(){const p=freeCell(9);if(!p)return;const dirs=[[1,0],[-1,0],[0,1],[0,-1]],o=taken();
  for(const[dx,dy]of dirs.sort(()=>Math.random()-.5)){const body=[0,1,2].map(i=>({x:p.x-dx*i,y:p.y-dy*i}));if(body.every(b=>b.x>=0&&b.y>=0&&b.x<NX&&b.y<NY&&(!o.has(ck(b.x,b.y))||(b.x===p.x&&b.y===p.y)))){
    G.rival={body,prev:null,dir:{x:dx,y:dy},acc:0,t0:time};say((p.x+.5)*S,(p.y-.4)*S,'Rivale!','#9f6cef',1.3);SFX.warn();return}}}
function rivalDie(won){const r=G.rival;if(!r)return;for(const b of r.body)burst((b.x+.5)*S,(b.y+.5)*S,won?'#b9a0ff':'#6d4ac2',6);
  if(won){const h=r.body[0],n=5*mul();G.score+=n;G.round.rivals++;say((h.x+.5)*S,(h.y+.5)*S,`Besiegt! +${n}`,'#40d471',1.5);confetti((h.x+.5)*S,(h.y+.5)*S,20);SFX.ach();HOOK.eat?.('rival')}
  G.rival=null;G.rivalT=won?14:8;HOOK.hud?.()}
function rivalStep(){const r=G.rival;r.prev=r.body.map(b=>({...b}));const h0=r.body[0],ps=new Set(G.snake.map(s=>ck(s.x,s.y))),own=new Set(r.body.slice(0,-1).map(b=>ck(b.x,b.y)));
  const opts=[r.dir,{x:r.dir.y,y:-r.dir.x},{x:-r.dir.y,y:r.dir.x}].map(d=>({d,h:wrapH({x:h0.x+d.x,y:h0.y+d.y})}))
    .filter(o=>o.h.x>=0&&o.h.y>=0&&o.h.x<NX&&o.h.y<NY&&!own.has(ck(o.h.x,o.h.y))&&!G.pieces.some(p=>p.x===o.h.x&&p.y===o.h.y)&&!G.wasps.some(w=>w.x===o.h.x&&w.y===o.h.y));
  if(!opts.length)return rivalDie(false);
  const tgt=G.foods.reduce((b,f)=>{const dd=Math.abs(f.x-h0.x)+Math.abs(f.y-h0.y);return!b||dd<b.dd?{f,dd}:b},null);
  let pick=opts[0];if(tgt&&Math.random()>.12){let best=1e9;for(const o of opts){const dd=Math.abs(tgt.f.x-o.h.x)+Math.abs(tgt.f.y-o.h.y)+(ps.has(ck(o.h.x,o.h.y))?50:0);if(dd<best){best=dd;pick=o}}}
  else pick=opts[Math.floor(Math.random()*opts.length)];
  if(ps.has(ck(pick.h.x,pick.h.y))){// Rivale knallt in dich: du gewinnst
    if(G.snake[0].x===pick.h.x&&G.snake[0].y===pick.h.y&&G.eff.shield<=0)return endGame('rival');return rivalDie(true)}
  r.dir=pick.d;r.body.unshift(pick.h);const fi=G.foods.findIndex(f=>f.x===pick.h.x&&f.y===pick.h.y);
  if(fi>=0){G.foods.splice(fi,1);spawnFood();say((pick.h.x+.5)*S,(pick.h.y+.3)*S,'Geklaut!','#9f6cef',1);burst((pick.h.x+.5)*S,(pick.h.y+.5)*S,'#b9a0ff',10);SFX.steal();if(r.body.length>7)r.body.pop()}else r.body.pop()}

// ---- Hornissen: fliegen hin und her, nur der Kopf ist in Gefahr ----
function spawnWasp(){const p=freeCell(7);if(!p)return;const d=[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[0,1]][Math.floor(Math.random()*6)];G.wasps.push({...p,px:p.x,py:p.y,dx:d[0],dy:d[1],acc:0,t0:time});
  say((p.x+.5)*S,(p.y-.4)*S,'Hornisse!','#eabe3d',1.2);SFX.warn()}
function waspStep(w){w.px=w.x;w.py=w.y;const blocked=(x,y)=>x<0||y<0||x>=NX||y>=NY||G.pieces.some(p=>p.x===x&&p.y===y)||G.snake.slice(1).some(s=>s.x===x&&s.y===y)||(G.rival&&G.rival.body.some(b=>b.x===x&&b.y===y))||G.wasps.some(o=>o!==w&&o.x===x&&o.y===y);
  for(let t=0;t<4;t++){const nx=w.x+w.dx,ny=w.y+w.dy;if(!blocked(nx,ny)){w.x=nx;w.y=ny;break}
    if(t===0&&blocked(w.x+w.dx,w.y))w.dx=-w.dx;else if(t===0&&blocked(w.x,w.y+w.dy))w.dy=-w.dy;else if(t===1){w.dx=-w.dx;w.dy=-w.dy}else{const d=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(Math.random()*4)];w.dx=d[0];w.dy=d[1]}}
  const h=G.snake[0];if(h.x===w.x&&h.y===w.y){if(G.eff.shield>0){G.eff.shield=0;burst((w.x+.5)*S,(w.y+.5)*S,'#4ea6eb',16);say((w.x+.5)*S,(w.y-.3)*S,'Schild!','#4ea6eb',1);SFX.shield();G.wasps.splice(G.wasps.indexOf(w),1)}else endGame('wasp')}}

// ---- Bewegung zwischen den Feldern ----
function lerpPts(){const t=Math.min(1,G.acc/stepTime()),pts=[];
  for(let i=0;i<G.snake.length;i++){const b=G.snake[i],a=(G.prev&&G.prev[i])||b,far=Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1;
    pts.push({x:((far?b.x:a.x+(b.x-a.x)*t)+.5)*S,y:((far?b.y:a.y+(b.y-a.y)*t)+.5)*S})}
  return pts}
function trails(){if(rm||!G.snake.length)return;const sk=curSkin(),pts=lerpPts(),tl=pts[pts.length-1],hd=pts[0],R=Math.random;
  if(sk.trail&&R()<.45){
    if(sk.trail==='fire')G.parts.push({x:tl.x,y:tl.y,vx:(R()-.5)*S*2.2,vy:-S*(1+R()*1.8),l:.5,c:R()<.5?'#ff8a3d':'#ffd24a'});
    else if(sk.trail==='gold')G.parts.push({x:tl.x+(R()-.5)*S*.7,y:tl.y+(R()-.5)*S*.7,vx:0,vy:-S*.6,l:.7,c:R()<.5?'#ffd24a':'#fff3b0',sh:'star'});
    else G.parts.push({x:tl.x,y:tl.y,vx:(R()-.5)*S*1.4,vy:(R()-.5)*S*1.4,l:.8,c:R()<.5?'#ffffff':'#7cf6ff',sh:'star'})}
  if(sk.t==='train'&&R()<.3)G.parts.push({x:hd.x+G.dir.x*S*.37,y:hd.y+G.dir.y*S*.37,vx:(R()-.5)*S*.6,vy:-S*(.7+R()*.6),l:1,l0:1,c:R()<.5?'#ffffff':'#e5e5ea',sh:'smoke'});
  if(G.boost>0&&R()<.5)G.parts.push({x:tl.x,y:tl.y,vx:(R()-.5)*S*2,vy:(R()-.5)*S*2,l:.4,c:R()<.5?'#ff8a3d':'#ffc94a'})}

function update(dt){time+=dt;
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.sh==='conf'){p.vy+=S*9*dt;p.vx*=.97;p.rot+=p.vr*dt}else if(p.sh!=='smoke'){p.vx*=.94;p.vy*=.94}p.l-=dt;if(p.l<=0)G.parts.splice(i,1)}
  for(let i=G.texts.length-1;i>=0;i--){const t=G.texts[i];t.y-=S*1.3*dt;t.l-=dt;if(t.l<=0)G.texts.splice(i,1)}
  for(let i=G.crits.length-1;i>=0;i--){const c=G.crits[i];c.x+=c.vx*dt;if(c.x<S*.5||c.x>NX*S-S*.5)c.vx*=-1;c.l-=dt;if(c.l<=0)G.crits.splice(i,1)}
  G.flash=Math.max(0,G.flash-dt*2.2);G.shake=Math.max(0,G.shake-dt);
  if(G.state==='dying'){G.dieT-=dt;if(G.dieT<=0){G.state='over';HOOK.over?.()}return}
  if(G.state!=='play')return;
  HOOK.tick?.(dt);
  if(G.mode==='time'){const was=Math.ceil(G.tLeft);G.tLeft-=dt;if(G.tLeft<=0){G.tLeft=0;HOOK.hud?.();return endGame('time')}if(Math.ceil(G.tLeft)!==was){HOOK.hud?.();if(G.tLeft<=5.01)SFX.tick()}}
  trails();
  if(G.boost>0){const was=Math.ceil(G.boost*10);G.boost=Math.max(0,G.boost-dt);if(Math.ceil(G.boost*10)!==was)HOOK.hud?.()}
  if(G.pizza){G.pizza.life-=dt;if(G.pizza.life<=0){G.pizza=null;G.pizzaT=10+Math.random()*10}}
  else if((G.pizzaT-=dt)<=0){const p=freeCell(3);if(p)G.pizza={...p,life:7};else G.pizzaT=3}
  if(G.chili){if(!G.chili.must)G.chili.life-=dt;if(G.chili.life<=0){G.chili=null;G.chiliT=12+Math.random()*10}}
  else if((G.chiliT-=dt)<=0){const p=freeCell(4);if(p)G.chili={...p,life:9};else G.chiliT=3}
  // Pflicht-Jalapeño: ohne Schärfe hält der Drache nicht lange durch
  {const was=Math.ceil(G.hot);G.hot-=dt;if(G.hot<=12){if(!G.chili){const p=freeCell(4);if(p)G.chili={...p,life:99,must:true}}else G.chili.must=true}
    if(Math.ceil(G.hot)!==was&&G.hot<=10&&G.hot>0)SFX.tick();if(G.hot<=0){G.hot=0;return endGame('hot')}}
  {const was=Math.ceil(G.hunger);G.hunger-=dt;if(Math.ceil(G.hunger)!==was&&G.hunger<=4&&G.hunger>0)SFX.tick();if(G.hunger<=0){G.hunger=0;return endGame('hunger')}}
  if(G.ch){const c=G.ch;c.t-=dt;if(!G.chili&&G.chiliT>1.5)G.chiliT=1.5;
    if(G.score<c.floor)return endGame('challenge');if(c.t<=0){c.t=0;return endGame('challenge')}}
  else if(G.score>=20&&(G.chT-=dt)<=0)chStart();
  for(const k in G.eff)if(G.eff[k]>0)G.eff[k]=Math.max(0,G.eff[k]-dt);
  for(let i=G.items.length-1;i>=0;i--){G.items[i].life-=dt;if(G.items[i].life<=0)G.items.splice(i,1)}
  if((G.itemT-=dt)<=0){spawnItem();G.itemT=7+Math.random()*6}
  // Gegner kommen, je besser du bist
  if(!G.rival&&G.score>=6&&(G.rivalT-=dt)<=0)spawnRival();
  const wantW=G.score>=40?3:G.score>=24?2:G.score>=12?1:0;if(G.wasps.length<wantW&&Math.random()<dt*.5)spawnWasp();
  for(const w of G.wasps){w.acc+=dt;const per=G.eff.slow>0?.5:.36;while(w.acc>=per&&G.state==='play'){w.acc-=per;waspStep(w)}}
  if(G.rival&&G.state==='play'){G.rival.acc+=dt;const per=stepTime()*1.3;while(G.rival&&G.rival.acc>=per&&G.state==='play'){G.rival.acc-=per;rivalStep()}}
  if(G.state!=='play')return;
  G.acc+=dt;const st=stepTime();while(G.acc>=st&&G.state==='play'){G.acc-=st;step()}}

// ---- Zeichnen ----
function bg(dt){const m=curMap();
  if(!bgc||bgId!==m.id){bgId=m.id;bgc=document.createElement('canvas');bgc.width=Math.round(W*dpr);bgc.height=Math.round(H*dpr);const c=bgc.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);paintBoard(c,NX,NY,S,m,M)}
  ctx.drawImage(bgc,0,0,W,H);
  ctx.save();ctx.translate(M,M);rr(0,0,NX*S,NY*S,M*.9);ctx.clip();fx(m,dt);ctx.restore()}
function drawPc(p){const age=time-p.t0,a=Math.min(1,age/.4),e=a<1?1+2.70158*Math.pow(a-1,3)+1.70158*Math.pow(a-1,2):1,cx=(p.x+.5)*S,cy=(p.y+.5)*S;
  if(age<1.3&&!rm){const k=age/1.3;ctx.strokeStyle=`rgba(255,59,48,${1-k})`;ctx.lineWidth=S*.12;ctx.beginPath();ctx.arc(cx,cy,S*(.5+k*.7),0,7);ctx.stroke()}
  ctx.save();ctx.translate(cx,cy);ctx.scale(e,e);ctx.translate(-cx,-cy);drawPiece(p.x,p.y,p.k,p.w);ctx.restore()}
function chick(x,y,s,flip){ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);
  blob(0,-s*.02,s*.34,s*.3,'#c98a00');blob(0,-s*.02,s*.3,s*.26,'#ffd23f');blob(s*.2,-s*.28,s*.2,s*.19,'#c98a00');blob(s*.2,-s*.28,s*.17,s*.16,'#ffe26a');
  blob(-s*.08,s*.02,s*.14,s*.1,'#f5b400',-.4);
  ctx.fillStyle='#ff8a00';ctx.beginPath();ctx.moveTo(s*.35,-s*.32);ctx.lineTo(s*.5,-s*.26);ctx.lineTo(s*.35,-s*.21);ctx.closePath();ctx.fill();
  blob(s*.26,-s*.32,s*.035,s*.035,'#111');
  ctx.strokeStyle='#ff8a00';ctx.lineWidth=s*.05;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-s*.06,s*.26);ctx.lineTo(-s*.08,s*.38);ctx.moveTo(s*.08,s*.26);ctx.lineTo(s*.1,s*.38);ctx.stroke();
  ctx.restore()}
function draw(dt){if(!S)return;if(!spr)makeSprites();
  ctx.clearRect(0,0,W,H);ctx.save();if(G.shake>0&&!rm){const a=G.shake*S*.6;ctx.translate((Math.random()-.5)*a,(Math.random()-.5)*a)}
  bg(dt);ctx.translate(M,M);
  for(const f of G.foods)drawFood(f,f.k);if(G.pizza)drawFood(G.pizza,'pizza');if(G.chili)drawFood(G.chili,'chili');for(const it of G.items)drawFood(it,it.k);
  if(G.rival){const r=G.rival,t=Math.min(1,r.acc/(stepTime()*1.3)),pts=r.body.map((b,i)=>{const a=(r.prev&&r.prev[i])||b,far=Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1;return{x:((far?b.x:a.x+(b.x-a.x)*t)+.5)*S,y:((far?b.y:a.y+(b.y-a.y)*t)+.5)*S}});
    const age=time-r.t0;if(age<1.2&&!rm){ctx.globalAlpha=Math.min(1,age*2)}drawSnake(pts,RIVAL,Math.atan2(r.dir.y,r.dir.x),curMap().sh,false);ctx.globalAlpha=1}
  for(const p of G.pieces)drawPc(p);
  if(G.snake.length&&!(G.state==='dying'&&G.cause!=='time'&&Math.floor(time*14)%2)){const pts=lerpPts(),h=pts[0],nk=pts[1];let ang=Math.atan2(G.dir.y,G.dir.x);
    if(nk){const d=Math.abs(h.x-nk.x)+Math.abs(h.y-nk.y);if(d>.5&&d<S*1.5)ang=Math.atan2(h.y-nk.y,h.x-nk.x)}
    drawSnake(pts,curSkin(),ang,curMap().sh,G.boost>0)}
  for(const p of G.parts){if(p.sh==='smoke'){const age=1-p.l/p.l0;ctx.globalAlpha=.55*(1-age);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,S*(.14+.32*age),0,7);ctx.fill();continue}
    const k=Math.max(0,Math.min(1,p.l*2.2));ctx.globalAlpha=k;ctx.fillStyle=p.c;
    if(p.sh==='conf'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-S*.13,-S*.07,S*.26,S*.14);ctx.restore();continue}
    if(p.sh==='star')star(p.x,p.y,S*.2*(.4+.6*k));else{ctx.beginPath();ctx.arc(p.x,p.y,S*.12*(.35+.65*k),0,7);ctx.fill()}}
  ctx.globalAlpha=1;
  for(const w of G.wasps){const t=Math.min(1,w.acc/(G.eff.slow>0?.5:.36)),x=(w.px+(w.x-w.px)*t+.5)*S,y=(w.py+(w.y-w.py)*t+.5)*S+(rm?0:Math.sin(time*6+w.t0)*S*.08);
    if(time-w.t0<1.3&&!rm){const k=(time-w.t0)/1.3;ctx.strokeStyle=`rgba(234,190,61,${1-k})`;ctx.lineWidth=S*.12;ctx.beginPath();ctx.arc(x,y,S*(.5+k*.8),0,7);ctx.stroke()}
    ctx.fillStyle='rgba(29,27,76,.25)';ctx.beginPath();ctx.ellipse(x,y+S*.4,S*.3,S*.09,0,0,7);ctx.fill();wasp(x,y,Math.atan2(w.dy,w.dx))}
  if(G.eff.shield>0&&G.snake.length){const h=lerpPts()[0],a=.35+.15*Math.sin(time*6);ctx.strokeStyle=`rgba(78,166,235,${a+.3})`;ctx.lineWidth=S*.1;ctx.beginPath();ctx.arc(h.x,h.y,S*.72,0,7);ctx.stroke();ctx.fillStyle=`rgba(78,166,235,${a*.4})`;ctx.fill()}
  for(const c of G.crits){ctx.globalAlpha=Math.min(1,c.l*1.5);chick(c.x,c.y-Math.abs(Math.sin(time*10+c.ph))*S*.35,S*.95,c.vx<0)}ctx.globalAlpha=1;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  for(const t of G.texts){const a=Math.min(1,t.l*1.6),pop=Math.min(1,(t.l0-t.l)*8);ctx.globalAlpha=a;
    if(t.bub){// Sprechblase (nur mythische Skins)
      ctx.font=`${S*.72}px "Lilita One",Nunito,system-ui,sans-serif`;const tw=ctx.measureText(t.s).width,bw=tw+S*.9,bh=S*1.15,x=Math.min(Math.max(t.x,bw/2+2),NX*S-bw/2-2);
      ctx.save();ctx.translate(x,t.y);ctx.scale(pop,pop);ctx.fillStyle='#fff';ctx.strokeStyle=INK;ctx.lineWidth=2;
      rr(-bw/2,-bh/2,bw,bh,bh/2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-S*.25,bh/2-1);ctx.lineTo(-S*.5,bh/2+S*.4);ctx.lineTo(S*.1,bh/2-1);ctx.fill();ctx.stroke();
      ctx.fillRect(-S*.3,bh/2-3,S*.45,3.5);ctx.fillStyle=t.c;ctx.fillText(t.s,0,S*.04);ctx.restore();continue}
    ctx.font=`${S*.8}px "Lilita One",Nunito,system-ui,sans-serif`;ctx.lineWidth=Math.max(3,S*.2);ctx.strokeStyle=INK;ctx.strokeText(t.s,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.s,t.x,t.y)}
  ctx.globalAlpha=1;
  // Anzeigen auf dem Brett: Schärfe-Uhr und aktive Power-Ups
  {const pad=S*.25,hh=S*.9;let x=pad,py=pad,lim=NX*S-pad-S*3.8;ctx.font=`${S*.6}px "Lilita One",Nunito,sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';
    const pill=(k,txt,warn)=>{const tw=ctx.measureText(txt).width,w2=hh*1.25+tw+S*.4;if(x+w2>lim&&x>pad){x=pad;py+=hh+S*.2;lim=NX*S-pad}ctx.fillStyle=warn?`rgba(235,79,79,${.75+.25*Math.sin(time*10)})`:'rgba(255,255,255,.92)';ctx.strokeStyle=INK;ctx.lineWidth=2;rr(x,py,w2,hh,hh/2);ctx.fill();ctx.stroke();
      if(spr[k])ctx.drawImage(spr[k].c,x-hh*.2,py-hh*.2,hh*1.4,hh*1.4);ctx.lineWidth=Math.max(2,S*.12);ctx.strokeStyle=warn?INK:'#fff';ctx.fillStyle=warn?'#fff':INK;if(warn)ctx.strokeText(txt,x+hh*1.25,py+hh/2+1);ctx.fillText(txt,x+hh*1.25,py+hh/2+1);x+=w2+S*.2};
    if(G.state==='play'||G.state==='pause'){if(G.hot<=15)pill('chili',`Iss Jalapeño! ${Math.ceil(G.hot)}`,true);
      for(const k of['shield','magnet','slow','double'])if(G.eff[k]>0)pill(k,String(Math.ceil(G.eff[k])),false);
      // Hunger-Leiste
      {const bw=S*3.6,bx=NX*S-pad-bw,low=G.hunger<=4,f=G.hunger/HUNGER_MAX;ctx.fillStyle='rgba(255,255,255,.92)';ctx.strokeStyle=INK;ctx.lineWidth=2;rr(bx,pad,bw,hh,hh/2);ctx.fill();ctx.stroke();
        const ix=bx+hh*.9,iw=bw-hh*1.15,ih=hh*.42,iy=pad+(hh-ih)/2;ctx.fillStyle='rgba(29,27,76,.15)';rr(ix,iy,iw,ih,ih/2);ctx.fill();
        ctx.fillStyle=low?`rgba(235,79,79,${.7+.3*Math.sin(time*12)})`:f<.5?'#ea993d':'#40d471';if(f>0){rr(ix,iy,Math.max(ih,iw*f),ih,ih/2);ctx.fill()}
        if(spr.doener)ctx.drawImage(spr.doener.c,bx-hh*.2,pad-hh*.2,hh*1.4,hh*1.4)}
      // Scharf-Challenge
      if(G.ch){const c=G.ch,cw=Math.min(NX*S-pad*2,S*10.5),cx0=(NX*S-cw)/2,cy0=py+hh+S*.3,ch=S*2.3,bad=G.score-c.floor<=3||c.t<=8;
        ctx.fillStyle='rgba(255,255,255,.95)';ctx.strokeStyle=bad?`rgb(${200+55*Math.sin(time*10)|0},60,60)`:'#eb4f4f';ctx.lineWidth=3;rr(cx0,cy0,cw,ch,S*.5);ctx.fill();ctx.stroke();
        ctx.textAlign='left';ctx.fillStyle='#eb4f4f';ctx.font=`${S*.62}px "Lilita One",Nunito,sans-serif`;ctx.fillText('SCHARF-CHALLENGE',cx0+S*.4,cy0+S*.55);
        ctx.textAlign='right';ctx.fillStyle=c.t<=8?'#eb4f4f':INK;ctx.fillText(`0:${String(Math.ceil(c.t)).padStart(2,'0')}`,cx0+cw-S*.4,cy0+S*.55);
        for(let i=0;i<c.need;i++){const ix=cx0+S*.4+i*S*1.1,iy=cy0+S*1.05;ctx.globalAlpha=i<c.got?1:.25;if(spr.chili)ctx.drawImage(spr.chili.c,ix-S*.15,iy-S*.15,S*1.2,S*1.2);ctx.globalAlpha=1}
        ctx.textAlign='right';ctx.fillStyle=bad?'#eb4f4f':INK;ctx.font=`${S*.5}px "Lilita One",Nunito,sans-serif`;ctx.fillText(`Punkte ${G.score} · mind. ${c.floor}`,cx0+cw-S*.4,cy0+S*1.65)}}
    ctx.textAlign='center'}
  ctx.restore();
  if(G.flash>0){ctx.fillStyle=`rgba(255,45,30,${G.flash*.3})`;ctx.fillRect(0,0,W,H)}}

// ---- Steuerung: Wischen am Handy, Pfeiltasten/WASD am PC ----
const KEYS={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
function turn(x,y){if(G.state!=='play')return;const l=G.queue.length?G.queue[G.queue.length-1]:G.dir;if(l.x===-x&&l.y===-y||l.x===x&&l.y===y)return;if(G.queue.length<3)G.queue.push({x,y})}
let swp=null;
document.addEventListener('pointerdown',e=>{lastInput=Date.now();if(G.state!=='play'||e.target.closest('button,input,a'))return;swp={x:e.clientX,y:e.clientY,id:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!swp||e.pointerId!==swp.id)return;const dx=e.clientX-swp.x,dy=e.clientY-swp.y,th=Math.max(16,Math.min(28,W*.06));
  if(Math.max(Math.abs(dx),Math.abs(dy))>th){Math.abs(dx)>Math.abs(dy)?turn(Math.sign(dx),0):turn(0,Math.sign(dy));swp.x=e.clientX;swp.y=e.clientY}},{passive:true});
for(const ev of['pointerup','pointercancel'])document.addEventListener(ev,()=>{swp=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});

function loop(now){const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;update(dt);if(box.offsetParent&&!document.hidden)draw(dt);requestAnimationFrame(loop)}
window.__hd={G,reset,startGame,step,spawnFood,placePiece,endGame,update,draw,fitBoard,spawnItem,spawnRival,spawnWasp,dims:()=>({NX,NY,S,M,W,H})};
