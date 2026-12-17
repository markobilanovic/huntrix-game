"use strict";

Skyway.bindInput = function(app, mobile, sound) {
  const {movementKeys} = Skyway;
  const clearInput=()=>app.simulation?.clearInput();
  const show=which=>app.menus.show(which);
  const {isMobile} = mobile;
  const {enableSound} = sound;

  function press(code) {
    if(app.menus.mode) return;
    if(code==="KeyR") return show("restart");
    if(code==="KeyQ") return show("hint");
    if(code==="KeyH") return show("help");
    if(code==="Escape"||code==="KeyP") return show("pause");
    app.simulation.press(code);
  }

  window.addEventListener("keydown",e=>{
    if(e.altKey || e.metaKey || e.ctrlKey || e.target.matches("input")) return;
    if(e.shiftKey && /^Digit[1-7]$/.test(e.code)) {
      e.preventDefault();
      if(!e.repeat) {enableSound();app.jumpToScene(Number(e.code.at(-1)))}
      return;
    }
    if(app.inMenu) {
      if(!e.repeat && !e.target.closest(".menuSound,.playMusic")) enableSound();
      return;
    }
    if(app.menus.mode || e.shiftKey) return;
    if(["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Tab","Escape"].includes(e.code)) e.preventDefault();
    if(e.code==="Enter" && app.simulation.world.state.story?.playing) e.preventDefault();
    if(!e.repeat) {enableSound();press(e.code)}
  });
  window.addEventListener("keyup",e=>app.simulation?.world.state.keys.delete(e.code));
  function unlock(e) {
    if(!e.target.closest("#sound,.menuSound,.playMusic")) enableSound();
  }
  window.addEventListener("pointerdown",unlock);
  window.addEventListener("pointerup",unlock);
  window.addEventListener("blur",clearInput);
  document.addEventListener("visibilitychange",()=>{
    if(app.inMenu) return;
    const {state}=app.simulation.world;
    if(document.hidden && !app.menus.mode && (state.story?.playing || app.simulation.harmony?.busy() ||
      (state.portal && state.portal.phase!=="gather") || state.site?.powered || (state.fighting && state.patrols.some(d=>d.hp)))) show("pause");
    if(document.hidden) clearInput();
  });
  // Track each finger separately so changing direction never releases a held shot.
  const heldButtons=new Map();
  function clearButtons() {
    for(const button of heldButtons.values()) button.classList.remove("held");
    heldButtons.clear();
  }
  function releaseButton(event) {
    const button=heldButtons.get(event.pointerId);
    heldButtons.delete(event.pointerId);
    if(!button || [...heldButtons.values()].includes(button)) return;
    button.classList.remove("held");
    app.simulation.world.state.keys.delete(button.dataset.key);
  }
  function holdButton(event,button) {
    heldButtons.set(event.pointerId,button);
    button.classList.add("held");
    press(button.dataset.key);
  }
  window.addEventListener("resize",()=>{if(isMobile()) clearInput()});
  document.querySelectorAll("[data-key]").forEach(b=>{
    b.onpointerdown=e=>{
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      holdButton(e,b);
    };
    if(movementKeys.includes(b.dataset.key)) b.onpointermove=e=>{
      if(!heldButtons.has(e.pointerId)) return;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".touch button");
      if(!target || !movementKeys.includes(target.dataset.key) || heldButtons.get(e.pointerId)===target) return;
      releaseButton(e);
      holdButton(e,target);
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=releaseButton;
  });

  return {clearButtons, heldButtons};
};
