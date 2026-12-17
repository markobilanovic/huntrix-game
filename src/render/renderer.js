"use strict";

Skyway.createRenderer = function(world, canvas, preview=false) {
  const {state, tower, decks, summit, platforms, lifts, currentLock} = world;
  const {VIEW, HEIGHT} = Skyway;
  const {sin, PI} = Math;
  const drawing = Skyway.createDrawing(canvas.getContext("2d"));
  const {ctx, rect, oval, star} = drawing;
  const images = {};
  const preload=tower===Skyway.apartment ? ["garden","seoul"] : [];
  const sheets=preview ? ["stand","combat"] : ["heroes","stand","motion","combat","kick","lift","carry",...preload];
  for (const name of [...sheets,...new Set(tower.decks.map(deck=>deck.sky))]) {
    const image = new Image();
    image.src = "assets/" + name + ".png";
    images[name] = image;
  }
  if(preview) {
    const paint=()=>{
      if(Object.values(images).every(image=>image.complete)) render();
    };
    for(const image of Object.values(images)) image.onload=image.onerror=paint;
  }
  const drawGuide=Skyway.createGuideView(world,drawing,images.heroes);
  const {roof, portal, drawNote, drawMap, drawElevator} = Skyway.createScenery(world, drawing);
  const {drawHero, drawLift, drawLock, drawPatrols, drawCombat} = Skyway.createActors(world, drawing, images);

  const clearing = tower===Skyway.harmony || tower===Skyway.portal ? Skyway.createHarmonyView(world,drawing,images.garden) :
    tower===Skyway.garden ? Skyway.createGardenView(world,drawing,images.garden) : null;
  const apartment = tower===Skyway.apartment ? Skyway.createApartmentView(world,drawing,images,drawHero) : null;

  const terrace = tower===Skyway.rooftops ? Skyway.createTerraceView(world,drawing,roof) : null;

  const site = tower===Skyway.site || tower.crane ? Skyway.createSiteView(world,drawing) : null;

  let motes=[], rings=[];
  function reset() {
    motes=[];
    rings=[];
  }
  function burst(x,y,color,n=14) {
    for (let i=0; i<n; i++) {
      const a = Math.random()*Math.PI*2, v = 10+Math.random()*55;
      motes.push({x,y,vx:Math.sin(a)*v,vy:Math.cos(a)*v-14,color,life:.2+Math.random()*.4});
    }
  }
  function wave(x,y,color,size) {
    rings.push({x,y,color,size,life:1});
  }
  function advance(dt) {
    if(!motes.length && !rings.length) return;
    for(const m of motes) {
      m.x+=m.vx*dt; m.y+=m.vy*dt;
      m.vy+=86*dt; m.life-=dt;
    }
    motes=motes.filter(m=>m.life>0);
    rings.forEach(r=>r.life-=dt*2);
    rings=rings.filter(r=>r.life>0);
  }

  // A loaded, opaque skyline covers all lower floors. Keep the previous
  // skyline underneath the next one during a transition or while it loads.
  function drawSky() {
    const {camera, cameraY} = state;
    const viewY=cameraY+188;
    let first=decks.length-1;
    while(first>0 && (viewY>decks[first].y || !images[decks[first].sky].naturalWidth)) first--;
    for(let i=first;i<decks.length;i++) {
      const deck=decks[i], img=images[deck.sky];
      if(i && viewY-deck.y>=105) break;
      if(!img.naturalWidth) continue;
      ctx.globalAlpha=i ? Math.min(1,1-(viewY-deck.y)/105) : 1;
      ctx.drawImage(img,-48*camera/Math.max(1,tower.width-VIEW),-20*cameraY/Math.max(1,decks[0].y-188),588,261);
    }
    ctx.globalAlpha=1;
    const dusk=ctx.createLinearGradient(0,40,0,240);
    dusk.addColorStop(0,"#1e0a4b0c");dusk.addColorStop(.55,"#1e0a4b30");dusk.addColorStop(1,"#1006279c");
    rect(0,0,540,240,dusk);
    for(let n=0;n<34;n++) {
      const bright=sin(state.time*2+n*7);
      if(bright>0) star((n*107.36)%540,8+(n*33.5)%124,bright*2.2,"#ffefff");
    }
  }

  function drawTower() {
    const {camera,cameraY,locks}=state;
    const visible=(x,w=0)=>x+w>camera-36 && x<camera+VIEW+36;
    platforms.forEach((p,i)=>{
      if(visible(p.x,p.w) && p.y>=cameraY-160 && p.y<cameraY+HEIGHT+10) roof(p,i);
    });
    for(const lift of lifts) {
      if(visible(lift.x) && lift.bottom.y>=cameraY-12 && lift.top.y<cameraY+HEIGHT+70) drawElevator(lift);
    }
    const pending=currentLock();
    for(const lock of locks) {
      if(lock.open || decks[lock.deck].y<cameraY-30) continue;
      const top=Math.min(lock.canopy.y-190, (lock.guardian?.y ?? lock.y)-50);
      if(top<cameraY+HEIGHT) drawLock(lock,lock===pending);
    }
    if(visible(tower.exitX) && summit.y>=cameraY-24 && summit.y<cameraY+HEIGHT+80) portal(tower.exitX,summit.y);
  }

  function drawNotes() {
    const {notes,camera,cameraY}=state;
    for(const note of notes) {
      if(!note.carried && !note.taken && note.x>camera-24 && note.x<camera+VIEW+24 && note.y>=cameraY-24 && note.y<cameraY+HEIGHT+24) drawNote(note);
    }
  }

  function render(guide) {
    const {camera, cameraY, team, active, overhead, time}=state;
    ctx.setTransform(canvas.width/VIEW,0,0,canvas.height/HEIGHT,0,0);
    if(apartment) return apartment();
    if(clearing) clearing.background();
    else drawSky();
    ctx.save();
    ctx.translate(-camera,-cameraY);
    if(site) site();
    else if(terrace) terrace();
    else if(!clearing) drawTower();
    if(!site && (!clearing || state.garden?.noteVisible)) drawNotes();
    if(guide) drawGuide(guide);
    drawPatrols();
    if(overhead) drawLift();
    team.forEach((p,i)=>{if(i!==active) drawHero(p,i)});
    drawHero(team[active],active);
    drawCombat();
    clearing?.foreground();
    for(const r of rings) {
      ctx.globalAlpha=r.life;
      ctx.strokeStyle=r.color;ctx.lineWidth=2*r.life;
      ctx.beginPath();ctx.arc(r.x,r.y,r.size*(1-r.life),0,PI*2);ctx.stroke();
    }
    for(const m of motes) {
      ctx.globalAlpha=Math.min(1,m.life*5);
      rect(m.x,m.y,1.6,1.6,m.color);
    }
    ctx.restore();
    if(site || clearing) {
      if(!preview && !state.story.line) drawMap();
      return;
    }
    for(let i=0;i<38;i++) {
      const x=(i*73+time*(6+i%8))%570-15;
      const y=(i*73+time*(6+i%5))%260-10+sin(time+i)*3;
      ctx.save();ctx.translate(x,y);ctx.rotate(i+time*1.4);
      oval(0,0,1.8,.5+.42*sin(time*2+i),i%2?"#ffa9dfcd":"#fa5bc2cf");
      ctx.restore();
    }
    if(!preview && !state.story?.line) drawMap();
    if(state.bridge?.entering && time<.22) {
      ctx.globalAlpha=1-time/.22;
      rect(0,0,540,240,"#100a22");
      ctx.globalAlpha=1;
    }
  }

  return {render, advance, burst, wave, reset};
};
