"use strict";

Skyway.garden = {
  name:"Trouble Above Seoul",width:Skyway.VIEW,exitX:464,
  decks:[{name:"Derpy’s rooftop garden",y:188,sky:"garden",noteX:23,noteRise:48}],
  spawn:[129,89,49],ledges:[],barriers:[],patrols:[],
  bowl:232,perch:292,retreat:397,drop:326
};

Skyway.createGarden = function(world,effects,clearInput) {
  const {state,tower}=world;
  const {onChange,tune,burst,wave}=effects;
  let carried=[];

  function reset(arrival) {
    if(arrival) carried=arrival.notes.map(n=>({taken:n.taken,carried:true}));
    state.notes.push(...carried);
    state.story={line:null,until:0};
    state.garden={phase:"watch",since:0,offered:false,ready:0};
  }

  function phase(next) {
    Object.assign(state.garden,{phase:next,since:state.time});
    onChange();
  }

  function say(speaker,text,duration=2.3) {
    Object.assign(state.story,{line:{speaker,text},until:state.time+duration});
    onChange();
  }

  function canOffer() {
    const g=state.garden,p=state.team[state.active];
    return !g.offered && (g.phase==="retreat" || g.phase==="wait") &&
      !!p.floor && Math.abs(p.x-tower.bowl)<=53;
  }

  function offer() {
    if(!canOffer()) return;
    // Accept input during the first bound, then let Derpy finish it.
    state.garden.offered=true;
    state.story.line=null;
    tune([659,880,988],.11);
    wave(tower.bowl,150,"#ffe38c",23);
    onChange();
  }

  function visit(p) {
    const g=state.garden, t=state.time-g.since;
    if(state.story.line && state.time>=state.story.until) {
      state.story.line=null;
      onChange();
    }
    if(p.x<=75) g.noteVisible=true;
    if(g.phase==="watch" && p.x>=177) {
      phase("retreat");
      tune([494,784,1047],.08);
    } else if(g.phase==="retreat" && t>=1.3) {
      phase("wait");
    } else if(g.phase==="wait") {
      if(g.offered) {
        phase("snack");
        tune([784,988,1318]);
      } else if(!g.hinted && t>4) {
        g.hinted=true;
        say(2,"I know that look. He’s hungry!");
      }
    } else if(g.phase==="snack" && t>=1.9) {
      g.fedAt=state.time;
      phase("loose");
      burst(tower.drop,178,"#7cfff0");
      tune([1047,1318]);
      say(2,"Works every time.",1.9);
    } else if(g.phase==="loose" && p.floor && Math.abs(p.x-tower.drop)<=21) {
      g.collector=state.active;
      phase("recovered");
      wave(tower.drop,173,"#84fff5",36);
      burst(tower.drop,173,"#adffff",25);
      tune([523,659,784,1047],.14);
    }

    if(g.fedAt && !state.story.line) {
      if(!g.joke) {
        g.joke=true;
        say(1,"We could’ve just brought noodles from home.",2.6);
      } else if(g.phase==="recovered" && !g.pulse) {
        g.pulse=true;
        say(0,"Wait. It’s glowing again.");
      }
    }
    if(g.phase!=="recovered") return;
    const ready=state.team.filter(member=>member.floor && member.x>=tower.exitX).length;
    if(ready!==g.ready) {
      g.ready=ready;
      onChange();
    }
    if(ready===3 && g.pulse && !state.story.line) {
      state.won=true;
      clearInput();
      tune([523,659,880,1047],.16);
      effects.onWin?.();
    }
  }

  function hint() {
    const g=state.garden;
    if(g.phase==="watch") return "Walk right toward Derpy and the butterfly.";
    if(g.phase==="recovered") return "Follow the crystal’s light. Bring all three hunters to the purple glow on the right.";
    if(g.phase==="loose") return "Walk to the glowing crystal beside the bowl with any hunter.";
    if(g.offered) return "Watch where Derpy drops the crystal.";
    return "Stand near the steaming bowl and choose Offer ramyeon. Any hunter can do it.";
  }
  return {reset,visit,canOffer,offer,hint};
};
