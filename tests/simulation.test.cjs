"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync, existsSync} = require("node:fs");
const {join} = require("node:path");
const vm = require("node:vm");

// Load the same classic scripts in the same order as the browser, with no DOM.
const root = join(__dirname, "..");
const read = file => readFileSync(join(root, file), "utf8");
const context = vm.createContext({});
for (const [,file] of read("index.html").matchAll(/src="(src\/core\/[^"]+\.js)"/g)) {
  vm.runInContext(read(file), context, {filename:file});
}
const Skyway = vm.runInContext("Skyway", context);

function session(tower=Skyway.tower, hooks) {
  const simulation = Skyway.createSimulation(tower, hooks);
  simulation.start();
  return simulation;
}

test("tower geometry, lift connections and sky assets are consistent", () => {
  const {decks, width, exitX, ledges, barriers, patrols} = Skyway.tower;
  const inBounds = x => Number.isFinite(x) && x>=0 && x<=width;
  assert.ok(decks.length && width>=Skyway.VIEW && inBounds(exitX));
  for (const [i,deck] of decks.entries()) {
    assert.ok(Number.isFinite(deck.y) && inBounds(deck.noteX), deck.name);
    assert.ok(existsSync(join(root, "assets", deck.sky+".png")), deck.sky);
    if (i+1<decks.length) {
      assert.ok(deck.y>decks[i+1].y && inBounds(deck.liftX), deck.name);
    }
  }
  for (const {x,y,w,deck} of ledges) {
    assert.ok(inBounds(x) && w>0 && inBounds(x+w) && y<decks[deck].y, "ledge at "+x);
  }
  for (const {deck,x,guardian:g} of barriers) {
    assert.ok(decks[deck] && inBounds(x) && g.height>0, "seal at "+x);
    assert.ok(inBounds(g.left) && inBounds(g.right) && g.left<=g.right, "guardian at "+x);
  }
  for (const [left,right,y] of patrols) {
    assert.ok(inBounds(left) && inBounds(right) && left<=right && Number.isFinite(y));
  }
});

test("two sessions share level data without sharing mutable gameplay state", () => {
  const game = session();
  const a = game.world.state;
  const other = session();
  const b = other.world.state;
  game.press("Digit2");
  game.press("Space");
  game.press("KeyD");
  for (let i=0; i<30; i++) game.step();
  assert.ok(a.team[1].x>b.team[1].x && a.shots.length>0);
  assert.equal(b.active, 0);
  assert.equal(b.time, 0);
  assert.equal(b.keys.size, 0);
  assert.equal(b.shots.length, 0);
  assert.equal(b.locks[0].guardian.phase, 0);
  assert.notEqual(a.patrols[0], b.patrols[0]);
  assert.notEqual(game.world.ledges[0], other.world.ledges[0]);
  assert.equal(Skyway.tower.barriers[0].guardian.phase, undefined);
});

test("restart replaces run data and resets the clock, controls and current seal", () => {
  const game = session();
  const {state, currentLock} = game.world;
  const old = currentLock();
  old.open=true;
  state.notes[0].taken=true;
  game.press("Digit3");
  game.press("Space");
  game.press("KeyD");
  game.step();
  assert.ok(state.overhead && state.keys.size && state.time);
  game.start();
  assert.equal(state, game.world.state);
  assert.notEqual(currentLock(), old);
  assert.equal(currentLock(), state.locks[0]);
  assert.equal(state.notes[0].taken, false);
  assert.equal(state.overhead, null);
  assert.equal(state.active, 0);
  assert.equal(state.keys.size, 0);
  assert.equal(state.time, 0);
  assert.equal(state.fighting, false);
});

test("a custom tower supports travel in both directions and multiple seals on a floor", () => {
  const barrier = Skyway.tower.barriers[0];
  const game = session({
    ...Skyway.tower,
    decks: Skyway.tower.decks.slice(0,2),
    ledges: [], patrols: [],
    barriers: [barrier, {...barrier, x:950}]
  });
  const {state, decks, currentLock, nearbyLift, lifts} = game.world;
  const p = state.team[0];
  assert.equal(currentLock(), state.locks[0]);
  currentLock().open=true;
  assert.equal(currentLock(), state.locks[1]);
  currentLock().open=true;
  assert.equal(currentLock(), undefined);
  p.x=lifts[0].x;
  game.press("KeyV");
  assert.equal(p.ride, null);
  for (const [code, dest] of [["ArrowUp", decks[1]], ["ArrowDown", decks[0]]]) {
    assert.equal(nearbyLift(p), lifts[0]);
    game.press(code);
    assert.equal(nearbyLift(p), undefined);
    for (let i=0; i<300; i++) game.step();
    assert.equal(p.floor, dest);
  }
});

test("a lift refuses passengers and reports the blocked ride exactly once", () => {
  let blocked=0;
  const game = session(Skyway.tower, {onRideBlocked:()=>blocked++});
  const {state, passengers, lifts} = game.world;
  state.locks[0].open=true;
  for (const p of state.team) p.x=lifts[0].x;
  game.press("Digit3");
  game.press("Space");
  game.press("ArrowUp");
  assert.equal(blocked, 1);
  assert.equal(passengers().length, 2);
  assert.equal(state.team[2].ride, null);
  game.press("Space");
  game.press("ArrowUp");
  assert.ok(state.team[2].ride);
  assert.equal(blocked, 1);
});

test("the last portal entry ends the run until restart", () => {
  let wins=0;
  const game = session(Skyway.tower, {onWin:()=>wins++});
  const {state, summit, tower} = game.world;
  for (const p of state.team) {
    Object.assign(p, {floor:summit, deck:summit.deck, x:tower.exitX, y:summit.y});
  }
  for (const code of ["Digit1","Digit2","Digit3"]) {
    game.press(code);
    game.step();
  }
  assert.equal(state.won, true);
  const time = state.time;
  game.step();
  assert.equal(state.time, time);
  assert.equal(wins, 1);
  game.start();
  assert.equal(state.won, false);
  assert.ok(state.team.every(p=>!p.safe && p.deck===0));
});

test("the opening plays once without inputs, chat or gameplay prompts",()=>{
  let wins=0;
  const game=session(Skyway.apartment,{onWin:()=>wins++});
  const {state:s}=game.world;
  const captions=new Set();
  assert.ok(s.story.playing && !s.won);
  const start=s.team.map(p=>p.x);
  for(let i=0;i<120*(Skyway.apartment.shots.end+1);i++) {
    if(i%120===0) {
      game.pass(1);
      for(const key of ["Digit3","Space","KeyE","KeyD"]) game.press(key);
    }
    captions.add(s.story.caption);
    assert.ok(!s.story.line && !Skyway.chapterGuide(game.world));
    game.step();
  }
  assert.equal(wins,1);
  assert.equal(s.active,0);
  assert.deepEqual(s.team.map(p=>p.x),start);
  assert.ok(!s.shots.length && !s.overhead && !s.keys.size);
  assert.ok(s.won && !s.story.playing);
  assert.match([...captions].join(" "),/Seoul.*ramyeon.*Honmoon.*Derpy.*crystal.*shadow.*Portals.*Colour.*fragment.*noodles/);
});

test("restart rewinds the movie and skipping at any point opens a clean chase",()=>{
  for(const time of [0,12,17,27]) {
    let wins=0;
    const game=session(Skyway.apartment,{onWin:()=>wins++});
    const {state:s}=game.world;
    for(let i=0;i<120*time;i++) game.step();
    game.press("Enter");
    game.press("Enter");
    assert.equal(wins,1);
    assert.ok(s.won && !s.story.playing);
    const next=Skyway.createSimulation(Skyway.rooftops);
    next.start(s);
    const roof=next.world.state;
    assert.ok(roof.bridge.entering && roof.story.follow && !roof.story.playing);
    next.press("Space");
    assert.ok(roof.team[0].jumping);
    game.start();
    assert.ok(!s.won && s.story.playing && !s.time);
    assert.match(s.story.caption,/last song/);
  }
});

function terrace() {
  const game=session(Skyway.rooftops);
  const {state:s}=game.world;
  const active=()=>s.team[s.active];
  const advance=n=>{for(let i=0;i<n;i++) game.step()};
  function walk(x) {
    game.press(active().x<x?"KeyD":"KeyA");
    let steps=1400;
    while(Math.abs(active().x-x)>.6 && !s.won && steps-->0) game.step();
    game.clearInput();
    assert.ok(steps>0,"walk to "+x+" stopped at "+active().x);
  }
  function jumpRight() {
    game.press("KeyD");
    game.press("Space");
    advance(112);
    game.clearInput();
  }
  return {game,s,advance,walk,jumpRight};
}

test("rooftop notes use the existing heal and the raised one can be collected from the vent",()=>{
  const {game,s,walk,advance}=terrace();
  assert.equal(s.notes.length,2);
  s.team[0].hp=1;
  walk(308);
  assert.equal(s.team[0].hp,Skyway.MAX_HP);
  assert.ok(s.notes[0].taken && !s.notes[1].taken);
  game.press("Space");
  advance(120);
  assert.equal(s.team[0].floor,game.world.ledges[0]);
  assert.ok(s.notes[1].taken);
  game.press("KeyE");
  advance(60);
  assert.equal(s.team[0].floor,game.world.decks[0]);
});

test("Rumi has a generous takeoff window and can retry misses from either side",()=>{
  const {left,right}=Skyway.rooftops.gap;
  for(const offset of [39,30,20,10,3]) {
    const {s,walk,jumpRight}=terrace();
    walk(left-offset);
    jumpRight();
    assert.ok(s.team[0].floor && s.team[0].x>=right);
    assert.equal(s.bridge.progress,0);
  }
  const {s,game,walk,jumpRight,advance}=terrace();
  walk(left-60);
  jumpRight();
  advance(70);
  const p=s.team[0];
  assert.ok(p.floor && p.x<left && s.notes[0].taken && !s.keys.size);
  jumpRight();
  assert.ok(p.floor && p.x>=right);
  game.press("KeyA");
  game.press("Space");
  advance(60);
  game.clearInput();
  advance(120);
  assert.ok(p.floor && p.x>=right && p.hp===Skyway.MAX_HP && s.notes[0].taken);
  walk(652);
  assert.ok(s.bridge.moving);
});

test("walking, firing, kicking and carrying riders cannot bypass a retracted bridge",()=>{
  const {game,s,advance,walk}=terrace();
  game.pass(1);
  game.press("KeyD");
  game.press("Space");
  advance(650);
  game.press("KeyE");
  advance(50);
  game.pass(2);
  game.press("KeyD");
  advance(600);
  assert.equal(s.team[2].x,522);
  game.press("Space");
  assert.equal(game.world.passengers().length,1);
  advance(120);
  game.pass(1);
  game.press("KeyD");
  advance(120);
  game.pass(2);
  game.press("Space");
  assert.ok(s.team.every(p=>p.x<=522 && p.floor));
  assert.equal(s.bridge.progress,0);
  walk(140);
  game.press("Space");
  game.press("KeyD");
  advance(650);
  game.pass(0);
  assert.ok(game.world.riding(s.team[0]));
  game.press("KeyD");
  game.press("Space");
  advance(170);
  assert.ok(s.team[0].x>589 && s.team[0].floor);
});

test("the bridge persists across switches and backtracking, and all three must regroup",()=>{
  const {game,s,advance,walk,jumpRight}=terrace();
  walk(510);
  jumpRight();
  walk(641);
  assert.ok(s.bridge.moving && s.bridge.progress>0 && s.bridge.progress<1);
  game.pass(1);
  advance(150);
  assert.equal(s.bridge.progress,1);
  walk(925);
  assert.equal(s.bridge.ready,1);
  game.pass(0);
  walk(475);
  walk(933);
  assert.equal(s.bridge.ready,2);
  game.pass(1);
  walk(420);
  assert.equal(s.bridge.ready,1);
  game.pass(2);
  walk(970);
  assert.ok(!s.won && s.bridge.ready===2);
  game.pass(1);
  walk(930);
  assert.ok(s.won && s.bridge.ready===3 && s.notes[0].taken);
  game.start();
  assert.equal(s.bridge.progress,0);
  assert.ok(!s.won && s.notes.every(n=>!n.taken));
  game.press("KeyD");
  advance(650);
  assert.equal(s.team[0].x,522);
});

test("Zoey can carry both teammates across the joined bridge to the fence",()=>{
  const {game,s,walk,jumpRight,advance}=terrace();
  walk(516);
  jumpRight();
  walk(652);
  advance(160);
  walk(115);
  game.pass(2);
  walk(105);
  game.press("Space");
  assert.equal(game.world.passengers().length,2);
  walk(950);
  assert.ok(s.won && s.bridge.ready===3);
});

const soloCrossing={...Skyway.site,...require("./fixtures/solo-crossing.json")};

test("site layouts reference valid crossing hunters, obstacles and gate triggers",()=>{
  for(const level of [Skyway.site,Skyway.machinery,soloCrossing]) {
    const {width,spawn,crossers,gateTrigger,crane}=level;
    const inBounds=x=>Number.isFinite(x) && x>=0 && x<=width;
    assert.ok(Number.isFinite(width) && width>=Skyway.VIEW);
    assert.ok(spawn.length===Skyway.names.length && spawn.every(inBounds));
    for(const key of ["debris","guard","device","boards","gate","exitX"]) {
      assert.ok(inBounds(level[key]),level.decks[0].name+" "+key);
    }
    assert.ok(Array.isArray(crossers) && crossers.length>0);
    assert.equal(new Set(crossers).size,crossers.length);
    assert.ok(crossers.every(i=>i===0 || i===1));
    assert.ok(gateTrigger==="device" || gateTrigger==="target");
    assert.ok(inBounds(level[gateTrigger]));
    const layout=Skyway.createWorld(level).siteLayout;
    assert.ok(inBounds(layout.screen) && layout.screen<layout.boltEnd);
    assert.ok(layout.boltEnd<layout.fireX && layout.fireX<level.guard);
    assert.ok(level.guard<level.device && level.device<level.gate);
    const preview=level.previewX ?? 0;
    assert.ok(preview>=0 && preview+Skyway.VIEW<=width);
    if(gateTrigger==="target") assert.ok(level.target>level.gate);
    if(crane) {
      const booth=level.ledges[0];
      assert.ok(booth && booth.deck===0 && booth.w>0);
      assert.ok(booth.y>=0 && booth.y<level.decks[0].y);
      assert.ok(inBounds(booth.x) && booth.x+booth.w<=crane.left);
      assert.ok(inBounds(crane.left) && inBounds(crane.right));
      assert.ok(crane.left<crane.screen && crane.screen<crane.right);
    }
  }
});

function construction(level=Skyway.site,hooks) {
  const game=session(level,hooks);
  const s=game.world.state;
  function hold(key,ticks) {
    if(key) game.press(key);
    for(let i=0;i<ticks;i++) game.step();
    game.clearInput();
  }
  function cross() {
    game.pass(2);
    hold("Space",1);
    hold("KeyD",340);
    assert.ok(game.site.covered());
    game.pass(0);
    hold("KeyD",400);
    game.pass(1);
    hold("KeyD",400);
    assert.ok(s.site.clear);
  }
  function disable() {
    cross();
    game.pass(2);
    game.press("Space");
    hold("KeyD",480);
    assert.ok(game.site.guarding());
    game.pass(1);
    hold("KeyD",90);
    hold("Space",100);
    assert.ok(!s.site.powered);
  }
  return {game,s,hold,cross,disable};
}

test("a relocated lane needs only Mira to cross and still leads to the exit",()=>{
  const {game,s,hold}=construction(soloCrossing);
  const {debris}=soloCrossing;
  const [rumi,mira,zoey]=s.team;
  assert.notEqual(debris,Skyway.site.debris);
  hold("KeyD",120);
  assert.equal(rumi.x,debris-41);
  game.press("Digit3");
  hold("KeyD",65);
  assert.equal(zoey.x,debris);
  game.press("Space");
  hold(null,25);
  assert.equal(s.site.rock.x,debris);
  hold(null,90);
  assert.ok(s.site.covered);
  assert.equal(Skyway.chapterGuide(game.world),undefined);

  game.press("Digit1");
  hold("KeyD",180);
  assert.ok(rumi.x>=debris+36 && !s.site.clear);
  hold("KeyA",180);
  game.press("Digit2");
  hold("KeyD",320);
  assert.ok(rumi.x<debris && mira.x>=debris+36 && s.site.clear);
  assert.equal(Skyway.chapterGuide(game.world),undefined);

  game.press("Digit3");
  game.press("Space");
  hold("KeyD",500);
  assert.ok(s.site.guarding);
  game.press("Digit2");
  hold("KeyD",90);
  hold("Space",100);
  assert.ok(!s.site.powered && s.site.boards);
  hold("KeyD",390);
  hold("KeyE",60);
  assert.ok(s.site.targetReady && !s.site.opening);
  hold("KeyD",260);
  hold("Space",175);
  assert.equal(s.site.gate,1);
  for(const key of ["Digit2","Digit1","Digit3"]) {
    game.press(key);
    hold("KeyD",1300);
  }
  assert.ok(s.won && s.site.ready===3);
});

test("site layouts opt into independent debris lanes without Chapter 1 prompts",()=>{
  const level=Object.freeze({...Skyway.site,chapter:2});
  const messages=[];
  const a=construction(level,{toast:text=>messages.push(text)});
  const b=construction(level);
  const guide=()=>Skyway.chapterGuide(a.game.world);
  assert.equal(guide(),undefined);
  assert.equal(Skyway.chapterGuide(session({...level,chapter:undefined}).world),undefined);
  b.hold(null,210);
  const rock=b.s.site.rock;
  assert.ok(rock && rock.x===level.debris);
  const height=rock.y;
  a.game.pass(2);
  a.hold("Space",1);
  a.hold("KeyD",340);
  assert.ok(a.s.site.covered && !b.s.site.caught);
  assert.ok(!b.s.site.clear);
  assert.equal(a.s.story.line,null);
  assert.equal(guide(),undefined);
  a.game.pass(0);
  a.hold("KeyD",400);
  a.game.pass(1);
  a.hold("KeyD",400);
  assert.ok(a.s.site.clear && !b.s.site.clear);
  assert.equal(a.s.story.line,null);
  assert.equal(guide(),undefined);
  assert.deepEqual(messages,[]);
  a.game.start();
  assert.ok(!a.s.site.caught && !a.s.site.clear && !a.s.site.rock);
  assert.equal(b.s.site.rock,rock);
  assert.equal(rock.y,height);
  b.hold(null,1);
  assert.ok(rock.y>height);
});

test("two shield riders must dismount and cross the debris lane individually",()=>{
  const {game,s,hold}=construction();
  const {debris}=game.world.tower;
  game.pass(2);
  hold("KeyA",77);
  game.press("Space");
  assert.equal(game.world.passengers().length,2);
  hold("KeyD",500); // Carrying both riders, Zoey reaches cover on the second drop.
  assert.ok(s.site.covered && !s.site.clear);
  assert.ok(s.team.every(p=>p.x<=debris));
  game.pass(0);
  hold("KeyD",180);
  assert.equal(game.world.passengers().length,1);
  assert.ok(!s.site.clear);
  game.pass(1);
  hold("KeyD",180);
  assert.equal(game.world.passengers().length,0);
  assert.ok(s.site.clear);
});

test("scaffold warns before each drop, rejects front cover and allows safe retries",()=>{
  const {game,s,hold}=construction();
  const z=s.team[2];
  game.pass(2);
  hold("KeyD",140);
  assert.ok(s.site.dropIn>0 && s.site.dropIn<.85 && !s.site.rock);
  hold(null,80);
  assert.ok(s.site.rock && z.hp===3);
  hold(null,65);
  assert.ok(!s.site.caught && z.hp===2);
  hold(null,540);
  assert.equal(z.hp,3);
  hold("Space",290);
  assert.ok(game.site.covered());
  game.pass(0);
  hold("KeyD",350);
  assert.ok(!s.site.clear && s.team[0].x>258);
  game.pass(2);
  hold("KeyA",60);
  game.pass(1);
  hold("KeyD",300);
  assert.ok(!s.site.clear && s.team[1].x<222);
  game.pass(2);
  hold("KeyD",100);
  game.pass(1);
  hold("KeyD",240);
  assert.ok(s.site.clear && s.team[1].hp===3);
  game.pass(2);
  hold("KeyD",180);
  assert.ok(z.x>258);
});

test("site crossings depend on current positions and reset on a partial retry",()=>{
  const {game,s,hold}=construction();
  const {debris}=game.world.tower;
  const guide=()=>Skyway.chapterGuide(game.world);
  game.pass(2);
  game.press("Space");
  hold("KeyD",340);
  game.pass(0);
  hold("KeyD",400);
  assert.equal(guide().hero,1);
  hold("KeyA",180);
  game.pass(1);
  hold("KeyD",400);
  assert.ok(s.team[0].x<debris && s.team[1].x>=debris+36);
  assert.ok(s.site.covered && !s.site.clear);
  assert.equal(guide().hero,0);

  game.start();
  assert.ok(!s.site.clear && !s.site.caught && !s.overhead);
  assert.equal(guide().x,debris);
  game.pass(2);
  game.press("Space");
  hold("KeyD",130);
  assert.equal(s.team[2].x,debris);
  assert.ok(!s.site.covered);
  hold(null,180);
  assert.ok(s.site.covered);
});

test("horizontal bolts pass under overhead cover, require a front block and a shot",()=>{
  const {game,s,hold,cross}=construction();
  assert.ok(s.site.debrisActive && !s.site.emitterActive);
  cross();
  assert.ok(!s.site.debrisActive && s.site.emitterActive);
  const z=s.team[2];
  game.pass(2);
  hold("KeyD",490);
  assert.ok(!s.site.blocked && z.hp<3);
  game.pass(1);
  hold("Space",140);
  assert.ok(s.site.powered);
  game.pass(2);
  game.press("Space");
  hold("KeyE",300);
  assert.ok(z.dir===-1 && !s.site.blocked);
  hold("KeyE",300);
  assert.ok(game.site.guarding() && s.site.powered);
  game.pass(1);
  hold("Space",10);
  assert.ok(s.site.powered);
  hold(null,80);
  assert.ok(!s.site.powered && !s.site.bolt && !s.site.emitterActive);
});

test("boards require a close kick, the distant target opens the gate through a switch",()=>{
  const {game,s,hold,disable}=construction();
  disable();
  hold("KeyE",60);
  hold("KeyD",440);
  hold("Space",190);
  assert.ok(s.site.boards && !s.site.targetReady && s.site.gate===0);
  hold("KeyE",50);
  assert.ok(!s.site.boards && s.site.targetReady);
  game.pass(0);
  hold("KeyD",730);
  game.press("Space");
  hold("KeyD",125);
  assert.ok(s.team[0].x<947 && !s.site.boards && !s.site.powered);
  game.pass(1);
  hold("KeyD",280);
  hold("KeyE",50);
  assert.equal(s.site.gate,0);
  hold("Space",1);
  game.pass(2);
  hold(null,85);
  assert.ok(s.site.gate>0 && s.site.gate<1);
  hold("KeyD",940);
  assert.equal(s.site.gate,1);
  game.pass(0);
  hold("KeyD",400);
  assert.ok(!s.won && s.site.ready===2 && s.site.derpy!==null);
  hold("KeyA",450);
  assert.equal(s.site.ready,1);
  game.pass(1);
  hold("KeyD",400);
  game.pass(0);
  hold("KeyD",500);
  assert.ok(s.won && s.team.every(p=>p.hp===3));
  game.start();
  assert.ok(!s.won && !s.site.clear && s.site.powered && s.site.boards && !s.site.gate);
});

test("moving the firing screen moves the safe stop without moving the guarded shot",()=>{
  const level={...Skyway.site,screen:345};
  const {game,s,cross,hold}=construction(level);
  cross();
  assert.equal(game.world.siteLayout.screen,level.screen);
  assert.equal(s.team[1].x,level.screen+6-25);
  game.pass(2);
  game.press("Space");
  hold("KeyD",500);
  game.pass(1);
  hold("KeyD",100);
  assert.equal(s.team[1].x,level.guard-53);
  assert.equal(Skyway.chapterGuide(game.world).x,s.team[1].x);
});

test("the firing mark is exposed without Zoey and safe behind her front shield",()=>{
  const {game,s,hold,cross}=construction();
  cross();
  const mira=s.team[1];
  assert.equal(mira.x,310);
  game.pass(2);
  game.press("Space");
  hold("KeyD",500);
  game.pass(1);
  hold("KeyD",650);
  assert.equal(mira.x,382);
  assert.equal(mira.hp,3);
  game.pass(2);
  game.press("KeyE");
  game.pass(1);
  hold(null,320);
  assert.ok(mira.hp<3 && s.site.powered);
  game.pass(2);
  game.press("KeyE");
  game.pass(1);
  hold("Space",120);
  assert.ok(!s.site.powered);
});

function machinery(level=Skyway.machinery) {
  const game=session(level);
  const {state:s,tower}=game.world;
  const walk=(ticks,code="KeyD")=>{
    if(code) game.press(code);
    for(let i=0;i<ticks;i++) game.step();
    game.clearInput();
  };
  function cover() {
    game.pass(1);
    walk(110);
    walk(48,"KeyE");
    assert.ok(!s.site.boards);
    game.pass(2);
    walk(340);
    walk(300,"Space");
    assert.ok(s.site.covered);
  }
  function access() {
    cover();
    game.pass(0);
    walk(560);
    assert.ok(s.site.clear && !s.site.hoist);
  }
  function dock() {
    access();
    walk(120,"Space");
    assert.ok(s.site.lowering);
    game.pass(2);
    walk(240,null);
    assert.equal(s.site.hoist,1);
  }
  return {game,s,tower,walk,cover,access,dock};
}

test("the crane layout can require Mira and a separate gate target",()=>{
  const level={...Skyway.machinery,crossers:[1],gateTrigger:"target",target:958};
  const {game,s,walk,cover}=machinery(level);
  const guide=()=>Skyway.chapterGuide(game.world);
  cover();
  game.pass(0);
  walk(560);
  assert.ok(!s.site.clear);
  assert.equal(guide().hero,1);
  assert.match(game.site.hint(),/Mira/);
  game.pass(1);
  walk(250);
  assert.ok(s.site.clear);
  game.pass(0);
  walk(120,"Space");
  game.pass(2);
  walk(240,null);
  game.press("Space");
  walk(650);
  assert.ok(s.site.guarding);
  game.pass(1);
  walk(320);
  game.press("Space");
  game.clearInput();
  walk(140,null);
  assert.ok(!s.site.powered && !s.site.opening);
  assert.equal(guide().x,level.gate-49);
  walk(260);
  walk(100,"Space");
  assert.ok(s.site.opening);
});

test("lost crane cover stops Rumi in place and the lane clears only on landing",()=>{
  const {game,s,tower,walk,cover}=machinery();
  cover();
  const [rumi,mira]=s.team;
  game.pass(0);
  walk(265);
  const inside=rumi.x;
  assert.ok(inside>tower.debris && inside<tower.debris+36);
  game.pass(2);
  walk(48,"KeyA");
  assert.ok(s.site.caught && !s.site.covered);
  game.pass(0);
  walk(12);
  assert.equal(rumi.x,inside);
  assert.equal(Skyway.chapterGuide(game.world).x,tower.debris);

  game.pass(2);
  walk(48);
  assert.ok(s.site.covered);
  game.pass(0);
  game.press("Space");
  walk(50);
  assert.ok(rumi.x>=tower.debris+36 && !rumi.floor && !s.site.clear);
  walk(80,null);
  assert.ok(rumi.floor && s.site.clear && mira.x<tower.debris);
});

test("machinery rejects wrong-order attacks, jumps and lifts until the lane is protected",()=>{
  const {game,s,tower,walk}=machinery();
  const [rumi,mira,zoey]=s.team;
  walk(120);
  game.press("Space");
  walk(130);
  assert.ok(rumi.x<tower.boards && rumi.floor);
  game.pass(1);
  walk(160,"Space");
  assert.ok(s.site.boards && !s.site.debrisActive && !s.site.emitterActive);
  walk(120);
  walk(60,"KeyE");
  assert.ok(s.site.debrisActive);
  walk(450);
  assert.ok(mira.x<tower.debris);
  game.pass(0);
  game.press("Space");
  walk(200);
  assert.ok(rumi.x<tower.debris && !s.site.clear);
  game.pass(2);
  walk(420);
  assert.ok(!s.site.caught && zoey.hp<3);
  walk(300,"Space");
  assert.ok(s.site.covered);
  game.pass(1);
  walk(600);
  walk(220,"Space");
  assert.ok(s.site.powered && !s.site.clear && !s.site.hoist);
  game.pass(0);
  walk(550);
  game.pass(2);
  walk(290);
  assert.ok(zoey.x+Skyway.LIFT_WIDTH/2<game.world.ledges[0].x);
  assert.equal(s.site.hoist,0);
});

test("booth accepts early or stationary jumps and docks once without stranding anyone",()=>{
  for(const offset of [0,100]) {
    const {game,s,tower,walk,access}=machinery();
    access();
    const [rumi,mira,zoey]=s.team;
    if(offset) walk(offset,"KeyA");
    game.press("Space");
    walk(110,offset?"KeyD":null);
    assert.equal(rumi.floor,game.world.ledges[0]);
    assert.ok(s.site.hoist>0 && s.site.hoist<1);
    assert.ok(!s.site.debrisActive && !s.site.emitterActive);
    game.pass(1);
    walk(100);
    assert.ok(mira.x<tower.crane.left && zoey.x===tower.debris);
    assert.equal(game.world.decks[0].w,tower.crane.left);
    walk(150,null);
    assert.equal(game.world.decks[0].w,tower.width);
    assert.ok(s.site.emitterActive);
    game.pass(0);
    walk(70,"KeyE");
    assert.equal(rumi.floor,game.world.decks[0]);
    walk(125,"Space");
    assert.ok(!s.site.lowering && s.site.hoist===1);
    walk(250,"KeyA");
    assert.ok(rumi.floor && rumi.x<tower.debris);
  }
});

test("machinery retries, preserves switches and shots in flight, and needs the whole team",()=>{
  const {game,s,tower,walk,dock}=machinery();
  dock();
  const [rumi,mira,zoey]=s.team;
  walk(570);
  assert.ok(s.overhead && !s.site.guarding && zoey.hp<3);
  game.press("Space");
  walk(310,"KeyE");
  assert.ok(!s.site.guarding);
  walk(300,"KeyE");
  assert.ok(s.site.guarding);
  game.pass(1);
  walk(390);
  assert.ok(mira.x<tower.crane.screen);
  walk(200,"Space");
  assert.ok(s.site.powered);
  walk(120);
  assert.ok(mira.x>tower.crane.left && mira.x<zoey.x);
  walk(2,"Space");
  game.pass(0);
  walk(80,null);
  assert.ok(!s.site.powered && s.site.gate>0 && s.site.gate<1);
  walk(70,"KeyE");
  walk(650);
  assert.equal(s.site.gate,1);
  assert.ok(rumi.x>=tower.exitX && s.site.ready===1);
  game.pass(1);
  walk(600);
  walk(750,"KeyA");
  assert.equal(s.site.ready,1);
  game.pass(2);
  walk(550);
  assert.ok(!s.won && s.site.ready===2);
  game.pass(1);
  walk(800);
  assert.ok(s.won && s.site.ready===3);
  game.start();
  assert.ok(!s.won && s.site.boards && !s.site.hoist && s.site.powered && !s.site.gate);
  assert.equal(game.world.decks[0].w,tower.crane.left);
});

test("restarting mid-lower restores the local checkpoint and retained rooftop tally",()=>{
  const {game,s,walk,access}=machinery();
  game.start({notes:[{taken:true},{taken:false}],active:0});
  access();
  walk(120,"Space");
  assert.ok(s.site.lowering);
  game.start();
  assert.ok(!s.site.lowering && !s.site.hoist && !s.site.caught && !s.overhead);
  assert.ok(s.notes.length===2 && s.notes[0].taken && !s.notes[1].taken);
  access();
  walk(125,"Space");
  walk(60,"KeyE");
  walk(150,null);
  assert.ok(s.site.hoist===1 && s.team[0].floor===game.world.decks[0]);
});

test("a missed booth approach and depleted hearts leave the crane route usable",()=>{
  const {game,s,walk,access}=machinery();
  access();
  const [rumi,,zoey]=s.team;
  walk(126,"KeyA");
  walk(125,"Space");
  assert.equal(rumi.floor,game.world.decks[0]);
  assert.ok(!s.site.hoist && s.site.clear);
  walk(200);
  walk(330,"Space");
  game.pass(2);
  walk(370);
  let tookDamage=false;
  for(let n=0;n<950;n++) {
    game.step();
    if(zoey.hp<3) tookDamage=true;
    if(tookDamage && zoey.hp===3) break;
  }
  assert.ok(tookDamage && zoey.hp===3 && s.site.hoist===1 && !s.site.boards);
  game.press("Space");
  walk(320);
  assert.ok(s.site.guarding);
  game.pass(1);
  walk(580);
  walk(180,"Space");
  assert.ok(s.site.gate===1);
});

function garden(level=Skyway.garden,hooks) {
  const game=session(level,hooks);
  const {state:s,tower}=game.world;
  const advance=n=>{for(let i=0;i<n;i++) game.step()};
  function walk(x) {
    const p=s.team[s.active];
    game.press(p.x<x?"KeyD":"KeyA");
    let budget=700;
    while(Math.abs(p.x-x)>.6 && !s.won && budget-->0) game.step();
    game.clearInput();
    assert.ok(budget>0);
  }
  return {game,s,tower,advance,walk};
}

test("any pair of hunters can offer ramyeon and retrieve the crystal, including mid-retreat input",()=>{
  for(let giver=0;giver<3;giver++) for(let collector=0;collector<3;collector++) {
    const {game,s,tower,advance,walk}=garden();
    game.pass(giver);
    walk(tower.bowl);
    assert.equal(s.garden.phase,"retreat");
    game.press("ArrowUp");
    game.pass((giver+1)%3);
    advance(160);
    assert.equal(s.garden.phase,"snack");
    game.pass(collector);
    advance(250);
    assert.equal(s.garden.phase,"loose");
    walk(tower.drop);
    assert.equal(s.garden.collector,collector);
    assert.equal(s.garden.phase,"recovered");
    walk(tower.bowl);
    game.press("KeyW");
    advance(650);
    assert.equal(s.garden.phase,"recovered");
    assert.ok(s.garden.pulse && !s.locks.length && !s.patrols.length);
    for(let i=0;i<3;i++) {
      game.pass(i);
      walk(480);
      if(!i) {
        walk(330);
        assert.equal(s.garden.ready,0);
        walk(480);
      }
    }
    assert.ok(s.won && s.garden.ready===3);
  }
});

test("Derpy waits indefinitely, ignores repeated offers and never steals the loose crystal",()=>{
  const {game,s,advance,walk}=garden();
  game.press("ArrowUp");
  walk(507);
  advance(1800);
  assert.ok(!s.won && !s.garden.offered && s.garden.phase==="wait");
  walk(126);
  walk(230);
  assert.ok(game.garden.canOffer());
  for(let i=0;i<480;i++) {
    game.press("KeyW");
    game.step();
  }
  assert.equal(s.garden.phase,"loose");
  advance(2400);
  assert.ok(!game.garden.canOffer() && s.garden.phase==="loose");
  walk(325);
  assert.equal(s.garden.phase,"recovered");
});

test("garden restart restores rooftop notes and resets local exploration and the encounter",()=>{
  const {game,s,walk,advance}=garden();
  game.start({active:0,overhead:true,notes:[{taken:true},{taken:false}]});
  assert.ok(s.overhead);
  advance(30);
  assert.equal(s.notes.filter(n=>n.taken).length,1);
  walk(25);
  game.press("Space");
  advance(130);
  assert.equal(s.notes.filter(n=>n.taken).length,2);
  walk(215);
  game.press("KeyW");
  advance(150);
  assert.equal(s.garden.phase,"snack");
  game.start();
  assert.equal(s.garden.phase,"watch");
  assert.equal(s.notes.length,3);
  assert.equal(s.notes.filter(n=>n.taken).length,1);
  assert.ok(!s.garden.offered && !s.story.line && !s.overhead);
});

function clearing() {
  const sounds=[];
  const run=garden(Skyway.harmony,{tune:pitches=>sounds.push(pitches.join())});
  function activate(order=[0,1,2]) {
    const {game,s,walk,tower}=run;
    order.forEach((id,i)=>{
      game.pass(id);
      if(i<2) walk(tower.circles[i]);
      else {
        game.press("KeyD");
        for(let j=0;j<600 && !game.harmony.busy();j++) game.step();
      }
      assert.equal(s.harmony.ready,i+1);
    });
    assert.ok(game.harmony.busy());
    assert.deepEqual([...s.harmony.owners],order);
    assert.equal(s.keys.size,0);
  }
  return {...run,activate,sounds};
}

test("Harmony counts distinct grounded hunters and releases empty circles immediately",()=>{
  const {game,s,advance,walk,tower,sounds}=clearing();
  const [a,b,c]=tower.circles;
  for(const x of [a,b,c]) {
    walk(x);
    assert.equal(s.harmony.ready,1);
    assert.equal(s.harmony.owners[tower.circles.indexOf(x)],0);
  }
  game.press("Space");
  advance(1);
  assert.equal(s.harmony.ready,0);
  advance(140);
  game.pass(1);
  walk(c);
  game.pass(2);
  walk(c);
  assert.equal(s.harmony.ready,1);
  game.press("Space");
  assert.equal(game.world.passengers().length,2);
  walk(b);
  assert.deepEqual([...s.harmony.owners],[-1,2,-1]);
  game.press("Space");
  walk(a);
  advance(1200);
  assert.equal(s.harmony.ready,2);
  assert.equal(s.harmony.since,null);
  assert.equal(s.harmony.fragments,0);
  assert.ok(sounds.includes("523,1047") && sounds.includes("392,330"));
});

test("all six placements restore once, play three voices and allow backtracking during dialogue",()=>{
  for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]) {
    const {game,s,activate,sounds,advance,walk}=clearing();
    activate(order);
    game.pass(order[0]);
    game.press("KeyA");
    advance(330);
    assert.equal(s.active,order[2]);
    assert.equal(s.harmony.fragments,0);
    assert.equal(s.keys.size,0);
    advance(12);
    assert.equal(s.harmony.fragments,1);
    assert.ok(!game.harmony.busy());
    advance(217);
    assert.equal(s.story.line.speaker,0);
    game.pass(order[0]);
    walk(30);
    assert.equal(s.active,order[0]);
    advance(200);
    assert.equal(s.story.line.speaker,2);
    advance(346);
    assert.equal(s.story.line.speaker,1);
    walk(182);
    advance(2000);
    assert.ok(s.harmony.ripple && !s.story.line && !s.won);
    assert.equal(s.portal.phase,"gather");
    assert.equal(s.harmony.fragments,1);
    for(const chord of ["392,440,523","494,523,659","587,698,784","784,1047,1318,1568"])
      assert.equal(sounds.filter(p=>p===chord).length,1);
  }
});

test("an interrupted Harmony can be retried and the pickup checkpoint keeps the restored garden",()=>{
  const {game,s,activate,sounds,advance}=clearing();
  game.start({active:2,overhead:true,garden:{collector:1},notes:[{taken:true},{taken:false}]});
  assert.ok(s.overhead && s.active===2);
  activate();
  advance(225);
  game.start();
  assert.equal(s.harmony.since,null);
  assert.equal(s.harmony.ready,0);
  assert.equal(s.harmony.fragments,0);
  activate();
  advance(340);
  game.start();
  assert.ok(s.harmony.ripple && s.harmony.fragments===1 && !game.harmony.busy());
  assert.equal(s.harmony.collector,1);
  assert.deepEqual(Array.from(s.notes,n=>n.taken),[true,false]);
  advance(2000);
  assert.equal(sounds.filter(p=>p==="784,1047,1318,1568").length,1);
  assert.ok(!s.story.line && !s.won);
  assert.equal(clearing().s.harmony.fragments,0);
});

test("the portal reacts once, waits for the fragment and for all three hunters, and releases leavers",()=>{
  let wins=0;
  const cues=[];
  const {game,s,advance,walk}=garden(Skyway.portal,{onWin:()=>wins++,tune:pitches=>cues.push(pitches.join())});
  assert.equal(s.harmony.fragments,1);
  const phases=[],lines=[];
  for(let tick=0;tick<1400;tick++) {
    game.step();
    const phase=s.portal.phase,line=s.story.line;
    if(phases.at(-1)!==phase) phases.push(phase);
    if(line && lines.at(-1)!==line.speaker) lines.push(line.speaker);
  }
  assert.deepEqual(phases,["ripple","opening","look","jump","gone","gather"]);
  assert.deepEqual(lines,[1,2,0]);
  assert.deepEqual(cues,["196,294,392,587","523,784,1047","1047,659,392"]);
  walk(450);
  game.pass(1);
  walk(475);
  assert.equal(s.portal.ready,2);
  game.pass(0);
  walk(361);
  assert.equal(s.portal.ready,1);
  game.pass(2);
  walk(503);
  advance(2000);
  assert.ok(!s.won && !s.story.line && s.team.every(p=>!p.safe));
  game.pass(0);
  s.harmony.fragments=0;
  walk(441);
  assert.equal(s.portal.ready,3);
  assert.equal(wins,0);
  s.harmony.fragments=1;
  advance(1000);
  assert.ok(s.won && !s.keys.size && s.harmony.fragments===1);
  assert.equal(wins,1);
});

test("a shield carrying both riders reaches the portal early without cutting off Derpy or dialogue",()=>{
  const {game,s,walk,advance}=garden(Skyway.portal);
  walk(260);
  game.pass(2);
  walk(245);
  game.press("Space");
  assert.equal(game.world.passengers().length,2);
  walk(490);
  assert.equal(s.portal.ready,3);
  advance(450);
  assert.ok(!s.won && s.story.line);
  advance(550);
  assert.ok(s.won && s.team.every(p=>!p.safe));
  game.start();
  assert.ok(!s.won && !s.overhead && s.harmony.fragments===1);
  assert.equal(s.portal.phase,"gather");
  advance(1600);
  assert.ok(!s.story.line && !s.won && !s.portal.ready);
});

test("the ripple keeps the team in place and a portal restart keeps the fragment, notes and crystal carrier",()=>{
  const {game,s,activate,advance}=clearing();
  game.start({active:0,garden:{collector:2},notes:[{taken:true},{taken:false},{taken:true}]});
  activate();
  const team=s.team,positions=team.map(p=>p.x);
  advance(1660);
  assert.equal(s.portal.phase,"ripple");
  assert.equal(s.team,team);
  assert.deepEqual(team.map(p=>p.x),positions);
  advance(380);
  assert.equal(s.portal.phase,"look");
  game.start();
  assert.equal(s.portal.phase,"ripple");
  advance(1400);
  assert.equal(s.portal.phase,"gather");
  game.start();
  assert.equal(s.portal.phase,"gather");
  assert.ok(!s.story.line && s.harmony.fragments===1 && s.harmony.collector===2);
  assert.deepEqual(Array.from(s.notes,n=>n.taken),[true,false,true]);
});

test("the rooftop guide follows takeoff, the switch and individual arrivals",()=>{
  const {game,walk,jumpRight,advance}=terrace();
  const guide=()=>Skyway.chapterGuide(game.world);
  assert.equal(guide().icon,"jump");
  assert.ok(!guide().key);
  walk(512);
  assert.equal(guide().key,"Space");
  jumpRight();
  assert.equal(guide().x,Skyway.rooftops.gap.control);
  walk(652);
  assert.equal(guide(),undefined);
  advance(155);
  walk(909);
  assert.deepEqual([...guide().arrived],[true,false,false]);
  walk(860);
  assert.deepEqual([...guide().arrived],[false,false,false]);
  game.start();
  assert.equal(guide().icon,"jump");
  assert.equal(Skyway.chapterGuide(session().world),undefined);
});

test("both barricades show the kick key only in reach and facing the boards",()=>{
  for(const site of [Skyway.site,Skyway.machinery]) {
    const {game,disable,hold,walk}=site.crane?machinery():construction();
    const guide=()=>Skyway.chapterGuide(game.world);
    if(disable) {
      assert.equal(guide().icon,"shield");
      disable();
    }
    const move=(key,ticks)=>hold?hold(key,ticks):walk(ticks,key);
    assert.equal(guide().hero,1);
    assert.equal(guide().icon,"kick");
    assert.ok(!guide().key);
    game.pass(1);
    move("KeyD",400);
    assert.equal(guide().key,"KeyE");
    move("KeyA",1);
    assert.ok(!guide().key);
    move("KeyD",2);
    move("KeyE",60);
    assert.equal(guide().icon,site.crane?"shield":"pulse");
  }
});

test("the booth jump cue clears while docking and returns to the first task on restart",()=>{
  const {game,access,walk}=machinery();
  const guide=()=>Skyway.chapterGuide(game.world);
  access();
  assert.equal(guide().hero,0);
  assert.equal(guide().key,"Space");
  walk(120,"Space");
  assert.equal(guide(),undefined);
  walk(240,null);
  assert.equal(guide().hero,2);
  game.start();
  assert.equal(guide().icon,"kick");
});
