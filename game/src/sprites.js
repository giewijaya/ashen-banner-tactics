// Procedural vector art: terrain tiles and unit sprites, drawn on canvas.
// Every class has a distinct silhouette, weapon and colour scheme.
import { TILE } from './config.js';
import { CLASSES } from './units.js';

function hash(x,y,n){ let h=(x*374761393+y*668265263+n*1274126177)>>>0; h=(h^(h>>13))*1274126177>>>0; return ((h^(h>>16))>>>0)/4294967295; }
function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

export function drawTile(ctx, ch, x, y, px, py, pal, time){
  const even=(x+y)%2===0;
  ctx.fillStyle = even?pal.grassA:pal.grassB; ctx.fillRect(px,py,TILE,TILE);
  // grass tufts + speckles (deterministic per tile)
  ctx.strokeStyle=pal.grassD; ctx.lineWidth=2; ctx.lineCap='round';
  for(let i=0;i<5;i++){ const gx=px+6+hash(x,y,i)*52, gy=py+10+hash(x,y,i+9)*46;
    ctx.beginPath(); ctx.moveTo(gx,gy); ctx.lineTo(gx-3,gy-7); ctx.moveTo(gx+3,gy); ctx.lineTo(gx+5,gy-8); ctx.stroke(); }
  if(hash(x,y,31)>0.82){ ctx.fillStyle='#fff3b0'; const fx=px+10+hash(x,y,32)*44, fy=py+10+hash(x,y,33)*44;
    for(let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(fx+Math.cos(i*1.26)*4,fy+Math.sin(i*1.26)*4,3,0,7); ctx.fill(); }
    ctx.fillStyle='#e8b64c'; ctx.beginPath(); ctx.arc(fx,fy,2.6,0,7); ctx.fill(); }

  if(ch==='~'||ch==='='){
    ctx.fillStyle=pal.water; ctx.fillRect(px,py,TILE,TILE);
    ctx.fillStyle=pal.waterD; ctx.fillRect(px,py+TILE-9,TILE,9);
    ctx.strokeStyle='rgba(255,255,255,0.75)'; ctx.lineWidth=2.5;
    for(let i=0;i<3;i++){ const wy=py+13+i*19+Math.sin(time*2+x+i)*2;
      ctx.beginPath(); ctx.moveTo(px+7,wy);
      ctx.quadraticCurveTo(px+20,wy-6,px+33,wy); ctx.quadraticCurveTo(px+46,wy+6,px+57,wy); ctx.stroke(); }
    ctx.fillStyle=pal.sand; ctx.fillRect(px,py,5,TILE); ctx.fillRect(px+TILE-5,py,5,TILE);
  }
  if(ch==='='){ // wooden bridge planks
    ctx.fillStyle='#8a6238'; ctx.fillRect(px,py+7,TILE,TILE-14);
    ctx.fillStyle='#a87a46';
    for(let i=0;i<5;i++) ctx.fillRect(px+3+i*13,py+9,10,TILE-18);
    ctx.strokeStyle='#5f4122'; ctx.lineWidth=2;
    for(let i=0;i<5;i++){ ctx.strokeRect(px+3+i*13,py+9,10,TILE-18); }
    ctx.fillStyle='#6e4f2a'; ctx.fillRect(px,py+4,TILE,6); ctx.fillRect(px,py+TILE-10,TILE,6);
  }
  if(ch==='R'){ ctx.fillStyle='#cbb489'; ctx.fillRect(px,py+14,TILE,TILE-28);
    ctx.fillStyle='#bfa678'; for(let i=0;i<4;i++) ctx.fillRect(px+6+i*16,py+20+hash(x,y,i)*22,8,5); }
  if(ch==='F'){ drawTree(ctx,px+20,py+42,1.05,pal); drawTree(ctx,px+45,py+34,0.8,pal); drawTree(ctx,px+33,py+52,0.66,pal); }
  if(ch==='H'){
    ctx.fillStyle='#a08b5e'; ctx.beginPath(); ctx.moveTo(px+4,py+56);
    ctx.quadraticCurveTo(px+32,py+2,px+60,py+56); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#bda671'; ctx.beginPath(); ctx.moveTo(px+16,py+56);
    ctx.quadraticCurveTo(px+32,py+14,px+48,py+56); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#7c6a44'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.moveTo(px+14,py+46); ctx.quadraticCurveTo(px+32,py+34,px+50,py+46); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(px+25,py+22);
    ctx.quadraticCurveTo(px+32,py+12,px+39,py+22); ctx.quadraticCurveTo(px+32,py+27,px+25,py+22); ctx.fill();
  }
  if(ch==='M'){
    ctx.fillStyle='#7d7d88'; ctx.beginPath(); ctx.moveTo(px+2,py+60); ctx.lineTo(px+32,py+4); ctx.lineTo(px+62,py+60); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#9a9aa6'; ctx.beginPath(); ctx.moveTo(px+32,py+4); ctx.lineTo(px+62,py+60); ctx.lineTo(px+32,py+60); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(px+23,py+22); ctx.lineTo(px+32,py+4); ctx.lineTo(px+41,py+22);
    ctx.lineTo(px+36,py+18); ctx.lineTo(px+32,py+24); ctx.lineTo(px+28,py+18); ctx.closePath(); ctx.fill();
  }
  if(ch==='#'||ch==='O'){
    ctx.fillStyle=ch==='O'?'#8d8578':'#6e6a72'; ctx.fillRect(px+2,py+8,TILE-4,TILE-10);
    ctx.fillStyle=ch==='O'?'#a39a89':'#85818c';
    for(let r=0;r<3;r++) for(let c=0;c<3;c++) ctx.fillRect(px+6+c*20+(r%2)*8,py+24+r*13,16,9);
    ctx.fillStyle=ch==='O'?'#6e675a':'#55525c';
    for(let c=0;c<4;c++) ctx.fillRect(px+3+c*16,py+2,11,13);       // battlements
    if(ch==='O'){ ctx.fillStyle='#e8b64c'; ctx.beginPath(); ctx.arc(px+32,py+38,7,0,7); ctx.fill();
      ctx.fillStyle='#8e2018'; ctx.font='900 11px Georgia'; ctx.textAlign='center'; ctx.fillText('+',px+32,py+42); }
  }
  if(ch==='B'){
    ctx.fillStyle='#d8c9a0'; ctx.beginPath(); ctx.arc(px+32,py+36,23,0,7); ctx.fill();
    ctx.strokeStyle='#9a7422'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(px+32,py+36,23,0,7); ctx.stroke();
    ctx.strokeStyle='#5f4122'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(px+32,py+58); ctx.lineTo(px+32,py+6); ctx.stroke();
    const wave=Math.sin(time*4)*3;
    ctx.fillStyle='#e5483c'; ctx.beginPath(); ctx.moveTo(px+32,py+7);
    ctx.quadraticCurveTo(px+46,py+10+wave,px+57,py+15+wave);
    ctx.quadraticCurveTo(px+45,py+21+wave,px+32,py+25); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#ffd34d'; ctx.beginPath(); ctx.arc(px+41,py+15+wave*0.6,4,0,7); ctx.fill();
  }
  ctx.strokeStyle='rgba(30,45,20,0.16)'; ctx.lineWidth=1; ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1);
}
function drawTree(ctx,x,y,s,pal){
  ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x,y+4,15*s,5*s,0,0,7); ctx.fill();
  ctx.fillStyle='#6e4a26'; ctx.fillRect(x-3*s,y-12*s,6*s,14*s);
  const greens=['#2f6e33','#3c8a42','#4da653'];
  for(let i=0;i<3;i++){ ctx.fillStyle=greens[i];
    ctx.beginPath(); ctx.moveTo(x-17*s+i*3*s,y-8*s-i*11*s); ctx.lineTo(x,y-34*s-i*10*s);
    ctx.lineTo(x+17*s-i*3*s,y-8*s-i*11*s); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle='rgba(255,220,120,0.5)'; ctx.beginPath(); ctx.arc(x-5*s,y-30*s,3*s,0,7); ctx.fill();
}

// ---- unit sprites -------------------------------------------------------
export function drawUnit(ctx, u, cx, cy, scale=1, time=0, opts={}){
  const c=CLASSES[u.cls], s=scale*(c.boss?1.32:1);
  const bob=opts.still?0:Math.sin(time*3+u.bob)*1.6;
  ctx.save(); ctx.translate(cx,cy+bob); ctx.scale(s,s);
  if(u.acted&&u.team==='player'&&!opts.portrait) ctx.globalAlpha=0.55;
  // shadow + team ring
  ctx.fillStyle='rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0,24,17,6,0,0,7); ctx.fill();
  ctx.strokeStyle=u.team==='player'?'#57a8ff':'#ff6a55'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.ellipse(0,24,18,6.5,0,0,7); ctx.stroke();
  if(u.cls==='wolf'){ drawWolf(ctx,c); ctx.restore(); afterUnit(ctx,u,cx,cy,scale,opts); return; }
  const dir = u.team==='player'?1:-1;
  // legs / robe
  if(['mage','cleric','darkmage'].includes(u.cls)){
    ctx.fillStyle=c.color; ctx.beginPath(); ctx.moveTo(-11,24); ctx.lineTo(-7,-6); ctx.lineTo(7,-6); ctx.lineTo(11,24); ctx.closePath(); ctx.fill();
    ctx.fillStyle=c.accent; ctx.fillRect(-11,19,22,4);
  } else {
    ctx.fillStyle='#3a3230'; ctx.fillRect(-9,8,7,15); ctx.fillRect(3,8,7,15);
    ctx.fillStyle='#241a10'; ctx.fillRect(-10,21,9,4); ctx.fillRect(2,21,9,4);
    ctx.fillStyle=c.color; rr(ctx,-11,-10,22,20,6); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.18)'; rr(ctx,-11,2,22,8,4); ctx.fill();
    ctx.fillStyle=c.accent; ctx.fillRect(-11,-2,22,4);           // belt / sash
  }
  // team sash diagonal
  ctx.strokeStyle=u.team==='player'?'#bfe0ff':'#ffb0a0'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-9,-8); ctx.lineTo(9,8); ctx.stroke();
  // head
  ctx.fillStyle=c.skin; ctx.beginPath(); ctx.arc(0,-17,8.5,0,7); ctx.fill();
  ctx.fillStyle='#241a10'; ctx.beginPath(); ctx.arc(dir*3,-18,1.7,0,7); ctx.fill();
  drawHeadgear(ctx,u,c,dir);
  drawWeapon(ctx,u,c,dir,time);
  if(u.flash>0){ ctx.globalAlpha=Math.min(0.85,u.flash); ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(0,-2,24,0,7); ctx.fill(); ctx.globalAlpha=1; }
  ctx.restore();
  afterUnit(ctx,u,cx,cy,scale,opts);
}
function afterUnit(ctx,u,cx,cy,scale,opts){
  if(opts.noBar) return;
  const w=44*scale, x=cx-w/2, y=cy+27*scale;
  ctx.fillStyle='rgba(15,10,5,0.85)'; rr(ctx,x-1,y-1,w+2,8*scale+2,3); ctx.fill();
  const frac=Math.max(0,u.hp/u.maxhp);
  ctx.fillStyle=frac>0.5?'#43c463':frac>0.25?'#e8b64c':'#e5483c';
  if(frac>0){ rr(ctx,x,y,w*frac,8*scale,3); ctx.fill(); }
  ctx.fillStyle='#fff'; ctx.font=`900 ${Math.round(10*scale)}px Georgia`; ctx.textAlign='center';
  ctx.fillText(String(u.hp),cx,y+8*scale-0.5);
  if(CLASSES[u.cls].boss){ ctx.fillStyle='#ffd34d'; ctx.font='900 13px Georgia';
    ctx.strokeStyle='rgba(0,0,0,0.8)'; ctx.lineWidth=3;
    ctx.strokeText('★ VEX ★',cx,cy-46*scale); ctx.fillText('★ VEX ★',cx,cy-46*scale); }
}
function drawHeadgear(ctx,u,c,dir){
  ctx.fillStyle=c.color;
  if(u.cls==='knight'||u.cls==='warlord'){
    ctx.fillStyle=u.cls==='warlord'?'#1c1c22':'#c8ccd4';
    ctx.beginPath(); ctx.arc(0,-18,9.5,Math.PI,0); ctx.fill(); ctx.fillRect(-9.5,-18,19,5);
    ctx.fillStyle=c.accent; ctx.beginPath(); ctx.moveTo(0,-27); ctx.quadraticCurveTo(dir*10,-30,dir*13,-22);
    ctx.quadraticCurveTo(dir*5,-23,0,-22); ctx.closePath(); ctx.fill();   // plume
    if(u.cls==='warlord'){ ctx.fillStyle='#e5483c';
      ctx.beginPath(); ctx.moveTo(-8,-24); ctx.lineTo(-15,-34); ctx.lineTo(-4,-28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8,-24); ctx.lineTo(15,-34); ctx.lineTo(4,-28); ctx.closePath(); ctx.fill(); }
  } else if(u.cls==='archer'||u.cls==='gobarcher'){
    ctx.beginPath(); ctx.arc(0,-19,9.5,Math.PI*0.95,Math.PI*2.05); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-9,-19); ctx.lineTo(0,-31); ctx.lineTo(9,-19); ctx.closePath(); ctx.fill(); // hood peak
    if(u.cls==='gobarcher'){ ctx.fillStyle=c.skin;
      ctx.beginPath(); ctx.moveTo(-8,-19); ctx.lineTo(-17,-23); ctx.lineTo(-8,-14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8,-19); ctx.lineTo(17,-23); ctx.lineTo(8,-14); ctx.closePath(); ctx.fill(); }
  } else if(u.cls==='mage'||u.cls==='darkmage'){
    ctx.beginPath(); ctx.moveTo(-13,-19); ctx.lineTo(2,-40); ctx.lineTo(13,-19); ctx.closePath(); ctx.fill();
    ctx.fillRect(-14,-21,28,4); ctx.fillStyle=c.accent; ctx.beginPath(); ctx.arc(2,-40,3.4,0,7); ctx.fill();
  } else if(u.cls==='cleric'){
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,-20,9,Math.PI,0); ctx.fill();
    ctx.fillStyle=c.accent; ctx.fillRect(-1.6,-32,3.2,9); ctx.fillRect(-4.5,-29.5,9,3.2);
  } else if(u.cls==='rogue'){
    ctx.fillStyle='#1f4d4d'; ctx.fillRect(-9,-24,18,7);
    ctx.beginPath(); ctx.arc(0,-19,9.5,Math.PI,0); ctx.fill();
  } else if(u.cls==='brute'){
    ctx.fillStyle='#2b1c10'; ctx.beginPath(); ctx.arc(0,-21,9,Math.PI,0); ctx.fill();
    ctx.fillRect(-9,-22,4,12); ctx.fillRect(5,-22,4,12);
    ctx.strokeStyle='#e8dcc0'; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(-13,-25); ctx.quadraticCurveTo(-17,-31,-13,-35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13,-25); ctx.quadraticCurveTo(17,-31,13,-35); ctx.stroke();
  }
}
function drawWeapon(ctx,u,c,dir,time){
  ctx.save(); ctx.translate(dir*12,-4); ctx.scale(dir,1);
  ctx.lineCap='round';
  if(u.cls==='knight'||u.cls==='warlord'){
    ctx.strokeStyle='#dfe6ee'; ctx.lineWidth=4.5;
    ctx.beginPath(); ctx.moveTo(0,4); ctx.lineTo(13,-17); ctx.stroke();
    ctx.fillStyle='#dfe6ee'; ctx.beginPath(); ctx.moveTo(13,-17); ctx.lineTo(18,-22); ctx.lineTo(16,-13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=c.accent; ctx.lineWidth=3.4; ctx.beginPath(); ctx.moveTo(-4,-2); ctx.lineTo(4,6); ctx.stroke();
    // shield on other arm
    ctx.fillStyle=c.color; ctx.beginPath(); ctx.moveTo(-24,-12); ctx.lineTo(-13,-12); ctx.lineTo(-13,2);
    ctx.quadraticCurveTo(-18,10,-24,2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=c.accent; ctx.lineWidth=2.4; ctx.stroke();
    ctx.fillStyle=c.accent; ctx.beginPath(); ctx.arc(-18.5,-4,3.4,0,7); ctx.fill();
  } else if(u.cls==='archer'||u.cls==='gobarcher'){
    ctx.strokeStyle='#7a5228'; ctx.lineWidth=3.6;
    ctx.beginPath(); ctx.arc(4,-6,17,-1.25,1.25); ctx.stroke();
    ctx.strokeStyle='#f2ead8'; ctx.lineWidth=1.6;
    const tx=4+Math.cos(1.25)*17, ty=-6+Math.sin(1.25)*17, bx=4+Math.cos(-1.25)*17, by=-6+Math.sin(-1.25)*17;
    ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(tx,ty); ctx.stroke();
    ctx.strokeStyle='#e8dcc0'; ctx.lineWidth=2.6;
    ctx.beginPath(); ctx.moveTo(-4,-6); ctx.lineTo(17,-6); ctx.stroke();
    ctx.fillStyle='#ddd'; ctx.beginPath(); ctx.moveTo(22,-6); ctx.lineTo(15,-9.5); ctx.lineTo(15,-2.5); ctx.closePath(); ctx.fill();
  } else if(u.cls==='mage'||u.cls==='darkmage'){
    ctx.fillStyle=c.accent; rr(ctx,-2,-2,15,18,2); ctx.fill();
    ctx.fillStyle='#fff3d8'; rr(ctx,1,1,11,13,2); ctx.fill();
    const pulse=1+Math.sin(time*5)*0.25;
    ctx.fillStyle=u.cls==='mage'?'#ff9a3c':'#c65df0';
    ctx.beginPath(); ctx.arc(15,-14,6*pulse,0,7); ctx.fill();
    ctx.fillStyle='#fff3b0'; ctx.beginPath(); ctx.arc(15,-14,2.8*pulse,0,7); ctx.fill();
  } else if(u.cls==='cleric'){
    ctx.strokeStyle='#8a6238'; ctx.lineWidth=3.6;
    ctx.beginPath(); ctx.moveTo(2,16); ctx.lineTo(6,-20); ctx.stroke();
    ctx.strokeStyle=c.accent; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.moveTo(6,-27); ctx.lineTo(6,-15); ctx.moveTo(0,-21); ctx.lineTo(12,-21); ctx.stroke();
    ctx.fillStyle='rgba(143,232,168,0.8)'; ctx.beginPath(); ctx.arc(6,-21,5+Math.sin(time*4)*1.4,0,7); ctx.fill();
  } else if(u.cls==='rogue'){
    ctx.strokeStyle='#dfe6ee'; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.moveTo(0,2); ctx.lineTo(13,-9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22,4); ctx.lineTo(-11,-7); ctx.stroke();
    ctx.fillStyle=c.accent; ctx.beginPath(); ctx.arc(0,2,2.6,0,7); ctx.arc(-22,4,2.6,0,7); ctx.fill();
  } else if(u.cls==='brute'){
    ctx.strokeStyle='#7a5228'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(-2,10); ctx.lineTo(9,-16); ctx.stroke();
    ctx.fillStyle='#c8ccd4'; ctx.beginPath(); ctx.moveTo(9,-20);
    ctx.quadraticCurveTo(24,-16,21,-2); ctx.quadraticCurveTo(13,-6,8,-6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawWolf(ctx,c){
  ctx.fillStyle=c.color;
  ctx.beginPath(); ctx.ellipse(0,8,20,11,0,0,7); ctx.fill();                    // body
  ctx.fillRect(-16,14,6,11); ctx.fillRect(10,14,6,11);                          // legs
  ctx.fillStyle='#241a10'; ctx.fillRect(-17,23,8,3.4); ctx.fillRect(9,23,8,3.4);
  ctx.strokeStyle=c.color; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-19,2); ctx.quadraticCurveTo(-29,-6,-26,-16); ctx.stroke(); // tail
  ctx.fillStyle=c.color; ctx.beginPath(); ctx.arc(18,-2,10,0,7); ctx.fill();    // head
  ctx.beginPath(); ctx.moveTo(11,-10); ctx.lineTo(13,-20); ctx.lineTo(18,-11); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20,-11); ctx.lineTo(24,-20); ctx.lineTo(27,-10); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8a7a68'; ctx.beginPath(); ctx.ellipse(27,2,7,5,0,0,7); ctx.fill(); // muzzle
  ctx.fillStyle='#1c1410'; ctx.beginPath(); ctx.arc(33,0,2.6,0,7); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(24,6); ctx.lineTo(26,11); ctx.lineTo(28,6); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e5483c'; ctx.beginPath(); ctx.arc(20,-5,2.4,0,7); ctx.fill();  // eye
  ctx.strokeStyle='#e5483c'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(9,-8); ctx.quadraticCurveTo(14,2,10,10); ctx.stroke(); // collar
}
export { rr };
