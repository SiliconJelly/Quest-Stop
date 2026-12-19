(() => {
'use strict';
const app = document.querySelector('#app');
const storageKey = 'quest-stop.v1';
const icon = (name, size=21) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const fruit = '<span class="fruit" aria-hidden="true"></span>';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const btn = (action, label, style='primary', attrs='') =>
  `<button class="${style}" data-action="${action}" ${attrs}>${label}</button>`;
const nowDay = (offset=0) => {
  const date = new Date();
  date.setDate(date.getDate()+offset);
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
};
function clock(ms) {
  const seconds = Math.max(0, Math.floor(ms/1000));
  return [Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':');
}
function uniqueId(){
  return Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
}
function fresh() {
  return {wallet:QuestPass.initial(),workout:null,history:[],seedDay:nowDay(),mode:'demo'};
}
let persistent = true;
function read() {
  try {return JSON.parse(localStorage.getItem(storageKey)) || fresh();}
  catch {persistent=false; return fresh();}
}
let state = read();
let screen = state.workout ? state.workout.phase : 'today';
let selected = null, rating=null, feedback='', pairing=false;
const sources = new Map();
const fixtures = [
  {id:'band',name:'qLoop',kind:'Heart rate',icon:'watch',value:82,demo:true},
  {id:'top',name:'Everyday Polo',kind:'Heart rate',icon:'shirt',value:80,demo:true},
  {id:'shoes',name:'Quest Stride',kind:'Steps',icon:'footprints',value:4280,demo:true}
];
const demoSource = () => state.demoSource==='top' ? 'top' : 'band';
const signalMode = () => state.signalMode || 'demo';
const demo = ()=>state.mode==='demo';
function source() {
  if (!demo()) return sources.get(selected) || {name:'Heart monitor'};
  if (signalMode()==='waiting') return {name:'Demo monitor',seen:null};
  if (signalMode()==='stale') return {name:'Demo monitor',seen:Date.now()-10000};
  if (signalMode()==='stopped') return {name:'Demo monitor',stopped:true};
  return fixtures.find(f=>f.id===demoSource());
}
function save(next) {
  if (persistent) {
    try {localStorage.setItem(storageKey, JSON.stringify(next));}
    catch {persistent=false;}
  }
  state=next;
}
function nav() {
  const items = [['today','house','Today'],['week','calendar-days','My Week'],
    ['rewards','gift','Rewards'],['gear','watch','My Gear']];
  const active = ['pass','machine','receipt','complete'].includes(screen) ? 'rewards' : screen;
  return `<nav aria-label="Main">${items.map(([id,i,label])=>
    btn(id,icon(i)+label,'navlink',active===id?'aria-current="page"':'')).join('')}</nav>`;
}
function pill() {
  return btn('gear',icon(demo()?'sparkles':'bluetooth',16)+(demo()?'Demo':'Sensors')+icon('chevron-down',15),'mode');
}
function top() {
  return `<header><div class="brand">${fruit}Quest View</div>${nav()}${pill()}</header>`;
}
function title(text) {
  const w=state.workout;
  if(w) return `<div class="heading"><h1 tabindex="-1">${text}</h1>${btn(w.phase,w.phase==='rate'?'Rate walk':'Back to walk','streak')}</div>`;
  return `<div class="heading"><h1 tabindex="-1">${text}</h1>${btn('rewards',icon('gift',19)+state.wallet.balance+' pts','streak')}</div>`;
}
function hero(active=false) {
  const walk = state.workout;
  const label = active ? (walk.since==null?'Paused':'Walking') : 'Today’s quest';
  const action = walk ? btn(walk.phase,'Back to walk '+icon('arrow-right')) :
    btn('start',icon('play',19)+'Start walk');
  return `<section class="hero ${active?'active':''}">
    <span class="tag">${icon('footprints',18)} ${label}</span>
    <div class="heroText"><h2>Riverside walk</h2>
    ${active?`<strong class="clock" id="time" role="timer">${clock(Signals.elapsed(walk,Date.now()))}</strong>`:
      `<p>At your pace <span>·</span> 15 min suggested</p>
       <div class="line">${action}<span class="earn">${icon('zap',17)} +20 XP</span></div>`}</div>
  </section>`;
}
function heart() {
  const device=source(), info=Signals.status(device,Date.now());
  return `<div class="line"><span class="metricTitle">${icon('heart-pulse')} Heart rate</span>
     <span class="status" id="quality">${info.label}</span></div>
     <div class="metricNumber"><strong id="bpm">${info.value??'—'}</strong> bpm</div>
     <div class="muted" id="source">${esc(device.name)}</div>`;
}
function weekDots() {
  const days=new Set(state.wallet.completed.map(c=>c.day));
  for(let n=1;n<=3;n++){
    const d=new Date(state.seedDay+'T12:00:00');
    d.setDate(d.getDate()-n);
    days.add([d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'));
  }
  return Array.from({length:7},(_,i)=>{
    const day=nowDay(i-6),done=days.has(day);
    const label=new Date(day+'T12:00:00').toLocaleDateString('en',{weekday:'short'});
    return `<span class="day ${done?'done':''} ${i===6?'today':''}" aria-label="${day} ${done?'complete':'open'}">${label}<b>${done?icon('check',18):i===6?'•':''}</b></span>`;
  }).join('');
}
function weekPanel() {
  return `<section class="card weekly"><div class="line"><h2>Your streak</h2>
  <span class="peach">${icon('flame',20)} ${state.wallet.streak} days</span></div>
  <div class="days">${weekDots()}</div>
  <small>Demo history · last 7 days</small></section>`;
}
function can() {
  return '<div class="can" aria-hidden="true"><div class="canTop"></div><div class="citrus"></div><b>Yuzu</b><span>SPARKLING</span></div>';
}
function rewardCard() {
  const points=state.wallet.balance;
  return `<button class="card rewardCard" data-action="rewards">
    <div><div class="label">${icon('gift',17)} Quest Stop</div><h2>Yuzu sparkling water</h2>
    <div class="bar"><i style="width:${Math.min(100,points/60*100)}%"></i></div>
    <p>${points>=60?'Ready to redeem':points+' of 60 points'} ${icon('arrow-right',17)}</p></div>${can()}</button>`;
}
function today() {
  return title('Today')+`<div class="layout"><div class="stack">${hero()}
    <div class="metrics">
    <button class="card" data-action="gear">${heart()}</button>
    <button class="card" data-action="gear"><span class="line"><span class="metricTitle">${icon('footprints')} Steps</span>
      <span class="status">${demo()?'Demo':'Waiting'}</span></span>
      <div class="metricNumber"><strong>${demo()?'4,280':'—'}</strong></div>
      <div class="muted">${demo()?'Quest Stride':'No step source'}</div></button>
    </div></div>
    <div class="stack">${weekPanel()}${rewardCard()}
      <button class="card linkCard" data-action="gear">${icon('watch',26)}
      <span><b>My Gear</b><small>${demo()?'3 demo wearables':sources.size+' paired this visit'}</small></span>${icon('chevron-right')}</button>
    </div></div>`;
}
function gear() {
  const walk=state.workout;
  const paused=walk?.since==null;
  const list=demo()?fixtures:[...sources.values()];
  const heading=walk?'<div class="heading"><h1 tabindex="-1">My Gear</h1></div>':title('My Gear');
  return heading+`<div class="layout"><div class="stack"><section class="card">
    <h2>Wearables</h2><p class="muted">${demo()?'Practice with sample readings. Choose one heart source.':'Choose a Bluetooth heart monitor. Readings stay on this screen and in the workout view.'}</p>
    <div class="gearlist">${list.map(f=>{
      const picked=demo()?demoSource()===f.id:selected===f.id;
      const which = demo()?'choose-'+f.id:'sensor-'+f.key;
      const extra = f.kind==='Steps'?'Step source':picked?'Heart source':'Use for heart rate';
      return `<div class="gearItem">${icon(f.icon||'watch',25)}<div><b>${esc(f.name)}</b>
        <small><span id="signal-${f.key||f.id}">${demo()?'Demo':Signals.status(f,Date.now()).label}</span> · ${extra}</small></div>
        ${f.kind==='Steps'||picked?icon('circle-check',25):btn(which,'Use','compact')}${demo()?'':btn('remove-'+f.key,icon('x'),'iconBtn','aria-label="Remove monitor"')}</div>`;
    }).join('')||'<p>Waiting for a heart monitor.</p>'}</div>
    ${btn('pair',icon('bluetooth')+(pairing?'Connecting…':'Pair heart monitor'),'primary wide',pairing?'disabled':'')}
    ${feedback?`<p role="status">${esc(feedback)}</p>`:''}
    ${!demo()?btn('demo','Try demo instead','quiet wide'):btn('without','Use without sensors','quiet wide')}
    </section></div><div class="stack">
    <section class="card">${heart()}<p class="muted">A stopped signal clears the reading. Your walk timer keeps going.</p>
    ${demo()?`<label for="scenario">Demo signal</label><select id="scenario">${[['demo','Sample reading'],['waiting','Waiting for signal'],['stale','Stale reading'],['stopped','Disconnected']].map(([id,t])=>`<option value="${id}" ${signalMode()===id?'selected':''}>${t}</option>`).join('')}</select>`:''}</section>
    ${walk?'':btn('today','Back to Today','secondary')+btn('reset',icon('rotate-ccw')+'Reset demo','quiet')}
    </div></div>
    ${walk?`<div class="actions switcher">
      ${btn(paused?'resume':'pause',icon(paused?'play':'pause')+(paused?'Resume':'Pause'))}
      ${btn(walk.phase,'Back to walk','secondary')}</div>`:''}`;
}
function workout() {
  const paused=state.workout.since==null;
  return `<div class="single walking"><div class="heading"><h1 tabindex="-1">My walk</h1>${pill()}</div>
    ${hero(true)}
    <div class="progress"><div class="line"><span>Walk time</span><span>15 min suggested</span></div>
      <div class="bar"><i id="progress" style="width:${Math.min(100,Signals.elapsed(state.workout,Date.now())/9000)}%"></i></div></div>
    <section class="card">${heart()}</section>
    <div class="actions">${btn(paused?'resume':'pause',icon(paused?'play':'pause')+(paused?'Resume':'Pause'))}
    ${btn('finish',icon('square',18)+'Finish','secondary')}</div></div>`;
}
function rate() {
  return `<div class="single"><div class="card rating"><div class="label">Riverside walk · ${clock(state.workout.saved)}</div>
    <h1 tabindex="-1">How hard did that feel?</h1>
    <p>0 is resting. 10 is your greatest effort.</p>
    <div class="scale" role="group" aria-label="Effort rating">${Array.from({length:11},(_,n)=>
      btn('rate-'+n,String(n),'score',`aria-pressed="${rating===n}"`)).join('')}</div>
    ${btn('save','Save my rating','primary wide',rating==null?'disabled':'')}
    ${btn('continue','Return to paused walk','quiet wide')}</div></div>`;
}
function complete() {
  const latest=state.history.at(-1);
  return `<div class="single center"><div class="medal">${fruit}</div>
    <h1 tabindex="-1">Walk complete</h1>
    <p>${clock(latest.duration)} · You rated your effort ${latest.rating} of 10.</p>
    <div class="prizes">${[['zap','+20 XP'],['gift','+20 points'],['flame',state.wallet.streak+' days']].map(([i,t])=>`<div>${icon(i,24)}<b>${t}</b></div>`).join('')}</div>
    ${rewardCard()}${btn('rewards',state.wallet.balance>=60?'Redeem at Quest Stop':'See my rewards','primary wide')}
    ${btn('today','Done','quiet wide')}</div>`;
}
function week() {
  const walks=state.history.filter(w=>w.day>=nowDay(-6)&&w.day<=nowDay());
  const total=walks.reduce((sum,w)=>sum+w.duration,0);
  const note=walks.length?`<details class="note"><summary>Preview family note</summary>
    <p>${walks.some(w=>w.demo)?'Practice summary · ':''}I finished ${walks.length} ${walks.length===1?'walk':'walks'} in the last seven days. My walking time was ${clock(total)} (minutes and seconds).</p>
    <small>Private preview. Nothing has been sent.</small></details>`:'';
  return title('My Week')+`<div class="layout"><div class="stack">${weekPanel()}${rewardCard()}</div><section class="card">
    <h2>Walk history</h2>${walks.reverse().map(w=>
      `<div class="gearItem">${icon('footprints',24)}<div><b>Riverside walk · ${clock(w.duration)}</b>
       <small>${w.day} · Effort ${w.rating}/10 · ${w.demo?'Demo':'Self-rated'}</small></div></div>`).join('')||'<p>Your next walk will appear here.</p>'}
    ${note}
    ${btn(state.workout?.phase||'today',state.workout?'Back to walk':'Go to Today','secondary wide')}</section></div>`;
}
function rewards() {
  const wallet=state.wallet, ready=wallet.balance>=60;
  return title('Rewards')+`<div class="layout"><div class="stack"><section class="card offer">
    ${can()}<div class="label">Quest Stop · Demo</div><h2>Yuzu sparkling water</h2>
    <p>One 330 mL can · 60 points</p><p class="muted">Riverside station · Machine 07</p>
    ${btn(ready?'issue':state.workout?.phase||'today',ready?(wallet.pass?'Show pickup code':'Get pickup code'):'Go to my walk','primary wide')}
    <small>Simulated pickup · No payment</small></section></div>
    <div class="stack"><section class="card">
      <div class="line"><h2>Demo balance</h2>${icon('gift',24)}</div>
      <div class="metricNumber"><strong>${wallet.balance}</strong> points</div>
      <p>${wallet.xp} XP · 20 points for each completed walk, at any pace.</p>
      <small>Includes 40 starter points. Points have no cash value.</small>
    </section><section class="card"><h2>Receipts</h2>
    ${wallet.receipts.length?wallet.receipts.slice().reverse().map((r,i)=>btn('receipt-'+(wallet.receipts.length-1-i),'Demo #'+r.code+' · 60 points '+icon('chevron-right'),'quiet wide')).join(''):'<p>Pick up your first reward to see a receipt.</p>'}
    </section></div></div>`;
}
function pickup() {
  const pass=state.wallet.pass;
  if(!pass || Date.now()>=pass.expires) return expired();
  const qr=qrcode(0,'M');
  qr.addData('QUESTSTOP-DEMO:07:'+pass.code);
  qr.make();
  return `<div class="single center ticket"><h1 tabindex="-1">Pickup code</h1>
    <div class="card"><div class="label">Demo · Riverside 07</div>
    <div class="qr" aria-hidden="true">${qr.createSvgTag({cellSize:5,margin:20,scalable:true})}</div>
    <div class="code">${pass.code.slice(0,3)} ${pass.code.slice(3)}</div>
    <p>Yuzu sparkling water · 60 points</p><span class="muted">Expires in <b id="expiry">${clock(pass.expires-Date.now())}</b></span></div>
    ${btn('machine',icon('scan-line')+'Try the demo machine','primary wide')}
    ${btn('cancel','Cancel pickup','quiet wide')}</div>`;
}
function expired() {
  return `<div class="single center"><h1 tabindex="-1">Code expired</h1><p>Your points are still available.</p>
  ${btn('issue','Get a new code','primary wide')}${btn('cancel','Back to Rewards','quiet wide')}</div>`;
}
function machine() {
  if(!state.wallet.pass||state.wallet.pass.expires<=Date.now())return expired();
  return `<div class="single center"><h1 tabindex="-1">Quest Stop</h1>
    <div class="machine"><div class="label">Demo machine · 07</div>
    <div class="shelf">${can().repeat(3)}</div>
    <p>Simulate scanning your pass or type the pickup code.</p>
    ${btn('scan',icon('scan-line')+'Simulate scan','primary wide')}
    <form id="pin"><label for="code">Six-digit pickup code</label><div class="line">
     <input type="text" id="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off">
     <button class="secondary" type="submit">Enter</button></div></form>
    <p role="alert" id="failure"></p>
    <small>Demo only · 60 points · No payment</small></div>
    ${btn('pass','Back to pickup code','quiet wide')}</div>`;
}
let receiptIndex=null;
function receipt() {
  const row=state.wallet.receipts[receiptIndex??state.wallet.receipts.length-1];
  return `<div class="single center"><div class="success">${icon('circle-check',64)}</div>
    <h1 tabindex="-1">Pickup complete</h1><p>Demo receipt #${row.code}</p>
    <div class="card receipt"><h2>Yuzu sparkling water</h2><p>Riverside · Machine 07</p>
    <small>${new Date(row.now).toLocaleString()}</small><hr>
    <div class="line"><span>Points used</span><b>60</b></div>
    <div class="line"><span>Amount charged</span><b>$0.00</b></div>
    <small>Simulated transaction · No product dispensed</small></div>
    ${btn('today','Back to Today','primary wide')}${btn('rewards','View rewards','quiet wide')}</div>`;
}
function reset() {
  return `<div class="single"><h1 tabindex="-1">Reset this demo?</h1>
    <p>This clears Quest Stop’s local walks, points and receipts, including any open walk.</p>
    ${btn('gear','Keep my progress','primary wide')}${btn('clear','Reset demo','quiet wide')}</div>`;
}
const pages={today,gear,week,rewards,workout,rate,complete,pass:pickup,machine,receipt,reset};
function render(next=screen, focus=true) {
  screen=next;
  const active=(screen==='gear' && !!state.workout) || ['workout','rate','complete','pass','machine','receipt','reset'].includes(screen);
  app.innerHTML= `<div class="shell ${active?'flow':''}">${active?'':top()}
    <main>${persistent?'':'<p role="alert">Storage unavailable. Progress lasts for this visit.</p>'}
    ${pages[screen]()}</main></div>`;
  if(focus) {
    window.scrollTo(0,0);
    app.querySelector('h1')?.focus({preventScroll:true});
  }
}
function liveTick() {
  if(screen==='workout' && state.workout) {
    const ms=Signals.elapsed(state.workout,Date.now());
    document.querySelector('#time').textContent=clock(ms);
    document.querySelector('#progress').style.width=Math.min(100,ms/9000)+'%';
  }
  if(document.querySelector('#bpm')){
    const info=Signals.status(source(),Date.now());
    if(screen==='gear') {
      for(const sensor of sources.values()) {
        const node=document.getElementById('signal-'+sensor.key);
        if(node) node.textContent=Signals.status(sensor,Date.now()).label;
      }
    }
    const quality=document.querySelector('#quality');
    if(quality.textContent!==info.label){
      quality.textContent=info.label;
      document.querySelector('#announce').textContent='Heart rate · '+info.label;
    }
    document.querySelector('#bpm').textContent=info.value??'—';
  }
  if(['machine','pass'].includes(screen) && state.wallet.pass){
    const left=state.wallet.pass.expires-Date.now();
    if(left<=0 && (document.querySelector('#expiry')||document.querySelector('#pin'))) render('pass');
    else if(document.querySelector('#expiry')) document.querySelector('#expiry').textContent=clock(left);
  }
}
function closeAll() {
  for(const s of sources.values()) s.close();
  sources.clear();
  selected=null;
}
async function pair(){
  if(pairing) return;
  pairing=true;
  const pairButton=app.querySelector('[data-action=pair]');
  pairButton.disabled=true;
  pairButton.textContent='Connecting…';
  feedback='';
  try {
    if(!navigator.bluetooth) {
      feedback='Bluetooth pairing is unavailable in this browser. Try the demo or walk without a sensor.';
      return;
    }
    const device=await Signals.connect(liveTick, sources);
    const id=device.device.id;
    if(sources.has(id) && sources.get(id)!==device) sources.get(id).close();
    device.key=uniqueId();
    sources.set(id,device);
    selected=id;
    save({...state,mode:'live'});
  } catch(error) {
    feedback=['NotFoundError','NotAllowedError','SecurityError'].includes(error.name)?
      'Pairing canceled or permission declined. You can still start a walk.':'Connection interrupted. Try pairing again.';
  } finally {
    pairing=false;
    if(screen==='gear') render('gear');
    else if(screen==='workout'||screen==='today') render(screen,false);
  }
}
function collect(code) {
  const wallet=QuestPass.reduce(state.wallet,{type:'collect',code,now:Date.now()});
  if(wallet===state.wallet) {
    if(!state.wallet.pass || state.wallet.pass.expires<=Date.now()) return render('pass');
    document.querySelector('#failure').textContent='Code doesn’t match. Try again.';
    return;
  }
  save({...state,wallet});
  receiptIndex=null;
  render('receipt');
}
app.addEventListener('submit',event=>{
  event.preventDefault();
  if(event.target.id==='pin')collect(document.querySelector('#code').value);
});
app.addEventListener('change',event=>{
  if(event.target.id==='scenario'){
    save({...state,signalMode:event.target.value});
    render('gear',false);
    document.querySelector('#scenario').focus();
  }
});
app.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(!button) return;
  const key=button.dataset.action, now=Date.now(), w=state.workout;
  if(Object.hasOwn(pages,key)) {
    if(key==='gear') feedback='';
    return render(key);
  }
  if(key==='start' && !w) {
    const workout={phase:'workout',since:now,saved:0,id:uniqueId(),demo:demo()};
    save({...state,workout});
    return render('workout');
  }
  if(w && ['pause','resume','finish','continue'].includes(key)){
    const workout=key==='resume'?Signals.resume(w,now):Signals.pause(w,now);
    workout.phase=key==='finish'?'rate':'workout';
    save({...state,workout});
    render(workout.phase);
    if(key==='pause'||key==='resume') document.querySelector('.actions button')?.focus();
    return;
  }
  if(key.startsWith('rate-')){
    rating=Number(key.slice(5));
    app.querySelectorAll('.score').forEach(b=>b.setAttribute('aria-pressed',b===button));
    app.querySelector('[data-action="save"]').disabled=false;
    return;
  }
  if(key==='save' && w?.phase==='rate' && rating!=null){
    const day=nowDay();
    const wallet=QuestPass.reduce(state.wallet,{type:'finish',id:w.id,day});
    if(wallet===state.wallet) return;
    save({...state,wallet,history:[...state.history,{day,rating,duration:w.saved,demo:w.demo}],workout:null});
    rating=null;
    return render('complete');
  }
  if(key==='issue'){
    let code;
    do { code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0'); }
    while(state.wallet.receipts.some(row=>row.code===code));
    const wallet=QuestPass.reduce(state.wallet,{type:'issue',code,now});
    save({...state,wallet});
    return render(wallet.pass?'pass':'rewards');
  }
  if(key==='cancel'){
    save({...state,wallet:QuestPass.reduce(state.wallet,{type:'cancel'})});
    return render('rewards');
  }
  if(key==='scan') return collect(state.wallet.pass?.code);
  if(key.startsWith('receipt-')){
    receiptIndex=Number(key.slice(8));
    return render('receipt');
  }
  if(key==='pair')return pair();
  if(key==='clear') {
    closeAll();
    save(fresh());
    rating=null;
    return render('today');
  }
  if(key==='demo'||key==='without'){
    closeAll();
    const workout=w && key==='demo'?{...w,demo:true}:w;
    save({...state,workout,mode:key==='demo'?'demo':'live',signalMode:'demo'});
    feedback='';
  }
  if(key.startsWith('choose-')) save({...state,demoSource:key.slice(7)});
  if(key.startsWith('sensor-')||key.startsWith('remove-')){
    const entry=[...sources].find(([,s])=>s.key===key.slice(7));
    if(entry){
      if(key.startsWith('remove-')){
        entry[1].close();
        sources.delete(entry[0]);
        if(selected===entry[0])selected=null;
      }else selected=entry[0];
    }
  }
  render('gear');
});
window.addEventListener('storage',e=>{
  if(e.key!==storageKey) return;
  state=read();
  rating=null;
  render(state.workout?.phase||'today');
});
render(screen,false);
window.addEventListener('pageshow',liveTick);
document.addEventListener('visibilitychange',liveTick);
setInterval(liveTick,500);

})();
