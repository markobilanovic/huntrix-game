"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");

async function run() {
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}});
    await page.goto("file://"+process.cwd()+"/index.html?harmony");
    const key=code=>page.keyboard.press(code);
    async function play(n,shot) {
      const result=await page.evaluate(n=>{
        const {step,render,simulation}=Skyway.app;
        for(let i=0;i<n;i++) step();
        render();
        const {harmony,active,team}=simulation.world.state;
        return {...harmony,active,x:team[active].x};
      },n);
      if(shot && process.env.HARMONY_PREVIEW)
        await page.screenshot({path:"/private/tmp/harmony-"+shot+".png"});
      return result;
    }
    const session=await page.context().newCDPSession(page);
    async function walk(n,dir="Right") {
      const b=await page.locator('.touch [data-key="Arrow'+dir+'"]').boundingBox();
      await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});
      const result=await play(n);
      await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      return result;
    }
    await play(160,"barrier");
    assert.equal(await page.innerText("#safe"),"0");
    await page.tap("#hint");
    assert.match(await page.innerText("#copy"),/circle/);
    await key("Shift+Digit6");
    assert.equal(await page.isVisible("dialog"),false);
    await play(180);
    assert.equal((await walk(73)).ready,1);
    assert.equal((await walk(55,"Left")).ready,0);
    await walk(55);
    await page.locator(".hero").nth(1).tap();
    assert.equal((await walk(240)).ready,2);
    await play(60,"occupied");
    await page.locator(".hero").nth(2).tap();
    assert.equal((await walk(405)).ready,3);
    await play(94,"voices");
    await page.tap("#pauseBtn");
    assert.match(await page.innerText("#copy"),/dissolving/);
    await page.tap("#actions .primary");
    assert.equal((await play(145,"flight")).fragments,0);
    assert.equal((await play(123)).fragments,1);
    await play(208,"repaired");
    assert.match(await page.innerText("#speech"),/responding/);
    await page.locator(".hero").nth(0).tap();
    const moved=await walk(98,"Left");
    assert.ok(moved.active===0 && moved.x<110);
    await play(260);
    assert.match(await page.innerText("#speech"),/pieces/);
    await play(350);
    assert.match(await page.innerText("#speech"),/easy/);
    assert.ok((await play(362,"ripple")).ripple);
    assert.equal(await page.isVisible("#speech"),false);
    await key("r");
    await page.tap("#actions .primary");
    const checkpoint=await play(1);
    assert.ok(checkpoint.ripple && checkpoint.fragments===1);
    await key("Shift+Digit6");
    const fresh=await play(1);
    assert.ok(!fresh.ready && !fresh.fragments && !fresh.ripple);
    await key("Shift+Digit8");
    assert.equal((await play(1)).since,null);
    assert.deepEqual(errors,[]);
    console.log("Clearing, touch movement, Harmony, dialogue, checkpoint and shortcut passed.");
  } finally {await browser.close()}
}
run();
