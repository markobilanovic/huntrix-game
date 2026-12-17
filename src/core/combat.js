"use strict";

Skyway.inKickReach = function(p,x,y) {
  const forward=(x-p.x)*p.dir;
  return forward>=-3 && forward<=38 && Math.abs(y-(p.y-21))<=21;
};

Skyway.createCombat = function(world, effects, recover, site) {
  const {MAX_HP, FRONT_OFFSET, FRONT_HEIGHT, KICK_IMPACT, VIEW, HEIGHT, colors} = Skyway;
  const {state, tower, currentLock} = world;
  const {keys} = state;
  const {burst, wave, tune, toast, onChange, onBlocked} = effects;

  // Only the selected hunter takes damage. Zoey keeps providing cover when parked.
  const KICK_TIME=.32;
  const FIRE_INTERVAL=.38;

  function resetCombat() {
    state.shots=[];
    state.fighting=false;
    state.team.forEach(p=>Object.assign(p,{hp:MAX_HP,kick:0,immune:0,fireDelay:0,flash:0}));
    state.patrols=tower.patrols.map(([left,right,y,spread],i)=>{
      const hp=spread?8:5;
      return {
        x:left,y,left,right,base:y,
        phase:i*2.4,spread,hp,max:hp,
        timer:.45+i%2*.55,windup:0,flash:0
      };
    });
  }

  function breakSeal(lock) {
    lock.open=true;
    burst(lock.x,lock.y-14,colors[1],32);
    wave(lock.x,lock.y-14,colors[1],48);
    tune([784,659,988,1318]);
    toast("Seal broken",1.3);
  }

  const visibleDemon=d=>d.x>state.camera+10 && d.x<state.camera+VIEW-10 && d.y>state.cameraY+8 && d.y<state.cameraY+HEIGHT-8;
  const distanceTo=(d,p)=>Math.hypot(d.x-p.x,d.y-(p.y-18));

  function advanceGuardian(lock,p,dt) {
    const g=lock.guardian;
    g.phase+=dt*.96;
    g.x=g.left+(1-Math.cos(g.phase))*(g.right-g.left)/2;
    g.y=g.base+Math.sin(g.phase*2)*6;
    if(!g.armored || !visibleDemon(g) || distanceTo(g,p)>355) return;
    g.cooldown-=dt;
    if(g.cooldown>0 || state.shots.some(s=>s.returning===g)) return;
    const angle=Math.atan2(p.y-18-g.y,p.x-g.x);
    state.shots.push({x:g.x,y:g.y,vx:155*Math.cos(angle),vy:155*Math.sin(angle),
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
    const p=state.team[1];
    if(state.active!==1 || p.kick) return;
    p.kick=KICK_TIME;
    p.flash=0;
    tune([392,196],.05);
  }

  // Resolve once when the leg extends, including from Zoey’s shield.
  function kickImpact(p) {
    const inReach=(x,y)=>Skyway.inKickReach(p,x,y);
    site?.kick(inReach);
    for(const d of state.patrols) {
      if(d.hp && inReach(d.x,d.y)) hitDemon(d,{damage:5,color:colors[1]});
    }
    const lock=currentLock();
    if(lock && inReach(lock.x,lock.y-19)) {
      if(lock.guardian) onBlocked(lock,3);
      else breakSeal(lock);
    }
  }

  function fire() {
    const p=state.team[1];
    if(state.active!==1 || p.kick || p.fireDelay>0) return;
    let closest=null, range=320;
    for(const d of state.patrols) {
      const dist=distanceTo(d,p);
      if(d.hp>0 && visibleDemon(d) && dist<range) { closest=d; range=dist }
    }
    if(closest) p.dir=closest.x<p.x?-1:1;
    state.shots.push({x:p.x+13*p.dir,y:p.y-22,target:closest,color:colors[1],damage:2,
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
    if(!state.fighting || !visibleDemon(d) || distanceTo(d,p)>282) {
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
      state.shots.push({x:d.x,y:d.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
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
  function shieldBlocks(s) {
    const z=state.team[2];
    const fromAbove=state.overhead && s.vy>0 && Math.abs(s.x-z.x)<=state.overhead.w/2+3 &&
      Math.abs(s.y-state.overhead.y-2)<6;
    const fromFront=z.shield && s.vx*z.dir<0 && Math.abs(s.x-z.x-z.dir*FRONT_OFFSET)<6 &&
      s.y>=z.y-FRONT_HEIGHT-3 && s.y<=z.y+3;
    return !!(fromAbove || fromFront);
  }

  function enemyHit(s,p) {
    if(shieldBlocks(s)) {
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
      onChange();
    }
    return true;
  }

  function advanceCombat(dt) {
    const p=state.team[state.active];
    const lock=currentLock();
    if(lock?.guardian) advanceGuardian(lock,p,dt);
    const before=state.team[1].kick;
    for(const ally of state.team) {
      for(const key of ["immune","fireDelay","flash","kick"]) ally[key]=Math.max(0,ally[key]-dt);
    }
    for(const d of state.patrols) if(d.hp>0) patrol(d,p,dt);
    if(state.active===1 && before>KICK_IMPACT && p.kick<=KICK_IMPACT) kickImpact(p);
    if(keys.has("Space")) fire();
    // Keep surviving shots in order without allocating an array every tick.
    let remaining=0;
    for(const s of state.shots) {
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
        if(site?.hit(s)) continue;
        const d=state.patrols.find(d=>d.hp>0 && Math.hypot(s.x-d.x,s.y-d.y)<16);
        if(d) { hitDemon(d,s); continue }
      }
      state.shots[remaining++]=s;
    }
    state.shots.length=remaining;
    if(p.hp>0) return false;
    p.hp=MAX_HP;
    p.immune=1.5;
    state.fighting=false;
    state.shots=[];
    recover(p,"Hearts restored");
    return true;
  }

  return {resetCombat, fire, kick, strikeGuardian, advanceCombat, enemyHit, shieldBlocks};
};
