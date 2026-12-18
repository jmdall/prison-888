// Each group of ten follows its chapter in the campaign.
export const names = [
  'First jump|Switch track|Springboard|Two floors|Neon stairs|Double switch|Chain reaction|Somersault|Gentle slope|Big roof',
  'Just in time|Freight lift|Winch|High flyer|Seesaw|Metronome|Timed lift|Harbour crane|Pendulum|Double winch',
  'Passage|Detour|Catapult|Two lifts|Ricochet|Great escape|Synchronized shot|Artillery|Quantum leap|Lightning escape',
  'U-turn|Round trip|High bounce|Against the flow|Orange echo|Swing|Ping-pong|Return winch|Mirror seesaw|Boomerang',
  'Upside down|Neon ceiling|Double flip|Reverse ramp|Thrust|Sky gate|Sky bounce|Weightless|Reverse seesaw|Zero G',
  'False start|Counterweight|Double circuit|Brain teaser|Sacrifice|Overload|Logic ring|Closed loop|Wired gravity|Short circuit',
  'Tower|Tower ramp|Floor spring|Double door|Reverse snake|Tower winch|Two ramps|Tower seesaw|Floor catapult|Grand tower',
  'Ascent|Inverted tower|Mechanical climb|Turquoise ceiling|Launch ramp|Double gravity|Mirror tower|Sky catapult|Sky seesaw|Stratosphere',
  'Teleporter|Vertical wiring|Crossroads|Diagonal|Double portal|2×2 chain|Sky portal|Subtraction|Wired spring|Switchboard',
  'Quadruple jump|Orbit|Wired catapult|Skyscraper|Electric seesaw|Paradox|Double lift 2×2|Vortex 2×2|Clockmaker|Prison 8888',
].flatMap((group) => group.split('|'));

import { createState, changeDigit, tuneBridge, stepState } from '../engine.js';

// Replay the solver so links, timing and intermediate digits appear in the hints.
function route(level, steps) {
  const s = createState(level);
  const marks = level.layout === 'tower' ? ['↖', '↗', '↙', '↘'] : ['←', '•', '→'];
  const events = [];
  let last = -1;
  for (const step of steps) {
    const ready = () =>
      Array.isArray(step)
        ? s.time >= step[0]
        : s.time >= (step.after ?? 0) && s.time - last >= (step.minGap ?? 0) && (!step.when || step.when(s));
    while (!ready()) {
      if (s.time > 18 || s.won || s.fall) throw Error('Invalid route: ' + level.name);
      stepState(s, 1 / 120, null);
    }
    const actions = [];
    for (const action of [step.do ?? step[1]].flat()) {
      const i = Number(action[1]);
      if (action[0] === 'd') {
        changeDigit(s, i);
        actions.push(marks[i] + s.digits[i]);
      } else {
        const dir = Number(action.split(':')[1] || 0);
        tuneBridge(s, i, dir);
        const side = level.layout === 'tower' ? (i ? '↓' : '↑') : i ? '→' : '←';
        actions.push('◆' + side + (dir < 0 ? ' ⤴' : dir > 0 ? ' ⤵' : '!'));
      }
    }
    events.push(s.time.toFixed(1) + 's ' + actions.join(' '));
    last = s.time;
  }
  return events.join(' · ');
}

export function englishLevel(l, i) {
  const uses = (type) => l.p.some((b) => b[0] === type);
  const tip = l.links
    ? 'Wires link digits (+1 pink, -1 blue).'
    : l.warp || l.warps
      ? 'Purple rings teleport the ball.'
      : l.gravs
        ? 'The cyan and pink ring flips gravity.'
        : uses('launch')
          ? 'Tap the orange pad when the ball lands on it.'
          : uses('arm')
            ? 'Tap or drag the orange bridge to tilt it.'
            : uses('pull')
              ? 'Drag or tap the orange lift to move it.'
              : uses('lift')
                ? 'The purple lift moves up and down on its own.'
                : uses('gate')
                  ? 'The turquoise bridge fades as its gauge empties.'
                  : uses('flip')
                    ? 'Each +1 flips the blue seesaw.'
                    : uses('spring')
                      ? 'Yellow springs launch the ball upwards.'
                      : l.turns
                        ? 'Gold diamonds reverse the ball’s direction.'
                        : l.layout === 'tower'
                          ? '2×2 tower: tap a digit or one of the four buttons.'
                          : 'Tap a digit to add 1. Reach the green exit.';
  const solution = route(l, l._sol.par) + (l._sol.star ? ' / Crystal · ' + route(l, l._sol.star) : '');
  return [names[i], tip, solution];
}
