"use strict";

Skyway.createAudio = function(preferences) {
  let audio, music, muted = preferences.muted, level=null, paused=false;
  const {volumes}=preferences;
  const buses={};
  const button=document.getElementById("sound");
  const playing=new Set();
  function stop() {
    for(const source of playing) source.stop();
    playing.clear();
  }
  function updateButton() {
    for(const control of [button,document.querySelector(".menuSound")]) {
      if(!control) continue;
      const silent=audio?.state!=="running" && !muted && !!window.AudioContext &&
        (control!==button || !!document.querySelector("main.intro"));
      control.classList.toggle("silent",silent);
      control.querySelector("use").setAttribute("href",muted || silent?"#mute":"#volume");
      control.title=silent?"Enable sound":muted?"Turn sound on":"Mute sound";
      control.setAttribute("aria-label",control.title);
    }
  }
  function updateLevels() {
    if(!audio) return;
    const silent=muted || document.hidden;
    buses.effects.gain.setTargetAtTime(silent?0:volumes.effects/100,audio.currentTime,.012);
    const volume=volumes.music/100 * (paused ? .55 : 1);
    buses.music.gain.setTargetAtTime(silent?0:volume,audio.currentTime,silent ? .012 : .06);
  }
  document.addEventListener("visibilitychange",updateLevels);
  function enableSound() {
    if (muted || !window.AudioContext) return;
    if(!audio) {
      audio=new AudioContext();
      audio.onstatechange=updateButton;
      for(const key of Object.keys(volumes)) {
        const bus=buses[key]=audio.createGain();
        bus.gain.value=0;
        bus.connect(audio.destination);
      }
      music=Skyway.createMusic(audio,buses.music);
      music.setScene(level);
      updateLevels();
      updateButton();
    }
    // A blocked autoplay attempt can stay pending until the first menu gesture.
    if (audio.state === "suspended") audio.resume().catch(updateButton);
  }
  function tune(pitches, duration=.09, peak=.095) {
    if (!audio || muted || !volumes.effects) return;
    if(duration>=.15 || pitches.length>=4) music.accent(duration*(pitches.length*.77+1));
    pitches.forEach((freq, i) => {
      const t = audio.currentTime + i * duration * .77;
      const source = audio.createOscillator(), vol = audio.createGain();
      source.type = "triangle";
      source.frequency.value = freq;
      vol.gain.setValueAtTime(.0001, t);
      vol.gain.exponentialRampToValueAtTime(peak, t+.012);
      vol.gain.exponentialRampToValueAtTime(.0001, t + duration * 2);
      source.connect(vol).connect(buses.effects);
      playing.add(source);
      source.onended=()=>playing.delete(source);
      source.start(t);
      source.stop(t + duration * 2);
    });
  }
  function toggle(event) {
    if(!event.currentTarget.classList.contains("silent")) preferences.muted=muted=!muted;
    if(muted) stop();
    else { enableSound(); tune([494,659]); }
    updateLevels();
    updateButton();
  }
  button.onclick=toggle;

  function addControls(parent) {
    const controls=document.createElement("div");
    controls.className="volumes";
    for(const [key,name] of [["music","Music"],["effects","Sound effects"]]) {
      const label=document.createElement("label");
      const slider=document.createElement("input");
      const readout=document.createElement("span");
      readout.setAttribute("aria-hidden","true");
      slider.type="range";
      slider.value=volumes[key];
      slider.setAttribute("aria-label",name);
      function display() {
        readout.textContent=slider.value+"%";
        slider.setAttribute("aria-valuetext",readout.textContent);
      }
      display();
      slider.oninput=()=>{
        volumes[key]=slider.valueAsNumber;
        display();
        updateLevels();
        preferences.write(false);
      };
      if(key==="effects") slider.onchange=()=>tune([523,784]);
      label.append(name,slider,readout);
      controls.append(label);
    }
    parent.append(controls);
  }

  function scene(next) { level=next; music?.setScene(level); }
  function pause(value) { paused=value; updateLevels(); }

  return {enableSound,tune,stop,updateButton,scene,pause,toggle,addControls,get muted() { return muted }};
};
