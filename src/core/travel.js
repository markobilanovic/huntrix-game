"use strict";

Skyway.createTravel = function(world, effects, clearInput, site) {
  const {LIFT_HEIGHT, LIFT_WIDTH, colors} = Skyway;
  const {state, tower, platforms, currentDeck, currentLock, passengers, nearbyLift} = world;
  const {burst, wave, tune, toast, onChange, onBlocked, onRideBlocked} = effects;

  function rideLift(direction) {
    const p=state.team[state.active], lift=nearbyLift(p);
    if(!lift) return toast("Stand on a blue lift pad to ride.");
    const dest=p.floor===lift.bottom ? lift.top : lift.bottom;
    if(direction && Math.sign(dest.y-p.y)!==direction) return;
    if(state.active===2 && passengers().length) return onRideBlocked();
    p.ride={lift,dest};
    p.floor=null;
    p.moving=false;
    p.kick=p.grace=p.vy=0;
    clearInput();
    tune([523,784,1047]);
    onChange();
  }

  function advanceLift(p,dt) {
    const {lift,dest}=p.ride;
    // Let all three step off side by side even when a teammate waits at the pad.
    const dx=lift.x+(state.active-1)*25-p.x;
    p.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*125);
    const dy=dest.y-p.y;
    if(Math.abs(dy)>dt*155) {
      p.y+=Math.sign(dy)*dt*155;
      if(state.active===2 && state.overhead) syncShield();
      return;
    }
    p.y=dest.y;
    p.floor=p.saved=dest;
    p.deck=dest.deck;
    if(state.active===2 && state.overhead) syncShield();
    p.ride=null;
    p.dir=dest.dir;
    p.immune=.8;
    clearInput();
    burst(p.x,p.y,"#8ef4ff",18);
    tune([784,1047]);
    onChange();
  }

  function syncShield() {
    const z=state.team[2];
    state.overhead.x=z.x-LIFT_WIDTH/2;
    state.overhead.y=z.y-LIFT_HEIGHT;
    state.overhead.deck=z.deck;
  }

  function turnZoey() {
    state.team[2].dir*=-1;
  }

  function raiseShield() {
    state.overhead={w:LIFT_WIDTH};
    syncShield();
  }

  function toggleLift() {
    const z=state.team[2];
    if(state.active!==2 || !z.floor) return;
    if(state.overhead) {
      // Put riders on the first solid surface under their feet, even if the
      // shield is over the edge of a balcony. No rider keeps a stale floor.
      for(const p of passengers()) {
        let landing=z.floor;
        for(const f of platforms) {
          if(f.deck===z.deck && p.x>=f.x && p.x<=f.x+f.w && f.y>=p.y && f.y<landing.y) landing=f;
        }
        if(state.bridge?.progress<1) {
          p.x=Math.max(landing.x+3,Math.min(landing.x+landing.w-3,p.x));
        }
        p.floor=p.saved=landing;
        p.y=landing.y;
        burst(p.x,p.y,colors[2],6);
      }
      state.overhead=null;
      tune([784,523],.06);
      onChange();
      return;
    }
    raiseShield();
    // Raising the shield scoops up nearby teammates, including non-jumpers.
    for(const p of state.team) {
      if(p===z || p.safe || p.floor!==z.floor || Math.abs(p.x-z.x)>LIFT_WIDTH/2) continue;
      p.floor=state.overhead;
      p.y=state.overhead.y;
    }
    spaceRiders();
    wave(z.x,state.overhead.y,colors[2],26);
    tune([523,659,784],.08);
    onChange();
    if(!passengers().length && (!site || tower.chapter===1)) toast("Rumi can jump on. Raise beside a teammate to lift her.");
  }

  // A guardian extends the seal above the roof. Its defeat is permanent.
  function bounds(lock,p=state.team[state.active]) {
    if(site) return [10,site.limit(p)];
    // Only a jump can leave a roof before the bridge has finished extending.
    // Apply the same limits to carried riders and to spacing on the shield.
    if(state.bridge?.progress<1 && !p.jumping) {
      const {left,right}=tower.gap;
      return p.floor?.x!==right && p.x<right ? [10,left-3] : [right+3,tower.width-10];
    }
    if(!lock || (!lock.guardian && p.y<=lock.canopy.y)) return [10,tower.width-10];
    return p.x<lock.x ? [10,lock.x-19] : [lock.x+19,tower.width-10];
  }

  function walkLift(axis,dt,lock) {
    const z=state.team[2], riders=passengers();
    const offsets=[0,...riders.map(p=>p.x-z.x)];
    const [left,right]=bounds(lock);
    const min=left-Math.min(...offsets), max=right-Math.max(...offsets);
    const destination=z.x+axis*dt*(riders.length?86:102);
    const x=Math.max(min,Math.min(max,destination)), dx=x-z.x;
    if(!dx && !z.stopped && lock && axis===currentDeck().dir) onBlocked(lock);
    z.stopped=!dx;
    z.moving=!!dx;
    z.x=x;
    syncShield();
    for(const rider of riders) rider.x+=dx;
  }

  function spaceRiders() {
    const [a,b]=passengers();
    if(!b || Math.abs(a.x-b.x)>=27) return;
    const [left,right]=bounds(currentLock(),state.team[2]);
    const center=Math.min(right-14,Math.max(left+14,state.team[2].x));
    const side=a.x>b.x?1:-1;
    a.x=center+side*14;
    b.x=center-side*14;
  }

  return {rideLift, advanceLift, turnZoey, toggleLift, raiseShield, bounds, walkLift, spaceRiders};
};
