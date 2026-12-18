"use strict";

// Lamps respond to position alone. Completion and the tutorial wait for landing.
Skyway.pastDebris = (tower,p) => p.x>=tower.debris+36;
Skyway.crossedDebris = (tower,p) => !!p.floor && Skyway.pastDebris(tower,p);

Skyway.createDebrisLane = function(world,burst) {
  const {tower,state,decks}=world;
  const {debris,crossers}=tower;
  const floor=decks[0].y;

  function reset(s) {
    s.dropIn=1.6;
    s.rock=null;
    s.caught=false;
    s.clear=false;
  }

  function covered() {
    return !!(state.site.caught && state.overhead &&
      Math.abs(state.team[2].x-debris)<=state.overhead.w/2);
  }

  function limit(p) {
    if(state.site.clear) return;
    if(p===state.team[2]) return debris;
    // Losing cover stops forward motion without pulling a hunter back.
    if(!covered()) return Math.max(p.x,debris-41);
  }

  // Return true only for the first catch so the scene can react once.
  function advance(dt,combat) {
    const s=state.site;
    s.dropIn-=dt;
    if(s.dropIn<=0) {
      s.dropIn=2.25;
      s.rock={x:debris,y:floor-110,vx:0,vy:54};
    }
    const rock=s.rock;
    if(!rock) return false;
    rock.vy+=390*dt;
    rock.y+=rock.vy*dt;
    const blocked=combat.shieldBlocks(rock);
    if(!combat.enemyHit(rock,state.team[state.active]) && rock.y<floor) return false;
    s.rock=null;
    if(!blocked) burst(debris,Math.min(floor,rock.y),"#f9bf7e",9);
    if(!blocked || s.caught) return false;
    s.caught=true;
    return true;
  }

  function tryClear() {
    const s=state.site;
    if(s.clear || !covered() || !crossers.every(i=>Skyway.crossedDebris(tower,state.team[i]))) return false;
    s.clear=true;
    s.rock=null;
    return true;
  }

  return {reset,covered,limit,advance,tryClear};
};
