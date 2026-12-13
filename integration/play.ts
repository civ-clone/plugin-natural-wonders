// One game, as a worker plays it, for `run.js`: a set with natural wonders installed, through the worker's own
//  receivers as the page drives them. Each scenario is a process of its own, as each game is a worker: plugins can't be
//  unloaded.
//
//   plain <file>         the add-on installed and not ticked: play, save
//   ticked <file>        ticked (with NW_ADDONS's add-ons): play, save
//   load <file>          load <file>, play on, report
//   load-missing <file>  load <file> in a worker that doesn't have the add-on
//   map <file>           ticked, as `ticked`, and write the world as it began to <file>: each square's terrain and
//                        features, and every start square the Earth has (`tools/earthSquares.js` reads it)
//
// NW_SET names the set (the default's otherwise), NW_ADDONS the add-ons ticked (`natural-wonders` otherwise, comma
//  separated), NW_TURNS how long to play (`end` to the game's end), NW_SEED the game's seed, NW_EARTH the Earth to
//  play on (`earth` or `earth-civ5`), with NW_TOPOLOGY, NW_WIDTH and NW_HEIGHT its grid and size.
import { readFileSync, writeFileSync } from 'fs';
import Game from '@civ-clone/ui-worker-client/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import SimpleAIClient from '@civ-clone/simple-ai-client/SimpleAIClient';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { findEarthMap, startTileOn } from '@civ-clone/civ2-earth-generator';
import { instance as earthStartTiles } from '@civ-clone/civ1-earth-generator/EarthStartTileRegistry';
import { earthStartTiles as worldCivilizationsStarts } from '@civ-clone/civ1-world-civilizations/EarthStartTiles';
import { naturalWonderDiscoveries } from '@civ-clone/core-natural-wonder/Discovery';
import { candidatesOf } from '@civ-clone/core-natural-wonder/Candidates';
import realPlaces from '@civ-clone/core-natural-wonder/lib/realPlaces';
import { DISCOVERED_EVENT } from '@civ-clone/natural-wonders/registerDiscovery';
import { happinessBonuses } from '@civ-clone/natural-wonders/HappinessBonus';

const [scenario, file] = process.argv.slice(2) as [string, string],
  // `end`: to the game's own end, its turn limit or a win.
  TURNS =
    process.env.NW_TURNS === 'end'
      ? Infinity
      : Number(process.env.NW_TURNS ?? 120),
  SET = process.env.NW_SET ?? pluginSets.default,
  ADDONS = (process.env.NW_ADDONS ?? 'natural-wonders')
    .split(',')
    .filter((id) => id !== ''),
  SEED = process.env.NW_SEED === undefined ? null : Number(process.env.NW_SEED),
  EARTH = process.env.NW_EARTH ?? null;

// Whether the game has ended, as its rule set ends it.
let gameOver = false;

engine.on('game:over', (): void => {
  gameOver = true;
});

// The game's turn, as the engine counts it: `turn:start` is told for each player's turn.
const turns = (): number => defaultGame.turn.value();

const SEATS = [
  { kind: 'human' },
  { kind: 'computer' },
  { kind: 'computer' },
  { kind: 'computer' },
];

// The computer players' units that couldn't act, or turns that ran out of actions, by the unit's class: the set's AI
//  logs them and carries on, so they would otherwise go unseen.
const aiFailures: string[] = [];

for (const [method, what] of [
  ['actionFailed', 'failed'],
  ['actionLimitReached', 'ran out of actions at'],
] as const) {
  const original = (SimpleAIClient.prototype as any)[method];

  (SimpleAIClient.prototype as any)[method] = function (
    this: unknown,
    action: any,
    ...rest: unknown[]
  ) {
    const item = action?.value?.();

    aiFailures.push(
      `${what} ${item ? typeNameOf(item.constructor as never) : action?.id?.()}`
    );

    return original.call(this, action, ...rest);
  };
}

const isWonder = (feature: any): boolean => {
  for (
    let prototype = Object.getPrototypeOf(feature);
    prototype !== null;
    prototype = Object.getPrototypeOf(prototype)
  ) {
    if (prototype.constructor?.name === 'NaturalWonder') {
      return true;
    }
  }

  return false;
};

// The world's natural wonders, by their squares.
const wonderSquares = (): {
  wonder: string;
  x: number;
  y: number;
  terrain: string;
  others: string[];
  improvements: string[];
}[] =>
  (defaultGame.terrainFeatures.entries() as any[])
    .filter(isWonder)
    .map((feature) => {
      const tile = worldTiles().find(
        (candidate: any) => candidate.terrain() === feature.terrain()
      );

      return {
        wonder: typeNameOf(feature.constructor as never),
        x: tile?.x() ?? -1,
        y: tile?.y() ?? -1,
        terrain: typeNameOf(feature.terrain().constructor as never),
        // Tile improvements on it, pollution among them. There should be none.
        improvements: (tile === undefined
          ? []
          : (defaultGame.tileImprovements.getByTile(tile) as any[])
        ).map((improvement: any) =>
          typeNameOf(improvement.constructor as never)
        ),
        // Anything else on the square: a special resource, a river, a goody hut. There should be nothing.
        others: [
          ...defaultGame.terrainFeatures
            .getByTerrain(feature.terrain())
            .filter((other: any) => other !== feature)
            .map((other: any) => typeNameOf(other.constructor as never)),
          ...(tile !== undefined &&
          defaultGame.goodyHuts.getByTile(tile) !== null
            ? ['GoodyHut']
            : []),
        ],
      };
    })
    .sort((a, b) => a.wonder.localeCompare(b.wonder));

let world: any = null;

engine.on('world:built', (built: any): void => {
  world = built;
});

// The key the Earth's start squares are kept by: the size on the square grid, the grid, the Earth and the size on another.
const earthMapKey = (): string =>
  world.topologyId() === 'square'
    ? `${world.width()}x${world.height()}`
    : `${world.topologyId()}/${world.generatorId()}/${world.width()}x${world.height()}`;

const worldTiles = (): any[] =>
  world === null ? [] : world.entries?.() ?? world.tiles();

const tileAt = (x: number, y: number): any => world.get(x, y);

// Squares of a natural wonder something stood on: a unit or a city, at the start and at each turn's start.
const trespass = {
  atStart: [] as string[],
  units: new Set<string>(),
  cities: new Set<string>(),
};

const lookForTrespass = (into: Set<string> | string[]): void =>
  wonderSquares().forEach(({ wonder, x, y }) => {
    const tile = tileAt(x, y),
      units = defaultGame.units
        .getByTile(tile)
        .filter((unit: any) => !unit.destroyed()),
      city = defaultGame.cities.getByTile(tile);

    units.forEach((unit: any) => {
      const what = `${typeNameOf(unit.constructor as never)} on ${wonder}`;

      into instanceof Set ? into.add(what) : into.push(what);
    });

    if (city !== null) {
      trespass.cities.add(`${city.name()} on ${wonder}`);
    }
  });

// What each wonder's square gives, by yield, and how many turns a city worked one.
const squareYields = (): {
  [wonder: string]: { [yieldName: string]: number };
} =>
  Object.fromEntries(
    wonderSquares().map(({ wonder, x, y }) => {
      const tile = tileAt(x, y);

      tile.clearYieldCache(null);

      return [
        wonder,
        tile
          .yields(null)
          .reduce((total: { [name: string]: number }, tileYield: any) => {
            const name = typeNameOf(tileYield.constructor as never);

            total[name] = (total[name] ?? 0) + tileYield.value();

            return total;
          }, {}),
      ];
    })
  );

let workedTurns = 0,
  // Turns a wonder's square was among a city's squares, for it to work.
  inReachTurns = 0;

// Each discovery the add-on told of, with the gold it brought.
const discoveriesTold: {
  wonder: string;
  player: string;
  first: boolean;
  turn: number;
  bonus: string;
  gold: number;
}[] = [];

engine.on(DISCOVERED_EVENT, (discovery: any, bonus: any): void => {
  discoveriesTold.push({
    wonder: typeNameOf(discovery.wonder().constructor as never),
    player: String(discovery.player().id()),
    first: discovery.first(),
    turn: discovery.turn(),
    bonus: bonus.bonus,
    gold: bonus.gold ?? 0,
  });
});

// The players who have had their happiness for a first discovery, as saved, and whether each of their cities has it.
const happiness = (): {
  player: string;
  wonder: string;
  turn: number;
  citiesWithout: number;
}[] =>
  defaultGame
    .extension(happinessBonuses)
    .entries()
    .map((bonus) => ({
      player: String(bonus.player().id()),
      wonder: typeNameOf(bonus.wonder().constructor as never),
      turn: bonus.turn(),
      citiesWithout: (
        defaultGame.cities.getByPlayer(bonus.player()) as any[]
      ).filter(
        (city) =>
          !city.yields().some(
            (cityYield: any) =>
              typeNameOf(cityYield.constructor as never) === 'Happiness' &&
              // The bonus's own: not happiness from anything else (the Hanging Gardens).
              cityYield
                .values()
                .some(
                  ([value, provider]: [number, string]) =>
                    provider === 'NaturalWonder' && value > 0
                )
          )
      ).length,
    }));

// The discoveries the game holds (`naturalWonderDiscoveries`), as saved.
const discoveries = (): {
  wonder: string;
  player: string;
  first: boolean;
  turn: number;
  barbarian: boolean;
}[] =>
  defaultGame
    .extension(naturalWonderDiscoveries)
    .entries()
    .map((discovery) => ({
      wonder: typeNameOf(discovery.wonder().constructor as never),
      player: String(discovery.player().id()),
      first: discovery.first(),
      turn: discovery.turn(),
      barbarian: (() => {
        try {
          return /Barbarian/.test(
            typeNameOf(discovery.player().civilization().constructor as never)
          );
        } catch (error) {
          return false;
        }
      })(),
    }));

// Each player's gold, by id.
const gold = (): { [player: string]: number } =>
  Object.fromEntries(
    defaultGame.playerTreasuries
      .entries()
      .filter((treasury: any) =>
        /Gold/.test(typeNameOf(treasury.yield() as never))
      )
      .map((treasury: any) => [
        String(treasury.player().id()),
        treasury.value(),
      ])
  );

// The game as it began, taken as the first turn starts: before anyone has moved.
let atStart: any = null;

// With NW_SETTLE, each player's first unit that can found a city founds one beside a wonder, as the game starts, so
//  that a city has a wonder's square to work: which of its squares it works is its own choice. What was founded where.
const settled: string[] = [];

// What working a wonder's square does for a city beside it: the city's Luxuries and the happiness they buy
//  (`LuxuryHappiness`), with the square worked and without, all else the same. For each city beside one of
//  `NW_SETTLE_BY`'s wonders.
const workingWonders = (): {
  wonder: string;
  city: string;
  luxuries: number;
  luxuryHappiness: number;
}[] => {
  const only = (process.env.NW_SETTLE_BY ?? '').split(',').filter(Boolean),
    total = (yields: any[], name: string): number =>
      yields
        .filter(
          (cityYield) => typeNameOf(cityYield.constructor as never) === name
        )
        .reduce((sum, cityYield) => sum + cityYield.value(), 0);

  return wonderSquares()
    .filter(({ wonder }) => only.includes(wonder))
    .flatMap(({ wonder, x, y }) => {
      const square = tileAt(x, y);

      return (defaultGame.cities.entries() as any[])
        .filter((city) => city.tiles().includes(square))
        .map((city) => {
          // The city's own worked squares, with and without the wonder's: asked of the city as its rules ask
          //  (`tilesWorked`), with nothing in the game changed.
          const tilesWorked = city.tilesWorked,
            worked = tilesWorked.call(city).entries() as any[],
            Tileset = tilesWorked.call(city).constructor,
            yieldsWorking = (tiles: any[]): any[] => {
              city.tilesWorked = () => Tileset.from(...tiles);

              try {
                return city.yields();
              } finally {
                delete city.tilesWorked;
              }
            },
            without = yieldsWorking(worked.filter((tile) => tile !== square)),
            withIt = yieldsWorking([
              ...worked.filter((tile) => tile !== square),
              square,
            ]);

          return {
            wonder,
            city: city.name(),
            luxuries: total(withIt, 'Luxuries') - total(without, 'Luxuries'),
            luxuryHappiness:
              total(withIt, 'LuxuryHappiness') -
              total(without, 'LuxuryHappiness'),
          };
        });
    });
};

const settleBesideWonders = (): void => {
  const only = (process.env.NW_SETTLE_BY ?? '').split(',').filter(Boolean),
    wonders = wonderSquares().filter(
      ({ wonder }) => only.length === 0 || only.includes(wonder)
    ),
    taken = new Set<any>();

  defaultGame.players.entries().forEach((player: any, i: number) => {
    const wonder = wonders[i % Math.max(wonders.length, 1)];

    if (wonder === undefined) {
      return;
    }

    const settler = (defaultGame.units.getByPlayer(player) as any[]).find(
        (unit) =>
          unit
            .actions()
            .some(
              (action: any) =>
                typeNameOf(action.constructor as never) === 'FoundCity'
            )
      ),
      wonderTile = tileAt(wonder.x, wonder.y),
      site = wonderTile
        .getNeighbours()
        .find(
          (tile: any) =>
            tile.isLand() &&
            !taken.has(tile) &&
            wonders.every(({ x, y }) => x !== tile.x() || y !== tile.y()) &&
            defaultGame.units.getByTile(tile).length === 0 &&
            defaultGame.cities.getByTile(tile) === null
        );

    if (settler === undefined || site === undefined) {
      return;
    }

    taken.add(site);
    settler.setTile(site);

    const found = settler
      .actions()
      .find(
        (action: any) => typeNameOf(action.constructor as never) === 'FoundCity'
      );

    if (found !== undefined) {
      settler.action(found);
      settled.push(`${wonder.wonder} ${site.x()},${site.y()}`);
    }
  });
};

engine.on('turn:start', (): void => {
  if (atStart === null) {
    lookForTrespass(trespass.atStart);

    if (process.env.NW_SETTLE === '1') {
      settleBesideWonders();
    }

    atStart = {
      turn: turns(),
      wonders: wonderSquares(),
      startSquares: starts(),
      yields: squareYields(),
      discoveries: discoveries(),
    };
  }

  lookForTrespass(trespass.units);

  inReachTurns += wonderSquares().filter(({ x, y }) =>
    (defaultGame.cities.entries() as any[]).some((city) =>
      city.tiles().entries().includes(tileAt(x, y))
    )
  ).length;

  workedTurns += wonderSquares().filter(
    ({ x, y }) => defaultGame.workedTiles.getByTile(tileAt(x, y)) !== null
  ).length;
});

const receivers = new Map<string, (data: any, meta?: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: { channel: string; data: any; id: number }[] = [],
  transport: any = {
    receive: (channel: string, handler: (data: any) => void) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: () => () => {},
    reply: (channel: string, data: any, id: number) => {
      replies.push({ channel, data, id });
    },
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      sent.push({ channel, data });
    },
  },
  until = async (done: () => boolean, tries = 60000): Promise<boolean> => {
    for (let i = 0; i < tries; i++) {
      if (done()) {
        return true;
      }

      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return false;
  },
  ask = async (channel: string, data: unknown): Promise<any> => {
    const id = 1000 + replies.length + sent.length;

    receivers.get(channel)!(data, { id });

    let answered: { data: any } | undefined, refused: any;

    await until(() => {
      answered = replies.find((candidate) => candidate.id === id);
      refused = sent.find(
        (candidate) =>
          candidate.channel === 'requestFailed' && candidate.data?.id === id
      );

      return answered !== undefined || refused !== undefined;
    });

    if (answered === undefined) {
      throw new Error(refused?.data?.message ?? `${channel} wasn't answered`);
    }

    return answered.data;
  },
  saved = (): any => {
    receivers.get('save')!({ name: 'natural-wonders' });

    const message = [...sent]
      .reverse()
      .find(({ channel }) => channel === 'saveGame');

    return message ? JSON.parse(message.data.data) : null;
  },
  loadFinished = (): boolean =>
    sent.some(
      ({ channel, data }) =>
        channel === 'loadFailed' ||
        (channel === 'notification' &&
          typeof data === 'string' &&
          data.startsWith('loaded'))
    ),
  loadFailure = (): string | null =>
    sent.find(({ channel }) => channel === 'loadFailed')?.data?.message ?? null,
  // What of the plugin is in this game.
  present = () => ({
    classes: defaultGame.availableTerrainFeatures
      .entries()
      .filter((Feature: any) => isWonder(Feature.prototype))
      .map((Feature: any) => typeNameOf(Feature))
      .sort(),
    rules: defaultGame.rules
      .entries()
      .filter((rule) =>
        /^(core-natural-wonder|base-natural-wonder-[a-z]+|natural-wonders(-religion)?):/.test(
          rule.id() ?? ''
        )
      ).length,
  }),
  // Each player's start square, as the game began.
  starts = (): { x: number; y: number }[] =>
    defaultGame.units
      .entries()
      .map((unit: any) => unit.tile())
      .filter((tile: any, i: number, all: any[]) => all.indexOf(tile) === i)
      .map((tile: any) => ({ x: tile.x(), y: tile.y() })),
  report = (what: object): void => {
    process.stdout.write(`\n${JSON.stringify(what)}\n`);
    process.exit(0);
  },
  workerErrors = () =>
    sent
      .filter(({ channel }) => channel === 'workerError')
      .map(({ data }) => data);

console.error = () => {};
console.warn = () => {};

const withoutAddOn = {
  ...pluginSets,
  addOns: pluginSets.addOns.filter(({ id }) => id !== 'natural-wonders'),
};

new Game(
  transport,
  pluginsFrom(
    (scenario === 'load-missing' ? withoutAddOn : pluginSets) as never
  )
);

(async (): Promise<void> => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  if (scenario === 'plain' || scenario === 'ticked' || scenario === 'map') {
    const offered = await ask('pluginSets', []);

    if (scenario !== 'plain') {
      await ask('choosePluginSet', { id: SET, addOns: ADDONS });
    }

    Object.entries({
      width: Number(process.env.NW_WIDTH ?? 40),
      // Even, as a staggered isometric world (the Civ2 sets') must be to wrap north to south.
      height: Number(process.env.NW_HEIGHT ?? 26),
      difficulty: 'Chieftain',
      seats: SEATS,
      ...(EARTH === null
        ? {}
        : {
            earth: EARTH === 'earth' ? true : EARTH,
            topologyId: process.env.NW_TOPOLOGY ?? 'square',
          }),
    }).forEach(([option, value]) =>
      receivers.get('setOption')!({ name: option, value })
    );

    if (SEED !== null) {
      defaultGame.rng.restore(SEED, 0);
    }

    receivers.get('start')!(null);

    await until(() => world !== null && turns() >= 1);

    if (scenario === 'map') {
      const tiles = worldTiles(),
        civ2Map = findEarthMap(world.width(), world.height());

      writeFileSync(
        file,
        JSON.stringify({
          width: world.width(),
          height: world.height(),
          topology: world.topologyId(),
          generator: world.generatorId(),
          tiles: tiles.map((tile: any) => ({
            x: tile.x(),
            y: tile.y(),
            terrain: typeNameOf(tile.terrain().constructor as never),
            land: tile.isLand(),
            features: defaultGame.terrainFeatures
              .getByTerrain(tile.terrain())
              .map((feature: any) => typeNameOf(feature.constructor as never)),
          })),
          // The civilizations this game can seat: only their starts are anyone's.
          civilizations: (defaultGame.civilizations.entries() as any[]).map(
            (Civilization) => Civilization.name
          ),
          // Every start the Earth has, whoever's: Civilization's and the world's civilizations', or Civilization II's.
          starts: [
            ...earthStartTiles.entries().map((start: any) => {
              const tile = start.startTileForMapOrNull(world);

              return tile === null
                ? null
                : {
                    civilization: start.civilizationType().name,
                    x: tile.x(),
                    y: tile.y(),
                  };
            }),
            // The world's civilizations' too, which only some sets play with.
            ...worldCivilizationsStarts.map(([Civilization, starts]) => {
              const start = starts[earthMapKey()];

              return start === undefined
                ? null
                : { civilization: Civilization.name, ...start };
            }),
            // Civilization II's: the map's own, and then, for each civilization the game can seat, its start there,
            //  by place where the map has none of its own.
            ...(world.topologyId() === 'staggered-iso' && civ2Map !== null
              ? [
                  ...civ2Map.startTiles.map(([Tribe, start]: [any, any]) => ({
                    civilization: Tribe.name,
                    x: start.x,
                    y: start.y,
                  })),
                  ...(defaultGame.civilizations.entries() as any[]).map(
                    (Civilization) => {
                      const start = startTileOn(civ2Map, Civilization);

                      return start === null
                        ? null
                        : { civilization: Civilization.name, ...start };
                    }
                  ),
                ]
              : []),
          ].filter((start) => start !== null),
          // The start tiles the game's rules answer (`EarthStartSquares`, from each set's Earth's package), which the
          //  wonders were kept off and away from: none without the right package.
          startSquares: realPlaces
            .startSquares(defaultGame.rules, world)
            .map((tile: any) => ({ x: tile.x(), y: tile.y() })),
          wonders: wonderSquares(),
          // Each wonder's real place on the map (core-world-generator's `EarthLocation` rules), and how many steps
          //  its square is from it.
          realPlaces: wonderSquares().map(({ wonder, x, y }) => {
            const candidate = candidatesOf(defaultGame)
                .entries()
                .find(({ Wonder }) => typeNameOf(Wonder as never) === wonder),
              real =
                candidate === undefined
                  ? null
                  : realPlaces.locate(defaultGame.rules, world, candidate.at);

            return {
              wonder,
              real: real === null ? null : { x: real.x(), y: real.y() },
              steps:
                real === null
                  ? null
                  : world.topology().steps(real.x(), real.y(), x, y),
            };
          }),
        })
      );

      report({ written: file, wonders: wonderSquares() });

      return;
    }

    if (!(await until(() => gameOver || turns() >= TURNS, 24 * 60 * 6000))) {
      throw new Error(
        `the game never reached turn ${TURNS}: ${JSON.stringify({
          turn: turns(),
          current: defaultGame.currentPlayers.entries().map((player) => {
            try {
              return {
                player: String(player.id()),
                actions: player
                  .actions()
                  .map((action) => typeNameOf(action.constructor as never)),
              };
            } catch (error) {
              return { player: String(player.id()), actions: String(error) };
            }
          }),
          aiFailures,
          workerErrors: workerErrors(),
        })}`
      );
    }

    const written = saved();

    writeFileSync(file, JSON.stringify(written));

    // The Civilopedia's entries of natural wonders, as the page is sent them (`ui-natural-wonders`).
    const civilopedia = ((await ask('getCivilopedia', null)) as any[])
      .filter(
        ({ key, kind }) =>
          kind === 'naturalWonder' || key === 'NaturalWonderDiscovery'
      )
      .map(({ key, kind, links, effects }) => ({
        key,
        kind,
        links: [...(links ?? [])].sort(),
        effects: effects.map(({ type }: { type: string }) => type),
      }));

    report({
      offered: (offered.addOns ?? []).map(({ id }: { id: string }) => id),
      offeredFor:
        pluginSets.addOns.find(({ id }) => id === 'natural-wonders')?.sets ??
        [],
      set: SET,
      addOnsTicked: ADDONS,
      world: {
        width: world.width(),
        height: world.height(),
        topology: world.topologyId(),
        generator: world.generatorId(),
        land: worldTiles().filter((tile: any) => tile.isLand()).length,
      },
      present: present(),
      atStart,
      atEnd: wonderSquares(),
      yieldsAtEnd: squareYields(),
      trespass: {
        atStart: trespass.atStart,
        units: [...trespass.units],
        cities: [...trespass.cities],
      },
      workedTurns,
      inReachTurns,
      settled,
      workingWonders: workingWonders(),
      seats: SEATS.length,
      // The notices the page was sent of discoveries (`ui-natural-wonders`), as sent.
      wonderNotices: sent
        .filter(
          ({ channel, data }) =>
            channel === 'gameNotification' &&
            JSON.stringify(data).includes('NaturalWonder.discovered')
        )
        .map(({ data }) => {
          const notice = data.objects[data.hierarchy['#ref']];

          return { key: notice.key, ...notice.data };
        }),
      civilopedia,
      faithRules: defaultGame.rules
        .entries()
        .filter((rule) => /^natural-wonders-religion:/.test(rule.id() ?? ''))
        .length,
      turnsPlayed: turns(),
      gameOver,
      discoveries: discoveries(),
      discoveriesTold,
      happiness: happiness(),
      gold: gold(),
      addOns: written.addOns ?? null,
      also: written.also ?? null,
      inManifest: written.engine.plugins['@civ-clone/natural-wonders'] ?? null,
      saved: Object.keys(written.registries).filter((name) =>
        /^(core-natural-wonder|natural-wonders):/.test(name)
      ),
      uiPackages: (() => {
        // The first hand-over, as the page reads it: the hierarchy is a reference into its objects.
        const data = sent.find(({ channel }) => channel === 'gameData')?.data;

        return data?.objects?.[data.hierarchy?.['#ref']]?.uiPackages ?? null;
      })(),
      workerErrors: workerErrors(),
      aiFailures,
    });

    return;
  }

  const read = JSON.parse(readFileSync(file, 'utf8'));

  receivers.get('load')!({ data: JSON.stringify(read) });

  await until(loadFinished);

  const failure = loadFailure();

  if (failure !== null) {
    report({ failure, present: present() });

    return;
  }

  // The loaded world, as the game holds it.
  world =
    [...defaultGame.cities.entries(), ...defaultGame.units.entries()]
      .map((held: any) => held.tile().map())
      .find((map: any) => map !== undefined) ?? world;

  const atLoad = wonderSquares(),
    yieldsAtLoad = squareYields(),
    turnsAtLoad = turns(),
    discoveriesAtLoad = discoveries(),
    happinessAtLoad = happiness(),
    // Each discovery's wonder, restored, is the wonder on the map: not a copy of it.
    discoveredOnMap = defaultGame
      .extension(naturalWonderDiscoveries)
      .entries()
      .every((discovery) =>
        worldTiles().some(
          (tile: any) =>
            tile.terrain() === discovery.wonder().terrain() &&
            defaultGame.terrainFeatures
              .getByTerrain(tile.terrain())
              .includes(discovery.wonder())
        )
      ),
    playedOn = await until(() => turns() >= turnsAtLoad + 5);

  report({
    failure,
    playedOn,
    present: present(),
    atLoad,
    yieldsAtLoad,
    later: wonderSquares(),
    discoveriesAtLoad,
    discoveredOnMap,
    happinessAtLoad,
    happiness: happiness(),
    discoveries: discoveries(),
    discoveriesTold,
    workerErrors: workerErrors(),
    aiFailures,
  });
})().catch((error: Error) => {
  process.stdout.write(
    `\n${JSON.stringify({ error: error.message, stack: error.stack })}\n`
  );
  process.exit(1);
});
