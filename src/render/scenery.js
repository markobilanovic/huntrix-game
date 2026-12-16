"use strict";

Skyway.createScenery = function(world, drawing) {
  const {state, tower, decks, currentDeck, summit, lifts} = world;
  const {ctx, rect, oval, poly, glow, star, tag} = drawing;
  const {VIEW, colors} = Skyway;
  const {sin, cos, PI} = Math;

  function lantern(x,y,cord) {
    rect(x-1,y,2,cord,"#23102c");
    y+=cord;
    glow(x,y+7,21,"#ff5431a0");
    rect(x-3,y-1,6,3,"#32112c");
    rect(x-3,y+12,6,3,"#4b1235");
    rect(x-1,y+15,2,5,"#ff5276");
    rect(x-2,y+19,4,2,"#dd3469");
    rect(x-5,y+2,10,9,"#bf2957");
    rect(x-4,y+1,8,11,"#ff5f50");
    rect(x-3,y+2,6,9,"#ffa247");
    rect(x-2,y+2,4,9,"#fff092");
    for(let i=3;i<12;i+=3) rect(x-4,y+i,8,.6,"#e24c453f");
  }
  function roof({x,y,w,tower},i) {
    ctx.save();
    ctx.translate(x,y);
    if(tower) {
      rect(8,10,w-16,150,"#100c23");
      for(let a=12;a<w-28;a+=32) {
        rect(a,15,27,125,"#37163a");
        rect(a+2,18,23,125,"#24112d");
        for(let b=0;b<4;b++) for(let n=0;n<4;n++)
          rect(a+3+n*5.5,25+b*8,4,7, (b+n+i)%5===0?"#d65460":"#ff8955");
        rect(a,36,27,2,"#411337");
        rect(a,58,27,2,"#68284e");
        rect(a,60,27,90,"#1f142f");
        for (let row=67;row<150;row+=48) {
          rect(a,row-3,27,2,"#64203d");
          for(let b=0;b<4;b++) for(let n=0;n<4;n++)
            rect(a+3+n*5.5,row+b*8,4,7,(a+n+b)%4===0?"#9f3459":"#dd575d");
          rect(a,row+11,27,2,"#3e1638");
        }
        rect(a-3,10,4,123,"#501639");
        rect(a-3,10,1,123,"#ae4363");
      }
      rect(6,12,w-12,12,"#130e20");
      if(i===0) lantern(12,-96,28);
    }
    // Painted beams and repeating brackets below a ridge of ceramic tiles.
    rect(5,6,w-10,10,"#0c091e");
    rect(7,8,w-14,6,"#682041");
    rect(7,10,w-14,1,"#d94765");
    rect(5,14,w-10,1,"#bd4864");
    for(let a=9;a<w-6;a+=12) {
      rect(a-3,8,8,4,"#1b1330");
      rect(a-2,9,6,1,"#7862ab");
      rect(a-1,10,4,3,"#3b2662");
      rect(a,11,2,1,"#feaa62");
    }
    for(const a of [7,w-15]) {
      rect(a,13,8,5,"#1c1028");
      rect(a+1,15,6,2,"#8c406a");
      rect(a+2,17,4,2,"#38254e");
    }
    rect(0,0,w,9,"#150e29");
    rect(0,0,w,2,"#d689fe");
    rect(0,0,w,.8,"#fff3ff");
    rect(0,2,w,2,"#7851ae");
    rect(0,4,w,2,"#392868");
    rect(0,7,w,1,"#5b458f");
    for(let j=2;j<w-1;j+=6) {
      rect(j-1,1,3,5,"#271845");
      rect(j-1,1,2,4,"#b991ed");
      rect(j-1,3,2,2,"#795aac");
      rect(j-2,5,4,3,"#100b28");
      rect(j-1,5,2,2,"#7262a7");
      rect(j-1,5,2,.75,"#c5a4ff");
    }
    for(const sign of [-1,1]) {
      ctx.save();ctx.translate(sign<0?0:w,0);ctx.scale(sign,1);
      poly([-5,1,0,-1,4,-4,3,2,1,6,-5,8],"#25144b","#120c27");
      poly([-6,1,0,-1,4,-4,2,0,-1,2,-6,2],"#f0beff");
      rect(0,2,2,2,"#ffaf68");
      ctx.restore();
    }
    if(tower) {
      lantern(9,15,4);
      lantern(w-10,15,4);
    } else if(i%2===1) lantern(w-12,16,3);
    ctx.restore();
  }
  function portal(x,y) {
    ctx.save();
    ctx.translate(x,y);
    glow(0,-24,44,"#32fffdbb");
    const g=ctx.createLinearGradient(0,-52,0,0);
    g.addColorStop(0,"#088aab");
    g.addColorStop(.5,"#23e3cb");
    g.addColorStop(1,"#5df9ff");
    ctx.shadowColor="#1efffa";ctx.shadowBlur=18;
    ctx.beginPath();
    ctx.moveTo(-18,0);ctx.lineTo(-18,-32);
    ctx.arc(0,-32,18,PI,2*PI);
    ctx.lineTo(18,0);ctx.closePath();
    ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle="#73fff9";ctx.lineWidth=2;ctx.stroke();
    ctx.shadowBlur=0;
    for(const sign of [-1,1]) {
      ctx.save();ctx.scale(sign,1);
      rect(19,-32,6,31,"#251639");
      rect(19,-33,2,31,"#44dfd5");
      rect(21,-32,2,31,"#695689");
      for(const a of [-36,-9]) {
        rect(17,a,10,6,"#251638");
        rect(18,a+1,8,1,"#ffcc63");
        rect(19,a+3,6,1,"#be5381");
      }
      rect(16,-3,12,3,"#38204e");
      rect(16,-4,12,1,"#c383ef");
      ctx.restore();
    }
    for(let i=0;i<10;i++) {
      const a=PI+(i+.5)*PI/10;
      ctx.save(); ctx.translate(cos(a)*22,sin(a)*22-32);ctx.rotate(a+PI/2);
      rect(-3.3,-3,6.6,6,"#251543");
      rect(-3.2,-3,6.3,1.6,"#876691");
      rect(-2,0,4,1,"#7258ac");
      ctx.restore();
    }
    poly([0,-62,6,-54,0,-47,-6,-54],"#312156","#ffc974",1.4);
    star(0,-54,4,"#97ffff");
    for(let i=0;i<15;i++) {
      const b=(state.time*11+i*17)%40;
      rect(14*sin(i*15+b/22),-b-1,1,1.6,"#94fffe");
    }
    const r=10+sin(state.time*3);
    ctx.shadowColor="#3affff";ctx.shadowBlur=10;
    star(0,-24,r+3,"#52fff5");
    star(0,-24,r*.83,"#f5ffff");
    rect(-18,-1,36,1.5,"#baffff");
    ctx.restore();
  }
  function drawNote({x,y}) {
    ctx.save();ctx.translate(x,y+1.7*sin(state.time*3+x));ctx.rotate(.08);
    glow(0,0,19,"#ffaa10ab");
    ctx.shadowColor="#ffb300";ctx.shadowBlur=9;
    poly([-4,5,-4,-6,7,-10,7,2,4,2,4,-5,-1,-3,-1,5],"#ffdf39","#a5440a",1.4);
    ctx.shadowBlur=0;
    for(const [x,y] of [[-5,6],[3,3]]) {
      oval(x,y,4,3.3,"#b54c04"); oval(x,y-.5,3.5,2.8,"#ffdb20"); oval(x-1,y-1,1.7,1,"#ffffae");
    }
    poly([-4,5,-4,-6,7,-10,7,2,4,2,4,-5,-1,-3,-1,5],"#ffdb20");
    poly([-4,-6,7,-10,7,-8,-4,-4],"#fff999");
    rect(-4,-4,1,9,"#fff994");
    star(-9,-5,2+sin(state.time*5),"#fffdeb");
    star(10,5,2-sin(state.time*5),"#fffdb5");
    ctx.restore();
  }
  function drawMap() {
    const x0=165, width=210;
    const mx=x=>x0+x*width/tower.width;
    const scale=26.25/Math.max(1,decks[0].y-summit.y);
    const my=y=>state.story ? 219-(188-y)*.12 : 232-(decks[0].y-y)*scale;
    ctx.save();
    ctx.beginPath();ctx.roundRect(x0-8,199,width+16,40,7);
    ctx.fillStyle="#0b0924da";ctx.fill();
    if(state.story) {
      for(const offset of [-12,-6,6,12]) rect(x0,219+offset,width,1,"#635486");
    }
    for(const {x,bottom,top} of lifts) rect(mx(x)-.65,my(top.y),1.3,my(bottom.y)-my(top.y),"#6adffa");
    for(const deck of decks) {
      const y=my(deck.y);
      rect(x0,y-1,width,2,currentDeck()===deck?"#ae8cee":"#635486");
      if(currentDeck()===deck) rect(mx(state.camera),y-3,VIEW*width/tower.width,6,"#dbcaff44");
      if(state.site) {
        const s=state.site;
        if(tower.crane) {
          const {left,right}=tower.crane;
          rect(mx(left),y-2,mx(right)-mx(left),4,s.hoist===1?"#52edce":"#120c25");
          if(s.hoist<1) star(mx(tower.ledges[0].x+58),y-6,4,"#ffd258");
        }
        for(const [x,done] of [[tower.debris,s.clear],[tower.device,!s.powered],[tower.boards,!s.boards],[tower.gate,s.gate===1]]) {
          if(!done) rect(mx(x)-1.2,y-4,2.4,8,"#ffb666");
        }
      }
      if(state.bridge) {
        const {left,right,control}=tower.gap;
        const open=state.bridge.progress===1;
        rect(mx(left),y-2,mx(right)-mx(left),4,open?"#52edce":"#120c25");
        if(!open) star(mx(control),y,4,"#ffbf43");
        for(const n of state.notes) if(!n.taken) star(mx(n.x),my(n.y),3,"#ffdd54");
      }
    }
    for(const lock of state.locks) if(!lock.open) {
      rect(mx(lock.x)-1,my(decks[lock.deck].y)-2.5,2,5,lock.guardian?colors[0]:colors[1]);
      const g=lock.guardian;
      if(g) star(mx(g.x),my(g.y),3.8,g.armored?colors[2]:colors[0]);
    }
    if(state.harmony) {
      if(state.portal) {
        const left=mx(Skyway.portal.exitX);
        rect(left,my(summit.y)-2.5,mx(tower.width)-left,5,"#8fffee66");
        star(mx(tower.rippleX),my(summit.y),4,"#8fffee");
      }
      else for(const [i,x] of tower.circles.entries()) {
        const owner=state.harmony.owners[i];
        star(mx(x),my(summit.y),5,colors[owner] || "#ffdf65");
      }
    } else if(state.garden && state.garden.phase!=="recovered") {
      const g=state.garden;
      const aim=g.phase==="watch"?tower.perch:g.phase==="loose"?tower.drop:tower.bowl;
      star(mx(aim),my(summit.y),5,"#ffdf65");
    }
    else if(state.story && !state.story.follow) star(mx(260),my(summit.y),5,"#ffdf65");
    else star(mx(tower.exitX),my(summit.y),5,"#6bfffc");
    const pins=state.team.map((p,i)=>({x:mx(p.x),y:my(p.y),i})).filter(pin=>!state.team[pin.i].safe)
      .sort((a,b)=>a.x-b.x);
    for(let j=0;j<pins.length;j++) {
      for(const prev of pins.slice(0,j)) {
        if(Math.abs(pins[j].y-prev.y)<5) pins[j].x=Math.max(pins[j].x,prev.x+6);
      }
    }
    for(const {x,y,i} of pins) {
      oval(x,y,3.5,3.5,i===state.active?"#fff":"#180e2a");
      oval(x,y,2.5,2.5,colors[i]);
    }
    ctx.restore();
  }

  function drawElevator({x,top,bottom}) {
    const blue="#82eaff";
    for(const side of [-1,1]) {
      const rail=x+side*30;
      rect(rail-2,top.y,4,bottom.y-top.y,"#241752");
      rect(rail-.7,top.y,1.4,bottom.y-top.y,"#71c9ff95");
      for(let y=bottom.y;y>top.y;y-=25) rect(rail-2,y-5,4,5,blue);
    }
    for(let y=bottom.y-(state.time*36)%55;y>top.y+30;y-=55) {
      poly([x-10,y,x,y-6,x+10,y,x,y-2],"#a4faff96");
    }
    for(const deck of [top,bottom]) {
      const y=deck.y, up=deck===bottom;
      glow(x,y-8,33,"#1bd5ffc9");
      rect(x-33,y-4,66,6,"#132a55");
      rect(x-32,y-3,64,2,blue);
      for(const side of [-1,1]) {
        const a=x+side*30;
        rect(a-4,y-23,8,22,"#1c224b");
        rect(a-2,y-21,4,15,blue);
        star(a,y-22,4,"#ecffff");
      }
      tag(x,y-57,up?"↑  UP":"↓  DOWN",blue);
    }
  }


  return {roof, portal, drawNote, drawMap, drawElevator};
};
