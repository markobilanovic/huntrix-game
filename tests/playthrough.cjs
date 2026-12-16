// Run from the project directory with Playwright and Chromium installed.
// Drive normal game inputs with simulated time so timing is independent of frame rate.
const assert = require("node:assert/strict");

async function run() {
  const {chromium}=require("playwright");
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    await page.goto("file://"+process.cwd()+"/index.html?skyway");
    assert.equal(await page.locator("#end").count(),0);
    assert.equal(await page.locator('[data-key="KeyV"]').count(),0);
    await page.getByRole("button",{name:"Enter fullscreen",exact:true}).click();
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.getByRole("button",{name:"Exit fullscreen",exact:true}).click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    // Exercise real keyboard events before taking control of the simulation clock.
    await page.keyboard.press("2");
    await page.keyboard.down("d");
    await page.keyboard.down("Space");
    assert.equal(await page.evaluate(()=>{
      const {active,keys}=Skyway.app.simulation.world.state;
      return active===1 && keys.has("KeyD") && keys.has("Space");
    }),true);
    await page.keyboard.press("p");
    await page.keyboard.up("Space");
    await page.keyboard.up("d");
    assert.equal(await page.evaluate(()=>{
      const {menus,simulation}=Skyway.app;
      return menus.mode==="pause" && simulation.world.state.keys.size===0;
    }),true);
    await page.keyboard.press("Escape");
    await page.waitForFunction(()=>!Skyway.app.menus.mode);
    const results=await page.evaluate(playthrough);
    if(errors.length) throw errors[0];
    console.table(results);
  } finally {
    await browser.close();
  }
}
if(require.main===module) run();

module.exports=playthrough;
function playthrough() {
  const {app, LIFT_HEIGHT} = Skyway;
  const {simulation, step, menus, render} = app;
  const {start, press, world, combat} = simulation;
  const {ledges, state, decks, summit, currentLock, riding, passengers} = world;
  const {keys} = state;
  const {enemyHit} = combat;
  const dialog = document.querySelector("dialog");

  const on=()=>state.team[state.active];
  function verify(ok,msg) {
    if(!ok) throw Error(msg+" "+JSON.stringify({active:state.active,team:state.team.map(p=>[p.x,p.y,p.hp,p.deck]),
      lock:currentLock()?.x,mode:menus.mode}));
  }
  function advance(n=1) {
    for(let i=0;i<n;i++) step();
  }
  function tap(code) {
    press(code);
    keys.delete(code);
  }
  function pick(i) {
    tap("Digit"+(i+1));
    verify(state.active===i,"switch to "+i);
  }
  function walk(x) {
    const p=on(),key=p.x<x?"KeyD":"KeyA";
    press(key);
    let ttl=1500;
    while(Math.abs(p.x-x)>.6 && !p.safe && ttl-->0) advance();
    keys.delete(key);
    verify(ttl>0 && p===on(),"walk to "+x);
  }
  function settle() {
    let ttl=300;
    while(!on().floor && ttl-->0) advance();
    verify(ttl>0,"landing");
  }
  function fly(x) {
    const p=on(),dir=p.x<x?"KeyD":"KeyA";
    tap("Space");
    let frame=0;
    while(!p.floor && frame++<240) {
      if(Math.abs(p.x-x)>.6) keys.add(dir);
      else keys.delete(dir);
      advance();
    }
    keys.delete(dir);
    verify(p===on() && p.floor && Math.abs(p.x-x)<2,"jump to "+x);
  }
  function smash() {
    const lock=currentLock();
    verify(state.active===1 && lock,"Mira at seal");
    tap("KeyE");advance(15);render();advance(25);
    verify(lock.open,"kick breaks seal");
  }
  function positions() {
    return state.team.map(p=>[p.x,p.y,p.deck].join(","));
  }
  function ride(x,to,code="ArrowUp") {
    walk(x);
    const p=on(),old=positions(),startY=p.y;
    tap(code);advance(60);render();
    verify(p.ride && p.y!==startY && p.y!==decks[to].y,"animated lift");
    tap("Tab");verify(p===on(),"no switching mid-ride");
    advance(300);render();
    verify(p.floor===decks[to] && p.deck===to && p.y===decks[to].y,"arrival on "+to);
    verify(positions().every((s,i)=>i===state.active || s===old[i]),"lift carries only one hunter");
  }
  function shootTo(x) {
    press("Space");walk(x);keys.delete("Space");
  }

  start();
  for(let i=0;i<7;i++) fly(114);
  const button=code=>document.querySelector('.touch [data-key="'+code+'"]');
  const labels=()=>[button("Space"),button("KeyE")].map(b=>b.textContent).join("/");
  verify(labels()==="Jump/Drop" && button("KeyE").disabled,"Rumi controls");
  tap("Space");advance(48);
  const ascent=on().vy;
  tap("Space");tap("KeyE");
  verify(on().vy===ascent && button("KeyE").disabled,"no second jump");
  advance(35);
  const descent=on().vy;
  tap("Space");tap("KeyE");
  verify(descent>0 && descent===on().vy,"no jump while falling");
  settle();
  fly(175);
  verify(on().floor===ledges[0] && !button("KeyE").disabled,"land on balcony");
  tap("KeyE");settle();
  verify(on().floor===decks[0],"drop to lower route");
  walk(114);
  tap("Tab");
  verify(state.active===1 && labels()==="Fire/Kick","manual cycle and Mira controls");
  press("Space");advance(56);
  verify(state.shots.filter(s=>!s.source).length===2 && on().floor,"hold to fire without jumping");
  pick(2);
  verify(!keys.has("Space") && labels()==="Raise/Turn","switch releases held action");
  verify(on().shield && !state.overhead,"Zoey starts with a front shield");
  const z=on();
  pick(1);
  const bolt=(x,y,vx,vy)=>enemyHit({x,y,vx,vy},on());
  verify(bolt(z.x+18,z.y-20,-1,0),"parked front guard");
  verify(!bolt(z.x-18,z.y-20,1,0),"rear exposed");
  pick(2);tap("KeyE");
  verify(on().x===39 && on().dir===-1 && on().shield,"turn in place");
  verify(bolt(z.x-18,z.y-20,1,0),"guard faces left");
  tap("Space");
  verify(labels()==="Front/Turn" && state.overhead && !z.shield && bolt(z.x,z.y-45,0,1),"overhead guard");
  verify(!bolt(z.x+18,z.y-20,-1,0),"sides exposed");
  tap("Space");
  verify(!state.overhead && z.shield,"return to front");
  walk(95);tap("Space");
  verify(passengers().length===2,"Zoey scoops up both teammates");
  walk(235);walk(160);
  verify(passengers().length===2 && state.team.slice(0,2).every(p=>Math.abs(p.x-z.x)<32),"two riders");
  tap("Space");
  verify(z.shield && !state.overhead && state.team[0].floor===ledges[0] && state.team[1].floor===decks[0],"set down on solid surfaces");
  tap("Space");
  pick(1);tap("Space");advance(10);
  verify(riding(on()) && !on().shield && state.shots.some(s=>!s.source),"Mira fires from shield without jumping");
  walk(221);settle();
  verify(on().floor===ledges[0],"Mira steps from shield onto balcony");

  start();
  walk(264);advance(430);
  verify(on().hp<3,"demon damage");
  for(let n=0;n<1800 && state.fighting;n++) advance();
  verify(state.active===0 && on().hp===3 && !state.fighting,"knockout keeps selection");
  start();pick(1);
  const demon=state.patrols[0];
  tap("KeyE");advance(45);
  verify(demon.hp===demon.max,"kick has limited reach");
  demon.left=demon.right=on().x+24;demon.base=on().y-24;
  tap("KeyE");advance(15);
  verify(!demon.hp && !state.shots.length,"melee hit");

  function intercept() {
    const lock=currentLock();
    verify(state.active===0 && lock.guardian && !lock.guardian.armored,"guardian ready");
    // Jump anywhere along the flight path when the target is coming close.
    let ttl=900;
    while(lock.guardian && ttl-->0) {
      if(on().floor && Math.abs(lock.guardian.x-on().x)<24) tap("Space");
      advance();
    }
    settle();
    verify(!lock.guardian && !lock.open,"Rumi breaks the tether, not the seal");
  }
  function tryKick() {
    const lock=currentLock();
    tap("KeyE");advance(42);
    verify(!lock.open,"seal still protected or out of reach");
  }

  // Full tower using normal inputs. Moving guardians, not landing triggers.
  start();
  const parked=positions();
  pick(1);shootTo(891);tryKick();
  verify(!state.patrols[0].hp && !state.patrols[1].hp && state.locks[0].guardian,"fire clears demons only");
  pick(2);walk(897);press("KeyD");advance(80);keys.delete("KeyD");
  verify(on().x<=897 && !state.locks[0].open && positions()[0]===parked[0],"no bypass without Rumi");
  pick(0);fly(174);walk(229);fly(286);walk(312);
  verify(state.notes[0].taken && !state.locks[0].open && state.locks[0].guardian,"optional note and balcony");
  walk(350);fly(411);walk(660);settle();
  for(let i=0;i<4;i++) fly(660);
  verify(state.locks[0].guardian,"high guardian needs Zoey");
  walk(523);
  pick(2);walk(531);tap("Space");walk(663);
  verify(riding(state.team[0]),"carry Rumi toward the flight path");
  render();pick(0);intercept();
  pick(2);tap("Space");
  pick(1);smash();ride(1000,1,"ArrowUp");
  ride(1000,0,"ArrowDown");ride(1000,1);
  shootTo(596);tryKick();walk(792);
  pick(2);walk(751);tap("Space");ride(1000,1);
  verify(!!state.overhead && state.overhead.y===on().y-LIFT_HEIGHT && state.overhead.deck===1,"preserve overhead on lift");
  tap("Space");walk(805);tap("Space");walk(602);
  pick(1);walk(588);tryKick();
  verify(state.locks[1].guardian,"even a raised kick needs Rumi");
  pick(0);ride(1000,1);walk(836);intercept();
  pick(2);tap("Space");
  pick(1);tryKick();
  pick(2);tap("Space");
  pick(1);smash();
  pick(2);tap("Space");
  pick(1);walk(450);settle();
  verify(state.notes[1].taken && state.team[0].deck===1 && state.team[2].deck===1,"note leaves team in place");
  ride(80,2);shootTo(996);ride(1000,3);
  shootTo(790);
  pick(0);ride(80,2);walk(102);
  for(const ledge of ledges.filter(f=>f.deck===2)) {
    fly(ledge.x+18);
    verify(on().floor===ledge,"spire climb");
    walk(ledge.x+57);
  }
  fly(948);advance(45);
  verify(on().floor===summit && state.cameraY<10,"single jumps reach summit");
  walk(755);fly(755);
  verify(state.locks[2].guardian.armored,"Rumi alone cannot break cyan armor");
  pick(2);ride(80,2);ride(1000,3);
  verify(on().shield && !state.overhead,"front guard survives lift");
  walk(875);
  let ticks=700;
  while(state.locks[2].guardian.armored && ticks-->0) advance();
  verify(ticks>0 && state.locks[2].guardian,"Zoey reflects the attack to break the armor");
  pick(0);walk(750);settle();intercept();
  pick(1);shootTo(357);smash();shootTo(60);
  verify(on().safe && !menus.mode,"manual portal entry");
  pick(2);walk(60);
  verify(on().safe && !menus.mode,"wait for last hunter");
  pick(0);walk(60);
  verify(state.team.every(p=>p.safe) && menus.mode==="won","whole team escaped");
  verify(state.locks.every(l=>l.open && !l.guardian),"all guardian puzzles solved");
  const result={floors:decks.length,seals:state.locks.length,escaped:state.team.filter(p=>p.safe).length};
  dialog.querySelector(".primary").click();
  verify(!menus.mode && state.active===0 && !state.notes.some(n=>n.taken) && state.team.every(p=>p.deck===0),"replay resets");
  verify(state.team[2].shield && state.locks.every(l=>l.guardian) && state.locks[2].guardian.armored,"shield and guardians reset");
  return result;
}
