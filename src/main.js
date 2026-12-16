"use strict";

// Keep the browser input, audio context and fullscreen session across the door.
Skyway.app = (() => {
  const {STEP} = Skyway;
  const mobile = Skyway.setupMobile();
  const sound = Skyway.createAudio();
  const app={step,render};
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
    const simulation = Skyway.createSimulation(level,hooks);
    app.simulation=simulation;
    renderer = Skyway.createRenderer(simulation.world, document.getElementById("game"));
    hud = Skyway.createHUD(simulation);
    const next=level===Skyway.rooftops ? Skyway.site : level===Skyway.site ? Skyway.machinery : null;
    app.menus = Skyway.createMenus(simulation, mobile, sound, next && (()=>load(next,simulation.world.state)));
    simulation.start(arrival);
  }

  function step() {
    renderer.advance(STEP);
    hud.advance(STEP);
    app.simulation.step();
  }
  function render() {
    renderer.render();
    hud.updateOverlay();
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

  load(location.search==="?machinery" ? Skyway.machinery :
    location.search==="?skyway" ? Skyway.tower :
    location.search==="?site" ? Skyway.site :
    location.search==="?rooftops" ? Skyway.rooftops : Skyway.apartment);
  requestAnimationFrame(frame);
  return app;
})();
