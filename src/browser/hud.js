"use strict";

Skyway.createHUD = function(simulation) {
  const {MAX_HP, VIEW, colors, names, powers} = Skyway;
  const {actions, world, pass} = simulation;
  const {state, tower, decks, currentDeck, currentLock, riding, passengers, nextHunter, nearbyLift} = world;
  const $ = id => document.getElementById(id);
  const cards = [...document.querySelectorAll(".hero")];
  const leftHUD=document.querySelector(".location"), rightHUD=document.querySelector(".score");
  const rideButton=document.querySelector('.touch [data-key="KeyV"]');
  const actionButtons=document.querySelectorAll('[data-key="Space"],[data-key="KeyE"]');
  const healthBars=Array.from(cards,card=>{
    const bar=document.createElement("div");
    bar.className="health";
    bar.innerHTML='<span>♥</span>'.repeat(MAX_HP);
    card.querySelector("strong").after(bar);
    return bar;
  });
  $("end").onclick=()=>pass();
  cards.forEach((b,i)=>b.onclick=()=>pass(i));

  let toastTime=0;
  function reset() {
    toastTime=0;
    $("toast").hidden=true;
  }
  function advance(dt) {
    if(toastTime>0 && (toastTime-=dt)<=0) reset();
  }
  function toast(message, seconds=1.8) {
    $("toast").textContent = message;
    $("toast").hidden = false;
    toastTime = seconds;
  }

  function combatHUD() {
    healthBars.forEach((bar,i)=>{
      const p=state.team[i];
      bar.setAttribute("aria-label",p.hp+" of "+MAX_HP+" hearts");
      [...bar.children].forEach((heart,j)=>heart.classList.toggle("empty",j>=p.hp));
      cards[i].classList.toggle("guarding",p.shield || (i===2 && !!state.overhead));
    });
  }

  function actionHUD() {
    const p=state.team[state.active];
    for(const button of actionButtons) {
      const action=actions[state.active][button.dataset.key];
      const pressed=action.pressed?.(p);
      button.disabled=p.safe || !!p.ride || (action.available && !action.available(p));
      button.querySelector("span").textContent=pressed ? "Front" : action.label;
      button.querySelector("use")?.setAttribute("href","#"+action.icon);
      button.style.setProperty("--accent",colors[state.active]);
      if(action.pressed) button.setAttribute("aria-pressed",pressed);
      else button.removeAttribute("aria-pressed");
    }
  }

  function hud() {
    combatHUD();
    actionHUD();
    const deck=currentDeck(), p=state.team[state.active];
    const floorLabel="Floor "+(p.deck+1)+" of "+decks.length;
    $("level").textContent=tower.name+"  /  "+floorLabel;
    $("level").dataset.floor=floorLabel;
    $("place").textContent=deck.name+" "+(deck.dir>0?"→":"←");
    const next=nextHunter();
    $("next").textContent=names[next] || "—";
    $("end").disabled=next==null || !!p.ride;
    $("notes").textContent=state.notes.filter(n=>n.taken).length;
    $("noteTotal").textContent="/ "+state.notes.length;
    $("safe").textContent=state.team.filter(p=>p.safe).length;
    cards.forEach((el,i)=>{
      el.classList.toggle("selected",i===state.active);
      el.setAttribute("aria-pressed",i===state.active);
      el.disabled=state.team[i].safe || !!p.ride;
      el.querySelector("small span").textContent=state.team[i].safe ? "Through portal" :
        state.team[i].ride ? "Riding lift" : riding(state.team[i]) ? "On shield" :
        i===2 && state.overhead ? (passengers().length ? "Carrying "+passengers().length : "Shield up") :
        state.team[i].deck!==p.deck ? "Floor "+(state.team[i].deck+1) :
        state.team[i].shield ? "Front shield" : powers[i];
    });
  }

  function updateOverlay() {
    const {team, active, camera, cameraY}=state;
    const visible=x=>x>camera-36 && x<camera+VIEW+36;
    const pending=currentLock();
    const player=team[active];
    rideButton.classList.toggle("near-lift",!player.safe && !!nearbyLift(player));
    const g=pending?.guardian;
    const highGuardian=g && visible(g.x) && g.y-cameraY<85;
    leftHUD.classList.toggle("fade",(player.x-camera<143 && player.y-cameraY<92) ||
      (highGuardian && g.x-camera<173));
    rightHUD.classList.toggle("fade",(player.x-camera>425 && player.y-cameraY<79) ||
      (highGuardian && g.x-camera>406));
  }

  return {refresh:hud, toast, advance, reset, updateOverlay};
};
