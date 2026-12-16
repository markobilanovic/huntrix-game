"use strict";

// Scene 07 runs in the same clearing. Direct entry starts at its restored checkpoint.
Skyway.portal = {
  ...Skyway.harmony,spawn:[276,215,154],
  decks:[{...Skyway.harmony.decks[0],name:"The mysterious portal"}],
  exitX:432,open:1.25,look:3.1,jump:4.2,land:5
};

Skyway.createPortal = function(world,effects,clearInput) {
  const {state}=world;
  const {exitX,open,look,jump,land}=Skyway.portal;
  const {tune,onChange,wave}=effects;
  const beats=[
    {at:0,phase:"ripple"},
    {at:open,phase:"opening",cue:[196,294,392,587]},
    {at:look,phase:"look"},
    {at:jump,phase:"jump",cue:[523,784,1047]},
    {at:land,phase:"gone",cue:[1047,659,392]},
    {at:land+.25,line:{speaker:1,text:"You've got to be kidding me."}},
    {at:land+2.55,line:{speaker:2,text:"DERPY!"}},
    {at:land+3.95,line:{speaker:0,text:"Come on. Together."}},
    {at:land+6,phase:"gather"}
  ];

  function begin(resume=false) {
    state.portal={since:state.time,beat:resume?beats.length-1:0,phase:resume?"gather":"ripple",ready:0};
  }

  function visit() {
    const p=state.portal;
    const next=beats[p.beat+1];
    if(next && state.time-p.since>=next.at) {
      p.beat++;
      if(next.phase) p.phase=next.phase;
      if(next.cue) tune(next.cue,.14);
      if(next.phase==="gone") wave(world.tower.rippleX,123,"#9efff7",44);
      state.story.line=next.line || null;
      onChange();
    }
    // Keep everyone present and switchable. A rider reaches the exit with Zoey.
    const ready=state.team.filter(member=>member.floor && member.x>=exitX).length;
    if(ready!==p.ready) {
      if(ready>p.ready && p.phase==="gather") tune([523,784],.1);
      p.ready=ready;
      onChange();
    }
    if(p.phase==="gather" && state.harmony.fragments===1 && ready===state.team.length) {
      state.won=true;
      clearInput();
      tune([392,494,587,784,988,1175,1568],.18);
      effects.onWin?.();
    }
  }

  function hint() {
    if(state.portal.phase!=="gather") return "Watch Derpy by the light on the right. The crystal and fragment are singing together.";
    return "Bring all three hunters to the glowing portal on the right. Switch hunters to leave each one there, or carry both on Zoey’s shield.";
  }

  return {begin,visit,hint};
};
