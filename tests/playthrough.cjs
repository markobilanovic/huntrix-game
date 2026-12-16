// Run from the project directory with Playwright and Chromium installed.
// Drive normal game inputs with simulated time so timing is independent of frame rate.
async function run() {
  const {chromium}=require("playwright");
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e));
    await page.goto("file://"+process.cwd()+"/index.html");
    const results=await page.evaluate(playthrough);
    if(errors.length) throw errors[0];
    console.table(results);
  } finally {
    await browser.close();
  }
}
if(require.main===module) run();

module.exports=playthrough;
function playthrough() {
 const results=[];
 const tick=()=>step(1/120);
 const on=()=>team[active];
 function settle() {
   let ttl=240;
   while(!on().floor && ttl-->0) tick();
   verify(on().floor,"land");
 }
 function verify(ok,msg) {
   if(!ok) throw Error(msg+" "+JSON.stringify({levelIndex,room:room.name,active,turn,team:team.map(p=>[p.x-room.x,p.y]),lock:currentLock()?.kind,used,jumps,mode}));
 }
 function pick(i) {
   press("Digit"+(i+1));
   verify(active===i,"pass to "+i);
 }
 function walk(to) {
   const target=room.x+to, p=on(), t=turn;
   const dir=target>p.x?"KeyD":"KeyA";
   press(dir);
   let ttl=900;
   while (Math.abs(p.x-target)>.6 && turn===t && !mode && ttl-->0) tick();
   keys.delete(dir);
   verify(ttl>0 && (Math.abs(p.x-target)<1||p.safe||p!==team[active]&&room.x>target-110),"walk "+to);
 }
 function fly(x,dbl=false) {
   const p=on(),was=room;
   press("Space");
   const dest=room.x+x,dir=p.x<dest?"KeyD":"KeyA";
   let frame=0;
   while (!p.floor && frame++<220) {
     if(frame===55 && dbl) press("Space");
     if(Math.abs(p.x-dest)>.6) keys.add(dir); else keys.delete(dir);
     tick();
   }
   keys.delete(dir);
   if (Math.abs(p.x-dest)<16 && p===on()) walk(x);
   verify(p.floor && Math.abs(p.x-dest)<2,"jump to "+x);
   verify(room===was,"unexpected checkpoint");
 }
 function power() {
   const lock=currentLock();
   press("KeyE");
   verify(lock.open,"ability");
 }
 function meet() {
   const prev=room;
   verify(!currentLock(),"pending lock");
   walk(room.note-room.x);
   verify(room.index===prev.index+1,"checkpoint");
   verify(team.every(p=>p.floor===room.roofs[0]) && jumps===3 && !used,"regroup");
 }
 function finish() {
   for(let i=0;i<3;i++){
     pick(i);
     for(let j=1;j<room.roofs.length;j++){
       const f=room.roofs[j-1], dest=room.roofs[j];
       walk(f.x+f.w-room.x-17);
       fly(dest.x-room.x+30);
       pick(i);
     }
     walk(exitX-room.x);
     verify(team[i].safe,"portal");
   }
   verify(mode==="won","complete");
   verify(rooms.every(area=>area.locks.every(l=>l.open)),"no skipped puzzle");
   verify(camera>worldWidth-600,"camera follows the team");
   results.push({stage:level.name,width:worldWidth,turns:turn});
   dialog.querySelector(".primary").click();
 }
 start(0);
 // Reject single jumps, non-local actions, the wrong hunter and released plates.
 pick(1);walk(192);fly(195);
 verify(on().y===188&&!room.pads[0].held,"Mira cannot jump to A");
 walk(257);press("KeyE");
 verify(!currentLock().open&&!used,"shield");
 pick(0);fly(195,true);verify(room.pads[0].held,"high A");
 walk(225);pick(1);press("KeyE");verify(!currentLock().open,"released A");
 start(0);
 fly(195,true);pick(2);walk(225);press("KeyE");verify(!currentLock().open,"wrong role");
 pick(1);press("KeyE");verify(!currentLock().open,"range");
 walk(238);power();pick(2);walk(330);power();meet();
 // A single hunter on a plate cannot open a two-plate barrier.
 pick(1);walk(147);
 pick(2);walk(153);fly(239);walk(266);fly(356);walk(375);fly(429);
 verify(!currentLock().open,"one plate only");
 pick(0);walk(155);fly(237);walk(264);fly(356);
 pick(2);walk(463);fly(551);meet();
 pick(0);fly(197,true);pick(2);walk(182);power();walk(510);
 pick(1);walk(580);fly(651);power();walk(700);fly(783);meet();
 finish();
 // River
 pick(2);walk(195);power();walk(498);
 pick(0);walk(570);fly(570,true);
 pick(1);walk(631);power();walk(714);fly(805);meet();
 pick(1);walk(151);
 pick(0);walk(166);fly(245);fly(263,true);
 pick(2);walk(166);fly(243);walk(447);power();walk(461);
 pick(1);walk(168);fly(237);walk(769);power();walk(827);fly(901);meet();
 pick(0);fly(165,true);
 pick(1);walk(202);power();
 pick(2);walk(244);fly(338);
 pick(0);walk(234);
 settle();
 walk(245);fly(344);walk(367);fly(455);walk(460);
 verify(!currentLock().open,"releasing high plate must keep gate shut");
 pick(0);walk(440);fly(365);pick(0);walk(316);fly(240);pick(0);fly(165,true);
 pick(1);walk(245);fly(338);walk(367);fly(455);walk(503);fly(615);
 pick(0);walk(232);settle();walk(242);fly(337);walk(370);fly(453);pick(0);walk(506);fly(613);
 pick(1);walk(643);fly(713);power();meet();
 finish();
 // Eclipse
 pick(0);fly(212,true);pick(1);walk(235);power();
 pick(2);walk(352);press("KeyE");
 verify(!currentLock().open && !used,"Zoey cannot power her own bridge");
 pick(1);walk(336);
 pick(2);walk(375);power();walk(687);
 pick(0);walk(252);settle();walk(836);fly(918);meet();
 pick(1);walk(169);fly(251);
 pick(0);walk(165);fly(251);walk(270);fly(386,true);
 pick(2);walk(165);fly(250);walk(268);fly(361);walk(544);
 pick(1);walk(274);fly(363);walk(544);
 pick(2);walk(593);power();walk(544);
 pick(1);walk(911);power();meet();
 pick(0);fly(150,true);
 pick(2);walk(222);power();walk(530);
 pick(0);walk(228);settle();walk(630);pick(1);pick(0);fly(630,true);
 pick(1);walk(776);power();walk(778);
 pick(2);walk(825);power();meet();
 finish();
 return results;
}
