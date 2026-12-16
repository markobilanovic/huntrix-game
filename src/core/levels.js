"use strict";

// Floors are continuous and lifts always work. Balconies are one-way floors.
Skyway.tower = {
  name:"Seoul Skyway", width:1080, exitX:62,
  decks:[
    {name:"Lantern Market", y:1200, liftX:1000, noteX:312, noteRise:82, sky:"seoul"},
    {name:"Moonlight Terrace", y:900, liftX:80, noteX:458, sky:"river"},
    {name:"The Spire", climbable:true, y:600, liftX:1000, noteX:617, noteRise:246, sky:"eclipse"},
    {name:"Starfall Summit", y:190, noteX:728, sky:"seoul"}
  ],
  // Rumi can jump about 52 units high. The spire rises 410 units in ten jumps.
  ledges:[
    {x:161,y:1159,w:79,deck:0},
    {x:264,y:1118,w:98,deck:0},
    {x:390,y:1159,w:60,deck:0},
    {x:644,y:857,w:100,deck:1},
    {x:349,y:859,w:88,deck:1},
    ...Array.from({length:9},(_,i)=>({x:142+i*88,y:600-(i+1)*41,w:70,deck:2})),
    {x:627,y:149,w:86,deck:3},
    {x:514,y:108,w:88,deck:3},
    {x:404,y:149,w:86,deck:3}
  ],
  // Each guardian patrols a stretch of open air. Its height is measured from
  // the deck. The market flight path is beyond jumping range of the balconies.
  barriers:[
    {deck:0,x:916,guardian:{left:590,right:716,height:121}},
    {deck:1,x:564,raised:true,guardian:{left:720,right:900,height:77}},
    {deck:3,x:334,guardian:{left:580,right:786,height:86,armored:true}}
  ],
  // Horizontal patrol limits, height, and optional spread attack.
  patrols:[[358,484,1124],[750,840,1160],[615,725,771],[238,388,547],
           [810,932,525,true],[426,537,138,true],[138,235,147]]
};
