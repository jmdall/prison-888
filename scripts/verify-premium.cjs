const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async()=>{
 const b=await chromium.launch();
 try {
  const p=await b.newPage({locale:'fr',viewport:{width:360,height:640}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(3000);
  await p.addInitScript(()=>{
   window.access=false;
   window.billing='ready';
   window.PlayStore={owned:()=>window.access,status:()=>window.billing,amount:()=>'2,99 €',
    buy(){window.billing='pending';window.updatePremium()},
    restore(){window.access=true;window.updatePremium()}};
  });
  await p.goto(pathToFileURL(path.resolve('assets/index.html')).href);
  const run=s=>p.evaluate(s);
  const status='[routeLength(),codeLimit(),starLimit(),canEquip(SKINS[19])]';
  assert.deepEqual(await run(status),[30,10,90,false]);
  assert.equal(await run('new Set(sample).size'),30);
  await run('goHome(); panel("map"); start(19)');
  assert.equal(await run('view'),'premium');
  assert.match(await p.innerText('#buy'),/2,99/);
  assert.ok(await run('document.body.scrollWidth<=innerWidth'));
  await p.click('#buy');
  assert.equal(await p.locator('#buy').count(),0);
  for(const s of ['offline','cancel']){
   await run('billing="'+s+'";updatePremium()');
   assert.equal(await p.locator('#buy').count(),s==='cancel'?1:0);
  }
  await p.click('#restore');
  assert.deepEqual(await run(status),[100,30,300,true]);
  await run('start(19)');
  assert.equal(await run('view'),'game');
  await run('access=false;updatePremium()');
  assert.equal(await run('view'),'home');
  assert.deepEqual(errors,[]);
  console.log('Premium UI, access, pending, offline, cancellation, restore and revocation OK');
 } finally {await b.close()}
})();
