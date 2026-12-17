"use strict";

Skyway.createApartmentView = function(world,drawing,images,drawHero) {
  const {state,tower}=world;
  const {home,window,arrival,pulse,shadow,fracture,drain,landing,chase,end}=tower.shots;
  const {ctx,rect,oval,poly,glow,star,ring}=drawing;
  const {PI,sin,cos}=Math;
  const {fox,crystal}=Skyway.createCompanion(state,drawing);
  const colors=["#ff99f6","#c4a1ff","#78f5ff","#fff9c2","#8dfaff"];
  const unit=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=x=>x*x*(3-2*x);
  const progress=(start,duration)=>unit((state.time-start)/duration);

  function line(points,color,width) {
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }

  function camera(x,y,zoom) {
    ctx.translate(270,120);
    ctx.scale(zoom,zoom);
    ctx.translate(-x,-y);
  }

  // Stage the cast independently of the playable team and its equipment.
  function hunter(i,x,y,size=1,run=false,dir=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    drawHero({x:0,y:0,dir,floor:true,moving:run,stride:state.time*10+i},i);
    ctx.restore();
  }

  function concert(t) {
    camera(270,124,1.23-.22*ease(progress(0,2.8)));
    const lights=ctx.createLinearGradient(0,0,0,184);
    lights.addColorStop(0,"#120d38");lights.addColorStop(.62,"#8a238d");lights.addColorStop(1,"#ff8dbe");
    rect(0,-6,540,250,lights);
    for(let i=0;i<40;i++) {
      const x=i*14, h=24+16*sin(i*.5+t*5)+8*cos(i*4);
      for(let y=153;y>153-h;y-=5) rect(x,y,11,3,"#ffe1f94a");
    }
    for(let i=0;i<7;i++) {
      const x=i*80+30, target=270+(i-3)*42+sin(t*2+i)*100;
      const c=colors[i%5];
      poly([x-3,0,x+3,0,target+50,176,target-50,176],c+"38");
      glow(x,9,42,c+"c0");oval(x,9,7,3,"#fff");
    }
    glow(270,94,136,"#ffc764bb");
    for(let r=66;r<80;r+=5) ring(270,101,r,"#ffeca890",1.6);
    star(270,96,79,"#fff3b3");star(270,96,59,"#fffdf7");
    rect(0,168,540,80,"#31154e");
    for(const y of [168,174,191]) rect(0,y,540,2,"#ffb6fe");
    for(const i of [1,2,0]) {
      const x=[270,195,345][i], y=i?167:182, c=Skyway.colors[i];
      const jump=sin(PI*progress(.48+i*.12,.68));
      glow(x,y,60,c+"ab");oval(x,y,37,3,c);
      hunter(i,x,y-20*jump,i?1.96:2.32,false,i===2?-1:1);
    }
    for(let i=0;i<104;i++) {
      const y=211+(i%3)*14+4*cos(i*7+t*5), x=i*37%550;
      const dx=sin(t*4+i)*9, c=colors[i%5];
      oval(x,y,10,13,"#140c29");
      rect(x-10,y,20,34,"#140c29");
      line([x,y+8,x+dx,y-17],"#140c29",5);
      line([x+dx,y-17,x+dx*1.5,y-29],c,3);
      glow(x+dx,y-23,11,c+"80");
    }
    for(let i=0;i<100;i++) {
      const x=(i*71+sin(i+t*2)*14)%540, y=(i*113+t*(29+i%13))%250;
      if(Math.abs(x-270)<98 && y>84 && y<158) continue;
      if(i%5) rect(x,y,1+3*Math.abs(sin(t*6+i)),2,colors[i%5]);
      else star(x,y,3+sin(i+t*7)*2,"#fff");
    }
  }

  function kitchen(t) {
    // Stir from beside the pot, with the steam drifting past the chopsticks.
    hunter(2,88,169,1.56,false,-1);
    const hand=79+sin(t*3)*.35;
    for(const dx of [0,1.4]) {
      line([hand+dx,143,64+dx+sin(t*6)*3,118],"#53182e",1.15);
      line([hand+dx,143,64+dx+sin(t*6)*3,118],"#ffdb78",.5);
    }
    for(let i=0;i<6;i++) {
      const phase=(t*.55+i/6)%1;
      oval(65+sin(phase*8+i)*3,113-phase*22,1+phase*2,3,"#fff3dc48");
    }
    // Crop Mira at the seat cushion and tuck her legs under the throw.
    ctx.save();
    ctx.translate(187,146);
    ctx.rotate(-.24+.025*sin(t*3));
    ctx.beginPath();ctx.rect(-28,-48,58,50);ctx.clip();
    hunter(1,0,16,1.35);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(173,146);ctx.lineTo(183,142);ctx.lineTo(197,142);
    ctx.lineTo(202,145);ctx.lineTo(204,169);ctx.lineTo(174,169);
    ctx.closePath();ctx.clip();
    ctx.drawImage(images.apartment,0,0,540,240);
    ctx.restore();
  }

  function portals(age) {
    // Each trail ends inside a separate aperture. The gold shard misses them.
    const targets=[[230,92],[270,104],[351,89],[382,97],[362,65],[251,55]];
    targets.forEach(([x,y],i)=>{
      const flight=unit((age-.06*i)/(1.24+i*.12)), c=colors[i%5];
      const radius=10*ease(unit((age-.24-i*.08)*2))*ease(unit((2.1+.16*i-age)*2));
      if(radius>0) {
        ctx.save();ctx.translate(x,y);ctx.rotate(.46*sin(i+1));ctx.scale(.65,1);
        glow(0,0,radius*2.4,"#d676ffdb");
        oval(0,0,radius,radius,"#17092b");
        ring(0,0,radius,c,1);
        for(let j=0;j<8;j++) {
          const a=j*PI/4+age*5;
          star(cos(a)*radius,sin(a)*radius,1.2+j%3*.5,"#fffaff");
        }
        ctx.restore();
      }
      if(flight===1) return;
      for(let j=4;j>=0;j--) {
        const f=Math.max(0,flight-j*.028);
        const px=mix(311,x,f), py=mix(61,y,f)-sin(f*PI)*(9+i);
        if(j) glow(px,py,3,c+"88");
        else crystal(px,py,3.7*(1-f**6),c);
      }
    });
  }

  function disturbance(t) {
    const spread=ease(progress(drain-.6,2));
    ctx.save();
    ctx.globalCompositeOperation="saturation";
    for(const x of [244,361]) {
      const wash=ctx.createRadialGradient(x,126,28*spread,x,126,68*spread);
      wash.addColorStop(0,"#888");wash.addColorStop(1,"#8880");
      rect(x-68,58,136,136,wash);
    }
    ctx.restore();
    for(const [x,y] of [[227,109],[256,101],[343,110],[375,89]]) {
      const h=spread*(9+sin(x+t*5)*2);
      glow(x,y,h*2,"#8e49ffdd");
      const bolt=[x-2,y,x+sin(x+t*15)*2,y-h*.4,x-2,y-h*.6,x+3,y-h*1.4];
      line(bolt,"#b376ff9c",1.8);line(bolt,"#baffff",.5);
      for(let i=0;i<6;i++) {
        const drift=(t+x+i/6)%1;
        star(x+7*sin(t*4+x+i*4),y-drift*18,2*spread*(1-drift),"#fff");
      }
    }
  }

  function skyline(t) {
    const age=t-fracture, split=unit(age*2.3);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(196,32);ctx.lineTo(433,32);ctx.lineTo(443,83);
    ctx.lineTo(428,103);ctx.lineTo(428,135);ctx.lineTo(300,135);
    ctx.lineTo(275,125);ctx.lineTo(182,125);ctx.lineTo(176,100);
    ctx.closePath();ctx.clip();
    if(split) {
      ctx.globalAlpha=.36*split;
      rect(175,30,273,110,"#161039");
      ctx.globalAlpha=1;
    }
    if(t>drain-.6) disturbance(t);
    const yAt=(x,i)=>52+(x-316)**2*.0015+i*4+sin(x*.038+t*.7+i*.34)*3;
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
        const y=yAt(x,i)+tail*(i*5-6+4*sin(x*.15+t*2));
        thread.push(x,y);
        if(x%5===0) glow(x,y,10,colors[i]+"29");
        if((x+17*i)%69===0) star(x,y,2.3+sin(x+t*2),"#fffaff");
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
    // The approaching shadow and shockwave originate outside the apartment.
    if(t>=shadow && t<fracture) {
      const x=130+(t-shadow)*192;
      for(let j=0;j<5;j++) {
        const y=48+j*10+sin(t*5+j)*6;
        glow(x-j*6,y,59,"#120524d0");
        poly([x-97,y+10,x-17,y-10,x+33,y,x+5,y+6],"#14072683");
      }
    }
    if(age>-.75 && age<1.2) {
      const r=155*(age+.75);
      for(let i=0;i<6;i++) ring(195,74,r+i*1.4,i?"#92dcff38":"#fff4f5",1.4);
    }
    if(age>=0) {
      const cracks=[
        [314,32,303,45,313,52,305,65,319,75,302,91,307,101,289,118],
        [305,65,291,68,286,78,263,84],
        [319,75,330,62,342,63,354,45],
        [302,91,326,94,335,108]
      ];
      ctx.globalAlpha=1-.55*unit(age/1.4);
      for(const points of cracks) {
        line(points,"#320e54",3);
        line(points,"#f99bff",1.6);
        line(points,"#fff",.6);
      }
      ctx.globalAlpha=1;
      glow(311,61,62*(1-split)+.1,"#e5fcffdc");
      if(age<3) portals(age);
      if(t<landing) {
        const f=progress(fracture,landing-fracture);
        const x=311+88*f, y=61-55*f+118*f*f;
        glow(x,y,17,"#ffc946ab");
        crystal(x,y,5.2,"#ffc846");
        star(x,y,5+2*sin(t*6),"#fffce2");
      }
    }
    ctx.restore();
  }

  function garden(t) {
    const fall=progress(landing,1.3), impact=progress(landing+1.3,.95);
    const push=ease(progress(landing,chase-landing));
    camera(300,120+32*push,1.2+.86*push);
    if(images.garden.naturalWidth) ctx.drawImage(images.garden,0,0,540,240);
    ctx.save();
    ctx.translate(113,5);ctx.scale(.57,.5);
    Skyway.drawBrokenSky(state,drawing);
    ctx.restore();
    rect(0,0,540,240,"#18093550");
    const x=180+137*fall, y=12+163*fall**2-7*sin(impact*PI);
    if(fall<1) {
      for(let i=1;i<16;i++) {
        const f=fall-.013*i;
        glow(180+137*f,12+163*f*f,12-i*.6,"#ffb93b8a");
      }
    } else {
      ctx.save();
      ctx.globalAlpha=1-impact;
      ctx.translate(x,186);ctx.scale(1,.24);
      ring(0,0,impact*92,"#fff69a",2);
      ctx.restore();
      for(let i=0;i<17;i++) {
        const a=i*2.4, r=impact*(22+i*2);
        star(x+cos(a)*r,y-Math.abs(sin(a))*r,3*(1-impact),"#fff3a7");
      }
    }
    glow(x,183,60*fall,"#ffc02f99");
    oval(x,186,19*fall,2,"#ffce5588");
    crystal(x,y,11,"#ffbf32");
    star(x-2,y-3,6+sin(t*6)*3,"#fff");
  }

  function companion(t) {
    const enter=progress(arrival,.86), drop=progress(arrival+.94,.44);
    const bat=progress(arrival+1.38,1.72), grab=progress(chase,.6), run=progress(chase+.63,1.42);
    const x=mix(482,391,enter)-16*bat-8*grab+212*run;
    const y=138+40*enter-33*sin(PI*enter)-8*Math.abs(sin(run*PI*3));
    const dir=t<chase+.63?-1:1;
    const paw=sin(PI*bat*3)**2;
    const stride=sin(run*PI*9);
    fox(x,y,dir,stride,paw,bat>0 && bat<1);
    const carried=1-drop+grab;
    const gx=mix(372-16*bat-3*paw,x+dir*10,carried);
    const gy=mix(172-6*paw,y-13-4*Math.abs(stride),carried)-9*sin(PI*drop);
    const power=t>pulse-.2 && t<chase ? (1+sin((t-pulse)*8))*.5 : 0;
    glow(gx,gy,14+power*31,"#7ffaff90");
    crystal(gx,gy,6.3+power*1.6,"#56ffff");
    star(gx-2,gy-2,2.6+power*2,"#ffffff");
  }

  function apartment(t) {
    if(t<window) {
      const pan=ease(progress(home,window-home));
      camera(110+22*pan,123+4*pan,2.56-.22*pan);
    } else if(t<arrival) {
      const pan=ease(progress(window,arrival-window));
      camera(298+15*pan,109+7*pan,1.48+.13*pan);
    } else if(t<landing) {
      const close=ease(progress(arrival,2.5)), wide=ease(progress(pulse,1.6));
      const sky=ease(progress(shadow,1.55));
      camera(363+21*close-67*wide-6*sky,142+11*close-42*wide-33*sky,
        1.92+1.48*close-1.93*wide+1.37*sky);
    } else {
      const pan=ease(progress(chase+.3,2.8));
      camera(349+48*pan,148-18*pan,2.45-.55*pan);
    }
    ctx.drawImage(images.apartment,0,0,540,240);
    const shade=t<pulse ? 0 : t<shadow ? .38*sin((t-pulse)*5)**2 : .21;
    ctx.globalAlpha=shade;
    rect(0,0,540,240,"#120927");
    ctx.globalAlpha=1;
    skyline(t);
    if(t<chase) {
      kitchen(t);
      hunter(0,276,181,1.48);
    } else {
      for(const i of [2,1,0]) {
        const run=progress(chase+.74+i*.05,2.05+i*.26);
        hunter(i,mix([276,188,96][i],570,run),181+i*4-12*run,1.48,run>0);
      }
    }
    if(t>=arrival && (t<shadow+1 || t>=chase)) companion(t);
  }

  return function drawApartment() {
    const t=state.time;
    ctx.save();
    if(t<home) concert(t);
    else if(!images.apartment.naturalWidth) rect(0,0,540,240,"#100a22");
    else if(t>=landing && t<chase) garden(t);
    else apartment(t);
    ctx.restore();
    // A brief dark cut as the hunters cross the terrace threshold.
    const fade=Math.max(1-progress(0,.35),1-unit(Math.abs(t-home)/.26),progress(end-.28,.28));
    if(fade) {
      ctx.globalAlpha=fade;
      rect(0,0,540,240,"#100a22");
      ctx.globalAlpha=1;
    }
  };
};
