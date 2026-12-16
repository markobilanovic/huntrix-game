"use strict";

// Roofs are [left, top, width]. Every horizontal gap allows a normal jump.
// A gate links to a roof index. A seal breaks under Mira's kick.
// Patrols are [left, right, center height, fires a spread].
const levels = [
  {
    name:"Seoul Rooftops", background:"seoul",
    rooms:[
      {
        name:"The high switch", length:604,
        roofs:[[0,188,360],[158,104,74],[395,152,86],[518,183,86]],
        locks:[["gate",280,188,1]],
        patrols:[[342,452,117]]
      },
      {
        name:"Shield steps", length:498,
        roofs:[[0,188,359],[203,66,76],[392,152,78]],
        locks:[["gate",321,188,1]]
      },
      {
        name:"Carry the spark", length:596,
        roofs:[[0,188,390],[428,188,168]],
        locks:[["seal",549,188]]
      },
      {
        name:"Neon scramble", length:516,
        patrols:[[222,342,89],[385,467,129]],
        roofs:[[0,188,175],[207,151,79],[320,118,72],[415,154,70]]
      },
      {
        name:"Hold the line", length:757,
        patrols:[[216,342,130],[596,706,110]],
        roofs:[[0,188,214],[250,157,78],[361,144,66],[458,188,139],[624,152,98]],
        locks:[["seal",689,152]]
      }
    ],
    finish:[[0,188,160],[191,152,85],[307,119,133]]
  },
  {
    name:"Starlight Crossing", background:"river",
    rooms:[
      {
        name:"Across the river", length:765,
        patrols:[[212,355,114],[634,733,144,true]],
        roofs:[[0,188,226],[266,160,164],[470,188,265],[531,101,78]],
        locks:[["gate",683,188,3]]
      },
      {
        name:"Sonic vault", length:510,
        patrols:[[303,438,65]],
        roofs:[[0,188,352],[222,105,140],[387,149,95]],
        locks:[["seal",320,105]],
        tip:"Raise Zoey’s shield near the left edge of the balcony. Jump onto the shield with Mira, then up to the balcony to kick the seal."
      },
      {
        name:"River ferry", length:868,
        roofs:[[0,188,868],[496,67,74],[634,105,76]],
        locks:[["gate",615,188,1],["seal",700,105]],
        tip:"Carry both teammates along the roof. Double-jump with Rumi from the shield to the gold roof. Then move Zoey right with Mira still aboard so Mira can jump to the pink seal."
      },
      {
        name:"Slipstream", length:874,
        patrols:[[313,436,113],[594,713,116],[779,854,83]],
        roofs:[[0,188,184],[214,155,287],[540,123,75],[650,163,62],[745,155,98]]
      },
      {
        name:"Echo chamber", length:792,
        patrols:[[234,331,154],[461,549,60],[648,750,125,true]],
        roofs:[[0,188,262],[295,155,91],[419,122,109],[561,154,100],[689,188,103]],
        locks:[["seal",484,122]]
      }
    ],
    finish:[[0,188,168],[198,151,70],[298,116,74],[400,153,127]]
  },
  {
    name:"Midnight Encore", background:"eclipse",
    rooms:[
      {
        name:"Three-part chord", length:884,
        patrols:[[273,391,134,true],[516,634,120],[717,850,68]],
        roofs:[[0,188,400],[175,99,74],[437,162,171],[644,188,210]],
        locks:[["gate",301,188,1],["seal",816,188]]
      },
      {
        name:"The handoff", length:990,
        patrols:[[166,323,81],[469,583,152],[866,980,85,true]],
        roofs:[[0,188,181],[210,155,80],[322,188,668],[498,149,93],[630,119,95],[762,148,82]],
        locks:[["seal",952,188]]
      },
      {
        name:"Double ascent", length:794,
        patrols:[[270,365,90],[501,621,119,true]],
        roofs:[[0,188,550],[190,66,76],[417,105,83],[586,156,76],[699,124,68]],
        locks:[["gate",334,188,1],["seal",488,105]],
        tip:"Beneath the first balcony, lift Rumi for a double jump. Under the second balcony, lift Mira for a kick. Jump up the stepped roofs to the right."
      },
      {
        name:"Skyline chase", length:932,
        roofs:[[0,188,196],[233,152,94],[362,118,118],[515,149,110],[659,184,90],[787,143,115]],
        patrols:[[251,388,98],[529,675,109,true],[766,885,115]]
      },
      {
        name:"Final relay", length:1100,
        patrols:[[227,364,108,true],[500,590,75],[694,782,147],[820,921,105,true]],
        roofs:[[0,188,856],[594,67,72],[892,153,90],[1016,179,84]],
        locks:[["gate",701,188,1],["seal",815,188]],
        tip:"Use Zoey’s shield to launch Rumi to the gold roof. Kick the seal with Mira, then jump across the last two rooftops."
      }
    ],
    finish:[[0,188,162],[191,150,78],[298,114,82],[407,149,78],[513,112,120]]
  }
];
