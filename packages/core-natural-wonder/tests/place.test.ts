import {
  POLE_ROWS,
  WONDER_DISTANCE,
  earthKey,
  keepsNeighboursJoined,
  wonderCount,
} from '..';
import { registerNaturalWonder, registerNaturalWonders } from '../register';
import { buildWorld, island } from './lib/world';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Game from '@civ-clone/core-game/Game';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import NaturalWonder from '../NaturalWonder';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import Tile from '@civ-clone/core-world/Tile';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import World from '@civ-clone/core-world/World';
import Effect from '@civ-clone/core-rule/Effect';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import { expect } from 'chai';
import naturalWonderOn from '../lib/naturalWonderOn';

class TestPeak extends NaturalWonder {}
class TestReef extends NaturalWonder {}
class TestRock extends NaturalWonder {}
class Gold extends TerrainFeature {}

// A game with natural wonders and two candidates, a peak and a reef, seeded with `seed`.
const gameWith = (
  seed: number,
  earth: { [key: string]: { x: number; y: number } } = {}
): Game => {
  const game = new Game();

  game.rng.restore(seed, 0);
  registerNaturalWonders(game);
  registerNaturalWonder(
    game,
    'test',
    {
      Wonder: TestPeak,
      sitsOn: [Mountains, Hills, Grassland],
      becomes: Mountains,
      earth,
    },
    [[Food, 3]]
  );
  registerNaturalWonder(
    game,
    'test',
    { Wonder: TestReef, sitsOn: [Ocean], coast: true, earth: {} },
    []
  );

  return game;
};

const wondersIn = (game: Game, world: World): [string, Tile][] =>
  world
    .entries()
    .map((tile): [string, Tile] | null => {
      const wonder = naturalWonderOn(tile, game.terrainFeatures);

      return wonder === null ? null : [wonder.constructor.name, tile];
    })
    .filter((entry): entry is [string, Tile] => entry !== null)
    .sort(([a], [b]) => a.localeCompare(b));

const where = (wonders: [string, Tile][]): string[] =>
  wonders.map(([name, tile]) => `${name} ${tile.x()},${tile.y()}`);

describe('placing natural wonders', (): void => {
  it('gives a world its wonders as it is made, each on a square it fits', async (): Promise<void> => {
    const game = gameWith(1),
      world = await buildWorld(game, island(30, 30)),
      wonders = wondersIn(game, world);

    expect(wonders.map(([name]) => name)).eql(['TestPeak', 'TestReef']);

    const [[, peak], [, reef]] = wonders;

    // The peak became Mountains, as a land square; the reef is on the sea, beside the land.
    expect(peak.terrain()).instanceOf(Mountains);
    expect(reef.terrain()).instanceOf(Ocean);
    expect(reef.getNeighbours().some((tile) => tile.isLand())).true;
    expect(peak.distanceFrom(reef)).gte(WONDER_DISTANCE);

    wonders.forEach(([, tile]) => {
      expect(tile.y()).gte(POLE_ROWS);
      expect(tile.y()).lt(30 - POLE_ROWS);
    });
  });

  it('places them where the same seed placed them, and elsewhere with another', async (): Promise<void> => {
    const placed = async (seed: number): Promise<string[]> => {
      const game = gameWith(seed);

      return where(wondersIn(game, await buildWorld(game, island(30, 30))));
    };

    const first = await placed(7);

    expect(await placed(7)).eql(first);

    const others: string[][] = [];

    for (const seed of [8, 9, 10, 11]) {
      others.push(await placed(seed));
    }

    expect(
      others.some((other) => JSON.stringify(other) !== JSON.stringify(first))
    ).true;
  });

  it('gives the square what the wonder gives, and nothing a special resource did', async (): Promise<void> => {
    const game = gameWith(3, { '9x7': { x: 4, y: 3 } }),
      rows = [
        'OOOOOOOOO',
        'OOGGGGGOO',
        'OOGGGGGOO',
        'OOGGGGGOO',
        'OOGGGGGOO',
        'OOGGGGGOO',
        'OOOOOOOOO',
      ];

    // A special resource on the square, which the wonder takes the place of. The world records the Earth's id, so the
    //  wonder stands on its own square of it.
    const world = await buildWorld(game, rows, 'earth'),
      tile = world.get(4, 3);

    expect(naturalWonderOn(tile, game.terrainFeatures)).instanceOf(TestPeak);
    expect(
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .filter((feature) => !(feature instanceof NaturalWonder))
    ).eql([]);
    expect(
      tile
        .yields(null)
        .map((tileYield) => [tileYield.constructor.name, tileYield.value()])
    ).eql([['Food', 3]]);
  });

  it('takes a special resource off the square it is put on', async (): Promise<void> => {
    const game = new Game();

    // A special resource put on every square as the land is shaped, before the wonders are placed.
    game.rules.register(
      new Shaped(
        new Effect((world: World): void =>
          world
            .entries()
            .forEach((tile) =>
              game.terrainFeatures.register(new Gold(tile.terrain()))
            )
        )
      )
    );

    registerNaturalWonders(game);
    registerNaturalWonder(
      game,
      'test',
      {
        Wonder: TestPeak,
        sitsOn: [Grassland],
        earth: { '9x7': { x: 4, y: 3 } },
      },
      []
    );

    const world = await buildWorld(game, island(9, 7), 'earth');

    expect(
      game.terrainFeatures
        .getByTerrain(world.get(4, 3).terrain())
        .map((feature) => feature.constructor.name)
    ).eql(['TestPeak']);
    expect(
      game.terrainFeatures
        .getByTerrain(world.get(3, 3).terrain())
        .map((feature) => feature.constructor.name)
    ).eql(['Gold']);
  });

  it('on the Earth, puts each wonder on its own square and no other', async (): Promise<void> => {
    const game = gameWith(5, { '9x7': { x: 3, y: 2 } }),
      world = await buildWorld(
        game,
        [
          'OOOOOOOOO',
          'OOGGGGGOO',
          'OOGGGGGOO',
          'OOGGGGGOO',
          'OOGGGGGOO',
          'OOGGGGGOO',
          'OOOOOOOOO',
        ],
        'earth'
      );

    // The reef has no square on this map, so it isn't placed at all.
    expect(where(wondersIn(game, world))).eql(['TestPeak 3,2']);
  });

  it('on a map of the Earth with no squares for it, places nothing', async (): Promise<void> => {
    const game = gameWith(5, { '80x50': { x: 3, y: 2 } }),
      world = await buildWorld(game, island(9, 7), 'earth');

    expect(wondersIn(game, world)).eql([]);
  });

  it('never puts a wonder on the other kind of square from its own on the Earth', async (): Promise<void> => {
    const game = gameWith(5, { '9x7': { x: 0, y: 0 } }),
      world = await buildWorld(game, island(9, 7), 'earth');

    expect(wondersIn(game, world)).eql([]);
  });

  it('passes over a wonder no square fits', async (): Promise<void> => {
    const game = new Game();

    registerNaturalWonders(game);
    registerNaturalWonder(
      game,
      'test',
      { Wonder: TestRock, sitsOn: [Hills], earth: {} },
      []
    );
    registerNaturalWonder(
      game,
      'test',
      { Wonder: TestReef, sitsOn: [Ocean], coast: true, earth: {} },
      []
    );

    const world = await buildWorld(game, island(20, 20));

    expect(wondersIn(game, world).map(([name]) => name)).eql(['TestReef']);
  });
});

describe('wonderCount', (): void => {
  it('gives one for each 250 squares of land, between 2 and 7', (): void => {
    expect([0, 300, 1000, 1250, 1400, 5000].map(wonderCount)).eql([
      2, 2, 4, 5, 6, 7,
    ]);
  });
});

describe('keepsNeighboursJoined', (): void => {
  it('refuses a square that is all that joins two pieces of land', async (): Promise<void> => {
    const game = new Game(),
      world = await buildWorld(game, [
        'OOOOOOOOO',
        'OGGOOOGGO',
        'OGGGGGGGO',
        'OGGOOOGGO',
        'OOOOOOOOO',
      ]);

    expect(keepsNeighboursJoined(world.get(4, 2))).false;
    expect(keepsNeighboursJoined(world.get(1, 2))).true;
  });
});

describe('earthKey', (): void => {
  const worldOf = (
    topologyId: string,
    generatorId: string | null,
    width: number,
    height: number
  ): World =>
    ({
      topologyId: () => topologyId,
      generatorId: () => generatorId,
      width: () => width,
      height: () => height,
    } as unknown as World);

  it("keys the Earth's maps as their start squares are keyed", (): void => {
    expect(earthKey(worldOf('square', 'earth', 80, 50))).equal('80x50');
    expect(earthKey(worldOf('hex-odd-r', 'earth-civ5', 80, 52))).equal(
      'hex-odd-r/earth-civ5/80x52'
    );
    expect(earthKey(worldOf('staggered-iso', 'earth', 50, 80))).equal(
      'staggered-iso/earth/50x80'
    );
    expect(earthKey(worldOf('square', null, 80, 50))).null;
    expect(earthKey(worldOf('square', 'continents', 80, 50))).null;
  });
});
