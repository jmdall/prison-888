const webHome = 'https://jmdall.github.io/prison-888/';
const incoming = new URLSearchParams(location.search);
function openChallenge() {
  const score = Number(incoming.get('score'));
  if (!incoming.has('score') || !Number.isInteger(score) || score < 0 || score > 9999) return false;
  const id = Number(incoming.get('code'));
  if (incoming.has('code') && Number.isInteger(id) && CELLS[id]) {
    codeMode.open('friend', id, score);
    return true;
  }
  const mode = incoming.get('arcade'),
    seed = Number(incoming.get('seed')),
    n = Number(incoming.get('n'));
  if (
    ['sprint', 'survival'].includes(mode) &&
    Number.isSafeInteger(seed) &&
    seed > 0 &&
    n >= 10 &&
    n <= 100 &&
    n % 10 === 0
  ) {
    const free=incoming.get('pool')==='free';
    if(free&&n>30)return false;
    beginArcade(mode, seed, n,free);
    arcade.target = score;
    updateHud();
    return true;
  }
  return false;
}

function resultImage(title, score, query) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const c = canvas.getContext('2d');
  const grad = c.createLinearGradient(0, 0, 800, 1080);
  grad.addColorStop(0, '#1c1732');
  grad.addColorStop(0.6, '#392152');
  grad.addColorStop(1, '#111331');
  c.fillStyle = grad;
  c.fillRect(0, 0, 1080, 1080);
  c.save();
  c.translate(174, 100);
  c.scale(3, 3);
  drawLogo(c);
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = '#ffdc70';
  c.font = 'bold 54px system-ui';
  c.fillText(title, 540, 313, 970);
  c.shadowBlur = 42;
  c.shadowColor = '#ff527c';
  c.fillStyle = '#ff6189';
  c.font = 'bold 280px monospace';
  const params = new URLSearchParams(query);
  c.fillText(params.has('arcade') ? params.get('score') : '? ? ?', 540, 613, 960);
  c.shadowBlur = 0;
  c.fillStyle = '#fff9ed';
  c.font = 'bold 54px system-ui';
  c.fillText(score, 540, 770, 970);
  c.fillStyle = '#7affe2';
  c.fillText(tr('À toi de jouer !', 'Your turn!'), 540, 941);
  return canvas;
}
async function shareCard(title, score, query) {
  const text = 'Prison 888 · ' + title + '\n' + score + '\n' + webHome + locale + '.html?' + query;
  const canvas = resultImage(title, score, query);
  try {
    if (window.Prison?.card) return window.Prison.card(text, canvas.toDataURL('image/png').split(',')[1]);
    if (window.Prison?.share) return window.Prison.share(text);
    if (navigator.share) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve));
      const files = [new File([blob], 'prison888.png', { type: 'image/png' })];
      return await navigator.share(navigator.canShare?.({ files, text }) ? { files, text } : { text });
    }
    await navigator.clipboard.writeText(text);
    announcements.push(tr('Défi copié !', 'Challenge copied!'));
    if (!toastTimer) showAnnouncement();
  } catch (e) {
    if (e.name !== 'AbortError') window.prompt(tr('Copier le défi', 'Copy challenge'), text);
  }
}
