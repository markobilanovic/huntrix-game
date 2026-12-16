"use strict";
const $ = id => document.getElementById(id);
const cards = [...document.querySelectorAll(".hero")];
const names = ["Rumi", "Mira", "Zoey"];
const powers = ["Double Jump", "Fire + Kick", "Shield + Lift"];
const colors = ["#c792ff", "#ff6baf", "#55ffe8"];
const game = $("game"), ctx = game.getContext("2d");
const images = {};
for (const name of ["stand","motion","combat","kick","lift","carry",...levels.map(stage=>stage.background)]) {
  const image = new Image();
  image.src = "assets/" + name + ".png";
  images[name] = image;
}
const keys = new Set(), dialog = document.querySelector("dialog");
let levelIndex, level, team, active, platforms;
let motes, rings, time = 0, toastTime = 0, mode = "";
let audio, muted = false;
function enableSound() {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
}
function tune(pitches, duration=.09) {
  if (!audio || muted) return;
  pitches.forEach((freq, i) => {
    const t = audio.currentTime + i * duration * .77;
    const source = audio.createOscillator(), vol = audio.createGain();
    source.type = "triangle";
    source.frequency.value = freq;
    vol.gain.setValueAtTime(.0001, t);
    vol.gain.exponentialRampToValueAtTime(.095, t+.012);
    vol.gain.exponentialRampToValueAtTime(.0001, t + duration * 2);
    source.connect(vol).connect(audio.destination);
    source.start(t);
    source.stop(t + duration * 2);
  });
}
function toast(message, seconds=1.8) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  toastTime = seconds;
}
const number = n => String(n).padStart(2,"0");
const VIEW = 540;
let rooms, room, camera, worldWidth, exitX, overhead;
const LIFT_HEIGHT=45, LIFT_WIDTH=62;
const riding=p=>!!overhead && p.floor===overhead;
const passengers=()=>team.filter(riding);
const movementKeys=["ArrowRight","ArrowLeft","KeyA","KeyD"];
const currentLock = () => room.locks.find(lock=>!lock.open);

const leftHUD=document.querySelector(".location"), rightHUD=document.querySelector(".score");

const nextHunter=()=>[1,2].map(n=>(active+n)%3).find(i=>!team[i].safe);
function hud() {
  combatHUD();
  $("level").textContent = "Stage " + number(levelIndex+1) + "  /  " + level.name;
  $("place").textContent = room.name;
  const next=nextHunter();
  $("next").textContent=names[next] || "—";
  $("end").disabled=next==null;
  $("notes").textContent = room.index;
  $("noteTotal").textContent = "/ "+level.rooms.length;
  for(const button of [$("lift"),$("liftKey")]) {
    button.disabled=active!==2 || team[2].safe;
    button.setAttribute("aria-pressed",!!overhead);
  }
  $("lift").textContent=$("liftKey").querySelector("span").textContent=overhead?"Lower":"Lift";
  $("safe").textContent = team.filter(p=>p.safe).length;
  for(const btn of document.querySelectorAll("[data-hunter]")) {
    btn.disabled=Number(btn.dataset.hunter)!==active || team[active].safe;
  }
  cards.forEach((el,i) => {
    el.classList.toggle("selected",i===active);
    el.setAttribute("aria-pressed",i===active);
    el.disabled = team[i].safe;
    el.querySelector("small span").textContent = team[i].safe ? "Through portal" :
      i===2 && overhead ? (passengers().length ? "Carrying "+passengers().length : "Shield up") :
      team[i].shield ? "Guarding" : riding(team[i]) ? "On shield" : powers[i];
  });
}

function start(index) {
  levelIndex=index;
  level=levels[index];
  platforms=[];
  let offset=0;
  rooms=[...level.rooms,{name:"To the portal",roofs:level.finish}].map((data,index)=>{
    const roofs=data.roofs.map(([x,y,w])=>({x:x+offset,y,w,tower:w>=119}));
    const locks=(data.locks||[]).map(([kind,x,y,index])=>({
      kind,x:x+offset,y,trigger:roofs[index],open:false
    }));
    platforms.push(...roofs);
    const section={index,name:data.name,x:offset,roofs,locks,patrols:data.patrols||[],tip:data.tip};
    if(data.length) {
      offset+=data.length;
      section.note=offset+96;
    }
    return section;
  });
  const end=platforms.at(-1);
  worldWidth=end.x+end.w;
  exitX=worldWidth-48;
  camera=0;
  motes=[]; rings=[];
  active=0;
  $("toast").hidden=true;
  regroup(rooms[0]);
}

function regroup(section) {
  room=section;
  overhead=null;
  const floor=room.roofs[0];
  team=[114,76,39].map(x=>({
    x:room.x+x,y:floor.y,vy:0,dir:1,floor,saved:floor,
    grace:0,doubleUsed:false,stride:0,moving:false,safe:false,buffer:0
  }));
  keys.clear();
  resetCombat();
  hud();
}

function checkpoint() {
  const next=rooms[room.index+1];
  burst(room.note,157,"#ffe869",24);
  wave(room.note,157,"#ffdb40",26);
  tune([784,988,1318,1568],.105);
  regroup(next);
  team.forEach((p,i)=>burst(p.x,p.y-18,colors[i],10));
  if(next.name==="Shield steps") toast("Double-jump from Zoey’s raised shield",3);
  else toast(next.note ? "Note collected • Team regrouped" : "Portal open • Bring everyone through");
}

// The shield is a temporary one-way floor. Keep it out of the roof list
// so it cannot become a respawn point or activate a switch through a ledge.
function lowerLift() {
  if(!overhead) return true;
  const rider=team.findIndex(riding);
  if(rider>=0) {
    toast("Let "+names[rider]+" jump off before lowering the shield.");
    return false;
  }
  overhead=null;
  tune([784,523],.06);
  hud();
  return true;
}
function toggleLift() {
  if(active!==2) return toast("Switch to Zoey to lift her shield.");
  if(overhead) return lowerLift();
  const z=team[2];
  if(!z.floor || z.y<LIFT_HEIGHT+42) return toast("Raise the shield on a lower roof.");
  z.shield=false;
  z.flash=0;
  z.moving=false;
  overhead={x:z.x-LIFT_WIDTH/2,y:z.y-LIFT_HEIGHT,w:LIFT_WIDTH};
  wave(z.x,overhead.y,colors[2],26);
  tune([523,659,784],.08);
  hud();
  toast("Switch to Rumi or Mira and jump onto the shield.");
}

// Move the whole group by the distance Zoey can actually travel. Riders keep
// their position on the shield, including at a gate or a roof edge.
function walkLift(axis,dt,lock) {
  const z=team[2], riders=passengers();
  const offsets=[0,...riders.map(p=>p.x-z.x)];
  const min=room.x+8-Math.min(...offsets);
  const max=(lock ? lock.x-19 : worldWidth-8)-Math.max(...offsets);
  const destination=z.x+axis*dt*(riders.length?86:102);
  let x=Math.max(min,Math.min(max,destination));
  const floor=platforms.find(f=>f.y===z.y && x>=f.x && x<=f.x+f.w);
  if(floor) z.floor=floor;
  else x=Math.max(z.floor.x,Math.min(z.floor.x+z.floor.w,x));
  const dx=x-z.x;
  if(!dx && !z.stopped) {
    if(lock && x>=max-.1) toast(nextStep(lock));
    else if(!floor) toast(riders.length ? "Switch to a rider and jump across." : "Jump to the next roof.");
  }
  z.stopped=!dx;
  z.moving=!!dx;
  z.x=x;
  overhead.x=x-LIFT_WIDTH/2;
  for(const rider of riders) rider.x+=dx;
}

// If both hunters landed at the same spot, give each a visible footing.
function spaceRiders() {
  const [a,b]=passengers();
  if(!b || Math.abs(a.x-b.x)>=27) return;
  const x=team[2].x, lock=currentLock();
  const limit=lock ? lock.x-19 : worldWidth-8;
  const center=Math.min(limit-14,Math.max(room.x+22,x));
  const side=a.x>b.x?1:-1;
  a.x=center+side*14;
  b.x=center-side*14;
}

function nextStep(lock) {
  if(!room.note) return "Guide each hunter through the portal. Switch after each one.";
  if(!lock) return "Reach the next roof to regroup at the gold note.";
  if(lock.kind==="seal") return "Mira • Face the pink seal and kick with E.";
  return lock.trigger.y<80 ? "Double-jump from Zoey’s shield onto the gold roof." :
    "Rumi • Double-jump onto the gold roof to open the gate.";
}

function hint() {
  const lock=currentLock();
  let text="<p><strong>"+nextStep(lock)+"</strong></p>";
  if(lock && room.tip) text+="<p>"+room.tip+"</p>";
  if(lock?.trigger) text+="<p>Jump again near the peak of Rumi’s first jump. Touch down anywhere on the gold roof once. The gate stays open.</p>";
  if(lock?.kind==="seal") text+="<p>Use Mira’s kick at close range, even in midair. Hold F to clear nearby demons.</p>";
  return text;
}

function burst(x,y,color,n=14) {
  for (let i=0; i<n; i++) {
    const a = Math.random()*Math.PI*2, v = 10+Math.random()*55;
    motes.push({x,y,vx:Math.sin(a)*v,vy:Math.cos(a)*v-14,color,life:.2+Math.random()*.4});
  }
}
function wave(x,y,color,size) {
  rings.push({x,y,color,size,life:1});
}
function pass(target=nextHunter()) {
  const p=team[active];
  if (target==null || !p.floor || target===active || team[target].safe) return;
  p.moving=false;
  p.buffer=0;
  p.kick=0;
  active=target;
  if(active===2 && overhead) spaceRiders();
  keys.clear();
  const next=team[active];
  next.immune=Math.max(next.immune,.4);
  wave(next.x,next.y-17,colors[active],24);
  tune([392,494,587],.065);
  hud();
}
function leap(p,extra) {
  if(extra) p.doubleUsed=true;
  p.floor=null;
  p.vy=-226;
  p.grace=0;
  p.buffer=0;
  burst(p.x,p.y,colors[active],extra?18:6);
  if(extra) wave(p.x,p.y,colors[active],19);
  tune(extra?[659,988]:[330,494],.065);
  hud();
}
function jump() {
  const p=team[active];
  if (p.floor || p.grace>0) leap(p,false);
  else if(active===0 && !p.doubleUsed) leap(p,true);
  else p.buffer=.12;
}
function unlock(lock) {
  lock.open=true;
  const color=lock.trigger?"#ffdb6a":colors[1];
  burst(lock.x,lock.y-14,color,32);
  wave(lock.x,lock.y-14,color,48);
  tune([784,659,988,1318]);
  toast(lock.trigger?"Gate unlocked":"Seal broken",1.3);
}

function recover(p,reason) {
  if(active!==2 || !overhead) {
    const floor=p.saved;
    p.x=Math.max(floor.x+14,Math.min(floor.x+floor.w-14,p.x));
    p.y=floor.y;
    p.floor=floor;
  }
  p.doubleUsed=false;
  p.kick=0;
  p.vy=0;
  p.moving=false;
  p.buffer=0;
  keys.clear();
  burst(p.x,p.y-10,"#f98cff");
  tune([294,220,147]);
  hud();
  toast(reason);
}
function goal(p) {
  if(active===2) overhead=null;
  p.shield=false;
  p.safe=true;
  keys.clear();
  burst(p.x,p.y-14,"#65ffed",24);
  hud();
  if (team.every(member=>member.safe)) {
    tune([392,494,587,784,988,1175],.16);
    show("won");
  } else {
    toast(names[active]+" made it through! Switch to the next hunter.",3);
  }
}
function step(dt) {
  time+=dt;
  follow(dt);
  if ((toastTime-=dt)<=0) $("toast").hidden=true;
  for(const m of motes) {
    m.x+=m.vx*dt; m.y+=m.vy*dt;
    m.vy+=86*dt; m.life-=dt;
  }
  motes=motes.filter(m=>m.life>0);
  rings.forEach(r=>r.life-=dt*2);
  rings=rings.filter(r=>r.life>0);
  if(team[active].safe || advanceCombat(dt)) return;
  const p=team[active];
  const axis=Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));
  const lock=currentLock();
  p.moving=axis!==0;
  if(!axis) p.stopped=false;
  if(axis) {
    p.dir=axis;
    p.stride+=dt*9;
    if(active===2 && overhead) walkLift(axis,dt,lock);
    else p.x=Math.max(room.x+8,Math.min(worldWidth-8,p.x+axis*112*dt));
  }
  if(lock && p.x>=lock.x-19) {
    p.x=lock.x-19;
    if(axis>0 && !p.warned) toast(nextStep(lock),2.4);
    p.warned=true;
  } else p.warned=false;

  p.buffer-=dt;
  p.grace-=dt;
  const previousFloor=p.floor;
  if (p.floor && (p.x<p.floor.x-2 || p.x>p.floor.x+p.floor.w+2)) {
    p.floor=null;
    p.grace=.092;
  }
  if (!p.floor) {
    const lastY=p.y;
    p.vy+=480*dt;
    p.y+=p.vy*dt;
    const floors=overhead && active!==2 ? [...platforms,overhead] : platforms;
    for(const f of floors) {
      if(lastY<=f.y && p.y>=f.y && p.x>=f.x-2 && p.x<=f.x+f.w+2) {
        p.y=f.y; p.vy=0; p.floor=f;
        break;
      }
    }
  }
  if(p.y>263) return recover(p,"Back on the last roof");
  if(p.floor) {
    p.doubleUsed=false;
    if(p.floor!==overhead) p.saved=p.floor;
    if(lock?.trigger===p.floor) unlock(lock);
  }
  if(overhead && previousFloor!==p.floor && (p.floor===overhead || previousFloor===overhead)) {
    if(p.floor===overhead) {
      spaceRiders();
      burst(p.x,p.y,colors[2],8);
      tune([784,1047],.065);
    }
    hud();
  }
  if(room.note && !currentLock() && p.floor===rooms[room.index+1].roofs[0] && p.x>=room.note-66) {
    return checkpoint();
  }
  if(!room.note && p.floor===room.roofs.at(-1) && p.x>=exitX-17) {
    if(active===2 && passengers().length) {
      if(!p.atExit) toast("Switch to each rider and step off into the portal.");
      p.atExit=true;
      return;
    }
    return goal(p);
  }
  p.atExit=false;
  if(p.floor && p.buffer>0) jump();
}

// The viewport covers 540 × 240 units. Keep the scenery crisp on high-DPI screens.
const {sin,cos,PI}=Math;
function rect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}
function oval(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,0,0,2*PI);
  ctx.fill();
}
function poly(points,color,stroke,width=1) {
  ctx.beginPath();
  for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();
  ctx.fillStyle=color; ctx.fill();
  if(stroke) {ctx.lineWidth=width; ctx.strokeStyle=stroke; ctx.stroke()}
}
function glow(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+"00");
  rect(x-r,y-r,r*2,r*2,g);
}
function star(x,y,r,c) {
  poly([x,y-r,x+r*.22,y-r*.2,x+r*.78,y,x+r*.22,y+r*.2,x,y+r,x-r*.22,y+r*.2,x-r*.78,y,x-r*.22,y-r*.2],c);
}
function lantern(x,y,cord) {
  rect(x-1,y,2,cord,"#23102c");
  y+=cord;
  glow(x,y+7,21,"#ff5431a0");
  rect(x-3,y-1,6,3,"#32112c");
  rect(x-3,y+12,6,3,"#4b1235");
  rect(x-1,y+15,2,5,"#ff5276");
  rect(x-2,y+19,4,2,"#dd3469");
  rect(x-5,y+2,10,9,"#bf2957");
  rect(x-4,y+1,8,11,"#ff5f50");
  rect(x-3,y+2,6,9,"#ffa247");
  rect(x-2,y+2,4,9,"#fff092");
  for(let i=3;i<12;i+=3) rect(x-4,y+i,8,.6,"#e24c453f");
}
function roof({x,y,w},i) {
  const tower=platforms[i].tower;
  ctx.save();
  ctx.translate(x,y);
  if(tower) {
    rect(8,10,w-16,150,"#100c23");
    for(let a=12;a<w-28;a+=32) {
      rect(a,15,27,125,"#37163a");
      rect(a+2,18,23,125,"#24112d");
      for(let b=0;b<4;b++) for(let n=0;n<4;n++)
        rect(a+3+n*5.5,25+b*8,4,7, (b+n+i)%5===0?"#d65460":"#ff8955");
      rect(a,36,27,2,"#411337");
      rect(a,58,27,2,"#68284e");
      rect(a,60,27,90,"#1f142f");
      for (let row=67;row<240-y;row+=48) {
        rect(a,row-3,27,2,"#64203d");
        for(let b=0;b<4;b++) for(let n=0;n<4;n++)
          rect(a+3+n*5.5,row+b*8,4,7,(a+n+b)%4===0?"#9f3459":"#dd575d");
        rect(a,row+11,27,2,"#3e1638");
      }
      rect(a-3,10,4,123,"#501639");
      rect(a-3,10,1,123,"#ae4363");
    }
    rect(6,12,w-12,12,"#130e20");
    if(i===0 && !levelIndex) lantern(12,-96,28);
  }
  // Painted beams and repeating brackets below a ridge of ceramic tiles.
  rect(5,6,w-10,10,"#0c091e");
  rect(7,8,w-14,6,"#682041");
  rect(7,10,w-14,1,"#d94765");
  rect(5,14,w-10,1,"#bd4864");
  for(let a=9;a<w-6;a+=12) {
    rect(a-3,8,8,4,"#1b1330");
    rect(a-2,9,6,1,"#7862ab");
    rect(a-1,10,4,3,"#3b2662");
    rect(a,11,2,1,"#feaa62");
  }
  for(const a of [7,w-15]) {
    rect(a,13,8,5,"#1c1028");
    rect(a+1,15,6,2,"#8c406a");
    rect(a+2,17,4,2,"#38254e");
  }
  rect(0,0,w,9,"#150e29");
  rect(0,0,w,2,"#d689fe");
  rect(0,0,w,.8,"#fff3ff");
  rect(0,2,w,2,"#7851ae");
  rect(0,4,w,2,"#392868");
  rect(0,7,w,1,"#5b458f");
  for(let j=2;j<w-1;j+=6) {
    rect(j-1,1,3,5,"#271845");
    rect(j-1,1,2,4,"#b991ed");
    rect(j-1,3,2,2,"#795aac");
    rect(j-2,5,4,3,"#100b28");
    rect(j-1,5,2,2,"#7262a7");
    rect(j-1,5,2,.75,"#c5a4ff");
  }
  for(const sign of [-1,1]) {
    ctx.save();ctx.translate(sign<0?0:w,0);ctx.scale(sign,1);
    poly([-5,1,0,-1,4,-4,3,2,1,6,-5,8],"#25144b","#120c27");
    poly([-6,1,0,-1,4,-4,2,0,-1,2,-6,2],"#f0beff");
    rect(0,2,2,2,"#ffaf68");
    ctx.restore();
  }
  if(tower) {
    lantern(9,15,4);
    lantern(w-10,15,4);
  } else if(i%2===1) lantern(w-12,16,3);
  ctx.restore();
}
function portal(x,y) {
  ctx.save();
  ctx.translate(x,y);
  const open=!room.note;
  glow(0,-24,44,open?"#32fffdbb":"#2df9ff80");
  const g=ctx.createLinearGradient(0,-52,0,0);
  g.addColorStop(0,"#088aab");
  g.addColorStop(.5,open?"#23e3cb":"#102661ed");
  g.addColorStop(1,"#5df9ff");
  ctx.shadowColor="#1efffa";ctx.shadowBlur=18;
  ctx.beginPath();
  ctx.moveTo(-18,0);ctx.lineTo(-18,-32);
  ctx.arc(0,-32,18,PI,2*PI);
  ctx.lineTo(18,0);ctx.closePath();
  ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle="#73fff9";ctx.lineWidth=2;ctx.stroke();
  ctx.shadowBlur=0;
  for(const sign of [-1,1]) {
    ctx.save();ctx.scale(sign,1);
    rect(19,-32,6,31,"#251639");
    rect(19,-33,2,31,"#44dfd5");
    rect(21,-32,2,31,"#695689");
    for(const a of [-36,-9]) {
      rect(17,a,10,6,"#251638");
      rect(18,a+1,8,1,"#ffcc63");
      rect(19,a+3,6,1,"#be5381");
    }
    rect(16,-3,12,3,"#38204e");
    rect(16,-4,12,1,"#c383ef");
    ctx.restore();
  }
  for(let i=0;i<10;i++) {
    const a=PI+(i+.5)*PI/10;
    ctx.save(); ctx.translate(cos(a)*22,sin(a)*22-32);ctx.rotate(a+PI/2);
    rect(-3.3,-3,6.6,6,"#251543");
    rect(-3.2,-3,6.3,1.6,"#876691");
    rect(-2,0,4,1,"#7258ac");
    ctx.restore();
  }
  poly([0,-62,6,-54,0,-47,-6,-54],"#312156","#ffc974",1.4);
  star(0,-54,4,"#97ffff");
  for(let i=0;i<15;i++) {
    const b=(time*11+i*17)%40;
    rect(14*sin(i*15+b/22),-b-1,1,1.6,"#94fffe");
  }
  const r=10+sin(time*3);
  ctx.shadowColor="#3affff";ctx.shadowBlur=10;
  star(0,-24,r+3,"#52fff5");
  star(0,-24,r*.83,"#f5ffff");
  rect(-18,-1,36,1.5,"#baffff");
  ctx.restore();
}
function drawNote({x,y}) {
  ctx.save();ctx.translate(x,y+1.7*sin(time*3+x));ctx.rotate(.08);
  glow(0,0,19,"#ffaa10ab");
  ctx.shadowColor="#ffb300";ctx.shadowBlur=9;
  poly([-4,5,-4,-6,7,-10,7,2,4,2,4,-5,-1,-3,-1,5],"#ffdf39","#a5440a",1.4);
  ctx.shadowBlur=0;
  for(const [x,y] of [[-5,6],[3,3]]) {
    oval(x,y,4,3.3,"#b54c04"); oval(x,y-.5,3.5,2.8,"#ffdb20"); oval(x-1,y-1,1.7,1,"#ffffae");
  }
  poly([-4,5,-4,-6,7,-10,7,2,4,2,4,-5,-1,-3,-1,5],"#ffdb20");
  poly([-4,-6,7,-10,7,-8,-4,-4],"#fff999");
  rect(-4,-4,1,9,"#fff994");
  star(-9,-5,2+sin(time*5),"#fffdeb");
  star(10,5,2-sin(time*5),"#fffdb5");
  ctx.restore();
}
function demon({x,y}) {
  ctx.save();ctx.translate(x,y+sin(time*3)*1.5);
  glow(0,0,22,"#9100ffb0");
  const frame=sin(time*6)*2;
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
  const lifting=i===2 && overhead;
  const pose=!p.floor?3:p.moving?1+Math.floor(p.stride)%2:p.shield || p.flash>0 ? 4 : 0;
  const sheet=pose===0?images.stand:pose>=4?images.combat:images.motion;
  const [sx,sy,w,h,ax]=poses[pose][i];
  const height=[41,38,40,36,41][pose]-(i===2?2:0);
  const scale=height/h;
  ctx.save();ctx.translate(p.x,p.y);
  if(p.floor) oval(0,0,11,1.4,"#130729ab");
  if(i===active) {
    glow(0,-17,29,colors[i]+"70");
    if(p.floor) oval(0,0,12,1.5,colors[i]);
  }
  const dy=pose===0?sin(time*3.6+i*1.9)*.6:0;
  ctx.save();ctx.scale(p.dir,1);
  if(p.immune>.45 && sin(time*30)>0) ctx.globalAlpha=.48;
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
  if(i===active) {
    const rider=lifting && team.find(member=>member.floor===overhead);
    const y=Math.max(-p.y+8,-(rider?86:lifting?46:height)-8+sin(time*4)*1.3);
    ctx.shadowColor="#291346";ctx.shadowBlur=7;
    poly([-6,y-3,6,y-3,0,y+3],"#ffdf40","#5a213d",1);
    poly([-5,y-3,5,y-3,4,y-2,-4,y-2],"#fffabe");
  }
  ctx.restore();
}
function drawLift() {
  const {x,y,w}=overhead;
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
    star(side*half,1,4+sin(time*4),"#c0ffff");
    for(let i=0;i<3;i++) rect(side*(13+i*4)-1,2,2,1,c);
  }
  star(0,3,4,"#fff");
  ctx.restore();
}

function follow(dt) {
  const target=Math.max(room.x,team[active].x-195);
  const limit=worldWidth-VIEW;
  const delta=Math.min(limit,target)-camera;
  camera+=Math.abs(delta)>420 ? delta : delta*(1-Math.exp(-14*dt));
  if(Math.abs(delta)<.1) camera=Math.min(limit,target);
}
function tag(x,y,text,color,fill="#190f30") {
  ctx.save();
  ctx.font="bold 8px Arial";
  const half=Math.max(7,ctx.measureText(text).width/2+4);
  ctx.beginPath();
  ctx.roundRect(x-half,y-6.5,2*half,13,4);
  ctx.fillStyle=fill;ctx.fill();
  ctx.lineWidth=.8;ctx.strokeStyle=color;ctx.stroke();
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;
  ctx.fillText(text,x,y+.4);
  ctx.restore();
}
function drawLock({x,y,trigger},current) {
  const color=trigger?"#ffde71":colors[1];
  ctx.save();
  if(!current) ctx.globalAlpha=.6;
  const g=ctx.createLinearGradient(0,0,0,y);
  g.addColorStop(0,color+"00");
  g.addColorStop(.52,color+"65");
  g.addColorStop(1,color+"dd");
  rect(x-4,0,8,y,g);
  rect(x-1,0,2,y,g);
  for(let i=0;i<8;i++) {
    const t=(time*25+i*30)%y;
    star(x+sin(i*31)*6,y-t,2.2,color);
  }
  if(trigger) {
    const mid=trigger.x+trigger.w/2, top=trigger.y;
    rect(trigger.x,top-2,trigger.w,3,color);
    glow(mid,top-13,22,"#ffb72b94");
    star(mid,top-13+sin(time*4)*1.5,9,color);
    star(mid,top-13+sin(time*4)*1.5,5,"#fffadc");
    rect(x-10,y-5,20,5,"#25173a");
    rect(x-8,y-6,16,2,color);
    poly([x,y-40,x+10,y-26,x,y-12,x-10,y-26],"#4e2751",color,1.3);
    star(x,y-26,6,color);
  } else {
    glow(x,y-19,20,"#ff3589b0");
    poly([x,y-36,x+11,y-19,x,y-2,x-11,y-19],"#45133b",color,1.4);
    poly([x+2,y-33,x-4,y-19,x+1,y-18,x-2,y-6,x+5,y-21,x,y-22],"#ffccde");
    if(current) tag(x,y-51,"KICK",color);
  }
  ctx.restore();
}
function drawMap() {
  const left=130, width=280, y=229;
  const pos=x=>left+x*width/worldWidth;
  const dot=(x,y,r,c)=>{oval(x,y,r+1,r+1,"#180e2a");oval(x,y,r,r,c)};
  ctx.save();
  ctx.beginPath();ctx.roundRect(left-10,y-8,width+20,16,8);
  ctx.fillStyle="#0b0924d9";ctx.fill();
  rect(left,y-1,width,2,"#655786");
  rect(left,y-1,pos(room.x)-left,2,"#af82f3");
  rect(pos(camera),y-5,VIEW*width/worldWidth,10,"#dbcaff33");
  for(const area of rooms) {
    if(!area.note) continue;
    const x=pos(area.note);
    poly([x,y-4,x+4,y,x,y+4,x-4,y],area.index<room.index?"#a4ffeb":"#ffdc61","#180e2a");
  }
  star(pos(exitX),y,6,"#6bfffc");
  // Separate nearby markers so the full team remains visible at a checkpoint.
  const pins=team.map((p,i)=>({x:pos(p.x),i})).filter(pin=>!team[pin.i].safe)
    .sort((a,b)=>a.x-b.x || b.i-a.i);
  for(let j=1;j<pins.length;j++) pins[j].x=Math.max(pins[j].x,pins[j-1].x+7);
  for(const {x,i} of pins) {
    if(i===active) {
      oval(x,y,4.1,4.1,"#fff");
      oval(x,y,3,3,colors[i]);
    } else dot(x,y,2.5,colors[i]);
  }
  ctx.restore();
}

function render() {
  ctx.setTransform(3,0,0,3,0,0);
  const backdrop=images[level.background];
  if(backdrop.naturalWidth) ctx.drawImage(backdrop,-48*camera/(worldWidth-VIEW),-4,588,261);
  const dusk=ctx.createLinearGradient(0,40,0,240);
  dusk.addColorStop(0,"#1e0a4b0c");dusk.addColorStop(.55,"#1e0a4b30");dusk.addColorStop(1,"#1006279c");
  rect(0,0,540,240,dusk);
  for(let n=0;n<34;n++) {
    const bright=sin(time*2+n*7);
    if(bright>0) star((n*107.36)%540,8+(n*33.5)%124,bright*2.2,"#ffefff");
  }
  const visible=(x,w=0)=>x+w>camera-36 && x<camera+VIEW+36;
  ctx.save();
  ctx.translate(-camera,0);
  platforms.forEach((p,i)=>{
    if(visible(p.x,p.w)) roof(p,i);
  });
  const pending=currentLock();
  for(const lock of room.locks) {
    if(!lock.open) drawLock(lock,lock===pending);
  }
  if(room.note && visible(room.note)) drawNote({x:room.note,y:157});
  if(visible(exitX)) portal(exitX,rooms.at(-1).roofs.at(-1).y);

  drawPatrols();
  if(overhead) drawLift();
  team.forEach((p,i)=>{if(i!==active) drawHero(p,i)});
  drawHero(team[active],active);
  drawCombat();
  for(const r of rings) {
    ctx.globalAlpha=r.life;
    ctx.strokeStyle=r.color;ctx.lineWidth=2*r.life;
    ctx.beginPath();ctx.arc(r.x,r.y,r.size*(1-r.life),0,PI*2);ctx.stroke();
  }
  for(const m of motes) {
    ctx.globalAlpha=Math.min(1,m.life*5);
    rect(m.x,m.y,1.6,1.6,m.color);
  }
  ctx.restore();
  for(let i=0;i<38;i++) {
    const x=(i*73+time*(6+i%8))%570-15;
    const y=(i*73+time*(6+i%5))%260-10+sin(time+i)*3;
    ctx.save();ctx.translate(x,y);ctx.rotate(i+time*1.4);
    oval(0,0,1.8,.5+.42*sin(time*2+i),i%2?"#ffa9dfcd":"#fa5bc2cf");
    ctx.restore();
  }
  drawMap();
  const player=team[active];
  leftHUD.classList.toggle("fade",player.x-camera<143 && player.y<92);
  rightHUD.classList.toggle("fade",player.x-camera>425 && player.y<79);
}
function closeDialog() {
  dialog.close(); mode=""; keys.clear();
  if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function show(which) {
  keys.clear();
  mode=which;
  const last = levelIndex===levels.length-1;
  const help=which==="help"||which==="hint", won=which==="won", restart=which==="restart";
  dialog.querySelector(".close").hidden=won;
  $("eyebrow").textContent="Stage "+number(levelIndex+1)+"  /  "+level.name;
  $("modalTitle").textContent=which==="hint"?room.name:help?"How to play":won?(last?"Tour complete!":"Stage clear!"):restart?"Restart stage?":"Paused";
  $("copy").innerHTML= which==="hint"?hint():help ?
    '<p>Move with <strong>A / D</strong> or arrows and jump with <strong>Space</strong>. Jump as often as you like. Switch on landing with <strong>1, 2, 3</strong>, a portrait or <strong>Tab</strong>.</p>'+
    ["Jump again in midair to reach gold roofs. Landing once opens the gate permanently.",
     "Hold F to shoot nearby demons. Press E to kick enemies or break pink seals up close.",
     "Press S for a front shield or X for overhead cover. Press again to lower it. Turn by walking. Her shield stays up when you switch."].map((s,i)=>
      '<article><i style="--pos:'+i*50+'%"></i><div><strong style="color:'+colors[i]+'">'+names[i]+'</strong><br>'+s+'</div></article>').join("")+
    '<p>Jump onto Zoey’s overhead shield with one or both teammates. Switch to Zoey to carry them along a roof. At a gap, switch to a rider and jump across. Zoey can jump once both riders are off.</p>'+
    '<p>Watch for red lines and dodge or block incoming shots. Each gold note regroups and heals the team. After five notes, guide each hunter into the portal. Press <strong>Q</strong> for a hint.</p>' :
    won ? '<p>All three hunters made it through! '+(last?"You collected all fifteen notes across Seoul!":"Next up is "+levels[levelIndex+1].name+".")+'</p>' :
    restart ? "This resets the team and notes on the current stage." : nextStep(currentLock());
  $("actions").replaceChildren();
  function button(label,fn,primary) {
    const b=document.createElement("button");
    b.textContent=label; b.className=primary?"primary":"secondary";
    b.onclick=()=>{closeDialog();fn?.()};
    $("actions").append(b);
  }
  if(won) {
    button("Replay stage",()=>start(levelIndex));
    button(last?"Play again":"Next stage",()=>start(last?0:levelIndex+1),true);
  } else if(restart) {
    button("Cancel");button("Restart",()=>start(levelIndex),true);
  } else {
    if(!help) button("Restart",()=>start(levelIndex));
    button(help?"Got it":"Resume",null,true);
  }
  dialog.showModal();
  dialog.querySelector(".primary").focus({preventScroll:true});
}
dialog.addEventListener("cancel",e=>{e.preventDefault(); if(mode!=="won") closeDialog()});
dialog.querySelector(".close").onclick=closeDialog;
$("hint").onclick=()=>show("hint");
$("help").onclick=()=>show("help");
$("pauseBtn").onclick=()=>show("pause");
$("restart").onclick=()=>show("restart");
$("end").onclick=()=>pass();
$("liftKey").onclick=()=>press("KeyX");
cards.forEach((b,i)=>b.onclick=()=>pass(i));
$("sound").onclick=()=>{
  muted=!muted;
  $("sound").querySelector("use").setAttribute("href",muted?"#mute":"#volume");
  $("sound").title=muted?"Turn sound on":"Mute sound";
  $("sound").setAttribute("aria-label",$("sound").title);
  if(!muted) { enableSound(); tune([494,659]) }
};
function press(code) {
  if(mode) return;
  if(code==="Tab") return pass();
  if(["Digit1","Digit2","Digit3"].includes(code)) return pass(Number(code.at(-1))-1);
  if(!team[active].safe) {
    const jumping=["Space","ArrowUp","KeyW"].includes(code);
    if(active===2 && code==="KeyX") return toggleLift();
    if(active===2 && code==="KeyS") return guard();
    if(active===2 && jumping && !lowerLift()) return;
    if(movementKeys.includes(code) || jumping || (active===1 && ["KeyF","KeyE"].includes(code))) {
      keys.add(code);
      fighting=true;
    }
    if(jumping) jump();
    if(code==="KeyF") fire();
    if(code==="KeyE") kick();
  }
  if(code==="KeyR") show("restart");
  if(code==="KeyQ") show("hint");
  if(code==="KeyH") show("help");
  if(code==="Escape"||code==="KeyP") show("pause");
}
window.addEventListener("keydown",e=>{
  if(mode || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if(["Space","ArrowLeft","ArrowRight","ArrowUp","Tab","Escape"].includes(e.code)) e.preventDefault();
  if(!e.repeat) {enableSound();press(e.code)}
});
window.addEventListener("keyup",e=>keys.delete(e.code));
window.addEventListener("pointerdown",enableSound);
window.addEventListener("blur",()=>keys.clear());
document.addEventListener("visibilitychange",()=>{
  if(document.hidden && !mode && fighting && patrols.some(d=>d.hp)) show("pause");
  if(document.hidden) keys.clear();
});
document.querySelectorAll("[data-key]").forEach(b=>{
  b.onpointerdown=e=>{
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    enableSound();
    press(b.dataset.key);
  };
  b.onlostpointercapture=()=>keys.delete(b.dataset.key);
});
start(0);
let previous=0,elapsed=0;
function frame(now) {
  if(!mode) {
    elapsed+=Math.min(.09,(now-previous)/1000);
    while(elapsed>=1/120 && !mode) {step(1/120);elapsed-=1/120}
    render();
  }
  previous=now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
