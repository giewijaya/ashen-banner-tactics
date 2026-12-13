// Unit classes: stats, weapons, colours and sprite identity.
export const CLASSES = {
  knight:{name:'Knight', weapon:'Sword', hp:30, atk:11, def:7, spd:5, move:5, rmin:1, rmax:1, hit:92, crit:8,
    color:'#3f74d6', accent:'#ffd34d', skin:'#f0c297', desc:'Armoured wall. Shrugs off blades.'},
  archer:{name:'Archer', weapon:'Longbow', hp:21, atk:10, def:3, spd:8, move:5, rmin:2, rmax:3, hit:90, crit:14,
    color:'#3e9e57', accent:'#ffe08a', skin:'#e8b184', desc:'Range 2-3. +1 range from hills.'},
  mage:{name:'Mage', weapon:'Fire Tome', hp:20, atk:13, def:2, spd:7, move:5, rmin:1, rmax:2, hit:88, crit:12, splash:true,
    color:'#7b4fd0', accent:'#ff9a3c', skin:'#f2c9a4', desc:'Fire splashes to adjacent foes.'},
  cleric:{name:'Cleric', weapon:'Mend Staff', hp:22, atk:6, def:4, spd:7, move:5, rmin:1, rmax:2, hit:95, crit:0, heal:13,
    color:'#e8e2d2', accent:'#e8b64c', skin:'#8a5a3b', desc:'Heals allies for 13 HP, range 1-2.'},
  rogue:{name:'Rogue', weapon:'Twin Daggers', hp:23, atk:10, def:3, spd:12, move:7, rmin:1, rmax:1, hit:95, crit:28,
    color:'#2e8b8b', accent:'#ffd34d', skin:'#c98a5a', desc:'Fast, far, deadly crits. Fragile.'},
  brute:{name:'Brute', weapon:'War Axe', hp:32, atk:11, def:5, spd:4, move:4, rmin:1, rmax:1, hit:84, crit:6,
    color:'#a8432f', accent:'#3a2c1c', skin:'#d99a6c', desc:'Slow mountain of muscle.'},
  gobarcher:{name:'Goblin Archer', weapon:'Shortbow', hp:19, atk:9, def:2, spd:9, move:5, rmin:2, rmax:2, hit:86, crit:10,
    color:'#6a8f3a', accent:'#d8c26a', skin:'#8fbf5a', desc:'Pokes from the treeline.'},
  darkmage:{name:'Dark Mage', weapon:'Hex Tome', hp:20, atk:12, def:2, spd:7, move:5, rmin:1, rmax:2, hit:86, crit:10, splash:true,
    color:'#4a3566', accent:'#c65df0', skin:'#d8b8c8', desc:'Hexfire splashes like real fire.'},
  wolf:{name:'Dire Wolf', weapon:'Fangs', hp:22, atk:10, def:2, spd:13, move:7, rmin:1, rmax:1, hit:92, crit:16,
    color:'#6e6258', accent:'#e5483c', skin:'#8a7a68', desc:'Runs down the wounded.'},
  warlord:{name:'Warlord Vex', weapon:'Ashen Blade', hp:42, atk:14, def:8, spd:8, move:5, rmin:1, rmax:1, hit:90, crit:14, boss:true,
    color:'#2b2b33', accent:'#e5483c', skin:'#d99a6c', desc:'The Ashen Warlord. End him.'},
};
let nextId = 1;
export function makeUnit(cls, team, x, y, name, level=1){
  const c = CLASSES[cls];
  const bonus = level-1;
  return { id:nextId++, cls, team, x, y, name:name||c.name, level, xp:0,
    maxhp:c.hp+bonus*2, hp:c.hp+bonus*2, atk:c.atk+bonus, def:c.def+Math.floor(bonus/2),
    spd:c.spd, move:c.move, acted:false, alive:true, px:x, py:y, flash:0, shake:0, bob:Math.random()*6 };
}
export const HEROES = [
  {cls:'knight', name:'Ser Bram'}, {cls:'archer', name:'Wren'}, {cls:'mage', name:'Ilya'},
  {cls:'cleric', name:'Mother Sera'}, {cls:'rogue', name:'Kit'},
];
