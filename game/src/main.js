// Ashen Banner — game state machine, turn flow, combat choreography.
import { W,H,TILE,BX,BY,key,clamp,ease,lerp } from './config.js';
import { CHAPTERS } from './maps.js';
import { CLASSES,HEROES,makeUnit } from './units.js';
import { reachable,pathTo,targetsFrom,healTargetsFrom,threatTiles,forecast,strike,gainXp,unitAt,tileAt } from './rules.js';
import { planUnit } from './ai.js';
import { Effects } from './effects.js';
import { drawBattle,drawTitle,drawHelp,drawEnd,tileCenter } from './render.js';
import { attachInput } from './input.js';
import { sfx,toggleMute,isMuted } from './audio.js';
import { makeRng,seedFromUrl } from './rng.js';
import { stageShot } from './shots.js';

const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');

const game={
  screen:'title', chapterIndex:0, chapter:CHAPTERS[0], grid:CHAPTERS[0].grid,
  units:[], turn:1, phase:'player', selected:null, reach:null, threat:null,
  targets:[], healTargets:[], forecastTarget:null, healChoice:null, path:null,
  cursor:{x:1,y:3}, hoverUnit:null, log:[], banner:null, fx:new Effects(),
  busy:false, mode:'idle', undoState:null, muted:false, stars:0, endTitle:'',
  stats:{turns:1,kills:0,dealt:0,healed:0,alive:5}, menuButtons:[], saveNote:'',
  rng:makeRng(seedFromUrl()), tweens:[], heroState:null, time:0,
};
window.__game=game;

function saveProgress(){
  try{ localStorage.setItem('ashen-banner',JSON.stringify({chapter:game.chapterIndex})); }catch(e){}
}
function loadProgress(){
  try{ const v=JSON.parse(localStorage.getItem('ashen-banner')||'null');
    if(v&&v.chapter>0) game.saveNote=`Saved campaign: Chapter ${v.chapter+1} unlocked — Start resumes there.`;
    return v?v.chapter:0; }catch(e){ return 0; }
}
let savedChapter=loadProgress();

game.place=(u,x,y)=>{ u.x=x; u.y=y; u.px=x; u.py=y; };

game.loadChapter=(idx,fresh=false)=>{
  game.chapterIndex=idx; game.chapter=CHAPTERS[idx]; game.grid=game.chapter.grid;
  game.turn=1; game.phase='player'; game.selected=null; game.reach=null; game.threat=null;
  game.targets=[]; game.healTargets=[]; game.forecastTarget=null; game.path=null;
  game.undoState=null; game.mode='idle'; game.busy=false; game.tweens=[];
  game.stats={turns:1,kills:0,dealt:0,healed:0,alive:5};
  const heroes=HEROES.map((h,i)=>{
    const u=makeUnit(h.cls,'player',...game.chapter.heroes[i],h.name,
      (!fresh&&game.heroState)?game.heroState[i].level:1);
    if(!fresh&&game.heroState){ const s=game.heroState[i];
      u.xp=s.xp; u.maxhp=s.maxhp; u.hp=s.maxhp; u.atk=s.atk; u.def=s.def; }
    return u;
  });
  const foes=game.chapter.enemies.map(([cls,x,y])=>
    makeUnit(cls,'enemy',x,y,CLASSES[cls].name,1));
  game.units=[...heroes,...foes];
  game.log=[game.chapter.title, game.chapter.intro, 'Objective: '+game.chapter.objective];
  game.screen='battle';
  game.cursor={x:heroes[0].x,y:heroes[0].y};
  showBanner(game.chapter.title.split('—')[1]?.trim()||game.chapter.title,
    'Objective: '+game.chapter.objective,'rgba(35,64,110,0.95)');
};

game.toTitle=()=>{
  if(!game.units.length||game.screen==='title'&&!game.units.some(u=>u.team==='player')){
    game.chapter=CHAPTERS[0]; game.grid=game.chapter.grid;
    game.units=HEROES.map((h,i)=>makeUnit(h.cls,'player',...game.chapter.heroes[i],h.name));
  }
  game.screen='title'; game.banner=null;
  game.menuButtons=[
    {id:'start',label:savedChapter>0?`▶ Continue — Chapter ${savedChapter+1}`:'▶ Start Campaign',x:255,y:538,w:350,h:56,primary:true},
    {id:'help',label:'? How to Play',x:255,y:606,w:350,h:48},
  ];
};

function showBanner(text,sub,color){ game.banner={text,sub,color,t:0}; }

game.selectUnit=(u)=>{
  game.selected=u; game.mode='selected'; game.forecastTarget=null; game.healChoice=null;
  game.reach=reachable(game,u);
  game.threat=CLASSES[u.cls].heal?null:threatTiles(game,u,game.reach);
  game.targets=targetsFrom(game,u,u.x,u.y);
  game.healTargets=healTargetsFrom(game,u,u.x,u.y);
  sfx.select();
};
function clearSelection(){
  game.selected=null; game.reach=null; game.threat=null; game.targets=[];
  game.healTargets=[]; game.forecastTarget=null; game.healChoice=null; game.path=null; game.mode='idle';
}
function refreshTargets(){
  const u=game.selected; if(!u) return;
  game.targets=targetsFrom(game,u,u.x,u.y);
  game.healTargets=healTargetsFrom(game,u,u.x,u.y);
}

game.hover=(x,y)=>{
  game.cursor={x,y}; game.hoverUnit=unitAt(game,x,y);
  if(game.selected&&game.mode==='selected'&&game.reach&&game.reach.tiles.has(key(x,y)))
    game.path=pathTo(game.reach,x,y);
  else if(game.mode==='selected') game.path=null;
};

game.clickTile=(x,y)=>{
  if(game.busy||game.phase!=='player'||game.screen!=='battle') return;
  game.cursor={x,y};
  const clicked=unitAt(game,x,y);
  const sel=game.selected;
  // confirm / choose attack target
  if(sel&&clicked&&game.targets.includes(clicked)){
    if(game.forecastTarget===clicked){ doCombat(sel,clicked,()=>afterAction(sel)); }
    else { game.forecastTarget=clicked; game.healChoice=null; sfx.select();
      game.log.push(`Forecast: ${sel.name} → ${clicked.name}. Click again to strike!`); }
    return;
  }
  if(sel&&clicked&&game.healTargets.includes(clicked)){
    if(game.healChoice===clicked){ doHeal(sel,clicked,()=>afterAction(sel)); }
    else { game.healChoice=clicked; game.forecastTarget=null;
      game.log.push(`Mend ${clicked.name} for ${CLASSES[sel.cls].heal} HP? Click again.`); sfx.select(); }
    return;
  }
  if(clicked&&clicked.team==='player'&&!clicked.acted&&clicked!==sel){ game.selectUnit(clicked); return; }
  if(sel&&clicked===sel){ // click self: wait (after move) or cancel
    if(game.mode==='moved') finishUnit(sel); else clearSelection();
    return;
  }
  if(sel&&game.mode==='selected'&&game.reach&&game.reach.tiles.has(key(x,y))&&!(x===sel.x&&y===sel.y)){
    game.undoState={unit:sel,x:sel.x,y:sel.y};
    const path=pathTo(game.reach,x,y);
    game.path=null; game.reach=null; game.threat=null;
    animateMove(sel,path,()=>{
      game.mode='moved'; refreshTargets();
      if(tileAt(game,sel.x,sel.y)==='B'&&game.chapter.kind==='seize') return game.winChapter();
      if(!game.targets.length&&!game.healTargets.length)
        game.log.push(`${sel.name} moved. Click them again (or Wait) to finish.`);
      else game.log.push(`${sel.name} moved — choose a target, or Wait.`);
    });
    return;
  }
  if(sel&&game.mode==='selected'&&!clicked) clearSelection();
};

function animateMove(u,path,done){
  if(!path||path.length<2){ done&&done(); return; }
  game.busy=true; sfx.move();
  let i=0;
  const step=()=>{
    if(i>=path.length-1){ u.px=u.x; u.py=u.y; game.busy=false; done&&done(); return; }
    const a=path[i],b=path[i+1]; i++;
    addTween(0.13,k=>{ u.px=lerp(a.x,b.x,k); u.py=lerp(a.y,b.y,k); },()=>{
      u.x=b.x; u.y=b.y; u.px=b.x; u.py=b.y; step(); });
  };
  step();
}
function addTween(dur,update,done){ game.tweens.push({t:0,dur,update,done}); }
function delay(dur,done){ addTween(dur,()=>{},done); }

function doCombat(att,def,done){
  game.busy=true; game.forecastTarget=null;
  const ac=tileCenter(att.x,att.y), dc=tileCenter(def.x,def.y);
  const ranged=Math.abs(att.x-def.x)+Math.abs(att.y-def.y)>1;
  const kind=att.cls==='archer'||att.cls==='gobarcher'?'arrow':
             (att.cls==='mage'||att.cls==='darkmage')?'fire':null;
  const resolve=()=>{
    const r=strike(game,att,def);
    if(att.team==='player'&&r.hit) game.stats.dealt+=r.dmg;
    if(r.hit){
      game.fx.burst(dc.x,dc.y-8,r.crit?'#ffd34d':'#ff8a6a',r.crit?30:18,r.crit?220:150);
      game.fx.float(dc.x,dc.y-38,(r.crit?'CRIT ':'')+'-'+r.dmg,r.crit?'#ffd34d':'#fff',r.crit);
      if(r.crit){ game.fx.shake=7; sfx.crit(); }
      game.log.push(`${att.name} hits ${def.name} for ${r.dmg}${r.crit?' (CRIT!)':''}.`);
      for(const sp of r.splashed){ const c=tileCenter(sp.unit.x,sp.unit.y);
        game.fx.burst(c.x,c.y-8,'#ff9a3c',14,130);
        game.fx.float(c.x,c.y-38,'-'+sp.dmg,'#ffb27a');
        game.log.push(`  splash burns ${sp.unit.name} for ${sp.dmg}.`); }
    } else {
      game.fx.float(dc.x,dc.y-38,'MISS','#bfe0ff',true);
      game.fx.float(dc.x,dc.y-8,r.reason,'#ffe9b8');
      sfx.miss();
      game.log.push(`${att.name} misses ${def.name} — ${r.reason}`);
    }
    gainXp(game,att,r.killed?55:r.hit?30:12,game.log);
    for(const sp of r.splashed) if(!sp.unit.alive) onDeath(sp.unit,att);
    if(r.killed) onDeath(def,att);
    delay(0.42,()=>{
      // counterattack
      const f=forecast(game,def,att);
      if(def.alive&&att.alive&&f.counter&&Math.abs(att.x-def.x)+Math.abs(att.y-def.y)>=CLASSES[def.cls].rmin
         &&Math.abs(att.x-def.x)+Math.abs(att.y-def.y)<=CLASSES[def.cls].rmax){
        game.log.push(`${def.name} counterattacks!`);
        doStrikeOnly(def,att,()=>{ game.busy=false; done&&done(); });
      } else { game.busy=false; done&&done(); }
    });
  };
  if(kind){ if(kind==='arrow')sfx.bow(); else sfx.fire();
    game.fx.projectile(ac.x,ac.y-22,dc.x,dc.y-16,kind,resolve);
  } else { // melee lunge
    sfx.sword();
    const ox=att.px,oy=att.py, dx=(def.x-att.x)*0.42, dy=(def.y-att.y)*0.42;
    addTween(0.14,k=>{ att.px=ox+dx*ease(k); att.py=oy+dy*ease(k); },()=>{
      resolve();
      addTween(0.2,k=>{ att.px=lerp(ox+dx,ox,ease(k)); att.py=lerp(oy+dy,oy,ease(k)); });
    });
  }
}
function doStrikeOnly(att,def,done){
  const ac=tileCenter(att.x,att.y), dc=tileCenter(def.x,def.y);
  const kind=att.cls==='archer'||att.cls==='gobarcher'?'arrow':
             (att.cls==='mage'||att.cls==='darkmage')?'fire':null;
  const resolve=()=>{
    const r=strike(game,att,def);
    if(r.hit){ game.fx.burst(dc.x,dc.y-8,'#ff8a6a',16,150);
      game.fx.float(dc.x,dc.y-38,'-'+r.dmg,r.crit?'#ffd34d':'#fff',r.crit);
      game.log.push(`${att.name} counters for ${r.dmg}.`);
      if(r.killed) onDeath(def,att);
    } else { game.fx.float(dc.x,dc.y-38,'MISS','#bfe0ff',true); sfx.miss();
      game.log.push(`${att.name}'s counter misses — ${r.reason}`); }
    delay(0.5,done);
  };
  if(kind){ kind==='arrow'?sfx.bow():sfx.fire();
    game.fx.projectile(ac.x,ac.y-22,dc.x,dc.y-16,kind,resolve);
  } else { sfx.sword();
    const ox=att.px,oy=att.py,dx=(def.x-att.x)*0.42,dy=(def.y-att.y)*0.42;
    addTween(0.14,k=>{att.px=ox+dx*ease(k);att.py=oy+dy*ease(k);},()=>{
      resolve(); addTween(0.2,k=>{att.px=lerp(ox+dx,ox,ease(k));att.py=lerp(oy+dy,oy,ease(k));}); });
  }
}
function onDeath(u,killer){
  u.deathT=1; sfx.death();
  const c=tileCenter(u.x,u.y);
  game.fx.burst(c.x,c.y-10,u.team==='player'?'#8fc2ff':'#ff8a6a',30,190,0.8,5);
  game.fx.float(c.x,c.y-52,u.team==='player'?u.name+' falls!':'☠ '+u.name,'#ffd34d',true);
  game.log.push(`${u.name} is defeated!`);
  if(u.team==='enemy') game.stats.kills++;
}
function doHeal(healer,ally,done){
  game.busy=true; game.healChoice=null; sfx.heal();
  const c=tileCenter(ally.x,ally.y);
  game.fx.sparkle(c.x,c.y-6);
  const amount=Math.min(CLASSES[healer.cls].heal,ally.maxhp-ally.hp);
  ally.hp+=amount; game.stats.healed+=amount;
  game.fx.float(c.x,c.y-42,'+'+amount,'#8fe8a8',true);
  game.log.push(`${healer.name} mends ${ally.name} for ${amount} HP.`);
  gainXp(game,healer,30,game.log);
  delay(0.6,()=>{ game.busy=false; done&&done(); });
}
function afterAction(u){ finishUnit(u); }
function finishUnit(u){
  u.acted=true; game.undoState=null; clearSelection();
  if(checkEnd()) return;
  if(game.phase==='player'&&game.units.filter(v=>v.alive&&v.team==='player').every(v=>v.acted))
    delay(0.4,()=>game.endTurn());
}
function checkEnd(){
  const foes=game.units.filter(u=>u.alive&&u.team==='enemy');
  const heroes=game.units.filter(u=>u.alive&&u.team==='player');
  if(!heroes.length){ game.loseChapter(); return true; }
  if(!foes.length){ game.winChapter(); return true; } // routed: wins any chapter
  if(game.chapter.kind==='boss'&&!game.units.some(u=>u.cls==='warlord'&&u.alive)){ game.winChapter(); return true; }
  if(game.chapter.kind==='seize'&&heroes.some(u=>tileAt(game,u.x,u.y)==='B')){ game.winChapter(); return true; }
  return false;
}
game.winChapter=(staged=false)=>{
  const heroes=game.units.filter(u=>u.team==='player');
  game.stats.turns=game.turn; game.stats.alive=heroes.filter(u=>u.alive).length;
  game.stars=game.stats.alive>=5&&game.turn<=8?3:game.stats.alive>=4?2:1;
  game.heroState=heroes.map(u=>({level:u.level,xp:u.xp,maxhp:u.maxhp,atk:u.atk,def:u.def}));
  const last=game.chapterIndex>=CHAPTERS.length-1;
  game.screen=last?'complete':'victory';
  game.endTitle=last?'Warlord Vex has fallen. The Ashen Banner flies free!'
    :game.chapter.title+' — complete!';
  game.menuButtons=last
    ?[{id:'again',label:'▶ Play Again',x:470,y:492,w:340,h:56,primary:true},
      {id:'title',label:'Title Screen',x:470,y:558,w:340,h:46}]
    :[{id:'next',label:`▶ Next: Chapter ${game.chapterIndex+2}`,x:450,y:492,w:380,h:56,primary:true},
      {id:'title',label:'Title Screen',x:470,y:558,w:340,h:46}];
  savedChapter=Math.min(CHAPTERS.length-1,game.chapterIndex+1); saveProgress();
  if(!staged) sfx.victory();
};
game.loseChapter=()=>{
  game.stats.turns=game.turn; game.stats.alive=0;
  game.screen='defeat'; game.endTitle=game.chapter.title;
  game.menuButtons=[{id:'retry',label:'↻ Retry Chapter',x:470,y:492,w:340,h:56,primary:true},
    {id:'title',label:'Title Screen',x:470,y:558,w:340,h:46}];
  sfx.defeat();
};

game.endTurn=()=>{
  if(game.phase!=='player'||game.busy) return;
  clearSelection(); game.undoState=null; game.phase='enemy';
  showBanner('ENEMY PHASE','Hold the line!','rgba(110,32,24,0.95)'); sfx.enemy();
  const foes=game.units.filter(u=>u.alive&&u.team==='enemy');
  let i=0;
  const next=()=>{
    if(game.screen!=='battle') return;
    if(checkEnd()) return;
    if(i>=foes.length) return startPlayerPhase();
    const u=foes[i++];
    if(!u.alive) return next();
    // fort healing
    if(tileAt(game,u.x,u.y)==='O'&&u.hp<u.maxhp){ u.hp=Math.min(u.maxhp,u.hp+4);
      const c=tileCenter(u.x,u.y); game.fx.float(c.x,c.y-40,'+4','#8fe8a8'); }
    const plan=planUnit(game,u);
    const reach=reachable(game,u);
    const path=pathTo(reach,plan.x,plan.y);
    delay(0.16,()=>animateMove(u,path.length?path:[{x:u.x,y:u.y}],()=>{
      u.x=plan.x; u.y=plan.y; u.px=plan.x; u.py=plan.y;
      if(plan.heal&&plan.heal.alive) doHeal(u,plan.heal,()=>delay(0.15,next));
      else if(plan.target&&plan.target.alive) doCombat(u,plan.target,()=>delay(0.15,next));
      else delay(0.12,next);
    }));
  };
  delay(0.6,next);
};
function startPlayerPhase(){
  game.turn++; game.stats.turns=game.turn; game.phase='player';
  for(const u of game.units){ u.acted=false;
    if(u.alive&&tileAt(game,u.x,u.y)==='O'&&u.hp<u.maxhp){
      u.hp=Math.min(u.maxhp,u.hp+4);
      const c=tileCenter(u.x,u.y); game.fx.float(c.x,c.y-40,'+4 fort','#8fe8a8');
      game.log.push(`${u.name} recovers 4 HP on the fort.`); } }
  showBanner('YOUR PHASE',`Turn ${game.turn} — ${game.chapter.objective}`,'rgba(35,64,110,0.95)');
  sfx.turn(); game.log.push(`— Turn ${game.turn}: your phase —`);
}

game.button=(id)=>{
  if(id==='mute'){ game.muted=toggleMute(); return; }
  if(game.busy) return;
  if(id==='end') game.endTurn();
  else if(id==='undo'&&game.undoState){
    const {unit,x,y}=game.undoState; game.place(unit,x,y); game.undoState=null;
    game.selectUnit(unit); game.log.push(`${unit.name} steps back.`);
  }
  else if(id==='wait'&&game.selected) finishUnit(game.selected);
  else if(id==='restart'){ game.loadChapter(game.chapterIndex); }
};
game.menuClick=(x,y)=>{
  for(const b of game.menuButtons){
    if(x<b.x||x>b.x+b.w||y<b.y||y>b.y+b.h) continue;
    sfx.select();
    if(b.id==='start'){ game.heroState=null; game.loadChapter(savedChapter||0,true); }
    else if(b.id==='help'){ game.screen='help';
      game.menuButtons=[{id:'back',label:'◀ Back',x:490,y:560,w:300,h:54,primary:true}]; }
    else if(b.id==='back'||b.id==='title') game.toTitle();
    else if(b.id==='next') game.loadChapter(game.chapterIndex+1);
    else if(b.id==='retry') game.loadChapter(game.chapterIndex);
    else if(b.id==='again'){ savedChapter=0; game.heroState=null; game.loadChapter(0,true); }
    return;
  }
};
game.key=(k)=>{
  if(k==='m'){ game.muted=toggleMute(); return; }
  if(game.screen!=='battle'){
    if(k==='enter'||k===' ') game.menuClick(game.menuButtons[0].x+5,game.menuButtons[0].y+5);
    return;
  }
  const moves={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  if(moves[k]){ const [dx,dy]=moves[k];
    game.hover(clamp(game.cursor.x+dx,0,11),clamp(game.cursor.y+dy,0,8)); }
  else if(k==='enter'||k===' ') game.clickTile(game.cursor.x,game.cursor.y);
  else if(k==='escape'){ if(game.forecastTarget) game.forecastTarget=null;
    else if(game.mode==='selected') clearSelection(); }
  else if(k==='e') game.endTurn();
  else if(k==='r') game.loadChapter(game.chapterIndex);
};

// Headless playtest: AI drives both sides with instant resolution.
game.simulate=(chapter=0,maxTurns=40,seed=11)=>{
  game.rng=makeRng(seed);
  game.loadChapter(chapter,true); game.banner=null;
  let guard=0;
  while(game.screen==='battle'&&guard++<maxTurns){
    for(const team of ['player','enemy']){
      for(const u of game.units.filter(v=>v.alive&&v.team===team)){
        if(game.screen!=='battle') break;
        if(!u.alive) continue;
        const plan=planUnit(game,u); game.place(u,plan.x,plan.y);
        if(plan.heal&&plan.heal.alive){
          plan.heal.hp=Math.min(plan.heal.maxhp,plan.heal.hp+CLASSES[u.cls].heal);
        } else if(plan.target&&plan.target.alive){
          const r=strike(game,u,plan.target);
          if(plan.target.alive){
            const f=forecast(game,plan.target,u);
            const d=Math.abs(u.x-plan.target.x)+Math.abs(u.y-plan.target.y);
            if(f.counter&&d>=CLASSES[plan.target.cls].rmin&&d<=CLASSES[plan.target.cls].rmax)
              strike(game,plan.target,u);
          }
        }
        if(checkEnd()) break;
      }
      if(game.screen!=='battle') break;
    }
    game.turn++;
  }
  return {screen:game.screen,turns:game.turn,
    heroes:game.units.filter(u=>u.alive&&u.team==='player').length,
    foes:game.units.filter(u=>u.alive&&u.team==='enemy').length};
};

attachInput(canvas,game);
game.toTitle();

// screenshot staging
const shot=new URLSearchParams(location.search).get('shot');
if(shot){ stageShot(game,shot);
  setTimeout(()=>{ window.__shotReady=true; },450); }

let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now; game.time+=dt;
  for(const tw of [...game.tweens]){ tw.t+=dt; const k=Math.min(1,tw.t/tw.dur);
    tw.update&&tw.update(k);
    if(k>=1){ game.tweens.splice(game.tweens.indexOf(tw),1); tw.done&&tw.done(); } }
  game.fx.update(dt);
  if(game.banner){ game.banner.t+=dt; if(game.banner.t>1.9) game.banner=null; }
  for(const u of game.units){ u.flash=Math.max(0,(u.flash||0)-dt*3);
    u.shake=Math.max(0,(u.shake||0)-dt*22);
    if(!u.alive&&u.deathT>0) u.deathT=Math.max(0,u.deathT-dt*1.4); }
  if(game.screen==='title') drawTitle(ctx,game,game.time);
  else if(game.screen==='help') drawHelp(ctx,game,game.time);
  else if(game.screen==='battle') drawBattle(ctx,game,game.time);
  else drawEnd(ctx,game,game.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
