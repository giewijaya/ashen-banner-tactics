// Pointer + keyboard input, translated into game intents.
import { TILE,COLS,ROWS,BX,BY,clamp } from './config.js';
import { BUTTONS } from './render.js';

export function attachInput(canvas, game){
  const toLocal=e=>{ const r=canvas.getBoundingClientRect();
    return { x:(e.clientX-r.left)*canvas.width/r.width, y:(e.clientY-r.top)*canvas.height/r.height }; };
  canvas.addEventListener('pointermove',e=>{
    const p=toLocal(e); const t=toTile(p);
    if(t) game.hover(t.x,t.y);
  });
  canvas.addEventListener('pointerdown',e=>{
    const p=toLocal(e);
    if(game.screen!=='battle'){ game.menuClick(p.x,p.y); return; }
    for(const b of BUTTONS) if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){ game.button(b.id); return; }
    const t=toTile(p); if(t) game.clickTile(t.x,t.y);
  });
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    game.key(k);
  });
}
function toTile(p){
  const x=Math.floor((p.x-BX)/TILE), y=Math.floor((p.y-BY)/TILE);
  return (x>=0&&y>=0&&x<COLS&&y<ROWS)?{x,y}:null;
}
export { clamp };
