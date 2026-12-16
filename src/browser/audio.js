"use strict";

Skyway.createAudio = function() {
  let audio, muted = false;
  function enableSound() {
    if (muted || !window.AudioContext) return;
    audio ??= new AudioContext();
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
      source.start(t);
      source.stop(t + duration * 2);
    });
  }
  const button=document.getElementById("sound");
  button.onclick=()=>{
    muted=!muted;
    button.querySelector("use").setAttribute("href",muted?"#mute":"#volume");
    button.title=muted?"Turn sound on":"Mute sound";
    button.setAttribute("aria-label",button.title);
    if(!muted) { enableSound(); tune([494,659]) }
  };

  return {enableSound, tune, get muted() { return muted }};
};
