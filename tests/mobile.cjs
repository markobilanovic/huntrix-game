// Run from the project root with Playwright and Chromium installed.
const assert = require("node:assert/strict");

async function testMobile(browser) {
  const errors=[];
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(8000);
  page.on("pageerror",e=>errors.push(e));
  // Emulate a browser that allows fullscreen but refuses native rotation.
  await page.addInitScript(()=>{
    window.requests=[];
    Object.defineProperty(document,"fullscreenEnabled",{value:true});
    Element.prototype.requestFullscreen=async()=>{requests.push("fullscreen")};
    screen.orientation.lock=async dir=>{requests.push(dir);throw new Error("Rotation unavailable")};
  });
  await page.goto("file://"+process.cwd()+"/index.html?skyway");
  const key=code=>page.locator('.touch [data-key="'+code+'"]');
  const menu=name=>page.getByRole("button",{name,exact:true});
  for(const [width,height] of [[568,320],[667,375],[844,390],[812,270],[768,1024],[390,844]]) {
    await page.setViewportSize({width,height});
    const result=await page.evaluate(()=>{
      const bounds=el=>el.getBoundingClientRect();
      const canvas=bounds(document.querySelector("#game"));
      const buttons=[...document.querySelectorAll("button")].filter(b=>b.offsetWidth);
      const location=bounds(document.querySelector(".location")), score=bounds(document.querySelector(".score"));
      return {
        landscape:canvas.width>canvas.height,
        separatePanels:location.right<=score.left || location.bottom<=score.top,
        buttons:buttons.length,
        invalid:buttons.filter(b=>{
          const r=bounds(b);
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return r.width<44 || r.height<44 || r.left<0 || r.right>innerWidth ||
            r.top<0 || r.bottom>innerHeight || !b.contains(hit);
        }).map(b=>b.outerHTML)
      };
    });
    assert.equal(result.landscape,width>height);
    assert.equal(result.separatePanels,true);
    assert.equal(result.buttons,9);
    assert.deepEqual(result.invalid,[]);
  }
  await page.tap("#hint");
  await page.tap(".primary");
  await page.tap("#pauseBtn");
  await menu("How to play").tap();
  assert.match(await page.innerText("#copy"),/Tap Raise/);
  await menu("Got it").tap();
  assert.deepEqual(await page.evaluate(()=>requests),[]);
  await page.locator(".hero").nth(2).tap();
  assert.deepEqual(await page.evaluate(()=>requests),["fullscreen","landscape"]);
  await key("Space").tap();
  assert.equal(await key("Space").innerText(),"Front");
  await page.setViewportSize({width:844,height:390});
  assert.equal(await page.evaluate(()=>{
    const {state}=Skyway.app.simulation.world;
    return state.active===2 && !!state.overhead;
  }),true);
  await key("Space").tap();
  await page.locator(".hero").nth(1).tap();
  assert.equal(await key("Space").innerText(),"Fire");

  // Two independent contacts, including a slide while fire is held.
  const session=await page.context().newCDPSession(page);
  async function point(code,id) {
    const r=await key(code).boundingBox();
    return {x:r.x+r.width/2,y:r.y+r.height/2,id};
  }
  const left=await point("ArrowLeft",1),right=await point("ArrowRight",1),fire=await point("Space",2);
  const touch=(type,...touchPoints)=>session.send("Input.dispatchTouchEvent",{type,touchPoints});
  await touch("touchStart",right);
  await touch("touchStart",right,fire);
  await page.waitForFunction(()=>{
    const {keys}=Skyway.app.simulation.world.state;
    return keys.has("ArrowRight") && keys.has("Space");
  });
  await touch("touchMove",left,fire);
  await page.waitForFunction(()=>{
    const {keys}=Skyway.app.simulation.world.state;
    return keys.has("ArrowLeft") && !keys.has("ArrowRight") && keys.has("Space");
  });
  await touch("touchCancel");
  assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.state.keys.size+Skyway.app.input.heldButtons.size),0);
  assert.deepEqual(await page.evaluate(()=>requests),["fullscreen","landscape"]);

  assert.equal(await key("UseLift").isVisible(),false);
  await page.evaluate(()=>{
    const {simulation,render}=Skyway.app;
    const {state,lifts,follow}=simulation.world;
    simulation.start();
    state.locks[0].open=true;
    state.team[0].x=lifts[0].x;
    follow(1);
    render();
  });
  await key("UseLift").tap();
  await page.waitForFunction(()=>Skyway.app.simulation.world.state.team[0].deck===1);
  await page.tap("#pauseBtn");
  await menu("Mute").tap();
  assert.equal(await menu("Unmute").isVisible(),true);
  await menu("Restart").tap();
  await menu("Cancel").tap();
  assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.state.team[0].deck),1);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log("Mobile layout, rotation fallback, menus, multitouch and lift passed.");
}
module.exports=testMobile;
if(require.main===module) {
  (async()=>{
    const browser=await require("playwright").chromium.launch();
    try { await testMobile(browser) } finally { await browser.close() }
  })();
}
