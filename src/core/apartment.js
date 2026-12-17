"use strict";

Skyway.apartment = {
  name:"Trouble Above Seoul", width:Skyway.VIEW,
  decks:[{name:"A quiet evening",y:188,sky:"apartment"}],
  ledges:[], barriers:[], patrols:[],
  // Shot boundaries in simulation seconds. Pausing freezes the whole sequence.
  shots:{home:3,window:6.6,arrival:9.8,pulse:13,shadow:14.6,fracture:16.6,
    drain:19,landing:22,chase:24.6,end:28}
};

Skyway.createOpening = function(world, effects, clearInput) {
  const {state,tower}=world;
  const {home,window,arrival,pulse,shadow,fracture,drain,landing,chase,end}=tower.shots;
  const captions=[
    [0,"The last song ended. Seoul sang it back."],
    [home,"Back home, Zoey put on the ramyeon. Mira put her feet up."],
    [window,"Rumi watched the Honmoon shimmer over Seoul."],
    [arrival,"Derpy had brought home a new toy."],
    [pulse,"The crystal pulsed. The lights flickered."],
    [shadow,"A shadow swept across Seoul."],
    [fracture,"The Honmoon cracked. Portals swallowed the pieces."],
    [drain,"Colour faded, music warped, and rooftops sparked with magic."],
    [landing,"One fragment landed just across the street."],
    [chase,"They could catch Derpy before the noodles got cold. Probably."]
  ];
  const cues=[
    [0,[392,494,587,784],.22],[1.2,[988,880,784],.28],[2.2,[587,784],.32],
    [home,[392,494,587,784],.32],[4.6,[659,587,494],.35],[window,[330,494,659,988],.4],
    [arrival,[988,1318,1568],.13],[11,[880,659],.1],[11.8,[784],.1],[12.5,[988],.1],
    [pulse,[659,988,1318,1976],.15],[13.8,[659,988,1318],.16],[shadow,[165,156,123,98],.35],
    [fracture,[1760,1397,1047,740,523,185],.15],[17.8,[1318,880,659],.15],
    [18.4,[1568,988,784],.15],[landing,[1568,1318,988,784],.19],[23.3,[784,1175,1568],.2],
    [chase,[988,1318],.12],[25.3,[392,494,587,784],.15],[26.4,[494,587,784,988],.15],
    [27.3,[587,784,988,1175],.14]
  ];
  // The concert refrain comes back out of tune, with a second pitch beating against it.
  for(const [i,hz] of [392,494,587,784,659,587,494].entries()) {
    const at=drain+i*.38;
    cues.push([at,[hz],.32],[at,[hz-(i+1)*6],.32]);
  }
  cues.sort((a,b)=>a[0]-b[0]);

  let cue,caption;
  function reset() {
    state.story={playing:true,caption:captions[0][1]};
    cue=caption=0;
  }
  function finish() {
    state.story.playing=false;
    state.won=true;
    clearInput();
    effects.onWin?.();
  }
  function advance() {
    if(state.time>=end) return finish();
    while(cue<cues.length && state.time>=cues[cue][0]) {
      const [,notes,length]=cues[cue++];
      effects.tune(notes,length,.055);
    }
    if(caption+1<captions.length && state.time>=captions[caption+1][0]) {
      state.story.caption=captions[++caption][1];
      effects.onChange();
    }
  }
  return {reset,advance,finish};
};
