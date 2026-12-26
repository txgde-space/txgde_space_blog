// Two scene pixels per tile. The rim stays still while the sky moves behind it.
const colors: Record<string, string> = {
  k: '#241829',
  b: '#673020',
  o: '#b45a18',
  g: '#f89d14',
  y: '#ffdb30',
  w: '#fff593',
  a: '#fffde0',
  c: '#55d7ff',
  s: '#229df3',
  d: '#2462c7',
  n: '#171940',
  v: '#2b3376',
  m: '#adc6ff',
  i: '#eff9ff',
  X: '#142959',
  R: '#2448ac',
  r: '#267aff',
  t: '#51bdff',
  h: '#adf4ff',
  L: '#163622',
  f: '#285c24',
  e: '#549229',
  u: '#8cc73d',
  l: '#c9e85d',
  B: '#50222a',
  C: '#813232',
  T: '#a94437',
  P: '#c95a40',
  H: '#eb8159',
  D: '#382026',
  E: '#653729',
  _: '#210f2470',
};

const bezel = [
  '.......kkkkkk.......',
  '.....kkwyyyygkk.....',
  '....kawyggggyygk....',
  '...kawygkkkkoyygk...',
  '..kwyykk::::kkgggk..',
  '..kwgk::::::::kyok..',
  '.kwyk::::::::::kygk.',
  '.kygk::::::::::kgok.',
  '.kyk::::::::::::kyk.',
  'kwyk::::::::::::kygk',
  'kygk::::::::::::kgok',
  'kygk:::::ww:::::kgok',
  'kygk:::::yy:::::kgok',
  'kygk:::::go:::::kgok',
  'kggk::::::::::::kyok',
  'kgok::::::::::::kgok',
  '.kyk::::::::::::kgk.',
  '.kygk::::::::::kyok.',
  '.kgok::::::::::kgok.',
  '..kygk::::::::kgok..',
  '..koygkk::::kkgyok..',
  '...kogyokkkkgygok...',
  '....kogywwyyggok....',
  '.....kkogggookk.....',
  '.......kkkkkk.......',
];
export const clockSize = { w: bezel[0].length * 2, h: bezel.length * 2 };

const poppy = [
  '........XXXX........',
  '......XXthhtX.......',
  '.....XthtttrXXX.....',
  '.....XttrrrrtttX....',
  '....XrrryyRrrtrX....',
  '....XtrRkboRrrRX....',
  '....XrtrRRrrrRX.....',
  '.....XrrrRrrXX......',
  '......XXXRRX........',
  '.........LeL........',
  '.........LuL...LLL..',
  '...LL....LuL.LLluL..',
  '...LulLL.LuLLuuefL..',
  '...LeuuLLLeLueefL...',
  '....LfeuuLefuLfL....',
  '.....LLfeueffLL.....',
  '.......LLfeL........',
  '...BBBBBBLeLBBBBB...',
  '..BHHPPPPLeLPPPTTB..',
  '.BHPBDDEELfLDEDBTCB.',
  '.BHBDEDEDLLLDDEDBCB.',
  '.BHPPPPPPPPPPPTTCCB.',
  '.BPPPTTPTPTTTTCCBCB.',
  '.BCCCTTTTTTTTCCBBBB.',
  '.BTPPTTTTTTTCCCCCBB.',
  '.BPTTTPPTTTTTCCTCBB.',
  '.BPTPTTTTTTTTCCBCBB.',
  '.BPTTTTCTTTTCCCBCBB.',
  '.BTTPTTTTTTCCTCCBBB.',
  '.BTTTTTTCTTCCCCBBBB.',
  '.BCCCCCCCCCCCBBBBBB_',
  '_BBBBBBBBBBBBBBBBB__',
];

function paint(c: CanvasRenderingContext2D, rows: string[]) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      c.fillStyle = colors[row[x]];
      c.fillRect(x * 2, y * 2, 2, 2);
    }
  });
}

export function drawPoppy(c: CanvasRenderingContext2D) {
  paint(c, poppy);
}

export function drawClock(c: CanvasRenderingContext2D, minute: number) {
  // Clockwise, with sunrise on the left and solar noon at the top.
  const angle = (minute / 720 - 1) * Math.PI;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  // Move square lights on an ellipse without stretching their pixels.
  const left = Math.round(8 + 4 * sin),
    top = Math.round(10.5 - 6 * cos);
  const sun = ['wwww', 'waaw', 'waaw', 'wyyw'];
  const moon = ['miii', 'iimm', 'iiim', 'mimi'];
  const sky = (x: number, y: number) => {
    const disc = sun[y - top]?.[x - left] ?? moon[y - (21 - top)]?.[x - (16 - left)];
    if (disc) return disc;
    const u = x - 9.5,
      v = (y - 12) * (4 / 6);
    const height = u * sin - v * cos;
    const east = u * cos + v * sin;
    if (height >= 0) return height < 1 ? 'c' : height < 4 ? 's' : 'd';
    if (Math.round(height) === -3 && Math.abs(Math.round(east)) === 4) return 'm';
    return height > -1.2 ? 'v' : 'n';
  };
  paint(
    c,
    bezel.map((row, y) => row.replace(/:/g, (_, x) => sky(x, y))),
  );
}
