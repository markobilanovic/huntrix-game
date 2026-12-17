"use strict";

Skyway.harmony = {
  name:"Trouble Above Seoul",width:Skyway.VIEW,
  decks:[{name:"Restoring harmony",y:188,sky:"garden"}],
  ledges:[],barriers:[],patrols:[],
  circles:[182,300,418],radius:30,
  pickup:2.8,repair:4.6,lineDuration:2.9,rippleX:478
};

Skyway.createHarmony = function(world,effects,clearInput) {
  const {state,tower,summit}=world;
  const {tune,onChange,wave,burst}=effects;
  const portal=Skyway.createPortal(world,effects,clearInput);
  const lines=[
    {speaker:0,text:"The Honmoon... it's responding to us."},
    {speaker:2,text:"So we just need to find the other pieces?"},
    {speaker:1,text:"Something tells me it's not going to be that easy."}
  ];
  let carried=[], collector=0;

  function reset(arrival) {
    if(arrival) {
      carried=arrival.notes.map(n=>({taken:n.taken,carried:true}));
      collector=arrival.garden.collector;
    }
    state.notes.push(...carried);
    state.story={line:null};
    // A restart after pickup loads the restored clearing without replaying the reward.
    const recovered=tower===Skyway.portal || (!arrival && state.harmony?.fragments===1);
    if(recovered) portal.begin(arrival?.gather || state.portal?.phase==="gather");
    else state.portal=null;
    state.harmony={
      collector,owners:tower.circles.map(()=>-1),ready:recovered?3:0,
      since:null,fragments:recovered?1:0,ripple:recovered
    };
  }

  function busy() {
    return state.harmony.since!==null && !state.harmony.fragments;
  }

  function visit() {
    const h=state.harmony;
    if(h.ripple) return portal.visit();
    if(h.since!==null) return advance();
    // The pads are disjoint. Only feet on the deck count, never a shield passenger.
    let changed=false;
    tower.circles.forEach((x,i)=>{
      const owner=state.team.findIndex(p=>p.floor===summit && Math.abs(p.x-x)<=tower.radius);
      if(owner===h.owners[i]) return;
      changed=true;
      h.owners[i]=owner;
      if(owner<0) tune([392,330],.055,.045);
      else {
        wave(x,summit.y-4,Skyway.colors[owner],27);
        tune([[523,1047],[659,1318],[784,1568]][owner],.15);
      }
    });
    if(!changed) return;
    h.ready=h.owners.filter(i=>i>=0).length;
    if(h.ready===state.team.length) {
      h.since=state.time;
      clearInput();
      for(const p of state.team) p.moving=false;
    }
    onChange();
  }

  function advance() {
    const h=state.harmony,t=state.time-h.since;
    if(!h.chord && t>=.55) {
      h.chord=true;
      // Three overlapping voices resolve together using the game's triangle synth.
      tune([392,440,523],.55,.065);
      tune([494,523,659],.55,.06);
      tune([587,698,784],.55,.055);
    }
    if(!h.fragments && t>=tower.pickup) {
      h.fragments=1;
      burst(tower.circles[1],144,"#ffefac",26);
      tune([784,1047,1318,1568],.23);
      onChange();
    }
    const index=Math.floor((t-tower.repair)/tower.lineDuration);
    const line=lines[index] || null;
    if(index>=lines.length) {
      h.ripple=true;
      portal.begin();
      tune([988,1318],.24,.05);
    }
    if(state.story.line!==line || h.ripple) {
      state.story.line=line;
      onChange();
    }
  }

  function hint() {
    const h=state.harmony;
    if(h.ripple) return portal.hint();
    if(h.fragments) return "Look up! One thread of the Honmoon is shining again.";
    if(busy()) return "Listen to the three voices. The barrier is dissolving!";
    return "Walk a hunter onto each circle. Switch when it lights up to leave her there. Any order works. Riders need to step down.";
  }
  return {reset,visit,busy,advance,hint};
};
