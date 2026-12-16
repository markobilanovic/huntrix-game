"use strict";
const $ = id => document.getElementById(id);
const cards = [...document.querySelectorAll(".hero")];
const names = ["Rumi", "Mira", "Zoey"];
const powers = ["Jump", "Fire + Kick", "Shield"];
const colors = ["#c792ff", "#ff6baf", "#55ffe8"];
const game = $("game"), ctx = game.getContext("2d");
const images = {};
for (const name of ["stand","motion","combat","kick","lift","carry",...new Set(tower.decks.map(deck=>deck.sky))]) {
  const image = new Image();
  image.src = "assets/" + name + ".png";
  images[name] = image;
}
const keys = new Set(), dialog = document.querySelector("dialog");
let team, active;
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
const VIEW=540, HEIGHT=240;
const decks=tower.decks.map((deck,i)=>({...deck,x:0,w:tower.width,deck:i,dir:i%2?-1:1,tower:i===0}));
const summit=decks.at(-1);
const LIFT_HEIGHT=45, LIFT_WIDTH=62;
// Once the guardian is gone, Rumi can vault the seal while Mira clears it.
const canopies=tower.barriers.map(({x,deck,raised})=>({
  x:x-46,y:decks[deck].y-(raised?LIFT_HEIGHT+41:48),w:92,deck
}));
const platforms=[...decks,...tower.ledges,...canopies];
const lifts=decks.slice(0,-1).map((bottom,i)=>({x:bottom.liftX,bottom,top:decks[i+1]}));
let locks, notes, camera, cameraY, overhead;
const riding=p=>!!overhead && p.floor===overhead;
const passengers=()=>team.filter(riding);
const movementKeys=["ArrowRight","ArrowLeft","KeyA","KeyD"];
const currentDeck=()=>decks[team[active].deck];
const currentLock=()=>locks.find(lock=>lock.deck===team[active].deck && !lock.open);
const leftHUD=document.querySelector(".location"), rightHUD=document.querySelector(".score");
const nextHunter=()=>[1,2].map(n=>(active+n)%3).find(i=>!team[i].safe);
const nearbyLift=p=>lifts.find(lift=>Math.abs(p.x-lift.x)<=36 && (p.floor===lift.top || p.floor===lift.bottom));

// Keyboard and touch buttons read the same bindings for the selected hunter.
const actions=[
  {
    Space:{label:"Jump",icon:"jump",run:jump},
    KeyE:{label:"Drop",icon:"drop",run:drop,available:p=>p.floor && p.floor!==currentDeck() &&
      !riding(p) && p.floor!==currentLock()?.canopy}
  },
  {
    Space:{label:"Fire",icon:"pulse",run:fire,repeat:true},
    KeyE:{label:"Kick",icon:"kick",run:kick}
  },
  {
    Space:{label:"Raise",icon:"shield",run:toggleLift,pressed:()=>!!overhead},
    KeyE:{label:"Turn",icon:"turn",run:turnZoey}
  }
];
const rideButton=document.querySelector('.touch [data-key="KeyV"]');
const actionButtons=document.querySelectorAll('[data-key="Space"],[data-key="KeyE"]');
function actionHUD() {
  const p=team[active];
  for(const button of actionButtons) {
    const action=actions[active][button.dataset.key];
    const pressed=action.pressed?.(p);
    button.disabled=p.safe || !!p.ride || (action.available && !action.available(p));
    button.querySelector("span").textContent=pressed ? "Front" : action.label;
    button.querySelector("use")?.setAttribute("href","#"+action.icon);
    button.style.setProperty("--accent",colors[active]);
    if(action.pressed) button.setAttribute("aria-pressed",pressed);
    else button.removeAttribute("aria-pressed");
  }
}

function hud() {
  combatHUD();
  actionHUD();
  const deck=currentDeck(), p=team[active];
  const floorLabel="Floor "+(p.deck+1)+" of "+decks.length;
  $("level").textContent=tower.name+"  /  "+floorLabel;
  $("level").dataset.floor=floorLabel;
  $("place").textContent=deck.name+" "+(deck.dir>0?"→":"←");
  const next=nextHunter();
  $("next").textContent=names[next] || "—";
  $("end").disabled=next==null || !!p.ride;
  $("notes").textContent=notes.filter(n=>n.taken).length;
  $("noteTotal").textContent="/ "+notes.length;
  $("safe").textContent=team.filter(p=>p.safe).length;
  cards.forEach((el,i)=>{
    el.classList.toggle("selected",i===active);
    el.setAttribute("aria-pressed",i===active);
    el.disabled=team[i].safe || !!p.ride;
    el.querySelector("small span").textContent=team[i].safe ? "Through portal" :
      team[i].ride ? "Riding lift" : riding(team[i]) ? "On shield" :
      i===2 && overhead ? (passengers().length ? "Carrying "+passengers().length : "Shield up") :
      team[i].deck!==p.deck ? "Floor "+(team[i].deck+1) :
      team[i].shield ? "Front shield" : powers[i];
  });
}

function start() {
  const floor=decks[0];
  locks=tower.barriers.map((data,i)=>{
    const g=data.guardian, base=decks[data.deck].y-g.height;
    return {...data,open:false,canopy:canopies[i],y:decks[data.deck].y-(data.raised?LIFT_HEIGHT:0),
      guardian:{...g,x:g.left,y:base,base,phase:0,cooldown:.65}};
  });
  notes=decks.map(d=>({x:d.noteX,y:d.y-24-(d.noteRise||0),taken:false}));
  active=0;
  overhead=null;
  camera=0;
  cameraY=floor.y-188;
  motes=[]; rings=[];
  $("toast").hidden=true;
  team=[114,76,39].map((x,i)=>({
    x,y:floor.y,deck:0,vy:0,dir:1,floor,saved:floor,ride:null,
    grace:0,stride:0,moving:false,safe:false,jumping:false,
    get shield() { return i===2 && !this.safe && !overhead }
  }));
  clearInput();
  resetCombat();
  hud();
}

// A note belongs to the first hunter who touches it. It never moves anyone.
function collectNote(p) {
  for(const n of notes) {
    if(n.taken || Math.abs(p.x-n.x)>18 || Math.abs(p.y-20-n.y)>30) continue;
    n.taken=true;
    p.hp=MAX_HP;
    burst(n.x,n.y,"#ffe869",24);
    wave(n.x,n.y,"#ffdb40",26);
    tune([784,988,1318],.105);
    hud();
  }
}

function rideLift(direction) {
  const p=team[active], lift=nearbyLift(p);
  if(!lift) return toast("Stand on a blue lift pad to ride.");
  const dest=p.floor===lift.bottom ? lift.top : lift.bottom;
  if(direction && Math.sign(dest.y-p.y)!==direction) return;
  if(active===2 && passengers().length) return toast((isMobile()?"Tap Front":"Press Space")+" to set your riders down before riding the lift.");
  p.ride={lift,dest};
  p.floor=null;
  p.moving=false;
  p.kick=p.grace=p.vy=0;
  clearInput();
  tune([523,784,1047]);
  hud();
}

function advanceLift(p,dt) {
  const {lift,dest}=p.ride;
  // Let all three step off side by side even when a teammate waits at the pad.
  const dx=lift.x+(active-1)*25-p.x;
  p.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*125);
  const dy=dest.y-p.y;
  if(Math.abs(dy)>dt*155) {
    p.y+=Math.sign(dy)*dt*155;
    if(active===2 && overhead) syncShield();
    return;
  }
  p.y=dest.y;
  p.floor=p.saved=dest;
  p.deck=dest.deck;
  if(active===2 && overhead) syncShield();
  p.ride=null;
  p.dir=dest.dir;
  p.immune=.8;
  clearInput();
  burst(p.x,p.y,"#8ef4ff",18);
  tune([784,1047]);
  hud();
}

function syncShield() {
  const z=team[2];
  overhead.x=z.x-LIFT_WIDTH/2;
  overhead.y=z.y-LIFT_HEIGHT;
  overhead.deck=z.deck;
}

function turnZoey() {
  team[2].dir*=-1;
}

function toggleLift() {
  const z=team[2];
  if(active!==2 || !z.floor) return;
  if(overhead) {
    // Put riders on the first solid surface under their feet, even if the
    // shield is over the edge of a balcony. No rider keeps a stale floor.
    for(const p of passengers()) {
      let landing=z.floor;
      for(const f of platforms) {
        if(f.deck===z.deck && p.x>=f.x && p.x<=f.x+f.w && f.y>=p.y && f.y<landing.y) landing=f;
      }
      p.floor=p.saved=landing;
      p.y=landing.y;
      burst(p.x,p.y,colors[2],6);
    }
    overhead=null;
    tune([784,523],.06);
    hud();
    return;
  }
  overhead={w:LIFT_WIDTH};
  syncShield();
  // Raising the shield scoops up nearby teammates, including non-jumpers.
  for(const p of team) {
    if(p===z || p.safe || p.floor!==z.floor || Math.abs(p.x-z.x)>LIFT_WIDTH/2) continue;
    p.floor=overhead;
    p.y=overhead.y;
  }
  spaceRiders();
  wave(z.x,overhead.y,colors[2],26);
  tune([523,659,784],.08);
  hud();
  if(!passengers().length) toast("Rumi can jump on. Raise beside a teammate to lift her.");
}

// A guardian extends the seal above the roof. Its defeat is permanent.
function bounds(lock,p=team[active]) {
  if(!lock || (!lock.guardian && p.y<=lock.canopy.y)) return [10,tower.width-10];
  return p.x<lock.x ? [10,lock.x-19] : [lock.x+19,tower.width-10];
}

function walkLift(axis,dt,lock) {
  const z=team[2], riders=passengers();
  const offsets=[0,...riders.map(p=>p.x-z.x)];
  const [left,right]=bounds(lock);
  const min=left-Math.min(...offsets), max=right-Math.max(...offsets);
  const destination=z.x+axis*dt*(riders.length?86:102);
  const x=Math.max(min,Math.min(max,destination)), dx=x-z.x;
  if(!dx && !z.stopped && lock && axis===currentDeck().dir) toast(nextStep(lock));
  z.stopped=!dx;
  z.moving=!!dx;
  z.x=x;
  syncShield();
  for(const rider of riders) rider.x+=dx;
}

function spaceRiders() {
  const [a,b]=passengers();
  if(!b || Math.abs(a.x-b.x)>=27) return;
  const [left,right]=bounds(currentLock(),team[2]);
  const center=Math.min(right-14,Math.max(left+14,team[2].x));
  const side=a.x>b.x?1:-1;
  a.x=center+side*14;
  b.x=center-side*14;
}

function nextStep(lock) {
  const p=team[active], deck=currentDeck();
  if(p.safe) return "Switch to the next hunter to bring her through.";
  if(lock?.guardian) {
    const g=lock.guardian;
    if(g.armored) return "Block a cyan shot with Zoey to reflect it at the guardian.";
    if(g.height>100) return "Lift Rumi with Zoey, then jump into the purple guardian.";
    return "Jump into the moving purple guardian with Rumi.";
  }
  if(lock && (lock.x-p.x)*deck.dir>0) {
    if(active===0) return lock.raised ? "Jump from the lower balcony or Zoey’s shield onto the high roof." :
      "Jump over the pink seal using the roof above it.";
    return lock.raised ? "Raise Mira on Zoey’s shield so she can kick the high seal." :
      "Mira can kick through the pink seal at close range.";
  }
  if(deck===summit) return "Walk left through the portal with each hunter.";
  if(deck.deck===2 && active===0) return "Climb the balconies or take the blue lift on the right.";
  const side=deck.dir>0?"right":"left";
  return isMobile() ? "Tap Ride on the blue lift to the "+side+"." : "Ride the blue lift on the "+side+" with V or ↑.";
}

function hint() {
  const lock=currentLock();
  let text="<p><strong>"+nextStep(lock)+"</strong></p>";
  if(lock?.guardian?.armored) text+="<p>Face the incoming shot with Zoey’s front shield, or raise it under the guardian. Once the armor breaks, switch to Rumi and jump into the purple guardian.</p>";
  if(isMobile()) {
    if(lock?.guardian?.height>100) text+="<p>Move Zoey beside Rumi and tap Raise. Carry her under the guardian, tap Rumi’s portrait and Jump as it approaches.</p>";
    text+=lock?.raised ? "<p>After breaking the chain, raise Mira on the shield. Carry her to the seal, switch to Mira, face left and tap Kick.</p>" :
      lock ? "<p>Hold Fire with Mira to clear demons. Once the chain breaks, face the pink seal and tap Kick beside it.</p>" :
      "<p>Rumi can jump from a balcony’s edge or tap Drop to go through it.</p>";
    return text+"<p>Tap Ride at a blue lift. Each hunter travels separately.</p>";
  }
  if(lock?.guardian?.height>100) text+="<p>Stand beside Rumi with Zoey and press Space. Carry her under the guardian’s flight path. Switch to Rumi and jump as it approaches. If you miss, try again from the shield.</p>";
  if(lock?.raised) text+="<p>Once the guardian is gone, press Space with Zoey beside Mira. Carry her toward the seal, then switch to Mira, face left and press E to kick.</p>";
  else if(lock) text+="<p>Once the guardian is gone, Mira can kick the pink seal with E. Hold Space with Mira to clear the other demons.</p>";
  else if(active===0) text+="<p>Walk toward each balcony’s edge before jumping. Press E to drop through an open balcony.</p>";
  return text+"<p>All lifts work from the start. Stand on a blue pad and press V to ride. Each hunter travels separately.</p>";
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
  p.kick=0;
  active=target;
  if(active===2 && overhead) spaceRiders();
  clearInput();
  const next=team[active];
  next.immune=Math.max(next.immune,.4);
  wave(next.x,next.y-17,colors[active],24);
  tune([392,494,587],.065);
  hud();
}
function jump() {
  const p=team[active];
  if(active!==0 || (!p.floor && p.grace<=0)) return;
  p.floor=null;
  p.jumping=true;
  p.vy=-226;
  p.grace=0;
  burst(p.x,p.y,colors[0],6);
  tune([330,494],.065);
  hud();
}
function drop() {
  const p=team[active];
  p.y+=1;
  p.floor=null;
  p.grace=0;
  actionHUD();
}
function breakSeal(lock) {
  lock.open=true;
  burst(lock.x,lock.y-14,colors[1],32);
  wave(lock.x,lock.y-14,colors[1],48);
  tune([784,659,988,1318]);
  toast("Seal broken",1.3);
}

function recover(p,reason) {
  p.jumping=false;
  if(!p.floor) {
    const floor=p.saved;
    p.x=Math.max(floor.x+14,Math.min(floor.x+floor.w-14,p.x));
    p.y=floor.y;
    p.floor=floor;
  }
  p.kick=0;
  p.vy=0;
  p.moving=false;
  clearInput();
  burst(p.x,p.y-10,"#f98cff");
  tune([294,220,147]);
  hud();
  toast(reason);
}
function goal(p) {
  if(active===2) overhead=null;
  p.safe=true;
  clearInput();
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
  const p=team[active];
  if(p.safe) return;
  if(p.ride) return advanceLift(p,dt);
  if(advanceCombat(dt)) return;
  const axis=Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));
  const lock=currentLock();
  p.moving=axis!==0;
  if(!axis) p.stopped=false;
  if(axis) {
    p.dir=axis;
    p.stride+=dt*9;
    if(active===2 && overhead) walkLift(axis,dt,lock);
    else {
      const [left,right]=bounds(lock);
      const target=p.x+axis*112*dt;
      p.x=Math.max(left,Math.min(right,target));
      const blocked=p.x!==target && lock && axis===currentDeck().dir;
      if(blocked && !p.warned) toast(nextStep(lock),3);
      p.warned=blocked;
    }
  } else p.warned=false;

  p.grace-=dt;
  const previousFloor=p.floor;
  if(p.floor && (p.x<p.floor.x-2 || p.x>p.floor.x+p.floor.w+2)) {
    p.floor=null;
    p.grace=.092;
  }
  if(!p.floor) {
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
  if(p.floor) {
    p.jumping=false;
    if(p.floor!==overhead) p.saved=p.floor;
    if(p.floor.deck!==p.deck) {
      p.deck=p.floor.deck;
      hud();
    }
  }
  if(active===0 && previousFloor!==p.floor) actionHUD();
  if(overhead && previousFloor!==p.floor && (p.floor===overhead || previousFloor===overhead)) {
    if(p.floor===overhead) {
      spaceRiders();
      burst(p.x,p.y,colors[2],8);
      tune([784,1047],.065);
    }
    hud();
  }
  if(active===0 && p.jumping && lock?.guardian) strikeGuardian(p,lock);
  collectNote(p);
  if(p.floor===summit && p.x<=tower.exitX+17) {
    if(active===2 && passengers().length) {
      if(!p.atExit) toast("Switch to each rider and step off into the portal.");
      p.atExit=true;
      return;
    }
    return goal(p);
  }
  p.atExit=false;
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
function roof({x,y,w,tower},i) {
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
      for (let row=67;row<150;row+=48) {
        rect(a,row-3,27,2,"#64203d");
        for(let b=0;b<4;b++) for(let n=0;n<4;n++)
          rect(a+3+n*5.5,row+b*8,4,7,(a+n+b)%4===0?"#9f3459":"#dd575d");
        rect(a,row+11,27,2,"#3e1638");
      }
      rect(a-3,10,4,123,"#501639");
      rect(a-3,10,1,123,"#ae4363");
    }
    rect(6,12,w-12,12,"#130e20");
    if(i===0) lantern(12,-96,28);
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
  glow(0,-24,44,"#32fffdbb");
  const g=ctx.createLinearGradient(0,-52,0,0);
  g.addColorStop(0,"#088aab");
  g.addColorStop(.5,"#23e3cb");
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
    const y=Math.max(cameraY-p.y+8,-(rider?86:lifting?46:height)-8+sin(time*4)*1.3);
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
  const p=team[active], deck=currentDeck();
  const smooth=(value,target)=>{
    const delta=target-value;
    return Math.abs(delta)>300 || Math.abs(delta)<.1 ? target : value+delta*(1-Math.exp(-12*dt));
  };
  const lead=deck.dir>0 ? 195 : VIEW-195;
  camera=smooth(camera,Math.max(0,Math.min(tower.width-VIEW,p.x-lead)));
  const aim=p.ride ? p.y-150 : Math.min(deck.y-188,p.y-137);
  cameraY=smooth(cameraY,Math.max(0,Math.min(decks[0].y-188,aim)));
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
function drawGuardian(g,x,y) {
  const c=g.armored?colors[2]:colors[0];
  ctx.save();
  // The chain leads from the moving target to the seal it protects.
  const count=Math.ceil(Math.hypot(x-g.x,y-g.y)/9);
  for(let i=1;i<count;i++) {
    const t=i/count, a=g.x+(x-g.x)*t, b=g.y+(y-g.y)*t+sin(PI*t)*15;
    poly([a-4,b,a,b-2,a+4,b,a,b+2],"#240f50",c,.8);
    if((i+Math.floor(time*6))%6===0) star(a,b,3,"#fff");
  }
  ctx.translate(g.x,g.y);
  glow(0,0,38,c+"b0");
  const flap=sin(time*7)*4;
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
      const a=i*PI/2+time;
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
  if(current && !guardian && active!==0) tag(x,y-56,raised?"RAISE + KICK":"KICK",color);
  ctx.restore();
}
function drawMap() {
  const x0=165, width=210;
  const mx=x=>x0+x*width/tower.width;
  const my=y=>232-(decks[0].y-y)*.026;
  ctx.save();
  ctx.beginPath();ctx.roundRect(x0-8,199,width+16,40,7);
  ctx.fillStyle="#0b0924da";ctx.fill();
  for(const {x,bottom,top} of lifts) rect(mx(x)-.65,my(top.y),1.3,my(bottom.y)-my(top.y),"#6adffa");
  for(const deck of decks) {
    const y=my(deck.y);
    rect(x0,y-1,width,2,currentDeck()===deck?"#ae8cee":"#635486");
    if(currentDeck()===deck) rect(mx(camera),y-3,VIEW*width/tower.width,6,"#dbcaff44");
  }
  for(const lock of locks) if(!lock.open) {
    rect(mx(lock.x)-1,my(decks[lock.deck].y)-2.5,2,5,lock.guardian?colors[0]:colors[1]);
    const g=lock.guardian;
    if(g) star(mx(g.x),my(g.y),3.8,g.armored?colors[2]:colors[0]);
  }
  star(mx(tower.exitX),my(summit.y),5,"#6bfffc");
  const pins=team.map((p,i)=>({x:mx(p.x),y:my(p.y),i})).filter(pin=>!team[pin.i].safe)
    .sort((a,b)=>a.x-b.x);
  for(let j=0;j<pins.length;j++) {
    for(const prev of pins.slice(0,j)) {
      if(Math.abs(pins[j].y-prev.y)<5) pins[j].x=Math.max(pins[j].x,prev.x+6);
    }
  }
  for(const {x,y,i} of pins) {
    oval(x,y,3.5,3.5,i===active?"#fff":"#180e2a");
    oval(x,y,2.5,2.5,colors[i]);
  }
  ctx.restore();
}

function drawElevator({x,top,bottom}) {
  const blue="#82eaff";
  for(const side of [-1,1]) {
    const rail=x+side*30;
    rect(rail-2,top.y,4,bottom.y-top.y,"#241752");
    rect(rail-.7,top.y,1.4,bottom.y-top.y,"#71c9ff95");
    for(let y=bottom.y;y>top.y;y-=25) rect(rail-2,y-5,4,5,blue);
  }
  for(let y=bottom.y-(time*36)%55;y>top.y+30;y-=55) {
    poly([x-10,y,x,y-6,x+10,y,x,y-2],"#a4faff96");
  }
  for(const deck of [top,bottom]) {
    const y=deck.y, up=deck===bottom;
    glow(x,y-8,33,"#1bd5ffc9");
    rect(x-33,y-4,66,6,"#132a55");
    rect(x-32,y-3,64,2,blue);
    for(const side of [-1,1]) {
      const a=x+side*30;
      rect(a-4,y-23,8,22,"#1c224b");
      rect(a-2,y-21,4,15,blue);
      star(a,y-22,4,"#ecffff");
    }
    tag(x,y-57,up?"↑  UP":"↓  DOWN",blue);
  }
}

function render() {
  ctx.setTransform(3,0,0,3,0,0);
  const viewY=cameraY+188;
  for(let i=0;i<decks.length;i++) {
    const deck=decks[i], img=images[deck.sky];
    if(!img.naturalWidth) continue;
    // Keep each skyline distinct while standing or jumping on a balcony.
    if(i) ctx.globalAlpha=Math.max(0,Math.min(1,1-(viewY-deck.y)/105));
    if(ctx.globalAlpha) ctx.drawImage(img,-48*camera/(tower.width-VIEW),-20*cameraY/(decks[0].y-188),588,261);
  }
  ctx.globalAlpha=1;
  const dusk=ctx.createLinearGradient(0,40,0,240);
  dusk.addColorStop(0,"#1e0a4b0c");dusk.addColorStop(.55,"#1e0a4b30");dusk.addColorStop(1,"#1006279c");
  rect(0,0,540,240,dusk);
  for(let n=0;n<34;n++) {
    const bright=sin(time*2+n*7);
    if(bright>0) star((n*107.36)%540,8+(n*33.5)%124,bright*2.2,"#ffefff");
  }
  const visible=(x,w=0)=>x+w>camera-36 && x<camera+VIEW+36;
  ctx.save();
  ctx.translate(-camera,-cameraY);
  platforms.forEach((p,i)=>{
    if(visible(p.x,p.w) && p.y>=cameraY-160 && p.y<cameraY+HEIGHT+10) roof(p,i);
  });
  for(const lift of lifts) if(visible(lift.x)) drawElevator(lift);
  const pending=currentLock();
  for(const lock of locks) if(!lock.open) drawLock(lock,lock===pending);
  for(const note of notes) if(!note.taken && visible(note.x)) drawNote(note);
  if(visible(tower.exitX)) portal(tower.exitX,summit.y);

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
  rideButton.classList.toggle("near-lift",!player.safe && !!nearbyLift(player));
  const g=pending?.guardian;
  const highGuardian=g && visible(g.x) && g.y-cameraY<85;
  leftHUD.classList.toggle("fade",(player.x-camera<143 && player.y-cameraY<92) ||
    (highGuardian && g.x-camera<173));
  rightHUD.classList.toggle("fade",(player.x-camera>425 && player.y-cameraY<79) ||
    (highGuardian && g.x-camera>406));
}
function closeDialog() {
  dialog.close(); mode=""; clearInput();
  if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function helpText() {
  const mobile=isMobile();
  const intro=mobile ?
    "Hold an arrow to move. Slide between arrows to turn. Tap a portrait on solid ground or on the shield to switch hunters." :
    "Guide each hunter to the summit portal. Walk with <strong>A / D</strong> or arrows. Switch on solid ground with <strong>1, 2, 3</strong>, a portrait or <strong>Tab</strong>.";
  const tips=mobile ?
    ["Jump into purple guardians to break their chains. Tap Drop to go through a balcony.",
     "Hold Fire to shoot while moving. Face an exposed pink seal up close and tap Kick.",
     "Tap Raise beside teammates to lift them. Walk to carry them. Tap Front to lower the shield or Turn to face the other way. Block cyan shots to reflect them."] :
    ["Press Space to jump into purple winged guardians. Breaking the chain exposes a pink seal. Press E to drop through open balconies.",
     "Hold Space to shoot nearby demons. Face a pink seal and press E to kick it.",
     "Space switches the shield between front and overhead. E turns Zoey in place. Lift nearby teammates, walk to carry them and press Space to set them down. Block cyan shots to reflect them."];
  const travel=mobile ?
    "Tap Ride at a blue lift. Bring each hunter to the summit portal. Gold notes restore health. Tap the light bulb for a hint." :
    "Stand on a blue lift and press <strong>V</strong> or tap <strong>Ride</strong>. Each hunter travels separately. The map shows their positions on all four floors.</p>"+
    "<p>Gold notes heal whoever collects them. They are optional. Press <strong>Q</strong> for a hint.";
  return "<p>"+intro+"</p>"+tips.map((s,i)=>
    '<article><i style="--pos:'+i*50+'%"></i><div><strong style="color:'+colors[i]+'">'+names[i]+'</strong> '+s+'</div></article>').join("")+
    "<p>"+travel+"</p>";
}
function show(which) {
  clearInput();
  mode=which;
  const help=which==="help"||which==="hint", won=which==="won", restart=which==="restart";
  dialog.querySelector(".close").hidden=won;
  $("eyebrow").textContent=tower.name+"  /  Floor "+(currentDeck().deck+1);
  $("modalTitle").textContent=which==="hint"?currentDeck().name:help?"How to play":won?"Summit cleared!":restart?"Restart level?":"Paused";
  $("copy").innerHTML=which==="hint"?hint():help?helpText() :
    won ? '<p>All three hunters reached the portal. You collected '+notes.filter(n=>n.taken).length+' of '+notes.length+' gold notes.</p>' :
    restart ? "This resets all three hunters, seals and notes." : nextStep(currentLock());
  $("copy").scrollTop=0;
  $("actions").replaceChildren();
  function button(label,fn,primary) {
    const b=document.createElement("button");
    b.textContent=label; b.className=primary?"primary":"secondary";
    b.onclick=()=>{closeDialog();fn?.()};
    $("actions").append(b);
  }
  if(won) {
    button("Play again",start,true);
  } else if(restart) {
    button("Cancel");button("Restart",start,true);
  } else {
    if(!help && isMobile()) {
      button("How to play",()=>show("help"));
      button(muted?"Unmute":"Mute",()=>{$("sound").click();show("pause")});
      if(document.fullscreenElement) button("Exit fullscreen",()=>document.exitFullscreen());
      else if(canFullscreen()) button("Fullscreen",enterLandscape);
      button("Restart",()=>show("restart"));
    } else if(!help) button("Restart",start);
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
  if(!team[active].safe && !team[active].ride) {
    if(code==="KeyV") return rideLift(0);
    if(code==="ArrowUp" || code==="KeyW") return rideLift(-1);
    if(code==="ArrowDown") return rideLift(1);
    const action=actions[active][code];
    if(action) {
      if(action.available && !action.available(team[active])) return;
      if(action.repeat) keys.add(code);
      if(!action.pressed) fighting=true;
      return action.run();
    }
    if(movementKeys.includes(code)) {
      keys.add(code);
      fighting=true;
    }
  }
  if(code==="KeyR") show("restart");
  if(code==="KeyQ") show("hint");
  if(code==="KeyH") show("help");
  if(code==="Escape"||code==="KeyP") show("pause");
}
window.addEventListener("keydown",e=>{
  if(mode || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if(["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Tab","Escape"].includes(e.code)) e.preventDefault();
  if(!e.repeat) {enableSound();press(e.code)}
});
window.addEventListener("keyup",e=>keys.delete(e.code));
window.addEventListener("pointerdown",enableSound);
window.addEventListener("blur",clearInput);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden && !mode && fighting && patrols.some(d=>d.hp)) show("pause");
  if(document.hidden) clearInput();
});
// Track each finger separately so changing direction never releases a held shot.
const heldButtons=new Map();
function clearInput() {
  keys.clear();
  for(const button of heldButtons.values()) button.classList.remove("held");
  heldButtons.clear();
}
function releaseButton(event) {
  const button=heldButtons.get(event.pointerId);
  heldButtons.delete(event.pointerId);
  if(!button || [...heldButtons.values()].includes(button)) return;
  button.classList.remove("held");
  keys.delete(button.dataset.key);
}
function holdButton(event,button) {
  heldButtons.set(event.pointerId,button);
  button.classList.add("held");
  press(button.dataset.key);
}
window.addEventListener("resize",()=>{if(isMobile()) clearInput()});
document.querySelectorAll("[data-key]").forEach(b=>{
  b.onpointerdown=e=>{
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    holdButton(e,b);
  };
  if(movementKeys.includes(b.dataset.key)) b.onpointermove=e=>{
    if(!heldButtons.has(e.pointerId)) return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".touch button");
    if(!target || !movementKeys.includes(target.dataset.key) || heldButtons.get(e.pointerId)===target) return;
    releaseButton(e);
    holdButton(e,target);
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=releaseButton;
});
start();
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
