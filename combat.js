"use strict";

// Only the selected hunter takes damage. Zoey keeps providing cover when parked.
const MAX_HP=3;
const FRONT_OFFSET=18, FRONT_HEIGHT=51;
const KICK_TIME=.32, KICK_IMPACT=.24;
const FIRE_INTERVAL=.38;
const healthBars=Array.from(document.querySelectorAll(".hero"),card=>{
  const bar=document.createElement("div");
  bar.className="health";
  bar.innerHTML='<span>♥</span>'.repeat(MAX_HP);
  card.querySelector("strong").after(bar);
  return bar;
});
let patrols=[], shots=[], fighting=false;

function resetCombat() {
  shots=[];
  fighting=false;
  team.forEach(p=>Object.assign(p,{hp:MAX_HP,kick:0,immune:0,fireDelay:0,flash:0}));
  patrols=tower.patrols.map(([left,right,y,spread],i)=>{
    const hp=spread?8:5;
    return {
      x:left,y,left,right,base:y,
      phase:i*2.4,spread,hp,max:hp,
      timer:.45+i%2*.55,windup:0,flash:0
    };
  });
}

function combatHUD() {
  healthBars.forEach((bar,i)=>{
    const p=team[i];
    bar.setAttribute("aria-label",p.hp+" of "+MAX_HP+" hearts");
    [...bar.children].forEach((heart,j)=>heart.classList.toggle("empty",j>=p.hp));
    cards[i].classList.toggle("guarding",p.shield || (i===2 && !!overhead));
  });
}


const visibleDemon=d=>d.x>camera+10 && d.x<camera+VIEW-10 && d.y>cameraY+8 && d.y<cameraY+HEIGHT-8;
const distanceTo=(d,p)=>Math.hypot(d.x-p.x,d.y-(p.y-18));

function advanceGuardian(lock,p,dt) {
  const g=lock.guardian;
  g.phase+=dt*.96;
  g.x=g.left+(1-Math.cos(g.phase))*(g.right-g.left)/2;
  g.y=g.base+Math.sin(g.phase*2)*6;
  if(!g.armored || !visibleDemon(g) || distanceTo(g,p)>355) return;
  g.cooldown-=dt;
  if(g.cooldown>0 || shots.some(s=>s.returning===g)) return;
  const angle=Math.atan2(p.y-18-g.y,p.x-g.x);
  shots.push({x:g.x,y:g.y,vx:155*Math.cos(angle),vy:155*Math.sin(angle),
    life:2.8,color:colors[2],source:g});
  g.cooldown=1.85;
  tune([330,247],.1);
}

// Collision is with the moving guardian during a jump, never a landing point.
function strikeGuardian(p,lock) {
  const g=lock.guardian;
  if(g.armored || Math.abs(p.x-g.x)>33 || Math.abs(p.y-22-g.y)>29) return;
  lock.guardian=null;
  burst(g.x,g.y,colors[0],35);
  wave(g.x,g.y,colors[0],49);
  wave(lock.x,lock.y-20,colors[1],36);
  tune([659,784,988,1318]);
  toast(lock.raised?"Seal exposed • Lift Mira and kick it":"Seal exposed • Mira can kick it",2.5);
}

function kick() {
  const p=team[1];
  if(active!==1 || p.kick) return;
  p.kick=KICK_TIME;
  p.flash=0;
  tune([392,196],.05);
}

// Resolve once when the leg extends, including from Zoey’s shield.
function kickImpact(p) {
  const inReach=(x,y)=>{
    const forward=(x-p.x)*p.dir;
    return forward>=-3 && forward<=38 && Math.abs(y-(p.y-21))<=21;
  };
  for(const d of patrols) {
    if(d.hp && inReach(d.x,d.y)) hitDemon(d,{damage:5,color:colors[1]});
  }
  const lock=currentLock();
  if(lock && inReach(lock.x,lock.y-19)) {
    if(lock.guardian) toast(nextStep(lock),3);
    else breakSeal(lock);
  }
}

function fire() {
  const p=team[1];
  if(active!==1 || p.kick || p.fireDelay>0) return;
  let closest=null, range=320;
  for(const d of patrols) {
    const dist=distanceTo(d,p);
    if(d.hp>0 && visibleDemon(d) && dist<range) { closest=d; range=dist }
  }
  if(closest) p.dir=closest.x<p.x?-1:1;
  shots.push({x:p.x+13*p.dir,y:p.y-22,target:closest,color:colors[1],damage:2,
    life:1.5,vx:p.dir*352,vy:0});
  p.fireDelay=FIRE_INTERVAL;
  p.flash=.23;
  tune([784,1047],.042);
}

function patrol(d,p,dt) {
  d.phase+=dt*(d.spread?1.05:1.42);
  d.x=d.left+(1-Math.cos(d.phase))*(d.right-d.left)*.5;
  d.y=d.base+Math.sin(2*d.phase)*13;
  d.flash=Math.max(0,d.flash-dt);
  if(!fighting || !visibleDemon(d) || distanceTo(d,p)>282) {
    d.windup=0;
    d.timer=Math.max(.35,d.timer);
    return;
  }
  if(d.windup<=0) {
    d.timer-=dt;
    if(d.timer<=0) {
      d.windup=.68;
      d.aimX=p.x;
      d.aimY=p.y-18;
      tune([155,196],.11);
    }
    return;
  }
  d.windup-=dt;
  if(d.windup>0) return;
  const aim=Math.atan2(d.aimY-d.y,d.aimX-d.x);
  const speed=139+p.deck*6;
  for(const angle of d.spread?[aim-.26,aim,aim+.26]:[aim]) {
    shots.push({x:d.x,y:d.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      color:"#ff554b",life:2.55,source:d});
  }
  d.timer=(d.spread?1.9:1.52)-p.deck*.06;
  tune([247,147],.085);
}

function hitDemon(d,s) {
  d.hp=Math.max(0,d.hp-s.damage);
  d.flash=.115;
  burst(d.x,d.y,s.color,d.hp?6:28);
  if(!d.hp) {
    wave(d.x,d.y,"#ff8aec",36);
    tune([523,659,988],.095);
  }
}

// A hit ends the current projectile. Shield checks come before damage so a
// parked teammate can intercept a shot even if two hunters are overlapping.
function enemyHit(s,p) {
  const z=team[2];
  const fromAbove=overhead && s.vy>0 && Math.abs(s.x-z.x)<=overhead.w/2+3 &&
    Math.abs(s.y-overhead.y-2)<6;
  const fromFront=z.shield && s.vx*z.dir<0 && Math.abs(s.x-z.x-z.dir*FRONT_OFFSET)<6 &&
    s.y>=z.y-FRONT_HEIGHT-3 && s.y<=z.y+3;
  if(fromAbove || fromFront) {
    wave(s.x,s.y,"#89fffa",13);
    burst(s.x,s.y,"#72f9ff",8);
    tune([659,880],.05);
    if(s.source?.armored) {
      s.returning=s.source;
      s.source=null;
      s.life=2;
      return false;
    }
    return true;
  }
  if(Math.abs(s.x-p.x)>12 || Math.abs(s.y-p.y+18)>19) return false;
  if(p.immune<=0) {
    p.hp--;
    p.immune=1.25;
    wave(p.x,p.y-18,"#ff4052",26);
    burst(p.x,p.y-18,"#ff7456");
    tune([196,130],.15);
    combatHUD();
  }
  return true;
}

function advanceCombat(dt) {
  const p=team[active];
  const lock=currentLock();
  if(lock?.guardian) advanceGuardian(lock,p,dt);
  const before=team[1].kick;
  for(const ally of team) {
    for(const key of ["immune","fireDelay","flash","kick"]) ally[key]=Math.max(0,ally[key]-dt);
  }
  for(const d of patrols) if(d.hp>0) patrol(d,p,dt);
  if(active===1 && before>KICK_IMPACT && p.kick<=KICK_IMPACT) kickImpact(p);
  if(keys.has("Space")) fire();
  const flying=shots;
  shots=[];
  for(const s of flying) {
    s.life-=dt;
    if(s.life<=0) continue;
    const target=s.returning || s.target;
    if(s.returning || target?.hp>0) {
      const angle=Math.atan2(target.y-s.y,target.x-s.x);
      s.vx=352*Math.cos(angle);
      s.vy=352*Math.sin(angle);
    }
    s.x+=s.vx*dt;
    s.y+=s.vy*dt;
    if(s.returning) {
      if(Math.hypot(s.x-target.x,s.y-target.y)<18) {
        target.armored=false;
        burst(target.x,target.y,colors[2],28);
        wave(target.x,target.y,colors[2],37);
        tune([659,880,1047],.09);
        toast("Armor broken • Jump into the guardian with Rumi",2.5);
        continue;
      }
    } else if(s.source) {
      if(enemyHit(s,p)) continue;
    } else {
      const d=patrols.find(d=>d.hp>0 && Math.hypot(s.x-d.x,s.y-d.y)<16);
      if(d) { hitDemon(d,s); continue }
    }
    shots.push(s);
  }
  if(p.hp>0) return false;
  p.hp=MAX_HP;
  p.immune=1.5;
  fighting=false;
  shots=[];
  recover(p,"Hearts restored");
  return true;
}

function ring(x,y,r,color,width=1) {
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
}
function drawPatrols() {
  for(const d of patrols) {
    if(!d.hp || d.x<camera-24 || d.x>camera+VIEW+24 || d.y<cameraY-30 || d.y>cameraY+HEIGHT+30) continue;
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
    if(windup>0) star(x,y,5+sin(time*28)*2,"#fff38a");
  }
}
function drawCombat() {
  const z=team[2], m=team[1];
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
  for(const s of shots) {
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
