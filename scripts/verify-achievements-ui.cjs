// Exercise the shipped HTML in an isolated browser profile. Simulate physics events
// synchronously so that progress checks don't depend on frame rate or input timing.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function verify(browser) {
  const page = await browser.newPage({ locale: 'fr-FR', viewport: { width: 320, height: 568 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.resolve(__dirname, '../assets/index.html')).href);
  const run = code => page.evaluate(code);
  const win = 'state.won = true; state.got = true; handleEvent("win");';
  for (const raw of ['123', '{']) {
    await page.evaluate(raw => {
      localStorage.setItem('prison888.achievements', raw);
      localStorage.setItem('prison888.mobile', '{"skin":1}');
      localStorage.setItem('prison888.v2', JSON.stringify([Array(100).fill(1), Array(100).fill(true), Array(100).fill(true)]));
    }, raw);
    await page.reload();
    assert.equal(await run('skin === 1 && local'), true);
    assert.equal(await run('start(0); handleEvent("change", 0); ' + win + 'stats.moves'), 1);
  }
  await run('goHome()');
  for (const [width, height] of [[320, 568], [375, 667], [360, 800]]) {
    await page.setViewportSize({ width, height });
    assert.equal(await run(`$('#home .topline').offsetHeight <= $('#options').offsetHeight + 1 &&
      document.documentElement.scrollWidth <= innerWidth`), true);
    for (const button of ['#trophies', '#wardrobe']) {
      await page.click(button);
      assert.equal(await run(`$('#content').scrollTop = 5000;
        $('#dismiss').getBoundingClientRect().top >= 0 &&
        $('#panel').getBoundingClientRect().bottom <= innerHeight + 1 &&
        ($('#content').scrollTop > 0 || $('#content').scrollHeight <= $('#content').clientHeight)`), true);
      await page.click('#dismiss');
    }
  }

  await run('localStorage.clear()');
  await page.reload();
  await run('start(0); for(let i=0;i<3;i++) $("#hint").click();');
  await page.reload();
  assert.equal(await run(`start(0); for(let i=0;i<21;i++) $("#reset").click();
    ${win} !stats.blind && !stats.retries`), true);
  assert.equal(await run(`start(0); for(let i=0;i<20;i++){handleEvent("fall");handleEvent("restart")}
    ${win} stats.blind === 1 && stats.retries === 20`), true);

  await page.reload();
  assert.equal(await run(`start(3);state.moves=7;state.got=true;state.won=true;finish();
    const partial=!perfect[3];start(3);state.moves=3;state.won=true;finish();
    partial && perfect[3] && starsFor(3).every(Boolean)`),true);
  await run('perfect[3]=false;save()');await page.reload();
  assert.equal(await run('perfect[3]'),true);
  await run('localStorage.clear()');
  await page.reload();
  // 9 stars + 4 achievements. Gesture 888 and a perfect win unlock two skins.
  await run(`best=[1,1,1]; collected=[true,true,true]; stats={moves:887,turn:1,warp:1,grav:1};
    start(3); handleEvent('change',0); ${win}`);
  assert.match(await page.innerText('#trophyToast'), /888/);
  assert.equal(await page.locator('#skinUnlock .equip').count(), 2);
  await page.waitForFunction(() => document.querySelector('#trophyToast').textContent.includes('Comète'));
  await page.locator('#skinUnlock .equip').first().click();
  await page.reload();
  assert.equal(await run('skin'), 12);
  await run('localStorage.clear();localStorage.setItem("prison888.achievements", JSON.stringify({warp:1}))');
  await page.reload();
  await page.click('#options');
  await page.click('.danger');
  await page.click('.danger');
  await page.reload();
  assert.equal(await run('earnedCount()'), 0);
  assert.deepEqual(errors, []);
  console.log('Interface mobile, sauvegardes, règles et récompenses vérifiées');
}

(async () => {
  const browser = await chromium.launch();
  try { await verify(browser); } finally { await browser.close(); }
})();
