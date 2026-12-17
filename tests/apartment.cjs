"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");

async function run() {
  const browser=await chromium.launch();
  const url="file://"+process.cwd()+"/index.html?apartment";
  const errors=[];
  try {
    const page=await browser.newPage();
    page.on("pageerror",e=>errors.push(e));
    await page.goto(url);
    assert.equal(await page.innerText("#place"),"A quiet evening");
    assert.equal(await page.isVisible("#skip"),true);
    assert.equal(await page.isVisible("#speech"),false);
    assert.equal(await page.isVisible(".deck"),false);
    assert.match(await page.innerText("#narration"),/last song/);
    await page.click("#sound");
    await page.keyboard.press("p");
    assert.equal(await page.evaluate(()=>Skyway.app.menus.mode),"pause");
    assert.match(await page.innerText("#copy"),/movie/);
    await page.click(".primary");
    // Let the real frame clock run through every cut, without any gameplay input.
    for(const word of ["ramyeon","shimmer","Derpy","crystal","shadow","Portals","Colour","fragment","noodles"]) {
      await page.waitForFunction(word=>document.getElementById("narration").textContent.includes(word),word);
      assert.equal(await page.isVisible("#speech"),false);
    }
    await page.waitForFunction(()=>!!Skyway.app.simulation.world.state.bridge);
    assert.equal(await page.isVisible("#skip"),false);
    assert.equal(await page.isVisible("#narration"),false);
    assert.equal(await page.isVisible(".deck"),true);
    assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.state.active),0);
    assert.equal(await page.locator(".health").count(),3);
    assert.match(await page.innerText("#place"),/Follow Derpy!/);
    await page.keyboard.press("q");
    assert.match(await page.innerText("#copy"),/Choose Rumi/);
    await page.click(".primary");
    await page.keyboard.press("1");
    await page.keyboard.down("d");
    await page.waitForFunction(()=>Skyway.app.simulation.world.state.team[0].x===522);
    await page.keyboard.press("Space");
    await page.waitForFunction(()=>Skyway.app.simulation.world.state.bridge.ready===1);
    await page.keyboard.up("d");
    assert.match(await page.innerText("#place"),/Regroup/);
    for(const n of [2,3]) {
      await page.keyboard.press(String(n));
      await page.keyboard.down("ArrowRight");
      await page.waitForFunction(expected=>Skyway.app.simulation.world.state.bridge.ready===expected,n);
      await page.keyboard.up("ArrowRight");
    }
    assert.match(await page.innerText("#copy"),/All three hunters reached the fence/);
    assert.match(await page.innerText("#copy"),/1 \/ 2/);
    await page.getByRole("button",{name:"Replay rooftops"}).click();
    assert.equal(await page.innerText("#safe"),"0");
    assert.equal(await page.innerText("#notes"),"0");
    await page.goto(url);
    assert.equal(await page.innerText("#place"),"A quiet evening");
    await page.keyboard.press("p");
    await page.getByRole("button",{name:"Play Seoul Skyway"}).click();
    await page.waitForFunction(()=>document.getElementById("place").textContent.includes("Lantern Market"));
    await page.close();

    const phone=await browser.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
    phone.on("pageerror",e=>errors.push(e));
    await phone.addInitScript(()=>{Object.defineProperty(document,"fullscreenEnabled",{value:false})});
    await phone.goto(url);
    await phone.waitForFunction(()=>document.querySelector("#narration").textContent.includes("ramyeon"));
    for(const [width,height] of [[812,270],[568,320]]) {
      await phone.setViewportSize({width,height});
      assert.equal(await phone.evaluate(()=>{
        const box=document.getElementById("narration").getBoundingClientRect();
        const skip=document.getElementById("skip").getBoundingClientRect();
        const stage=document.getElementById("game").getBoundingClientRect();
        return box.top>=stage.bottom && box.bottom<=innerHeight && skip.height>=44;
      }),true);
    }
    await phone.tap("#skip");
    assert.match(await phone.innerText("#place"),/Follow Derpy!/);
    assert.equal(await phone.evaluate(()=>{
      const {state}=Skyway.app.simulation.world;
      return state.active===0 && !!state.bridge && !state.keys.size;
    }),true);
    const session=await phone.context().newCDPSession(phone);
    const r=await phone.locator('.touch [data-key="ArrowRight"]').boundingBox();
    const hold=()=>session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[
      {x:r.x+r.width/2,y:r.y+r.height/2,id:1}
    ]});
    const release=()=>session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await phone.locator(".hero").first().tap();
    await hold();
    await phone.waitForFunction(()=>Skyway.app.simulation.world.state.team[0].x===522);
    const jump=await phone.locator('.touch [data-key="Space"]').boundingBox();
    await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[
      {x:r.x+r.width/2,y:r.y+r.height/2,id:1},
      {x:jump.x+jump.width/2,y:jump.y+jump.height/2,id:2}
    ]});
    await phone.waitForFunction(()=>Skyway.app.simulation.world.state.bridge.ready===1);
    await release();
    for(const index of [1,2]) {
      await phone.locator(".hero").nth(index).tap();
      if(index===2) await phone.tap('.touch [data-key="Space"]');
      await hold();
      await phone.waitForFunction(i=>Skyway.app.simulation.world.state.bridge.ready===i+1,index);
      await release();
    }
    assert.equal(await phone.innerText("#modalTitle"),"Team reunited!");
    await phone.getByRole("button",{name:"Enter site"}).tap();
    await phone.waitForFunction(()=>!!Skyway.app.simulation.world.state.site);
    assert.equal(await phone.innerText("#notes"),"1");
    assert.equal(await phone.evaluate(()=>!!Skyway.app.simulation.world.state.overhead),true);
    await phone.tap("#hint");
    assert.match(await phone.innerText("#copy"),/falling rubble/);
    await phone.tap(".primary");
    await hold();
    await phone.waitForFunction(()=>Skyway.app.simulation.world.state.site.caught);
    await release();
    assert.equal(await phone.evaluate(()=>Skyway.app.simulation.site.covered()),true);
    assert.deepEqual(errors,[]);
    console.log("Apartment, rooftop bridge, regrouping, replay and Skyway link passed with keyboard and touch.");
  } finally {
    await browser.close();
  }
}
run();
