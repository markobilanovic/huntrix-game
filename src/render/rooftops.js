"use strict";

Skyway.createTerraceView = function(world,drawing,roof) {
  const {state,tower,decks}=world;
  const {ctx,rect,oval,poly,glow,ring,star}=drawing;
  const {left,right,control}=tower.gap;
  const {fox,crystal}=Skyway.createCompanion(state,drawing);
  const {sin,cos,PI}=Math;
  const unit=x=>Math.max(0,Math.min(1,x));
  const ink="#160f30", steel="#675685", light="#c3afe5";
  const ground=decks[0].y;

  function line(points,color,width=1) {
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }

  function rail(x,w,h=23) {
    for(let n=x;n<=x+w;n+=9) {
      rect(n,ground-h,2,h,ink);
      rect(n,ground-h,1,h,steel);
    }
    for(const y of [ground-h,ground-6]) {
      rect(x,y,w,3,ink);rect(x,y,w,1,light);
    }
  }

  function planter(x,w) {
    for(let n=0;n<w;n+=4) {
      const y=ground-14-Math.round(5*sin(n*13));
      rect(x+n-2,y,6,ground-y-4,"#173340");
      rect(x+n,y-2,4,5,n%8?"#208975":"#47ac88");
      rect(x+n,y-2,3,1,"#91d8a5");
      if(n%3===0) {
        rect(x+n-1,y-5,4,4,n%8?"#ff78bf":"#ffbe62");
        rect(x+n,y-5,2,2,"#fff1ad");
      }
    }
    rect(x,ground-10,w,10,ink);
    rect(x+2,ground-8,w-4,6,"#a3495f");
    rect(x-1,ground-10,w+2,2,"#ffb185");
    for(let n=5;n<w;n+=8) rect(x+n,ground-7,2,5,"#733354");
  }

  function clothesline(x) {
    const y=ground-80;
    for(const a of [x,x+130]) {
      rect(a,y-4,3,84,ink);
      rect(a,y-4,1,84,steel);
    }
    const cord=[];
    for(let n=0;n<=130;n+=5) cord.push(x+n,y+sin(n*PI/130)*9);
    line(cord,ink,1.2);
    ["#d4baff","#6ea0ce","#e775aa","#fad4ac","#9183d0"].forEach((c,i)=>{
      const n=11+i*23;
      ctx.save();
      ctx.translate(x+n,y+sin((n+7)*PI/130)*9);
      ctx.rotate(sin(i+state.time*2)*.06);
      if(i%2) {
        rect(0,0,16,24,ink);rect(1,0,14,23,c);rect(1,19,14,2,"#fff7eeb0");
      } else {
        poly([0,0,5,0,7,2,10,0,15,0,20,6,16,9,14,7,14,17,1,17,1,7,-1,9,-5,6],c,ink);
        star(8,7,3,"#fff6ec");
      }
      for(const dx of [1,12]) rect(dx,-2,2,4,"#f2b365");
      ctx.restore();
    });
  }

  function balcony(x,y,w) {
    rect(x,y,w,ground-y,"#311738");
    for(let n=x+4;n<x+w-23;n+=25) {
      rect(n,y+7,23,ground-y-7,ink);
      rect(n+2,y+10,19,ground-y-10,"#ffad64");
      rect(n+4,y+10,7,ground-y-10,"#ffda8d");
      rect(n+10,y+10,2,ground-y-10,"#683052");
      for(let a=y+12;a<ground;a+=15) rect(n,a,23,2,"#713349");
    }
    roof({x,y,w},2);
    rail(x,w,34);
    glow(x+w/2,y+30,54,"#ff944440");
  }

  function vent({x,y,w}) {
    rect(x,y,w,ground-y,ink);
    rect(x+2,y+3,w-4,ground-y-5,steel);
    for(let n=x+5;n<x+w-22;n+=4) {
      rect(n,y+7,3,26,ink);rect(n,y+7,1,26,"#9388b8");
    }
    for(const center of [x+20,x+51]) {
      oval(center,y+20,14,14,ink);
      ring(center,y+20,13,light);
      for(let i=0;i<5;i++) {
        const a=state.time*1.6+i*PI*2/5;
        oval(center+6*cos(a),y+20+6*sin(a),3.2,3.2,"#806ca3");
      }
      ring(center,y+20,9,steel);
      oval(center,y+20,4,4,light);
      for(let n=-8;n<=8;n+=4) rect(center-10,y+20+n,20,1,ink);
    }
    rect(x-2,y,w+4,4,ink);rect(x-2,y,w+4,1.7,"#e1d6ff");
    rect(x+70,y+9,10,6,"#39325c");rect(x+72,y+10,4,2,"#5cebd9");
    for(let n=0;n<4;n++) rect(x+70,y+21+3*n,9,1,ink);
  }

  function bridge() {
    const {progress}=state.bridge;
    const ready=progress===1;
    const lamp=ready?"#63ffdb":"#ffc04c";
    const y=ground;
    // The folded steel walkway telescopes out of the right building.
    const start=right-(right-left)*progress;
    // The final section is nested inside a fixed motor housing.
    rect(right-3,y,38,23,ink);
    rect(right,y+2,32,18,steel);
    for(let i=0;i<4;i++) {
      rect(right+3+i*7,y+4,5,13,ink);
      rect(right+3+i*7,y+4,2,12,light);
    }
    rect(start-5,y,right-start+9,12,ink);
    rect(start-4,y+1,right-start+7,7,steel);
    for(let x=right;x>start;x-=8) {
      rect(x-5,y+2,4,5,"#322346");
      rect(x-5,y+8,5,2,light);
    }
    rect(start-4,y,right-start+7,2,ready?lamp:light);
    for(const x of [left-6,start]) {
      rect(x-4,y,10,14,ink);
      for(let i=0;i<2;i++) poly([x-4,y+3+i*5,x+1,y+i*5,x+5,y+i*5,x,y+3+i*5],"#ffc152");
      glow(x,y+10,11,lamp+"99");rect(x-2,y+10,6,2,lamp);
    }
    oval(right+25,y+13,8,8,ink);
    ring(right+25,y+13,6,light);
    for(let i=0;i<6;i++) {
      const a=i*PI/3-progress*9;
      oval(right+25+4*cos(a),y+13+4*sin(a),1,1,lamp);
    }
    drawing.cable([control,y-23,control-14,y-23,control-27,y-11,right+16,y-11,right+4,y+6],
      lamp,state.time,!ready);
    rect(right+12,y-16,4,16,ink);
    rect(right+13,y-15,1,14,steel);
    rect(control-3,y-42,6,42,ink);
    rect(control-2,y-42,2,42,steel);
    rect(control-13,y-47,26,27,ink);rect(control-11,y-45,22,23,steel);
    rect(control-9,y-43,18,19,ink);
    glow(control,y-34,22,lamp+"88");
    if(ready) line([control-5,y-34,control-1,y-30,control+6,y-38],lamp,3);
    else {
      const dy=sin(state.time*4)*1.6;
      for(const h of [-40,-34]) line([control-6,y+h+dy,control,y+h+4+dy,control+6,y+h+dy],lamp,2);
    }
    poly([control-21,y,control-16,y-5,control+16,y-5,control+21,y],ink,light);
    rect(control-15,y-5,30,2,lamp);
    rect(control-9,y-1,18,2,lamp);
  }

  function site() {
    for(const x of [930,978,1026]) {
      for(let y=36;y<ground;y+=37) {
        line([x,y,x+48,y+37,x,y+37,x+48,y],ink,2.5);
        rect(x-2,y,4,37,ink);rect(x-1,y,1,37,light);
        rect(x-4,y,56,5,ink);rect(x-4,y,56,1,"#c37a71");
      }
    }
    for(const x of [tower.exitX,923,960,997]) {
      rect(x,ground-49,3,49,ink);
      rect(x,ground-49,1,49,light);
    }
    for(let i=0;i<13;i++) {
      const x=tower.exitX+i*9;
      line([x,ground-45,x+20,ground-4],steel);
      line([x,ground-4,x+20,ground-45],steel);
    }
    for(const y of [ground-51,ground-13]) {
      rect(tower.exitX,y,130,11,ink);
      for(let x=tower.exitX+2;x<1010;x+=13)
        poly([x,y+9,x+5,y+2,x+11,y+2,x+6,y+9],"#ffb63d");
    }
    const x=tower.exitX;
    rect(x-5,ground-65,12,14,ink);rect(x-3,ground-63,8,10,"#ff6632");
    glow(x,ground-59,16+7*sin(state.time*4),"#ff7025e6");
    rect(x-2,ground-62,5,6,"#fff2ad");
  }

  function derpy() {
    const b=state.bridge;
    const t=b.approach===null?0:state.time-b.approach;
    const chase=b.chase===null?0:unit((state.time-b.chase)/1.45);
    if(chase===1) return;
    const jump=unit((t-.55)/1.05), run=unit((t-1.6)/1.24);
    const entrance=b.entering ? unit(state.time/1.35) : 1;
    const x=185+285*entrance+152*jump+163*run+160*chase;
    const y=ground-64*sin(PI*jump)-12*Math.abs(sin(PI*(run*3+chase*3)));
    const dir=(b.approach!==null && t<.55) || (run===1 && !chase) ? -1 : 1;
    const stride=sin(PI*(entrance*10+jump*3+run*9+chase*9));
    fox(x,y,dir,stride,0);
    crystal(x+dir*10,y-13-Math.abs(stride)*4,6,"#56ffff");
  }

  return function terrace() {
    Skyway.drawBrokenSky(state,drawing);
    const shade=ctx.createLinearGradient(0,58,0,188);
    shade.addColorStop(0,"#180e3a00");shade.addColorStop(1,"#180e3a80");
    rect(state.camera,58,Skyway.VIEW,130,shade);
    rail(0,left-40);
    rail(right+95,310);
    balcony(-29,99,109);
    balcony(738,110,105);
    clothesline(98);
    planter(13,32);planter(228,31);planter(370,49);planter(694,34);planter(830,35);
    vent(world.ledges[0]);
    roof({x:0,y:ground,w:left,tower:true},2);
    roof({x:right,y:ground,w:tower.width-right,tower:true},2);
    site();
    rect(tower.exitX,36,140,ground-36,"#20153966");
    bridge();
    derpy();
  };
};

Skyway.drawBrokenSky = function(state,drawing,repair=0) {
    const {ctx,star}=drawing;
    const {sin}=Math;
    const unit=x=>Math.max(0,Math.min(1,x));
    function line(points,color,width) {
      ctx.beginPath();
      for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(state.camera*.93,0);
    const colors=["#ff93ed","#d8aeff","#91daff","#ffedbd","#77ffe8"];
    for(let i=0;i<5;i++) {
      const color=colors[i];
      for(const sign of [-1,1]) {
        const points=[];
        for(let d=28+i*5;d<365;d+=3) {
          const x=300+d*sign;
          const y=22+d*d*.00094+4*i+sin(x*.035+state.time*.7+i*.4)*3+
            unit(1-(d-28-i*5)/55)*(i*6+sin(d*.12+state.time)*5);
          points.push(x,y);
        }
        line(points,color+"26",6);
        line(points,color+"bf",.8);
        star(points[0],points[1],2+sin(i+state.time*2),"#fff2ff");
      }
    }
    ctx.globalAlpha*=1-.55*repair;
    for(const points of [[306,-1,293,17,302,26,287,44,301,55,284,76,286,85,274,99],
      [287,44,278,43,265,58,250,59],[301,55,318,43,329,46,347,25],[284,76,304,74,319,90]]) {
      line(points,"#38104daa",3);
      line(points,"#ffaffa",.9);
    }
    if(repair>0) {
      // Only the top strand rejoins. Keep the four lower gaps and the fracture.
      ctx.globalAlpha=1;
      const strand=[];
      for(let x=193;x<=193+214*repair;x+=1) {
        const d=Math.abs(x-300);
        const y=22+d*d*.00094+sin(x*.035+state.time*.7)*3+
          unit(1-(d-28)/55)*sin(Math.max(28,d)*.12+state.time)*5;
        strand.push(x,y);
        if(x%24===12) star(x,y,3+sin(state.time*3+x),"#fffbdc");
      }
      line(strand,"#ffe96646",10);
      line(strand,"#fff2a0",2);
      star(strand.at(-2),strand.at(-1),repair<1?8:3,"#ffffff");
    }
    ctx.restore();
  };
