// The checks `run.js` makes of natural wonders in web-renderer, each scenario of `play.ts` a game of its own.
//
// NW_FULL=1 also plays a game to its end (its turn limit, or a win): an hour or more of one core.

const createTopology = require('@civ-clone/core-world/topologies').default;
const fs = require('fs');
const path = require('path');
const {
  FIRST_FINDER_GOLD,
  LATER_FINDER_GOLD,
} = require('../packages/natural-wonders/numbers');

// What each of the add-on's wonders gives a square, by yield: its base package's `yields`.
const WONDER_YIELDS = Object.fromEntries(
    [
      ['MountFuji', 'mountfuji'],
      ['GreatBarrierReef', 'greatbarrierreef'],
      ['OldFaithful', 'oldfaithful'],
      ['Uluru', 'uluru'],
      ['Krakatoa', 'krakatoa'],
      ['Kilimanjaro', 'kilimanjaro'],
    ].map(([wonder, name]) => [
      wonder,
      require(`../packages/base-natural-wonder-${name}`).yields.map(
        ([Yield, value]) => [Yield.name, value]
      ),
    ])
  ),
  FAITH_WONDERS = [
    'MountSinai',
    'MountKailash',
    'SriPada',
    'MountFuji',
    'Uluru',
  ],
  CORE = [
    'GreatBarrierReef',
    'Kilimanjaro',
    'Krakatoa',
    'MountFuji',
    'OldFaithful',
    'Uluru',
  ],
  RELIGION = ['MountKailash', 'MountSinai', 'SriPada'];

// Every map of the Earth a game can be played on, by its key (`earthKey`), and how to ask for it.
const EARTHS = [
  ...['80x50', '104x65', '128x80'].map((size) => [
    'square',
    'earth',
    size,
    'civ1',
  ]),
  ...['earth', 'earth-civ5'].flatMap((generator) =>
    ['56x36', '66x42', '80x52', '104x64', '128x80'].map((size) => [
      'hex-odd-r',
      generator,
      size,
      'civ1',
    ])
  ),
  ...['40x50', '50x80', '75x120'].map((size) => [
    'staggered-iso',
    'earth',
    size,
    'civ2',
  ]),
].map(([topology, generator, size, set]) => {
  const [width, height] = size.split('x');

  return {
    key: topology === 'square' ? size : `${topology}/${generator}/${size}`,
    env: {
      NW_SET: set,
      NW_EARTH: generator,
      NW_TOPOLOGY: topology,
      NW_WIDTH: width,
      NW_HEIGHT: height,
    },
  };
});

// The starts on a map of the Earth (`play.ts`'s `map`) of the civilizations the game can seat.
const seatableStarts = (map) =>
  map.starts.filter(({ civilization }) =>
    map.civilizations.includes(civilization)
  );

// A wonder on a map of the Earth that's on, or beside, the start of a civilization the game can seat or a start tile
//  the rules answer, or `['no starts']` where it can seat none of those the map has.
const besideStarts = (map) => {
  const topology = createTopology(map.topology, map.width, map.height),
    starts = seatableStarts(map);

  if (starts.length === 0) {
    return ['no starts'];
  }

  return map.wonders
    .filter(({ x, y }) =>
      [...starts, ...map.startSquares].some(
        (start) => topology.distance(start.x, start.y, x, y) < 2
      )
    )
    .map(({ wonder }) => wonder);
};

// The starts of civilizations the game can seat on a map of the Earth that the rules don't answer as start tiles
//  (`EarthStartSquares`), or `['none answered']` where they answer none: so with a set's Earth package not loaded,
//  a wonder beside a start isn't left to chance.
const unansweredStarts = (map) =>
  map.startSquares.length === 0
    ? ['none answered']
    : seatableStarts(map)
        .filter(
          ({ x, y }) =>
            !map.startSquares.some((square) => square.x === x && square.y === y)
        )
        .map(({ civilization, x, y }) => `${civilization} ${x},${y}`);

// What's wrong with the notices of discoveries a game's page was sent: they're those of one player's discoveries, as
//  the rules told of them, each once, with the bonus it brought (none for a discovery that brought nothing). The
//  page's player isn't in the report, so any seated player whose discoveries match will do: with no notices, one of
//  the seats must have discovered nothing that brought something.
const noticeProblems = (notices, told, seats) => {
  const sent = notices.map(({ key, wonder, gold }) =>
      [key, wonder, gold].filter((part) => part !== undefined).join(' ')
    ),
    brought = told.filter(
      ({ bonus, gold }) => bonus === 'happiness' || gold > 0
    ),
    players = [...new Set(brought.map(({ player }) => player))],
    expectedOf = (player) =>
      brought
        .filter((discovery) => discovery.player === player)
        .map(({ wonder, bonus, first, gold }) =>
          bonus === 'happiness'
            ? `NaturalWonder.discovered.happiness ${wonder}`
            : `NaturalWonder.discovered.${
                first ? 'first' : 'later'
              } ${wonder} ${gold}`
        );

  return (sent.length === 0 && players.length < seats) ||
    players.some(
      (player) => JSON.stringify(expectedOf(player)) === JSON.stringify(sent)
    )
    ? []
    : [{ sent, told }];
};

// What's wrong with a game's Civilopedia entries of natural wonders: a page on discovering them, linked to every wonder
//  in the game, which says the happiness; and a page for each wonder, under its own kind, linked back, which says what
//  its square gives, and not the happiness, which isn't each wonder's.
const civilopediaProblems = (report) => {
  const wonders = report.present.classes,
    concept = report.civilopedia.find(
      ({ key }) => key === 'NaturalWonderDiscovery'
    ),
    problems = [];

  if (
    concept === undefined ||
    concept.kind !== 'concept' ||
    JSON.stringify(concept.links) !== JSON.stringify(wonders) ||
    !concept.effects.includes('happy')
  ) {
    problems.push({ concept });
  }

  wonders.forEach((wonder) => {
    const entry = report.civilopedia.find(({ key }) => key === wonder);

    if (
      entry === undefined ||
      entry.kind !== 'naturalWonder' ||
      JSON.stringify(entry.links) !== '["NaturalWonderDiscovery"]' ||
      !entry.effects.includes('terrain_yield') ||
      entry.effects.includes('happy')
    ) {
      problems.push({ wonder, entry });
    }
  });

  return problems;
};

const placed = (wonders) =>
  wonders.map(({ wonder, x, y }) => `${wonder} ${x},${y}`).sort();

// What's wrong with a game's discoveries: a barbarian's, a second of the same wonder by the same player, a wonder
//  with other than one first finder, a later finder before the first, a discovery told otherwise than it is held, or
//  a bonus other than Dom's rule gives: happiness for a player's first first discovery, then 250 gold for being first
//  again and 100 for being later. `had` is who had their happiness before `told` began (as a save was loaded).
const discoveryProblems = (report, told = report.discoveriesTold, had = []) => {
  const problems = [],
    { discoveries } = report,
    seen = new Set();

  discoveries.forEach(({ wonder, player, barbarian }) => {
    if (barbarian) {
      problems.push(`${player}, a barbarian, discovered ${wonder}`);
    }

    if (seen.has(`${wonder} ${player}`)) {
      problems.push(`${player} discovered ${wonder} twice`);
    }

    seen.add(`${wonder} ${player}`);
  });

  [...new Set(discoveries.map(({ wonder }) => wonder))].forEach((wonder) => {
    const of = discoveries.filter((discovery) => discovery.wonder === wonder),
      firsts = of.filter(({ first }) => first);

    if (firsts.length !== 1) {
      problems.push(`${wonder} has ${firsts.length} first finders`);
    } else if (of.some(({ turn }) => turn < firsts[0].turn)) {
      problems.push(`${wonder} was found before its first finder found it`);
    }
  });

  const happy = new Set(had);

  told.forEach(({ wonder, player, first, bonus, gold }) => {
    const held = discoveries.find(
      (discovery) => discovery.wonder === wonder && discovery.player === player
    );

    if (held === undefined || held.first !== first) {
      problems.push(
        `${player}'s discovery of ${wonder} was told but isn't held as told`
      );
    }

    const expected =
      first && !happy.has(player)
        ? 'happiness'
        : `${first ? FIRST_FINDER_GOLD : LATER_FINDER_GOLD} gold`;

    if (first) {
      happy.add(player);
    }

    if ((bonus === 'happiness' ? 'happiness' : `${gold} gold`) !== expected) {
      problems.push(
        `${player} gained ${
          bonus === 'happiness' ? 'happiness' : `${gold} gold`
        } for ${wonder}, not ${expected}`
      );
    }
  });

  // Each player first to discover a wonder has had their happiness, once, and every city of theirs has it.
  const firstFinders = [
    ...new Set(
      discoveries.filter(({ first }) => first).map(({ player }) => player)
    ),
  ].sort();

  if (report.happiness !== undefined) {
    const bonused = report.happiness.map(({ player }) => player).sort();

    if (JSON.stringify(bonused) !== JSON.stringify(firstFinders)) {
      problems.push(
        `happiness for ${bonused}, but first finders ${firstFinders}`
      );
    }

    report.happiness
      .filter(({ citiesWithout }) => citiesWithout > 0)
      .forEach(({ player, citiesWithout }) =>
        problems.push(`${citiesWithout} of ${player}'s cities aren't happier`)
      );
  }

  return problems;
};

// Squares of a wonder anything else was on, as the world began: a special resource, a river.
const crowded = (wonders) =>
  wonders
    .filter(({ others }) => others.length > 0)
    .map(({ wonder, others }) => `${wonder}: ${others}`);

// A happiness bonus as saved: not how many cities have it now.
const withoutCities = ({ player, wonder, turn }) => ({ player, wonder, turn });

const trespassOf = ({ trespass }) => [
  ...trespass.atStart,
  ...trespass.units,
  ...trespass.cities,
];

module.exports = (play, directory, packagesCheck) => {
  const file = (name) => path.join(directory, `${name}.json`),
    full = process.env.NW_FULL === '1';

  process.stdout.write('playing: unticked, ticked, saved and loaded…\n');

  const plain = play('plain', file('plain'), { NW_TURNS: '20' }),
    ticked = play('ticked', file('ticked'), { NW_SEED: '1' }),
    loaded = play('load', file('ticked')),
    missing = play('load-missing', file('ticked')),
    loadedPlain = play('load', file('plain')),
    missingPlain = play('load-missing', file('plain'));

  process.stdout.write('playing: both add-ons on the Earth…\n');

  // Both add-ons, on Civilization's Earth.
  const both = play('ticked', file('both'), {
    NW_ADDONS: 'natural-wonders,religion',
    NW_EARTH: 'earth',
    NW_WIDTH: '80',
    NW_HEIGHT: '50',
    NW_TURNS: '30',
    NW_SEED: '2',
  });

  process.stdout.write('playing: the other Earths…\n');

  // Each Earth's map with natural wonders alone, played a few turns: wonders, and none of Religion's.
  const earths = EARTHS.filter(({ key }) => key !== '80x50').map(
    ({ key, env }) => [
      key,
      play('ticked', file(key.replace(/\//g, '-')), { ...env, NW_TURNS: '2' }),
    ]
  );

  // And each with both add-ons, as it began: the wonders' squares, and everyone's start.
  const earthMaps = EARTHS.map(({ key, env }) => {
    const written = file(`map-${key.replace(/\//g, '-')}`);

    play('map', written, { ...env, NW_ADDONS: 'natural-wonders,religion' });

    return [key, JSON.parse(fs.readFileSync(written, 'utf8'))];
  });

  process.stdout.write('playing: every other set it is offered for…\n');

  const otherSets = plain.offeredFor
    .filter((set) => set !== ticked.set)
    .map((set) => [
      set,
      play('ticked', file(set), { NW_SET: set, NW_TURNS: '60', NW_SEED: '3' }),
    ]);

  process.stdout.write('playing: cities beside wonders…\n');

  // Each player founds their first city beside a wonder, so that a city has one to work.
  const settledGame = play('ticked', file('settled'), {
    NW_SETTLE: '1',
    NW_TURNS: '40',
    NW_SEED: '5',
  });

  process.stdout.write('playing: cities working Mount Kailash or Sri Pada…\n');

  // With Religion, in Civilization and Civilization II, a city founded beside Mount Kailash or Sri Pada: what working
  //  its square adds. The first seed that places one of them and a city beside it.
  const luxuryGames = ['civ1', 'civ2'].map((set) => {
    for (let seed = 1; seed <= 8; seed++) {
      const report = play('ticked', file(`luxuries-${set}-${seed}`), {
        NW_SET: set,
        NW_ADDONS: 'natural-wonders,religion',
        NW_SETTLE: '1',
        NW_SETTLE_BY: 'MountKailash,SriPada',
        NW_TURNS: '3',
        NW_SEED: String(seed),
      });

      if (report.workingWonders.length > 0) {
        return [set, report];
      }
    }

    return [set, null];
  });

  let fullGame = null;

  if (full) {
    process.stdout.write('playing: a game to its end…\n');

    fullGame = play('ticked', file('full'), {
      NW_ADDONS: 'natural-wonders,religion',
      NW_TURNS: 'end',
      NW_SEED: '4',
    });
  }

  const games = [
      ticked,
      both,
      settledGame,
      ...earths.map(([, report]) => report),
      ...otherSets.map(([, report]) => report),
      ...luxuryGames.map(([, report]) => report).filter(Boolean),
    ],
    NOTHING = { classes: [], rules: 0 };

  const checks = [
    ['the add-on is offered', plain.offered.includes('natural-wonders'), true],
    ['unticked, a game has nothing of it', plain.present, NOTHING],
    [
      'and saves nothing of it',
      // Other add-ons on by default (Civilizations) may be named: only this one mustn't be.
      [
        (plain.addOns ?? []).includes('natural-wonders'),
        plain.inManifest,
        plain.saved,
      ],
      [false, null, []],
    ],
    [
      'ticked alone, its six wonders are in the game, and not Religion’s',
      ticked.present.classes,
      CORE,
    ],
    [
      'and a world is given between 2 and 7 of them, as its land has room',
      ticked.atStart.wonders.length >= 2 && ticked.atStart.wonders.length <= 7,
      true,
    ],
    [
      'with no faith',
      [
        ticked.faithRules,
        Object.values(ticked.atStart.yields).some(
          (yields) => 'Faith' in yields
        ),
      ],
      [0, false],
    ],
    [
      'each square gives at least the wonder’s yields',
      Object.entries(ticked.atStart.yields)
        .filter(([wonder, yields]) =>
          WONDER_YIELDS[wonder].some(
            ([name, value]) => (yields[name] ?? 0) < value
          )
        )
        .map(([wonder, yields]) => `${wonder}: ${JSON.stringify(yields)}`),
      [],
    ],
    [
      'and they stay where they are, as they are',
      ticked.atEnd,
      ticked.atStart.wonders,
    ],
    [
      // Civilization's patterned special resources are placed once the world is built, after the wonders: until
      //  they're placed in `Shaped`, one can land on a wonder's square.
      'nothing else is on a wonder’s square',
      games.flatMap((report) => crowded(report.atStart.wonders)),
      [],
    ],
    [
      // The engine's seams (a unit's entry, a player's start) aren't published yet: until they are, this fails.
      'no player starts on a wonder, and no unit or city is ever on one',
      games.flatMap(trespassOf),
      [],
    ],
    [
      'no tile improvement, pollution included, is on a wonder’s square at the start or the end',
      games.flatMap((report) =>
        [...report.atStart.wonders, ...report.atEnd]
          .filter(({ improvements }) => improvements.length > 0)
          .map(({ wonder, improvements }) => `${wonder}: ${improvements}`)
      ),
      [],
    ],
    [
      'a city founded beside a wonder has its square to work, and works it',
      [
        settledGame.settled.length > 0,
        settledGame.inReachTurns > 0,
        settledGame.workedTurns > 0,
      ],
      [true, true, true],
    ],
    ...luxuryGames.map(([set, report]) => [
      `on ${set}, a city working Mount Kailash or Sri Pada gets 4 more Luxuries, and 2 more happy citizens from them`,
      report === null
        ? 'no city beside either'
        : report.workingWonders.filter(
            ({ luxuries, luxuryHappiness }) =>
              luxuries !== 4 || luxuryHappiness !== 2
          ),
      [],
    ]),
    [
      'players discover wonders: a first finder’s cities are happier, and other discoveries bring gold',
      [
        ticked.discoveries.length > 0,
        ticked.discoveriesTold.length === ticked.discoveries.length,
        games.some(({ happiness }) => happiness.length > 0),
        games.some(({ discoveriesTold }) =>
          discoveriesTold.some(({ bonus }) => bonus === 'gold')
        ),
      ],
      [true, true, true, true],
    ],
    [
      'each wonder is discovered once by each player, first by one, never by the barbarians; each told as held, with its bonus: happiness once a player, for their first first find, in all their cities, gold for the rest',
      games.flatMap((report) => discoveryProblems(report)),
      [],
    ],
    [
      'its save names the add-on and holds the discoveries',
      [ticked.addOns, ticked.inManifest !== null, [...ticked.saved].sort()],
      [
        ['natural-wonders'],
        true,
        [
          'core-natural-wonder:discoveries',
          ...(ticked.happiness.length > 0
            ? ['natural-wonders:happiness-bonuses']
            : []),
        ].sort(),
      ],
    ],
    ['a save made with it loads with it', loaded.failure, null],
    [
      'with its wonders, their yields, the discoveries and who has had their happiness as they were',
      [
        placed(loaded.atLoad),
        loaded.yieldsAtLoad,
        loaded.discoveriesAtLoad,
        loaded.happinessAtLoad.map(withoutCities),
      ],
      [
        placed(ticked.atEnd),
        ticked.yieldsAtEnd,
        ticked.discoveries,
        ticked.happiness.map(withoutCities),
      ],
    ],
    [
      'and plays on for five turns: the same wonders, nobody discovering one twice or having happiness twice, and nothing told again',
      [
        loaded.playedOn,
        loaded.discoveredOnMap,
        placed(loaded.later),
        loaded.discoveries.slice(0, ticked.discoveries.length),
        discoveryProblems(
          loaded,
          loaded.discoveriesTold,
          ticked.happiness.map(({ player }) => player)
        ),
        loaded.happiness.slice(0, ticked.happiness.length).map(withoutCities),
        loaded.discoveriesTold.filter(({ wonder, player }) =>
          ticked.discoveries.some(
            (discovery) =>
              discovery.wonder === wonder && discovery.player === player
          )
        ),
      ],
      [
        true,
        true,
        placed(ticked.atEnd),
        ticked.discoveries,
        [],
        ticked.happiness.map(withoutCities),
        [],
      ],
    ],
    [
      'a save made with it is refused without it',
      typeof missing.failure === 'string',
      true,
    ],
    [
      'a save made without it is unaffected, with it installed or not',
      [loadedPlain.failure, loadedPlain.present, missingPlain.failure],
      [null, NOTHING, null],
    ],
    [
      'with Religion too, its three wonders are in the game, with faith',
      [
        both.present.classes,
        both.faithRules > 0,
        both.also.includes('@civ-clone/natural-wonders-religion'),
      ],
      [[...CORE, ...RELIGION].sort(), true, true],
    ],
    [
      'Religion’s wonders give faith, and Mount Fuji’s and Uluru’s faith is added, where they are placed',
      [
        Object.keys(both.atStart.yields).some((wonder) =>
          FAITH_WONDERS.includes(wonder)
        ),
        Object.entries(both.atStart.yields)
          .filter(
            ([wonder, yields]) =>
              FAITH_WONDERS.includes(wonder) && !((yields.Faith ?? 0) > 0)
          )
          .map(([wonder]) => wonder),
      ],
      [true, []],
    ],
    ...earths.map(([key, report]) => [
      `on the Earth ${key}, wonders are placed, and none of Religion’s`,
      [
        report.atStart.wonders.length > 0,
        report.atStart.wonders.filter(({ wonder }) =>
          RELIGION.includes(wonder)
        ),
      ],
      [true, []],
    ]),
    [
      // Each wonder within `REAL_PLACE_REACH` steps (core-natural-wonder's) of the square the map has its real place
      //  at: placed at random instead, or with the engine's rules not found, a wonder would be anywhere.
      'with Religion too, on every map of the Earth, each wonder is at its real place, give or take 3 steps',
      earthMaps
        .map(([key, map]) => [
          key,
          map.realPlaces.filter(({ steps }) => steps === null || steps > 3),
        ])
        .filter(([, far]) => far.length > 0),
      [],
    ],
    [
      // The Earth's start tiles come from each set's Earth (`natural-wonders-civ1-earth`, `natural-wonders-civ2-earth`).
      'with Religion too, on every map of the Earth, the rules answer every start the game can seat',
      earthMaps
        .map(([key, map]) => [key, unansweredStarts(map)])
        .filter(([, unanswered]) => unanswered.length > 0),
      [],
    ],
    [
      'with Religion too, on every map of the Earth, wonders are placed, none on or beside a start',
      earthMaps
        .map(([key, map]) => [key, map.wonders.length, besideStarts(map)])
        .filter(([, count, beside]) => count === 0 || beside.length > 0),
      [],
    ],
    [
      'it is offered for other sets too, and they are played',
      otherSets.length > 0,
      true,
    ],
    ...otherSets.map(([set, report]) => [
      `on ${set} too, wonders are placed and kept, with no worker errors`,
      [report.atStart.wonders.length > 0, report.atEnd, report.workerErrors],
      [true, report.atStart.wonders, []],
    ]),
    [
      'the game names its UI package, and Religion’s beside it when both are ticked',
      [ticked.uiPackages ?? [], (both.uiPackages ?? []).sort()],
      [
        ['@civ-clone/ui-natural-wonders'],
        ['@civ-clone/ui-natural-wonders', '@civ-clone/ui-religion'],
      ],
    ],
    [
      'its player is told of each discovery, naming the bonus it brought',
      [
        games.some(({ wonderNotices }) => wonderNotices.length > 0),
        games.flatMap(({ wonderNotices, discoveriesTold, seats }) =>
          noticeProblems(wonderNotices, discoveriesTold, seats)
        ),
      ],
      [true, []],
    ],
    ...[
      ['natural wonders alone', ticked],
      ['with Religion too', both],
    ].map(([name, report]) => [
      `${name}, the Civilopedia has a page for each wonder in the game, linked to discovering them, which says its happiness`,
      civilopediaProblems(report),
      [],
    ]),
    [
      'whose imports of the renderer are of what it exports, as peers',
      /^PASS packages/m.test(packagesCheck) ||
        packagesCheck.trim().split('\n').slice(-12).join('\n'),
      true,
    ],
    [
      'no worker errors',
      [plain, ...games, loaded].flatMap(({ workerErrors }) => workerErrors),
      [],
    ],
    [
      'no computer player’s unit fails to act or uses up its turn',
      [...games, loaded].flatMap(({ aiFailures }) => aiFailures),
      [],
    ],
    ...(fullGame === null
      ? []
      : [
          [
            `a game played to its end (turn ${fullGame.turnsPlayed}) keeps its wonders, with no errors`,
            [
              fullGame.gameOver,
              fullGame.atEnd,
              fullGame.workerErrors,
              discoveryProblems(fullGame),
              trespassOf(fullGame),
            ],
            [true, fullGame.atStart.wonders, [], [], []],
          ],
        ]),
  ];

  let failed = 0;

  checks.forEach(([label, actual, expected]) => {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);

    failed += ok ? 0 : 1;

    process.stdout.write(
      `${ok ? '  ok  ' : '  FAIL'} ${label}${
        ok
          ? ''
          : `: ${JSON.stringify(actual)} (expected ${JSON.stringify(expected)})`
      }\n`
    );
  });

  process.stdout.write(
    `\ndiscoveries by game: ${games
      .map(
        (report) =>
          `${report.set}${
            report.world.generator ? ` ${report.world.generator}` : ''
          } ${report.discoveries.length}`
      )
      .join(', ')}\n`
  );

  process.stdout.write(
    `\n${failed === 0 ? 'PASS' : 'FAIL'} natural wonders in web-renderer (${
      checks.length - failed
    }/${checks.length}; ${games.length} games; ${games.reduce(
      (count, report) => count + report.discoveries.length,
      0
    )} discoveries)\n`
  );

  process.exitCode = failed === 0 ? 0 : 1;
};
