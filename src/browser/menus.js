"use strict";

Skyway.createMenus = function(simulation, mobile, sound, {proceed,menu,selection,skyway,replay}) {
  const {names, colors} = Skyway;
  const {world, start, clearInput} = simulation;
  const {state, tower, currentDeck, currentLock, summit} = world;
  const {isMobile, canFullscreen, enterLandscape} = mobile;
  const dialog = document.querySelector("dialog");
  const home=tower===Skyway.apartment;
  const outside=tower===Skyway.rooftops;
  const {site,garden,harmony}=simulation;
  const story=home || outside || site || garden || harmony;
  const machinery=!!tower.crane;
  let mode="";
  const $ = id => document.getElementById(id);

  function nextStep(lock) {
    const p=state.team[state.active], deck=currentDeck();
    if(harmony) return harmony.hint();
    if(garden) return garden.hint();
    if(site) return site.hint();
    if(home) return "Resume the movie, or use Skip or Enter to start the rooftop chase.";
    if(outside) {
      const b=state.bridge;
      if(b.moving) return "The bridge is extending. Green lights mean it’s ready.";
      if(b.progress===1) return "Bring all three hunters to the striped fence on the right. You can cross the bridge either way.";
      if(state.team[0].x>=tower.gap.right-2) return "Walk Rumi onto the amber switch beside the cable on the far roof.";
      return "Follow Derpy to the gap between the buildings.";
    }
    if(p.safe) return "Switch to the next hunter to bring her through.";
    if(lock?.guardian) {
      const g=lock.guardian;
      if(g.armored) return "Block a cyan shot with Zoey to reflect it at the guardian.";
      if(g.height>100) return "Lift Rumi with Zoey, then jump into the purple guardian.";
      return "Jump into the moving purple guardian with Rumi.";
    }
    if(lock && (lock.x-p.x)*deck.dir>0) {
      if(state.active===0) return lock.raised ? "Jump from the lower balcony or Zoey’s shield onto the high roof." :
        "Jump over the pink seal using the roof above it.";
      return lock.raised ? "Raise Mira on Zoey’s shield so she can kick the high seal." :
        "Mira can kick through the pink seal at close range.";
    }
    if(deck===summit) return "Walk left through the portal with each hunter.";
    if(deck.climbable && state.active===0) return "Climb the balconies or take the blue lift on the right.";
    const side=deck.dir>0?"right":"left";
    return isMobile() ? "Tap Use lift on the blue lift to the "+side+"." : "Ride the blue lift on the "+side+" with ↑.";
  }

  function hint() {
    const lock=currentLock();
    let text="<p><strong>"+nextStep(lock)+"</strong></p>";
    if(outside && !state.bridge.progress && state.team[0].x<tower.gap.right-2) {
      const jump=isMobile()?"tap Jump":"press Space";
      text+="<p>Choose Rumi. Hold right at the edge and "+jump+". Keep moving right onto the amber switch to extend the bridge.</p>";
    }
    if(story) return text;
    if(lock?.guardian?.armored) text+="<p>Face the incoming shot with Zoey’s front shield, or raise it under the guardian. Once the armor breaks, switch to Rumi and jump into the purple guardian.</p>";
    if(isMobile()) {
      if(lock?.guardian?.height>100) text+="<p>Move Zoey beside Rumi and tap Raise. Carry her under the guardian, tap Rumi’s portrait and Jump as it approaches.</p>";
      text+=lock?.raised ? "<p>After breaking the chain, raise Mira on the shield. Carry her to the seal, switch to Mira, face left and tap Kick.</p>" :
        lock ? "<p>Hold Fire with Mira to clear demons. Once the chain breaks, face the pink seal and tap Kick beside it.</p>" :
        "<p>Rumi can jump from a balcony’s edge or tap Drop to go through it.</p>";
      return text+"<p>Tap Use lift at a blue lift. Each hunter travels separately.</p>";
    }
    if(lock?.guardian?.height>100) text+="<p>Stand beside Rumi with Zoey and press Space. Carry her under the guardian’s flight path. Switch to Rumi and jump as it approaches. If you miss, try again from the shield.</p>";
    if(lock?.raised) text+="<p>Once the guardian is gone, press Space with Zoey beside Mira. Carry her toward the seal, then switch to Mira, face left and press E to kick.</p>";
    else if(lock) text+="<p>Once the guardian is gone, Mira can kick the pink seal with E. Hold Space with Mira to clear the other demons.</p>";
    else if(state.active===0) text+="<p>Walk toward each balcony’s edge before jumping. Press E to drop through an open balcony.</p>";
    return text+"<p>All lifts work from the start. Stand on a blue pad and press ↑ to go up or ↓ to go down. Each hunter travels separately.</p>";
  }

  function closeDialog() {
    sound.pause(false);
    dialog.close(); mode=""; clearInput();
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function helpText() {
    const mobile=isMobile();
    if(story) {
      const move=mobile ? "Hold an arrow to walk. Tap a portrait to switch." :
        "Walk with A / D or the arrows. Switch with 1, 2, 3, Tab or a portrait.";
      const actions=mobile ? "Try Jump, Fire and Kick, or Raise and Turn with the action buttons." :
        "Space lets Rumi jump, Mira fire or Zoey raise and lower her shield. E lets Mira kick or Zoey turn.";
      return "<p>"+move+" Switch on the floor or on Zoey’s shield.</p><p>"+actions+
        (state.portal ? "</p><p>Walk everyone to the portal on the right. Each hunter waits where you leave her until the whole team arrives.</p>" :
          harmony ? "</p><p>Stand one hunter on each glowing circle. Leave her there and switch. All three sing automatically.</p>" :
          garden ? "</p><p>Walk up to Derpy. Tap Offer ramyeon near the bowl or press ↑ or W. Any hunter can pick up the crystal.</p>" :
          machinery ? "</p><p>Lower the platform and bring everyone to the garden entrance. Switch hunters to leave a shield in place. Use Hint for the current obstacle.</p>" :
          site ? "</p><p>Use both shield positions and Mira’s attacks. Park a hunter in place by switching to another. Bring everyone to the crane.</p>" :
          outside ? "</p><p>Bring all three hunters to the fence. Gold notes are optional. A missed jump returns you to safety.</p>" :
          "</p><p>The chase starts automatically after the movie. Use Skip or Enter to go straight to the rooftops.</p>");
    }
    const intro=mobile ?
      "Hold an arrow to move. Slide between arrows to turn. Tap a portrait on solid ground or on the shield to switch hunters." :
      "Guide each hunter to the summit portal. Walk with <strong>A / D</strong> or arrows. Switch on solid ground with <strong>1, 2, 3</strong>, a portrait or <strong>Tab</strong>.";
    const tips=mobile ?
      ["Jump into purple guardians to break their chains. Tap Drop to go through a balcony.",
       "Hold Fire to shoot while moving. Face an exposed pink seal up close and tap Kick.",
       "Tap Raise beside teammates to lift them. Walk to carry them. Landing on the raised shield starts riding automatically. Tap Front to lower the shield or Turn to face the other way. Block cyan shots to reflect them."] :
      ["Press Space to jump into purple winged guardians. Breaking the chain exposes a pink seal. Press E to drop through open balconies.",
       "Hold Space to shoot nearby demons. Face a pink seal and press E to kick it.",
       "Space switches the shield between front and overhead. E turns Zoey in place. Lift nearby teammates and walk to carry them. Landing on the raised shield starts riding automatically. Press Space to set them down. Block cyan shots to reflect them."];
    const travel=mobile ?
      "Tap Use lift at a blue lift. Bring each hunter to the summit portal. Gold notes restore health. Tap the light bulb for a hint." :
      "Stand on a blue lift and press <strong>↑</strong> to go up or <strong>↓</strong> to go down or tap <strong>Use lift</strong>. Each hunter travels separately. The map shows their positions on every floor.</p>"+
      "<p>Gold notes heal whoever collects them. They are optional. Press <strong>Q</strong> for a hint.";
    return "<p>"+intro+"</p>"+tips.map((s,i)=>
      '<article><i style="--pos:'+i*50+'%"></i><div><strong style="color:'+colors[i]+'">'+names[i]+'</strong> '+s+'</div></article>').join("")+
      "<p>"+travel+"</p>";
  }
  function completion() {
    const collected=state.notes.filter(n=>n.taken).length;
    const notes=collected+(state.notes.length?" / "+state.notes.length:"");
    return "<p><strong>First Honmoon fragment recovered</strong></p>"+
      "<p>Gold notes · "+notes+" &nbsp; Hunters safe · "+state.portal.ready+" / "+state.team.length+"</p>"+
      "<p>Next chapter · <strong>The Midnight Subway</strong><br>Not yet available</p>";
  }

  function show(which) {
    clearInput();
    if(home) sound.stop();
    sound.pause(which!=="won");
    mode=which;
    const help=which==="help"||which==="hint", won=which==="won", restart=which==="restart";
    dialog.querySelector(".close").hidden=won;
    $("eyebrow").textContent=story ? "Chapter 1  /  "+tower.name : tower.name+"  /  Floor "+(currentDeck().deck+1);
    const chapterComplete=won && !!state.portal;
    $("reunited").hidden=!(won && story);
    const title=state.portal?Skyway.portal.decks[0].name:currentDeck().name;
    $("modalTitle").textContent=chapterComplete?"Chapter complete!":which==="hint"?title:help?"How to play":won?(garden?"Crystal recovered!":machinery?"Garden entrance":site?"At the crane!":outside?"Team reunited!":"Summit cleared!"):restart?"Restart level?":"Paused";
    $("copy").innerHTML=which==="hint"?hint():help?helpText() :
      chapterComplete ? completion() :
      state.portal && restart ? "Regroup in the restored garden? You keep the fragment and all collected notes." :
      harmony && restart ? (state.harmony.fragments ? "Return to the restored garden? You keep the fragment and notes." : "Try the circles again? You keep the crystal and notes.") :
      garden && won ? "<p>The crystal points beyond the flowers. All three hunters are ready to investigate.</p>" :
      garden && restart ? "Replay Derpy’s encounter? You keep your rooftop notes." :
      machinery && won ? "<p>All three hunters reached the garden walkway. Derpy’s hiding among the plants.</p>" :
      machinery && restart ? "Reset the platform and gate? You’ll restart at the machinery with your rooftop notes." :
      site && won ? "<p>All three hunters made it through the construction site. Derpy ran ahead to the crane.</p>" :
      site && restart ? "Restart at the fence? This resets the equipment and obstacles. You keep your rooftop notes." :
      outside && won ? "<p>All three hunters reached the fence. Derpy slipped into the construction site.</p><p>Gold notes collected · "+state.notes.filter(n=>n.taken).length+" / "+state.notes.length+"</p>" :
      outside && restart ? (selection?"Reset the bridge? Collected notes stay saved.":"Restart on the terrace? This resets the bridge and both notes.") :
      home && restart ? "Return home and replay the opening story?" :
      won ? '<p>All three hunters reached the portal. You collected '+state.notes.filter(n=>n.taken).length+' of '+state.notes.length+' gold notes.</p>' :
      restart ? "This resets all three hunters, seals and notes." : nextStep(currentLock());
    if(which==="pause") sound.addControls($("copy"));
    $("copy").scrollTop=0;
    $("actions").replaceChildren();
    function button(label,fn,primary) {
      const b=document.createElement("button");
      b.textContent=label; b.className=primary?"primary":"secondary";
      if(won && proceed && primary) b.classList.add("continue");
      b.onclick=()=>{closeDialog();fn?.()};
      $("actions").append(b);
    }
    if(story && ((won && !proceed) || which==="pause")) {
      button("Play Seoul Skyway",skyway);
    }
    if(won || which==="pause") {
      if(selection && (chapterComplete || which==="pause")) button("Scene select",selection);
      button("Main menu",menu);
    }
    if(chapterComplete) {
      button("Replay chapter",replay,true);
    } else if(won) {
      if(outside) button("Replay opening",replay);
      button(garden?"Replay garden":machinery?"Replay machinery":site?"Replay site":outside?"Replay rooftops":"Play again",start,!proceed);
      if(proceed) button(garden?"Enter clearing":outside?"Enter site":machinery?"Enter garden":"To the crane",proceed,true);
    } else if(restart) {
      button("Cancel");button("Restart",start,true);
    } else {
      if(!help) {
        if(isMobile()) button("How to play",()=>show("help"));
        button(sound.muted?"Unmute":"Mute",()=>{$("sound").click();show("pause")});
        if(isMobile()) {
          if(document.fullscreenElement) button("Exit fullscreen",()=>document.exitFullscreen());
          else if(canFullscreen()) button("Fullscreen",enterLandscape);
          button("Restart",()=>show("restart"));
        } else button("Restart",start);
      }
      button(help?"Got it":"Resume",null,true);
    }
    dialog.showModal();
    dialog.querySelector(".primary").focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault(); if(mode!=="won") closeDialog()};
  dialog.querySelector(".close").onclick=closeDialog;
  $("hint").onclick=()=>show("hint");
  $("help").onclick=()=>show("help");
  $("pauseBtn").onclick=()=>show("pause");
  $("restart").onclick=()=>show("restart");

  return {show, closeDialog, nextStep, get mode() { return mode }};
};
