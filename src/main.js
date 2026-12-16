"use strict";

// Wire the browser adapters before starting the first session.
Skyway.app = (() => {
  const {STEP} = Skyway;
  const mobile = Skyway.setupMobile();
  const sound = Skyway.createAudio();
  const simulation = Skyway.createSimulation(Skyway.tower, {
    tune: sound.tune,
    burst: (...args) => renderer.burst(...args),
    wave: (...args) => renderer.wave(...args),
    toast: (...args) => hud.toast(...args),
    onChange: () => hud.refresh(),
    onClearInput: () => input.clearButtons(),
    onReset() {
      renderer.reset();
      hud.reset();
    },
    onWin: () => menus.show("won"),
    onBlocked: (lock, seconds) => hud.toast(menus.nextStep(lock), seconds),
    onRideBlocked() {
      const action = mobile.isMobile() ? "Tap Front" : "Press Space";
      hud.toast(action+" to set your riders down before riding the lift.");
    }
  });
  const renderer = Skyway.createRenderer(simulation.world, document.getElementById("game"));
  const hud = Skyway.createHUD(simulation);
  const menus = Skyway.createMenus(simulation, mobile, sound);
  const input = Skyway.bindInput(simulation, menus, mobile, sound);

  function step() {
    renderer.advance(STEP);
    hud.advance(STEP);
    simulation.step();
  }
  function render() {
    renderer.render();
    hud.updateOverlay();
  }

  let previous=0, elapsed=0;
  function frame(now) {
    if(!menus.mode) {
      elapsed+=Math.min(.09,(now-previous)/1000);
      while(elapsed>=STEP && !menus.mode) {
        step();
        elapsed-=STEP;
      }
      render();
    }
    previous=now;
    requestAnimationFrame(frame);
  }

  simulation.start();
  requestAnimationFrame(frame);
  return {simulation, menus, input, step, render};
})();
