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
  const on=()=>team[active];
  function verify(ok,msg) {
    if(!ok) throw Error(msg+" "+JSON.stringify({active,team:team.map(p=>[p.x,p.y,p.hp,p.deck]),
      lock:currentLock()?.x,mode}));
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
    const p=on(),key=p.x<x?"KeyD":"KeyA";
    press(key);
    let ttl=1500;
    while(Math.abs(p.x-x)>.6 && !p.safe && ttl-->0) advance();
    keys.delete(key);
    verify(ttl>0 && p===on(),"walk to "+x);
  }
  function settle() {
    let ttl=300;
    while(!on().floor && ttl-->0) advance();
    verify(ttl>0,"landing");
  }
  function fly(x) {
    const p=on(),dir=p.x<x?"KeyD":"KeyA";
    tap("Space");
    let frame=0;
    while(!p.floor && frame++<240) {
      if(Math.abs(p.x-x)>.6) keys.add(dir);
      else keys.delete(dir);
      advance();
    }
    keys.delete(dir);
    verify(p===on() && p.floor && Math.abs(p.x-x)<2,"jump to "+x);
  }
  function smash() {
    const lock=currentLock();
    verify(active===1 && lock,"Mira at seal");
    tap("KeyE");advance(40);
    verify(lock.open,"kick breaks seal");
  }
  function positions() {
    return team.map(p=>[p.x,p.y,p.deck].join(","));
  }
  function ride(x,to,code="KeyV") {
    walk(x);
    const p=on(),old=positions(),startY=p.y;
    tap(code);advance(60);
    verify(p.ride && p.y!==startY && p.y!==decks[to].y,"animated lift");
    tap("Tab");verify(p===on(),"no switching mid-ride");
    advance(300);
    verify(p.floor===decks[to] && p.deck===to && p.y===decks[to].y,"arrival on "+to);
    verify(positions().every((s,i)=>i===active || s===old[i]),"lift carries only one hunter");
  }
  function shootTo(x) {
    press("Space");walk(x);keys.delete("Space");
  }

  start();
  for(let i=0;i<7;i++) fly(114);
  const button=code=>document.querySelector('.touch [data-key="'+code+'"]');
  const labels=()=>[button("Space"),button("KeyE")].map(b=>b.textContent).join("/");
  verify(labels()==="Jump/Drop" && button("KeyE").disabled,"Rumi controls");
  tap("Space");advance(48);
  const ascent=on().vy;
  tap("Space");tap("KeyE");
  verify(on().vy===ascent && button("KeyE").disabled,"no second jump");
  advance(35);
  const descent=on().vy;
  tap("Space");tap("KeyE");
  verify(descent>0 && descent===on().vy,"no jump while falling");
  settle();
  fly(175);
  verify(on().floor===tower.ledges[0] && !button("KeyE").disabled,"land on balcony");
  tap("KeyE");settle();
  verify(on().floor===decks[0],"drop to lower route");
  walk(114);
  tap("Tab");
  verify(active===1 && labels()==="Fire/Kick","manual cycle and Mira controls");
  press("Space");advance(56);
  verify(shots.filter(s=>!s.source).length===2 && on().floor,"hold to fire without jumping");
  pick(2);
  verify(!keys.has("Space") && labels()==="Guard/Raise","switch releases held action");
  tap("Space");
  verify(on().shield && on().floor && labels()==="Lower/Raise","Space guards");
  const z=on();
  pick(1);
  const bolt=(x,y,vx,vy)=>enemyHit({x,y,vx,vy},on());
  verify(bolt(z.x+18,z.y-20,-1,0),"parked front guard");
  verify(!bolt(z.x-18,z.y-20,1,0),"rear exposed");
  pick(2);walk(29);
  verify(bolt(z.x-18,z.y-20,1,0),"guard faces left");
  tap("KeyE");
  verify(labels()==="Guard/Lower" && overhead && !z.shield && bolt(z.x,z.y-45,0,1),"overhead guard");
  verify(!bolt(z.x+18,z.y-20,-1,0),"sides exposed");
  tap("Space");
  verify(!overhead && z.shield,"return to front");
  walk(95);tap("KeyE");
  verify(passengers().length===2,"Zoey scoops up both teammates");
  walk(235);walk(160);
  verify(passengers().length===2 && team.slice(0,2).every(p=>Math.abs(p.x-z.x)<32),"two riders");
  tap("Space");tap("KeyE");
  verify(!!overhead,"riders stay aboard");
  pick(1);tap("Space");advance(10);
  verify(riding(on()) && !on().shield && shots.some(s=>!s.source),"Mira fires from shield without jumping");
  walk(221);settle();
  verify(on().floor===tower.ledges[0],"Mira steps from shield onto balcony");

  start();
  walk(264);advance(250);
  verify(on().hp<3,"demon damage");
  for(let n=0;n<1800 && fighting;n++) advance();
  verify(active===0 && on().hp===3 && !fighting,"knockout keeps selection");
  start();pick(1);
  const demon=patrols[0];
  tap("KeyE");advance(45);
  verify(demon.hp===demon.max,"kick has limited reach");
  demon.left=demon.right=on().x+24;demon.base=on().y-24;
  tap("KeyE");advance(15);
  verify(!demon.hp && !shots.length,"melee hit");

  // Rumi can get ahead without opening a seal or moving either teammate.
  start();
  const parked=positions();
  fly(174);walk(229);fly(286);walk(312);
  verify(notes[0].taken,"optional balcony note");
  walk(350);fly(411);walk(748);settle();
  fly(808);verify(on().floor===canopies[0],"vault market seal");
  ride(1000,1);
  walk(774);fly(719);walk(653);fly(590);
  verify(on().floor===canopies[1],"clear raised seal via terrace");
  walk(388);settle();ride(80,2);walk(102);
  for(const ledge of tower.ledges.filter(f=>f.deck===2)) {
    fly(ledge.x+18);
    verify(on().floor===ledge,"spire climb");
    walk(ledge.x+57);
  }
  fly(948);advance(45);
  verify(on().floor===summit && cameraY<10,"reach summit by ordinary jumps");
  walk(510);fly(461);walk(418);fly(354);walk(60);
  verify(on().safe && !mode && locks.every(l=>!l.open),"no landing opens a seal");
  verify(positions().slice(1).every((s,i)=>s===parked[i+1]),"teammates stay put");

  // The other two can also finish first. No input from Rumi until they exit.
  start();pick(1);
  const startPositions=positions();
  shootTo(791);smash();ride(1000,1,"ArrowUp");
  verify(!patrols[0].hp,"Mira ranged attack");
  ride(1000,0,"ArrowDown");ride(1000,1);
  shootTo(595);
  tap("KeyE");advance(45);
  verify(!locks[1].open,"raised seal needs shield");
  pick(2);ride(1000,1);walk(605);tap("KeyE");
  verify(riding(team[1]),"Mira boards without jumping");
  pick(1);walk(588);smash();walk(450);settle();
  verify(notes[1].taken && positions()[0]===startPositions[0] && team[2].deck===1,"note leaves team in place");
  ride(80,2);shootTo(996);ride(1000,3);
  shootTo(357);smash();shootTo(60);
  verify(on().safe && active===1 && !mode,"Mira exits alone");
  pick(2);tap("KeyE");ride(80,2);ride(1000,3);walk(60);
  verify(on().safe && !mode && positions()[0]===startPositions[0],"no Rumi checkpoint required");
  pick(0);ride(1000,1);ride(80,2);ride(1000,3);walk(60);
  verify(team.every(p=>p.safe) && mode==="won","all three reached summit portal");
  verify(locks.every(l=>l.open) && !notes[0].taken && !notes[2].taken,"balcony notes optional");
  const result={floors:decks.length,seals:locks.length,escaped:team.filter(p=>p.safe).length};
  dialog.querySelector(".primary").click();
  verify(!mode && active===0 && !notes.some(n=>n.taken) && team.every(p=>p.deck===0),"replay resets");
  return result;
}
