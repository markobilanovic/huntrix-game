"use strict";

Skyway.createDrawing = function(ctx) {
  const {PI}=Math;

  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function oval(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,2*PI);
    ctx.fill();
  }
  function poly(points,color,stroke,width=1) {
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();
    ctx.fillStyle=color; ctx.fill();
    if(stroke) {ctx.lineWidth=width; ctx.strokeStyle=stroke; ctx.stroke()}
  }
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+"00");
    rect(x-r,y-r,r*2,r*2,g);
  }
  function star(x,y,r,c) {
    poly([x,y-r,x+r*.22,y-r*.2,x+r*.78,y,x+r*.22,y+r*.2,x,y+r,x-r*.22,y+r*.2,x-r*.78,y,x-r*.22,y-r*.2],c);
  }
  function ring(x,y,r,color,width=1) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
  }
  // Trace the connection from the control to the part that moves.
  function cable(points,color,time,running) {
    ctx.save();
    ctx.lineJoin="round";
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.lineWidth=6;ctx.strokeStyle="#130c29";ctx.stroke();
    ctx.lineWidth=running?3:1.5;ctx.strokeStyle=color;ctx.stroke();
    if(running) {
      ctx.setLineDash([6,30]);
      ctx.lineDashOffset=-time*55;
      ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
    }
    ctx.restore();
  }
  function tag(x,y,text,color,fill="#190f30") {
    ctx.save();
    ctx.font="bold 8px Arial";
    const half=Math.max(7,ctx.measureText(text).width/2+4);
    ctx.beginPath();
    ctx.roundRect(x-half,y-6.5,2*half,13,4);
    ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=.8;ctx.strokeStyle=color;ctx.stroke();
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;
    ctx.fillText(text,x,y+.4);
    ctx.restore();
  }

  return {ctx, rect, oval, poly, glow, star, ring, cable, tag};
};
