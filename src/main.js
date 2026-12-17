"use strict";

// Keep the browser input, audio context and fullscreen session across the door.
Skyway.app = (() => {
  const {STEP} = Skyway;
  const mobile = Skyway.setupMobile();
  const scenes=[Skyway.apartment,Skyway.rooftops,Skyway.site,Skyway.machinery,Skyway.garden,Skyway.harmony,Skyway.portal];
  const main=document.querySelector("main");
  const status=document.getElementById("saveStatus");
  let timer;
  function notify(message) {
    clearTimeout(timer);
    status.textContent=message;
    status.hidden=false;
    timer=setTimeout(()=>status.hidden=true,message==="Saved"?1300:5500);
  }
  const saves=Skyway.createSaves(scenes,notify);
  const sound=Skyway.createAudio(saves);
  const app={step,render,jumpToScene,get inMenu(){return main.hidden}};
  const title=Skyway.createTitle(scenes,saves,sound,mobile,play,skyway);
  const input=Skyway.bindInput(app,mobile,sound);
  app.input=input;
  let renderer,hud,save,slot,single=false;

  function menu(story=false) {
    sound.stop();
    sound.scene(null);
    app.simulation?.clearInput();
    main.hidden=true;
    document.title="HUNTR/X • Shattered Harmony";
    save=null;
    single=false;
    if(story) title.story(slot);
    else title.home();
  }
  function play(index,mode="continue",scene=0) {
    sound.enableSound();
    slot=index;
    save=saves.select(index);
    single=mode==="scene";
    const resume=mode==="continue";
    if(resume && save.complete) return menu(true);
    if(resume) scene=save.scene;
    load(scenes[scene],saves.arrival(save,scene,resume));
  }
  function skyway() {
    save=null;
    single=false;
    load(Skyway.tower);
  }
  function jumpToScene(number) {
    const scene=scenes[number-1];
    if(!scene) return;
    if(app.menus?.mode) app.menus.closeDialog();
    save=null;
    single=false;
    load(scene);
  }
  function sceneIndex() {
    return scenes.indexOf(app.simulation.world.tower);
  }
  const hooks={
    tune: sound.tune,
    burst: (...args) => renderer.burst(...args),
    wave: (...args) => renderer.wave(...args),
    toast: (...args) => hud.toast(...args),
    onCollect: note=>saves.collect(save,note),
    onChange() {
      hud.refresh();
      const {state}=app.simulation.world;
      if(state.portal) sound.scene(Skyway.portal);
      if(!save || !state.harmony?.fragments) return;
      // The ripple starts Scene 07 in place, without a new simulation.
      if(single) {
        if(state.portal && app.simulation.world.tower===Skyway.harmony) menu(true);
        return;
      }
      saves.checkpoint(save,scenes.indexOf(Skyway.portal),state);
      if(state.portal?.phase==="gather") saves.gather(save);
    },
    onClearInput: input.clearButtons,
    onReset() {
      if(save) saves.restoreNotes(save,app.simulation.world.state);
      renderer.reset();
      hud.reset();
    },
    onWin() {
      const {tower,state}=app.simulation.world;
      if(single) return menu(true);
      if(save) saves.checkpoint(save,state.portal?scenes.length:sceneIndex()+1,state);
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
    title.hide();
    main.hidden=false;
    sound.stop();
    sound.scene(level);
    const simulation = Skyway.createSimulation(level,hooks);
    app.simulation=simulation;
    renderer = Skyway.createRenderer(simulation.world, document.getElementById("game"));
    hud = Skyway.createHUD(simulation);
    sound.updateButton();
    const index=scenes.indexOf(level);
    const next=index>0 && !simulation.harmony && scenes[index+1];
    app.menus = Skyway.createMenus(simulation,mobile,sound,{
      proceed:next && (()=>load(next,simulation.world.state)),
      menu:()=>menu(),skyway,
      selection:save && (()=>menu(true)),
      replay:()=>save ? play(slot,"chapter") : jumpToScene(1)
    });
    simulation.start(arrival);
    render();
  }

  function step() {
    if(app.inMenu) return;
    renderer.advance(STEP);
    hud.advance(STEP);
    app.simulation.step();
  }
  function render() {
    if(app.inMenu) return;
    const guide=Skyway.chapterGuide(app.simulation.world);
    renderer.render(guide);
    hud.updateOverlay(guide);
  }

  let previous=0, elapsed=0;
  function frame(now) {
    if(!app.inMenu && !app.menus.mode) {
      elapsed+=Math.min(.09,(now-previous)/1000);
      while(elapsed>=STEP && !app.inMenu && !app.menus.mode) {
        step();
        elapsed-=STEP;
      }
      render();
    }
    previous=now;
    requestAnimationFrame(frame);
  }

  const direct=["?apartment","?rooftops","?site","?machinery","?garden","?harmony","?portal"].indexOf(location.search);
  if(direct>=0) jumpToScene(direct+1);
  else if(location.search==="?skyway") skyway();
  else {
    menu();
    if(saves.volumes.music>0) sound.enableSound({autoplay:true});
  }
  requestAnimationFrame(frame);
  return app;
})();
