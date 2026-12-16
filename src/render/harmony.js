"use strict";

Skyway.createHarmonyView = function(world,drawing,image) {
  const {state,tower,summit}=world;
  const {ctx,rect,oval,ring,poly,star,glow}=drawing;
  const portal=Skyway.createPortalView(world,drawing);
  const {crystal}=Skyway.createCompanion(state,drawing);
  const {sin,cos,PI}=Math;
  const unit=x=>Math.max(0,Math.min(1,x));
  const gold="#ffdc78",mint="#94fff3",center=tower.circles[1];
  function elapsed() {
    const h=state.harmony;
    if(h.ripple) return tower.repair;
    return h.since===null ? -1 : state.time-h.since;
  }

  function thread(x,y,endX,endY,bow,color,progress=1) {
    ctx.beginPath();
    for(let i=0;i<=36;i++) {
      const u=i/36*progress;
      ctx.lineTo(x+(endX-x)*u,y+(endY-y)*u-bow*sin(PI*u));
    }
    ctx.strokeStyle=color+"59";ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
  }

  function garden(light,repair) {
    // The path now enters from the left. Keep the deck and play surface aligned.
    ctx.save();
    ctx.translate(540,0);ctx.scale(-1,1);
    if(image.naturalWidth) ctx.drawImage(image,0,0,540,240);
    ctx.restore();
    ctx.globalAlpha=1-light;
    rect(0,0,540,240,"#181634ab");
    rect(0,0,540,146,"#320b5444");
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(60,1);ctx.scale(.8,.85);
    Skyway.drawBrokenSky(state,drawing,repair);
    ctx.restore();
    if(!light) return;
    ctx.save();
    ctx.globalAlpha=light;
    for(const [x,y] of [[20,96],[67,64],[488,91]]) {
      glow(x,y,43,"#ffc548ac");glow(x,y,13,"#fff795cf");
    }
    for(let i=0;i<44;i++) {
      const x=20+(i*97)%496,y=146+sin(i*2)*14;
      const size=(1.15+.52*sin(i*3))*light;
      const color=["#ff96ca","#fff1ba","#bcb0ff"][i%3];
      for(let j=0;j<5;j++) {
        const a=2*PI*j/5;
        oval(x+cos(a)*size,y+sin(a)*size,size*.8,size*.8,color);
      }
      oval(x,y,.8,.8,gold);
      const t=(state.time*.19+i*.31)%1;
      star(x+sin(state.time+i)*6,y-66*t,2.2*sin(PI*t),"#fff4ad");
    }
    ctx.restore();
  }

  function pad(x,i,owner,power) {
    const lit=owner!==-1, color=lit?Skyway.colors[owner]:gold;
    const t=state.time;
    ctx.save();
    ctx.translate(x,summit.y);
    if(lit) {
      glow(0,-13,42,color+"99");
      for(let k=0;k<9;k++) {
        const f=(k/9+t*.68)%1;
        star(sin(k*8+t)*28,-f*43,2.4*sin(f*PI),color);
      }
    }
    ctx.save();
    ctx.scale(1,.27);
    oval(0,0,32,32,"#1b0a35df");
    if(lit) oval(0,0,29,29,color+"93");
    ring(0,0,tower.radius,color,2);
    ring(0,0,23,color,1.4);
    for(let k=0;k<8;k++) {
      const a=k*PI/4+t*.52;
      poly([26*cos(a),26*sin(a),30*cos(a-.07),30*sin(a-.07),
        35*cos(a),35*sin(a),30*cos(a+.07),30*sin(a+.07)],color);
    }
    ctx.restore();
    if(lit) {
      for(const d of [-1,1]) star(28*d,-5,4+sin(t*4+i),"#fffdf4");
      const p=state.team[owner];
      glow(p.x-x,-28,50+power*12,color+"88");
    } else {
      const y=-17+sin(3*t+i)*2;
      glow(0,y,17,"#ffca4b77");
      oval(-2,y+3,3.6,2.6,gold);
      rect(.4,y-6,1.4,9,gold);
      poly([1,y-6,6,y-4,7,y,1,y-3],gold);
    }
    ctx.restore();
  }

  function barrier(x,y,amount) {
    ctx.save();
    ctx.globalAlpha=amount;
    ctx.translate(x,y);
    glow(0,0,66,"#9e30ffb5");
    oval(0,0,32,32,"#210848df");
    for(const d of [-1,1]) {
      ctx.rotate(d*state.time*.29);
      ring(0,0,33,"#d27aff",1);
      for(let i=0;i<6;i++) {
        ctx.rotate(PI/3);
        poly([-14,-26,0,-38,14,-26,0,-31],"#712be6aa","#d09dff",.8);
        star(0,-38,3+sin(state.time*3+i),"#fdedff");
      }
    }
    ctx.restore();
  }

  function background() {
    const h=state.harmony,t=state.time,u=elapsed();
    const reveal=unit((t-.18)*1.2),light=unit((u-tower.pickup)/1.1);
    const repair=unit((u-3.55)/(tower.repair-3.55));
    garden(1-reveal+reveal*light,repair);
    if(state.portal) portal.background();
    const power=unit(u*2)*(1-light);
    if(light<1) {
      ctx.save();
      ctx.globalAlpha=1-light;
      for(const [i,x] of tower.circles.entries()) pad(x,i,h.owners[i],power);
      ctx.restore();
      if(power) {
        ctx.save();
        ctx.globalAlpha=power;
        for(const [i,owner] of h.owners.entries()) {
          const p=state.team[owner],color=Skyway.colors[owner];
          glow(p.x,p.y-24,66,color+"af");
          thread(p.x,p.y-28,center,91,21+4*sin(t*5+i),color,unit((u-.45)*1.7));
          if(i) {
            const q=state.team[h.owners[i-1]];
            thread(q.x,q.y-27,p.x,p.y-27,21+sin(t*5+i)*6,color,unit((u-.45)*1.7));
          }
        }
        ctx.restore();
      }
    }
    if(u<tower.pickup) {
      const travel=unit((u-1.8)/(tower.pickup-1.8));
      const x=center+sin(PI*travel)*24,y=90+sin(t*2)*2+54*travel*travel;
      barrier(x,y,reveal*(1-unit((u-1.25)/.62)));
      ctx.save();
      ctx.globalAlpha=reveal;
      glow(x,y,25,"#ffb557bf");
      poly([x-9,y-6,x+6,y-17,x+10,y-1,x-4,y+17],gold,"#fffddd",1.3);
      poly([x-9,y-6,x+6,y-17,x+1,y+1],"#fff8d8");
      poly([x+1,y+1,x+10,y-1,x-4,y+17],"#ff925a");
      star(x+6,y-16,4+sin(t*4),"#fffcec");
      ctx.restore();
    }
    if(light && repair<1) {
      const y=144-124*unit((u-tower.pickup)/.85);
      glow(center,y,25,"#ffe34aaa");
      star(center,y,9,"#fff7c7");
    }
  }

  function foreground() {
    const h=state.harmony,p=state.team[h.collector],t=state.time,u=elapsed();
    const x=Math.min(519,p.x+25),y=p.y-57+sin(t*3)*2;
    const pulse=sin(t*4);
    glow(x,y,23+6*pulse,"#72ffef90");
    crystal(x,y,7+pulse,"#56ffff");
    const reacting=state.portal?.phase==="ripple";
    if((t<1.3 && !h.fragments) || reacting) {
      const tx=h.ripple?tower.rippleX:center,ty=h.ripple?129:90;
      for(let i=0;i<7;i++) {
        const f=h.ripple?(i/7+t*.48)%1:unit(t*1.4-i*.09);
        star(x+(tx-x)*f,y+(ty-y)*f-24*sin(f*PI),3*sin(PI*f),mint);
      }
    }
    if(reacting) {
      ctx.save();
      ctx.translate(tower.rippleX,129);
      glow(0,0,27+4*pulse,"#54ffded9");
      star(0,0,5+pulse,"#ffffff");
      ctx.scale(1,.35);
      for(const offset of [0,.5]) {
        const f=(t*.5+offset)%1;
        ctx.globalAlpha=.74*(1-f);
        ring(0,0,5+28*f,mint,1.6);
      }
      ctx.restore();
    }
    if(state.portal) portal.foreground(x,y);
    if(h.since!==null && u<tower.pickup) {
      ctx.save();
      ctx.globalAlpha=unit(u*3)*.25;
      state.team.forEach((q,i)=>glow(q.x,q.y-21,32,Skyway.colors[i]));
      ctx.restore();
    }
  }
  return {background,foreground};
};
