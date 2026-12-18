"use strict";

Skyway.createAudio = function(preferences) {
  let audio, music, muted = preferences.muted, level=null, paused=false;
  const {volumes}=preferences;
  const buses={};
  const button=document.getElementById("sound");
  const playing=new Set();
  const tracks=Skyway.menuTracks;
  let selected=0, pausedAt=null;
  function syncTrack(offset=0) {
    music?.setScene(level,pausedAt===null?tracks[selected].id:null,offset);
  }
  function changeTrack(step) {
    selected=(selected+step+tracks.length)%tracks.length;
    pausedAt=null;
    enableSound();
    syncTrack();
    updateButton();
  }
  function togglePlayback() {
    if(pausedAt===null && audio?.state==="running") {
      pausedAt=music.position();
      syncTrack();
    } else {
      const offset=pausedAt ?? 0;
      pausedAt=null;
      if(!audio && muted) preferences.muted=muted=false;
      enableSound();
      syncTrack(offset);
    }
    updateButton();
  }
  function stop() {
    for(const source of playing) source.stop();
    playing.clear();
  }
  function updateButton() {
    for(const control of [button,document.querySelector(".menuSound")]) {
      if(!control) continue;
      const silent=control===button && audio?.state!=="running" && !muted &&
        !!window.AudioContext && !!document.querySelector("main.intro");
      control.classList.toggle("silent",silent);
      control.querySelector("use").setAttribute("href",muted || silent?"#mute":"#volume");
      control.title=silent?"Enable sound":muted?"Turn sound on":"Mute sound";
      control.setAttribute("aria-label",control.title);
    }
    const player=document.querySelector(".musicPlayer");
    if(!player) return;
    const running=pausedAt===null && audio?.state==="running";
    const silent=muted || !volumes.music;
    player.classList.toggle("playing",running && !silent);
    const title=player.querySelector("strong");
    if(title.textContent!==tracks[selected].title) title.textContent=tracks[selected].title;
    player.querySelector(".trackStatus").textContent=pausedAt!==null?"Paused":
      silent?"Muted":running?"Now playing":"Soundtrack";
    const play=player.querySelector(".playMusic");
    play.title=running?"Pause music":"Play music";
    play.setAttribute("aria-label",play.title);
    play.querySelector("use").setAttribute("href",running?"#pause":"#playIcon");
  }
  function updateLevels() {
    if(!audio) return;
    const silent=muted || document.hidden;
    buses.effects.gain.setTargetAtTime(silent?0:volumes.effects/100,audio.currentTime,.012);
    const volume=volumes.music/100 * (paused ? .55 : 1);
    buses.music.gain.setTargetAtTime(silent?0:volume,audio.currentTime,silent ? .012 : .06);
  }
  document.addEventListener("visibilitychange",updateLevels);
  function enableSound({autoplay=false}={}) {
    if (muted || !window.AudioContext) return;
    if(!audio) {
      audio=new AudioContext();
      audio.onstatechange=()=>{
        if(audio.state==="running") syncTrack();
        updateButton();
      };
      for(const key of Object.keys(volumes)) {
        const bus=buses[key]=audio.createGain();
        bus.gain.value=0;
        bus.connect(audio.destination);
      }
      music=Skyway.createMusic(audio,buses.music);
      if(audio.state==="running") syncTrack();
      updateLevels();
      updateButton();
    }
    // A pending resume can turn the first tap on Play into a tap on Pause.
    // Let the browser start an allowed context, and retry blocked audio on input.
    if (!autoplay && audio.state==="suspended") audio.resume().catch(updateButton);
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

  function volumeSlider(key,name,readout) {
    const slider=document.createElement("input");
    slider.type="range";
    slider.value=volumes[key];
    slider.setAttribute("aria-label",name);
    function display() {
      const value=slider.value+"%";
      if(readout) readout.textContent=value;
      slider.setAttribute("aria-valuetext",value);
    }
    display();
    slider.oninput=()=>{
      volumes[key]=slider.valueAsNumber;
      display();
      updateLevels();
      updateButton();
      preferences.write(false);
    };
    if(key==="effects") slider.onchange=()=>tune([523,784]);
    return slider;
  }
  function addControls(parent) {
    const controls=document.createElement("div");
    controls.className="volumes";
    for(const [key,name] of [["music","Music"],["effects","Sound effects"]]) {
      const label=document.createElement("label");
      const readout=document.createElement("span");
      readout.setAttribute("aria-hidden","true");
      label.append(name,volumeSlider(key,name,readout),readout);
      controls.append(label);
    }
    parent.append(controls);
  }

  function scene(next) {
    level=next;
    selected=0;
    pausedAt=null;
    syncTrack();
  }
  function pause(value) { paused=value; updateLevels(); }

  return {enableSound,tune,stop,updateButton,scene,pause,toggle,addControls,
    changeTrack,togglePlayback,volumeSlider,get muted() { return muted }};
};
