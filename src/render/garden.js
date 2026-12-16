"use strict";

Skyway.createGardenView = function(world,drawing,image) {
  const {state,tower}=world;
  const {bowl,perch,retreat,drop}=tower;
  const {ctx,rect,oval,poly,star,glow,tag}=drawing;
  const {fox,crystal}=Skyway.createCompanion(state,drawing);
  const {sin,cos,PI}=Math;
  const ink="#30162c",gold="#ffcc60";
  const unit=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;

  function butterfly(x,y,t) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.35*sin(t*3));
    glow(0,0,12,"#ffce6390");
    ctx.scale(.25+.75*Math.abs(sin(t*10)),1);
    for(const d of [-1,1]) {
      oval(4*d,-2,3.9,3.8,ink);
      oval(4*d,-2,3,3,gold);
      oval(3*d,2,2.2,2.5,"#ff9252");
      star(5*d,-3,1.8,"#fffedd");
    }
    oval(0,0,1,3.1,ink);
    ctx.restore();
  }

  function supper(t,eating) {
    const x=bowl;
    oval(x+5,187,39,2,"#230f2899");
    for(const a of [x-19,x+16]) {
      rect(a,156,6,31,ink);
      rect(a+1,157,3,29,"#a7503c");
      rect(a+1,179,3,2,gold);
    }
    rect(x-23,155,48,9,ink);
    rect(x-22,157,46,3,"#be6247");
    for(const a of [x-17,x+18]) {
      rect(a-2,162,5,1,gold);
      rect(a,164,1,12,"#dc9163");
    }
    for(let i=-2;i<=2;i++) star(x+i*6,159,1.7,gold);
    rect(x-27,151,55,6,ink);
    rect(x-26,151,53,2,"#efab63");
    rect(x-26,153,53,2,"#994735");
    for(const a of [x+25,x+38]) rect(a,165,4,22,ink);
    rect(x+21,161,24,5,ink);rect(x+21,161,24,2,"#e19c65");
    glow(x,142,29,"#ffb04488");
    poly([x-14,139,x+14,139,x+11,146,x+6,151,x-6,151,x-11,146],"#d73848",ink,1.2);
    rect(x-10,144,20,1.5,"#ffbc6e");rect(x-5,149,10,2,ink);
    oval(x,139,14,4.5,"#fff2b3");oval(x,139,12,3.3,"#eb742e");
    for(let i=0;i<5;i++) oval(x-7+i*2,138+sin(i),1.4,2.4,gold);
    oval(x+5,138,4.5,3,"#fffde2");oval(x+5,138,2.2,1.9,"#ffb135");
    for(let i=0;i<6;i++) {
      const p=(t*.56+i/6)%1;
      ctx.globalAlpha=(1-p)*.75;
      oval(x+sin(i*2+p*5)*6,133-p*22,1+p*2,3,"#fff9eb");
    }
    ctx.globalAlpha=1;
    if(!eating) star(x-12,134,3+sin(t*5),"#fff7b1");
  }

  function background() {
    if(image.naturalWidth) ctx.drawImage(image,0,0,540,240);
    const t=state.time;
    ctx.save();
    ctx.translate(113,5);ctx.scale(.57,.5);ctx.globalAlpha=.58;
    Skyway.drawBrokenSky(state,drawing);
    ctx.restore();
    for(let i=0;i<23;i++) {
      const x=36+i*21+sin(t+i)*7,y=138+sin(t*.7+2*i)*29;
      const r=1.3+sin(2*t+4*i);
      glow(x,y,r*4,"#ffdc5577");star(x,y,r,"#fff4a6");
    }
    const g=state.garden;
    if(!g.noteVisible) {
      const r=2+sin(t*4);
      glow(23,116,10,"#ffdd5580");
      star(23,116,r,"#fff6a9");star(28,121,4-r,"#ffde67");
    }
    if(g.phase==="recovered") {
      const pulse=sin(t*3);
      glow(510,156,56+7*pulse,"#bc65ff99");
      for(let i=0;i<9;i++) {
        const f=(i/9+t*.36)%1;
        star(510+sin(i*8+f)*14,178-f*61,2*sin(PI*f),"#f9d2ff");
      }
    }
    supper(t,g.phase==="loose" || g.phase==="recovered");
  }

  function foreground() {
    const g=state.garden,t=state.time,u=t-g.since;
    const feeding=g.phase==="snack", eating=g.phase==="loose" || g.phase==="recovered";
    const watching=g.phase==="watch", running=g.phase==="retreat";
    const away=watching?0:running?unit((u-.28)/.96):1;
    const back=feeding?unit((u-.36)/1.48):eating?1:0;
    const hop=away+back;
    const x=mix(mix(perch,retreat,away),bowl+32,back);
    const y=188-27*back-18*Math.abs(sin(PI*hop*2));
    const dir=running && u>.27 ? 1 : -1;
    butterfly(perch-25+sin(t*2)*18,119+cos(t*3)*9+(watching?20:0),t);
    fox(x,y,dir,sin(PI*hop*7),eating ? .48+.35*sin(t*7) : 0,eating);
    if(eating) {
      for(let n=0;n<3;n++) {
        const h=139+n;
        poly([bowl+7,h,bowl+27,150+n+sin(t*7),bowl+27,151+n+sin(t*7),bowl+7,h+1],gold);
      }
      const h=119+sin(t*4)*2;
      poly([x-5,h,x-3,h-3,x,h-1,x+3,h-3,x+5,h,x,h+5],"#ff77a4",ink,.7);
    } else if(feeding && u<.45) tag(x,140,"!","#fff3a7");

    // Keep the crystal visible above overlapping hunters, even during switches.
    if(g.phase==="recovered") {
      const carrier=state.team[g.collector];
      const a=Math.min(518,carrier.x+26),h=carrier.y-57+2*sin(t*3);
      const pulse=sin(t*4);
      glow(a,h,24+8*pulse,"#86fffa80");
      crystal(a,h,7+pulse,"#56ffff");
      for(let i=0;i<6;i++) {
        const p=(i/6+t*.45)%1;
        star(mix(a,509,p),mix(h,144,p)-sin(PI*p)*24,3*sin(PI*p),"#b2fff2");
      }
      if(a<454) for(let i=0;i<2;i++) {
        const b=a+15+i*7+2*pulse;
        poly([b,h-5,b+6,h,b,h+5,b+2,h],"#94fff3",ink,.6);
      }
    } else if(watching || (running && u<.18)) {
      crystal(perch-21,180,7,"#56ffff");
    } else if(eating) {
      crystal(drop,173+sin(t*4)*2,8,"#56ffff");
      star(drop-5,168,3+sin(t*4),"#ffffff");
    } else {
      const fall=unit((back-.39)/.35);
      const gx=back>.39?mix(mix(retreat,bowl+32,.39)-10,drop,fall):x+dir*10;
      crystal(gx,mix(y-12,173,fall)-14*sin(PI*fall),6.6,"#56ffff");
    }
  }
  return {background,foreground};
};
