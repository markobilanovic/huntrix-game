"use strict";

// A single fixed view keeps the window, hunters and terrace in frame together.
Skyway.apartment = {
  name:"Trouble Above Seoul", width:Skyway.VIEW, exitX:496,
  decks:[{name:"A quiet evening",y:188,sky:"apartment"}],
  spawn:[189,135,60], ledges:[], barriers:[], patrols:[]
};

Skyway.createOpening = function(world, effects, clearInput) {
  const {state,tower} = world;
  const {onChange,tune} = effects;
  // Absolute times in simulation seconds, also used by the window animation.
  const beats=[
    {at:0, cue:[988,1318,1568]},
    {at:.9, speaker:2, text:"Derpy! What have you got there?"},
    {at:3.4, speaker:1, text:"Please tell me that’s not another cursed magical thing."},
    {at:6.7, cue:[659,988,1318,1976]},
    {at:8, speaker:0, text:"Wait… look at the Honmoon!", cue:[165,156,123]},
    {at:10.4, cue:[1760,1397,1047,740,523,185]},
    {at:12.7, speaker:2, text:"DERPY!", cue:[494,659,784,988]},
    {at:14.2, speaker:1, text:"Well, there goes our evening off."}
  ];
  const spots=[
    {x:65,speaker:2,text:"Ramyeon’s almost ready! Who wants an egg?"},
    {x:120,speaker:1,text:"Sold out again. Can we book a night off?"},
    {x:230,speaker:0,text:"Seoul looks so peaceful tonight."}
  ];

  function reset() {
    state.story={playing:false,follow:false,time:0,seen:new Set(),
      line:{speaker:0,text:"What a crowd! I can still hear them singing."}, until:3};
  }
  function finish() {
    Object.assign(state.story,{playing:false,follow:true,line:null});
    clearInput();
    tune([523,659,784]);
    onChange();
  }
  function advance(dt) {
    const s=state.story;
    s.time+=dt;
    if(s.time>=16.9) return finish();
    const beat=beats[s.beat+1];
    if(!beat || s.time<beat.at) return;
    s.beat++;
    s.line=beat.text ? beat : null;
    if(beat.cue) tune(beat.cue,.15);
    onChange();
  }

  function visit(p) {
    const s=state.story;
    if(s.follow) {
      if(p.floor && p.x>=tower.exitX) {
        state.won=true;
        clearInput();
        tune([523,659,784,1047]);
        effects.onWin?.();
      }
      return;
    }
    // Wait for a landing, including on a shield. Never suspend an airborne jump.
    if(p.floor && p.x>=260) {
      clearInput();
      p.moving=false;
      s.playing=true;
      s.beat=-1;
      advance(0);
      return;
    }
    if(s.line && state.time>=s.until) {
      s.line=null;
      onChange();
    }
    if(!p.floor || p.moving || s.line) return;
    const spot=spots.find(item=>Math.abs(p.x-item.x)<19 && !s.seen.has(item));
    if(spot) {
      s.seen.add(spot);
      s.line=spot;
      s.until=state.time+3;
      onChange();
    }
  }
  return {reset,visit,advance,finish};
};
