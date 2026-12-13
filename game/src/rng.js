// Deterministic seeded RNG (mulberry32) so ?seed= replays exactly.
export function makeRng(seed){
  let a = (seed>>>0) || 123456789;
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a>>>15, 1|a);
    t = t + Math.imul(t ^ t>>>7, 61|t) ^ t;
    return ((t ^ t>>>14)>>>0)/4294967296;
  };
}
export function seedFromUrl(){
  try{ const s=new URLSearchParams(location.search).get('seed'); if(s) return parseInt(s,10)||7; }catch(e){}
  return 20261213;
}
