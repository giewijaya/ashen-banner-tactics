// Synthesized WebAudio SFX — no assets, no network.
let ctx=null, muted=false;
export const isMuted=()=>muted;
export function toggleMute(){ muted=!muted; return muted; }
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(ctx&&ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(f0,f1,dur,type='sine',vol=0.16,when=0){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+when, o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+0.02);
}
function noise(dur,vol=0.12,when=0,fc=1800){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+when, n=Math.floor(c.sampleRate*dur);
  const buf=c.createBuffer(1,n,c.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
  const src=c.createBufferSource(); src.buffer=buf;
  const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=fc;
  const g=c.createGain(); g.gain.value=vol;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx={
  select(){ tone(660,880,0.08,'triangle',0.10); },
  move(){ noise(0.12,0.05,0,700); },
  sword(){ noise(0.14,0.16,0,3200); tone(220,90,0.14,'square',0.07); },
  bow(){ tone(900,300,0.16,'sawtooth',0.05); noise(0.1,0.06,0.02,2400); },
  fire(){ noise(0.35,0.16,0,900); tone(160,60,0.35,'sawtooth',0.08); },
  heal(){ [523,659,784].forEach((f,i)=>tone(f,f,0.22,'sine',0.10,i*0.09)); },
  miss(){ tone(500,240,0.16,'triangle',0.08); },
  crit(){ tone(1200,1800,0.18,'square',0.10); noise(0.2,0.18,0,4000); },
  death(){ tone(320,60,0.5,'triangle',0.14); },
  turn(){ tone(440,440,0.12,'triangle',0.10); tone(660,660,0.16,'triangle',0.10,0.12); },
  enemy(){ tone(220,185,0.22,'triangle',0.12); tone(185,147,0.3,'triangle',0.12,0.18); },
  victory(){ [523,659,784,1047].forEach((f,i)=>tone(f,f,0.35,'triangle',0.13,i*0.14)); },
  defeat(){ [392,330,262,196].forEach((f,i)=>tone(f,f*0.94,0.4,'triangle',0.12,i*0.18)); },
  level(){ [784,988,1175].forEach((f,i)=>tone(f,f,0.2,'sine',0.11,i*0.08)); },
};
