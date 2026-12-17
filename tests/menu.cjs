"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const url="file://"+process.cwd()+"/index.html";

async function run() {
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:1160,height:750}});
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    page.setDefaultTimeout(4500);
    await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}});
    const click=name=>page.getByRole("button",{name,exact:true}).click();
    const key=k=>page.keyboard.press(k);
    const home=async()=>{await key("p");await click("Main menu")};
    const tick=async(n,...keys)=>{
      for(const k of keys) await page.keyboard.down(k);
      await page.evaluate(n=>{
        for(let i=0;i<n && !Skyway.app.inMenu && !Skyway.app.menus.mode;i++) Skyway.app.step();
        Skyway.app.render();
      },n);
      for(const k of keys) await page.keyboard.up(k);
    };
    const place=()=>page.innerText("#place");
    const notes=()=>page.innerText("#notes");
    const sceneCount=()=>page.locator(".scene:enabled").count();

    await page.goto(url);
    assert.equal(await page.locator(".choices button").count(),3);
    await click("Settings");
    await click("Sound on");
    await click("Controls");
    await key("Escape");
    await click("Back");
    await click("Story Mode");
    assert.equal(await page.locator(".empty").count(),3);
    await click("New Game · Save 1");
    assert.equal(await place(),"A quiet evening");
    await key("Enter");
    await tick(90,"d");
    assert.equal(await notes(),"1");
    await page.goto(url);
    await click("Continue");
    assert.match(await place(),/Follow Derpy/);
    assert.equal(await notes(),"1");
    assert.equal(await page.getByRole("button",{name:"Turn sound on"}).isVisible(),true);
    // Reach the fence with the second rooftop note still missing.
    await tick(510,"d");
    await tick(510,"Space","d");
    await tick(980,"2","d");
    await tick(980,"3","d");
    assert.equal(await page.innerText("#modalTitle"),"Team reunited!");
    await click("Main menu");
    await click("Story Mode");
    await click("Edit Save 1");
    await page.locator("#saveName").fill("Luna");
    await click("Save changes");
    await click("New Game · Save 2");
    await home();
    await click("Continue");
    assert.equal(await place(),"A quiet evening");
    await home();
    await click("Story Mode");
    await page.locator(".filled").first().click();
    assert.equal(await sceneCount(),3);
    assert.equal(await page.innerText(".saveName"),"Luna");
    await click("Replay A quiet evening");
    await key("Enter");
    assert.equal(await sceneCount(),3);
    await click("Replay Above Seoul");
    await tick(191,"d");
    await tick(125,"Space");
    assert.equal(await notes(),"2");
    await tick(80,"e");
    await tick(290,"d");
    await tick(510,"Space","d");
    await tick(980,"2","d");
    await tick(980,"3","d");
    assert.equal(await sceneCount(),3);
    await click("Replay Chapter");
    await key("Enter");
    assert.equal(await notes(),"2");
    await home();
    await page.goto(url);
    await click("Continue");
    assert.match(await page.innerText("#level"),/Construction site/i);
    assert.equal(await notes(),"2");
    await home();
    await click("Seoul Skyway");
    assert.match(await place(),/Lantern Market/);
    assert.equal(await page.isVisible(".lift-keys"),true);
    await home();
    await click("Story Mode");
    await click("Edit Luna");
    await click("Delete save");
    await click("Cancel");
    await click("Delete save");
    await click("Delete permanently");
    assert.equal(await page.locator(".filled").count(),1);
    await page.goto(url);
    await click("Continue");
    assert.equal(await place(),"A quiet evening");
    assert.deepEqual(errors,[]);

    const phone=await browser.newPage({viewport:{width:812,height:270},hasTouch:true,isMobile:true});
    phone.on("pageerror",e=>errors.push(e));
    await phone.goto(url);
    await phone.tap(".choices .gold");
    await phone.locator(".empty").first().tap();
    await phone.tap("#skip");
    await phone.tap("#pauseBtn");
    await phone.getByRole("button",{name:"Main menu"}).tap();
    const fits=()=>phone.evaluate(()=>{
      const menu=document.getElementById("titleScreen");
      return menu.scrollHeight<=menu.clientHeight && menu.scrollWidth<=menu.clientWidth;
    });
    assert.ok(await fits(),"short landscape title");
    await phone.tap(".nextTrack");
    assert.equal(await phone.innerText(".musicPlayer strong"),"Takedown");
    await phone.tap(".previousTrack");
    assert.equal(await phone.innerText(".musicPlayer strong"),"Golden");
    await phone.getByRole("button",{name:"Story Mode"}).tap();
    await phone.tap(".filled");
    assert.ok(await fits(),"short landscape scenes");
    await phone.setViewportSize({width:390,height:844});
    assert.ok(await fits(),"rotated scenes");
    await phone.getByRole("button",{name:"Continue Adventure"}).tap();
    assert.match(await phone.innerText("#place"),/Follow Derpy/);
    assert.deepEqual(errors,[]);
    console.log("Title, settings, independent saves, scene and chapter replay, notes and mobile menus passed.");
  } finally {
    await browser.close();
  }
}
run();
