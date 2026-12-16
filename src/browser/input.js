"use strict";

Skyway.bindInput = function(simulation, menus, mobile, sound) {
  const {movementKeys} = Skyway;
  const {world, clearInput} = simulation;
  const {state} = world;
  const {keys} = state;
  const {show} = menus;
  const {isMobile} = mobile;
  const {enableSound} = sound;

  function press(code) {
    if(menus.mode) return;
    if(code==="KeyR") return show("restart");
    if(code==="KeyQ") return show("hint");
    if(code==="KeyH") return show("help");
    if(code==="Escape"||code==="KeyP") return show("pause");
    simulation.press(code);
  }

  window.addEventListener("keydown",e=>{
    if(menus.mode || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if(["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Tab","Escape"].includes(e.code)) e.preventDefault();
    if(!e.repeat) {enableSound();press(e.code)}
  });
  window.addEventListener("keyup",e=>keys.delete(e.code));
  window.addEventListener("pointerdown",enableSound);
  window.addEventListener("blur",clearInput);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden && !menus.mode && state.fighting && state.patrols.some(d=>d.hp)) show("pause");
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
    keys.delete(button.dataset.key);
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
