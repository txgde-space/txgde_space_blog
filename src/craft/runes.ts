// Original four-by-five glyphs. Each hex digit encodes a row of ink.
const alphabet: Record<string, string> = {
  A: '6a2e2',
  B: 'aaf24',
  C: '4e88c',
  D: 'ea224',
  E: 'f84e8',
  G: 'c8ba6',
  H: '8b2a2',
  I: 'e4446',
  L: '29226',
  M: '9f991',
  N: 'ae8a2',
  O: '69b96',
  P: 'eaa84',
  R: 'ca4a9',
  S: '38e16',
  T: 'f2422',
  U: 'aa268',
  W: '99bd6',
  Y: '9a446',
};
type Mark = [number, number, number, number];
function line(words: string, x: number, y: number, unit: number) {
  const bars: Mark[] = [];
  for (const letter of words) {
    if (letter === ' ') {
      x += 2.6 * unit;
      continue;
    }
    [...alphabet[letter]].forEach((hex, j) => {
      const bits = parseInt(hex, 16).toString(2).padStart(4, '0');
      for (const run of bits.matchAll(/1+/g)) {
        bars.push([x + run.index! * unit, y + j * unit, run[0].length * unit, unit * 1.08]);
      }
    });
    x += unit * 5.5;
  }
  return bars;
}
const heading = line('LORE', 0.325, 0.092, 0.019);
const verse = ['BY MOON OR', 'SUNLIGHT', 'EACH PAGE', 'IS A NEW', 'WORLD'].flatMap((words, j) =>
  line(words, 0.145, 0.31 + j * 0.126, 0.015),
);
type Patch = (x: number, y: number, w: number, h: number, color: string) => void;
export function inscription(patch: Patch, night: boolean) {
  const ink = night ? '#e2bd91' : '#754125';
  const title = night ? '#ffce76' : '#9d3321';
  const gold = night ? '#c58f50' : '#bb7335';
  for (const mark of heading) patch(...mark, title);
  for (const mark of verse) patch(...mark, ink);
  for (const x of [0.21, 0.825]) {
    patch(x - 0.01, 0.1, 0.02, 0.078, gold);
    patch(x - 0.035, 0.126, 0.07, 0.025, title);
  }
  patch(0.145, 0.24, 0.33, 0.012, gold);
  patch(0.555, 0.24, 0.33, 0.012, gold);
  patch(0.49, 0.233, 0.05, 0.025, title);
  patch(0.503, 0.22, 0.024, 0.052, title);
}
