const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
async function test(browser) {
  const page = await browser.newPage({
    locale: 'en-US',
    viewport: { width: 360, height: 640 },
    hasTouch: true,
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const run = (script) => page.evaluate(script);
  const open = (dir, query = '') =>
    page.goto(pathToFileURL(path.resolve(__dirname, '../' + dir + '/index.html')).href + query);
  await open('assets');
  await page.waitForTimeout(2100);
  assert.deepEqual(await run('[view,level,runMs,state.L.name]'), ['game', 0, 0, 'First jump']);
  for (let i = 0; i < 3; i++) await page.click('.keys .guide[data-i="' + i + '"]');
  await page.waitForSelector('#win:visible');
  assert.equal(await run('perfect[0] && !stats.blind'), true);
  await page.click('#next');
  await run('triggerBridge(0,-1);triggerDigit(0)');
  await page.waitForFunction('document.querySelector("#clue").textContent.includes("middle digit up to 5")');
  await run('goHome()');
  // Check both sides of the 3:4 portrait breakpoint, including the reported viewport.
  for (const [width, height] of [
    [639, 852],
    [640, 852],
    [644, 852],
    [852, 393],
    [360, 640],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await page.evaluate(() => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      return (
        box('#selects').top - box('.modes').bottom >= 5 &&
        box('#progress').top - box('#selects').bottom >= 5 &&
        box('#unlock').bottom <= innerHeight &&
        document.body.scrollWidth <= innerWidth
      );
    });
    assert.ok(fits, 'Home spacing at ' + width + 'x' + height);
  }
  await page.click('#secret');
  const host = page.locator('#codeHost');
  async function checkLayout() {
    for (const [width, height] of [
      [644, 852],
      [320, 568],
      [360, 640],
    ]) {
      await page.setViewportSize({ width, height });
      assert.ok(
        await run(`document.body.scrollHeight<=innerHeight+1 && document.body.scrollWidth<=innerWidth &&
       [...document.querySelector('#codeHost').shadowRoot.querySelectorAll('button,select')].every(b=>{
          const r=b.getBoundingClientRect();
          return !r.width || (r.width>=40 && r.height>=40 && r.bottom<=innerHeight+1);
       })`),
        'Code controls at ' + width + 'x' + height,
      );
    }
  }
  await checkLayout();
  const play = async (code) => {
    for (let i = 0; i < 3; i++) {
      const dial = host.locator('.dial').nth(i);
      const moves = (Number(code[i]) - Number(await dial.locator('.digit').textContent()) + 10) % 10;
      for (let j = 0; j < moves; j++) await dial.locator('button').last().click();
    }
    await host.locator('#launch').click();
    await host.locator('#launch').click();
    await host.locator('#launch.next').waitFor();
  };
  await host.locator('#hint').click();
  assert.ok(await host.locator('#hint').isDisabled());
  assert.ok(!(await host.locator('#message').innerText()).includes('→'));
  await play('511');
  assert.equal(await run('codeProgress.gold'), 0);
  await host.locator('#extra').click();
  await play('511');
  assert.deepEqual(
    await run('[codeProgress.gold,codeProgress.opened,codeProgress.path[0].best.ticks]'),
    [1, 1, 1],
  );
  await run('window.Prison={card:(text,data)=>window.sent={text,data}}');
  await host.locator('#share').click();
  assert.equal(await run('sent.data.startsWith("iVBOR")&&!sent.text.includes("511")'), true);
  const link = await run('sent.text.split("?").at(-1)');
  await host.locator('#exit').click();
  const saved = await run('JSON.stringify(best)');
  await page.click('#dailyBtn');
  await checkLayout();
  await play(await run('CELLS[codeOfDay(dateKey())].keys[0]'));
  assert.deepEqual(await run('[dailySave.streak,JSON.stringify(best)]'), [1, saved]);
  await page.reload();
  assert.deepEqual(await run('[codeProgress.gold,codeProgress.daily.best.gold,dailySave.streak]'), [
    1,
    true,
    1,
  ]);
  await page.click('#arcade');
  await page.click('#content button');
  assert.equal(await run('arcade.order.length===10 && new Set(arcade.order).size===10'), true);
  assert.equal(await run('state.won=true;finish();arcade.score===1 && level===arcade.order[1]'), true);
  await run('handleEvent("restart");restartAttempt();restartAttempt()');
  assert.deepEqual(await run('[view,arcade,records.survival,JSON.stringify(best)]'), [
    'arcade',
    null,
    1,
    saved,
  ]);
  await run('beginArcade("sprint");panel("pause")');
  const frozen = await run('arcade.remaining');
  await page.waitForTimeout(200);
  assert.equal(await run('arcade.remaining'), frozen);
  await run('window.backGame();arcade.remaining=1');
  await page.waitForFunction('view==="arcade"');
  await run('goHome()');
  for (const lang of ['es', 'pt', 'de', 'fr', 'en']) {
    await page.click('#options');
    await Promise.all([page.waitForEvent('load'), page.locator('#content select').selectOption(lang)]);
    assert.equal(await run('document.documentElement.lang'), lang);
    assert.equal(
      await run('document.body.scrollWidth <= innerWidth && document.body.scrollHeight<=innerHeight+1'),
      true,
    );
  }
  await open('docs');
  assert.deepEqual(await run('[TOTAL,view,best.length,LEVELS.map(l=>l.original)]'), [
    6,
    'game',
    0,
    [0, 1, 2, 20, 40, 60],
  ]);
  await open('docs', '?' + link);
  assert.equal(await run('view'), 'code');
  await checkLayout();
  await play('511');
  assert.equal(await run('codeProgress.gold'), 0);
  await open('docs', '?code=1&score=3');
  assert.equal(
    await host
      .locator('.digit')
      .allTextContents()
      .then((a) => a.join('')),
    '228',
  );
  await page.goto(pathToFileURL(path.resolve(__dirname, '../docs/fr.html')).href + '?' + link);
  await page.waitForURL(/index.html.*v=41/);
  assert.equal(await run('view'), 'code');
  await open('docs', '?arcade=survival&seed=123&n=100&score=3');
  assert.equal(await run('arcade.order.length'), 100);
  await run('for(let i=0;i<100;i++){state.won=true;finish()}');
  await open('assets');
  await run(
    "localStorage.setItem(savePrefix+'codes', JSON.stringify({path:[{attempts:2,history:[],best:{gold:true,ticks:2}}]}))",
  );
  await page.reload();
  assert.deepEqual(
    await run(
      '[codeProgress.gold,codeProgress.opened,codeProgress.legacy[0].best.ticks,codeProgress.path[0]]',
    ),
    [1, 1, 2, null],
  );
  await page.reload();
  assert.equal(await run('codeProgress.gold'), 1);
  assert.deepEqual(errors, []);
  console.log('Mobile: onboarding, secret codes, daily isolation, arcade, languages, demo, links passed');
}
(async () => {
  const browser = await chromium.launch();
  try {
    await test(browser);
  } finally {
    await browser.close();
  }
})();
