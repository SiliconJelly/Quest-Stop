const assert=require('node:assert/strict');
const test=require('node:test');
require('./pass.js');
require('./signals.js');
const {initial,reduce}=QuestPass;
const start=initial();
const finish={type:'finish',id:'session1',day:'2026-12-18'};
const earned=reduce(start,finish);
const issue={type:'issue',code:'001234',now:1000};
const issued=reduce(earned,issue);
const collect={type:'collect',code:issue.code,now:1100};
test('one credit per walk and one streak day per day',()=>{
  assert.equal(start.balance,40);
  assert.equal(earned.streak,4);
  assert.equal(earned.balance,60);
  assert.equal(reduce(earned,finish),earned);
  const twice=reduce(earned,{...finish,id:'2'});
  assert.equal(twice.streak,4);
  assert.equal(twice.xp,40);
  assert.equal(reduce(twice,{...finish,id:'3',day:'2026-12-21'}).streak,1);
});
test('issue and cancel without debiting',()=>{
  assert.equal(reduce(start,issue),start);
  assert.equal(reduce(earned,{...issue,code:'12345'}),earned);
  assert.equal(issued.balance,60);
  assert.deepEqual(reduce(issued,{type:'cancel'}),earned);
});
test('incorrect, missing, early or expired codes fail closed',()=>{
  for(const event of [{...collect,code:'1234'},{...collect,now:121000},{...collect,now:0},{...collect,now:NaN}])
    assert.equal(reduce(issued,event),issued);
  assert.equal(reduce(issued,{...issue,code:'661122',now:121001}).pass.code,'661122');
});
test('exactly one receipt after a retry',()=>{
  const redeemed=reduce(issued,collect);
  assert.equal(redeemed.balance,0);
  assert.equal(redeemed.receipts.length,1);
  assert.equal(reduce(redeemed,collect),redeemed);
  const refill={...redeemed,balance:60};
  assert.equal(reduce(refill,issue),refill);
});
test('missing, disconnected, stale and weak signals hide values',()=>{
  for(const source of [{},{value:101,seen:0},{value:99,seen:4999,stopped:true},{value:null,seen:4999}])
    assert.equal(Signals.status(source,5000).value,null);
  assert.deepEqual(Signals.status({value:77,seen:4900},5000),{label:'Current',value:77});
  assert.equal(Signals.status({value:77,demo:true},5000).label,'Demo');
});
test('BLE heart rate handles both encodings and contact loss',()=>{
  const bpm=(...bytes)=>Signals.parse(new DataView(Uint8Array.from(bytes).buffer));
  assert.equal(bpm(0,84),84);
  assert.equal(bpm(1,96,0),96);
  assert.equal(bpm(4,88),null);
  assert.equal(bpm(1,89),null);
  assert.equal(bpm(6,220),220);
});
test('pause, restore and resume preserve active time',()=>{
  const paused=Signals.pause({since:1000,saved:0},4000);
  assert.equal(Signals.elapsed(paused,24000),3000);
  const resumed=Signals.resume(JSON.parse(JSON.stringify(paused)),25000);
  assert.equal(Signals.elapsed(resumed,27000),5000);
});
