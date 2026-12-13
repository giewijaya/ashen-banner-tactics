// Screenshot scenes: real game states staged through the real rules,
// with a deterministic seed, for ?shot=cover|title|fortress|victory.
export function stageShot(game, name){
  const clear=()=>{ game.banner=null; };
  if(name==='title'){ game.toTitle(); return; }
  if(name==='cover'){
    game.loadChapter(0,true);
    const u=game.units, by=n=>u.find(v=>v.name===n);
    // Mid-battle on the bridge, turn 3: both lines bloodied.
    game.place(by('Ser Bram'),6,3); by('Ser Bram').hp=24;
    game.place(by('Wren'),5,2);     by('Wren').hp=21;
    game.place(by('Ilya'),4,4);
    game.place(by('Mother Sera'),3,5);
    game.place(by('Kit'),6,5);      by('Kit').hp=17;
    const brute=u.find(v=>v.cls==='brute'); game.place(brute,7,3); brute.hp=19;
    const wolf=u.find(v=>v.cls==='wolf');   game.place(wolf,9,5);  wolf.hp=13;
    game.turn=3; game.stats.kills=1; game.stats.dealt=47;
    game.log=['Turn 3 — your phase.','Kit crit the wolf for 9!','Wren: arrow hits Brute for 6.','Ser Bram holds the bridge!'];
    game.selectUnit(by('Ser Bram'));
    game.forecastTarget=brute; game.cursor={x:7,y:3}; clear();
    return;
  }
  if(name==='fortress'){
    game.loadChapter(2,true);
    const u=game.units, by=n=>u.find(v=>v.name===n);
    game.place(by('Ser Bram'),7,4); by('Ser Bram').hp=22; by('Ser Bram').level=4;
    game.place(by('Ilya'),8,3);     by('Ilya').level=4;
    game.place(u.find(v=>v.cls==='wolf'),8,6);
    game.place(u.filter(v=>v.cls==='brute')[1],10,4);
    game.place(by('Wren'),5,2);
    game.place(by('Mother Sera'),6,5);
    game.place(by('Kit'),8,5);      by('Kit').hp=15;
    const boss=u.find(v=>v.cls==='warlord'); boss.hp=31;
    game.turn=5;
    game.log=['Turn 5 — break the gate line!','Ilya\'s fire splashes two foes!','Mother Sera mends Ser Bram +13.'];
    game.selectUnit(by('Ilya'));
    game.forecastTarget=boss; game.cursor={x:boss.x,y:boss.y}; clear();
    return;
  }
  if(name==='victory'){
    game.loadChapter(0,true);
    game.turn=6; game.stats={turns:6,kills:6,dealt:128,healed:26,alive:5};
    game.log=['The last brigand falls!'];
    game.winChapter(true); clear();
    return;
  }
  game.toTitle();
}
