// Two scene pixels per tile.
const colors: Record<string, string> = {
  k: '#241829',
  b: '#673020',
  o: '#b45a18',
  y: '#ffdb30',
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
