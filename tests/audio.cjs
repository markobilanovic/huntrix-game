"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright");

const url="file://"+process.cwd()+"/index.html";

async function blockedAutoplay() {
  const browser=await chromium.launch({args:["--autoplay-policy=document-user-activation-required"]});
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.goto(url);
    await page.waitForSelector('.playMusic[aria-label="Play music"]');
    await page.keyboard.press("ArrowDown");
    await page.waitForSelector('.playMusic[aria-label="Pause music"]');
    const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    phone.setDefaultTimeout(5000);
    await phone.goto(url);
    await phone.getByRole("button",{name:"Play music",exact:true}).tap();
    await phone.waitForSelector(".musicPlayer.playing");
    await phone.tap(".nextTrack");
    await phone.tap(".playMusic");
    await phone.getByRole("button",{name:"Settings"}).tap();
    await phone.getByRole("button",{name:"Back"}).tap();
    assert.equal(await phone.innerText(".musicPlayer strong"),"Takedown");
    assert.equal(await phone.textContent(".trackStatus"),"Paused");
  } finally {
    await browser.close();
  }
}

async function run() {
  await blockedAutoplay();
  const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    page.setDefaultTimeout(5000);
    await page.addInitScript(()=>{
      // Observe the real browser decoder, scheduled loops and crossfades.
      window.tracks=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args) {
        window.tracks.push(this);
        this.startOffset=args[1];
        this.addEventListener("ended",()=>this.finished=true);
        return start.apply(this,args);
      };
    });
    const click=name=>page.getByRole("button",{name,exact:true}).click();
    const key=k=>page.keyboard.press(k);
    const music=page.getByRole("slider",{name:"Music"});
    const effects=page.getByRole("slider",{name:"Sound effects"});
    async function loop(index) {
      await page.waitForFunction(i=>window.tracks[i]?.context.state==="running",index);
      return page.evaluate(i=>{
        const {buffer,loopStart,loopEnd,loop}=window.tracks[i];
        const from=Math.round(loopStart*buffer.sampleRate),to=Math.round(loopEnd*buffer.sampleRate);
        if(!loop || from<=0 || to>=buffer.length || loopEnd-loopStart<10) throw Error("Missing loop padding");
        for(let n=0;n<buffer.numberOfChannels;n++) {
          const data=buffer.getChannelData(n);
          if(Math.abs(data[from]-data[to-1])>.03) throw Error("Discontinuity at loop point");
          for(const edge of [from,to-2048]) {
            if(!data.subarray(edge,edge+2048).some(v=>Math.abs(v)>.01)) throw Error("Silent loop boundary");
          }
        }
        return loopEnd-loopStart;
      },index);
    }

    await page.goto(url);
    const menu=await loop(0);
    const title=page.locator(".musicPlayer strong");
    assert.equal(await title.textContent(),"Golden");
    assert.equal(await page.locator(".musicPlayer .menuSound").count(),1);
    await click("Next track");
    const takedown=await loop(1);
    assert.notEqual(takedown,menu);
    assert.equal(await title.textContent(),"Takedown");
    await page.waitForFunction(()=>tracks[0].finished);
    await click("Pause music");
    await page.waitForFunction(()=>tracks[1].finished);
    await click("Play music");
    assert.equal(await loop(2),takedown);
    assert.ok(await page.evaluate(()=>tracks[2].startOffset>tracks[2].loopStart));
    await click("Previous track");
    assert.equal(await loop(3),menu);
    await click("Previous track");
    const chapter=await loop(4);
    assert.notEqual(chapter,takedown);
    assert.notEqual(chapter,menu);
    assert.equal(await title.textContent(),"What It Sounds Like");
    await click("Next track");
    assert.equal(await loop(5),menu);
    await click("Mute sound");
    assert.equal(await page.locator(".trackStatus").textContent(),"Muted");
    await click("Turn sound on");
    await page.locator(".transport input").press("End");
    await click("Settings");
    assert.equal(await music.inputValue(),"100");
    await music.press("Home");
    await effects.press("End");
    await effects.press("ArrowLeft");
    await click("Sound on");
    await page.reload();
    await click("Settings");
    assert.equal(await music.inputValue(),"0");
    assert.equal(await effects.inputValue(),"99");
    assert.equal(await page.evaluate(()=>tracks.length),0);
    await click("Sound off");
    await music.press("End");
    assert.equal(await loop(0),menu);
    await click("Back");
    await click("Story Mode");
    await click("New Game · Save 1");
    assert.equal(await loop(1),chapter);
    await key("Enter");
    await key("p");
    assert.equal(await music.inputValue(),"100");
    await effects.press("Home");
    await page.waitForFunction(()=>tracks[0].finished);
    await click("Resume");
    await key("Shift+5");
    await key("Shift+6");
    await key("Shift+7");
    await key("p");
    await click("Main menu");
    assert.equal(await loop(2),menu);
    await click("Settings");
    assert.equal(await effects.inputValue(),"0");
    assert.equal(await music.inputValue(),"100");
    assert.deepEqual(errors,[]);
    console.log("Offline loops, scene continuity, mute and independent volume settings passed.");
  } finally {
    await browser.close();
  }
}
run();
