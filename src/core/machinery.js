"use strict";

Skyway.machinery = {
  name:"Trouble Above Seoul",width:1120,exitX:996,
  decks:[{name:"Rooftop machinery",y:188,sky:"seoul"}],
  spawn:[88,128,48],barriers:[],patrols:[],
  ledges:[{x:437,y:147,w:116,deck:0}],
  boards:202,debris:329,guard:689,device:814,gate:882,
  crossers:[0], gateTrigger:"device",
  crane:{left:566,right:742,screen:570}
};

// The scaffold, bolts, boards and gate share the construction site's collisions.
// Only the crane changes the terrain. The booth stays put during the entire lift.
Skyway.createCrane = function(world,effects,say) {
  const {state,tower,decks,ledges}=world;
  const {left,right,screen}=tower.crane;
  const booth=ledges[0], deck=decks[0];
  const {burst,wave,tune,onChange}=effects;
  let hum;

  function reset(s) {
    deck.w=left;
    s.hoist=0;
    s.lowering=false;
    hum=.4;
  }

  function limit(p) {
    const s=state.site;
    if(s.boards) return tower.boards-20;
    if(!s.clear) {
      if(p===state.team[2]) return tower.debris;
      if(!s.covered) return Math.max(p.x,tower.debris-41);
    }
    if(s.hoist<1) {
      // Hold the carrier below the stairs. A raised shield must not be able
      // to set a passenger down inside the booth instead of making the jump.
      return p===state.team[2] ? booth.x-Skyway.LIFT_WIDTH/2-5 : booth.x+booth.w-21;
    }
  }

  function intercept(shot) {
    const s=state.site;
    const barrier=s.boards ? tower.boards : screen;
    if(shot.x<barrier-7 || shot.x>barrier+7 || shot.y<deck.y-48) return false;
    burst(shot.x,shot.y,"#ffb76c",5);
    if(!s.boards && !s.obstructed) {
      s.obstructed=true;
      say(1,"Something’s blocking my shot.");
    }
    return true;
  }

  function visit(p) {
    const s=state.site;
    if(!s.clear || s.lowering || s.hoist===1 || state.active!==0) return;
    if(p.floor===booth) {
      s.lowering=true;
      hum=.2;
      tune([440,554,659]);
      wave(booth.x+booth.w/2,booth.y-15,"#ffe47a",30);
      onChange();
    } else if(p.x>=booth.x-24 && !s.noticed) {
      s.noticed=true;
      say(0,"I think I can reach those controls.");
    }
  }

  function advance(s,dt) {
    // Short, quiet motor pulses wind down with the shutter.
    if(s.opening && hum>.3) hum=.3;
    hum-=dt;
    if(hum<=0 && s.gate<1) {
      hum=s.opening ? .24 : s.lowering ? .35 : 3.5;
      tune([98,147],.23,.018*(1-s.gate));
    }
    if(!s.lowering) return;
    s.hoist=Math.min(1,s.hoist+dt/1.65);
    if(s.hoist<1) return;
    s.lowering=false;
    // Dock permanently. Extending the existing floor preserves saved floors,
    // riders and walking across both seams in either direction.
    deck.w=tower.width;
    for(const x of [left,right]) burst(x,deck.y,"#ffcd66");
    tune([196,294,392,784],.12);
    say(2,"It’s locked in! I’ll take the front.");
  }

  function hint(names) {
    const s=state.site;
    if(s.boards) return "Face the cracked boards with Mira and kick up close.";
    if(!s.clear) return s.covered ?
      "Leave Zoey here and walk "+names+" to the right, past the striped posts." :
      "Stand Zoey under the shaking beam and raise her shield. Catch the falling debris for "+names+".";
    if(s.lowering) return "The platform is lowering. You can switch hunters while it moves.";
    if(s.hoist<1) return "Walk Rumi right until she stops below the booth. Jump straight up to lower the platform.";
    if(s.powered) return s.guarding ?
      "Leave Zoey facing right. Walk Mira onto the pink marks past the metal screen and fire right." :
      "Bring Zoey onto the platform. Face right on the cyan marks with her shield in front and block a bolt.";
    return "Bring everyone through the open gate to the plants. Rumi can walk off the booth or drop through it.";
  }
  return {reset,limit,intercept,visit,advance,hint};
};
