"use strict";

Skyway.createSimulation = function(tower, hooks = {}) {
  const {MAX_HP, colors, names, movementKeys} = Skyway;
  const world = Skyway.createWorld(tower);
  const {state, currentDeck, currentLock, nextHunter, platforms, summit, riding, passengers, follow} = world;
  const {keys} = state;

  // Browser effects are optional. The same fixed steps run in headless tests.
  const noop = () => {};
  const effects = {
    burst: noop, wave: noop, tune: noop, toast: noop, onChange: noop,
    onBlocked: noop, onRideBlocked: noop, ...hooks
  };
  const {burst, wave, tune, toast, onChange, onBlocked} = effects;
  const site=tower===Skyway.site || tower.crane ? Skyway.createSite(world,effects,clearInput) : null;
  const combat = Skyway.createCombat(world, effects, recover, site);
  const {fire, kick, strikeGuardian, advanceCombat} = combat;
  const {rideLift, advanceLift, turnZoey, toggleLift, raiseShield, bounds, walkLift, spaceRiders} =
    Skyway.createTravel(world, effects, clearInput, site);

  const harmony=tower===Skyway.harmony || tower===Skyway.portal ? Skyway.createHarmony(world,effects,clearInput) : null;
  const garden=tower===Skyway.garden ? Skyway.createGarden(world,effects,clearInput) : null;
  const opening=tower===Skyway.apartment ? Skyway.createOpening(world,effects,clearInput) : null;

  const rooftops=tower.gap ? Skyway.createRooftops(world,effects,clearInput,recover) : null;

  function clearInput() {
    keys.clear();
    hooks.onClearInput?.();
  }

  function start(arrival) {
    world.reset();
    combat.resetCombat();
    opening?.reset();
    rooftops?.reset();
    site?.reset(arrival);
    garden?.reset(arrival);
    harmony?.reset(arrival);
    if((rooftops || site || garden || harmony) && arrival) {
      state.active=arrival.active;
      if(arrival.overhead) raiseShield();
    }
    clearInput();
    hooks.onReset?.();
    onChange();
  }

  // Keyboard and touch buttons read the same bindings for the selected hunter.
  const actions=[
    {
      Space:{label:"Jump",icon:"jump",run:jump},
      KeyE:{label:"Drop",icon:"drop",run:drop,available:p=>p.floor && world.ledges.includes(p.floor) &&
        !riding(p) && p.floor!==currentLock()?.canopy}
    },
    {
      Space:{label:"Fire",icon:"pulse",run:fire,repeat:true},
      KeyE:{label:"Kick",icon:"kick",run:kick}
    },
    {
      Space:{label:"Raise",icon:"shield",run:toggleLift,pressed:()=>!!state.overhead},
      KeyE:{label:"Turn",icon:"turn",run:turnZoey}
    }
  ];

  function press(code) {
    if(state.won || harmony?.busy()) return;
    if(state.story?.playing) {
      if(code==="Enter") opening.finish();
      return;
    }
    if(code==="Tab") return pass();
    if(["Digit1","Digit2","Digit3"].includes(code)) return pass(Number(code.at(-1))-1);
    if(!state.team[state.active].safe && !state.team[state.active].ride) {
      if(garden && (code==="ArrowUp" || code==="KeyW")) return garden.offer();
      if(!world.lifts.length && ["UseLift","ArrowUp","KeyW","ArrowDown"].includes(code)) return;
      if(code==="UseLift") return rideLift(0);
      if(code==="ArrowUp" || code==="KeyW") return rideLift(-1);
      if(code==="ArrowDown") return rideLift(1);
      const action=actions[state.active][code];
      if(action) {
        if(action.available && !action.available(state.team[state.active])) return;
        if(action.repeat) keys.add(code);
        if(!action.pressed) state.fighting=true;
        return action.run();
      }
      if(movementKeys.includes(code)) {
        keys.add(code);
        state.fighting=true;
      }
    }
  }

  // A note belongs to the first hunter who touches it. It never moves anyone.
  function collectNote(p) {
    for(const n of state.notes) {
      if(n.carried || n.taken || Math.abs(p.x-n.x)>18 || Math.abs(p.y-20-n.y)>30) continue;
      n.taken=true;
      p.hp=MAX_HP;
      burst(n.x,n.y,"#ffe869",24);
      wave(n.x,n.y,"#ffdb40",26);
      tune([784,988,1318],.105);
      onChange();
    }
  }

  function pass(target=nextHunter()) {
    const p=state.team[state.active];
    if(state.won || harmony?.busy() || state.story?.playing) return;
    if (target==null || !p.floor || target===state.active || state.team[target].safe) return;
    p.moving=false;
    p.kick=0;
    state.active=target;
    if(state.active===2 && state.overhead) spaceRiders();
    clearInput();
    const next=state.team[state.active];
    next.immune=Math.max(next.immune,.4);
    wave(next.x,next.y-17,colors[state.active],24);
    tune([392,494,587],.065);
    onChange();
  }
  function jump() {
    const p=state.team[state.active];
    if(state.active!==0 || (!p.floor && p.grace<=0)) return;
    p.floor=null;
    p.jumping=true;
    p.vy=-226;
    p.grace=0;
    burst(p.x,p.y,colors[0],6);
    tune([330,494],.065);
    onChange();
  }
  function drop() {
    const p=state.team[state.active];
    p.y+=1;
    p.floor=null;
    p.grace=0;
    onChange();
  }

  function recover(p,reason) {
    p.jumping=false;
    p.grace=0;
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
    onChange();
    toast(reason);
  }
  function goal(p) {
    if(state.active===2) state.overhead=null;
    p.safe=true;
    clearInput();
    burst(p.x,p.y-14,"#65ffed",24);
    onChange();
    if (state.team.every(member=>member.safe)) {
      tune([392,494,587,784,988,1175],.16);
      state.won=true;
      hooks.onWin?.();
    } else {
      toast(names[state.active]+" made it through! Switch to the next hunter.",3);
    }
  }
  function step(dt=Skyway.STEP) {
    if(state.won) return;
    state.time+=dt;
    follow(dt);
    const p=state.team[state.active];
    if(p.safe) return;
    if(p.ride) return advanceLift(p,dt);
    site?.advance(dt,combat);
    if(advanceCombat(dt)) return;
    if(harmony?.busy()) return harmony.advance();
    if(state.story?.playing) return opening.advance(dt);
    const axis=Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));
    const lock=currentLock();
    p.moving=axis!==0;
    if(!axis) p.stopped=false;
    if(axis) {
      p.dir=axis;
      p.stride+=dt*9;
      if(state.active===2 && state.overhead) walkLift(axis,dt,lock);
      else {
        const [left,right]=bounds(lock);
        const target=p.x+axis*112*dt;
        p.x=Math.max(left,Math.min(right,target));
        const blocked=p.x!==target && lock && axis===currentDeck().dir;
        if(blocked && !p.warned) onBlocked(lock,3);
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
      if(p.vy>=0) {
        const crosses=f=>lastY<=f.y && p.y>=f.y && p.x>=f.x-2 && p.x<=f.x+f.w+2;
        let floor=platforms.find(crosses);
        if(!floor && state.overhead && state.active!==2 && crosses(state.overhead)) {
          floor=state.overhead;
        }
        if(floor) {
          p.y=floor.y;
          p.vy=0;
          p.floor=floor;
        }
      }
    }
    if(p.floor) {
      p.jumping=false;
      if(p.floor!==state.overhead) p.saved=p.floor;
      p.deck=p.floor.deck;
    }
    if(previousFloor!==p.floor) {
      if(riding(p)) {
        spaceRiders();
        burst(p.x,p.y,colors[2],8);
        tune([784,1047],.065);
      }
      onChange();
    }
    if(state.active===0 && p.jumping && lock?.guardian) strikeGuardian(p,lock);
    if(opening) return opening.visit(p);
    if(site) return site.visit(p);
    if(harmony) return harmony.visit();
    collectNote(p);
    if(garden) return garden.visit(p);
    if(rooftops) return rooftops.visit(p,dt);
    if(p.floor===summit && p.x<=tower.exitX+17) {
      if(state.active===2 && passengers().length) {
        if(!p.atExit) toast("Switch to each rider and step off into the portal.");
        p.atExit=true;
        return;
      }
      return goal(p);
    }
    p.atExit=false;
  }

  return {world, combat, site, garden, harmony, actions, start, step, press, pass, clearInput};
};
