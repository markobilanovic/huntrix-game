"use strict";

Skyway.createMachineryView = function(world,drawing,site) {
  const {tower,state}=world;
  const {left,right,screen}=tower.crane;
  const {ctx,rect,oval,poly,star,glow,ring,tag}=drawing;
  const {line,beam,stripes,lamp,scaffold,walkway,supplies,dropZone,emitter,barricade,shutter,fox,crystal}=site;
  const {sin,cos,PI}=Math;
  const ink="#19122f",steel="#62517b",amber="#ffbf53",mint="#6ffff1";

  function truss(x,y,w) {
    rect(x,y,w,19,ink);
    rect(x+2,y+3,w-4,13,"#593347");
    for(let a=x+3;a<x+w-17;a+=18) {
      line([a,y+15,a+8,y+4,a+16,y+15],"#d67e47",2.6);
      rect(a+7,y+3,3,3,"#ffda85");
    }
    rect(x,y,w,2,"#ffcd77");rect(x,y+17,w,2,"#b86448");
  }

  function booth(c) {
    const {x,y,w}=world.ledges[0];
    for(const a of [x+7,x+w-15]) {
      rect(a,y,8,188-y,ink);rect(a+2,y,2,188-y,steel);
      line([a+4,y+29,a+(a<x+20?24:-16),y+5],ink,4);
    }
    rect(x+5,y-58,w-10,58,ink);
    for(let a=x+10;a<x+w-12;a+=25) {
      rect(a,y-53,22,32,"#713c5e");
      rect(a,y-50,22,24,"#de795e");
      rect(a,y-48,22,19,"#ffd090");
      poly([a,y-30,a+16,y-48,a+22,y-48,a+5,y-30],"#fff4b988");
      rect(a,y-39,22,2,"#885067");
    }
    beam(x,y-61,w);
    rect(x,y-61,w,2,amber);
    beam(x,y,w);rect(x,y,w,2,c);
    const a=x+54;
    rect(a-18,y-29,36,29,ink);rect(a-15,y-26,30,14,steel);
    line([a-8,y-23,a,y-16,a+8,y-23],c,2.5);
    for(let n=0;n<4;n++) rect(a-13+n*7,y-8,4,3,n%2?amber:c);
    lamp(x+10,y-63,c);
    lamp(x+w-10,y-63,c);
    if(state.site.hoist===0) {
      const h=y-8+sin(state.time*4)*2;
      for(let i=0;i<2;i++) line([x+78,h-i*6,x+84,h-5-i*6,x+90,h-i*6],"#f5d5ff",2);
    }
  }

  function hoist(s) {
    const c=s.hoist===1?mint:amber;
    const y=103+85*s.hoist*s.hoist*(3-2*s.hoist);
    for(let h=6;h<188;h+=26) {
      line([397,h,425,h+26,397,h+26,425,h],"#321833",5);
      line([397,h,425,h+26,397,h+26,425,h],"#bf6750",2);
    }
    for(const x of [394,423]) {
      rect(x,0,7,188,ink);rect(x+2,0,3,188,"#d48a50");
    }
    line([359,34,409,-8,645,34,497,34,409,-8,747,34],ink,2);
    truss(339,32,426);
    stripes(344,52,46);
    line([543,84,543,65,517,65,517,49,725,49],ink,5);
    line([543,84,543,65,517,65,517,49,725,49],c,1.6);
    booth(c);
    for(const x of [left+18,right-18]) {
      for(const dx of [-5,5]) {
        rect(x+dx-1,56,3,y-56,ink);rect(x+dx,56,1,y-56,"#b5a1ce");
      }
      oval(x,53,13,13,ink);
      ring(x,53,10,"#b96842",3);
      for(let i=0;i<6;i++) {
        const a=s.hoist*12+i*PI/3;
        oval(x+7*cos(a),53+7*sin(a),1.5,1.5,c);
      }
      lamp(x,52,c);
      rect(x-9,y-6,18,8,ink);
      rect(x-6,y-5,12,3,c);
    }
    truss(left,y,right-left);
    for(let i=0;i<2;i++) {
      const a=i?right-26:left;
      stripes(a,y+1,26);
      lamp(a+13,y+14,c);
    }
    rect(left,y,right-left,2,c);
    // The braces hang below the moving deck, revealing the empty span below.
    line([left+9,y+18,left+38,y+37,right-38,y+37,right-9,y+18],ink,4);
    line([left+9,y+18,left+38,y+37,right-38,y+37,right-9,y+18],steel,2);
    if(s.hoist<1) {
      for(let a=left+10;a<right;a+=10) rect(a,188,5,1.4,"#ffdc93af");
      const mid=(left+right)/2;
      if(y<137) for(let i=0;i<2;i++) {
        const h=y+23+i*7+sin(state.time*4)*2;
        line([mid-7,h,mid,h+5,mid+7,h],amber,2);
      }
    }
    // Shielded metal lip separates the safe bay from the exposed firing deck.
    rect(screen-5,148,10,40,ink);rect(screen-3,150,5,38,steel);
    stripes(screen-7,148,15);lamp(screen,140,s.guarding?mint:c);
  }

  function threshold(s) {
    const x=tower.gate+23;
    const wash=ctx.createLinearGradient(x,0,x+190,0);
    wash.addColorStop(0,"#205c5600");wash.addColorStop(1,"#16695b91");
    rect(x,0,225,240,wash);
    for(let a=x;a<1120;a+=18) {
      rect(a,188,17,9,"#72465c");rect(a,188,17,2,"#ffdfaa");
      rect(a+2,192,13,1,"#af7472");
      rect(a,159,2,29,ink);
    }
    for(const y of [158,178]) rect(x,y,226,3,ink);
    for(let a=x;a<1120;a+=10) {
      const y=165+7*sin(a*.071)+4*cos(a);
      oval(a,y,12,13,"#163947");
      oval(a-2,y-6,9,8,"#21725e");
      oval(a-4,y-10,5,3,"#78b67c");
      const h1=y-10-(a%7)*2;
      line([a,y,a-2,h1],"#64975b",1.5);
      for(const side of [-1,1]) {
        poly([a-2,h1+6,a-2+7*side,h1-2,a-2+2*side,h1],"#93c477");
        poly([a,y-3,a+10*side,y-9,a+7*side,y-2],"#46a477");
      }
      if(a%3===0) {
        star(a-3,y-11,5,"#ffb6d8");star(a,y-6,4,"#ffe991");
      }
      const h=126+24*sin(a*.45+state.time);
      glow(a,h,6,"#efff8390");star(a,h,1.8,"#fffada");
    }
    for(const a of [926,1107]) {
      rect(a-4,92,8,96,ink);rect(a-2,94,2,94,"#966150");
      lamp(a,111,"#ffcc69");glow(a,110,27,"#ffb35185");
    }
    const cord=[];
    for(let n=0;n<=180;n+=5) {
      const h=93+sin(n/180*PI)*16;
      cord.push(926+n,h);
      if(n%15===0) {glow(926+n,h,8,"#ffd57191");oval(926+n,h+2,1.5,2,"#ffe38b")}
    }
    line(cord,ink,1.5);
    for(const a of [920,961,1096]) {
      rect(a-9,174,18,14,ink);
      rect(a-8,175,16,10,"#ac605c");
      rect(a-10,172,20,4,"#e09b76");
      for(let n=-2;n<=2;n++) {
        const b=a+n*4,h=149+4*cos(a+n);
        line([a,172,b,h],"#63985e",2);
        oval(b,h,4,4,n%2?"#ffab90":"#ff89be");
        star(b,h,2,"#ffeca6");
      }
    }
    if(s.opening) {
      tag(1026,83,"MEET HERE  "+s.ready+"/3","#bbffd6");
      fox(1070,188,-1,0,0);
      crystal(1059,175,5,"#72fff8");
    }
  }

  return function machinery(s) {
    scaffold(5,18,3);scaffold(105,18,3);
    supplies(8);supplies(222);
    walkway(0,left);walkway(right,tower.width);
    threshold(s);
    if(s.boards) barricade();
    dropZone(s);
    hoist(s);
    shutter(s);
    emitter(s);
  };
};
