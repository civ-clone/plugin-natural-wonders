// Draws this package's sprites for Civilization's imported set, as its own are drawn: a tile 16 by 16, in flat
//  colours. Original art, drawn here a letter a pixel, MIT licensed with the package; nothing is taken from the game's.
//  Run it with node from anywhere; it writes `art/civ1`.
const fs = require('fs'),
  path = require('path'),
  write = require('./writeSprite');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// The colours, by letter; the second part are the land's.
const P = Object.fromEntries(
  Object.entries({
    k: '#000000',
    d: '#4c4c4c',
    g: '#88888c',
    w: '#e8e8e8',
    b: '#8c5828',
    s: '#c89860',
    r: '#802014',
    B: '#304cb0',
    t: '#00a8a8',
    c: '#0ce0e8',
    y: '#fcfc94',
    G: '#2c7800',
    L: '#60e064',
    p: '#788cfc',
    // the land's
    n: '#202020',
    e: '#343434',
    f: '#606060',
    h: '#a4a4a4',
    H: '#d0d0d0',
    m: '#587020',
    M: '#709030',
    l: '#6cb054',
    o: '#547c18',
    j: '#184400',
    i: '#606cc8',
    O: '#e07820',
    R: '#b04818',
    q: '#5c2010',
    z: '#bcb454',
    P: '#d86088',
    u: '#9048a8',
  }).map(([a, b]) => [a, hex(b)])
);
P['.'] = null;
const out = path.join(__dirname, '..', 'art', 'civ1');
fs.mkdirSync(out, { recursive: true });
const put = (name, rows, w, h = w) =>
  write(path.join(out, name + '.png'), P, rows, w, h);
// Wonders, 16 by 16, over the land.
// Those on the pack's mountains: the land's own greens round the shape, so the mountain drawn under it doesn't show.
const peaks = [
  'mountfuji',
  'mountkailash',
  'mountsinai',
  'kilimanjaro',
  'krakatoa',
  'sripada',
];
const won = (name, rows) =>
  put(
    name,
    peaks.includes(name)
      ? rows.map((r, y) =>
          [...r]
            .map((c, x) =>
              c === '.' &&
              x > 0 &&
              x < 15 &&
              y < 15 &&
              !((x < 2 || x > 13) && y < 2)
                ? 'MMlMoMMMlM'[(x * 7 + y * 3 + ((x * y) % 5)) % 10]
                : c
            )
            .join('')
        )
      : rows,
    16
  );
won('mountfuji', [
  '................',
  '......wHHw......',
  '.....wwwwHh.....',
  '.....wwwwHh.....',
  '....wwwwwHhh....',
  '....wwpwHHph....',
  '...pwpppHBphB...',
  '...ppppppBBBB...',
  '..ppppppiBBBBe..',
  '..pppppiiBBBBe..',
  '.ppppppiiBBBBBe.',
  'lppppiiiiBBBBBeo',
  'llllpiiliBBoBooo',
  'MlllllMMMoMooooo',
  '.MMMllMMMMooooo.',
  '....MMMMMooo....',
]);
won('mountkailash', [
  '................',
  '.......ww.......',
  '......wwwh......',
  '.....wwwwhg.....',
  '....wwwwwhhg....',
  '...wwwhwwhgfd...',
  '...gwwwwwhhgd...',
  '..hhgwhwwgfgfd..',
  '..hgghwwwhfgde..',
  '.hhhgghhwgfdfde.',
  '.hgghgghhgfgdde.',
  'zhhgghggfgfdfden',
  'zzhghhgggfddeenn',
  'mzzgzgggffdemnmm',
  '.mmzzmmgfmmmmmm.',
  '....mmmmmmmm....',
]);
won('krakatoa', [
  '....gghg........',
  '..hhgdggh.......',
  '...hhggghhg.....',
  '.....hggdg......',
  '......Oyg.......',
  '.....nyOyn......',
  '....ffnOnnn.....',
  '....fdnOOnnn....',
  '...ffddnOnnnn...',
  '...fddOnnOnnn...',
  '..ffddnOnOnnnn..',
  '..fdddnOnnOnnn..',
  '.ffdddnnOnOnnnn.',
  'MllMddnnOOnnooom',
  'wMllMMllMMooomww',
  '..wwwwcwwwwcww..',
]);
won('sripada', [
  '................',
  '.......y........',
  '......www.......',
  '......whw.......',
  '.....LGGjj......',
  '.....LGGjj......',
  '....LLGyGjj.....',
  '....LGGGyjj.....',
  '...LLGGyGjjj....',
  '..LLGGGGyGjjj...',
  '..LGGLGyGGjjjj..',
  '.LLGGLGGyjGjjjj.',
  '.LGGLLGyGjjGjjj.',
  'LjGLLGGGyGjjjjjj',
  '.jjLjGjGyjjjjjj.',
  '...jjjjjjjjjj...',
]);
won('kilimanjaro', [
  '................',
  '................',
  '................',
  '.....wwHwwH.....',
  '...wwwwwwHHhh...',
  '..bwwbwwwHbhhr..',
  '..sbbbwbwbbhrrr.',
  '.ssbbbbbbbrrrrr.',
  '.sbbsbbbbrrbrrr.',
  'ssbbsbbbbbrrrrrq',
  'sbbbbsbbbbrrbrrq',
  'zzbbbbbbbbrrrmmm',
  'zMMzzbbMbrmmmmmm',
  'MMzMMMzMMmMmmmm.',
  '.G.MzMMMMmmmG...',
  'GGG.....G..GGG..',
]);
won('uluru', [
  '................',
  '................',
  '................',
  '................',
  '....OOOOOOO.....',
  '..OOOORROOORR...',
  '.OOROORROORRRq..',
  '.ORROORROORRRqq.',
  'OOROOORROORRqRqq',
  'OOROORRROORRqRqq',
  'ORROORROOORRqRqq',
  'RRRRRRRRRRqqqqqq',
  '.zbzzbzzzbzzbzz.',
  '..z.G.zz..zG.z..',
  '................',
  '................',
]);
won('oldfaithful', [
  '....wHww........',
  '..wwwwwHwh......',
  '..HwwwwHhhh.....',
  '...wwwwHhh......',
  '....wwcHh.......',
  '.....wwH........',
  '.....wcH........',
  '......wH........',
  '.....wcH........',
  '.....wcHw.......',
  '...zzwcHzzz.....',
  '..zHHccccHHzh...',
  '.zHcctcttccHhg..',
  '.zzHHccccHHhhg..',
  '..OOzhhhhggOO...',
  '....OO..OOO.....',
]);
won('greatbarrierreef', [
  '................',
  '...cctttcc......',
  '..cPPtOtutcc....',
  '.ctPttttttPtc...',
  '.ctt.ccc.ctPPc..',
  '.cOtc....ctttc..',
  '..ctuc....ctOc..',
  '..ctttc....cttc.',
  '...ctPtc...ctuc.',
  '...ctPPtc..cttc.',
  '....cttOtcctPtc.',
  '.....ctttttPPtc.',
  '......ccutttOc..',
  '........cccccc..',
  '................',
  '................',
]);
won('mountsinai', [
  '................',
  '................',
  '.......ss.......',
  '......szsb......',
  '.....sssbbr.....',
  '....ssbsbbrr....',
  '..s.sbssbrbr.r..',
  '.ssssbsbbrrbrrr.',
  '.sbssbsbbrrbrrq.',
  'ssbssbbsbrbrrrrq',
  'sbbsbbbsbrrbrrqq',
  'sbssbbsbbrrbrqrq',
  'zbsbbbsbrrbrrqqq',
  '.zzzbwwwbrzzbzz.',
  '..zzzwkwzzzz.z..',
  '................',
]);
