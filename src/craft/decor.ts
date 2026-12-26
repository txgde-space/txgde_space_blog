type Ctx = CanvasRenderingContext2D;
function tiles(c: Ctx, x: number, y: number, rows: string[], colors: string[], unit = 1) {
  rows.forEach((line, j) => {
    for (let i = 0; i < line.length; i++) {
      const key = line[i];
      if (key === '.') continue;
      c.fillStyle = colors[Number(key)];
      c.fillRect(x + i * unit, y + j * unit, unit, unit);
    }
  });
}

// Each strand grows from a continuous mat over the beam. Cache the mat with the strands so
// parallax cannot separate the stem from the block where it begins.
export function canopy(c: Ctx, night: boolean) {
  const greens = night
    ? ['#111829', '#172a32', '#23463f', '#426449', '#819752']
    : ['#1b2021', '#233522', '#385429', '#658631', '#a2b84d'];
  const leaf = ['.33.', '3442', '2321', '.21.'];
  const moss = ['.34432243.', '3423323332', '2223232121', '1122211211', '..11..1...'];
  let seed = 415;
  const pick = (n: number) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  for (const [x, lengths] of [
    [-16, [58, 103, 48, 32]],
    [144, [32, 46, 65, 41]],
    [411, [38, 59, 95, 68, 47]],
    [606, [42, 56, 108, 75]],
  ] as const) {
    c.fillStyle = greens[1];
    c.fillRect(x, -65, 16 * lengths.length, 76);
    for (let y = -64; y <= 8; y += 6)
      for (let col = 0; col < lengths.length; col++)
        tiles(c, x + col * 16, y - pick(3), moss, greens, 2);
    lengths.forEach((end, col) => {
      const base = x + col * 16 + 6;
      let stem = base;
      for (let y = 11; y < end; y += 8) {
        const shift = 2 * (pick(3) - 1);
        c.fillStyle = greens[0];
        c.fillRect(stem - 1, y - 1, 5, 10);
        c.fillStyle = greens[2];
        c.fillRect(stem, y, 2, 9);
        c.fillRect(Math.min(stem, stem + shift), y + 6, Math.abs(shift) + 3, 3);
        const side = (col + (y - 11) / 8) % 2 ? 1 : -1;
        if (y < end - 3) tiles(c, stem + (side === 1 ? 1 : -6), y - 1, leaf, greens, 2);
        if (pick(7) === 0 && y > 20)
          tiles(
            c,
            stem + (side === 1 ? -5 : 2),
            y + 1,
            ['.2.', '431', '321', '.1.'],
            ['#4f291f', '#884121', '#e47921', '#ffc64e', '#fff7bc'],
            2,
          );
        stem += shift;
      }
      tiles(c, stem - 2, end - 1, ['.32', '321', '21.'], greens, 2);
    });
  }
}

// A warm, faceted light block in a bronze wall bracket.
export function wallLight(c: Ctx, x: number, y: number, night: boolean) {
  const metal = ['#231323', '#482328', '#78412b', '#b56b32', '#ffa448', '#ffd968', '#ffef98', '#fffbd4'];
  c.save();
  c.translate(x - 18, y - 18);
  c.fillStyle = '#140a1875';
  c.fillRect(-3, 3, 42, 38);
  tiles(
    c,
    0,
    0,
    [
      '..00000000000000..',
      '.0133333333333310.',
      '010110000000011010',
      '021355444545532120',
      '023567644667765320',
      '023577645676655320',
      '023665435665446320',
      '023544454444565320',
      '023454667765675320',
      '023665677765775320',
      '023775456645665320',
      '023665344435445320',
      '023544567654675320',
      '023455675545665320',
      '021344544434432120',
      '010110000000011010',
      '.0122222222222210.',
      '..00000000000000..',
    ],
    metal,
    2,
  );
  for (const u of [2, 30])
    for (const v of [4, 28]) {
      c.fillStyle = '#482228';
      c.fillRect(u, v, 4, 4);
      c.fillStyle = '#f5b258';
      c.fillRect(u, v, 2, 2);
    }
  if (!night) {
    c.fillStyle = '#69372450';
    c.fillRect(6, 6, 24, 24);
  }
  c.restore();
}

// A small mineral specimen occupies the empty left corner when no player is configured.
export function crystal(c: Ctx, night: boolean) {
  c.fillStyle = '#32172588';
  c.fillRect(89, 292, 62, 7);
  c.fillRect(95, 299, 53, 2);
  const colors = ['#21162a', '#3c2442', '#59406e', '#7950ab', '#ad78df', '#e5b6ff', '#fff2ff'];
  tiles(
    c,
    90,
    253,
    [
      '...........0................',
      '..........050...............',
      '.........05640..............',
      '........0544430.............',
      '........0454430.............',
      '........0454430.....00......',
      '...000..0454430...0540......',
      '...054000454430..054430.....',
      '...055430454430.0544330.....',
      '....054430544300544330......',
      '....04544305430544330.......',
      '.....044430443044330..000...',
      '.....03443043304330.05440...',
      '......034430335330054430....',
      '...00003443034330544330.....',
      '..0223103330232303433000....',
      '.032423112222221233322310...',
      '.021222312133123222123110...',
      '..01211211221212111121110...',
      '..0112111111112111211100....',
      '....000000000000000000......',
    ],
    colors,
    2,
  );
  if (night) {
    c.fillStyle = '#e4d1ff';
    c.fillRect(117, 265, 6, 2);
    c.fillRect(119, 263, 2, 6);
  }
}
