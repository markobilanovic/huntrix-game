"use strict";

Skyway.createCompanion = function(state,drawing) {
  const {ctx,oval,poly,glow,star}=drawing;
  const {sin}=Math;
  function crystal(x,y,r,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r,r);
    glow(0,0,3,color+"bf");
    poly([0,-1,.68,-.2,0,1,-.68,-.2],color,"#fff9ed",.12);
    poly([0,-1,-.68,-.2,0,.03,.68,-.2],"#ffffffc0");
    poly([0,.03,.68,-.2,0,1],"#49299298");
    ctx.restore();
  }

  // An original little moon fox with a swinging plume, ear tufts and reaching paws.
  function fox(x,y,dir,run,paw,happy=false) {
    const ink="#241637", fur="#fff0cd", violet="#9271ef";
    const bob=sin(state.time*5);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(dir,1);
    oval(0,0,14,1.6,"#2913347f");
    ctx.translate(0,-Math.abs(run)*4);
    ctx.save();
    ctx.translate(-6,-8);ctx.rotate(.19*bob);
    poly([2,4,-11,4,-18,-2,-20,-13,-14,-8,-10,-9,-3,-4],violet,ink,1.2);
    poly([-19,-11,-14,-7,-10,-8,-7,-5,-12,-4,-12,0,-16,-2],fur);
    ctx.restore();
    oval(-2,-9,11,8,ink);oval(-2,-9,9.6,7,fur);
    for(const side of [-1,1]) {
      const px=side*(6+run*3)+(side>0?paw*9:0), py=-3-(side>0?paw*3:0);
      oval(px,py,4.4,3.3,ink);oval(px,py,3.2,2.2,fur);
    }
    ctx.translate(3,-18+bob*.6+paw*2);
    ctx.rotate(paw*.15);
    for(const s of [-1,1]) {
      ctx.save();ctx.scale(s,1);
      poly([4,-7,13,-16,12,-8,15,-9,11,1],violet,ink,1.3);
      poly([6,-6,11,-12,10,-4],"#ff9faf");
      ctx.restore();
    }
    oval(0,0,13,10.7,ink);oval(0,0,11.9,9.6,fur);
    poly([-10,-5,-6,-9,0,-10,7,-8,10,-5,5,-6,0,-2,-5,-6],violet);
    star(0,-7,3,"#fffab3");
    for(const s of [-1,1]) {
      if(happy) {
        oval(1+5*s,0,2.8,2.4,ink);
        oval(1+5*s,1.5,3,2.4,fur);
      } else {
        oval(1+5*s,0,2.5,3.4,ink);
        oval(1.6+5*s,-1,1,1.2,"#fff");
      }
      oval(1+8*s,3,1.8,.95,"#f79196");
    }
    poly([0,3,3,3,1.5,5],ink);
    ctx.restore();
  }

  return {fox,crystal};
};
