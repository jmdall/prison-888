// Capture live screens at 3× resolution, then add a consistent store frame.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  try {
    for (const locale of ['fr', 'en']) {
      const p = await browser.newPage({
        locale,
        viewport: { width: 360, height: 640 },
        deviceScaleFactor: 3,
      });
      p.on('pageerror', console.error);
      await p.goto(pathToFileURL(path.resolve('assets/index.html')).href);
      const fr = locale === 'fr';
      const scenes = [
        [
          'Change un chiffre',
          'Change one digit',
          '4 → 5   /   Ouvre la cage',
          '4 → 5   /   Open the cage',
          'start(0)',
        ],
        [
          'Traverse les portails',
          'Jump through portals',
          'Évasion    /    15',
          'Escape    /    15',
          'start(20)',
        ],
        ['Inverse la gravité', 'Flip gravity', 'Évasion    /    21', 'Escape    /    21', 'start(40)'],
        ['Relie les chiffres', 'Link the digits', 'Circuits    /    24', 'Circuits    /    24', 'start(50)'],
        [
          'Deux étages, une sortie',
          'Two floors, one exit',
          'La tour    /    27',
          'The tower    /    27',
          'start(60)',
        ],
        [
          'Compose ton code',
          'Set your code',
          '10 gratuites + 20 Premium',
          '10 free + 20 Premium',
          'goHome();codeMode.open("path")',
        ],
        [
          'Défie tes amis',
          'Challenge friends',
          'Un code par jour',
          'A new code every day',
          'goHome();codeMode.open("daily")',
        ],
        [
          'Choisis ton évasion',
          'Pick your escape',
          '30 gratuits   ·   70 Premium',
          '30 free   ·   70 Premium',
          'sample.slice(0,17).forEach(i=>{best[i]=LEVELS[i].par;collected[i]=perfect[i]=true}); resume=30;syncUnlocks();goHome()',
        ],
      ];
      const poster = await browser.newPage();
      for (const [i, [a, b, c, d, action]] of scenes.entries()) {
        await p.evaluate(action);
        await p.waitForTimeout(330);
        const screen = await p.screenshot();
        const png = await poster.evaluate(
          async ([title, caption, data]) => {
            const image = new Image();
            image.src = 'data:image/png;base64,' + data;
            await image.decode();
            const canvas = document.createElement('canvas'),
              g = canvas.getContext('2d');
            canvas.width = 1080;
            canvas.height = 1920;
            const bg = g.createLinearGradient(0, 0, 940, 1800);
            bg.addColorStop(0, '#422562');
            bg.addColorStop(0.55, '#1c1738');
            bg.addColorStop(1, '#0e0c22');
            g.fillStyle = bg;
            g.fillRect(0, 0, 1080, 1920);
            g.textAlign = 'center';
            g.fillStyle = '#fffaeb';
            g.font = '900 82px system-ui';
            g.fillText(title, 540, 119, 990);
            g.font = 'bold 44px system-ui';
            g.fillStyle = '#7dffe3';
            g.fillText(caption, 540, 203, 1000);
            g.beginPath();
            g.roundRect(90, 265, 900, 1600, 55);
            g.lineWidth = 10;
            g.strokeStyle = '#a482e2';
            g.stroke();
            g.clip();
            g.drawImage(image, 90, 265, 900, 1600);
            return canvas.toDataURL().split(',')[1];
          },
          [fr ? a : b, fr ? c : d, screen.toString('base64')],
        );
        require('fs').writeFileSync(
          'store/screenshots/' + locale + '/0' + (i + 1) + '.png',
          Buffer.from(png, 'base64'),
        );
      }
      await poster.close();
      for (const og of fr ? [false, true] : [false]) {
        await p.setViewportSize({ width: og ? 1200 : 1024, height: og ? 630 : 500 });
        await p.evaluate(
          ({ fr, og }) => {
            const canvas = document.createElement('canvas');
            canvas.width = innerWidth;
            canvas.height = innerHeight;
            canvas.style = 'position:fixed;inset:0;z-index:100';
            document.body.append(canvas);
            const g = canvas.getContext('2d'),
              bg = g.createLinearGradient(0, 0, innerWidth, innerHeight);
            bg.addColorStop(0, '#392152');
            bg.addColorStop(1, '#0e0a21');
            g.fillStyle = bg;
            g.fillRect(0, 0, innerWidth, innerHeight);
            if (og) g.translate(85, 65);
            g.drawImage(document.querySelector('#city'), -25, 10, 580, 473);
            const line = (t, y, size, color) => {
              g.fillStyle = color;
              g.font = '900 ' + size + 'px system-ui';
              g.fillText(t, 545, y, 443);
            };
            if (og) {
              line('4 → 5', 232, 120, '#ffe27b');
              line('[ ? ? ? ]', 352, 94, '#76ffe1');
            } else {
              line(fr ? '30 gratuits + 70 Premium' : '30 free + 70 Premium', 130, 24, '#ffde77');
              line(fr ? 'Change un chiffre.' : 'Change a digit.', 219, 44, '#fff8e6');
              line(fr ? 'Ouvre la cage.' : 'Open the cage.', 277, 44, '#7affe2');
              line(fr ? 'Sans pub   ·   Hors ligne' : 'No ads   ·   Offline', 365, 26, '#d7caff');
            }
          },
          { fr, og },
        );
        await p.screenshot({
          path: og ? 'docs/preview.png' : 'store/graphics/feature-' + locale + '.png',
          scale: 'css',
        });
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
