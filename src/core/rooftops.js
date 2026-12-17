"use strict";

Skyway.rooftops = {
  name:"Trouble Above Seoul", width:1010, exitX:886,
  decks:[{name:"Above Seoul",y:188,sky:"seoul",noteX:194,noteId:"terrace"}],
  ledges:[{x:266,y:148,w:84,deck:0,noteX:308,noteId:"balcony"}],
  gap:{left:525,right:589,control:652},
  spawn:[130,91,50], barriers:[], patrols:[]
};

Skyway.createRooftops = function(world,effects,clearInput,recover) {
  const {state,tower,decks,platforms}=world;
  const {left,right,control}=tower.gap;
  const floor=decks[0];
  const landing={...floor,x:right,w:tower.width-right};
  const {onChange,tune,burst,wave}=effects;

  function reset(arrival) {
    // Only split this session's floor. The bridge rejoins it into a continuous
    // deck so walking, picking up riders and setting them down work at both seams.
    floor.w=left;
    if(!platforms.includes(landing)) platforms.push(landing);
    state.bridge={moving:false,progress:0,ready:0,approach:null,chase:null,entering:!!arrival};
    state.story={follow:true,line:null,until:0};
  }

  function say(speaker,text) {
    Object.assign(state.story,{line:{speaker,text},until:state.time+2.5});
    onChange();
  }

  function connect() {
    floor.w=tower.width;
    platforms.splice(platforms.indexOf(landing),1);
    for(const p of state.team) {
      if(p.floor===landing) p.floor=floor;
      if(p.saved===landing) p.saved=floor;
    }
    burst(left,floor.y,"#7affed");
    tune([523,659,784,1047]);
    say(2,"That’s why we keep you around!");
  }

  function visit(p,dt) {
    const b=state.bridge;
    if(state.story.line && state.time>=state.story.until) {
      state.story.line=null;
      onChange();
    }
    if(p.y>floor.y+42) return recover(p,"Back on the roof. Try again!");
    if(b.approach===null && p.x>=315) b.approach=state.time;
    if(b.chase===null && p.x>=716) b.chase=state.time;

    if(!b.moving && b.progress===0) {
      if(!b.spoken && p.x>=left-65) {
        b.spoken=true;
        say(0,"I’ll find a way across.");
      }
      if(p.floor===landing && !b.passed && p.x>control+30) {
        b.passed=true;
        say(0,"That cable leads back to the bridge!");
      }
      if(p.floor===landing && state.active===0 && Math.abs(p.x-control)<=18) {
        b.moving=true;
        tune([392,523,659]);
        wave(control,floor.y-4,"#ffdb65",30);
        onChange();
      }
    }
    if(b.moving) {
      b.progress=Math.min(1,b.progress+dt/1.1);
      if(b.progress===1) {
        b.moving=false;
        connect();
      }
    }
    if(b.progress!==1) return;
    if(!b.miraAcross && state.team[1].x>=right+12) {
      b.miraAcross=true;
      say(1,"Nice. No jumping required.");
    }
    const ready=state.team.filter(world.atExit).length;
    if(b.ready!==ready) {
      b.ready=ready;
      onChange();
    }
    if(ready===3) {
      state.won=true;
      clearInput();
      tune([392,494,587,784,988],.15);
      effects.onWin?.();
    }
  }

  return {reset,visit};
};
