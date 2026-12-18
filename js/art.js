'use strict';
// Hungriger Drache – Zeichnen: Bretter, Maps, Effekte, Essen, Schachfiguren
let NX=14,NY=20;const INK='#1d1b4c';
let ctx=null,S=0,M=0,W=0,H=0,dpr=1,time=0,spr=null,bgc=null,bgId='';
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function withCtx(c,fn,s){const oc=ctx,os=S;ctx=c;if(s)S=s;try{fn()}finally{ctx=oc;S=os}}
function rng(seed){let r=seed%233280;return()=>(r=(r*9301+49297)%233280)/233280}
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
function rrc(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function rr(x,y,w,h,r){rrc(ctx,x,y,w,h,r)}

// ---- Muster in den Feldern ----
function flower(c,x,y,r,col){c.fillStyle=col;for(let p=0;p<5;p++){const a=p*1.2566;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.75,0,7);c.fill()}c.fillStyle='#f5b400';c.beginPath();c.arc(x,y,r*.6,0,7);c.fill()}
function blossom(c,x,y,r){c.fillStyle='#ffb7cc';for(let p=0;p<5;p++){const a=p*1.2566-1.57;c.beginPath();c.ellipse(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,r*.38,a,0,7);c.fill()}c.fillStyle='#e0557a';c.beginPath();c.arc(x,y,r*.28,0,7);c.fill()}
function petal(c,x,y,r,rot,col){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.moveTo(0,r);c.bezierCurveTo(r*1.1,r*.2,r*.7,-r*.9,0,-r*.45);c.bezierCurveTo(-r*.7,-r*.9,-r*1.1,r*.2,0,r);c.fill();c.restore()}
function flakeIcon(c,x,y,r,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,mx=x+Math.cos(a)*r*.55,my=y+Math.sin(a)*r*.55;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);for(const d of[.6,-.6]){c.moveTo(mx,my);c.lineTo(mx+Math.cos(a+d)*r*.3,my+Math.sin(a+d)*r*.3)}}c.stroke()}
function starfish(c,x,y,r,rot){c.fillStyle='#ff8a4a';c.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,q=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
function tex(c,t,L,X,Y,s,R){const lw=Math.max(1,s*.04);
  if(t==='brush'){c.strokeStyle=L?'#ffffff2e':'#ffe3a018';c.lineWidth=1;c.beginPath();for(let k=-s;k<s;k+=s/7){c.moveTo(X+k,Y);c.lineTo(X+k+s,Y+s)}c.stroke()}
  else if(t==='grass'){c.lineWidth=lw;c.lineCap='round';for(let k=0;k<9;k++){const x=X+R()*s,y=Y+s*.15+R()*s*.9;c.strokeStyle=L?(R()<.5?'#e2ffb088':'#4f8f2466'):(R()<.5?'#98d85a55':'#1c440a77');c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*s*.14,y-s*(.1+R()*.1));c.stroke()}
    if(L&&R()<.12)flower(c,X+s*(.3+R()*.4),Y+s*(.3+R()*.4),s*.075,['#ffffff','#ffc6df','#fff27a','#c9b6ff'][Math.floor(R()*4)])}
  else if(t==='frost'){c.strokeStyle=L?'#9fcbea99':'#ffffff55';c.lineWidth=1;c.beginPath();let x=X+R()*s,y=Y+R()*s;c.moveTo(x,y);for(let k=0;k<3;k++){x+=(R()-.5)*s*.7;y+=(R()-.5)*s*.7;c.lineTo(x,y)}c.stroke();
    if(R()<.09)flakeIcon(c,X+s/2,Y+s/2,s*.28,L?'#8fc3e6aa':'#ffffff77',lw)}
  else if(t==='wave'){c.strokeStyle=L?'#ffffff4a':'#6fdbe633';c.lineWidth=lw;for(let k=0;k<2;k++){const yy=Y+s*(.3+k*.42);c.beginPath();for(let xx=0;xx<=s+.1;xx+=s/8)c.lineTo(X+xx,yy+Math.sin(xx/s*6.283+k*2)*s*.06);c.stroke()}
    if(L&&R()<.09)starfish(c,X+s*(.3+R()*.4),Y+s*(.3+R()*.4),s*.22,R()*6)}
  else if(t==='lava'){c.fillStyle=L?'#00000030':'#ffffff0c';for(let k=0;k<5;k++){c.beginPath();c.arc(X+R()*s,Y+R()*s,s*(.02+R()*.04),0,7);c.fill()}
    if(!L&&R()<.38){let x=X+s*(.25+R()*.5),y=Y+s*(.25+R()*.5),a=R()*6.28;const P=[[x,y]];for(let k=0;k<4;k++){a+=(R()-.5)*1.6;x+=Math.cos(a)*s*.19;y+=Math.sin(a)*s*.19;P.push([x,y])}
      c.lineJoin=c.lineCap='round';for(const[col,lwid]of[['#ff4a0a40',s*.13],['#ff7a1acc',lw*1.3],['#ffd890',lw*.5]]){c.strokeStyle=col;c.lineWidth=lwid;c.beginPath();P.forEach(p=>c.lineTo(p[0],p[1]));c.stroke()}}}
  else if(t==='stars'){for(let k=0;k<3;k++)if(R()<.75){c.fillStyle=`rgba(255,255,255,${.3+R()*.6})`;c.beginPath();c.arc(X+R()*s,Y+R()*s,Math.max(.6,s*(.015+R()*.03)),0,7);c.fill()}}
  else if(t==='wood'){c.strokeStyle=L?'#a0703c30':'#1e0c0438';c.lineWidth=Math.max(.8,s*.022);
    for(let k=0;k<6;k++){const o=(k+.5)/6*s+(R()-.5)*s*.08,ph=R()*6;c.beginPath();for(let q=0;q<=s+.1;q+=s/6){const wv=Math.sin(q/s*4+ph)*s*.025;if(L)c.lineTo(X+q,Y+o+wv);else c.lineTo(X+o+wv,Y+q)}c.stroke()}
    if(R()<.12){c.beginPath();c.ellipse(X+s*(.3+R()*.4),Y+s*(.3+R()*.4),s*.09,s*.045,L?0:Math.PI/2,0,7);c.stroke()}}
  else if(t==='sand'){c.fillStyle=L?'#b8894a2c':'#6a4a1e30';for(let k=0;k<12;k++){const q=Math.max(1,s*.03);c.fillRect(X+R()*s,Y+R()*s,q,q)}
    c.strokeStyle=L?'#ffffff60':'#ffffff30';c.lineWidth=Math.max(1,s*.03);c.lineCap='round';for(let k=0;k<2;k++){const yy=Y+s*(.3+k*.4)+(R()-.5)*s*.1;c.beginPath();c.moveTo(X+s*.12,yy);c.quadraticCurveTo(X+s*.5,yy-s*.12,X+s*.88,yy);c.stroke()}}
  else if(t==='sprinkle'){const cols=['#ff4f8b','#ffc83d','#4cc9ff','#6edc78','#a98bff'];c.lineCap='round';c.lineWidth=Math.max(1.4,s*.065);
    for(let k=0;k<4;k++)if(R()<.65){const x=X+s*(.18+R()*.64),y=Y+s*(.18+R()*.64),a=R()*6.28,l=s*.1;c.strokeStyle=cols[Math.floor(R()*cols.length)];c.beginPath();c.moveTo(x-Math.cos(a)*l/2,y-Math.sin(a)*l/2);c.lineTo(x+Math.cos(a)*l/2,y+Math.sin(a)*l/2);c.stroke()}}
  else if(t==='marble'){c.lineCap='round';for(let k=0;k<2;k++)if(R()<.8){let x=X+R()*s,y=Y,a=Math.PI/2+(R()-.5)*1.2;c.strokeStyle=L?`rgba(110,110,120,${.12+R()*.18})`:`rgba(255,255,255,${.08+R()*.14})`;c.lineWidth=Math.max(.7,s*(.01+R()*.03));c.beginPath();c.moveTo(x,y);for(let q=0;q<6;q++){a+=(R()-.5)*.9;x+=Math.cos(a)*s*.22;y+=Math.sin(a)*s*.22;c.lineTo(x,y)}c.stroke()}
    const g=c.createRadialGradient(X+s*R(),Y+s*R(),0,X+s*.5,Y+s*.5,s*.8);g.addColorStop(0,L?'#ffffff40':'#ffffff14');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(X,Y,s,s)}
  else if(t==='petal'){if(R()<.3)petal(c,X+s*(.25+R()*.5),Y+s*(.25+R()*.5),s*.11,R()*6.28,L?'#f7a8c0':'#fff0f5')}
  else if(t==='pixel'){const q=s/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=R();if(v<.2){c.fillStyle=v<.1?'#ffffff26':'#0000001a';c.fillRect(X+i*q,Y+j*q,Math.ceil(q),Math.ceil(q))}}}
  else if(t==='neon'){if(L){c.strokeStyle='#ff4fd822';c.lineWidth=Math.max(1,s*.04);c.strokeRect(X+s*.2,Y+s*.2,s*.6,s*.6)}}
  else if(t==='glass'){const g=c.createLinearGradient(X,Y,X+s,Y+s);g.addColorStop(0,'#ffffff00');g.addColorStop(.36,'#ffffff00');g.addColorStop(.43,L?'#ffffffb0':'#ffffff60');g.addColorStop(.5,'#ffffff00');g.addColorStop(.62,'#ffffff00');g.addColorStop(.66,L?'#ffffff70':'#ffffff38');g.addColorStop(.7,'#ffffff00');c.fillStyle=g;c.fillRect(X,Y,s,s)}}

// ---- große Motive auf dem Brett ----
function motif(c,m,w,h=w){const t=m.motif;if(!t)return;c.save();
  if(t==='planet'){for(const[nx,ny,nr,col]of[[w*.22,w*.3,w*.34,'#8a4dff'],[w*.82,w*.72,w*.3,'#ff4fa8'],[w*.55,w*.95,w*.25,'#3fa8ff']]){const g=c.createRadialGradient(nx,ny,0,nx,ny,nr);g.addColorStop(0,col+'30');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,w,h)}
    c.globalAlpha=.88;const px=w*.78,py=w*.22,pr=w*.085,ra=-.38,rl=Math.max(2,w*.011);
    c.lineWidth=rl;c.strokeStyle='#f6c99a';c.beginPath();c.ellipse(px,py,pr*1.8,pr*.46,ra,Math.PI,Math.PI*2);c.stroke();
    const g=c.createRadialGradient(px-pr*.45,py-pr*.45,pr*.08,px,py,pr);g.addColorStop(0,'#ffd2a8');g.addColorStop(.55,'#e0607e');g.addColorStop(1,'#5a1a4e');c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,7);c.fill();
    c.save();c.beginPath();c.arc(px,py,pr,0,7);c.clip();c.strokeStyle='#ffffff26';c.lineWidth=pr*.13;for(const o of[-.45,0,.42]){c.beginPath();c.ellipse(px,py+o*pr,pr*1.3,pr*.2,ra,0,7);c.stroke()}c.restore();
    c.lineWidth=rl;c.strokeStyle='#ffe0bd';c.beginPath();c.ellipse(px,py,pr*1.8,pr*.46,ra,0,Math.PI);c.stroke();
    const mx=w*.17,my=h-w*.2,mr=w*.042,mg=c.createRadialGradient(mx-mr*.4,my-mr*.4,mr*.1,mx,my,mr);mg.addColorStop(0,'#fbfaff');mg.addColorStop(1,'#8c87b8');c.fillStyle=mg;c.beginPath();c.arc(mx,my,mr,0,7);c.fill();
    c.fillStyle='#6f6a9a66';for(const[a,b,r]of[[-.3,-.15,.24],[.38,.2,.17],[-.05,.48,.13],[.3,-.45,.1]]){c.beginPath();c.arc(mx+a*mr,my+b*mr,r*mr,0,7);c.fill()}}
  else if(t==='aurora'){c.globalAlpha=.32;for(const[yy,col]of[[.12,'#6affd0'],[.22,'#3ac0ff'],[.3,'#b07aff']]){const g=c.createLinearGradient(0,h*(yy-.08),0,h*(yy+.08));g.addColorStop(0,col+'00');g.addColorStop(.5,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(0,h*yy);for(let x=0;x<=w;x+=w/12)c.lineTo(x,h*yy+Math.sin(x/w*7+yy*20)*h*.03);c.lineTo(w,h*(yy+.09));c.lineTo(0,h*(yy+.09));c.fill()}c.globalAlpha=1}
  else if(t==='rays'){c.globalAlpha=.08;c.fillStyle='#ffffff';for(let i=0;i<4;i++){const x=w*(.1+i*.25);c.beginPath();c.moveTo(x,0);c.lineTo(x+w*.08,0);c.lineTo(x+w*.3,h);c.lineTo(x+w*.18,h);c.fill()}}
  else if(t==='frostcorners'){for(const[x,y]of[[0,0],[w,0],[0,h],[w,h]]){const g=c.createRadialGradient(x,y,0,x,y,w*.3);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)}}
  else if(t==='cactus'){const sx=w*.84,sy=w*.14,sr=w*.09,g=c.createRadialGradient(sx,sy,0,sx,sy,sr*2.4);g.addColorStop(0,'#fff8dccc');g.addColorStop(.4,'#ffd86b66');g.addColorStop(1,'#ffd86b00');c.fillStyle=g;c.beginPath();c.arc(sx,sy,sr*2.4,0,7);c.fill();
    c.globalAlpha=.6;const cx=w*.15,cy=h-w*.1,u=w*.012;c.fillStyle='#5a9a42';c.strokeStyle='#2f5a22';c.lineWidth=Math.max(1,u*.5);
    const part=(x,y,ww,h)=>{rrc(c,x,y,ww,h,ww/2);c.fill();c.stroke()};
    part(cx-u*7,cy-u*10,u*3.4,u*7);part(cx-u*7,cy-u*5.4,u*6,u*3.2);part(cx+u*4,cy-u*12,u*3.4,u*7);part(cx+u*1.4,cy-u*7.4,u*6,u*3.2);part(cx-u*2.3,cy-u*16,u*4.6,u*17)}
  else if(t==='lolli'){c.globalAlpha=.5;const lx=w*.83,ly=h-w*.2,lr=w*.075;c.strokeStyle='#ffffff';c.lineWidth=w*.014;c.lineCap='round';c.beginPath();c.moveTo(lx,ly+lr);c.lineTo(lx+lr*.35,ly+lr*2.3);c.stroke();
    c.fillStyle='#ff5f9e';c.beginPath();c.arc(lx,ly,lr,0,7);c.fill();c.strokeStyle='#ffffff';c.lineWidth=lr*.2;c.beginPath();for(let a=0;a<Math.PI*5;a+=.15){const q=lr*.88*a/(Math.PI*5);c.lineTo(lx+Math.cos(a)*q,ly+Math.sin(a)*q)}c.stroke()}
  else if(t==='branch'){c.globalAlpha=.85;c.strokeStyle='#5a3a2e';c.lineCap='round';
    for(const[x1,y1,x2,y2,lw]of[[-w*.02,w*.05,w*.17,w*.12,.024],[w*.17,w*.12,w*.31,w*.08,.016],[w*.17,w*.12,w*.25,w*.25,.013],[w*.31,w*.08,w*.41,w*.14,.01]]){c.lineWidth=w*lw;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
    for(const[x,y,r]of[[.12,.1,.026],[.22,.105,.022],[.31,.075,.024],[.41,.14,.02],[.25,.25,.024],[.2,.18,.018],[.35,.115,.016]])blossom(c,x*w,y*w,r*w)}
  else if(t==='synth'){const sx=w*.5,sy=w*.18,sr=w*.13;c.beginPath();c.arc(sx,sy,sr,0,7);c.clip();const g=c.createLinearGradient(0,sy-sr,0,sy+sr);g.addColorStop(0,'#ffd23f');g.addColorStop(1,'#ff2bd6');c.globalAlpha=.4;c.fillStyle=g;c.fillRect(sx-sr,sy-sr,sr*2,sr*2);
    c.globalAlpha=1;c.fillStyle='#1a0b33';for(let k=0;k<5;k++)c.fillRect(sx-sr,sy+sr*(.08+k*.19),sr*2,sr*(.03+k*.024))}
  c.restore()}

// ---- Rahmen und Brett ----
// dünner, sauberer Rahmen in den Farben der Map, mit dunkler Umrandung wie die Oberfläche
function paintFrame(c,FW,FH,Mg,m){const r=Mg*1.6,g=c.createLinearGradient(0,0,0,FH);g.addColorStop(0,m.fr[0]);g.addColorStop(1,m.fr[1]);
  c.fillStyle=g;rrc(c,0,0,FW,FH,r);c.fill();
  c.lineWidth=2;c.strokeStyle=INK;rrc(c,1,1,FW-2,FH-2,r-1);c.stroke();
  c.lineWidth=1.2;c.strokeStyle='#ffffff66';rrc(c,3,3,FW-6,FH-6,r-3);c.stroke();
  c.fillStyle=INK;rrc(c,Mg-1.5,Mg-1.5,FW-2*Mg+3,FH-2*Mg+3,r*.55+1.5);c.fill()}
// Spielmatte: Regenbogen von oben nach unten, runde Kacheln mit Glanz
function paintMat(c,nx,ny,s,m,R){const pal=m.pal.map(hexRgb),ink=hexRgb(INK),wt=[255,255,255],w=nx*s,h=ny*s,g=Math.max(.8,s*.05);
  const lc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),cs=a=>`rgb(${a.join(',')})`;
  const at=t=>{const f=t*(pal.length-1),i=Math.min(pal.length-2,Math.floor(f));return lc(pal[i],pal[i+1],f-i)};
  for(let y=0;y<ny;y++){const col=at(ny>1?y/(ny-1):0);c.fillStyle=cs(lc(col,ink,.2));c.fillRect(0,y*s,w,s);
    for(let x=0;x<nx;x++){const dark=(x+y)%2===1,base=dark?col:lc(col,wt,.7),X=x*s,Y=y*s,gr=c.createLinearGradient(0,Y,0,Y+s);
      gr.addColorStop(0,cs(lc(base,wt,.3)));gr.addColorStop(.45,cs(base));gr.addColorStop(1,cs(lc(base,ink,.08)));
      c.fillStyle=gr;rrc(c,X+g,Y+g,s-2*g,s-2*g,s*.2);c.fill();
      c.fillStyle='rgba(255,255,255,.5)';rrc(c,X+s*.2,Y+s*.12,s*.6,s*.11,s*.055);c.fill();
      if(!dark&&R()<.06){c.fillStyle=cs(lc(col,wt,.2));const sx=X+s/2,sy=Y+s*.52,r=s*.18;c.beginPath();c.moveTo(sx,sy-r);c.quadraticCurveTo(sx,sy,sx+r,sy);c.quadraticCurveTo(sx,sy,sx,sy+r);c.quadraticCurveTo(sx,sy,sx-r,sy);c.quadraticCurveTo(sx,sy,sx,sy-r);c.fill()}}}}
function paintBoard(c,nx,ny,s,m,Mg=0){const w=nx*s,h=ny*s,R=rng(17+MAPS.indexOf(m)*977),bw=Math.max(1,s*.06);
  if(Mg)paintFrame(c,w+2*Mg,h+2*Mg,Mg,m);
  c.save();c.translate(Mg,Mg);if(Mg){rrc(c,0,0,w,h,Mg*.9);c.clip()}
  if(m.t==='mat')paintMat(c,nx,ny,s,m,R);
  else{for(let x=0;x<nx;x++)for(let y=0;y<ny;y++){const L=(x+y)%2===0,X=x*s,Y=y*s,cs=L?m.L:m.D,g=c.createLinearGradient(X,Y,X+s,Y+s);
      g.addColorStop(0,cs[0]);g.addColorStop(.5,cs[1]);g.addColorStop(1,cs[2]);c.fillStyle=g;c.fillRect(X,Y,s,s);
      c.save();c.beginPath();c.rect(X,Y,s,s);c.clip();tex(c,m.t,L,X,Y,s,R);c.restore();
      c.fillStyle=m.hi[L?0:1];c.fillRect(X,Y,s,bw);c.fillRect(X,Y,bw,s);
      c.fillStyle=m.lo[L?0:1];c.fillRect(X,Y+s-bw,s,bw);c.fillRect(X+s-bw,Y,bw,s)}
    const seams=()=>{c.beginPath();for(let i=1;i<nx;i++){c.moveTo(i*s,0);c.lineTo(i*s,h)}for(let i=1;i<ny;i++){c.moveTo(0,i*s);c.lineTo(w,i*s)}c.stroke()};
    c.strokeStyle=m.seam;c.lineWidth=1;seams();
    if(m.t==='neon'){c.lineWidth=Math.max(2,s*.13);c.strokeStyle='#ff2bd624';seams();c.lineWidth=Math.max(1,s*.035);c.strokeStyle='#ff6ae6b0';seams()}}
  motif(c,m,w,h);
  const vg=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);vg.addColorStop(0,m.vig.slice(0,7)+'00');vg.addColorStop(1,m.vig);c.fillStyle=vg;c.fillRect(0,0,w,h);
  if(Mg){c.strokeStyle='#00000026';c.lineWidth=3;rrc(c,-1,-1,w+2,h+2,Mg*.9+1);c.stroke()}
  else{const fw=Math.max(2,s*.12);c.strokeStyle=m.fr[1];c.lineWidth=fw;c.strokeRect(fw/2,fw/2,w-fw,h-fw);c.strokeStyle=m.fr[2]+'99';c.lineWidth=1;c.strokeRect(fw+1.5,fw+1.5,w-2*fw-3,h-2*fw-3)}
  c.restore()}

// ---- bewegte Details der Maps ----
let fxp=[],fxKey='',sparks=[],ss=null;
function fxInit(m){const w=NX*S,h=NY*S,r=Math.random,f=m.fx||[];fxp=[];sparks=[];ss=null;
  if(f.includes('butterflies'))for(let i=0;i<3;i++)fxp.push({k:'bf',x:r()*w,y:r()*h,a:r()*6.28,c:['#ff7ab8','#6fc3ff','#ffd24a'][i],f:r()*6});
  if(f.includes('snow'))for(let i=0;i<40;i++)fxp.push({k:'sn',x:r()*w,y:r()*h,r:S*(.04+r()*.08),v:S*(.6+r()*1.2),f:r()*6});
  if(f.includes('bubbles'))for(let i=0;i<16;i++)fxp.push({k:'bu',x:r()*w,y:r()*h,r:S*(.06+r()*.12),v:S*(.5+r()),f:r()*6});
  if(f.includes('fish'))for(let i=0;i<3;i++)fxp.push({k:'fi',x:r()*w,y:(.15+r()*.7)*h,v:S*(.8+r()*.8)*(r()<.5?-1:1),z:.8+r()*.5,c:['#ff8a3d','#ffd24a','#ff6aa8'][i]});
  if(f.includes('embers'))for(let i=0;i<26;i++)fxp.push({k:'em',x:r()*w,y:r()*h,v:S*(.6+r()*1.4),l:r(),f:r()*6});
  if(f.includes('petals'))for(let i=0;i<16;i++)fxp.push({k:'pe',x:r()*w,y:r()*h,v:S*(.6+r()*.8),rot:r()*6,vr:(r()-.5)*3,f:r()*6,c:(m.pe||['#ffb7cc','#ffe1ea'])[r()<.5?0:1]});
  if(f.includes('sand'))for(let i=0;i<28;i++)fxp.push({k:'sa',x:r()*w,y:r()*h,v:S*(1.5+r()*2.5),l:S*(.15+r()*.4),f:r()*6})}
function star(x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.22,y-r*.22);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.22,y+r*.22);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.22,y+r*.22);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.22,y-r*.22);ctx.closePath();ctx.fill()}
function fx(m,dt){const w=NX*S,h=NY*S,L=Math.max(w,h),f=m.fx||[];if(fxKey!==m.id+w+'x'+h){fxKey=m.id+w+'x'+h;fxInit(m)}if(rm)return;
  if(f.includes('glint')){const per=7,tt=(time%per)/per;if(tt<.4){const p=tt/.4,cx=-w*.4+p*w*1.8;ctx.save();ctx.translate(cx,h/2);ctx.rotate(-Math.PI/4);
    const g=ctx.createLinearGradient(-w*.12,0,w*.12,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffffff38');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(-w*.12,-L,w*.24,L*2);ctx.restore()}}
  if(f.includes('twinkle')||f.includes('pixels')){const px=f.includes('pixels');
    if(Math.random()<(m.id==='space'?.09:px?.12:.05)){let x=Math.floor(Math.random()*NX),y=Math.floor(Math.random()*NY);if(m.id!=='space'&&!px&&(x+y)%2)x=(x+1)%NX;sparks.push({x:(x+.2+Math.random()*.6)*S,y:(y+.2+Math.random()*.6)*S,t0:time,c:px?['#ffffff','#ffe14a','#7cf6ff'][Math.floor(Math.random()*3)]:m.tw||'#ffffff'})}
    for(let i=sparks.length-1;i>=0;i--){const sp=sparks[i],a=(time-sp.t0)/.9;if(a>1){sparks.splice(i,1);continue}const k=Math.sin(a*Math.PI);ctx.globalAlpha=k;ctx.fillStyle=sp.c;
      if(px){const q=Math.max(2,Math.round(S*.16));ctx.fillRect(Math.round(sp.x-q/2),Math.round(sp.y-q/2),q,q)}else star(sp.x,sp.y,S*.2*k)}ctx.globalAlpha=1}
  if(f.includes('neon')){const y=((time*.18)%1)*h,g=ctx.createLinearGradient(0,y-S*1.5,0,y+S*.2);g.addColorStop(0,'#00e5ff00');g.addColorStop(1,'#00e5ff30');ctx.fillStyle=g;ctx.fillRect(0,y-S*1.5,w,S*1.7)}
  if(f.includes('embers')){const a=.08+.05*Math.sin(time*2),g=ctx.createRadialGradient(w/2,h+w*.1,w*.1,w/2,h+w*.1,w*.9);g.addColorStop(0,`rgba(255,80,10,${a*2})`);g.addColorStop(1,'rgba(255,80,10,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  for(const o of fxp){
    if(o.k==='bf'){o.a+=Math.sin(time*.7+o.f)*1.2*dt;o.x+=Math.cos(o.a)*S*1.4*dt;o.y+=Math.sin(o.a)*S*1.4*dt;if(o.x<-S)o.x=w+S;if(o.x>w+S)o.x=-S;if(o.y<-S)o.y=h+S;if(o.y>h+S)o.y=-S;
      const fl=Math.abs(Math.sin(time*12+o.f));for(const[of,shd]of[[S*.5,1],[0,0]]){ctx.save();ctx.translate(o.x+of,o.y+of);ctx.rotate(o.a+Math.PI/2);ctx.fillStyle=shd?'#0f2a0833':o.c;
        for(const g of[-1,1]){ctx.save();ctx.scale(g*(.25+.75*fl),1);ctx.beginPath();ctx.ellipse(S*.16,-S*.08,S*.17,S*.13,.4,0,7);ctx.ellipse(S*.12,S*.12,S*.11,S*.09,-.4,0,7);ctx.fill();ctx.restore()}
        if(!shd){ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.ellipse(0,0,S*.035,S*.15,0,0,7);ctx.fill()}ctx.restore()}}
    else if(o.k==='sn'){o.y+=o.v*dt;o.x+=Math.sin(time*1.5+o.f)*S*.4*dt;if(o.y>h+5){o.y=-5;o.x=Math.random()*w}
      ctx.fillStyle='#5a8ab855';ctx.beginPath();ctx.arc(o.x+1,o.y+1,o.r,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,7);ctx.fill()}
    else if(o.k==='bu'){o.y-=o.v*dt;o.x+=Math.sin(time*2+o.f)*S*.25*dt;if(o.y<-10){o.y=h+10;o.x=Math.random()*w}
      ctx.strokeStyle='#ffffffb0';ctx.lineWidth=Math.max(1,S*.03);ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,7);ctx.stroke();ctx.fillStyle='#ffffffb0';ctx.beginPath();ctx.arc(o.x-o.r*.35,o.y-o.r*.35,o.r*.25,0,7);ctx.fill()}
    else if(o.k==='fi'){o.x+=o.v*dt;if(o.x>w+S*2)o.x=-S*2;if(o.x<-S*2)o.x=w+S*2;const z=S*o.z,wig=Math.sin(time*8+o.y)*.25;ctx.save();ctx.translate(o.x,o.y+Math.sin(time*2+o.y)*S*.2);ctx.scale(Math.sign(o.v),1);
      ctx.fillStyle='#00142640';ctx.beginPath();ctx.ellipse(z*.15,z*.25,z*.42,z*.2,0,0,7);ctx.fill();
      ctx.fillStyle=o.c;ctx.beginPath();ctx.ellipse(0,0,z*.42,z*.22,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-z*.35,0);ctx.lineTo(-z*.7,(wig-1)*z*.2);ctx.lineTo(-z*.7,(wig+1)*z*.2);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffffff';ctx.fillRect(-z*.05,-z*.19,z*.08,z*.38);ctx.fillStyle='#10202a';ctx.beginPath();ctx.arc(z*.24,-z*.05,z*.05,0,7);ctx.fill();ctx.restore()}
    else if(o.k==='em'){o.y-=o.v*dt;o.x+=Math.sin(time*3+o.f)*S*.3*dt;o.l-=dt*.35;if(o.l<=0||o.y<-5){o.y=h*(.5+Math.random()*.5);o.x=Math.random()*w;o.l=1}
      ctx.globalAlpha=Math.max(0,Math.min(1,o.l));ctx.fillStyle=o.l>.5?'#ffd27a':'#ff6a1a';ctx.beginPath();ctx.arc(o.x,o.y,S*.06,0,7);ctx.fill();ctx.globalAlpha=1}
    else if(o.k==='pe'){o.y+=o.v*dt;o.x+=(Math.sin(time*1.3+o.f)*.8+.4)*S*dt;o.rot+=o.vr*dt;if(o.y>h+S){o.y=-S;o.x=Math.random()*w}if(o.x>w+S)o.x=-S;
      petal(ctx,o.x+S*.12,o.y+S*.18,S*.16,o.rot,'#9c4a6230');petal(ctx,o.x,o.y,S*.16,o.rot,o.c)}
    else if(o.k==='sa'){o.x+=o.v*dt;o.y+=Math.sin(time*2+o.f)*S*.1*dt;if(o.x>w+S){o.x=-S;o.y=Math.random()*h}
      ctx.strokeStyle='#fff6dc90';ctx.lineWidth=Math.max(1,S*.035);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(o.x-o.l,o.y);ctx.lineTo(o.x,o.y);ctx.stroke()}}
  if(f.includes('shoot')){if(!ss&&Math.random()<.006)ss={t0:time,x:Math.random()*w*.6,y:Math.random()*w*.4};
    if(ss){const p=(time-ss.t0)/.9;if(p>1)ss=null;else{const x=ss.x+p*w*.5,y=ss.y+p*w*.3,g=ctx.createLinearGradient(x-w*.12,y-w*.072,x,y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,255,255,${1-p})`);ctx.strokeStyle=g;ctx.lineWidth=Math.max(1.5,S*.06);ctx.beginPath();ctx.moveTo(x-w*.12,y-w*.072);ctx.lineTo(x,y);ctx.stroke()}}}}

// ---- Essen ----
function doener(x,y,s){ctx.save();ctx.translate(x,y);ctx.rotate(-.16);
  ctx.fillStyle='#e2b46a';ctx.beginPath();ctx.ellipse(0,-s*.07,s*.45,s*.13,0,Math.PI,0);ctx.fill();
  for(let k=-3;k<=3;k++){ctx.fillStyle=k%2?'#8a4520':'#a85a2a';ctx.beginPath();ctx.ellipse(k*s*.11,-s*.13+Math.abs(k)*s*.018,s*.1,s*.075,k*.2,0,7);ctx.fill();ctx.fillStyle='#c97a3e';ctx.fillRect(k*s*.11-s*.06,-s*.16+Math.abs(k)*s*.018,s*.08,s*.015)}
  for(let k=-4;k<=4;k++){ctx.fillStyle=k%2?'#4fb52e':'#7fd94a';ctx.beginPath();ctx.arc(k*s*.085,-s*.21+Math.abs(k)*s*.02+(k%2?s*.015:0),s*.065,0,7);ctx.fill()}
  for(const[tx,ty]of[[-.17,-.25],[.14,-.24]]){ctx.fillStyle='#e8352f';ctx.beginPath();ctx.arc(tx*s,ty*s,s*.075,0,7);ctx.fill();ctx.fillStyle='#ff7b6e';ctx.beginPath();ctx.arc(tx*s,ty*s,s*.04,0,7);ctx.fill();ctx.fillStyle='#ffd0c8';ctx.beginPath();ctx.arc(tx*s-s*.02,ty*s-s*.02,s*.015,0,7);ctx.fill()}
  ctx.strokeStyle='#a2479a';ctx.lineWidth=s*.022;for(const ox of[-.02,.27]){ctx.beginPath();ctx.arc(ox*s,-s*.2,s*.05,Math.PI*1.1,Math.PI*1.95);ctx.stroke()}
  ctx.strokeStyle='#fffaf0';ctx.lineWidth=s*.035;ctx.lineCap='round';ctx.beginPath();for(let k=0;k<=6;k++)ctx.lineTo((-.3+k*.1)*s,-s*.27+(k%2?s*.05:0));ctx.stroke();
  const bread=ctx.createLinearGradient(0,-s*.1,0,s*.42);bread.addColorStop(0,'#fbe2aa');bread.addColorStop(.6,'#ecbc6c');bread.addColorStop(1,'#c98a3e');
  ctx.fillStyle=bread;ctx.beginPath();ctx.moveTo(-s*.47,-s*.1);ctx.quadraticCurveTo(0,s*.62,s*.47,-s*.1);ctx.quadraticCurveTo(0,s*.04,-s*.47,-s*.1);ctx.fill();
  ctx.fillStyle='#b8782e55';for(const[bx,by]of[[-.22,.08],[.05,.2],[.24,.06],[-.05,.07]]){ctx.beginPath();ctx.ellipse(bx*s,by*s,s*.04,s*.02,.3,0,7);ctx.fill()}
  ctx.strokeStyle='#fff4d6';ctx.lineWidth=s*.03;ctx.beginPath();ctx.moveTo(-s*.42,-s*.07);ctx.quadraticCurveTo(0,s*.02,s*.42,-s*.07);ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.fillRect(-s*.08,s*.12,s*.16,s*.13);ctx.fillStyle='#e8352f';ctx.fillRect(-s*.08,s*.165,s*.16,s*.035);
  ctx.restore()}
function ayran(x,y,s){ctx.save();ctx.translate(x,y);
  const cup=ctx.createLinearGradient(-s*.25,0,s*.25,0);cup.addColorStop(0,'#e9eef2');cup.addColorStop(.35,'#ffffff');cup.addColorStop(1,'#cfd8df');
  ctx.fillStyle=cup;ctx.beginPath();ctx.moveTo(-s*.26,-s*.3);ctx.lineTo(s*.26,-s*.3);ctx.lineTo(s*.2,s*.38);ctx.quadraticCurveTo(0,s*.44,-s*.2,s*.38);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1f6fd6';ctx.beginPath();ctx.moveTo(-s*.245,-s*.08);ctx.lineTo(s*.245,-s*.08);ctx.lineTo(s*.228,s*.14);ctx.lineTo(-s*.228,s*.14);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#7fb8ff';ctx.lineWidth=s*.02;ctx.beginPath();for(let k=0;k<=8;k++)ctx.lineTo(-s*.23+k*s*.0575,s*.1+Math.sin(k*1.3)*s*.012);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font=`800 ${s*.12}px -apple-system,"SF Pro Display",Inter,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('AYRAN',0,s*.025);
  ctx.fillStyle='#ffffff';for(const[fx2,fy,fr2]of[[-.16,-.33,.08],[-.04,-.36,.09],[.09,-.35,.085],[.19,-.32,.07],[.02,-.31,.07]]){ctx.beginPath();ctx.arc(fx2*s,fy*s,fr2*s,0,7);ctx.fill()}
  ctx.fillStyle='#e4ebf0';ctx.beginPath();ctx.ellipse(0,-s*.3,s*.27,s*.045,0,0,7);ctx.fill();
  ctx.lineCap='round';ctx.strokeStyle='#ff4f4f';ctx.lineWidth=s*.055;ctx.beginPath();ctx.moveTo(s*.06,-s*.3);ctx.lineTo(s*.18,-s*.58);ctx.stroke();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=s*.02;for(let k=0;k<3;k++){const t=.15+k*.3;ctx.beginPath();ctx.moveTo(s*(.06+.12*t)-s*.02,-s*(.3+.28*t));ctx.lineTo(s*(.06+.12*t)+s*.02,-s*(.3+.28*t)-s*.02);ctx.stroke()}
  ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.ellipse(-s*.15,s*.22,s*.025,s*.08,.1,0,7);ctx.fill();
  ctx.restore()}
function pizzaD(x,y,s){ctx.save();ctx.translate(x,y);
  const cr=ctx.createRadialGradient(0,0,s*.3,0,0,s*.47);cr.addColorStop(0,'#e6a85a');cr.addColorStop(1,'#b8742e');ctx.fillStyle=cr;ctx.beginPath();ctx.arc(0,0,s*.47,0,7);ctx.fill();
  ctx.fillStyle='#d8432b';ctx.beginPath();ctx.arc(0,0,s*.39,0,7);ctx.fill();
  ctx.fillStyle='#ffd45a';ctx.beginPath();for(let k=0;k<=24;k++){const a=k/24*6.283,q=s*(.35+Math.sin(k*2.7)*.025);ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.fill();
  ctx.fillStyle='#ffe892';for(const[a,b]of[[-.15,-.1],[.12,.18],[.2,-.16]]){ctx.beginPath();ctx.ellipse(a*s,b*s,s*.06,s*.035,a*3,0,7);ctx.fill()}
  for(const[a,r]of[[0,.2],[2,.22],[4,.2],[1,.05],[3.2,.13],[5.2,.25]]){const px=Math.cos(a)*r*s,py=Math.sin(a)*r*s;ctx.fillStyle='#b3261e';ctx.beginPath();ctx.arc(px,py,s*.075,0,7);ctx.fill();ctx.fillStyle='#d9473c';ctx.beginPath();ctx.arc(px,py,s*.055,0,7);ctx.fill();ctx.fillStyle='#ff9a8a';ctx.beginPath();ctx.arc(px-s*.02,py-s*.02,s*.015,0,7);ctx.fill()}
  ctx.fillStyle='#2e8b3a';for(const[a,r]of[[.5,.3],[2.6,.28],[4.4,.1]]){ctx.beginPath();ctx.ellipse(Math.cos(a)*r*s,Math.sin(a)*r*s,s*.05,s*.025,a,0,7);ctx.fill()}
  ctx.strokeStyle='#a86a2c88';ctx.lineWidth=s*.02;for(let i=0;i<4;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(-Math.cos(a)*s*.45,-Math.sin(a)*s*.45);ctx.lineTo(Math.cos(a)*s*.45,Math.sin(a)*s*.45);ctx.stroke()}
  ctx.restore()}
function jalapeno(x,y,s){ctx.save();ctx.translate(x,y);ctx.rotate(-.5);
  const g=ctx.createLinearGradient(0,-s*.2,0,s*.2);g.addColorStop(0,'#5fcf3c');g.addColorStop(.5,'#2f9a22');g.addColorStop(1,'#1d6a14');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-s*.3,-s*.12);ctx.bezierCurveTo(-s*.05,-s*.22,s*.3,-s*.16,s*.46,s*.05);ctx.bezierCurveTo(s*.38,s*.06,s*.12,s*.17,-s*.3,s*.14);ctx.quadraticCurveTo(-s*.4,0,-s*.3,-s*.12);ctx.fill();
  ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(-s*.05,-s*.09,s*.18,s*.03,-.12,0,7);ctx.fill();
  ctx.fillStyle='#2b6a1a';ctx.beginPath();ctx.ellipse(-s*.32,0,s*.07,s*.14,0,0,7);ctx.fill();
  ctx.strokeStyle='#3d7a22';ctx.lineWidth=s*.06;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-s*.36,0);ctx.quadraticCurveTo(-s*.5,-s*.02,-s*.48,-s*.16);ctx.stroke();
  ctx.restore()}
// Aufkleber: dunkler Rand, heller Rand, dann das Essen
// ---- neue Items ----
function baklava(x,y,s){ctx.save();ctx.translate(x,y);const w=s*.42,h=s*.3;
  for(const[dy,c1,c2]of[[h*.35,'#b8741e','#8a5210'],[0,'#e8a840','#b8741e'],[-h*.35,'#f6c868','#d08a24']]){ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(-w,dy+h*.1);ctx.lineTo(0,dy-h*.55);ctx.lineTo(w,dy+h*.1);ctx.lineTo(0,dy+h*.75);ctx.closePath();ctx.fill();
    ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(-w*.92,dy);ctx.lineTo(0,dy-h*.6);ctx.lineTo(w*.92,dy);ctx.lineTo(0,dy+h*.6);ctx.closePath();ctx.fill()}
  ctx.fillStyle='#ffffff66';ctx.beginPath();ctx.moveTo(-w*.5,-h*.4);ctx.lineTo(0,-h*.85);ctx.lineTo(w*.1,-h*.75);ctx.lineTo(-w*.35,-h*.35);ctx.fill();
  for(const[px,py]of[[-.12,-.42],[.1,-.38],[0,-.55],[-.02,-.3]]){ctx.fillStyle='#5cb030';ctx.beginPath();ctx.arc(px*s,py*s,s*.05,0,7);ctx.fill();ctx.fillStyle='#9be060';ctx.beginPath();ctx.arc(px*s-s*.015,py*s-s*.015,s*.022,0,7);ctx.fill()}
  ctx.restore()}
function magnetI(x,y,s){ctx.save();ctx.translate(x,y);ctx.rotate(-.35);const r=s*.32,t=s*.17;ctx.lineCap='butt';
  ctx.strokeStyle='#e53950';ctx.lineWidth=t;ctx.beginPath();ctx.arc(0,-s*.02,r,Math.PI,0,false);ctx.lineTo(r,s*.22);ctx.moveTo(-r,-s*.02);ctx.lineTo(-r,s*.22);ctx.stroke();
  ctx.strokeStyle='#ff8a98';ctx.lineWidth=t*.3;ctx.beginPath();ctx.arc(0,-s*.02,r+t*.15,Math.PI*1.1,Math.PI*1.6);ctx.stroke();
  ctx.fillStyle='#dfe4ec';ctx.fillRect(-r-t/2,s*.2,t,s*.16);ctx.fillRect(r-t/2,s*.2,t,s*.16);ctx.fillStyle='#ffffff';ctx.fillRect(-r-t/2,s*.2,t*.35,s*.16);ctx.fillRect(r-t/2,s*.2,t*.35,s*.16);
  ctx.restore()}
function shieldI(x,y,s){ctx.save();ctx.translate(x,y);const w=s*.36,h=s*.44;
  const sp=()=>{ctx.beginPath();ctx.moveTo(0,-h);ctx.quadraticCurveTo(w*.6,-h*.72,w,-h*.78);ctx.quadraticCurveTo(w*1.02,h*.2,0,h);ctx.quadraticCurveTo(-w*1.02,h*.2,-w,-h*.78);ctx.quadraticCurveTo(-w*.6,-h*.72,0,-h);ctx.closePath()};
  const g=ctx.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#8fd0ff');g.addColorStop(1,'#2f7ae0');sp();ctx.fillStyle=g;ctx.fill();
  ctx.save();sp();ctx.clip();ctx.fillStyle='#ffffff33';ctx.fillRect(-w,-h,w,h*2);ctx.restore();
  ctx.fillStyle='#fff';ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?s*.08:s*.19;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q-s*.02)}ctx.closePath();ctx.fill();
  ctx.restore()}
function slowI(x,y,s){ctx.save();ctx.translate(x,y);const r=s*.4;
  const g=ctx.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#7fd6ff');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  ctx.strokeStyle='#2a8ad0';ctx.lineWidth=s*.06;ctx.lineCap='round';for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);
    const bx=Math.cos(a)*r*.45,by=Math.sin(a)*r*.45;ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a+.8)*r*.2,by+Math.sin(a+.8)*r*.2);ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a-.8)*r*.2,by+Math.sin(a-.8)*r*.2);ctx.stroke()}
  ctx.restore()}
function doubleI(x,y,s){ctx.save();ctx.translate(x,y);const r=s*.44;
  ctx.fillStyle='#9f6cef';ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.closePath();ctx.fill();
  ctx.fillStyle='#c9a8ff';ctx.beginPath();ctx.arc(-r*.15,-r*.2,r*.18,0,7);ctx.fill();
  ctx.font=`${s*.34}px "Lilita One",Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=s*.07;ctx.strokeStyle=INK;ctx.strokeText('x2',0,s*.04);ctx.fillStyle='#fff';ctx.fillText('x2',0,s*.04);
  ctx.restore()}
// Hornisse: gelb-schwarz mit böser Miene
function wasp(x,y,ang){const u=S;ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  const fl=rm?0:Math.sin(time*40)*.35;ctx.globalAlpha=.75;for(const g of[-1,1]){blob(-u*.05,g*u*.3,u*.28,u*.15,'#e9f6ff',g*(.5+fl))}ctx.globalAlpha=1;
  blob(-u*.22,0,u*.28,u*.22,INK);blob(-u*.22,0,u*.24,u*.18,'#ffcc22');ctx.fillStyle=INK;for(const bx of[-.32,-.16])ctx.fillRect(bx*u-u*.035,-u*.2,u*.07,u*.4);
  ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-u*.48,0);ctx.lineTo(-u*.62,-u*.04);ctx.lineTo(-u*.62,u*.04);ctx.fill();
  blob(u*.12,0,u*.2,u*.18,INK);blob(u*.12,0,u*.16,u*.14,'#ffcc22');
  for(const g of[-1,1]){blob(u*.2,g*u*.07,u*.06,u*.05,'#fff');blob(u*.22,g*u*.07,u*.03,u*.03,'#d01020');ctx.strokeStyle=INK;ctx.lineWidth=u*.035;ctx.beginPath();ctx.moveTo(u*.13,g*u*.14);ctx.lineTo(u*.27,g*u*.04);ctx.stroke()}
  ctx.restore()}
const SPR_KEYS=['doener','ayran','pizza','chili','gold','baklava','magnet','shield','slow','double'];
function makeSprites(){spr={};for(const k of SPR_KEYS){const sz=S*2.2,px=Math.max(1,Math.ceil(sz*dpr));
  const base=document.createElement('canvas');base.width=base.height=px;const bc=base.getContext('2d');bc.setTransform(dpr,0,0,dpr,0,0);
  withCtx(bc,()=>{const c2=sz/2;k==='doener'||k==='gold'?doener(c2,c2+S*.04,S*1.5):k==='ayran'?ayran(c2,c2+S*.1,S*1.42):k==='pizza'?pizzaD(c2,c2,S*1.4):k==='chili'?jalapeno(c2,c2,S*1.4):k==='baklava'?baklava(c2,c2,S*1.5):k==='magnet'?magnetI(c2,c2,S*1.4):k==='shield'?shieldI(c2,c2,S*1.4):k==='slow'?slowI(c2,c2,S*1.4):doubleI(c2,c2,S*1.4);
    if(k==='gold'){bc.globalCompositeOperation='source-atop';const g=bc.createLinearGradient(0,0,sz,sz);g.addColorStop(0,'rgba(255,240,150,.75)');g.addColorStop(.5,'rgba(236,190,40,.7)');g.addColorStop(1,'rgba(255,250,200,.75)');bc.fillStyle=g;bc.fillRect(0,0,sz,sz);bc.globalCompositeOperation='source-over';bc.fillStyle='#fff';for(const[a,b,r]of[[.3,.32,.09],[.68,.6,.06]]){bc.beginPath();bc.moveTo(sz*a,sz*b-sz*r);bc.lineTo(sz*a+sz*r*.25,sz*b);bc.lineTo(sz*a,sz*b+sz*r);bc.lineTo(sz*a-sz*r*.25,sz*b);bc.closePath();bc.fill()}}});
  const out=document.createElement('canvas');out.width=out.height=px;const oc=out.getContext('2d');
  const rim=(t,col)=>{const tmp=document.createElement('canvas');tmp.width=tmp.height=px;const tc=tmp.getContext('2d');for(const q of[1,.6])for(let a=0;a<24;a++)tc.drawImage(base,Math.cos(a*Math.PI/12)*t*q*dpr,Math.sin(a*Math.PI/12)*t*q*dpr);tc.globalCompositeOperation='source-in';tc.fillStyle=col;tc.fillRect(0,0,px,px);oc.drawImage(tmp,0,0)};
  rim(S*.18,k==='chili'?'#3a0000':INK);rim(S*.11,k==='chili'?'#ff3b30':'#ffffff');oc.drawImage(base,0,0);
  const d=oc.getImageData(0,0,px,px).data;let x0=px,y0=px,x1=0,y1=0;
  for(let yy=0;yy<px;yy++)for(let xx=0;xx<px;xx++)if(d[(yy*px+xx)*4+3]>16){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
  const h=px/2;spr[k]={c:out,sz,bb:x1>x0?{l:(x0-h)/dpr,r:(x1+1-h)/dpr,t:(y0-h)/dpr,b:(y1+1-h)/dpr}:{l:-S,r:S,t:-S,b:S}}}}
const ITC={gold:['255,205,40','#ffcc22'],baklava:['255,200,120','#ffc878'],magnet:['240,60,90','#ff4f6a'],shield:['70,160,255','#4ea6eb'],slow:['120,220,255','#7fd6ff'],double:['170,110,255','#b07aff']};
function drawFood(it,k){const x=(it.x+.5)*S,y=(it.y+.5)*S,bad=k==='chili',hot=k==='pizza',itc=ITC[k],pu=.5+.5*Math.sin(time*5),col=bad?'#ff3b30':hot?'#ff6a2a':itc?itc[1]:'#ffffff',dk=INK;
  if((hot||bad||itc)&&it.life<2.5&&Math.floor(time*8)%2)ctx.globalAlpha=.45;
  ctx.fillStyle=bad?'rgba(150,0,0,.45)':hot?'rgba(110,14,0,.5)':itc?`rgba(${itc[0]},.35)`:'rgba(29,27,76,.3)';rr(x-S/2+1,y-S/2+1,S-2,S-2,S*.2);ctx.fill();
  const gc=bad?'255,40,30':hot?'255,120,50':itc?itc[0]:'255,250,225',gl=ctx.createRadialGradient(x,y,S*.05,x,y,S*1.1);gl.addColorStop(0,`rgba(${gc},${.5+.25*pu})`);gl.addColorStop(1,`rgba(${gc},0)`);ctx.fillStyle=gl;ctx.beginPath();ctx.arc(x,y,S*1.1,0,7);ctx.fill();
  if(!rm)for(const off of[0,.5]){const ph=(time*.9+off)%1;ctx.beginPath();ctx.arc(x,y,S*(.6+ph*1.2),0,7);ctx.lineWidth=S*.15;ctx.strokeStyle=`rgba(29,27,76,${.35*(1-ph)})`;ctx.stroke();ctx.lineWidth=S*.075;ctx.strokeStyle=`rgba(${bad?'255,59,48':hot?'255,106,42':itc?itc[0]:'255,255,255'},${1-ph})`;ctx.stroke()}
  {const e=S*(.6+.08*pu),L=S*.25;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const cx=x+sx*e,cy=y+sy*e;ctx.moveTo(cx,cy-sy*L);ctx.lineTo(cx,cy);ctx.lineTo(cx-sx*L,cy)}
    ctx.strokeStyle=dk;ctx.lineWidth=S*.21;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=S*.1;ctx.stroke()}
  const b=rm?0:Math.abs(Math.sin(time*3.2))*S*.22;
  ctx.fillStyle='rgba(29,27,76,.3)';ctx.beginPath();ctx.ellipse(x,y+S*.42,S*(.44-b/S*.4),S*.13,0,0,7);ctx.fill();
  const sp=spr[k],q=rm?1:1+Math.sin(time*6.4)*.04,bb=sp.bb,lo=-M+1,hx=NX*S+M-1,hy=NY*S+M-1,f=1.08;
  const dx=Math.min(Math.max(x,lo-bb.l*f),hx-bb.r*f),dy=Math.min(Math.max(y-b-S*.05,lo-bb.t*f),hy-bb.b*f);
  ctx.save();ctx.translate(dx,dy);if((hot||bad)&&!rm)ctx.rotate(Math.sin(time*4)*.2);ctx.scale(q,2-q);ctx.drawImage(sp.c,-sp.sz/2,-sp.sz/2,sp.sz,sp.sz);ctx.restore();
  if(bad){const bx=Math.min(Math.max(x+S*.55,S*.55),NX*S-S*.55),by=Math.min(Math.max(dy-S*.75,S*.35),NY*S-S*.35);
    ctx.fillStyle=INK;rr(bx-S*.52,by-S*.31,S*1.04,S*.62,S*.31);ctx.fill();ctx.fillStyle='#eb4f4f';rr(bx-S*.44,by-S*.24,S*.88,S*.48,S*.24);ctx.fill();
    ctx.fillStyle='#fff';ctx.font=`${S*.4}px "Lilita One",Nunito,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('−5',bx,by+S*.01)}
  ctx.globalAlpha=1}

// ---- Schachfiguren (Hindernisse im Schach-Modus) ----
function drawPiece(gx,gy,k,white){const x=(gx+.5)*S,y=(gy+.5)*S,u=S;ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#00000040';ctx.beginPath();ctx.ellipse(u*.08,u*.4,u*.38,u*.12,0,0,7);ctx.fill();
  const g=ctx.createLinearGradient(-u*.35,0,u*.35,0);if(white){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9c9cf')}else{g.addColorStop(0,'#5a5a60');g.addColorStop(1,'#151517')}
  ctx.fillStyle=g;ctx.strokeStyle=white?'#55555c':'#000000';ctx.lineWidth=Math.max(1,u*.05);ctx.lineJoin='round';
  const shape=()=>{ctx.beginPath();
    rrc(ctx,-u*.34,u*.24,u*.68,u*.16,u*.06);
    if(k==='rook'){ctx.rect(-u*.22,-u*.12,u*.44,u*.38);ctx.moveTo(-u*.28,-u*.12);ctx.lineTo(-u*.28,-u*.36);ctx.lineTo(-u*.16,-u*.36);ctx.lineTo(-u*.16,-u*.26);ctx.lineTo(-u*.05,-u*.26);ctx.lineTo(-u*.05,-u*.36);ctx.lineTo(u*.05,-u*.36);ctx.lineTo(u*.05,-u*.26);ctx.lineTo(u*.16,-u*.26);ctx.lineTo(u*.16,-u*.36);ctx.lineTo(u*.28,-u*.36);ctx.lineTo(u*.28,-u*.12);ctx.closePath()}
    else if(k==='knight'){ctx.moveTo(-u*.24,u*.26);ctx.lineTo(-u*.2,-u*.02);ctx.quadraticCurveTo(-u*.3,-u*.18,-u*.12,-u*.34);ctx.lineTo(-u*.04,-u*.44);ctx.lineTo(u*.02,-u*.34);ctx.quadraticCurveTo(u*.24,-u*.3,u*.3,-u*.06);ctx.lineTo(u*.2,u*.02);ctx.lineTo(u*.06,-u*.06);ctx.quadraticCurveTo(u*.18,u*.12,u*.22,u*.26);ctx.closePath()}
    else if(k==='bishop'){ctx.moveTo(-u*.2,u*.26);ctx.quadraticCurveTo(-u*.12,u*.06,-u*.16,-u*.1);ctx.quadraticCurveTo(-u*.16,-u*.3,0,-u*.38);ctx.quadraticCurveTo(u*.16,-u*.3,u*.16,-u*.1);ctx.quadraticCurveTo(u*.12,u*.06,u*.2,u*.26);ctx.closePath();ctx.moveTo(u*.06,-u*.47);ctx.arc(0,-u*.47,u*.06,0,7)}
    else if(k==='queen'){ctx.moveTo(-u*.22,u*.26);ctx.lineTo(-u*.28,-u*.26);ctx.lineTo(-u*.12,-u*.08);ctx.lineTo(0,-u*.34);ctx.lineTo(u*.12,-u*.08);ctx.lineTo(u*.28,-u*.26);ctx.lineTo(u*.22,u*.26);ctx.closePath();for(const bx of[-.28,0,.28]){ctx.moveTo(bx*u+u*.06,(bx?-.3:-.38)*u);ctx.arc(bx*u,(bx?-.3:-.38)*u,u*.06,0,7)}}
    else if(k==='king'){ctx.moveTo(-u*.22,u*.26);ctx.quadraticCurveTo(-u*.3,-u*.12,-u*.16,-u*.2);ctx.lineTo(u*.16,-u*.2);ctx.quadraticCurveTo(u*.3,-u*.12,u*.22,u*.26);ctx.closePath();ctx.rect(-u*.035,-u*.48,u*.07,u*.28);ctx.rect(-u*.11,-u*.4,u*.22,u*.07)}
    else{ctx.moveTo(-u*.18,u*.26);ctx.quadraticCurveTo(-u*.1,u*.02,-u*.08,-u*.08);ctx.lineTo(u*.08,-u*.08);ctx.quadraticCurveTo(u*.1,u*.02,u*.18,u*.26);ctx.closePath();ctx.moveTo(u*.15,-u*.2);ctx.arc(0,-u*.2,u*.15,0,7)}};
  shape();ctx.fill('nonzero');ctx.stroke();
  if(k==='knight'){ctx.fillStyle=white?'#33333a':'#ffffffcc';ctx.beginPath();ctx.arc(u*.04,-u*.24,u*.035,0,7);ctx.fill()}
  ctx.fillStyle=white?'#ffffff99':'#ffffff22';ctx.beginPath();ctx.ellipse(-u*.1,-u*.05,u*.04,u*.14,0,0,7);ctx.fill();
  ctx.restore()}
