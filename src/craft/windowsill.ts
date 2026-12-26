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
  X: '#561728',
  R: '#ac1624',
  r: '#ee2825',
  t: '#ff5841',
  h: '#ff9477',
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
  '...kkawyggggyygkk...',
  '..kawygkkkkkkoyygk..',
  '..kwykk::::::kkggk..',
  '.kwyk::::::::::kygk.',
  '.kygk::::::::::kgok.',
  'kwyk::::::::::::kygk',
  'kygk::::::::::::kgok',
  'kygk:::::yy:::::kgok',
  'kygk:::::go:::::kgok',
  'kggk::::::::::::kyok',
  'kgok::::::::::::kgok',
  '.kygk::::::::::kyok.',
  '.kgok::::::::::kgok.',
  '..kygkk::::::kkgok..',
  '..kogyokkkkkkgygok..',
  '...kkogywwyyggokk...',
  '.....kkogggookk.....',
  '.......kkkkkk.......',
];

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
  const dx = Math.round(4 * sin),
    dy = -Math.round(4 * cos);
  const sun = ['wwww', 'waaw', 'waaw', 'wyyw'];
  const moon = ['miii', 'iimm', 'iiim', 'mimi'];
  const sky = (x: number, y: number) => {
    const disc = sun[y - dy + 2]?.[x - dx + 2] ?? moon[y + dy + 2]?.[x + dx + 2];
    if (disc) return disc;
    const height = (x + 0.5) * sin - (y + 0.5) * cos;
    const east = (x + 0.5) * cos + (y + 0.5) * sin;
    if (height >= 0) return height < 1 ? 'c' : height < 4 ? 's' : 'd';
    if (Math.round(height) === -3 && Math.abs(Math.round(east)) === 4) return 'm';
    return height > -1.2 ? 'v' : 'n';
  };
  paint(
    c,
    bezel.map((row, y) => row.replace(/:/g, (_, x) => sky(x - 10, y - 10))),
  );
}
