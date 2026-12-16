"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");

async function run() {
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    // Use the fixed simulation clock for this route. The other browser tests
    // cover real-time keyboard input, portrait selection and multitouch.
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}});
    await page.goto("file://"+process.cwd()+"/index.html?rooftops");
    async function play(inputs,shot) {
      const result=await page.evaluate(inputs=>{
        const {simulation,step,render}=Skyway.app;
        const {state}=simulation.world;
        for(const token of inputs.split(" ")) {
          if(/^\d+$/.test(token)) {
            for(let i=0;i<Number(token);i++) step();
          } else if(token==="toCrane") {
            const player=state.team[state.active];
            simulation.press("KeyD");
            let remaining=1500;
            while(player.x<simulation.world.tower.exitX && remaining-->0) step();
            simulation.clearInput();
            if(remaining<=0) throw Error("Hunter stopped at "+player.x+" before the crane");
          }
          else simulation.press(token);
        }
        simulation.clearInput();
        render();
        return {site:state.site,hp:state.team.map(p=>p.hp),won:state.won};
      },inputs);
      if(shot && process.env.SITE_PREVIEW) await page.screenshot({path:"/private/tmp/site-"+shot+".png"});
      return result;
    }
    await play("KeyD 450 Space 500 Digit2 KeyD 960 Digit3 KeyD 980");
    assert.equal(await page.innerText("#modalTitle"),"Team reunited!");
    await page.evaluate(()=>document.querySelector("#actions .primary").click());
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    assert.equal(await page.innerText("#notes"),"1");
    assert.equal(await page.innerText("#place"),"Unstable scaffold →");
    await play("Digit3 KeyD 126","dust");
    assert.ok((await play("Space 240","cover")).site.caught);
    await play("Digit1 KeyD 400");
    assert.ok((await play("Digit2 KeyD 400")).site.clear);
    await play("Digit3 Space KeyD 253","warning");
    assert.ok((await play("240","block")).site.blocked);
    assert.ok(!(await play("Digit2 KeyD 90 Space 100")).site.powered);
    await play("KeyD 390","boards");
    assert.ok(!(await play("KeyE 60")).site.boards);
    await play("KeyD 260","gate");
    const opening=await play("Space 75 Digit1 10","opening");
    assert.ok(opening.site.gate>0 && opening.site.gate<1);
    await play("Digit2 90 KeyD 96","crane");
    await play("toCrane Digit1 toCrane");
    const end=await play("Digit3 toCrane");
    assert.ok(end.won && end.site.ready===3);
    assert.deepEqual(end.hp,[3,3,3]);
    assert.equal(await page.innerText("#modalTitle"),"At the crane!");
    await page.evaluate(()=>document.querySelector("#actions .primary").click());
    assert.equal(await page.innerText("#place"),"Blocked passage →");
    assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.tower===Skyway.machinery),true);
    assert.equal(await page.innerText("#notes"),"1");
    assert.equal(await page.innerText("#safe"),"0");
    assert.deepEqual(errors,[]);
    console.log("Construction site entry, hazards, gate, regroup and crane handoff passed.");
  } finally {
    await browser.close();
  }
}
run();
