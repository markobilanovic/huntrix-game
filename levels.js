"use strict";

// Roofs are [left, top, width]. Each room ends at the start of the next roof.
// A lock is [kind, x, floorY, ...indices of plates that must be held together].
// A span extends from x to x + GAP. A note sits on the following room's roof.
const GAP = 244;
const levels = [
  {
    name:"Seoul Rooftops", background:"seoul",
    rooms:[
      {
        name:"The high switch", length:604,
        roofs:[[0,188,360],[158,104,74]],
        pads:[[195,104]],
        locks:[["demon",280,188,0],["span",360,188]]
      },
      {
        name:"Two in harmony", length:516,
        roofs:[[0,188,175],[207,151,79],[320,118,72],[415,154,70]],
        pads:[[147,188],[356,118]],
        locks:[["gate",454,154,0,1]]
      },
      {
        name:"Hold the line", length:757,
        roofs:[[0,188,214],[166,103,66],[458,188,139],[624,152,98]],
        pads:[[197,103],[510,188]],
        locks:[["span",214,188,0],["demon",689,152,1]]
      }
    ],
    finish:[[0,188,160],[191,152,85],[307,119,133]]
  },
  {
    name:"Starlight Crossing", background:"river",
    rooms:[
      {
        name:"Across the river", length:765,
        roofs:[[0,188,226],[470,188,265],[531,101,78]],
        pads:[[498,188],[570,101]],
        locks:[["span",226,188],["demon",683,188,0,1]]
      },
      {
        name:"Trade places", length:874,
        roofs:[[0,188,184],[214,155,287],[745,155,98],[226,71,74]],
        pads:[[151,188],[263,71],[461,155]],
        locks:[["gate",355,155,0,1],["span",501,155,1],["demon",808,155,2]]
      },
      {
        name:"Echo chamber", length:792,
        roofs:[[0,188,262],[126,101,76],[295,155,91],[419,122,109],[561,154,100],[689,188,103]],
        pads:[[165,101],[338,155],[613,154]],
        locks:[["demon",237,188,0],["gate",484,122,0,1],["demon",752,188,1,2]]
      }
    ],
    finish:[[0,188,168],[198,151,70],[298,116,74],[400,153,127]]
  },
  {
    name:"Midnight Encore", background:"eclipse",
    rooms:[
      {
        name:"Three-part chord", length:884,
        roofs:[[0,188,400],[175,99,74],[644,188,210]],
        pads:[[212,99],[336,188],[687,188]],
        locks:[["demon",278,188,0],["span",400,188,0,1],["gate",816,188,1,2]]
      },
      {
        name:"The handoff", length:990,
        roofs:[[0,188,181],[210,155,80],[322,188,304],[351,99,74],[870,188,120]],
        pads:[[251,155],[386,99],[544,188]],
        locks:[["gate",469,188,0,1],["span",626,188,1,2],["demon",952,188,2]]
      },
      {
        name:"Final relay", length:1100,
        roofs:[[0,188,250],[494,188,362],[111,101,78],[594,99,72]],
        pads:[[150,101],[530,188],[630,99],[778,188]],
        locks:[["span",250,188,0],["gate",701,188,1,2],["demon",815,188,2],["span",856,188,2,3]]
      }
    ],
    finish:[[0,188,162],[191,150,78],[298,114,82],[407,149,78],[513,112,120]]
  }
];
