"use strict";

// Classic scripts carry the compressed loops so opening index.html from disk
// works without a fetch request or a local web server.
Skyway.musicData={};
Skyway.chapterOneMusic={id:"whatItSoundsLike",title:"What It Sounds Like"};
Skyway.menuTracks=[
  {id:"golden",title:"Golden"},
  {id:"takedown",title:"Takedown"},
  Skyway.chapterOneMusic
];
Skyway.createMusic = function(audio,output) {
  const buffers=new Map();
  const tone=audio.createBiquadFilter();
  tone.type="lowpass";
  tone.Q.value=-3;
  const mix=audio.createGain();
  const duck=audio.createGain();
  tone.connect(mix).connect(duck).connect(output);
  let current,requested,scene,release;

  async function decode(name) {
    const script=document.createElement("script");
    script.src="assets/music/"+name+".js";
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    });
    script.remove();
    const {mp3,duration}=Skyway.musicData[name];
    delete Skyway.musicData[name];
    const binary=atob(mp3);
    const bytes=new Uint8Array(binary.length);
    for(let i=0;i<bytes.length;i++) bytes[i]=binary.charCodeAt(i);
    const buffer=await audio.decodeAudioData(bytes.buffer);
    // Each mix has a quarter second of circular audio at both ends. Loop
    // inside that padding and blend the final 30 ms to hide codec differences.
    const start=Math.round(.25*buffer.sampleRate);
    const length=Math.round(duration*buffer.sampleRate);
    const fade=Math.round(.03*buffer.sampleRate);
    for(let channel=0;channel<buffer.numberOfChannels;channel++) {
      const samples=buffer.getChannelData(channel);
      for(let i=1;i<=fade;i++) {
        const end=start+length-i;
        samples[end]+=(samples[start-i]-samples[end])*(1-i/fade);
      }
    }
    return {buffer,start:start/buffer.sampleRate,end:(start+length)/buffer.sampleRate};
  }

  function switchTrack(name,loop,offset=0) {
    if(requested!==name || current?.name===name) return;
    const now=audio.currentTime;
    if(current) {
      const fade=scene===null && !name ? .015 : .22;
      current.gain.gain.setTargetAtTime(0,now,fade);
      current.source.stop(now+fade*8);
      current=null;
    }
    if(!loop) return;
    const source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=loop.buffer;
    source.loop=true;
    source.loopStart=loop.start;
    source.loopEnd=loop.end;
    gain.gain.value=0;
    source.connect(gain).connect(tone);
    gain.gain.setTargetAtTime(1,now,offset ? .025 : .32);
    source.start(now,loop.start+offset);
    current={source,gain,name,started:now-offset};
  }

  function position() {
    if(!current || current.name!==requested) return 0;
    const {source,started}=current;
    return (audio.currentTime-started)%(source.loopEnd-source.loopStart);
  }

  function setScene(level,menuTrack,offset) {
    const name=level===null?menuTrack:level===Skyway.tower?null:Skyway.chapterOneMusic.id;
    if(scene===level && requested===name) return;
    scene=level;
    const home=level===Skyway.apartment,garden=level===Skyway.garden,harmony=level===Skyway.harmony;
    const now=audio.currentTime;
    tone.frequency.setTargetAtTime(home?950:harmony?1200:garden?2400:14500,now,.45);
    mix.gain.setTargetAtTime(level===null ? .52 :
      home ? .13 : harmony ? .16 : garden ? .27 : .36,now,.32);
    if(requested===name) return;
    requested=name;
    if(!name) return switchTrack(null);
    if(!buffers.has(name)) buffers.set(name,decode(name));
    buffers.get(name).then(loop=>switchTrack(name,loop,offset)).catch(()=>{
      buffers.delete(name);
      switchTrack(name);
      console.warn("Music unavailable:",name);
    });
  }

  function accent(seconds) {
    clearTimeout(release);
    duck.gain.setTargetAtTime(.38,audio.currentTime,.035);
    release=setTimeout(()=>duck.gain.setTargetAtTime(1,audio.currentTime,.3),seconds*1000);
  }
  return {setScene,accent,position};
};
