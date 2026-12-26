// The full icon includes a transparent column on each side. On the sill the
// outermost gold steps are half a pixel tall, as in the supplied image.
export const clockInk: Record<string, string> = {
  B: '#af600d',
  K: '#702502',
  O: '#ce8007',
  G: '#efad10',
  Y: '#ffdf36',
  U: '#ffe42d',
  W: '#fff36a',
  A: '#fffac0',
  S: '#4156b8',
  D: '#314190',
  N: '#172051',
  H: '#100d18',
  M: '#d8edff',
  I: '#90b2ed',
};

const frame = [
  '......BBBB......',
  '....BBYYYYBB....',
  '...BYWY::YWYB...',
  '..BYW::::::WYB..',
  '..BY::::::::YB..',
  '.BY::::::::::YK.',
  '.BY::::::::::YK.',
  '.BY::::AA::::YK.',
  '.KWHHHHAAHHHHWK.',
  '.KGYGGYWWYGGYGK.',
  '.KGYYYYWWYYYYGK.',
  '..KYWWYYYYGGGK..',
  '..KOYYWWYYGGOK..',
  '...KOGGGGOOOK...',
  '....KKGOOOKK....',
  '......KKKK......',
];

export const clockSize = { w: 28, h: 30 };

// Rotate the sky behind the fixed horizon and the raised gold lip.
export function clockRows(minute: number) {
  const angle = (minute / 720 - 1) * Math.PI;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const sky = (x: number, y: number) => {
    const height = (x - 7.5) * sin + (8 - y) * cos;
    const side = Math.abs((x - 7.5) * cos - (8 - y) * sin);
    const distance = Math.abs(Math.abs(height) - 3.5);
    if (side < 2 && distance < 2 && side + distance < 3) {
      if (height > 0) return 'U';
      return side < 0.8 && distance > 0.8 ? 'I' : 'M';
    }
    if (height >= 0) return y === 7 && x >= 5 && x < 11 ? 'D' : 'S';
    return y === 4 && (x === 5 || x === 10) ? 'I' : 'N';
  };
  return frame.map((row, y) => row.replace(/:/g, (_, x) => sky(x, y)));
}

export function drawClock(c: CanvasRenderingContext2D, minute: number) {
  clockRows(minute).forEach((row, y) => {
    for (let x = 1; x < 15; x++) {
      if (row[x] === '.') continue;
      c.fillStyle = clockInk[row[x]];
      c.fillRect((x - 1) * 2, y * 2 - 1, 2, 2);
    }
  });
}
