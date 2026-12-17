"use strict";

// Keep the browser input, audio context and fullscreen session across the door.
Skyway.app = (() => {
  const {STEP} = Skyway;
  const mobile = Skyway.setupMobile();
  const sound = Skyway.createAudio();
  const scenes=[Skyway.apartment,Skyway.rooftops,Skyway.site,Skyway.machinery,Skyway.garden,Skyway.harmony,Skyway.portal];
  const app={step,render,jumpToScene};
  function jumpToScene(number) {
    const scene=scenes[number-1];
    if(!scene) return;
    if(app.menus.mode) app.menus.closeDialog();
    load(scene);
  }
  const input = Skyway.bindInput(app, mobile, sound);
  app.input=input;
  let renderer,hud;
  const hooks={
    tune: sound.tune,
    burst: (...args) => renderer.burst(...args),
    wave: (...args) => renderer.wave(...args),
    toast: (...args) => hud.toast(...args),
    onChange: () => hud.refresh(),
    onClearInput: input.clearButtons,
    onReset() {
      renderer.reset();
      hud.reset();
    },
    onWin() {
      const {tower,state}=app.simulation.world;
      if(tower===Skyway.apartment) load(Skyway.rooftops,state);
      else app.menus.show("won");
    },
    onBlocked: (lock, seconds) => hud.toast(app.menus.nextStep(lock), seconds),
    onRideBlocked() {
      const action = mobile.isMobile() ? "Tap Front" : "Press Space";
      hud.toast(action+" to set your riders down before riding the lift.");
    }
  };

  function load(level,arrival) {
    sound.stop();
    const simulation = Skyway.createSimulation(level,hooks);
    app.simulation=simulation;
    renderer = Skyway.createRenderer(simulation.world, document.getElementById("game"));
    hud = Skyway.createHUD(simulation);
    sound.updateButton();
    const index=scenes.indexOf(level);
    const next=index>0 && !simulation.harmony && scenes[index+1];
    app.menus = Skyway.createMenus(simulation, mobile, sound, next && (()=>load(next,simulation.world.state)));
    simulation.start(arrival);
  }

  function step() {
    renderer.advance(STEP);
    hud.advance(STEP);
    app.simulation.step();
  }
  function render() {
    const guide=Skyway.chapterGuide(app.simulation.world);
    renderer.render(guide);
    hud.updateOverlay(guide);
  }

  let previous=0, elapsed=0;
  function frame(now) {
    if(!app.menus.mode) {
      elapsed+=Math.min(.09,(now-previous)/1000);
      while(elapsed>=STEP && !app.menus.mode) {
        step();
        elapsed-=STEP;
      }
      render();
    }
    previous=now;
    requestAnimationFrame(frame);
  }

  load(location.search==="?portal" ? Skyway.portal :
    location.search==="?harmony" ? Skyway.harmony :
    location.search==="?garden" ? Skyway.garden :
    location.search==="?machinery" ? Skyway.machinery :
    location.search==="?skyway" ? Skyway.tower :
    location.search==="?site" ? Skyway.site :
    location.search==="?rooftops" ? Skyway.rooftops : Skyway.apartment);
  requestAnimationFrame(frame);
  return app;
})();
