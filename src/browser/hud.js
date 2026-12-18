"use strict";

Skyway.createHUD = function(simulation) {
  const {MAX_HP, VIEW, colors, powers} = Skyway;
  const {actions, world, pass} = simulation;
  const {state, tower, decks, currentDeck, currentLock, riding, passengers, nearbyLift} = world;
  const $ = id => document.getElementById(id);
  const cards = [...document.querySelectorAll(".hero")];
  const leftHUD=document.querySelector(".location"), rightHUD=document.querySelector(".score");
  const rideButton=document.querySelector('.touch [data-key="UseLift"]');
  const actionButtons=document.querySelectorAll('[data-key="Space"],[data-key="KeyE"]');
  const healthBars=Array.from(cards,card=>{
    const existing=card.querySelector(".health");
    if(existing) return existing;
    const bar=document.createElement("div");
    bar.className="health";
    bar.innerHTML='<span>♥</span>'.repeat(MAX_HP);
    card.querySelector("strong").after(bar);
    return bar;
  });
  cards.forEach((b,i)=>b.onclick=()=>pass(i));

  const home=tower===Skyway.apartment;
  const outside=tower===Skyway.rooftops;
  document.querySelector("main").classList.toggle("intro",home);
  const progress=$("filmProgress"), narration=$("narration");
  progress.hidden=narration.hidden=$("skip").hidden=!home;
  const {site,garden,harmony}=simulation;
  const offer=$("offer");
  offer.hidden=true;
  offer.onclick=garden ? ()=>simulation.press("ArrowUp") : null;
  if(home || outside || site || garden || harmony) {
    document.title="HUNTR/X • Shattered Harmony";
    rightHUD.hidden=home;
    if(harmony) {
      document.querySelector(".stage").setAttribute("aria-label",tower.decks[0].name);
      $("game").setAttribute("aria-label","Stand one hunter on each of the three circles. Press Q for a hint.");
      $("safe").parentElement.title="Voices in harmony";
    } else if(garden) {
      document.querySelector(".stage").setAttribute("aria-label",tower.decks[0].name);
      $("game").setAttribute("aria-label","Catch up with Derpy. Press Q for a hint.");
      $("safe").parentElement.title="Hunters by the purple glow";
    } else if(site) {
      const destination=tower.crane?"garden entrance":"crane";
      document.querySelector(".stage").setAttribute("aria-label",tower.decks[0].name);
      $("game").setAttribute("aria-label","Bring all three hunters to the "+destination+". Press Q for a hint.");
      $("safe").parentElement.title="Hunters at the "+destination;
    } else if(outside) {
      document.querySelector(".stage").setAttribute("aria-label","Seoul rooftops");
      $("game").setAttribute("aria-label","Follow Derpy. Bring all three hunters to the fence on the right. Press H for help.");
      $("safe").parentElement.title="Hunters at the construction fence";
    } else {
      document.querySelector(".stage").setAttribute("aria-label","Apartment overlooking Seoul");
      $("game").setAttribute("aria-label","Opening movie. Press Enter to skip to the rooftop chase.");
    }
    document.querySelector(".lift-keys").hidden=true;
    rideButton.hidden=true;
    $("skip").onclick=()=>simulation.press("Enter");
  } else {
    document.title="HUNTR/X • Seoul Skyway";
    rightHUD.hidden=$("notes").parentElement.hidden=rideButton.hidden=false;
    document.querySelector(".lift-keys").hidden=false;
    document.querySelector(".stage").setAttribute("aria-label","Rooftop platformer");
    $("game").setAttribute("aria-label","Guide all three hunters to the summit portal. Press H for help.");
    $("safe").parentElement.title="Hunters through the portal";
    $("speech").hidden=true;
  }

  function storyHUD() {
    const {follow,line}=state.story;
    if(home) narration.querySelector("span").textContent=state.story.caption;
    const chapter="Chapter "+(tower.chapter ?? 1);
    $("level").textContent=chapter+"  /  "+(home ? tower.name : currentDeck().name);
    $("level").dataset.floor=chapter;
    $("place").textContent=follow ? "Follow Derpy! →" : currentDeck().name;
    if(site) {
      const s=state.site;
      if(tower.chapter!==1) $("place").textContent=tower.name;
      else if(tower.crane) {
        $("place").textContent=s.boards?"Blocked passage →":!s.clear?"Unstable scaffold →":
          s.lowering?"Lowering platform…":s.hoist<1?"Crane controls ↑":
          s.powered?"Power surge →":!s.opening?"Locked gate →":"Garden entrance →";
      } else $("place").textContent=!s.clear?"Unstable scaffold →":s.powered?"Power surge →":
        s.boards?"Maintenance passage →":!s.opening?"Locked gate →":"Meet at the crane →";
    }
    if(harmony) {
      const h=state.harmony;
      if(state.portal) {
        const title=Skyway.portal.decks[0].name;
        $("level").textContent="Chapter 1  /  "+title;
        document.querySelector(".stage").setAttribute("aria-label",title);
        $("place").textContent=state.portal.phase==="ripple"?"A ripple in the garden":
          state.portal.phase==="gather"?"Follow Derpy! →":state.portal.phase==="gone"?"Where did he go?":"Derpy, wait!";
        $("safe").parentElement.title="Hunters at the portal";
        $("game").setAttribute("aria-label","Bring all three hunters to the glowing portal on the right.");
      } else $("place").textContent=h.fragments?"Fragment recovered!":
        harmony.busy()?"HUNTR/X Harmony":"One per circle";
    }
    if(garden) {
      const g=state.garden;
      $("place").textContent=g.phase==="recovered"?"Follow the glow →":
        g.phase==="loose"?"Pick up the crystal":g.offered?"Dinner time!":
        g.phase==="wait"?"Distract Derpy":"Catch up with Derpy";
    }
    if(outside || site || garden || harmony) {
      $("notes").parentElement.hidden=!state.notes.length;
      const b=state.bridge;
      $("notes").textContent=state.notes.filter(n=>n.taken).length;
      $("noteTotal").textContent="/ "+state.notes.length;
      $("safe").textContent=(b || state.site || state.garden || state.portal || state.harmony).ready;
      if(b?.moving) $("place").textContent="Bridge extending…";
      else if(b?.progress===1) $("place").textContent="Regroup at the fence →";
    }
    const bubble=$("speech");
    bubble.hidden=!line;
    if(line && bubble.querySelector("span").textContent!==line.text) {
      bubble.style.setProperty("--accent",colors[line.speaker]);
      bubble.style.setProperty("--pos",line.speaker*50+"%");
      bubble.querySelector("strong").textContent=Skyway.names[line.speaker];
      bubble.querySelector("span").textContent=line.text;
    }
  }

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
    if(home || outside || site || garden || harmony) storyHUD();
    else towerHUD(deck,p);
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

  function towerHUD(deck,p) {
    const floorLabel="Floor "+(p.deck+1)+" of "+decks.length;
    $("level").textContent=tower.name+"  /  "+floorLabel;
    $("level").dataset.floor=floorLabel;
    $("place").textContent=deck.name+" "+(deck.dir>0?"→":"←");
    $("notes").textContent=state.notes.filter(n=>n.taken).length;
    $("noteTotal").textContent="/ "+state.notes.length;
    $("safe").textContent=state.team.filter(p=>p.safe).length;
  }

  const rightControls=document.querySelectorAll('#moveRight, .touch [data-key="ArrowRight"]');
  function updateOverlay(guide) {
    if(home) {
      progress.style.transform="scaleX("+state.time/tower.shots.end+")";
      return;
    }
    const {arrived,hero,key}=guide || {};
    const canSwitch=!!state.team[state.active].floor;
    cards.forEach((card,i)=>{
      card.classList.toggle("arrived",!!arrived?.[i]);
      const needed=arrived ? arrived[state.active] && !arrived[i] : hero===i;
      card.classList.toggle("suggested",canSwitch && i!==state.active && needed);
    });
    const action=hero===state.active && key;
    for(const button of actionButtons) button.classList.toggle("suggested",action===button.dataset.key);
    const goRight=(action && state.bridge) || (guide?.exit && !arrived[state.active]);
    for(const control of rightControls) control.classList.toggle("suggested",!!goRight);

    if(garden) offer.hidden=!garden.canOffer();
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
