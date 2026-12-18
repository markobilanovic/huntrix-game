"use strict";

// One current task drives both the scene marker and the real controls. Keep
// it derived from play so walking back, switching and restarting need no reset.
Skyway.chapterGuide = function(world) {
  const {state,tower,ledges,summit}=world;
  const {team,active,bridge,site,portal,harmony,garden,story}=state;
  if(!story || story.playing || state.won) return;
  const [rumi,mira,zoey]=team;
  const gather=()=>({exit:world.exitX(),arrived:team.map(world.atExit)});
  const walk=(x,hero=active)=>({x,hero});
  const action=(x,hero,icon,ready)=>({x,hero,icon,key:ready && (icon==="kick"?"KeyE":"Space")});

  if(bridge) {
    if(bridge.progress===1) return gather();
    if(bridge.moving) return;
    const {left,right,control}=tower.gap;
    if(rumi.floor && rumi.x>=right-2) return walk(control,0);
    return action(left-12,0,"jump",rumi.floor && rumi.x>=left-30);
  }
  if(site) {
    if(tower.chapter!==1) return;
    const {boards,debris,crossers,crane,guard}=tower;
    if(site.boards && (crane || !site.powered)) {
      return action(boards,1,"kick",!mira.kick && Skyway.inKickReach(mira,boards,summit.y-21));
    }
    if(!site.clear) {
      if(!site.covered) return action(debris,2,"shield",!state.overhead && Math.abs(zoey.x-debris)<=Skyway.LIFT_WIDTH/2);
      const needsCrossing=i=>!Skyway.crossedDebris(tower,team[i]);
      const next=crossers.includes(active) && needsCrossing(active) ? active : crossers.find(needsCrossing);
      if(next!==undefined) return walk(debris+49,next);
      return;
    }
    if(site.lowering) return;
    if(crane && !site.hoist) {
      const booth=ledges[0];
      return action(booth.x+booth.w-21,0,"jump",rumi.floor && rumi.x>=booth.x);
    }
    if(site.powered && !site.guarding) {
      return action(guard,2,"shield",!!state.overhead);
    }
    if(site.powered || !site.opening) {
      const x=site.powered ? world.siteLayout.fireX : world.siteLayout.targetPadX;
      const ready=mira.dir===1 && mira.y===summit.y && (site.powered ?
        mira.x>=x-19 : mira.x>=x-33);
      return action(x,1,"pulse",ready);
    }
    if(site.gate===1) return gather();
    return;
  }
  if(portal) return portal.phase==="gather" ? gather() : undefined;
  if(harmony) {
    if(harmony.since===null) return {arrived:team.map((_,i)=>harmony.owners.includes(i))};
    return;
  }
  if(garden) {
    if(garden.phase==="recovered") return gather();
    if(garden.phase==="loose") return walk(tower.drop);
    if(!garden.offered) return walk(tower.bowl);
    return;
  }
};
