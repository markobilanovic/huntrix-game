"use strict";

Skyway.createGuideView = function(world,drawing,faces) {
  const {state,tower,summit}=world;
  const {ctx,oval,ring,glow,star,poly,rect}=drawing;
  const {colors,VIEW}=Skyway;
  const ink="#170e30", mint="#72ffde", gold="#ffde75", floor=summit.y;
  const {sin,PI}=Math;
  // Reuse the action button artwork at its native 24-unit size.
  const icons={};
  for(const name of ["jump","kick","pulse","shield"]) {
    icons[name]=new Path2D(document.querySelector("#"+name+" path").getAttribute("d"));
  }

  function stroke(color,width) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }

  function bubble(x,y,w,c,pointer=true) {
    ctx.beginPath();
    ctx.roundRect(x-w/2,y-15,w,30,15);
    ctx.fillStyle=ink;
    ctx.fill();
    stroke(ink,4);
    stroke(c,1.5);
    if(pointer) poly([x-6,y+15,x+6,y+15,x,y+22],c,ink,1);
  }

  function face(x,y,i,done=false) {
    const size=faces.naturalWidth/3;
    oval(x,y,12,12,colors[i]);
    if(size) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x,y,10.5,0,2*PI);
      ctx.clip();
      ctx.drawImage(faces,i*size,0,size,faces.naturalHeight,x-11,y-11,22,22);
      ctx.restore();
    }
    if(done) {
      ring(x,y,12,mint,2);
      oval(x+8,y+7,7,7,mint);
      ring(x+8,y+7,7,ink,1.2);
      ctx.beginPath();
      ctx.moveTo(x+4.5,y+7);ctx.lineTo(x+7,y+10);ctx.lineTo(x+12,y+4);
      stroke(ink,2);
    }
  }

  function prompt(x,y,hero,icon) {
    const c=colors[hero];
    ctx.save();
    ctx.translate(x,y+1.5*sin(state.time*4));
    bubble(0,0,56,c);
    face(-13,0,hero);
    ctx.translate(1,-12);
    ctx.strokeStyle="#fff";
    ctx.lineWidth=2.5;
    ctx.stroke(icons[icon]);
    ctx.restore();
  }

  function arrows(x,y,c,dir=1) {
    ctx.save();
    ctx.translate(x+dir*sin(state.time*4)*2,y);
    ctx.scale(dir,1);
    for(const a of [-8,0]) poly([a,0,a-4,-7,a+1,-7,a+6,0,a+1,7,a-4,7],c,ink,1.2);
    ctx.restore();
  }

  function pad(x,w,c) {
    glow(x,floor-5,w*.8,c+"66");
    rect(x-w/2-1,floor-3,w+2,7,ink);
    rect(x-w/2,floor-2,w,5,c);
    rect(x-w/2+2,floor-1,w-4,1.5,"#fff");
  }

  function meeting({exit,arrived}) {
    const end=tower.width-4, middle=(exit+end)/2;
    const edge=state.camera+VIEW;
    // Keep the portraits on screen while bringing back a distant teammate.
    const offscreen=exit>edge-48;
    const x=Math.min(middle,edge-(offscreen?68:48));
    const y=state.portal?70:90;
    const wash=ctx.createLinearGradient(0,110,0,floor);
    wash.addColorStop(0,"#65ffdf00");wash.addColorStop(1,"#65ffdf55");
    rect(exit,110,end-exit,floor-110,wash);
    pad(middle,end-exit,mint);
    for(const a of [exit,end]) {
      rect(a-1,floor-20,2,20,mint);
      star(a,floor-20,4+sin(state.time*4),"#fff");
    }
    arrows(exit-18,floor-14,mint);
    bubble(x,y,86,mint,!offscreen);
    arrived.forEach((done,i)=>face(x+(i-1)*27,y,i,done));
    if(offscreen) arrows(x+56,y,mint);
  }

  function crossing(x) {
    const c=colors[0];
    pad(x,26,c);
    if(!state.team[0].jumping) prompt(x,96,0,"jump");
    // Moving right during a normal jump covers about 104 units and rises 52.
    const y=floor-6;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+52,y-104,x+104,y);
    stroke(ink,5);
    ctx.setLineDash([3,6]);
    stroke("#f3dfff",2.7);
    ctx.setLineDash([]);
    const t=state.time*.8%1;
    star(x+104*t,y-208*t*(1-t),5,"#fff");
    poly([x+93,y-5,x+105,y+2,x+106,y-12,x+101,y-8],c,ink,1.1);
  }

  function boothJump(x) {
    const {y}=world.ledges[0], c=colors[0];
    prompt(x-42,y-80,0,"jump");
    pad(x,32,c);
    rect(x-17,y-2,34,4,c);
    const h=y-19+sin(state.time*4)*3;
    poly([x,h-12,x+11,h,x+4,h,x+4,h+13,x-4,h+13,x-4,h,x-11,h],"#f5deff",ink,2);
  }

  function boards(x) {
    const c=colors[1];
    prompt(x,87,1,"kick");
    pad(x-29,20,c);
    ctx.beginPath();
    ctx.roundRect(x-15,112,36,floor-111,3);
    stroke(ink,4);stroke(c,2);
    const y=floor-21;
    glow(x,y,32,"#ff248dba");
    oval(x,y,11,11,ink);
    ring(x,y,11,c,2);
    star(x,y,7+sin(state.time*5)*1.5,"#fff");
  }

  return function drawGuide(guide) {
    const {x,hero,icon}=guide;
    ctx.save();
    ctx.lineJoin=ctx.lineCap="round";
    if(guide.exit) meeting(guide);
    else if(guide.arrived) {
      tower.circles.forEach((a,i)=>{
        if(state.harmony.owners[i]<0) {
          const y=floor-42+sin(state.time*4)*2;
          poly([a-7,y,a,y+5,a+7,y,a,y+12],gold,ink,1.4);
        }
      });
    } else if(icon==="jump") {
      if(state.bridge) crossing(x);
      else boothJump(x);
    } else if(icon==="kick") boards(x);
    else if(icon==="shield" || icon==="pulse") {
      const drop=x===tower.debris;
      prompt(x,drop?53:100,hero,icon);
      pad(x,drop?50:36,colors[hero]);
      if(icon==="pulse") {
        const end=state.site.powered?tower.device:tower.target;
        ctx.beginPath();
        ctx.moveTo(x+11,floor-22);ctx.lineTo(end-17,floor-22);
        ctx.setLineDash([4,7]);ctx.lineDashOffset=-state.time*30;
        stroke(ink,4);stroke("#ff99d1",2);
      }
    } else {
      const p=state.team[hero],dir=p.x>x?-1:1;
      if(state.site) {
        face(x+16,111,hero);
        arrows(x+38,111,mint);
      } else if(state.bridge) {
        arrows(x-dir*23,124,gold,dir);
      } else if(Math.abs(p.x-x)>25) {
        arrows(x-dir*22,143,mint,dir);
      }
    }
    ctx.restore();
  };
};
