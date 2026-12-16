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
  const on=()=>team[active];
  function verify(ok,msg) {
    if(!ok) throw Error(msg+" "+JSON.stringify({levelIndex,room:room.name,active,
      team:team.map(p=>[p.x-room.x,p.y,p.hp]),lock:currentLock()?.kind,mode}));
  }
  function advance(n=1) {
    for(let i=0;i<n;i++) step(1/120);
  }
  function tap(code) {
    press(code);
    keys.delete(code);
  }
  function pick(i) {
    tap("Digit"+(i+1));
    verify(active===i,"switch to "+i);
  }
  function walk(x) {
    const prev=room,p=on(),dest=room.x+x;
    const key=p.x<dest?"KeyD":"KeyA";
    press(key);
    let ttl=1400;
    while(Math.abs(p.x-dest)>.6 && room===prev && !p.safe && ttl-->0) advance();
    keys.delete(key);
    verify(ttl>0 && active===team.indexOf(p) || room!==prev,"walk to "+x);
  }
  function settle() {
    let ttl=260;
    while(!on().floor && ttl-->0) advance();
    verify(ttl>0,"landing");
  }
  function fly(x,double=false) {
    const p=on(),dest=room.x+x;
    tap("Space");
    const dir=p.x<dest?"KeyD":"KeyA";
    let frame=0;
    while(!p.floor && frame++<240) {
      if(double && frame===55) tap("Space");
      if(Math.abs(p.x-dest)>.6) keys.add(dir);
      else keys.delete(dir);
      advance();
    }
    keys.delete(dir);
    verify(p===on() && p.floor && Math.abs(p.x-dest)<(riding(p)?16:2),"jump to "+x);
  }
  function lift(x) {
    pick(2);
    if(overhead) tap("KeyX");
    walk(x);
    tap("KeyX");
    verify(overhead && !on().shield,"lift");
  }
  function board(i,x) {
    pick(i);
    walk(x-36);
    fly(x);
    verify(riding(on()) && on().saved!==overhead,"boarding");
  }
  function carry(x,n) {
    pick(2);
    const riders=passengers();
    verify(riders.length===n,"rider count");
    const offsets=riders.map(p=>p.x-on().x);
    walk(x);
    verify(riders.every((p,i)=>riding(p) && p.y===overhead.y &&
      Math.abs(p.x-on().x-offsets[i])<.01),"carry preserves offsets");
  }
  function smash() {
    const lock=currentLock();
    verify(active===1 && lock.kind==="seal","Mira at seal");
    tap("KeyE");
    advance(40);
    verify(lock.open,"kick breaks seal");
  }
  function meet() {
    const prev=room,i=active;
    verify(!currentLock(),"pending lock");
    walk(room.note-room.x);
    verify(room.index===prev.index+1 && active===i,"checkpoint");
    verify(team.every(p=>p.floor===room.roofs[0] && p.hp===3) && !overhead,"regroup");
  }
  function finish() {
    for(let i=0;i<3;i++) {
      pick(i);
      for(let j=1;j<room.roofs.length;j++) {
        const f=room.roofs[j-1], dest=room.roofs[j];
        walk(f.x+f.w-room.x-17);
        fly(dest.x-room.x+30);
      }
      walk(exitX-room.x);
      verify(team[i].safe && active===i,"portal waits for manual switch");
    }
    verify(mode==="won","complete");
    verify(rooms.every(area=>area.locks.every(l=>l.open)),"no skipped puzzle");
    verify(camera>worldWidth-600,"camera follows the team");
    results.push({stage:level.name,width:worldWidth,notes:room.index});
    dialog.querySelector(".primary").click();
  }

  // No action budgets or automatic handoffs, even on falls and knockouts.
  start(0);
  regroup(rooms[1]);
  for(let i=0;i<3;i++) {
    pick(i);
    for(let j=0;j<7;j++) fly([114,76,39][i],i===0);
    verify(!on().doubleUsed && active===i,"jump reset");
  }
  tap("Tab");
  verify(active===0,"manual cycle");
  regroup(rooms[2]);
  walk(410);settle();
  verify(active===0 && on().x<room.x+390,"fall recovery");
  lift(122);board(1,122);carry(380,1);
  press("KeyD");advance(90);keys.delete("KeyD");
  verify(on().x===room.x+390 && riding(team[1]),"safe stop at the roof edge");
  tap("KeyS");tap("KeyX");tap("Space");
  verify(overhead && riding(team[1]),"riders stay aboard");
  pick(1);fly(459);
  pick(2);fly(459);
  verify(!overhead && on().floor===room.roofs[1],"Zoey jumps after her rider");
  start(0);
  const first=patrols[0];
  advance(110);
  verify(first.x>first.left+20 && !shots.length,"idle patrol");
  walk(228);
  advance(100);
  verify(first.windup || shots.length,"demon attack");
  advance(200);
  verify(on().hp<3,"damage");
  for(let n=0;n<1800 && fighting;n++) advance();
  verify(active===0 && on().hp===3 && !fighting,"knockout keeps selection");

  start(0);
  for(const i of [0,2]) {
    pick(i);press("KeyF");tap("KeyE");advance(5);
    verify(!shots.length && !on().kick,"only Mira attacks");
  }
  for(const i of [0,1]) {
    pick(i);tap("KeyS");tap("KeyX");
    verify(!on().shield && !overhead,"only Zoey shields");
  }
  pick(2);tap("KeyS");
  const z=on();
  pick(1);
  const bolt=(x,y,vx,vy)=>enemyHit({x,y,vx,vy},on());
  verify(bolt(z.x+18,z.y-20,-1,0),"parked front guard");
  verify(!bolt(z.x-18,z.y-20,1,0),"rear exposed");
  pick(2);walk(29);
  verify(bolt(z.x-18,z.y-20,1,0),"guard faces left");
  tap("KeyX");tap("KeyF");tap("KeyE");
  verify(overhead && !z.shield && bolt(z.x,z.y-45,0,1),"overhead guard");
  verify(!bolt(z.x+18,z.y-20,-1,0),"sides exposed");
  tap("KeyS");
  verify(!overhead && z.shield,"return to front");
  pick(1);
  walk(236);
  press("KeyF");advance(215);keys.delete("KeyF");
  verify(!patrols[0].hp,"Mira ranged attack");
  start(0);pick(1);
  const demon=patrols[0];
  tap("KeyE");advance(45);
  verify(demon.hp===demon.max,"kick has limited reach");
  demon.left=demon.right=on().x+24;demon.base=on().y-24;
  tap("KeyE");advance(15);
  verify(!demon.hp && !shots.length,"melee hit");

  start(0);
  fly(195,true);walk(310);settle();walk(348);fly(418);walk(467);fly(537);meet();
  lift(161);board(0,161);fly(241,true);
  pick(2);tap("KeyX");walk(345);fly(409);walk(458);fly(510);meet();
  pick(1);walk(375);fly(455);walk(525);smash();meet();
  walk(163);fly(230);walk(275);fly(340);walk(380);fly(440);walk(470);fly(530);meet();
  press("KeyF");walk(201);fly(270);walk(315);fly(380);walk(414);fly(480);
  walk(581);fly(648);walk(665);keys.delete("KeyF");advance(50);smash();walk(707);fly(772);meet();
  finish();

  walk(214);fly(286);walk(416);fly(495);fly(569,true);walk(683);settle();walk(720);fly(778);meet();
  lift(198);board(1,198);fly(252);walk(293);smash();walk(348);fly(410);walk(468);fly(524);meet();
  lift(151);board(0,151);board(1,151);carry(320,2);carry(275,2);carry(540,2);
  pick(0);fly(535,true);carry(615,1);pick(1);fly(658);walk(677);smash();walk(786);settle();meet();
  pick(2);tap("KeyS");walk(170);fly(234);walk(488);fly(561);walk(601);fly(667);walk(700);fly(767);walk(825);fly(890);meet();
  pick(1);press("KeyF");walk(250);fly(315);walk(373);fly(440);walk(459);keys.delete("KeyF");advance(50);smash();press("KeyF");walk(510);fly(580);walk(648);fly(715);meet();
  finish();

  fly(208,true);pick(1);press("KeyF");walk(385);fly(455);walk(592);fly(667);
  walk(790);keys.delete("KeyF");advance(50);smash();walk(834);fly(901);meet();
  for(const i of [1,2]) {
    pick(i);walk(165);fly(230);walk(273);fly(348);walk(432);
  }
  tap("KeyX");board(1,432);carry(882,1);pick(1);walk(929);settle();smash();meet();
  lift(155);board(0,155);fly(228,true);
  lift(385);board(1,385);fly(447);walk(466);smash();
  pick(2);tap("KeyX");walk(536);fly(604);walk(650);fly(716);walk(754);fly(806);meet();
  pick(1);walk(182);fly(257);walk(313);fly(382);walk(468);fly(543);walk(608);fly(684);walk(737);fly(806);walk(890);fly(944);meet();
  lift(157);board(0,157);board(1,157);carry(552,2);pick(0);fly(621,true);
  carry(732,1);pick(1);walk(789);settle();smash();
  press("KeyF");walk(842);fly(911);walk(971);fly(1036);meet();
  finish();
  return results;
}
