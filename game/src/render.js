// All drawing: battlefield, overlays, HUD, side panel and screens.
import { W,H,TILE,COLS,ROWS,BX,BY,PX,PW,COL,TERRAIN,key,clamp } from './config.js';
import { CLASSES } from './units.js';
import { drawTile, drawUnit, rr } from './sprites.js';
import { terrainAt, unitAt, forecast } from './rules.js';

export const BUTTONS=[
  {id:'end',   label:'▶ END TURN', x:PX+14,  y:596, w:200, h:46, color:'#2f7a3d'},
  {id:'undo',  label:'↩ Undo',     x:PX+226, y:596, w:100, h:46, color:'#5a4a30'},
  {id:'wait',  label:'⏸ Wait',     x:PX+338, y:596, w:104, h:46, color:'#5a4a30'},
  {id:'restart',label:'↻ Restart', x:PX+14,  y:652, w:200, h:40, color:'#4a3a28'},
  {id:'mute',  label:'♪ Sound',    x:PX+226, y:652, w:216, h:40, color:'#4a3a28'},
];
export const tileCenter=(x,y)=>({x:BX+x*TILE+TILE/2, y:BY+y*TILE+TILE/2});

function text(ctx,str,x,y,size=16,color=COL.text,align='left',weight=700){
  ctx.fillStyle=color; ctx.font=`${weight} ${size}px Georgia,serif`; ctx.textAlign=align;
  ctx.textBaseline='alphabetic'; ctx.fillText(str,x,y);
}
function panelBox(ctx,x,y,w,h,fill=COL.panel){
  ctx.fillStyle=fill; rr(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle=COL.line; ctx.lineWidth=2; rr(ctx,x,y,w,h,10); ctx.stroke();
}

export function drawBattle(ctx,s,time){
  const pal=s.chapter.palette;
  // backdrop
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#241a10'); g.addColorStop(1,'#171008');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  drawHud(ctx,s,time);
  // board frame
  ctx.fillStyle='#3a2a18'; rr(ctx,BX-8,BY-8,COLS*TILE+16,ROWS*TILE+16,10); ctx.fill();
  ctx.strokeStyle=COL.goldD; ctx.lineWidth=2.5; rr(ctx,BX-8,BY-8,COLS*TILE+16,ROWS*TILE+16,10); ctx.stroke();
  ctx.save(); if(s.fx.shake>0) ctx.translate((Math.random()-0.5)*s.fx.shake,(Math.random()-0.5)*s.fx.shake);
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++)
    drawTile(ctx,s.grid[y][x],x,y,BX+x*TILE,BY+y*TILE,pal,time);
  drawOverlays(ctx,s,time);
  // units sorted by row for overlap
  const sorted=[...s.units].filter(u=>u.alive||u.deathT>0).sort((a,b)=>a.py-b.py);
  for(const u of sorted){
    const c=tileCenter(u.px,u.py);
    if(!u.alive) ctx.globalAlpha=Math.max(0,u.deathT);
    const lift=(s.selected===u)?Math.sin(time*5)*2:0;
    drawUnit(ctx,u,c.x+(u.shake? (Math.random()-0.5)*u.shake:0),c.y-4-lift,1,time);
    ctx.globalAlpha=1;
  }
  s.fx.draw(ctx);
  ctx.restore();
  drawPanel(ctx,s,time);
  if(s.banner) drawBanner(ctx,s,time);
}

function drawOverlays(ctx,s,time){
  const pulse=0.5+Math.sin(time*5)*0.16;
  if(s.threat && s.selected){
    ctx.fillStyle='rgba(229,72,60,0.30)';
    for(const k of s.threat){ const [x,y]=k.split(',').map(Number);
      if(!(s.reach && s.reach.tiles.has(k)))
        ctx.fillRect(BX+x*TILE+2,BY+y*TILE+2,TILE-4,TILE-4);
      ctx.strokeStyle='rgba(255,80,60,0.55)'; ctx.lineWidth=2;
      ctx.strokeRect(BX+x*TILE+5,BY+y*TILE+5,TILE-10,TILE-10); }
  }
  if(s.reach && s.selected){
    for(const k of s.reach.tiles.keys()){ const [x,y]=k.split(',').map(Number);
      ctx.fillStyle=`rgba(63,140,255,${pulse})`;
      ctx.fillRect(BX+x*TILE+2,BY+y*TILE+2,TILE-4,TILE-4);
      ctx.strokeStyle='rgba(190,225,255,0.85)'; ctx.lineWidth=1.6;
      ctx.strokeRect(BX+x*TILE+3,BY+y*TILE+3,TILE-6,TILE-6); }
  }
  // attack / heal targets
  for(const t of s.targets||[]){
    ctx.strokeStyle='#ff3b2e'; ctx.lineWidth=4;
    const px=BX+t.x*TILE, py=BY+t.y*TILE;
    ctx.strokeRect(px+4,py+4,TILE-8,TILE-8);
    ctx.fillStyle='#ff3b2e'; ctx.beginPath();
    ctx.moveTo(px+TILE/2,py+2); ctx.lineTo(px+TILE/2-9,py-11); ctx.lineTo(px+TILE/2+9,py-11); ctx.closePath(); ctx.fill();
  }
  for(const t of s.healTargets||[]){
    ctx.strokeStyle='#43e887'; ctx.lineWidth=4;
    ctx.strokeRect(BX+t.x*TILE+4,BY+t.y*TILE+4,TILE-8,TILE-8);
    text(ctx,'+',BX+t.x*TILE+TILE/2,BY+t.y*TILE+16,26,'#43e887','center',900);
  }
  // path preview
  if(s.path && s.path.length>1){
    ctx.strokeStyle='#fff3b0'; ctx.lineWidth=5; ctx.lineJoin='round'; ctx.lineCap='round';
    ctx.setLineDash([2,10]); ctx.beginPath();
    s.path.forEach((p,i)=>{ const c=tileCenter(p.x,p.y); i?ctx.lineTo(c.x,c.y):ctx.moveTo(c.x,c.y); });
    ctx.stroke(); ctx.setLineDash([]);
    const end=s.path[s.path.length-1], c=tileCenter(end.x,end.y);
    ctx.fillStyle='#fff3b0'; ctx.beginPath(); ctx.arc(c.x,c.y,7,0,7); ctx.fill();
  }
  // selected ring + cursor
  if(s.selected && s.selected.alive){
    const c=tileCenter(s.selected.x,s.selected.y);
    ctx.strokeStyle=COL.gold; ctx.lineWidth=4;
    ctx.beginPath(); ctx.ellipse(c.x,c.y+24,26+Math.sin(time*5)*3,10,0,0,7); ctx.stroke();
  }
  if(s.cursor){ const px=BX+s.cursor.x*TILE, py=BY+s.cursor.y*TILE;
    ctx.strokeStyle='rgba(255,255,255,0.95)'; ctx.lineWidth=3;
    const L=16; ctx.beginPath();
    for(const [cx,cy,dx,dy] of [[px,py,1,1],[px+TILE,py,-1,1],[px,py+TILE,1,-1],[px+TILE,py+TILE,-1,-1]]){
      ctx.moveTo(cx+dx*L,cy); ctx.lineTo(cx,cy); ctx.lineTo(cx,cy+dy*L); }
    ctx.stroke(); }
}

function drawHud(ctx,s,time){
  ctx.fillStyle='#1d1409'; ctx.fillRect(0,0,W,66);
  ctx.fillStyle=COL.gold; ctx.fillRect(0,66,W,3);
  text(ctx,'⚜ ASHEN BANNER',20,42,27,COL.gold,'left',900);
  text(ctx,s.chapter.title,300,30,19,COL.text,'left',900);
  text(ctx,'Objective: '+s.chapter.objective,300,55,16,COL.dim);
  const players=s.units.filter(u=>u.alive&&u.team==='player').length;
  const enemies=s.units.filter(u=>u.alive&&u.team==='enemy').length;
  const phaseCol=s.phase==='player'?'#57a8ff':'#ff6a55';
  panelBox(ctx,838,10,200,46,'#2b2015');
  text(ctx,s.phase==='player'?'◆ YOUR PHASE':'◆ ENEMY PHASE',938,31,17,phaseCol,'center',900);
  text(ctx,`Turn ${s.turn}`,938,52,15,COL.dim,'center');
  panelBox(ctx,1050,10,212,46,'#2b2015');
  text(ctx,`♥ Heroes ${players}`,1106,40,18,'#8fc2ff','center',900);
  text(ctx,`☠ Foes ${enemies}`,1206,40,18,'#ff9a8a','center',900);
}

function drawPanel(ctx,s,time){
  panelBox(ctx,PX,BY-8,PW,ROWS*TILE+16,'#241a10');
  let y=BY+22;
  // turn order strip
  text(ctx,'TURN ORDER',PX+16,y,14,COL.gold,'left',900); y+=8;
  const order=[...s.units].filter(u=>u.alive)
    .sort((a,b)=>(a.team===b.team? b.spd-a.spd : a.team==='player'?-1:1));
  order.slice(0,13).forEach((u,i)=>{
    const x=PX+16+i*33;
    ctx.fillStyle=u.team==='player'?'#23406e':'#6e2a22'; rr(ctx,x,y,30,34,6); ctx.fill();
    ctx.strokeStyle=(s.selected===u)?COL.gold:'rgba(255,255,255,0.25)'; ctx.lineWidth=s.selected===u?3:1.4;
    rr(ctx,x,y,30,34,6); ctx.stroke();
    drawUnit(ctx,u,x+15,y+19,0.42,time,{noBar:true,still:true,portrait:true});
    if(u.acted){ ctx.fillStyle='rgba(0,0,0,0.55)'; rr(ctx,x,y,30,34,6); ctx.fill();
      text(ctx,'✓',x+15,y+24,16,'#cfe8c8','center',900); }
  });
  y+=52;
  const focus=s.forecastTarget? s.selected : (s.selected||s.hoverUnit);
  if(s.forecastTarget && s.selected) y=drawForecast(ctx,s,y);
  else if(focus) y=drawUnitCard(ctx,s,focus,y,time);
  else { panelBox(ctx,PX+14,y,PW-28,128,COL.panel);
    text(ctx,'Select a hero',PX+30,y+36,21,COL.text,'left',900);
    text(ctx,'Blue = where they can move.',PX+30,y+64,16,COL.dim);
    text(ctx,'Red = where they can strike.',PX+30,y+88,16,COL.dim);
    text(ctx,'Forest & hills protect you. Use them!',PX+30,y+112,16,COL.gold);
    y+=140; }
  // terrain info
  const tx=s.cursor?s.cursor.x:(focus?focus.x:0), ty=s.cursor?s.cursor.y:(focus?focus.y:0);
  const terr=terrainAt(s,tx,ty);
  panelBox(ctx,PX+14,y,PW-28,52,'#2e2314');
  text(ctx,`▦ ${terr.name}`,PX+28,y+22,17,COL.gold,'left',900);
  text(ctx,terr.desc,PX+28,y+43,14.5,COL.dim);
  y+=62;
  // combat log
  text(ctx,'BATTLE LOG',PX+16,y+6,14,COL.gold,'left',900); y+=14;
  const lines=s.log.slice(-4);
  lines.forEach((ln,i)=> text(ctx,ln,PX+16,y+18+i*20,14.5,i===lines.length-1?COL.text:COL.dim));
  // buttons
  for(const b of BUTTONS){
    const disabled=(b.id==='end'&&s.phase!=='player')||(b.id==='undo'&&!s.undoState)||(b.id==='wait'&&!s.selected);
    ctx.fillStyle=disabled?'#3a3226':b.color; rr(ctx,b.x,b.y,b.w,b.h,9); ctx.fill();
    ctx.strokeStyle=disabled?'#554a38':COL.goldD; ctx.lineWidth=2; rr(ctx,b.x,b.y,b.w,b.h,9); ctx.stroke();
    const label=b.id==='mute'?(s.muted?'✕ Sound OFF':'♪ Sound ON'):b.label;
    text(ctx,label,b.x+b.w/2,b.y+b.h/2+7,17,disabled?'#8a7a5e':'#fff','center',900);
  }
  text(ctx,'Arrows/WASD cursor · Enter confirm · Esc cancel · E end turn',PX+PW/2,712,13,COL.dim,'center');
}

function drawUnitCard(ctx,s,u,y,time){
  const c=CLASSES[u.cls];
  panelBox(ctx,PX+14,y,PW-28,168,u.team==='player'?'#22334e':'#4e2620');
  ctx.fillStyle='rgba(0,0,0,0.25)'; rr(ctx,PX+26,y+12,86,104,9); ctx.fill();
  drawUnit(ctx,u,PX+69,y+66,1.35,time,{noBar:true,still:true,portrait:true});
  text(ctx,u.name,PX+126,y+38,23,COL.text,'left',900);
  text(ctx,`${c.name} · Lv ${u.level} · ${c.weapon}`,PX+126,y+62,15.5,COL.gold);
  // hp bar
  ctx.fillStyle='#171008'; rr(ctx,PX+126,y+72,300,17,5); ctx.fill();
  const frac=Math.max(0,u.hp/u.maxhp);
  ctx.fillStyle=frac>0.5?'#43c463':frac>0.25?'#e8b64c':'#e5483c';
  if(frac>0){ rr(ctx,PX+128,y+74,296*frac,13,4); ctx.fill(); }
  text(ctx,`HP ${u.hp} / ${u.maxhp}`,PX+276,y+86,14,'#fff','center',900);
  const rng=c.rmin===c.rmax?`${c.rmin}`:`${c.rmin}-${c.rmax}`;
  text(ctx,`ATK ${u.atk}   DEF ${u.def}   SPD ${u.spd}`,PX+126,y+114,17,COL.text,'left',900);
  text(ctx,`MOVE ${u.move}   RANGE ${rng}   CRIT ${c.crit}%`,PX+126,y+138,17,COL.text,'left',900);
  if(u.team==='player'){ ctx.fillStyle='#171008'; rr(ctx,PX+26,y+128,86,10,4); ctx.fill();
    ctx.fillStyle=COL.gold; rr(ctx,PX+27,y+129,84*(u.xp/100),8,3); ctx.fill();
    text(ctx,`XP ${u.xp}`,PX+69,y+152,12,COL.dim,'center'); }
  text(ctx,c.desc,PX+126,y+160,14,COL.dim);
  return y+180;
}

function drawForecast(ctx,s,y){
  const att=s.selected, def=s.forecastTarget;
  const f=forecast(s,att,def);
  panelBox(ctx,PX+14,y,PW-28,196,'#3a1f16');
  text(ctx,'⚔ DAMAGE FORECAST',PX+PW/2,y+28,18,COL.gold,'center',900);
  drawUnit(ctx,att,PX+88,y+78,1.1,0,{noBar:true,still:true,portrait:true});
  drawUnit(ctx,def,PX+PW-88,y+78,1.1,0,{noBar:true,still:true,portrait:true});
  text(ctx,att.name,PX+88,y+126,15,'#8fc2ff','center',900);
  text(ctx,def.name,PX+PW-88,y+126,15,'#ff9a8a','center',900);
  text(ctx,`HP ${att.hp}/${att.maxhp}`,PX+88,y+146,14,COL.dim,'center');
  text(ctx,`HP ${def.hp}/${def.maxhp}`,PX+PW-88,y+146,14,COL.dim,'center');
  text(ctx,'VS',PX+PW/2,y+84,24,COL.gold,'center',900);
  const dmgTxt=f.kill?`${f.dmg}  ☠ LETHAL!`:`${f.dmg} damage`;
  text(ctx,dmgTxt,PX+PW/2,y+116,21,f.kill?'#ff5a4a':'#fff','center',900);
  text(ctx,`Hit ${f.hit}% · Crit ${f.crit}%`,PX+PW/2,y+140,16,COL.text,'center',900);
  const notes=[];
  if(f.defTerrain.avo) notes.push(`${f.defTerrain.name}: +${f.defTerrain.avo} avoid, +${f.defTerrain.def} DEF`);
  if(f.splash) notes.push('Fire splashes adjacent foes');
  if(f.counter) notes.push(`Counter: ${f.counter.dmg} dmg · ${f.counter.hit}% hit`);
  else notes.push('No counterattack');
  notes.slice(0,2).forEach((n,i)=>text(ctx,n,PX+PW/2,y+164+i*19,14.5,i?'#ffb0a0':COL.dim,'center'));
  return y+208;
}

function drawBanner(ctx,s,time){
  const t=s.banner.t, a=t<0.25?t/0.25:t>1.5?Math.max(0,1-(t-1.5)/0.4):1;
  ctx.save(); ctx.globalAlpha=a;
  const w=640,x=(W-w)/2-90,y=300;
  ctx.fillStyle=s.banner.color; rr(ctx,x,y,w,92,12); ctx.fill();
  ctx.strokeStyle=COL.gold; ctx.lineWidth=3.5; rr(ctx,x,y,w,92,12); ctx.stroke();
  text(ctx,s.banner.text,x+w/2,y+46,42,'#fff','center',900);
  if(s.banner.sub) text(ctx,s.banner.sub,x+w/2,y+76,19,'#ffe9b8','center',700);
  ctx.restore();
}

// ---- screens ------------------------------------------------------------
function skyScene(ctx,time,pal){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#2b1d3e'); g.addColorStop(0.45,'#8e4a5a'); g.addColorStop(0.72,'#e8945a'); g.addColorStop(1,'#3a2c1c');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#ffd98a'; ctx.beginPath(); ctx.arc(1010,190,64,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,217,138,0.3)'; ctx.beginPath(); ctx.arc(1010,190,96,0,7); ctx.fill();
  ctx.fillStyle='#4a3560';
  ctx.beginPath(); ctx.moveTo(0,470); ctx.lineTo(220,300); ctx.lineTo(430,470); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(760,470); ctx.lineTo(1020,270); ctx.lineTo(1280,470); ctx.closePath(); ctx.fill();
  // fortress silhouette
  ctx.fillStyle='#241a2e';
  ctx.fillRect(880,330,220,180); ctx.fillRect(850,270,54,240); ctx.fillRect(1076,270,54,240);
  for(let i=0;i<4;i++){ ctx.fillRect(850+i*15,252,10,20); ctx.fillRect(1076+i*15,252,10,20); }
  ctx.fillStyle='#ffd34d';
  for(const [x,y] of [[872,320],[1100,350],[960,390],[1020,430]]) ctx.fillRect(x,y,9,13);
  // banner flag
  ctx.strokeStyle='#171008'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(990,330); ctx.lineTo(990,215); ctx.stroke();
  const wave=Math.sin(time*3.4)*6;
  ctx.fillStyle='#e5483c'; ctx.beginPath(); ctx.moveTo(990,218);
  ctx.quadraticCurveTo(1040,226+wave,1084,240+wave);
  ctx.quadraticCurveTo(1038,254+wave,990,262); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#ffd34d'; ctx.beginPath(); ctx.arc(1022,240+wave*0.6,9,0,7); ctx.fill();
  // ground
  ctx.fillStyle='#2e2416'; ctx.fillRect(0,510,W,210);
  ctx.fillStyle='#3a2e1c'; ctx.beginPath(); ctx.ellipse(640,760,900,240,0,Math.PI,0); ctx.fill();
}
export function drawTitle(ctx,s,time){
  skyScene(ctx,time);
  text(ctx,'⚜',430,86,44,COL.gold,'center',900);
  ctx.save(); ctx.shadowColor='rgba(0,0,0,0.65)'; ctx.shadowBlur=10; ctx.shadowOffsetY=5;
  text(ctx,'ASHEN BANNER',430,178,92,'#ffe9b8','center',900);
  ctx.restore();
  text(ctx,'A TURN-BASED TACTICS CAMPAIGN',430,222,24,COL.gold,'center',900);
  text(ctx,'Five heroes. Three chapters. Terrain decides who lives.',430,258,19,'#f6ead0','center');
  // squad lineup
  const heroes=s.units.filter(u=>u.team==='player');
  heroes.forEach((u,i)=>{ drawUnit(ctx,u,180+i*128,418,1.9,time,{noBar:true,portrait:true}); });
  text(ctx,'Ser Bram · Wren · Ilya · Mother Sera · Kit',430,520,17,COL.dim,'center');
  // buttons
  for(const b of s.menuButtons){
    ctx.fillStyle=b.primary?'#2f7a3d':'#4a3a28'; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.fill();
    ctx.strokeStyle=COL.gold; ctx.lineWidth=2.5; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.stroke();
    text(ctx,b.label,b.x+b.w/2,b.y+b.h/2+9,24,'#fff','center',900);
  }
  if(s.saveNote) text(ctx,s.saveNote,430,700,15,COL.dim,'center');
}
export function drawHelp(ctx,s,time){
  skyScene(ctx,time);
  panelBox(ctx,240,60,800,600,'rgba(30,21,12,0.96)');
  text(ctx,'HOW TO PLAY',640,122,40,COL.gold,'center',900);
  const lines=[
    ['◆  Select a hero','Blue tiles = movement. Red tiles = strike range.'],
    ['◆  Terrain matters','Forest +20 avoid · Hills boost archers · Forts heal.'],
    ['◆  Check the forecast','Damage, hit %, crit % and the counter — before you commit.'],
    ['◆  Mind the counter','Foes strike back if you end inside their range.'],
    ['◆  Zone of control','Stepping beside a foe ends your movement there.'],
    ['◆  Classes combine','Mage fire splashes · Cleric mends · Rogue crits hard.'],
    ['◆  Keys','Arrows/WASD + Enter, Esc cancel, E end turn, M mute.'],
  ];
  lines.forEach((l,i)=>{ text(ctx,l[0],300,182+i*58,21,COL.text,'left',900);
    text(ctx,l[1],300,208+i*58,16.5,COL.dim); });
  const b=s.menuButtons[0];
  ctx.fillStyle='#2f7a3d'; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.fill();
  ctx.strokeStyle=COL.gold; ctx.lineWidth=2.5; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.stroke();
  text(ctx,b.label,b.x+b.w/2,b.y+b.h/2+9,23,'#fff','center',900);
}
export function drawEnd(ctx,s,time){
  drawBattle(ctx,s,time);
  ctx.fillStyle='rgba(12,8,4,0.72)'; ctx.fillRect(0,0,W,H);
  const win=s.screen==='victory'||s.screen==='complete';
  panelBox(ctx,330,120,620,480,win?'#2b2410':'#33161a');
  text(ctx,win?'⚜ VICTORY! ⚜':'✕ DEFEAT',640,205,58,win?COL.gold:'#ff8a7a','center',900);
  text(ctx,s.endTitle||'',640,245,21,COL.text,'center',900);
  if(win){ for(let i=0;i<3;i++){
      ctx.font='64px Georgia'; ctx.textAlign='center';
      ctx.fillStyle=i<s.stars?'#ffd34d':'#554a38';
      ctx.fillText('★',560+i*80,330); }
    text(ctx,s.stars===3?'Flawless command!':s.stars===2?'A hard-won triumph.':'The banner still flies.',640,368,19,COL.dim,'center');
  } else text(ctx,'The banner falls… but heroes rise again.',640,320,20,COL.dim,'center');
  const st=s.stats;
  text(ctx,`Turns: ${st.turns}    Foes felled: ${st.kills}    Heroes standing: ${st.alive}/5`,640,420,19,COL.text,'center',900);
  text(ctx,`Damage dealt: ${st.dealt}    Healing done: ${st.healed}`,640,452,17,COL.dim,'center');
  for(const b of s.menuButtons){
    ctx.fillStyle=b.primary?'#2f7a3d':'#4a3a28'; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.fill();
    ctx.strokeStyle=COL.gold; ctx.lineWidth=2.5; rr(ctx,b.x,b.y,b.w,b.h,11); ctx.stroke();
    text(ctx,b.label,b.x+b.w/2,b.y+b.h/2+8,22,'#fff','center',900);
  }
}
export { text, panelBox };
