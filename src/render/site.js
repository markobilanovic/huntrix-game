"use strict";

Skyway.createSiteView = function(world,drawing) {
  const {state,tower}=world;
  const {ctx,rect,oval,poly,star,glow,ring}=drawing;
  const {debris,guard,device,boards,gate,crossers,gateTrigger}=tower;
  const tutorial=tower.chapter===1;
  const {sin,PI}=Math;
  const {fox,crystal}=Skyway.createCompanion(state,drawing);
  const ink="#140e29",steel="#50446e",edge="#968bc2",gold="#ffb34e";
  const pink="#ff72b9",mint="#64ffec",violet="#d269ff";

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
  function dropZone(s) {
    const x=debris, warning=!(tower.crane && s.boards) && !s.clear && s.dropIn<.85;
    const y=68+(warning?sin(state.time*36)*2:0);
    const safe=s.clear || s.covered;
    const c=safe?mint:gold;
    beam(x-72,y,144);stripes(x-33,y+1,66);
    for(const sign of [-1,1]) {
      const a=x+sign*49;
      rect(a-3,76,6,112,ink);rect(a-2,76,1,112,edge);
      line([a,108,a-sign*32,77],ink,5);
      lamp(a,99,warning?"#ff604d":c);
      stripes(a-7,177,15);
      rect(a-7,186,15,2,c);
    }
    for(let n=0;n<crossers.length;n++) {
      const i=crossers[n], a=x+38+n*12;
      oval(a,117,5,5,ink);
      const waiting=tutorial ? Skyway.colors[i] : gold;
      oval(a,117,3,3,s.clear || Skyway.pastDebris(tower,state.team[i])?mint:waiting);
    }
    if(warning) {
      for(let n=0;n<15;n++) {
        const d=(state.time*75+n*7)%39;
        rect(x+sin(n*17)*22,78+d,1+n%3,2,"#ffe2b1ba");
      }
      for(let n=0;n<3;n++) line([x-6,86+n*9,x,91+n*9,x+6,86+n*9],"#ffdb84",2);
    }
    if(!s.clear && !(tower.crane && s.boards)) {
      if(tutorial) {
        rect(x-24,185,48,3,c);
        for(let n=0;n<2;n++) line([x-9,133+n*5,x,127+n*5,x+9,133+n*5],mint,1.8);
      }
      if(s.rock) {
        const r=s.rock;
        ctx.save();ctx.translate(r.x,r.y);ctx.rotate(state.time*5);
        poly([-7,-5,2,-9,9,-3,6,6,-3,9,-8,2],"#97575a",ink,1.5);
        poly([-6,-4,2,-8,8,-3,-1,0],"#ffc280");
        rect(-4,2,6,2,"#593449");ctx.restore();
      }
    }
  }
  function arrowPad(x,w,c) {
    rect(x-w/2,183,w,5,ink);rect(x-w/2,185,w,3,c);
    glow(x,183,w*.6,c+"55");
    for(let n=-1;n<=1;n++) line([x+n*8-2,173,x+n*8+2,177,x+n*8-2,181],c,1.6);
  }
  function emitter(s) {
    const x=device;
    const c=!s.powered?mint:s.guarding?pink:violet;
    rect(x-12,143,36,45,ink);rect(x-10,145,32,39,steel);
    stripes(x-10,145,32);
    for(let n=0;n<6;n++) rect(x+12,157+4*n,8,2,ink);
    oval(x,166,15,15,ink);ring(x,166,12,c,2);
    if(!s.powered) {
      line([x-6,166,x-1,171,x+7,161],mint,2);return;
    }
    glow(x,166,27,c+"97");
    star(x,166,8+sin(state.time*5)*2,c);
    star(x,166,4,"#fff");
    if(!s.clear || (tower.crane && s.hoist<1)) return;
    const screen=tower.crane?.screen ?? 329;
    if(!tower.crane) {
      rect(screen-3,148,7,40,ink);
      stripes(screen-7,145,15);
      rect(screen-2,155,3,30,steel);
      lamp(screen,141,s.guarding?mint:gold);
    }
    if(tutorial && s.guarding) arrowPad(guard-53,38,pink);
    else if(tutorial) {
      arrowPad(guard,40,mint);
      line([guard+11,125,guard+19,132,guard+19,154,guard+11,161],mint,2);
    }
    if(!s.guarding && s.boltIn<.85) {
      for(let i=screen+7;i<x-15;i+=10) rect(i,165,6,1.5,"#fa96ff");
      ring(x,166,12+s.boltIn*19,"#fcc2ff",1.4);
    }
    if(s.bolt) {
      const a=s.bolt.x;
      glow(a,166,21,"#ce48ffcf");
      poly([a-8,166,a,160,a+19,166,a,172],violet,"#7226b0");
      star(a,166,6,"#fff4ff");
    }
  }
  function barricade() {
    const x=boards;
    for(let n=0;n<5;n++) {
      const y=188-n*15;
      rect(x-14,y-15,34,15,ink);
      rect(x-13,y-14,32,12,"#b3634f");
      rect(x-13,y-14,32,2,"#ffb870");
      for(const a of [-11,15]) rect(x+a,y-10,2,2,ink);
    }
    line([x-3,113,x+5,133,x-3,140,x+5,151,x-5,165,x,179,x-6,188],ink,3);
    line([x-13,161,x-4,166,x+11,159,x+18,147],ink,2);
  }
  function shutter(s) {
    const slot=gateTrigger==="target";
    const live=slot ? !s.boards && !s.powered : s.guarding;
    const x=gate,c=s.opening?mint:live?pink:steel;
    const target=tower[gateTrigger];
    drawing.cable([target,166,target,62,x,62,x,84],c,state.time,live && s.gate<1);
    // A firing slot through the closed shutter lines up with Mira's stars.
    const y=188-s.gate*104;
    for(let a=y-10;a>88;a-=10) {
      if(slot && a>y-35 && a<y-15) continue;
      rect(x-15,a,30,9,steel);rect(x-15,a,30,2,edge);
    }
    if(s.gate<1) stripes(x-16,y-10,32);
    beam(x-23,81,46);lamp(x,86,c);
    for(const a of [x-18,x+15]) rect(a,90,3,98,edge);
    if(!slot) return;
    if(tutorial && live && !s.opening) arrowPad(x-49,66,pink);
    rect(target-3,166,6,22,ink);
    oval(target,166,17,17,ink);
    ring(target,166,14,c,2);ring(target,166,9,c,1.6);
    glow(target,166,25,c+"88");star(target,166,7,live?"#fff":steel);
  }
  function preview(s) {
    const x=1154,y=99+sin(state.time)*1.3;
    for(const dx of [-31,31]) line([x+dx,61,x+dx,y],ink,2);
    beam(x-42,y,84);stripes(x-42,y,84);
    if(s.derpy===null) return;
    const t=(state.time-s.derpy)/2;
    if(t<1) {
      const run=Math.max(0,(t-.28)/.72);
      const a=1130+204*run,h=188-19*Math.abs(sin(PI*run*3));
      fox(a,h,run?1:-1,sin(run*PI*11),0);
      crystal(a+(run?10:-10),h-13,6,"#56ffff");
    }
  }

  const machinery=tower.crane && Skyway.createMachineryView(world,drawing,{
    line,beam,stripes,lamp,scaffold,backdrop,walkway,supplies,dropZone,emitter,barricade,shutter,fox,crystal
  });

  return function drawSite() {
    const s=state.site;
    Skyway.drawBrokenSky(state,drawing);
    rect(state.camera,0,540,240,"#181b4626");
    if(machinery) return machinery(s);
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
    dropZone(s);
    emitter(s);
    if(s.boards) barricade();
    shutter(s);
    preview(s);
  };
};
