// Movement, range and combat maths. Pure functions over a battle state:
// state = { grid:[rows of chars], units:[...], rng }
import { TERRAIN, COLS, ROWS, key, inBoard, dist, clamp } from './config.js';
import { CLASSES } from './units.js';

export const tileAt = (s,x,y)=> inBoard(x,y) ? s.grid[y][x] : 'M';
export const terrainAt = (s,x,y)=> TERRAIN[tileAt(s,x,y)] || TERRAIN['.'];
export const unitAt = (s,x,y)=> s.units.find(u=>u.alive && u.x===x && u.y===y) || null;
export const foesOf = (s,u)=> s.units.filter(v=>v.alive && v.team!==u.team);
export const alliesOf = (s,u)=> s.units.filter(v=>v.alive && v.team===u.team && v!==u);

// Dijkstra over terrain costs. Enemy zone-of-control: entering a tile
// adjacent to a foe ends movement there (classic tactics rule).
export function reachable(s, u){
  const best = new Map(), prev = new Map();
  const start = key(u.x,u.y); best.set(start,0);
  const zoc = new Set();
  for(const f of foesOf(s,u)) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])
    if(inBoard(f.x+dx,f.y+dy)) zoc.add(key(f.x+dx,f.y+dy));
  const queue = [[0,u.x,u.y]];
  while(queue.length){
    queue.sort((a,b)=>a[0]-b[0]);
    const [cost,x,y] = queue.shift();
    if(cost > (best.get(key(x,y)) ?? 1e9)) continue;
    if(!(x===u.x&&y===u.y) && zoc.has(key(x,y))) continue; // ZoC stop
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+dx, ny=y+dy; if(!inBoard(nx,ny)) continue;
      const t = terrainAt(s,nx,ny); if(t.cost>=99) continue;
      const occ = unitAt(s,nx,ny);
      if(occ && occ.team!==u.team) continue;              // cannot pass foes
      const nc = cost + t.cost;
      if(nc>u.move) continue;
      if(nc < (best.get(key(nx,ny)) ?? 1e9)){
        best.set(key(nx,ny),nc); prev.set(key(nx,ny),key(x,y)); queue.push([nc,nx,ny]);
      }
    }
  }
  // cannot END on an ally's tile
  for(const k of [...best.keys()]){
    const [x,y]=k.split(',').map(Number); const occ=unitAt(s,x,y);
    if(occ && occ!==u) best.delete(k);
  }
  return { tiles:best, prev };
}
export function pathTo(reach, x, y){
  const path=[]; let k=key(x,y);
  if(!reach.tiles.has(k)) return path;
  while(k){ const [px,py]=k.split(',').map(Number); path.unshift({x:px,y:py}); k=reach.prev.get(k); }
  return path;
}
export function rangeOf(s,u,x=u.x,y=u.y){
  const c=CLASSES[u.cls]; let rmax=c.rmax;
  if(u.cls==='archer' && tileAt(s,x,y)==='H') rmax+=1;   // high ground
  return {rmin:c.rmin, rmax};
}
export function targetsFrom(s,u,x,y){
  const {rmin,rmax}=rangeOf(s,u,x,y);
  return foesOf(s,u).filter(f=>{ const d=Math.abs(f.x-x)+Math.abs(f.y-y); return d>=rmin&&d<=rmax; });
}
export function healTargetsFrom(s,u,x,y){
  if(!CLASSES[u.cls].heal) return [];
  return alliesOf(s,u).filter(a=>a.hp<a.maxhp && Math.abs(a.x-x)+Math.abs(a.y-y)>=1 && Math.abs(a.x-x)+Math.abs(a.y-y)<=2);
}
// Tiles a unit could strike from anywhere it can reach (red overlay).
export function threatTiles(s,u,reach){
  const set=new Set(); const {rmin,rmax}=rangeOf(s,u);
  for(const k of reach.tiles.keys()){
    const [x,y]=k.split(',').map(Number);
    for(let dx=-rmax;dx<=rmax;dx++) for(let dy=-rmax;dy<=rmax;dy++){
      const d=Math.abs(dx)+Math.abs(dy);
      if(d>=rmin&&d<=rmax&&inBoard(x+dx,y+dy)) set.add(key(x+dx,y+dy));
    }
  }
  return set;
}
export function forecast(s, att, def, ax=att.x, ay=att.y){
  const ac=CLASSES[att.cls], dt=terrainAt(s,def.x,def.y), at=terrainAt(s,ax,ay);
  const dmg=Math.max(0, att.atk + at.atk - def.def - dt.def);
  const hit=clamp(ac.hit + (att.spd-def.spd)*2 - dt.avo, 5, 100);
  const crit=clamp(ac.crit + Math.max(0,att.spd-def.spd), 0, 60);
  const d=Math.abs(att.x-def.x)+Math.abs(att.y-def.y);
  const dc=CLASSES[def.cls];
  let counter=null;
  if(def.alive && !dc.heal && d>=dc.rmin && d<=dc.rmax){
    const cdmg=Math.max(0, def.atk + dt.atk - att.def - at.def);
    const chit=clamp(dc.hit + (def.spd-att.spd)*2 - at.avo, 5, 100);
    counter={dmg:cdmg, hit:chit, crit:dc.crit};
  }
  return { dmg, hit, crit, counter, defTerrain:dt, attTerrain:at,
    splash: !!ac.splash, kill: dmg>=def.hp };
}
// Resolve one strike. Returns events for animation/log.
export function strike(s, att, def, fx){
  const f=forecast(s,att,def);
  const roll=s.rng()*100;
  if(roll>f.hit){
    const reason = f.defTerrain.avo>=20 ? 'Forest cover!' : f.defTerrain.avo>=10 ? 'High ground!' : 'Missed!';
    return {hit:false, dmg:0, crit:false, reason, forecast:f};
  }
  const crit=s.rng()*100<f.crit;
  const dmg=crit? f.dmg*3 : f.dmg;
  def.hp=Math.max(0,def.hp-dmg); def.flash=1; def.shake=crit?8:4;
  const splashed=[];
  if(f.splash){
    for(const v of foesOf(s,att)){
      if(v!==def && Math.abs(v.x-def.x)+Math.abs(v.y-def.y)===1){
        const sd=Math.max(1,Math.floor(dmg/2)); v.hp=Math.max(0,v.hp-sd); v.flash=1;
        splashed.push({unit:v,dmg:sd});
      }
    }
  }
  if(def.hp<=0) def.alive=false;
  for(const sp of splashed) if(sp.unit.hp<=0) sp.unit.alive=false;
  return {hit:true, dmg, crit, splashed, forecast:f, killed:!def.alive};
}
export function gainXp(s,u,amount,log){
  if(u.team!=='player'||!u.alive) return;
  u.xp+=amount;
  while(u.xp>=100){ u.xp-=100; u.level++; u.maxhp+=2; u.hp+=2; u.atk+=1;
    if(u.level%2===0) u.def+=1;
    log && log.push(`${u.name} reached level ${u.level}! ATK+1 HP+2`);
  }
}
export { COLS, ROWS, dist };
