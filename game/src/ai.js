// Enemy AI: scores every reachable tile + target pair and picks the best.
// Expected damage, kill bonus, focus-fire on the wounded, counter risk,
// terrain defence, archer spacing, cleric healing, boss behaviour.
import { reachable, targetsFrom, healTargetsFrom, forecast, terrainAt, tileAt } from './rules.js';
import { CLASSES } from './units.js';
import { dist } from './config.js';

export function planUnit(s, u){
  const reach = reachable(s,u);
  const cls = CLASSES[u.cls];
  let best = null;
  const consider = (score, plan)=>{ if(!best || score>best.score) best={score,...plan}; };

  for(const k of reach.tiles.keys()){
    const [x,y]=k.split(',').map(Number);
    const terr = terrainAt(s,x,y);
    const ground = terr.def*3 + terr.avo*0.08 + terr.atk*2;

    if(cls.heal){
      for(const ally of healTargetsFrom(s,u,x,y)){
        const missing = ally.maxhp-ally.hp;
        consider(40 + Math.min(missing,cls.heal)*2 + ground, {x,y,heal:ally});
      }
    }
    for(const foe of targetsFrom(s,u,x,y)){
      const ghost = {...u, x, y};
      const f = forecast(s, ghost, foe, x, y);
      let score = f.dmg * (f.hit/100) * 4 + ground;
      if(f.dmg>=foe.hp) score += 60;                       // secure the kill
      score += (1 - foe.hp/foe.maxhp) * 22;                // focus wounded
      if(foe.cls==='cleric'||foe.cls==='mage') score += 10; // hunt soft targets
      if(f.counter) score -= f.counter.dmg*(f.counter.hit/100)*2.2;
      if(f.splash) score += 8;
      if(u.cls==='gobarcher' && dist({x,y},foe)<2) score -= 30;
      consider(score, {x,y,target:foe});
    }
    // No target from here: value closing distance / holding good ground.
    const foes = s.units.filter(v=>v.alive&&v.team!==u.team);
    if(foes.length){
      const nearest = Math.min(...foes.map(f=>dist({x,y},f)));
      let score = -nearest*2.2 + ground;
      if(cls.boss) score = -nearest*0.7 + ground*1.6 + (tileAt(s,x,y)==='O'?14:0);
      if(u.cls==='gobarcher'||u.cls==='darkmage') score -= Math.max(0,3-nearest)*6;
      consider(score, {x,y});
    }
  }
  return best || {x:u.x,y:u.y};
}
