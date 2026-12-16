"use strict";

Skyway.createApartmentView = function(world, drawing, image) {
  const {state}=world;
  const {ctx,rect,oval,poly,glow,star,ring}=drawing;
  const {PI,sin,cos}=Math;
  const unit=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;

  function line(points,color,width) {
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }

  const {fox,crystal}=Skyway.createCompanion(state,drawing);

  // Draw the threads in window space, clipped to the glass behind the curtains.
  function skyline(t) {
    const fracture=t-10.4, split=unit(fracture*2.3);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(196,32);ctx.lineTo(433,32);ctx.lineTo(443,83);
    ctx.lineTo(428,103);ctx.lineTo(428,135);ctx.lineTo(300,135);
    ctx.lineTo(275,125);ctx.lineTo(182,125);ctx.lineTo(176,100);
    ctx.closePath();ctx.clip();
    if(split) {
      ctx.globalAlpha=.48*split;
      rect(175,30,273,110,"#161039");
      ctx.globalAlpha=1;
    }
    const yAt=(x,i)=>52+(x-316)**2*.0015+i*4+sin(x*.038+state.time*.7+i*.34)*3;
    const colors=["#ff99f6","#c4a1ff","#78f5ff","#fff9c2","#8dfaff"];
    for(let i=0;i<5;i++) {
      const thread=[];
      const gap=split*(20+i*5);
      for(let x=175;x<=445;x++) {
        if(Math.abs(x-311)<gap) {
          if(thread.length) {
            line(thread,colors[i],.68);
            thread.length=0;
          }
          continue;
        }
        const tail=split*unit(1-(Math.abs(x-311)-gap)/36);
        const y=yAt(x,i)+tail*(i*5-6+4*sin(x*.15+state.time*2));
        thread.push(x,y);
        if(x%5===0) glow(x,y,10,colors[i]+"29");
        if((x+17*i)%69===0) star(x,y,2.3+sin(x+state.time*2),"#fffaff");
      }
      line(thread,colors[i],.68);
    }
    if(!split) {
      const y=yAt(311,2);
      glow(311,y,24,"#79fbff99");
      ring(311,y,11,"#f4fdff",.7);
      ring(311,y,13,"#b4fdff99",.55);
      star(311,y,10,"#fffbdf");
      star(311,y,6,"#62eaff");
    }
    // The disturbance comes from the far side of the skyline, away from the gem.
    if(t>7.4 && t<10.4) {
      const x=130+(t-7.4)*135;
      for(let j=0;j<5;j++) {
        const y=48+j*10+sin(t*5+j)*6;
        glow(x-j*6,y,59,"#120524d0");
        poly([x-97,y+10,x-17,y-10,x+33,y,x+5,y+6],"#14072683");
      }
    }
    if(t>9.65 && t<11.6) {
      const r=155*(t-9.65);
      for(let i=0;i<6;i++) ring(195,74,r+i*1.4,i?"#92dcff38":"#fff4f5",1.4);
    }
    if(fracture>=0) {
      const cracks=[
        [314,32,303,45,313,52,305,65,319,75,302,91,307,101,289,118],
        [305,65,291,68,286,78,263,84],
        [319,75,330,62,342,63,354,45],
        [302,91,326,94,335,108]
      ];
      ctx.globalAlpha=1-.55*unit(fracture/1.4);
      for(const points of cracks) {
        line(points,"#320e54",3);
        line(points,"#f99bff",1.6);
        line(points,"#fff",.6);
      }
      ctx.globalAlpha=1;
      glow(311,61,62*(1-split)+.1,"#e5fcffdc");
      if(fracture<2) {
        for(let i=0;i<17;i++) {
          const x=311+cos(i*2.4)*fracture*(60+i*4);
          const y=61+sin(i*2.4)*fracture*48+fracture**2*28;
          crystal(x,y,2+i%4,colors[i%5]);
        }
      }
      const fall=unit(fracture/1.94);
      const x=311+94*fall, y=61-41*fall+103*fall*fall;
      if(fall<1) line([x-8,y+3-17*fall,x,y],"#ffe890b0",2);
      crystal(x,y,5.2,"#ffc846");
      star(x,y,5+2*sin(state.time*6),"#fffce2");
    }
    ctx.restore();
  }

  function companion(t) {
    if(t>=14.25) return;
    const arrive=unit(t/.85), drop=unit((t-4.6)/.6);
    const bat=unit((t-5.2)/1.4), grab=unit((t-12)/.7), run=unit((t-12.7)/1.55);
    // A running jump (especially off Zoey) can land well beyond the trigger.
    const offset=Math.max(0,state.team[0].x-320);
    const x=mix(mix(413,392+offset,arrive)-17*bat,575,run);
    const y=136+52*arrive-37*sin(PI*arrive)-18*run;
    const dir=t<12.7?-1:1;
    const paw=sin(PI*bat*3)**2;
    fox(x,y,dir,run?sin(run*PI*9):0,paw);
    const carried=1-drop+grab;
    const gx=mix(374+offset-17*bat+3*paw,x+dir*10,carried);
    const gy=mix(182-6*paw,y-13-4*Math.abs(sin(run*PI*9)),carried)-9*sin(PI*drop);
    const pulse=t>6.3 && t<12 ? (1+sin(t*7))*.5 : 0;
    glow(gx,gy,14+pulse*28,"#7ffaff90");
    crystal(gx,gy,6.3+pulse*1.6,"#56ffff");
    star(gx-2,gy-2,2.6+pulse*2,"#ffffff");
  }

  return function drawApartment() {
    if(image.naturalWidth) ctx.drawImage(image,0,0,540,240);
    const {time,story}=state;
    const t=story.follow ? 17 : story.time;
    for(let i=0;i<4;i++) {
      const phase=(time*.55+i*.25)%1;
      oval(65+sin(phase*8+i)*3,110-phase*22,1+phase*2,3,"#fff3dc35");
    }
    const shade=t<6.6 ? 0 : t<8 ? .26*sin((t-6.6)*4.5)**2 : .16;
    ctx.globalAlpha=shade;
    rect(0,0,540,240,"#120927");
    ctx.globalAlpha=1;
    skyline(t);
    if(story.playing) companion(t);
    if(story.follow) {
      glow(510,146,51,"#ffe56d88");
      for(let i=0;i<2;i++) {
        const x=495+sin(time*4)*3+i*10;
        poly([x,127,x+10,136,x,145,x,139,x+4,136,x,133],"#ffec76","#512244",1);
      }
    }
  };
};
