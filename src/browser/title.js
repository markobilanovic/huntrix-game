"use strict";

Skyway.createTitle = function(scenes,saves,sound,mobile,play,skyway) {
  const root=document.getElementById("titleScreen");
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const name=i=>scenes[i].decks[0].name;
  let back;

  function button(parent,label,action,style="",symbol="") {
    const b=document.createElement("button");
    b.className=style;
    if(symbol) b.innerHTML=icon(symbol);
    b.append(label);
    b.onclick=action;
    parent.append(b);
    return b;
  }
  function screen(type,content,onBack) {
    document.removeEventListener("fullscreenchange",settings);
    back=onBack;
    root.hidden=false;
    root.className=type;
    root.innerHTML='<div class="menuFrame"><div class="menuBody">'+content+'</div></div>';
    const frame=root.firstChild, body=frame.firstChild;
    if(back) button(frame,"Back",back,"back","backIcon");
    if(saves.temporary) {
      const warning=document.createElement("small");
      warning.textContent="Storage unavailable. Saves last for this tab only.";
      root.append(warning);
    }
    root.scrollTop=0;
    return body;
  }
  function home() {
    const body=screen("title",`
      <img src="assets/logo.svg" alt="HUNTR/X">
      <div class="subtitle">Shattered Harmony</div>
      <div class="choices"></div>
      <section class="musicPlayer" aria-label="Music player">
        <div class="trackInfo">
          <div class="record" aria-hidden="true">${icon("note")}</div>
          <div>
            <div class="trackLabel"><span class="equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
              <span class="trackStatus"></span></div>
            <strong aria-live="polite"></strong>
          </div>
        </div>
        <div class="transport"></div>
      </section>`);
    const choices=body.querySelector(".choices");
    const last=saves.last;
    if(last>=0) button(choices,"Continue",()=>play(last),"gold","playIcon");
    button(choices,"Story Mode",slots,last<0?"gold":"","bookIcon");
    button(choices,"Seoul Skyway",skyway,"","skyIcon");
    button(choices,"Settings",settings,"","settingsIcon");
    const transport=body.querySelector(".transport");
    function control(label,action,style,symbol) {
      const b=button(transport,"",action,style,symbol);
      b.title=label;
      b.setAttribute("aria-label",label);
    }
    control("Previous track",()=>sound.changeTrack(-1),"previousTrack","skipTrack");
    control("Play music",sound.togglePlayback,"playMusic","playIcon");
    control("Next track",()=>sound.changeTrack(1),"nextTrack","skipTrack");
    control("Mute sound",sound.toggle,"menuSound","volume");
    transport.append(sound.volumeSlider("music","Music volume"));
    sound.updateButton();
  }

  // Paint a still of the scene without running gameplay or showing puzzle guides.
  function thumbnail(parent,index) {
    const level=scenes[index];
    if(level===Skyway.apartment) {
      const img=new Image();
      img.alt="";
      img.src="assets/apartment.png";
      parent.append(img);
      return;
    }
    const canvas=document.createElement("canvas");
    canvas.width=Skyway.VIEW;
    canvas.height=Skyway.HEIGHT;
    parent.append(canvas);
    const sim=Skyway.createSimulation(level);
    sim.start();
    const {state}=sim.world;
    if(level.previewX!=null) state.camera=level.previewX;
    if(level===Skyway.portal) {
      state.time=Skyway.portal.land;
      state.portal.phase="gone";
    }
    Skyway.createRenderer(sim.world,canvas,true);
  }
  function slots() {
    const body=screen("saves",`
      <div class="kicker">Story Mode</div><h2>Choose a save</h2>
      <div class="slotGrid"></div>`,home);
    const grid=body.querySelector(".slotGrid");
    saves.slots.forEach((save,i)=>{
      const card=document.createElement("div");
      card.className="slot"+(i===saves.last?" recent":"");
      grid.append(card);
      if(!save) {
        const add=button(card,"New Game",()=>play(i),"empty","addIcon");
        add.setAttribute("aria-label","New Game · Save "+(i+1));
        return;
      }
      const open=button(card,"",()=>story(i),"filled");
      open.innerHTML=`<div class="art"></div><strong></strong>
        <span class="slotMeta">${save.complete?"Chapter complete":"Chapter 1"}
        <span>${icon("note")}${save.notes.length}/${saves.total}</span></span>
        <span class="locationName">${name(save.scene)}</span>`;
      open.querySelector("strong").textContent=save.name;
      thumbnail(open.firstChild,save.scene);
      const pencil=button(card,"",()=>edit(i),"pencil","editIcon");
      pencil.setAttribute("aria-label","Edit "+save.name);
    });
  }

  function story(i) {
    const save=saves.slots[i];
    const body=screen("chapters",`
      <div class="kicker">Chapter 1</div><h2>${scenes[0].name}</h2>
      <div class="sceneGrid"></div><div class="storyActions"></div>`,slots);
    const tag=document.createElement("span");
    tag.className="saveName";
    tag.textContent=save.name;
    body.parentElement.append(tag);
    const grid=body.querySelector(".sceneGrid");
    scenes.forEach((scene,j)=>{
      const locked=j>save.scene, current=!save.complete && j===save.scene;
      const card=button(grid,"",()=>current?play(i):play(i,"scene",j),"scene"+(current?" current":""));
      card.disabled=locked;
      const label=locked?"???":name(j);
      card.setAttribute("aria-label",locked?"Locked scene "+(j+1):(current?"Continue ":"Replay ")+label);
      card.innerHTML=`<div class="art">${locked?icon("lockIcon"):""}</div>
        <span class="number">0${j+1}</span><strong>${label}</strong>`;
      if(!locked) {
        thumbnail(card.firstChild,j);
        const badge=document.createElement("span");
        badge.className="badge";
        badge.innerHTML=icon(current?"playIcon":"checkIcon");
        card.append(badge);
      }
    });
    const actions=body.querySelector(".storyActions");
    if(save.scene>0) button(actions,"Replay Chapter",()=>play(i,"chapter"),save.complete?"gold":"","reset");
    if(!save.complete) button(actions,"Continue Adventure",()=>play(i),"gold","playIcon");
  }

  function edit(i) {
    const save=saves.slots[i];
    const body=screen("panel",`
      <h2>Edit save</h2>
      <form><label for="saveName">Save name</label>
      <input id="saveName" maxlength="20" required autocomplete="off">
      <button class="gold">Save changes</button></form>`,slots);
    const field=body.querySelector("input");
    field.value=save.name;
    body.querySelector("form").onsubmit=e=>{
      e.preventDefault();
      if(!field.value.trim()) return field.focus();
      save.name=field.value.trim();
      saves.write();
      slots();
    };
    button(body,"Delete save",()=>confirmDelete(i),"danger");
  }
  function confirmDelete(i) {
    const body=screen("panel",`
      <h2>Delete save?</h2><p>All progress in <strong></strong> will be lost. This can't be undone.</p>`,()=>edit(i));
    body.querySelector("strong").textContent=saves.slots[i].name;
    button(body,"Cancel",()=>edit(i),"gold");
    button(body,"Delete permanently",()=>{saves.remove(i);slots()},"danger");
  }
  function settings() {
    const body=screen("panel","<h2>Settings</h2>",home);
    sound.addControls(body);
    button(body,sound.muted?"Sound off":"Sound on",()=>{
      document.getElementById("sound").click();
      settings();
    },"",sound.muted?"mute":"volume");
    if(mobile.canFullscreen()) button(body,document.fullscreenElement?"Exit fullscreen":"Enter fullscreen",
      ()=>document.getElementById("fullscreen").click(),"","fullscreenIcon");
    document.addEventListener("fullscreenchange",settings);
    button(body,"Controls",controls,"","pad");
  }
  function controls() {
    const touch=mobile.isMobile();
    screen("panel",`<h2>Controls</h2>
      <p>${touch?"Hold an arrow to move. Tap a portrait to switch hunters.":"Move with A / D or ← / →. Switch with 1 / 2 / 3 or Tab."}</p>
      <table><thead><tr><th>Hunter</th><th>${touch?"Action":"Space"}</th><th>${touch?"Extra":"E"}</th></tr></thead>
      <tbody><tr><td>Rumi</td><td>Jump</td><td>Drop</td></tr>
      <tr><td>Mira</td><td>Fire</td><td>Kick</td></tr>
      <tr><td>Zoey</td><td>Raise / Lower</td><td>Turn</td></tr></tbody></table>
      <p>${touch?"Tap pause for game options.":"Press P to pause or H for help."}</p>`,settings);
  }
  window.addEventListener("keydown",event=>{
    if(root.hidden || event.altKey || event.metaKey || event.ctrlKey) return;
    if(event.key==="Escape") {back?.();return}
    if(!event.key.startsWith("Arrow") || event.target.matches("input:not([type=range])") ||
      (event.target.matches("input") && ["ArrowLeft","ArrowRight"].includes(event.key))) return;
    const buttons=[...root.querySelectorAll("button:enabled,input[type=range]")];
    const current=buttons.indexOf(document.activeElement);
    const dir=["ArrowRight","ArrowDown"].includes(event.key)?1:-1;
    event.preventDefault();
    buttons[current<0?0:(current+dir+buttons.length)%buttons.length].focus();
  });
  function hide() {
    root.hidden=true;
    root.replaceChildren();
    document.removeEventListener("fullscreenchange",settings);
  }
  return {home,story,hide};
};
