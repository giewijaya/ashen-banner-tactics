// Ashen Banner — shared layout, palette and tuning constants.
export const W = 1280, H = 720;
export const TILE = 64, COLS = 12, ROWS = 9;
export const BX = 18, BY = 80;                 // board origin
export const PX = 806, PW = 456;               // right panel
export const COL = {
  ink:'#241a10', parchment:'#f3e2bb', parchment2:'#e7cf9e', gold:'#e8b64c', goldD:'#9a7422',
  blue:'#3f8cff', blueD:'#1c4f9e', red:'#e5483c', redD:'#8e2018', green:'#43c463',
  panel:'#2b2015', panel2:'#3a2c1c', line:'#6b5230', text:'#f6ead0', dim:'#c9b18a',
  player:'#2f6fd6', enemy:'#c23b2e',
};
export const TERRAIN = {
  '.':{name:'Plain',   cost:1, def:0, avo:0,  atk:0, desc:'Open ground. No bonus.'},
  'F':{name:'Forest',  cost:2, def:1, avo:20, atk:0, desc:'+1 DEF, +20 avoid. Slow to cross.'},
  'H':{name:'Hill',    cost:2, def:1, avo:10, atk:1, desc:'+1 DEF/ATK, +10 avoid. Archers +1 range.'},
  '~':{name:'River',   cost:99,def:0, avo:0,  atk:0, desc:'Impassable water.'},
  '=':{name:'Bridge',  cost:1, def:0, avo:0,  atk:0, desc:'Cross the river here. Exposed!'},
  'M':{name:'Mountain',cost:99,def:0, avo:0,  atk:0, desc:'Impassable rock.'},
  '#':{name:'Wall',    cost:99,def:0, avo:0,  atk:0, desc:'Fortress wall. Impassable.'},
  'O':{name:'Fort',    cost:1, def:2, avo:15, atk:0, desc:'+2 DEF, +15 avoid. Heals 4 HP / turn.'},
  'B':{name:'Banner',  cost:1, def:1, avo:10, atk:0, desc:'Seize this tile to win the chapter!'},
  'R':{name:'Road',    cost:1, def:0, avo:0,  atk:0, desc:'A worn road. Fast and open.'},
};
export const key = (x,y)=>x+','+y;
export const inBoard = (x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS;
export const dist = (a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
