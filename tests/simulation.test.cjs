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
