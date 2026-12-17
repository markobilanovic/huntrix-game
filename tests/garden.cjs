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
    await page.goto("file://"+process.cwd()+"/index.html?apartment");
    const key=code=>page.keyboard.press(code);
    async function play(n,code,shot) {
      if(code) await page.keyboard.down(code);
      const result=await page.evaluate(n=>{
        const {step,render,simulation}=Skyway.app;
        for(let i=0;i<n;i++) step();
        render();
        const {state,tower}=simulation.world;
        return {phase:state.garden?.phase,active:state.active,won:state.won,name:tower.decks[0].name};
      },n);
      if(code) await page.keyboard.up(code);
      if(shot && process.env.GARDEN_PREVIEW)
        await page.screenshot({path:"/private/tmp/garden-"+shot+".png"});
      return result;
    }
    await play(100,"d");
    assert.equal(await page.isVisible("#skip"),true);
    for(const [i,name] of ["A quiet evening","Above Seoul","Construction site","Rooftop machinery","Derpy’s rooftop garden"].entries()){
      await key("Shift+Digit"+(i+1));
      assert.equal((await play(1)).name,name);
      assert.equal(await page.locator(".health").count(),3);
      assert.equal(await page.isVisible("#skip"),i===0);
    }
    await key("Shift+Digit7");
    assert.equal((await play(1)).name,"The mysterious portal");
    await key("Shift+Digit5");
    assert.equal((await play(10,null,"start")).phase,"watch");
    await play(90,"d");
    assert.equal((await play(690,null,"offer")).phase,"wait");
    await page.tap("#offer");
    await key("2");
    await play(125,null,"drop");
    await key("3");
    assert.equal((await play(150,null,"loose")).phase,"loose");
    assert.equal(await page.isVisible("#offer"),false);
    assert.equal((await play(311,"d")).phase,"recovered");
    await play(310,null,"glow");
    for(const code of ["1","3","2"]) {
      await key(code);
      await play(510,"d");
    }
    assert.equal((await play(1)).won,true);
    assert.equal(await page.innerText("#modalTitle"),"Crystal recovered!");
    await page.tap("#actions .primary");
    assert.equal((await play(2)).name,"Restoring harmony");
    assert.deepEqual(await page.evaluate(()=>{
      const {harmony,active,notes}=Skyway.app.simulation.world.state;
      return [harmony.collector,active,notes.length];
    }),[2,1,1]);
    await key("Shift+Digit1");
    assert.equal(await page.isVisible("dialog"),false);
    await key("p");
    await key("Shift+Digit5");
    assert.equal((await play(1)).phase,"watch");
    assert.deepEqual(errors,[]);
    console.log("Scene shortcuts and garden encounter passed.");
  } finally {await browser.close()}
}
run();
