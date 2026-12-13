// Particles, floating numbers, projectiles and screen shake.
export class Effects{
  constructor(){ this.parts=[]; this.floats=[]; this.projs=[]; this.shake=0; }
  burst(x,y,color,n=16,speed=140,life=0.55,size=4){
    for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, v=speed*(0.3+Math.random()*0.9);
      this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:life*(0.6+Math.random()*0.7),max:life,color,size:size*(0.5+Math.random())}); }
  }
  sparkle(x,y,color='#8fe8a8'){ for(let i=0;i<22;i++)
    this.parts.push({x:x+(Math.random()-0.5)*44,y:y+18,vx:(Math.random()-0.5)*30,vy:-60-Math.random()*70,
      life:0.8,max:0.8,color,size:3+Math.random()*3}); }
  float(x,y,text,color='#fff',big=false){ this.floats.push({x,y,text,color,big,t:0}); }
  projectile(x0,y0,x1,y1,kind,done){ this.projs.push({x0,y0,x1,y1,kind,t:0,dur:kind==='arrow'?0.32:0.42,done}); }
  update(dt){
    for(const p of this.parts){ p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=260*dt; }
    this.parts=this.parts.filter(p=>p.life>0);
    for(const f of this.floats) f.t+=dt;
    this.floats=this.floats.filter(f=>f.t<1.25);
    for(const pr of [...this.projs]){ pr.t+=dt;
      if(pr.kind==='fire'&&Math.random()<0.9)
        this.parts.push({x:pr.x0+(pr.x1-pr.x0)*(pr.t/pr.dur),y:pr.y0+(pr.y1-pr.y0)*(pr.t/pr.dur)-Math.sin(Math.PI*pr.t/pr.dur)*36,
          vx:(Math.random()-0.5)*40,vy:-30,life:0.3,max:0.3,color:Math.random()<0.5?'#ff9a3c':'#ffd34d',size:5});
      if(pr.t>=pr.dur){ this.projs.splice(this.projs.indexOf(pr),1); pr.done&&pr.done(); } }
    this.shake=Math.max(0,this.shake-dt*26);
  }
  draw(ctx){
    for(const pr of this.projs){ const t=Math.min(1,pr.t/pr.dur);
      const x=pr.x0+(pr.x1-pr.x0)*t, y=pr.y0+(pr.y1-pr.y0)*t-Math.sin(Math.PI*t)*(pr.kind==='arrow'?46:36);
      ctx.save(); ctx.translate(x,y);
      if(pr.kind==='arrow'){ ctx.rotate(Math.atan2(pr.y1-pr.y0,pr.x1-pr.x0));
        ctx.strokeStyle='#e8dcc0'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-13,0); ctx.lineTo(13,0); ctx.stroke();
        ctx.fillStyle='#ddd'; ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(9,-4); ctx.lineTo(9,4); ctx.closePath(); ctx.fill();
        ctx.fillStyle='#e5483c'; ctx.fillRect(-15,-4,6,8);
      } else { const g=ctx.createRadialGradient(0,0,2,0,0,17);
        g.addColorStop(0,'#fff3b0'); g.addColorStop(0.45,'#ff9a3c'); g.addColorStop(1,'rgba(229,72,60,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,17,0,7); ctx.fill(); }
      ctx.restore(); }
    for(const p of this.parts){ ctx.globalAlpha=Math.max(0,p.life/p.max); ctx.fillStyle=p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,7); ctx.fill(); }
    ctx.globalAlpha=1;
    for(const f of this.floats){ const t=f.t/1.25;
      ctx.save(); ctx.globalAlpha=t<0.75?1:1-(t-0.75)/0.25;
      ctx.font=`900 ${f.big?40:27}px Georgia,serif`; ctx.textAlign='center';
      const y=f.y-t*54, pop=f.t<0.14?0.7+f.t/0.14*0.45:1.15-Math.min(0.15,(f.t-0.14)*0.4);
      ctx.translate(f.x,y); ctx.scale(pop,pop);
      ctx.lineWidth=6; ctx.strokeStyle='rgba(20,12,4,0.9)'; ctx.strokeText(f.text,0,0);
      ctx.fillStyle=f.color; ctx.fillText(f.text,0,0); ctx.restore(); }
  }
}
