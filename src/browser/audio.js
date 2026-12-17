"use strict";

Skyway.createAudio = function(preferences) {
  let audio, muted = preferences.muted;
  const button=document.getElementById("sound");
  const playing=new Set();
  function stop() {
    for(const source of playing) source.stop();
    playing.clear();
  }
  function updateButton() {
    const silent=!audio && !muted && !!window.AudioContext && !!document.querySelector("main.intro");
    button.classList.toggle("silent",silent);
    button.querySelector("use").setAttribute("href",muted || silent?"#mute":"#volume");
    button.title=silent?"Enable sound":muted?"Turn sound on":"Mute sound";
    button.setAttribute("aria-label",button.title);
  }
  function enableSound() {
    if (muted || !window.AudioContext) return;
    if(!audio) {
      audio=new AudioContext();
      updateButton();
    }
    if (audio.state === "suspended") audio.resume();
  }
  function tune(pitches, duration=.09, peak=.095) {
    if (!audio || muted) return;
    pitches.forEach((freq, i) => {
      const t = audio.currentTime + i * duration * .77;
      const source = audio.createOscillator(), vol = audio.createGain();
      source.type = "triangle";
      source.frequency.value = freq;
      vol.gain.setValueAtTime(.0001, t);
      vol.gain.exponentialRampToValueAtTime(peak, t+.012);
      vol.gain.exponentialRampToValueAtTime(.0001, t + duration * 2);
      source.connect(vol).connect(audio.destination);
      playing.add(source);
      source.onended=()=>playing.delete(source);
      source.start(t);
      source.stop(t + duration * 2);
    });
  }
  button.onclick=()=>{
    if(!button.classList.contains("silent")) preferences.muted=muted=!muted;
    if(muted) stop();
    else { enableSound(); tune([494,659]); }
    updateButton();
  };

  return {enableSound, tune, stop, updateButton, get muted() { return muted }};
};
