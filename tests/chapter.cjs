"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const url="file://"+process.cwd()+"/index.html";

// Run the whole chapter with ordinary keyboard inputs. Only the frame clock is accelerated.
async function chapter(page) {
  await page.goto(url);
  await page.getByRole("button",{name:"Story Mode"}).click();
  await page.getByRole("button",{name:"New Game · Save 1"}).click();
  let ticks=0;
  const key=k=>page.keyboard.press(k);
  const label=id=>page.innerText("#"+id);
  async function play(n,...keys) {
    for(const k of keys) await page.keyboard.down(k);
    const data=await page.evaluate(n=>{
      const {step,render}=Skyway.app;
      let elapsed=0;
      for(;elapsed<n && !Skyway.app.menus.mode;elapsed++) step();
      render();
      const {state:s}=Skyway.app.simulation.world;
      return {elapsed,active:s.active,hp:s.team.map(p=>p.hp),notes:s.notes.filter(n=>n.taken).length,
        fragments:s.harmony?.fragments,phase:s.portal?.phase,ready:s.portal?.ready,
        won:s.won,collector:s.harmony?.collector,site:s.site,bridge:s.bridge?.progress};
    },n);
    for(const k of keys) await page.keyboard.up(k);
    ticks+=data.elapsed;
    return data;
  }
  async function enter(label,notes) {
    assert.equal(await page.innerText("#actions .primary"),label);
    await key("Enter");
    const s=await play(1);
    assert.deepEqual(s.hp,[3,3,3]);
    assert.equal(s.notes,notes);
    assert.equal(s.active,2);
    assert.ok(!s.won);
  }
  async function shot(name) {
    if(process.env.PORTAL_PREVIEW) await page.screenshot({path:"/private/tmp/portal-"+name+".png"});
  }

  assert.equal(await label("place"),"A quiet evening");
  assert.equal((await play(3400)).bridge,0);
  await play(50,"3","d");
  assert.equal((await play(1)).active,2);
  await play(191,"1","d");
  assert.equal((await play(125,"Space")).notes,2);
  await play(63,"e");
  await play(270,"d");
  await play(36,"d","Space");
  assert.equal((await play(150)).bridge,0);
  await play(60,"d");
  assert.equal(await page.locator('footer [data-key="Space"].suggested').count(),1);
  assert.equal((await play(500,"d","Space")).bridge,1);
  assert.equal(await page.locator(".hero.arrived").count(),1);
  assert.equal(await page.locator(".hero.suggested").count(),2);
  await play(965,"2","d");
  await play(980,"3","d");

  await enter("Enter site",2);
  await play(140,"d");
  assert.equal((await play(145)).hp[2],2);
  await key("r");
  await key("Enter");
  const retry=await play(1);
  assert.ok(retry.notes===2 && retry.hp[2]===3 && retry.site.powered);
  await play(126,"3","d");
  await play(240,"Space");
  await play(400,"1","d");
  await play(400,"2","d");
  await play(253,"3","Space","d");
  await play(240);
  await play(90,"2","d");
  await play(100,"Space");
  await play(390,"d");
  await play(60,"e");
  await play(260,"d");
  await play(175,"Space");
  for(const k of ["2","1","3"]) await play(1000,k,"d");

  await enter("To the crane",2);
  assert.ok((await play(90,"2","Space")).site.boards);
  await play(100,"d");
  await play(55,"e");
  await play(550,"3","Space","d");
  await play(600,"1","d");
  await play(175,"Space");
  await play(160,"3","Space");
  await play(650,"d");
  await play(590,"2","d");
  await play(107,"Space");
  await play(560,"d");
  await play(90,"1","e");
  await play(650,"d");
  await play(520,"3","d");

  await enter("Enter garden",2);
  await play(114,"1","a");
  assert.equal((await play(135,"Space")).notes,3);
  await play(210,"d");
  await play(455,"w");
  await play(265,"2","d");
  for(const k of ["1","2","3"]) await play(540,k,"d");
  await play(600);
  await enter("Enter clearing",3);
  await play(73,"1","d");
  await play(240,"2","d");
  await play(410,"3","d");
  const restored=await play(1600);
  assert.equal(restored.fragments,1);
  assert.equal(restored.collector,1);
  assert.equal(restored.phase,"ripple");
  await play(280);
  await shot("opening");
  assert.equal((await play(131)).phase,"look");
  await shot("look");
  assert.equal((await play(117)).phase,"jump");
  await shot("jump");
  await play(138);
  assert.match(await label("speech"),/kidding/);
  await shot("dialogue");
  await play(268);
  assert.match(await label("speech"),/DERPY!/);
  await play(175);
  assert.match(await label("speech"),/Together/);
  assert.equal((await play(240)).phase,"gather");
  assert.equal((await play(80,"d")).ready,1);
  assert.equal(await page.locator(".hero.selected.arrived").count(),1);
  assert.equal((await play(90,"a")).ready,0);
  assert.equal(await page.locator(".hero.arrived, .hero.suggested").count(),0);
  await play(300,"1","d");
  assert.equal((await play(200,"2","d")).ready,2);
  const end=await play(170,"3","d");
  assert.ok(end.won && end.ready===3 && end.notes===3 && end.fragments===1);
  assert.equal(await label("modalTitle"),"Chapter complete!");
  assert.match(await label("eyebrow"),/Trouble Above Seoul/i);
  assert.match(await label("copy"),/First Honmoon fragment recovered/);
  assert.match(await label("copy"),/Gold notes · 3 \/ 3/);
  assert.match(await label("copy"),/Hunters safe · 3 \/ 3/);
  assert.match(await label("copy"),/The Midnight Subway/);
  assert.match(await label("copy"),/Not yet available/);
  console.log("Chapter play time with scripted inputs:",Math.round(ticks/120),"seconds");
  await shot("complete");
  await key("Enter");
  await page.waitForFunction(()=>document.getElementById("place").textContent==="A quiet evening");
  assert.equal((await play(1)).notes,0);
  // A replay does not replace a completed save. Scene 06 ends at the ripple.
  await page.goto(url);
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  assert.equal(await page.locator(".scene:enabled").count(),7);
  assert.equal(await page.locator(".scene.current").count(),0);
  await page.getByRole("button",{name:"Replay Restoring harmony"}).click();
  assert.equal((await play(73,"1","d")).notes,3);
  await play(240,"2","d");
  await play(410,"3","d");
  await play(1600);
  assert.equal(await page.isVisible(".sceneGrid"),true);
  await page.getByRole("button",{name:"Replay The mysterious portal"}).click();
  const replay=await play(1);
  assert.equal(replay.phase,"ripple");
  assert.equal(replay.collector,1);
  assert.equal(replay.notes,3);
}

async function phone(page) {
  await page.goto(url+"?portal");
  const tick=n=>page.evaluate(n=>{
    for(let i=0;i<n && !Skyway.app.menus.mode;i++) Skyway.app.step();
    Skyway.app.render();
    return Skyway.app.simulation.world.state.portal.phase;
  },n);
  assert.equal(await tick(1),"ripple");
  await page.tap("#pauseBtn");
  await page.keyboard.press("Shift+Digit7");
  assert.equal(await tick(400),"look");
  if(process.env.PORTAL_PREVIEW) await page.screenshot({path:"/private/tmp/portal-phone.png"});
  await tick(1000);
  const session=await page.context().newCDPSession(page);
  for(const i of [2,0,1]) {
    await page.locator(".hero").nth(i).tap();
    const r=await page.locator('.touch [data-key="ArrowRight"]').boundingBox();
    await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});
    await tick(430);
    await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }
  assert.match(await page.innerText("#copy"),/Gold notes · 0/);
  assert.match(await page.innerText("#copy"),/Hunters safe · 3 \/ 3/);
  if(process.env.PORTAL_PREVIEW) await page.screenshot({path:"/private/tmp/portal-mobile-end.png"});
  await page.getByRole("button",{name:"Play Seoul Skyway"}).tap();
  await page.waitForFunction(()=>document.getElementById("place").textContent.includes("Lantern Market"));
}

async function run() {
  const browser=await chromium.launch();
  try {
    const errors=[];
    for(const [route,options] of [[chapter,{viewport:{width:1160,height:750}}],
      [phone,{viewport:{width:568,height:320},isMobile:true,hasTouch:true}]]) {
      const page=await browser.newPage(options);
      page.setDefaultTimeout(6000);
      page.on("pageerror",e=>errors.push(e));
      await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}});
      await route(page);
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log("Full chapter, portal, tally, replay, shortcut and mobile exit passed.");
  } finally {await browser.close()}
}
run();
