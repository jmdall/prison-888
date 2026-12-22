const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({locale:'fr',viewport:{width:360,height:640}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const run=s=>p.evaluate(s);
  await p.addInitScript(()=>{
   window.calls=[];window.Prison={
    reminderEnabled:()=>window.enabled===true,
    setReminder:value=>{window.enabled=value;calls.push(value);window.refreshReminder?.()},
    syncDaily:(...args)=>window.lastSync=args,
    takeDailyTap:()=>true
   }
  });
  await p.goto(pathToFileURL(path.resolve(__dirname,'../assets/index.html')).href);
  assert.equal(await run('view'),'code');
  assert.equal(await run('calls.length'),0);
  const host=p.locator('#codeHost');
  await run('codeProgress.daily.code=CELLS[codeOfDay(dateKey())].keys[0]');
  await host.locator('#launch').click();await host.locator('#launch').click();
  await host.locator('#modal[open]').waitFor({timeout:10000});
  assert.equal(await run('dailyDays()'),1);
  assert.equal(await run('lastSync[1]===dateKey()'),true);
  await host.getByText('Activer',{exact:true}).click();
  assert.deepEqual(await run('calls'),[true]);
  await run('dailyWin();goHome();panel("prefs")');
  assert.equal(await run('dailyDays()'),1);
  await p.locator('input[type=time]').fill('19:15');
  await p.locator('input[type=time]').dispatchEvent('change');
  assert.equal(await run('lastSync[0]'),1155);
  await p.getByText('Rappel du jour',{exact:false}).first().click();
  assert.deepEqual(await run('calls'),[true,false]);
  await run('dailySave.lastCompleted=dateKey(-2); dailySave.streak=2; dailySave.total=2;dailyWin()');
  assert.deepEqual(await run('[dailySave.streak,dailyDays(),canEquip(SKINS[16])]'),[3,3,true]);
  await run('dailySave.lastCompleted=dateKey(-2);dailyWin()');
  assert.deepEqual(await run('[dailySave.streak,dailyDays()]'),[1,4]);
  await run('dailySave.total=90;skin=18;theme=5;save();panel("skins")');
  assert.equal(await p.locator('.milestones .earned').count(),6);
  await p.reload();
  assert.deepEqual(await run('[dailyDays(),dailySave.asked,theme,skin,dailySave.minute]'),[90,true,5,18,1155]);
  await run('localStorage.setItem(savePrefix+"daily",JSON.stringify({streak:8,lastCompleted:dateKey()}))');
  await p.reload();
  assert.equal(await run('dailyDays()'),8);
  assert.deepEqual(errors,[]);
  console.log('Daily opt-in, time, grace, milestones, migration and restoration OK');
 }finally{await b.close()}
})()
