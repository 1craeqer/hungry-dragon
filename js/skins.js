'use strict';
// Hungriger Drache – Schlangen: jede Bauart hat ihren eigenen Zeichner
const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<S*1.5;
function tubePass(pts,rad,col,wf,dx,dy,al){ctx.globalAlpha=al;for(let i=pts.length-1;i>=1;i--){const a=pts[i],b=pts[i-1],r=rad(i);if(!near(a,b))continue;ctx.strokeStyle=typeof col==='function'?col(i):col;ctx.lineWidth=wf(r);ctx.beginPath();ctx.moveTo(a.x+dx*r,a.y+dy*r);ctx.lineTo(b.x+dx*r,b.y+dy*r);ctx.stroke()}ctx.globalAlpha=1}
// Winkel zum Vorgänger; über den Rand (Modus ohne Wände) zählt der kurze Weg
function segAng(pts,i,ang){if(i===0||!pts[i-1])return ang;let dx=pts[i-1].x-pts[i].x,dy=pts[i-1].y-pts[i].y;if(Math.abs(dx)>S*1.5)dx=-Math.sign(dx)*S;if(Math.abs(dy)>S*1.5)dy=-Math.sign(dy)*S;return Math.atan2(dy,dx)}
function kc(sk,k,i){if(sk.rainbow){const h=(i*30+time*120)%360;return k==='body'?`hsl(${h},85%,55%)`:k==='dark'?`hsl(${h},70%,22%)`:`hsl(${h},95%,80%)`}return sk[k]}
function blob(x,y,rx,ry,col,a=0){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,7);ctx.fill()}
function eyes(fx,gy,r,look=1){for(const g of[-1,1]){blob(fx,g*gy,r,r*.9,'#fff');blob(fx+r*.25*look,g*gy,r*.55,r*.55,'#111');blob(fx+r*.38*look,g*gy-r*.25,r*.2,r*.2,'#fff')}}

// klassischer chinesischer Drache (auch Kaiser-, Feuer-, Regenbogen-Drache)
function rDragon(pts,sk,ang,shc,turbo){const n=pts.length,rad=i=>S*(.46-(i/n)*.18);
  ctx.lineCap='round';ctx.lineJoin='round';
  if(shc)tubePass(pts,rad,shc,r=>r*2,.25,.85,.35);
  if(turbo)tubePass(pts,rad,'#ff7a1a',r=>r*2+S*.4,0,0,.35);
  if(sk.glow)tubePass(pts,rad,sk.glow,r=>r*2+S*(sk.emperor?.38+.1*Math.sin(time*3):.3),0,0,sk.emperor?.32:.28);
  tubePass(pts,rad,i=>kc(sk,'dark',i),r=>r*2+S*.1,0,0,1);
  tubePass(pts,rad,i=>kc(sk,'body',i),r=>r*2,0,0,1);
  tubePass(pts,rad,i=>kc(sk,'hi',i),r=>r*.7,0,-.4,.55);
  for(let i=n-1;i>=1;i--){const {x,y}=pts[i],r=rad(i);
    ctx.save();ctx.translate(x,y);ctx.rotate(segAng(pts,i,ang));
    ctx.fillStyle=sk.acc;ctx.beginPath();ctx.arc(0,0,r*.55,0,Math.PI);ctx.fill();
    ctx.strokeStyle=sk.scale;ctx.lineWidth=S*.03;ctx.beginPath();ctx.arc(-r*.1,0,r*.6,-Math.PI*.4,Math.PI*.4);ctx.stroke();
    if(i%2===0){ctx.fillStyle=sk.acc;ctx.beginPath();ctx.moveTo(-r*.35,-r*.8);ctx.lineTo(0,-r*1.35);ctx.lineTo(r*.35,-r*.8);ctx.fill()}
    if(sk.emperor&&i%3===1){const gc=i%2?'#e0115f':'#00a86b';ctx.fillStyle='#fff6d6';ctx.beginPath();ctx.moveTo(0,-r*.42);ctx.lineTo(r*.3,-r*.08);ctx.lineTo(0,r*.26);ctx.lineTo(-r*.3,-r*.08);ctx.closePath();ctx.fill();
      ctx.fillStyle=gc;ctx.beginPath();ctx.moveTo(0,-r*.34);ctx.lineTo(r*.22,-r*.08);ctx.lineTo(0,r*.18);ctx.lineTo(-r*.22,-r*.08);ctx.closePath();ctx.fill();blob(-r*.06,-r*.16,r*.06,r*.04,'#ffffffcc')}
    if(i===2||i===5){const k=Math.sin(time*10+i)*r*.3;ctx.strokeStyle=sk.acc;ctx.lineWidth=S*.08;for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-r*.6+k*g,g*r*1.3);ctx.stroke()}}
    if(i===n-1){ctx.fillStyle=sk.acc;for(let k=-1;k<=1;k++){ctx.beginPath();ctx.ellipse(-S*.4,k*S*.15,S*.22,S*.09,-k*.5,0,7);ctx.fill()}}
    ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  ctx.strokeStyle=sk.acc;ctx.lineWidth=S*.05;
  for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(S*.35,g*S*.18);ctx.quadraticCurveTo(S*.7,g*S*(.6+Math.sin(time*5)*.1),S*.25,g*S*.85);ctx.stroke()}
  ctx.fillStyle=sk.acc;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.ellipse(-S*.35,k*S*.14,S*.25,S*.09,k*.35,0,7);ctx.fill()}
  ctx.fillStyle=sk.horn;for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(-S*.1,g*S*.25);ctx.quadraticCurveTo(-S*.45,g*S*.55,-S*.55,g*S*.4);ctx.lineTo(-S*.2,g*S*.15);ctx.fill()}
  ctx.fillStyle=kc(sk,'dark',0);ctx.beginPath();ctx.ellipse(0,0,S*.56,S*.44,0,0,7);ctx.ellipse(S*.4,0,S*.29,S*.34,0,0,7);ctx.fill();
  {const hg=ctx.createRadialGradient(S*.1,-S*.15,S*.05,0,0,S*.6);hg.addColorStop(0,sk.rainbow?kc(sk,'hi',0):sk.head[0]);hg.addColorStop(1,sk.rainbow?kc(sk,'body',0):sk.head[1]);ctx.fillStyle=hg}
  ctx.beginPath();ctx.ellipse(0,0,S*.52,S*.4,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(S*.4,0,S*.25,S*.3,0,0,7);ctx.fill();
  ctx.fillStyle=sk.acc;ctx.beginPath();ctx.ellipse(S*.5,0,S*.16,S*.22,0,0,7);ctx.fill();
  ctx.fillStyle=kc(sk,'dark',0);ctx.beginPath();ctx.arc(S*.58,-S*.08,S*.035,0,7);ctx.arc(S*.58,S*.08,S*.035,0,7);ctx.fill();
  for(const g of[-1,1]){blob(S*.12,g*S*.2,S*.12,S*.1,'#fff');blob(S*.16,g*S*.2,S*.06,S*.06,'#111');blob(S*.18,g*S*.18,S*.02,S*.02,'#fff');blob(S*.08,g*S*.32,S*.14,S*.04,sk.horn,g*.3)}
  if(sk.emperor){ctx.fillStyle='#fff3b0';ctx.strokeStyle='#b07a00';ctx.lineWidth=S*.03;ctx.beginPath();ctx.moveTo(-S*.32,-S*.16);ctx.lineTo(-S*.42,-S*.3);ctx.lineTo(-S*.28,-S*.2);ctx.lineTo(-S*.28,S*.2);ctx.lineTo(-S*.42,S*.3);ctx.lineTo(-S*.32,S*.16);ctx.closePath();ctx.fill();ctx.stroke();blob(-S*.3,0,S*.06,S*.06,'#e0115f')}
  if(turbo)flames();
  ctx.restore()}
function flames(){for(let k=0;k<3;k++){ctx.fillStyle=['#ffc94a','#ff8a3d','#ff3d1f'][k];ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(S*(.85+k*.12)+Math.random()*S*.05,(Math.random()-.5)*S*.12,S*(.22-k*.05),S*(.12-k*.02),0,0,7);ctx.fill()}ctx.globalAlpha=1}

// echte Schlangen: Garten, Koralle, Kobra, Galaxie
function rSnake(pts,sk,ang,shc,turbo){const n=pts.length,rad=i=>S*(.4-Math.min(1,i/Math.max(n-1,5))*.24);
  ctx.lineCap='round';ctx.lineJoin='round';
  if(shc)tubePass(pts,rad,shc,r=>r*2,.25,.85,.3);
  if(turbo)tubePass(pts,rad,'#ff7a1a',r=>r*2+S*.4,0,0,.35);
  if(sk.glow)tubePass(pts,rad,sk.glow,r=>r*2+S*.34,0,0,.22+.08*Math.sin(time*2));
  tubePass(pts,rad,sk.dark,r=>r*2+S*.08,0,0,1);
  tubePass(pts,rad,sk.body,r=>r*2,0,0,1);
  if(sk.pat==='stripe')tubePass(pts,rad,sk.pc,r=>r*.5,0,0,.85);
  for(let i=1;i<n;i++){const p=pts[i],r=rad(i),a=segAng(pts,i,ang);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    if(sk.pat==='bands'&&i%2===1){ctx.fillStyle=sk.bands[1];rr(-r*.42,-r,r*.84,r*2,r*.2);ctx.fill();ctx.fillStyle=sk.bands[0];rr(-r*.26,-r,r*.52,r*2,r*.16);ctx.fill()}
    if(sk.pat==='diamond'){ctx.fillStyle=sk.pc;ctx.beginPath();ctx.moveTo(-r*.55,0);ctx.lineTo(0,-r*.62);ctx.lineTo(r*.55,0);ctx.lineTo(0,r*.62);ctx.closePath();ctx.fill();ctx.fillStyle=sk.hi+'aa';ctx.beginPath();ctx.moveTo(-r*.25,0);ctx.lineTo(0,-r*.28);ctx.lineTo(r*.25,0);ctx.lineTo(0,r*.28);ctx.closePath();ctx.fill()}
    if(sk.galaxy){const R=rng(i*131+7);blob((R()-.5)*r,(R()-.5)*r,r*.55,r*.45,R()<.5?'#ff4fd830':'#3fa8ff30');for(let k=0;k<3;k++){ctx.globalAlpha=.5+.5*Math.sin(time*4+i*7+k*2);blob((R()-.5)*r*1.3,(R()-.5)*r*1.3,S*.035,S*.035,k?'#ffffff':'#7cf6ff')}ctx.globalAlpha=1}
    ctx.restore()}
  tubePass(pts,rad,sk.hi,r=>r*.5,0,-.45,sk.galaxy?.25:.45);
  if(n>1){const a=pts[n-1],an=segAng(pts,n-1,ang)+Math.PI,r=rad(n-1);ctx.save();ctx.translate(a.x,a.y);ctx.rotate(an);ctx.fillStyle=sk.dark;ctx.beginPath();ctx.moveTo(0,-r-S*.04);ctx.lineTo(S*.42,0);ctx.lineTo(0,r+S*.04);ctx.fill();ctx.fillStyle=sk.body;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(S*.36,0);ctx.lineTo(0,r);ctx.fill();ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  if(sk.hood){blob(-S*.22,0,S*.44,S*.66,sk.dark);blob(-S*.22,0,S*.39,S*.6,sk.body);for(const g of[-1,1]){blob(-S*.3,g*S*.3,S*.12,S*.09,'#f7e6b5');blob(-S*.3,g*S*.3,S*.06,S*.045,'#2a1d08')}}
  const tg=(Math.sin(time*5)+1)/2;if(tg>.55){const L=S*(.2+.3*(tg-.55)/.45);ctx.strokeStyle='#e0245e';ctx.lineWidth=S*.05;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(S*.4,0);ctx.lineTo(S*.4+L,0);ctx.lineTo(S*.5+L,-S*.07);ctx.moveTo(S*.4+L,0);ctx.lineTo(S*.5+L,S*.07);ctx.stroke()}
  blob(S*.08,0,S*.5,S*.38,sk.dark);
  {const hg=ctx.createRadialGradient(S*.12,-S*.14,S*.04,S*.05,0,S*.5);hg.addColorStop(0,sk.hi);hg.addColorStop(.55,sk.body);hg.addColorStop(1,sk.body);ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(S*.08,0,S*.46,S*.34,0,0,7);ctx.fill()}
  if(sk.pat==='stripe')blob(-S*.05,0,S*.28,S*.06,sk.pc);
  if(sk.galaxy)for(let k=0;k<4;k++)blob(Math.cos(k*1.7)*S*.25,Math.sin(k*2.3)*S*.2,S*.03,S*.03,'#ffffff');
  for(const g of[-1,1]){blob(S*.2,g*S*.19,S*.1,S*.09,sk.eye);blob(S*.21,g*S*.19,S*.025,S*.075,'#111');blob(S*.23,g*S*.16,S*.02,S*.02,'#fff')}
  blob(S*.48,-S*.07,S*.025,S*.02,'#00000088');blob(S*.48,S*.07,S*.025,S*.02,'#00000088');
  if(turbo)flames();
  ctx.restore()}

// Kugeln: Regenwurm, Raupe, Marienkäfer
function rSegs(pts,sk,ang,shc,turbo){const n=pts.length,kind=sk.kind,rs=i=>S*(i===0?.47:(.43-Math.min(1,i/Math.max(n-1,6))*.12));
  if(shc){ctx.globalAlpha=.25;for(let i=n-1;i>=0;i--){const p=pts[i],r=rs(i);blob(p.x+r*.2,p.y+r*.45,r*.95,r*.8,shc)}ctx.globalAlpha=1}
  if(turbo){ctx.globalAlpha=.3;for(const p of pts)blob(p.x,p.y,S*.7,S*.7,'#ff7a1a');ctx.globalAlpha=1}
  for(let i=n-1;i>=0;i--){const p=pts[i],r=rs(i),a=segAng(pts,i,ang);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    if(kind!=='worm'&&kind!=='candy'&&i>0){const sw=rm?0:Math.sin(time*14+i*1.3)*r*.3;ctx.strokeStyle=sk.dark;ctx.lineWidth=S*.075;ctx.lineCap='round';for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(0,g*r*.6);ctx.lineTo(sw,g*r*1.15);ctx.stroke()}}
    const head=i===0,lady=kind==='lady';
    blob(0,0,r+S*.04,r+S*.04,head&&lady?'#000':sk.dark);
    const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);if(head&&lady){g.addColorStop(0,'#5a5a5a');g.addColorStop(1,'#151515')}else{g.addColorStop(0,sk.hi);g.addColorStop(.6,sk.body);g.addColorStop(1,sk.body)}ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
    if(!head){
      if(kind==='worm'){ctx.strokeStyle=sk.band;ctx.lineWidth=S*(i===Math.max(2,Math.round(n/3))?.16:.045);ctx.beginPath();ctx.arc(r*1.5,0,r*1.28,Math.PI*.82,Math.PI*1.18);ctx.stroke()}
      if(kind==='cat'){blob(0,0,r*.28,r*.28,sk.spot);ctx.strokeStyle=sk.dark+'99';ctx.lineWidth=S*.03;ctx.beginPath();ctx.moveTo(-r*.2,-r*.85);ctx.lineTo(-r*.3,-r*1.2);ctx.moveTo(r*.2,-r*.85);ctx.lineTo(r*.3,-r*1.2);ctx.stroke()}
      if(kind==='bee'){ctx.fillStyle=sk.band;rr(-r*.22,-r*.98,r*.44,r*1.96,r*.15);ctx.fill();if(i%2===1){ctx.globalAlpha=.6;for(const g2 of[-1,1])blob(-r*.2,g2*r*.95,r*.55,r*.3,'#e9f6ff',g2*.4);ctx.globalAlpha=1}}
      if(kind==='candy'){ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.clip();ctx.strokeStyle=sk.band;ctx.lineWidth=r*.3;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(k*r*.6-r,-r);ctx.lineTo(k*r*.6+r,r);ctx.stroke()}ctx.restore();if(i%3===0)for(const g2 of[-1,1]){ctx.fillStyle=sk.hi;ctx.beginPath();ctx.moveTo(0,g2*r*.9);ctx.lineTo(-r*.35,g2*r*1.35);ctx.lineTo(r*.35,g2*r*1.35);ctx.closePath();ctx.fill()}}
      if(lady){ctx.strokeStyle=sk.spot;ctx.lineWidth=S*.05;ctx.beginPath();ctx.moveTo(-r*.95,0);ctx.lineTo(r*.95,0);ctx.stroke();for(const[a2,b2]of[[-.35,-.45],[.3,-.42],[-.3,.45],[.35,.42]])blob(a2*r,b2*r,r*.17,r*.17,sk.spot)}
      blob(-r*.3,-r*.38,r*.22,r*.12,'#ffffff55',-.5)}
    ctx.restore()}
  const h=pts[0],r=rs(0);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  if(kind!=='worm'&&kind!=='candy'){ctx.strokeStyle=sk.ant;ctx.lineWidth=S*.05;ctx.lineCap='round';for(const g of[-1,1]){const wv=Math.sin(time*6+g)*S*.05;ctx.beginPath();ctx.moveTo(r*.4,g*r*.4);ctx.quadraticCurveTo(r*1.0,g*r*.5,r*1.15+wv,g*r*.95);ctx.stroke();blob(r*1.15+wv,g*r*.95,S*.07,S*.07,kind==='lady'?'#151515':sk.spot)}}
  eyes(r*.42,r*.36,r*.26);
  if(kind==='worm'){blob(r*.15,-r*.62,r*.16,r*.1,'#ff6f86aa');blob(r*.15,r*.62,r*.16,r*.1,'#ff6f86aa')}
  if(kind==='lady'){blob(-r*.2,-r*.5,r*.14,r*.14,'#ffffff');blob(-r*.2,r*.5,r*.14,r*.14,'#ffffff')}
  if(turbo)flames();
  ctx.restore()}

// Spielzeug-Eisenbahn
function rTrain(pts,sk,ang,shc,turbo){const n=pts.length,cols=[sk.body,'#e0453a','#2fa84f','#f0b429'];
  ctx.strokeStyle='#2c2c2e';ctx.lineWidth=S*.12;ctx.lineCap='round';ctx.beginPath();for(let i=n-1;i>=1;i--){if(!near(pts[i],pts[i-1]))continue;ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[i-1].x,pts[i-1].y)}ctx.stroke();
  for(let i=n-1;i>=1;i--){const p=pts[i],a=segAng(pts,i,ang),L=S*.84,Wd=S*.7;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    if(shc){ctx.globalAlpha=.3;ctx.fillStyle=shc;rr(-L/2+S*.08,-Wd/2+S*.14,L,Wd,S*.12);ctx.fill();ctx.globalAlpha=1}
    ctx.fillStyle='#1c1c1e';for(const wx of[-.28,.28])for(const g of[-1,1])ctx.fillRect(wx*L-S*.08,g*Wd*.5-(g<0?S*.07:0),S*.16,S*.07);
    const c=cols[i%4],cargo=i%4===0;
    ctx.fillStyle=mix(c,'#000000',.45);rr(-L/2,-Wd/2,L,Wd,S*.12);ctx.fill();
    const g=ctx.createLinearGradient(0,-Wd/2,0,Wd/2);g.addColorStop(0,mix(c,'#ffffff',.35));g.addColorStop(1,c);ctx.fillStyle=g;rr(-L/2+S*.04,-Wd/2+S*.04,L-S*.08,Wd-S*.08,S*.1);ctx.fill();
    if(cargo){ctx.fillStyle='#5a3a1e';rr(-L*.36,-Wd*.32,L*.72,Wd*.64,S*.05);ctx.fill();ctx.fillStyle='#c98a4a';for(const[bx,by]of[[-.18,-.08],[.12,.1],[.16,-.12]])ctx.fillRect(bx*S-S*.09,by*S-S*.09,S*.18,S*.18);ctx.strokeStyle='#8a5a2a';ctx.lineWidth=S*.02;for(const[bx,by]of[[-.18,-.08],[.12,.1],[.16,-.12]])ctx.strokeRect(bx*S-S*.09,by*S-S*.09,S*.18,S*.18)}
    else{ctx.fillStyle='#ffffff55';ctx.fillRect(-L*.36,-S*.03,L*.72,S*.06);ctx.fillStyle=mix(c,'#000000',.3);for(const vx of[-.22,.22])rr(vx*S-S*.07,-S*.16,S*.14,S*.1,S*.03),ctx.fill()}
    ctx.restore()}
  const h=pts[0],L=S*1.02,Wd=S*.74;ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  if(shc){ctx.globalAlpha=.3;ctx.fillStyle=shc;rr(-L*.5+S*.08,-Wd/2+S*.14,L,Wd,S*.14);ctx.fill();ctx.globalAlpha=1}
  ctx.fillStyle='#1c1c1e';for(const wx of[-.3,.05,.3])for(const g of[-1,1])ctx.fillRect(wx*L-S*.08,g*Wd*.5-(g<0?S*.07:0),S*.16,S*.07);
  ctx.fillStyle=sk.dark;rr(-L*.5,-Wd/2,L,Wd,S*.14);ctx.fill();
  {const g=ctx.createLinearGradient(0,-Wd/2,0,Wd/2);g.addColorStop(0,sk.hi);g.addColorStop(1,sk.body);ctx.fillStyle=g;rr(-L*.5+S*.04,-Wd/2+S*.04,L*.55,Wd-S*.08,S*.1);ctx.fill()}
  {const g=ctx.createLinearGradient(0,-Wd*.38,0,Wd*.38);g.addColorStop(0,'#5a5a62');g.addColorStop(.5,'#2c2c30');g.addColorStop(1,'#101012');ctx.fillStyle=g;rr(-L*.02,-Wd*.36,L*.5,Wd*.72,Wd*.36);ctx.fill()}
  ctx.strokeStyle=sk.acc;ctx.lineWidth=S*.04;for(const bx of[.1,.28])ctx.beginPath(),ctx.moveTo(bx*L,-Wd*.34),ctx.lineTo(bx*L,Wd*.34),ctx.stroke();
  blob(L*.36,0,S*.11,S*.11,'#3a3a3e');blob(L*.36,0,S*.07,S*.07,'#0a0a0a');blob(L*.12,0,S*.08,S*.08,sk.acc);
  ctx.fillStyle='#ff3b30';ctx.beginPath();ctx.moveTo(L*.48,-Wd*.42);ctx.lineTo(L*.64,0);ctx.lineTo(L*.48,Wd*.42);ctx.closePath();ctx.fill();
  blob(L*.5,0,S*.06,S*.06,'#fff6b0');ctx.globalAlpha=.25+.1*Math.sin(time*6);ctx.fillStyle='#fff6b0';ctx.beginPath();ctx.moveTo(L*.52,0);ctx.lineTo(L*1.25,-S*.35);ctx.lineTo(L*1.25,S*.35);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle=mix(sk.body,'#ffffff',.55);rr(-L*.46,-Wd*.3,L*.3,Wd*.6,S*.06);ctx.fill();ctx.fillStyle='#7fd3ff';ctx.fillRect(-L*.42,-Wd*.24,L*.08,Wd*.16);ctx.fillRect(-L*.42,Wd*.08,L*.08,Wd*.16);
  ctx.restore()}

// Neonröhre
function rNeon(pts,sk,ang,shc,turbo){const n=pts.length,rad=i=>S*(.36-Math.min(1,i/Math.max(n-1,6))*.12),col=i=>mix(sk.c1,sk.c2,i/Math.max(1,n-1)),fl=Math.random()<.03?.45:1;
  ctx.lineCap='round';ctx.lineJoin='round';
  if(shc)tubePass(pts,rad,'#00000033',r=>r*1.8,.2,.6,1);
  tubePass(pts,rad,col,r=>r*2+S*.55,0,0,.12*fl);tubePass(pts,rad,col,r=>r*2+S*.22,0,0,.28*fl);
  if(turbo)tubePass(pts,rad,'#ff7a1a',r=>r*2+S*.4,0,0,.35);
  tubePass(pts,rad,col,r=>r*1.35,0,0,1);tubePass(pts,rad,'#ffffff',r=>r*.42,0,0,.9);
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);const c0=col(0);
  ctx.globalAlpha=.25*fl;blob(0,0,S*.75,S*.62,c0);ctx.globalAlpha=1;
  ctx.strokeStyle=c0;ctx.lineWidth=S*.16;ctx.beginPath();ctx.moveTo(S*.48,0);ctx.lineTo(-S*.22,-S*.36);ctx.lineTo(-S*.22,S*.36);ctx.closePath();ctx.stroke();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=S*.05;ctx.stroke();
  blob(S*.02,-S*.12,S*.06,S*.06,'#ffffff');blob(S*.02,S*.12,S*.06,S*.06,'#ffffff');
  ctx.restore()}

// Roboter mit Lauflicht
function rRobot(pts,sk,ang,shc,turbo){const n=pts.length;ctx.lineCap='round';
  if(shc)tubePass(pts,()=>S*.36,shc,r=>r*2,.25,.85,.3);
  if(turbo)tubePass(pts,()=>S*.36,'#ff7a1a',r=>r*2+S*.4,0,0,.35);
  tubePass(pts,()=>S*.14,sk.dark,r=>r*2,0,0,1);
  for(let i=n-1;i>=1;i--){const p=pts[i],a=segAng(pts,i,ang),q=S*(.76-Math.min(1,i/Math.max(n-1,6))*.12);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    ctx.fillStyle=sk.dark;rr(-q/2-S*.03,-q/2-S*.03,q+S*.06,q+S*.06,S*.14);ctx.fill();
    const g=ctx.createLinearGradient(-q/2,-q/2,q/2,q/2);g.addColorStop(0,sk.hi);g.addColorStop(.5,sk.body);g.addColorStop(1,mix(sk.body,'#000000',.25));ctx.fillStyle=g;rr(-q/2,-q/2,q,q,S*.12);ctx.fill();
    for(const[bx,by]of[[-1,-1],[1,-1],[1,1],[-1,1]])blob(bx*q*.32,by*q*.32,S*.04,S*.04,sk.dark);
    const on=(Math.sin(time*8-i*.9)+1)/2;ctx.globalAlpha=.25+.75*on;ctx.fillStyle=sk.acc;rr(-q*.12,-q*.3,q*.24,q*.6,S*.05);ctx.fill();ctx.globalAlpha=.25*on;blob(0,0,q*.42,q*.42,sk.acc);ctx.globalAlpha=1;
    if(i===n-1){ctx.fillStyle=sk.dark;rr(-q*.75,-q*.25,q*.3,q*.5,S*.05);ctx.fill();if(!rm){ctx.globalAlpha=.8;blob(-q*.9-Math.random()*S*.08,0,S*.18,S*.1,'#7cf6ff');blob(-q*.85,0,S*.1,S*.06,'#ffffff');ctx.globalAlpha=1}}
    ctx.restore()}
  const h=pts[0],q=S*.92;ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  ctx.strokeStyle=sk.dark;ctx.lineWidth=S*.05;ctx.beginPath();ctx.moveTo(-q*.3,0);ctx.lineTo(-q*.62,-q*.22);ctx.stroke();blob(-q*.62,-q*.22,S*.07,S*.07,Math.floor(time*2)%2?sk.led:'#30d158');
  ctx.fillStyle=sk.dark;rr(-q/2-S*.03,-q*.45-S*.03,q+S*.06,q*.9+S*.06,S*.18);ctx.fill();
  {const g=ctx.createLinearGradient(-q/2,-q/2,q/2,q/2);g.addColorStop(0,sk.hi);g.addColorStop(1,sk.body);ctx.fillStyle=g;rr(-q/2,-q*.45,q,q*.9,S*.16);ctx.fill()}
  ctx.fillStyle='#14181f';rr(q*.12,-q*.36,q*.3,q*.72,S*.08);ctx.fill();
  const sy=Math.sin(time*3)*q*.24;ctx.globalAlpha=.35;blob(q*.27,sy,S*.16,S*.12,sk.led);ctx.globalAlpha=1;blob(q*.27,sy,S*.07,S*.07,sk.led);blob(q*.27,sy,S*.03,S*.03,'#fff');
  for(const g of[-1,1])blob(-q*.18,g*q*.28,S*.05,S*.05,sk.dark);
  if(turbo)flames();
  ctx.restore()}

// Phönix aus Feuerfedern
function rPhoenix(pts,sk,ang,shc,turbo){const n=pts.length,rad=i=>S*(.4-Math.min(1,i/Math.max(n-1,6))*.18),fc=['#ff3b1f','#ff8a1a','#ffd23f'];
  ctx.lineCap='round';ctx.lineJoin='round';
  if(shc)tubePass(pts,rad,shc,r=>r*2,.25,.85,.3);
  tubePass(pts,rad,'#ff7a00',r=>r*2+S*(.42+.12*Math.sin(time*4)),0,0,.25);
  if(turbo)tubePass(pts,rad,'#ffd23f',r=>r*2+S*.5,0,0,.3);
  for(let i=n-1;i>=1;i--){const p=pts[i],r=rad(i),a=segAng(pts,i,ang);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    for(const g of[-1,1]){const fl=rm?0:Math.sin(time*9+i+g)*.15;ctx.fillStyle=fc[(i+(g>0?1:0))%3];ctx.beginPath();ctx.moveTo(r*.3,g*r*.4);ctx.quadraticCurveTo(-r*.2,g*r*(1.5+fl),-r*1.2,g*r*(1.1+fl));ctx.quadraticCurveTo(-r*.4,g*r*.5,r*.3,g*r*.4);ctx.fill()}
    ctx.restore()}
  tubePass(pts,rad,'#8a1a00',r=>r*2+S*.08,0,0,1);tubePass(pts,rad,'#ff6a00',r=>r*2,0,0,1);tubePass(pts,rad,'#ffd86b',r=>r*.8,0,-.3,.8);
  if(n>1){const a=pts[n-1],an=segAng(pts,n-1,ang)+Math.PI;ctx.save();ctx.translate(a.x,a.y);ctx.rotate(an);
    for(let k=-1;k<=1;k++){const wv=rm?0:Math.sin(time*7+k*1.3)*S*.18;const g=ctx.createLinearGradient(0,0,S*1.3,0);g.addColorStop(0,'#ff6a00');g.addColorStop(.6,'#ffd23f');g.addColorStop(1,'#ffd23f00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,k*S*.1-S*.1);ctx.quadraticCurveTo(S*.7,k*S*.45+wv,S*1.3,k*S*.55+wv);ctx.quadraticCurveTo(S*.6,k*S*.25+wv,0,k*S*.1+S*.1);ctx.fill()}ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  const wf=rm?.6:.6+Math.sin(time*8)*.4;for(const g of[-1,1]){const wg=ctx.createLinearGradient(0,0,0,g*S*1.2);wg.addColorStop(0,'#ff6a00');wg.addColorStop(1,'#ffd23f');ctx.fillStyle=wg;ctx.beginPath();ctx.moveTo(-S*.2,g*S*.25);ctx.quadraticCurveTo(-S*.4,g*S*(.6+.5*wf),-S*.9,g*S*(.5+.6*wf));ctx.quadraticCurveTo(-S*.55,g*S*.45,-S*.6,g*S*.2);ctx.closePath();ctx.fill()}
  for(let k=-1;k<=1;k++){const wv=rm?0:Math.sin(time*6+k)*S*.06;ctx.fillStyle=fc[k+1];ctx.beginPath();ctx.moveTo(-S*.15,k*S*.08);ctx.quadraticCurveTo(-S*.55,k*S*.25+wv,-S*.7,k*S*.2+wv-S*.1);ctx.quadraticCurveTo(-S*.4,k*S*.1,-S*.15,k*S*.08+S*.06);ctx.fill()}
  blob(0,0,S*.42,S*.36,'#8a1a00');{const g=ctx.createRadialGradient(S*.1,-S*.1,S*.04,0,0,S*.4);g.addColorStop(0,'#ffe28a');g.addColorStop(1,'#ff6a00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S*.38,S*.32,0,0,7);ctx.fill()}
  ctx.fillStyle='#ffd23f';ctx.strokeStyle='#8a4a00';ctx.lineWidth=S*.03;ctx.beginPath();ctx.moveTo(S*.3,-S*.12);ctx.lineTo(S*.62,0);ctx.lineTo(S*.3,S*.12);ctx.closePath();ctx.fill();ctx.stroke();
  for(const g of[-1,1]){blob(S*.12,g*S*.16,S*.08,S*.07,'#fff');blob(S*.15,g*S*.16,S*.045,S*.045,'#111');ctx.strokeStyle='#8a1a00';ctx.lineWidth=S*.035;ctx.beginPath();ctx.moveTo(S*.02,g*S*.24);ctx.lineTo(S*.22,g*S*.1);ctx.stroke()}
  ctx.restore()}

// Skelett-Drache mit grün leuchtenden Augen
function rBones(pts,sk,ang,shc,turbo){const n=pts.length,bone='#efe9d2',ol='#3a382e';ctx.lineCap='round';ctx.lineJoin='round';
  if(shc)tubePass(pts,()=>S*.3,shc,r=>r*2,.25,.85,.25);
  tubePass(pts,()=>S*.3,sk.glow,r=>r*2+S*.2,0,0,.12+.06*Math.sin(time*3));
  if(turbo)tubePass(pts,()=>S*.3,'#ff7a1a',r=>r*2+S*.4,0,0,.35);
  for(let i=1;i<n-2;i++){const p=pts[i],a=segAng(pts,i,ang),k=1-Math.min(1,i/Math.max(n,8))*.5;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(S*.05,g*S*.06);ctx.quadraticCurveTo(S*.12,g*S*.34*k,-S*.14,g*S*.46*k);ctx.strokeStyle=ol;ctx.lineWidth=S*.11;ctx.stroke();ctx.strokeStyle=bone;ctx.lineWidth=S*.06;ctx.stroke()}ctx.restore()}
  tubePass(pts,()=>S*.06,ol,r=>r*2+S*.06,0,0,1);tubePass(pts,()=>S*.06,bone,r=>r*2,0,0,1);
  for(let i=1;i<n;i++){const p=pts[i],a=segAng(pts,i,ang);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.fillStyle=ol;rr(-S*.11,-S*.17,S*.22,S*.34,S*.07);ctx.fill();ctx.fillStyle=bone;rr(-S*.08,-S*.14,S*.16,S*.28,S*.05);ctx.fill();
    if(i===n-1){ctx.fillStyle=ol;ctx.beginPath();ctx.moveTo(-S*.1,-S*.12);ctx.lineTo(-S*.5,0);ctx.lineTo(-S*.1,S*.12);ctx.fill();ctx.fillStyle=bone;ctx.beginPath();ctx.moveTo(-S*.1,-S*.08);ctx.lineTo(-S*.43,0);ctx.lineTo(-S*.1,S*.08);ctx.fill()}ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  for(const g of[-1,1]){ctx.beginPath();ctx.moveTo(-S*.1,g*S*.2);ctx.quadraticCurveTo(-S*.45,g*S*.5,-S*.7,g*S*.32);ctx.strokeStyle=ol;ctx.lineWidth=S*.13;ctx.stroke();ctx.strokeStyle=bone;ctx.lineWidth=S*.07;ctx.stroke()}
  blob(0,0,S*.47,S*.39,ol);blob(S*.34,0,S*.27,S*.25,ol);
  {const g=ctx.createRadialGradient(S*.05,-S*.12,S*.04,0,0,S*.45);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9d0b0');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S*.43,S*.35,0,0,7);ctx.ellipse(S*.34,0,S*.23,S*.21,0,0,7);ctx.fill()}
  const gl=.6+.4*Math.sin(time*4);for(const g of[-1,1]){blob(S*.08,g*S*.16,S*.12,S*.1,'#1a1a14');ctx.globalAlpha=gl*.5;blob(S*.1,g*S*.16,S*.13,S*.11,sk.glow);ctx.globalAlpha=1;blob(S*.1,g*S*.16,S*.045,S*.045,sk.glow)}
  blob(S*.4,-S*.05,S*.03,S*.045,'#1a1a14');blob(S*.4,S*.05,S*.03,S*.045,'#1a1a14');
  ctx.fillStyle='#fff';ctx.strokeStyle=ol;ctx.lineWidth=S*.02;for(let k=-2;k<=2;k++){ctx.fillRect(S*.52,k*S*.065-S*.025,S*.06,S*.05);ctx.strokeRect(S*.52,k*S*.065-S*.025,S*.06,S*.05)}
  if(turbo)flames();
  ctx.restore()}

// mythisch: Eierkette – vorne schaut ein Küken heraus
function eggPath(L,Wd){ctx.beginPath();ctx.moveTo(L*.5,0);ctx.bezierCurveTo(L*.5,Wd*.42,L*.05,Wd*.52,-L*.18,Wd*.5);ctx.bezierCurveTo(-L*.5,Wd*.46,-L*.5,-Wd*.46,-L*.18,-Wd*.5);ctx.bezierCurveTo(L*.05,-Wd*.52,L*.5,-Wd*.42,L*.5,0);ctx.closePath()}
function rEggs(pts,sk,ang,shc,turbo){const n=pts.length,cols=[['#fffdf6','#e6dcc3'],['#f6e3c3','#d6b986'],['#e8b985','#b88450'],['#fffaf0','#e2d6b8']];
  if(turbo){ctx.globalAlpha=.3;for(const p of pts)blob(p.x,p.y,S*.7,S*.7,'#ff7a1a');ctx.globalAlpha=1}
  for(let i=n-1;i>=1;i--){const p=pts[i],a=segAng(pts,i,ang),wob=rm?0:Math.sin(time*7+i*.8)*.14,L=S*.86,Wd=S*.66;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a+wob);
    if(shc){ctx.globalAlpha=.25;ctx.save();ctx.translate(S*.08,S*.16);eggPath(L,Wd);ctx.fillStyle=shc;ctx.fill();ctx.restore();ctx.globalAlpha=1}
    const[c1,c2]=cols[i%4];eggPath(L+S*.06,Wd+S*.06);ctx.fillStyle='#7a6448';ctx.fill();
    const g=ctx.createRadialGradient(-L*.05,-Wd*.2,S*.04,0,0,L*.55);g.addColorStop(0,'#ffffff');g.addColorStop(.35,c1);g.addColorStop(1,c2);eggPath(L,Wd);ctx.fillStyle=g;ctx.fill();
    if(i%4===3){const R=rng(i*17+3);for(let k=0;k<6;k++)blob((R()-.5)*L*.6,(R()-.5)*Wd*.6,S*.03,S*.025,'#a0784a')}
    blob(-L*.08,-Wd*.22,L*.14,Wd*.07,'#ffffffcc',-.2);ctx.restore()}
  const h=pts[0],L=S*1.02,Wd=S*.8;ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  eggPath(L+S*.06,Wd+S*.06);ctx.fillStyle='#7a6448';ctx.fill();
  {const g=ctx.createRadialGradient(-L*.1,-Wd*.2,S*.04,0,0,L*.6);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e6dcc3');eggPath(L,Wd);ctx.fillStyle=g;ctx.fill()}
  ctx.save();eggPath(L,Wd);ctx.clip();ctx.fillStyle='#3a2a1a';ctx.beginPath();ctx.moveTo(L*.08,-Wd*.6);for(let k=0;k<=8;k++)ctx.lineTo(L*.08+(k%2?S*.09:0),-Wd*.6+k*Wd*1.2/8);ctx.lineTo(L,Wd*.6);ctx.lineTo(L,-Wd*.6);ctx.fill();ctx.restore();
  blob(L*.24,0,S*.3,S*.28,'#ffd23f');blob(L*.2,-S*.1,S*.1,S*.07,'#fff3a0');
  ctx.fillStyle='#ff8a00';ctx.beginPath();ctx.moveTo(L*.24+S*.24,-S*.07);ctx.lineTo(L*.24+S*.42,0);ctx.lineTo(L*.24+S*.24,S*.07);ctx.closePath();ctx.fill();
  for(const g of[-1,1]){blob(L*.24+S*.1,g*S*.12,S*.05,S*.05,'#111');blob(L*.24+S*.11,g*S*.12-S*.02,S*.018,S*.018,'#fff')}
  ctx.fillStyle='#ffd23f';for(const k of[-1,0,1]){ctx.beginPath();ctx.ellipse(L*.24-S*.24,k*S*.06,S*.08,S*.03,k*.6,0,7);ctx.fill()}
  ctx.restore()}

// mythisch: Glücksschwein als Tausendfüßler mit Ringelschwanz
function rPig(pts,sk,ang,shc,turbo){const n=pts.length,pink='#ffb3c1',dark='#d9748a',hi='#ffe0e6',hoof='#7a3a48';
  if(turbo){ctx.globalAlpha=.3;for(const p of pts)blob(p.x,p.y,S*.7,S*.7,'#ff7a1a');ctx.globalAlpha=1}
  for(let i=n-1;i>=1;i--){const p=pts[i],a=segAng(pts,i,ang);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    const sw=rm?0:Math.sin(time*16+i*1.4);ctx.lineCap='round';
    for(const g of[-1,1])for(const lx of[-.17,.17]){const ph=sw*(lx>0?1:-1)*g*S*.13;ctx.strokeStyle=dark;ctx.lineWidth=S*.09;ctx.beginPath();ctx.moveTo(lx*S,g*S*.26);ctx.lineTo(lx*S+ph,g*S*.5);ctx.stroke();blob(lx*S+ph,g*S*.52,S*.05,S*.05,hoof)}
    if(shc){ctx.globalAlpha=.25;blob(S*.06,S*.12,S*.5,S*.4,shc);ctx.globalAlpha=1}
    blob(0,0,S*.5,S*.4,dark);const g=ctx.createRadialGradient(-S*.12,-S*.14,S*.04,0,0,S*.5);g.addColorStop(0,hi);g.addColorStop(.6,pink);g.addColorStop(1,'#f59aac');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S*.46,S*.36,0,0,7);ctx.fill();
    if(i%3===0)blob(S*.08,S*.08,S*.09,S*.07,'#e98aa0');
    if(i===n-1){ctx.strokeStyle=dark;ctx.lineWidth=S*.07;ctx.beginPath();for(let t=0;t<=Math.PI*3.2;t+=.25){const rr2=S*(.04+.035*t/Math.PI),tw=rm?0:Math.sin(time*5)*.4;ctx.lineTo(-S*.5-S*.12+Math.cos(t+tw)*rr2,Math.sin(t+tw)*rr2)}ctx.stroke()}
    ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  for(const g of[-1,1]){const fl=rm?0:Math.sin(time*6)*.15;ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(-S*.15,g*S*.22);ctx.lineTo(-S*.5,g*S*(.55+fl));ctx.lineTo(-S*.05,g*S*.42);ctx.closePath();ctx.fill();ctx.fillStyle='#ff9fb2';ctx.beginPath();ctx.moveTo(-S*.15,g*S*.27);ctx.lineTo(-S*.4,g*S*(.5+fl));ctx.lineTo(-S*.1,g*S*.4);ctx.closePath();ctx.fill()}
  blob(0,0,S*.54,S*.47,dark);{const g=ctx.createRadialGradient(-S*.1,-S*.15,S*.05,0,0,S*.52);g.addColorStop(0,hi);g.addColorStop(.6,pink);g.addColorStop(1,'#f59aac');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S*.5,S*.43,0,0,7);ctx.fill()}
  blob(S*.4,0,S*.17,S*.22,'#e9768e');blob(S*.4,0,S*.14,S*.19,'#ff9fb2');blob(S*.42,-S*.07,S*.035,S*.05,'#8a3a4e');blob(S*.42,S*.07,S*.035,S*.05,'#8a3a4e');
  for(const g of[-1,1]){blob(S*.14,g*S*.2,S*.06,S*.06,'#1c1c1e');blob(S*.155,g*S*.2-S*.02,S*.02,S*.02,'#fff');blob(S*.2,g*S*.33,S*.08,S*.05,'#ff8fa699')}
  if(turbo)flames();
  ctx.restore()}

// mythisch: Simit-Kette – knusprige Sesamringe, vorne ein Simit mit Gesicht
function simitRing(R0,shc,seed,face){const ri=R0*.42;
  if(shc){ctx.globalAlpha=.25;blob(S*.07,S*.14,R0,R0*.92,shc);ctx.globalAlpha=1}
  ctx.fillStyle='#5a2e0e';ctx.beginPath();ctx.arc(0,0,R0+S*.035,0,7);ctx.arc(0,0,ri-S*.03,0,7,true);ctx.fill('evenodd');
  const g=ctx.createRadialGradient(-R0*.3,-R0*.35,R0*.1,0,0,R0);g.addColorStop(0,'#f2b25c');g.addColorStop(.6,'#c9772a');g.addColorStop(1,'#9a5418');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R0,0,7);ctx.arc(0,0,ri,0,7,true);ctx.fill('evenodd');
  ctx.strokeStyle='#7a3f12';ctx.lineWidth=S*.03;for(let k=0;k<5;k++){const a=k*1.26+.3;ctx.beginPath();ctx.arc(0,0,(R0+ri)/2,a,a+.5);ctx.stroke()}
  const Rr=rng(seed);for(let k=0;k<14;k++){const a=Rr()*6.28,d=ri+(R0-ri)*(.2+Rr()*.6);ctx.fillStyle=k%3?'#fff4d6':'#e8d2a0';ctx.beginPath();ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d,S*.04,S*.022,a+Rr(),0,7);ctx.fill()}
  blob(-R0*.35,-R0*.55,R0*.22,R0*.08,'#ffffff55',-.5);
  if(face){for(const g2 of[-1,1]){blob(R0*.66,g2*R0*.38,S*.13,S*.13,'#3a1a06');blob(R0*.66,g2*R0*.38,S*.11,S*.11,'#fff');blob(R0*.72,g2*R0*.38,S*.06,S*.06,'#111');blob(R0*.74,g2*R0*.38-S*.025,S*.022,S*.022,'#fff')}
    blob(R0*.25,-R0*.72,S*.06,S*.035,'#ff8fa699');blob(R0*.25,R0*.72,S*.06,S*.035,'#ff8fa699')}}
function rSimit(pts,sk,ang,shc,turbo){const n=pts.length;
  if(turbo){ctx.globalAlpha=.3;for(const p of pts)blob(p.x,p.y,S*.7,S*.7,'#ff7a1a');ctx.globalAlpha=1}
  for(let i=n-1;i>=1;i--){const p=pts[i],a=segAng(pts,i,ang)+(rm?0:Math.sin(time*3+i)*.3);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a+i*.7);simitRing(S*.44,shc,i*31+5,false);ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);simitRing(S*.56,shc,99,true);if(turbo)flames();ctx.restore()}

// Lichterkette: Kabel mit bunten, leuchtenden Birnen
function rLights(pts,sk,ang,shc,turbo){const n=pts.length,cols=['#ff4f6a','#ffd23f','#3fe08a','#3fb0ff','#c27bff'];
  ctx.lineCap='round';ctx.lineJoin='round';
  if(turbo)tubePass(pts,()=>S*.3,'#ff7a1a',r=>r*2+S*.4,0,0,.3);
  ctx.strokeStyle='#1f3a2a';ctx.lineWidth=S*.09;ctx.beginPath();for(let i=n-1;i>=1;i--){if(!near(pts[i],pts[i-1]))continue;const a=pts[i],b=pts[i-1];ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+S*.12,(a.y+b.y)/2+S*.12,b.x,b.y)}ctx.stroke();
  for(let i=n-1;i>=1;i--){const p=pts[i],c=cols[i%5],on=.65+.35*Math.sin(time*4+i*1.7),a=segAng(pts,i,ang)+Math.PI/2*(i%2?1:-1);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
    ctx.globalAlpha=.35*on;blob(S*.2,0,S*.5,S*.5,c);ctx.globalAlpha=1;
    ctx.fillStyle='#4a5a50';rr(-S*.08,-S*.1,S*.16,S*.2,S*.03);ctx.fill();
    ctx.fillStyle=mix(c,'#000000',.35);ctx.beginPath();ctx.ellipse(S*.25,0,S*.22,S*.15,0,0,7);ctx.fill();
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(S*.25,0,S*.19,S*.12,0,0,7);ctx.fill();
    ctx.globalAlpha=on;blob(S*.22,-S*.04,S*.08,S*.04,'#ffffffcc');ctx.globalAlpha=1;ctx.restore()}
  const h=pts[0];ctx.save();ctx.translate(h.x,h.y);ctx.rotate(ang);
  ctx.globalAlpha=.3+.1*Math.sin(time*3);blob(0,0,S*.75,S*.75,'#fff3a0');ctx.globalAlpha=1;
  blob(0,0,S*.48,S*.42,'#1f3a2a');{const g=ctx.createRadialGradient(-S*.1,-S*.12,S*.04,0,0,S*.46);g.addColorStop(0,'#fffbe0');g.addColorStop(.6,'#ffe066');g.addColorStop(1,'#f0b429');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,S*.44,S*.38,0,0,7);ctx.fill()}
  ctx.fillStyle='#4a5a50';rr(-S*.5,-S*.18,S*.16,S*.36,S*.04);ctx.fill();
  for(const g of[-1,1]){blob(S*.14,g*S*.16,S*.09,S*.09,'#fff');blob(S*.17,g*S*.16,S*.05,S*.05,'#111');blob(S*.19,g*S*.14,S*.018,S*.018,'#fff')}
  ctx.strokeStyle='#7a4a00';ctx.lineWidth=S*.035;ctx.beginPath();ctx.arc(S*.24,0,S*.1,-1,1);ctx.stroke();
  if(turbo)flames();ctx.restore()}
const RENDER={dragon:rDragon,snake:rSnake,segs:rSegs,train:rTrain,neon:rNeon,robot:rRobot,phoenix:rPhoenix,bones:rBones,eggs:rEggs,pig:rPig,simit:rSimit,lights:rLights};
function drawSnake(pts,sk,ang,shc,turbo){ctx.save();(RENDER[sk.t]||rDragon)(pts,sk,ang,shc,turbo);ctx.restore()}

// Vorschaubilder für Sammlung und Box
const PREV=[[3.6,1.8],[2.8,2.15],[2,2.5],[1.3,2.3],[.8,1.7]];
function setupCanvas(cnv,css){cnv.width=cnv.height=Math.round(css*dpr);const c=cnv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return c}
function skinPreview(cnv,sk,locked,css=120){const c=setupCanvas(cnv,css),s=css/4.6,P=PREV.map(([a,b])=>({x:a*s,y:b*s}));
  const q=css/4;for(let x=0;x<4;x++)for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?'#eceef2':'#f8f9fb';c.fillRect(x*q,y*q,q,q)}
  const off=document.createElement('canvas');const oc=setupCanvas(off,css);
  withCtx(oc,()=>drawSnake(P,sk,Math.atan2(P[0].y-P[1].y,P[0].x-P[1].x),locked?null:'#00000055',false),s);
  if(locked){oc.globalCompositeOperation='source-in';oc.fillStyle='#1c1c1e';oc.fillRect(0,0,css,css)}
  c.drawImage(off,0,0,css,css)}
function mapPreview(cnv,m,locked,css=120){const c=setupCanvas(cnv,css);paintBoard(c,5,5,css/5,m,0);if(locked){c.fillStyle='rgba(18,18,20,.86)';c.fillRect(0,0,css,css)}}
