"use strict";

Skyway.createActors = function(world, drawing, images) {
  const {state, decks} = world;
  const {ctx, rect, oval, poly, glow, star, ring, tag} = drawing;
  const {VIEW, HEIGHT, colors, FRONT_OFFSET, FRONT_HEIGHT, KICK_IMPACT} = Skyway;
  const {sin, cos, PI} = Math;

  function demon({x,y}) {
    ctx.save();ctx.translate(x,y+sin(state.time*3)*1.5);
    glow(0,0,22,"#9100ffb0");
    const frame=sin(state.time*6)*2;
    for(const s of [-1,1]) {
      ctx.save();ctx.scale(s,1);
      poly([7,1,12,-3+frame,20,-5+frame,17,0,18,6,14,4,11,8,7,7],"#45146e","#150525",1.2);
      poly([9,2,13,-2+frame,18,-4+frame,13,1,13,4],"#a646ec");
      poly([3,-6,10,-15,10,-7,8,-3],"#e049bb","#25083e",1);
      ctx.restore();
    }
    oval(0,0,11,10,"#170c2c");
    oval(0,-1,10,9,"#552187");
    oval(0,1,9.6,8.6,"#220f3b");
    for(const s of [-1,1]) {
      ctx.save();ctx.scale(s,1);
      oval(5,9,3,2,"#210f3b");
      poly([1,0,8,-3,6,2,3,3],"#ff3b78");
      poly([2,0,7,-2,5,1,3,2],"#fff271");
      poly([1,5,4,4,3,7],"#ffd6f9");
      ctx.restore();
    }
    star(0,-5,3,"#ff4cd9");
    ctx.restore();
  }
  // Source rectangles and the horizontal anchor at the character's center of balance.
  const poses = [
    [[140,0,472,720,285],[766,0,550,720,352],[1612,60,390,660,202]],
    [[10,9,405,380,238],[420,10,418,380,261],[890,40,340,350,185]],
    [[30,410,335,418,208],[438,414,350,413,211],[945,438,225,387,112]],
    [[38,837,334,375,200],[430,837,368,375,230],[920,850,278,360,140]],
    [[77,3,365,471,191],[545,3,417,471,231],[1132,36,321,438,137]]
  ];
  function drawHero(p,i) {
    if(p.safe) return;
    const lifting=i===2 && state.overhead;
    const pose=p.ride?0:!p.floor?3:p.moving?1+Math.floor(p.stride)%2:p.shield || p.flash>0 ? 4 : 0;
    const sheet=pose===0?images.stand:pose>=4?images.combat:images.motion;
    const [sx,sy,w,h,ax]=poses[pose][i];
    const height=[41,38,40,36,41][pose]-(i===2?2:0);
    const scale=height/h;
    ctx.save();ctx.translate(p.x,p.y);
    if(p.ride) {
      glow(0,0,29,"#54d6ffab");
      poly([-28,0,28,0,23,6,-23,6],"#3947a6","#7affff",1);
      rect(-28,0,56,2,"#d6ffff");
    }
    if(p.floor) oval(0,0,11,1.4,"#130729ab");
    if(i===state.active && !state.story?.playing) {
      glow(0,-17,29,colors[i]+"70");
      if(p.floor) oval(0,0,12,1.5,colors[i]);
    }
    const dy=pose===0?sin(state.time*3.6+i*1.9)*.6:0;
    ctx.save();ctx.scale(p.dir,1);
    if(p.immune>.45 && sin(state.time*30)>0) ctx.globalAlpha=.48;
    if(p.kick && images.kick.naturalWidth) {
      const frame=p.kick>KICK_IMPACT ? 0 : p.kick>.08 ? 1 : 2;
      const [left,width,pivot]=[[30,540,356],[620,830,430],[1480,540,330]][frame];
      if(frame===1) {
        glow(21,-21,17,"#ff65b77a");
        poly([12,-9,21,-15,26,-25,24,-32,29,-25,27,-17,21,-12],"#ffabdc");
        star(25,-21,5,"#fff7da");
      }
      ctx.drawImage(images.kick,left,0,width,708,-pivot*.059,-42,width*.059,42);
    } else if(lifting && p.moving && images.carry.naturalWidth) {
      const [center,h]=[[446,704],[1071,711],[1733,703],[1071,711]][Math.floor(p.stride)%4];
      ctx.drawImage(images.carry,center-240,10,480,h,-14.4,-42,28.8,42);
    } else if(lifting && images.lift.naturalWidth) {
      ctx.drawImage(images.lift,172,140,744,1260,-12.4,-42,24.8,42);
    } else if(sheet.naturalWidth) {
      ctx.shadowColor="#14052ddb";ctx.shadowBlur=5;ctx.shadowOffsetY=2;
      ctx.drawImage(sheet,sx,sy,w,h,-ax*scale,-height+dy,w*scale,height);
    }
    ctx.restore();
    if(i===state.active && !state.story?.playing) {
      const rider=lifting && state.team.find(member=>member.floor===state.overhead);
      const y=Math.max(state.cameraY-p.y+8,-(rider?86:lifting?46:height)-8+sin(state.time*4)*1.3);
      ctx.shadowColor="#291346";ctx.shadowBlur=7;
      poly([-6,y-3,6,y-3,0,y+3],"#ffdf40","#5a213d",1);
      poly([-5,y-3,5,y-3,4,y-2,-4,y-2],"#fffabe");
    }
    ctx.restore();
  }
  function drawLift() {
    const {x,y,w}=state.overhead;
    const c=colors[2];
    ctx.save();
    ctx.translate(x+w/2,y);
    const half=w/2;
    ctx.shadowColor=c;
    ctx.shadowBlur=12;
    poly([-half,0,half,0,half-5,4,11,4,0,7,-11,4,-half+5,4],"#1d749a",c,.9);
    rect(-half,0,w,1.5,"#e5ffff");
    ctx.shadowBlur=0;
    for(const side of [-1,1]) {
      star(side*half,1,4+sin(state.time*4),"#c0ffff");
      for(let i=0;i<3;i++) rect(side*(13+i*4)-1,2,2,1,c);
    }
    star(0,3,4,"#fff");
    ctx.restore();
  }

  function drawGuardian(g,x,y) {
    const c=g.armored?colors[2]:colors[0];
    ctx.save();
    // The chain leads from the moving target to the seal it protects.
    const count=Math.ceil(Math.hypot(x-g.x,y-g.y)/9);
    for(let i=1;i<count;i++) {
      const t=i/count, a=g.x+(x-g.x)*t, b=g.y+(y-g.y)*t+sin(PI*t)*15;
      poly([a-4,b,a,b-2,a+4,b,a,b+2],"#240f50",c,.8);
      if((i+Math.floor(state.time*6))%6===0) star(a,b,3,"#fff");
    }
    ctx.translate(g.x,g.y);
    glow(0,0,38,c+"b0");
    const flap=sin(state.time*7)*4;
    for(const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      poly([8,-5,23,-13+flap,33,-14+flap,24,-2,27,0,16,7,8,5],"#452181",c,1.3);
      poly([13,-1,28,-10+flap,19,1],"#f2ceff");
      ctx.restore();
    }
    poly([0,-19,14,-5,11,10,0,19,-11,10,-14,-5],"#261044",c,1.7);
    poly([0,-15,10,-3,0,14,-10,-3],"#9c44ef","#f3ccff",1);
    star(0,-2,9,"#fff7ff");
    if(g.armored) {
      ring(0,0,24,c,2);
      for(let i=0;i<4;i++) {
        const a=i*PI/2+state.time;
        star(24*cos(a),24*sin(a),4,"#ecffff");
      }
    }
    const prompt=g.armored?"ZOEY • REFLECT":g.height>100?"LIFT + JUMP":"RUMI • JUMP";
    tag(0,-34,prompt,c);
    ctx.restore();
  }

  function drawLock({x,y,canopy,deck,raised,guardian},current) {
    const color=guardian?colors[0]:colors[1], bottom=decks[deck].y;
    const top=canopy.y+8, height=bottom-top;
    ctx.save();
    if(guardian) {
      const beam=ctx.createLinearGradient(0,top-190,0,top);
      beam.addColorStop(0,"#a266ff00");
      beam.addColorStop(1,"#994affbd");
      rect(x-10,top-190,20,190,beam);
      for(const dx of [-10,8]) rect(x+dx,top-190,2,190,beam);
      drawGuardian(guardian,x,y-19);
    }
    rect(x-13,top,26,height,"#431235");
    for(const dx of [-12,10]) {
      rect(x+dx,top,2,height,color);
      rect(x+dx+1,top,1,height,"#ffd1e7");
    }
    for(let a=bottom-6;a>y-4;a-=9) {
      poly([x-9,a-5,x,a-1,x+9,a-5,x+9,a-2,x,a+2,x-9,a-2],"#ba417a");
    }
    glow(x,y-19,22,"#ff3589b0");
    poly([x,y-36,x+13,y-19,x,y-2,x-13,y-19],"#45133b",color,1.4);
    poly([x+2,y-33,x-4,y-19,x+1,y-18,x-2,y-6,x+5,y-21,x,y-22],"#ffccde");
    if(current && !guardian && state.active!==0) tag(x,y-56,raised?"RAISE + KICK":"KICK",color);
    ctx.restore();
  }
  function drawPatrols() {
    for(const d of state.patrols) {
      if(!d.hp || d.x<state.camera-24 || d.x>state.camera+VIEW+24 || d.y<state.cameraY-30 || d.y>state.cameraY+HEIGHT+30) continue;
      const {x,y,windup}=d;
      if(windup>0) {
        ctx.save();
        ctx.setLineDash([3,4]);
        ctx.lineWidth=1;
        ctx.strokeStyle="#ff865fc9";
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(d.aimX,d.aimY);ctx.stroke();
        ctx.restore();
        ring(d.aimX,d.aimY,6+windup*14,"#ff7154");
        glow(x,y,31,"#ff322edd");
        ring(x,y,14+windup*13,"#ffab58",1.3);
      }
      ctx.save();
      ctx.translate(x,y);
      if(d.spread) {
        ctx.scale(1.17,1.17);
        poly([-8,-10,-10,-22,-3,-17,0,-24,3,-17,10,-22,8,-10],"#ffac44","#672348");
      }
      demon({x:0,y:0});
      if(d.flash) oval(0,0,12,11,"#ffffffbd");
      ctx.restore();
      const top=y-(d.spread?31:23);
      rect(x-13,top,26,4.5,"#1a0d29");
      rect(x-12,top+1,24*d.hp/d.max,2.5,d.spread?"#ffb440":"#ff5779");
      if(windup>0) star(x,y,5+sin(state.time*28)*2,"#fff38a");
    }
  }
  function drawCombat() {
    const z=state.team[2], m=state.team[1];
    if(z.shield) {
      ctx.save();
      ctx.translate(z.x+FRONT_OFFSET*z.dir,z.y-FRONT_HEIGHT/2);
      ctx.scale(z.dir,1);
      const h=FRONT_HEIGHT/2;
      // Grip between the braced hand and the shield rim.
      rect(-11,4,13,3,"#121e49");
      rect(-11,4,12,1,"#91ffec");
      rect(-9,2,3,7,"#173254");
      rect(-9,3,2,5,"#53d6d6");
      ctx.shadowColor=colors[2];ctx.shadowBlur=12;
      poly([-4,-h,2,-h+4,5,-12,5,12,2,h-4,-4,h,-1,11,-1,-11],"#175b89",colors[2],1.4);
      ctx.shadowBlur=0;
      poly([-3,-h+2,1,-h+5,4,-10,4,10,1,h-5,-3,h-2,2,10,2,-10],"#ceffff");
      poly([-6,0,1,-10,8,0,1,10],"#126381",colors[2],1);
      star(1,0,5,"#f1ffff");
      ctx.restore();
    }
    if(!m.safe && m.flash>0) star(m.x+m.dir*13,m.y-22,m.flash*40,"#fffdd9");
    for(const s of state.shots) {
      const angle=Math.atan2(s.vy,s.vx);
      ctx.save();ctx.translate(s.x,s.y);ctx.rotate(angle);
      glow(0,0,14,s.color+"cd");
      poly([-15,0,0,-4,0,4],s.color+"b0");
      if(s.source?.armored || s.returning) {
        oval(0,0,6,6,"#007dae");
        star(0,0,7,colors[2]);star(0,0,4,"#fff");
      } else if(s.source) {
        oval(0,0,5,5,"#bd1b44");oval(0,0,4,4,"#ff792f");oval(0,0,2.6,2.6,"#fffcb3");
      } else {
        star(0,0,7,s.color);star(0,0,4.3,"#ffffff");
      }
      ctx.restore();
    }
  }

  return {drawHero, drawLift, drawLock, drawPatrols, drawCombat};
};
