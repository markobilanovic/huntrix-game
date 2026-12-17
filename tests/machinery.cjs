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
    await page.goto("file://"+process.cwd()+"/index.html?machinery");

    // Use keyboard events for actions and the fixed clock for time and movement.
    async function play(keys,n,shot) {
      for(const key of keys) await page.keyboard.down(key);
      const info=await page.evaluate(n=>{
        const {step,render,simulation}=Skyway.app;
        for(let i=0;i<n;i++) step();
        render();
        const {site,team,won}=simulation.world.state;
        return {...site,hp:team.map(p=>p.hp),won};
      },n);
      for(const key of keys) await page.keyboard.up(key);
      if(shot && process.env.MACHINERY_PREVIEW)
        await page.screenshot({path:"/private/tmp/machinery-"+shot+".png"});
      return info;
    }
    async function finish() {
      await play(["2","d"],100,"access");
      assert.equal(await page.locator('.touch [data-key="KeyE"].suggested').count(),1);
      assert.ok(!(await play(["e"],55)).boards);
      await play(["3","Space","d"],550,"cover");
      const booth=await play(["1","d"],600,"booth");
      assert.ok(booth.clear && !booth.hoist);
      assert.equal(await page.locator('.touch [data-key="Space"].suggested').count(),1);
      assert.ok((await play(["Space"],175,"lowering")).lowering);
      await play(["3","Space"],160);
      const blocked=await play(["d"],650,"guard");
      assert.ok(blocked.guarding && blocked.hoist===1);
      await play(["2","d"],590,"fire");
      assert.ok((await play(["Space"],107,"opening")).opening);
      await play(["d"],560,"walkway");
      await play(["1","e"],90);
      await play(["d"],650);
      const end=await play(["3","d"],520);
      assert.deepEqual(end.hp,[3,3,3]);
      assert.ok(end.won && end.ready===3);
      assert.match(await page.innerText("#copy"),/garden walkway/);
    }
    await finish();
    await page.evaluate(()=>[...document.querySelectorAll("#actions button")].find(b=>b.textContent==="Replay machinery").click());
    const replay=await play([],1);
    assert.ok(replay.boards && !replay.hoist && !replay.gate && !replay.won);
    await finish();
    await page.evaluate(()=>document.querySelector("#actions .primary").click());
    assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.state.garden.phase),"watch");
    assert.equal(await page.innerText("#place"),"Catch up with Derpy");
    assert.deepEqual(errors,[]);
    console.log("Machinery controls, docking, firing line, regroup and replay passed.");
  } finally {
    await browser.close();
  }
}
run();
