// Three chapters: terrain grids, deployments, objectives and palettes.
// Legend: . plain  F forest  H hill  ~ river  = bridge  M mountain
//         # wall   O fort    B banner R road
export const CHAPTERS = [
{
  title:'Chapter 1 — The River Crossing', objective:'Rout the enemy', kind:'rout',
  intro:'Brigands hold the far bank. Cross the bridge — or wade the shallows of their arrows.',
  palette:{grassA:'#79b657',grassB:'#6cab4e',grassD:'#4d8338',water:'#3f8fd2',waterD:'#2b6aa8',sand:'#e3cf9a',sky:'#bfe3f2'},
  grid:[
    '..F....~~.F.',
    '.F..H..~~..F',
    '....F..~~H..',
    'RRRRRR==RRR.',
    '..F....~~.F.',
    '.H...F.~~...',
    '....F..~~.H.',
    '.F.....~~F..',
    '..H..F.~~...',
  ],
  heroes:[[1,3],[0,2],[0,4],[0,5],[1,5]],
  enemies:[
    ['brute',8,3],['gobarcher',10,2],['wolf',9,5],['brute',10,4],['darkmage',11,3],['wolf',8,6],
  ],
},
{
  title:'Chapter 2 — Ambush in the Amberwood', objective:'Seize the banner', kind:'seize',
  intro:'The banner of the old road stands in the clearing. Take it — the wolves already circle.',
  palette:{grassA:'#c99a4a',grassB:'#bd8c3e',grassD:'#96682a',water:'#4a7fa5',waterD:'#356284',sand:'#ecd9a8',sky:'#f2d8a8'},
  grid:[
    'FF.F..H..F.F',
    'F....FF...FF',
    '..FH..F.H.F.',
    '.F...B....F.',
    'F..F.OO.F...',
    '..H..FF...HF',
    '.F.F....F.F.',
    'F...H.F....F',
    'FF..F...H.FF',
  ],
  heroes:[[0,7],[1,8],[0,8],[2,8],[1,6]],
  enemies:[
    ['wolf',3,3],['wolf',8,2],['gobarcher',6,1],['brute',5,3],['darkmage',7,4],
    ['brute',8,6],['gobarcher',10,5],
  ],
},
{
  title:'Chapter 3 — The Ashen Fortress', objective:'Defeat Warlord Vex', kind:'boss',
  intro:'Dusk over black stone. Vex waits behind his walls. Break the gate line and finish it.',
  palette:{grassA:'#9a855e',grassB:'#8d7954',grassD:'#66543a',water:'#3a5a78',waterD:'#2a4460',sand:'#b8a888',sky:'#e8a878'},
  grid:[
    '....#O##O#..',
    '.F..#....#F.',
    '....#.H..#..',
    '..F.#....#.F',
    'RRRRR..RRRRR',
    '..H.#....#..',
    '.F..#O##O#F.',
    '....#....#..',
    '.H..F..F..H.',
  ],
  heroes:[[0,4],[0,3],[0,5],[1,6],[1,2]],
  enemies:[
    ['brute',5,4],['gobarcher',6,2],['darkmage',6,6],['wolf',7,4],['brute',8,3],
    ['gobarcher',10,6],['warlord',9,4],
  ],
},
];
