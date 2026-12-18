"use strict";

Skyway.site = {
  kind:"site", chapter:1,
  name:"Trouble Above Seoul", width:1300, exitX:1170,
  decks:[{name:"Construction site",y:188,sky:"seoul"}],
  spawn:[82,42,132], ledges:[], barriers:[], patrols:[],
  debris:222, screen:329, guard:435, device:578, boards:718, gate:947, target:1075,
  crossers:[0,1], gateTrigger:"target"
};

// World-space positions shared by collision, scenery and Chapter 1 guidance.
Skyway.siteLayout = function(tower) {
  const screen=tower.crane?.screen ?? tower.screen;
  return {
    screen,
    boltEnd:screen+(tower.crane?9:6),
    fireX:tower.guard-53,
    targetPadX:tower.gate-49
  };
};

Skyway.createSite = function(world,effects,clearInput) {
  const {tower,state,decks}=world;
  const {debris,guard,device,boards,gate,target,crossers,gateTrigger}=tower;
  const floor=decks[0].y;
  const {burst,wave,tune,onChange}=effects;
  const lane=Skyway.createDebrisLane(world,burst);
  const crane=tower.crane && Skyway.createCrane(world,effects,say);
  const {boltEnd,fireX}=world.siteLayout;
  let notes=[];

  function reset(arrival) {
    // Keep the rooftop tally on retries without placing those notes in this room.
    if(arrival) notes=arrival.notes.map(n=>({taken:n.taken,carried:true}));
    state.notes=notes;
    state.story={follow:true,line:null};
    state.site={boltIn:1.35,blocked:false,
      powered:true,boards:true,opening:false,gate:0,ready:0,derpy:null,
      get debrisActive() { return !this.clear && !(crane && this.boards) },
      get emitterActive() { return this.clear && this.powered && (!crane || this.hoist===1) },
      get targetReady() { return gateTrigger==="target" && !this.powered && !this.boards },
      get covered() { return lane.covered() },
      get guarding() { return guarding() }};
    lane.reset(state.site);
    crane?.reset(state.site);
  }

  function say(speaker,text) {
    if(tower.chapter===1) Object.assign(state.story,{line:{speaker,text},until:state.time+2.3});
    onChange();
  }

  function guarding() {
    const z=state.team[2];
    return state.site.blocked && z.shield && z.dir===1 && z.x>=guard-26;
  }

  // The safety stops are also used for riders. Never pull a hunter backwards
  // when a shield is lowered or turned while someone is in the passage.
  function limit(p) {
    const s=state.site, zoey=p===state.team[2];
    if(crane && s.boards) return boards-20;
    const obstacle=lane.limit(p) ?? crane?.limit(p);
    if(obstacle!=null) return obstacle;
    if(s.powered) {
      if(zoey) return guard;
      // The screened bay is safe even when the shield turns away. Only
      // advance into the line of fire once Zoey intercepts the first bolt.
      const stop=(guarding() ? fireX : boltEnd-25) - (p===state.team[0]?34:0);
      return Math.max(p.x,stop);
    }
    if(s.boards) return boards-20;
    if(s.gate<1) return gate-19;
    return tower.width-12;
  }

  function kick(inReach) {
    const s=state.site;
    if(!s.boards || !inReach(boards,floor-21)) return;
    s.boards=false;
    if(!crane) s.reply=state.time+2.1;
    burst(boards,floor-19,"#ffb86a",30);
    wave(boards,floor-20,"#ff81af",35);
    tune([196,392,784]);
    onChange();
  }

  function hit(shot) {
    const s=state.site;
    if(shot.vx<=0) return false;
    if(crane?.intercept(shot)) return true;
    const at=x=>Math.abs(x-shot.x)<10 && Math.abs(shot.y-floor+22)<13;
    if(s.powered && at(device)) {
      if(guarding()) {
        if(gateTrigger==="device") s.opening=true;
        s.powered=false;
        s.bolt=null;
        burst(device,floor-22,"#81ffec",30);
        wave(device,floor-22,"#64fff0",38);
        tune([784,659,988]);
        say(1,s.opening?"Gate’s opening! Come on!":"Power’s off. We’re clear!");
      } else burst(device-9,floor-22,"#ce80ff",6);
      return true;
    }
    if(!crane && s.boards && at(boards)) {
      burst(boards-8,floor-22,"#ffbf7a",5);
      return true;
    }
    if(s.targetReady && !s.opening && at(target)) {
      s.opening=true;
      burst(target,floor-22,"#ff76ba",26);
      wave(target,floor-22,"#ff76ba",38);
      tune([523,659,784,1047]);
      onChange();
      return true;
    }
    return false;
  }

  function advance(dt,combat) {
    const s=state.site, p=state.team[state.active];
    if(state.story.line && state.time>=state.story.until) {
      state.story.line=null;
      onChange();
    }
    if(s.reply && state.time>=s.reply) {
      s.reply=null;
      say(2,"You say that like it’s a good thing.");
    }
    crane?.advance(s,dt);
    if(s.debrisActive) {
      if(lane.advance(dt,combat)) say(2,"Everyone under my shield!");
    } else if(s.emitterActive) {
      s.boltIn-=dt;
      if(s.boltIn<=0) {
        s.boltIn=2.15;
        s.bolt={x:device,y:floor-22,vx:-175,vy:0};
      }
      const bolt=s.bolt;
      if(bolt) {
        bolt.x+=bolt.vx*dt;
        const blocked=combat.shieldBlocks(bolt);
        if(bolt.x<boltEnd || combat.enemyHit(bolt,p)) {
          s.bolt=null;
          if(crane && blocked && state.team[2].x<guard-26 && !s.prompted) {
            s.prompted=true;
            say(2,"I’ll move up to the cyan marks.");
          }
          if(blocked && state.team[2].x>=guard-26 && !s.blocked) {
            s.blocked=true;
            tune([659,988]);
            say(2,"Mira! I’ve got you covered!");
          }
        }
      }
    }
    if(s.opening && s.gate<1) {
      s.gate=Math.min(1,s.gate+dt/.85);
      if(s.gate===1) {
        tune([659,784,988]);
        onChange();
      }
    }
  }

  function visit(p) {
    const s=state.site;
    if(lane.tryClear()) {
      wave(debris,floor-48,"#74ffed",30);
      tune([523,659,784]);
      if(crane) onChange();
      else say(1,"Best umbrella ever.");
    }
    crane?.visit(p);
    if(!s.powered && s.boards && !s.spoken && p.x>=boards-88) {
      s.spoken=true;
      say(1,"Finally, something I can kick.");
    }
    if(s.gate!==1) return;
    if(s.derpy===null && p.x>=gate+24) s.derpy=state.time;
    const ready=state.team.filter(world.atExit).length;
    if(ready!==s.ready) {
      s.ready=ready;
      onChange();
    }
    if(ready===3) {
      state.won=true;
      clearInput();
      tune([523,659,784,1047],.15);
      effects.onWin?.();
    }
  }

  function hint() {
    const s=state.site;
    if(!s.powered && !s.boards && !s.opening) return "Walk Mira to the pink arrows and fire right through the gate slot at the matching target.";
    const names=crossers.map(i=>Skyway.names[i]).join(" and ");
    if(crane) return crane.hint(names);
    if(!s.clear) return s.covered ?
      "Leave Zoey here. Walk "+names+" past both striped posts, then bring Zoey through." :
      "Walk Zoey right to the falling rubble. Raise her shield and catch a piece. Leave her there while the others walk underneath.";
    if(s.powered) return guarding() ?
      "Leave Zoey facing right. Walk Mira to the pink floor marks behind her and fire right at the device." :
      "Walk Zoey to the cyan marks. Lower her shield to the front and face right to block a purple shot.";
    if(s.boards) return "Stand Mira beside the cracked boards, face right and kick.";
    return "Bring all three hunters through the gate to the crane on the right.";
  }

  return {reset,advance,visit,limit,kick,hit,hint,covered:lane.covered,guarding};
};
