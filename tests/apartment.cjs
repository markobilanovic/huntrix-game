"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");

async function run() {
  const browser=await chromium.launch();
  const url="file://"+process.cwd()+"/index.html";
  const errors=[];
  try {
    const page=await browser.newPage();
    page.on("pageerror",e=>errors.push(e));
    await page.goto(url);
    assert.equal(await page.innerText("#place"),"A quiet evening");
    await page.keyboard.press("q");
    assert.match(await page.innerText("#copy"),/window/);
    await page.keyboard.press("Escape");
    await page.waitForFunction(()=>!Skyway.app.menus.mode);
    await page.keyboard.down("d");
    await page.waitForFunction(()=>Skyway.app.simulation.world.state.story.playing);
    await page.keyboard.up("d");
    await page.keyboard.press("p");
    assert.equal(await page.evaluate(()=>Skyway.app.menus.mode),"pause");
    await page.click(".primary");
    // Let the real frame loop play the full sequence, with no input between beats.
    await page.waitForFunction(()=>document.querySelector("#speech").textContent.includes("What have you"));
    await page.waitForFunction(()=>document.querySelector("#speech").textContent.includes("cursed"));
    await page.waitForFunction(()=>document.querySelector("#speech").textContent.includes("Honmoon"));
    await page.waitForFunction(()=>document.querySelector("#speech").textContent.includes("DERPY!"));
    await page.waitForFunction(()=>document.querySelector("#speech").textContent.includes("evening off"));
    await page.waitForFunction(()=>Skyway.app.simulation.world.state.story.follow);
    assert.match(await page.innerText("#place"),/Follow Derpy!/);
    await page.keyboard.press("2");
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(()=>!!Skyway.app.simulation.world.state.bridge);
    await page.keyboard.up("ArrowRight");
    assert.equal(await page.evaluate(()=>Skyway.app.simulation.world.state.active),1);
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
    await phone.locator(".hero").nth(2).tap();
    await phone.tap('.touch [data-key="Space"]');
    const session=await phone.context().newCDPSession(phone);
    const r=await phone.locator('.touch [data-key="ArrowRight"]').boundingBox();
    const hold=()=>session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[
      {x:r.x+r.width/2,y:r.y+r.height/2,id:1}
    ]});
    const release=()=>session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await hold();
    await phone.waitForFunction(()=>Skyway.app.simulation.world.state.story.playing);
    await release();
    await phone.waitForFunction(()=>document.querySelector("#speech").textContent.includes("cursed"));
    for(const [width,height] of [[812,270],[568,320]]) {
      await phone.setViewportSize({width,height});
      assert.equal(await phone.evaluate(()=>{
        const box=document.getElementById("speech").getBoundingClientRect();
        const skip=document.getElementById("skip").getBoundingClientRect();
        const stage=document.getElementById("game").getBoundingClientRect();
        return box.right<skip.left && box.top>=stage.top+stage.height*188/240 &&
          box.bottom<innerHeight && skip.height>=44;
      }),true);
    }
    await phone.tap("#skip");
    assert.match(await phone.innerText("#place"),/Follow Derpy!/);
    assert.equal(await phone.evaluate(()=>!!Skyway.app.simulation.world.state.overhead),true);
    await hold();
    await phone.waitForFunction(()=>!!Skyway.app.simulation.world.state.bridge);
    await release();
    assert.equal(await phone.evaluate(()=>{
      const {state}=Skyway.app.simulation.world;
      return state.active===2 && !!state.overhead && !state.keys.size;
    }),true);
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
      await hold();
      await phone.waitForFunction(i=>Skyway.app.simulation.world.state.bridge.ready===i+1,index);
      await release();
    }
    assert.equal(await phone.innerText("#modalTitle"),"Team reunited!");
    await phone.getByRole("button",{name:"Enter site"}).tap();
    await phone.waitForFunction(()=>!!Skyway.app.simulation.world.state.site);
    assert.equal(await phone.innerText("#notes"),"1");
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
