"use strict";

Skyway.createWorld = function(tower) {
  const {VIEW, LIFT_HEIGHT} = Skyway;
  const state = {keys: new Set()};
  const decks=tower.decks.map((deck,i)=>({...deck,x:0,w:tower.width,deck:i,dir:i%2?-1:1,tower:i===0}));
  const summit=decks.at(-1);
  // Once the guardian is gone, Rumi can vault the seal while Mira clears it.
  const canopies=tower.barriers.map(({x,deck,raised})=>({
    x:x-46,y:decks[deck].y-(raised?LIFT_HEIGHT+41:48),w:92,deck
  }));
  const ledges=tower.ledges.map(ledge=>({...ledge}));
  const platforms=[...decks,...ledges,...canopies];
  const lifts=decks.slice(0,-1).map((bottom,i)=>({x:bottom.liftX,bottom,top:decks[i+1]}));
  const locksByDeck=decks.map(()=>[]);

  // Keep state identity stable for consumers across restarts.
  function reset() {
    state.time=0;
    state.won=false;
    const floor=decks[0];
    state.locks=tower.barriers.map((data,i)=>{
      const g=data.guardian, base=decks[data.deck].y-g.height;
      return {...data,open:false,canopy:canopies[i],y:decks[data.deck].y-(data.raised?LIFT_HEIGHT:0),
        guardian:{...g,x:g.left,y:base,base,phase:0,cooldown:.65}};
    });
    for(const group of locksByDeck) group.length=0;
    for(const lock of state.locks) locksByDeck[lock.deck].push(lock);
    state.notes=[...decks,...ledges].filter(d=>d.noteX!=null).map(d=>({id:d.noteId,x:d.noteX,y:d.y-24-(d.noteRise||0),taken:false}));
    state.active=0;
    state.overhead=null;
    state.camera=0;
    state.cameraY=floor.y-188;
    state.team=(tower.spawn ?? [114,76,39]).map((x,i)=>({
      x,y:floor.y,deck:0,vy:0,dir:1,floor,saved:floor,ride:null,
      grace:0,stride:0,moving:false,safe:false,jumping:false,
      get shield() { return i===2 && !this.safe && !state.overhead }
    }));
  }

  // The portal can open in the same world as the harmony circles.
  const exitX=()=>state.portal ? Skyway.portal.exitX : tower.exitX;
  const atExit=p=>!!p.floor && p.x>=exitX();
  const riding=p=>!!state.overhead && p.floor===state.overhead;
  const passengers=()=>state.team.filter(riding);
  const currentDeck=()=>decks[state.team[state.active].deck];
  const currentLock=()=>locksByDeck[state.team[state.active].deck].find(lock=>!lock.open);
  const nextHunter=()=>[1,2].map(n=>(state.active+n)%3).find(i=>!state.team[i].safe);
  function nearbyLift(p) {
    if(p.floor!==decks[p.deck]) return;
    const down=lifts[p.deck-1], up=lifts[p.deck];
    if(down && Math.abs(p.x-down.x)<=36) return down;
    if(up && Math.abs(p.x-up.x)<=36) return up;
  }

  function follow(dt) {
    const p=state.team[state.active], deck=currentDeck();
    const smooth=(value,target)=>{
      const delta=target-value;
      return Math.abs(delta)>300 || Math.abs(delta)<.1 ? target : value+delta*(1-Math.exp(-12*dt));
    };
    const lead=deck.dir>0 ? 195 : VIEW-195;
    state.camera=smooth(state.camera,Math.max(0,Math.min(tower.width-VIEW,p.x-lead)));
    const aim=p.ride ? p.y-150 : Math.min(deck.y-188,p.y-137);
    state.cameraY=smooth(state.cameraY,Math.max(0,Math.min(decks[0].y-188,aim)));
  }

  return {
    siteLayout:tower.kind==="site" ? Skyway.siteLayout(tower) : null,
    tower, state, decks, summit, ledges, platforms, lifts, reset, follow, exitX, atExit,
    riding, passengers, currentDeck, currentLock, nextHunter, nearbyLift
  };
};
