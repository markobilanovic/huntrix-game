"use strict";

Skyway.createPortalView = function(world,drawing) {
  const {state,tower}=world;
  const {ctx,rect,oval,poly,star,glow,ring}=drawing;
  const {fox,crystal}=Skyway.createCompanion(state,drawing);
  const {sin,cos,PI}=Math;
  const {open,look,jump,land,exitX}=Skyway.portal;
  const unit=v=>Math.max(0,Math.min(1,v));
  const cx=tower.rippleX,cy=120,mint="#96fff8",gold="#ffdf86";

  // The station is a small perspective illustration clipped inside the oval.
  function station(t,mist) {
    const sky=ctx.createLinearGradient(0,-68,0,68);
    sky.addColorStop(0,"#080a21");sky.addColorStop(.62,"#343766");sky.addColorStop(1,"#100d2b");
    rect(-52,-68,104,136,sky);
    const vx=-6,vy=-5;
    poly([-52,-60,vx,vy,-52,43],"#242449");
    poly([52,-66,vx,vy,52,38],"#141532");
    poly([-52,-68,52,-68,vx,vy],"#0c0a23");
    // Ceiling beams, strips of cold light and tiled columns recede into a tunnel.
    for(const d of [.12,.22,.38,.65,1]) {
      const a=vx-46*d,b=vx+58*d,top=vy-55*d,base=vy+30*d;
      rect(a,top,b-a,5*d,"#29284e");
      rect(a,top+5*d,b-a,1.3*d,"#514775");
      rect(a,top,10*d,base-top,"#0c1029");
      rect(a+10*d,top,6*d,base-top,"#505886");
      rect(a+10*d,top+39*d,6*d,6*d,"#ff9d5f");
      rect(b-6*d,top,6*d,base-top,"#0d102d");
      rect(b-7*d,top,2*d,base-top,"#443778");
      for(const x of [vx-17*d,vx+24*d]) {
        glow(x,top+6*d,17*d,"#71dbff90");
        rect(x-7*d,top+5*d,14*d,2.1*d,"#d0fcff");
      }
    }
    // Suspended subway sign and an empty bench.
    rect(-41,-35,26,12,"#0c1331");rect(-41,-24,26,1,"#f5ac50");
    rect(-38,-32,6,6,"#a2ebff");rect(-37,-31,4,2,"#16265a");
    for(const x of [-37,-34]) rect(x,-27,1,1,"#19213e");
    rect(-29,-31,10,1,"#c7cfff");rect(-29,-28,6,1,"#7c86a8");
    poly([-52,25,vx,vy,-49,70,-52,70],"#626593");
    poly([vx,vy,52,24,52,69,-49,69],"#090b23");
    poly([vx,vy,-49,70,-57,70],"#ffbe68");
    for(let i=1;i<=13;i++) {
      const d=i*i/169;
      rect(vx-36*d,vy+74*d,88*d,4*d,"#302550");
      rect(-52,vy+74*d,46-51*d,1,"#322f53");
    }
    for(const end of [-31,39]) {
      poly([vx,vy,end-4,70,end+4,70],"#535075");
      poly([vx,vy,end-4,70,end-2,70],"#adbbff");
    }
    for(const x of [-44,-31]) rect(x,15,2,6,"#151327");
    rect(-46,12,18,4,"#202445");rect(-46,12,18,1,"#96addc");
    rect(-46,6,18,5,"#282951");
    glow(vx,vy,15,"#84abff9c");
    for(const x of [vx-2,vx+2]) {
      glow(x,vy,5,"#ff7e7b99");oval(x,vy,.9,.9,"#ffd2b0");
    }
    for(let i=0;i<12;i++) {
      const x=sin(t*.33+i*1.7)*45,y=12+sin(t*.64+i*3)*19;
      glow(x,y,24+5*sin(i),"#a35cff55");
    }
    ctx.globalAlpha=mist;
    rect(-52,-68,104,136,"#330c6cca");
    glow(0,0,60,"#a03bffae");
    ctx.globalAlpha=1;
  }

  function background() {
    const p=state.portal,t=state.time,u=t-p.since;
    const amount=p.phase==="gather"?1:unit((u-open)/1.05);
    if(!amount) return;
    const mist=p.phase==="gather"?1:unit((u-land)/2.2);
    ctx.save();
    ctx.translate(cx,cy);
    ctx.scale(amount,Math.sqrt(amount));
    glow(0,0,86,"#ab48ffad");
    ctx.save();
    ctx.beginPath();ctx.ellipse(0,0,49,65,0,0,2*PI);ctx.clip();
    station(t,mist);
    ctx.restore();
    ctx.save();
    ctx.scale(1,65/49);
    ring(0,0,50,"#4d227f",5);
    ring(0,0,49,"#ffe3ff",1.6);
    ring(0,0,51,"#e686ff",1.1);
    for(let i=0;i<40;i++) {
      const a=2*PI*i/40+t*.31,r=51+sin(a*5-t*2)*2;
      const x=cos(a)*r,y=sin(a)*r;
      const color=i%2?mint:"#ffadfa";
      glow(x,y,7,color+"96");
      star(x,y,(i%5?1.45:4)+.6*sin(t*3+i),color);
    }
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha=amount;
    oval(cx,188,49,4,"#5c1f81ac");
    oval(cx,188,46,1.3,"#e6a2ff");
    for(let i=0;i<3;i++) {
      const x=exitX-25+i*7+2*sin(t*3);
      poly([x,181,x+5,185,x,189,x+2,185],mint);
    }
    ctx.restore();
    // Show each arrival even when hunters stop at the same spot.
    if(p.phase==="gather") state.team.forEach((hunter,i)=>{
      const x=cx+(i-1)*14,arrived=hunter.floor && hunter.x>=exitX;
      oval(x,190,5,5,"#241337");
      ring(x,190,4.5,Skyway.colors[i]);
      if(arrived) star(x,190,4.3,Skyway.colors[i]);
    });
  }

  function foreground(x,y) {
    const t=state.time,p=state.portal,u=t-p.since;
    if(p.phase==="gather") return;
    if(u<open+.6) {
      const f=unit(u/open);
      const fx=x+(cx-x)*f,fy=y+(cy-y)*f-sin(f*PI)*37;
      ctx.save();ctx.globalAlpha=unit((open+.6-u)/.6);
      glow(fx,fy,24,gold+"ad");
      crystal(fx,fy,8+2*sin(t*5),gold);
      ctx.restore();
    }
    if(u>=land) return;
    const approach=unit((u-.34)/1.6),leap=unit((u-jump)/(land-jump));
    const start=365;
    const dx=start-90*(1-approach)+(cx-start)*leap;
    const dy=188-12*Math.abs(sin(3*PI*approach))-52*leap-30*sin(PI*leap);
    const back=u>=look && u<jump;
    const stride=approach<1?sin(6*PI*approach):sin(PI*leap);
    const scale=unit(approach*5)*(1-.85*leap*leap);
    ctx.save();
    ctx.translate(dx,dy);ctx.scale(scale,scale);
    fox(0,0,back?-1:1,stride,back ? .55 : 0,back);
    if(back) star(-13,-35,4+sin(t*6),gold);
    ctx.restore();
  }
  return {background,foreground};
};
