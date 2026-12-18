"use strict";

// Both construction scenes use the same steelwork, warning lamps and deck tiles.
// Keep this layer behind the interactive equipment, even while the crane moves.
Skyway.createSiteScenery = function(world,drawing) {
  const {tower,state}=world;
  const {ctx,rect,poly,glow}=drawing;
  const {sin,PI}=Math;
  const ink="#140e29",steel="#50446e",edge="#968bc2",gold="#ffb34e";

  function line(points,c,w=1) {
    ctx.beginPath();
    for(let n=0;n<points.length;n+=2) ctx.lineTo(points[n],points[n+1]);
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
  }
  function beam(x,y,w) {
    rect(x,y,w,10,ink);rect(x,y,w,2,edge);rect(x,y+4,w,3,steel);
    rect(x,y+8,w,1,"#866396");
    for(let n=x+4;n<x+w-2;n+=17) rect(n,y+4,1.5,1.5,edge);
  }
  function stripes(x,y,w) {
    rect(x,y,w,9,ink);
    for(let n=x+2;n<x+w-7;n+=11) poly([n,y+8,n+4,y+1,n+9,y+1,n+5,y+8],gold);
  }
  function lamp(x,y,c) {
    rect(x-5,y-6,10,13,ink);
    rect(x-3,y-4,6,9,c);
    glow(x,y,21,c+"a0");
    rect(x-2,y-3,4,6,"#fff9d6");
  }
  function scaffold(x,y,rows) {
    for(let i=0;i<rows;i++) {
      const top=y+i*57;
      for(const dx of [0,69]) {
        rect(x+dx,top,6,57,ink);rect(x+dx+1,top,1,57,edge);
      }
      for(const c of [ink,steel]) line([x+3,top+56,x+72,top,x+3,top,x+72,top+56],c,c===ink?4:2);
      beam(x-3,top,81);
    }
  }
  function crane(x,y,scale) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const c="#231536";
    for(let i=0;i<8;i++) {
      const h=i*32;
      line([0,h,22,h+32,0,h+32,22,h,22,h+32],c,3);
    }
    rect(-2,0,5,220,c);
    line([-208,0,6,-30,82,0,6,0,6,-30],c,2);
    for(let i=-206;i<80;i+=16) line([i,0,i+8,11,i+16,0],c,2);
    rect(-210,0,305,3,c);rect(-210,10,305,4,c);
    rect(52,8,36,22,c);rect(-28,10,30,18,c);
    rect(-25,14,12,8,"#e89668");
    lamp(6,-30,"#ff625d");
    ctx.restore();
  }
  function walkway(start=0,end=tower.width) {
    ctx.save();
    ctx.beginPath();ctx.rect(start,188,end-start,60);ctx.clip();
    for(let n=start;n<end;n+=68) {
      line([n,188,n+68,246,n,246,n+68,188],ink,5);
      rect(n,188,7,65,ink);rect(n+1,190,2,65,steel);
      rect(n,188,67,7,"#854657");
      rect(n,188,67,2,"#ffd3a0");
      rect(n+3,191,60,1,"#c9795c");
      for(const dx of [2,64]) rect(n+dx,191,2,2,ink);
    }
    beam(0,195,tower.width);
    beam(0,228,tower.width);
    ctx.restore();
  }
  function supplies(x) {
    for(let n=0;n<6;n++) {
      const dx=x+(n%3)*4, y=182-n*6;
      rect(dx,y,68,6,ink);rect(dx+1,y+1,66,4,"#945056");
      rect(dx+1,y+1,66,1,"#e19668");rect(dx+58,y+1,8,4,"#be775b");
    }
    for(const dx of [16,50]) rect(x+dx,152,3,36,steel);
  }
  function backdrop() {
    // Keep the silhouettes, but let the puzzle and hunters own the bright edges.
    rect(state.camera,0,Skyway.VIEW,188,"#21173e80");
  }
  function background() {
    if(tower.crane) {
      const {left,right}=tower.crane;
      scaffold(5,18,3);scaffold(105,18,3);
      supplies(8);supplies(222);
      backdrop();
      walkway(0,left);walkway(right,tower.width);
      return;
    }
    crane(628,75,.64);crane(1276,48,1.12);
    for(const x of [-36,80,291,492,764,969]) scaffold(x,18,3);
    for(const x of [0,343,746]) {
      const cord=[];
      for(let i=0;i<=320;i+=10) cord.push(x+i,24+31*sin(PI*i/320));
      line(cord,ink,2);
      for(const n of [70,247]) lamp(x+n,54,gold);
    }
    supplies(5);supplies(247);supplies(601);supplies(766);
    backdrop();
    walkway();
  }

  return {line,beam,stripes,lamp,background};
};
