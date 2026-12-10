import {
  POLE_ROWS,
  WONDER_DISTANCE,
  keepsNeighboursJoined,
  wonderCount,
} from '..';
import { registerNaturalWonder, registerNaturalWonders } from '../register';
import { SOMEWHERE, buildWorld, island } from './lib/world';
import EarthLocation from '@civ-clone/core-world-generator/Rules/EarthLocation';
import EarthStartSquares from '../Rules/EarthStartSquares';
import { RealPlace } from '../lib/realPlaces';
import Criterion from '@civ-clone/core-rule/Criterion';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Yield from '@civ-clone/core-yield/Yield';
import { placeNaturalWonders } from '../lib/place';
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
const gameWith = (seed: number): Game => {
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
      at: SOMEWHERE,
    },
    [[Food, 3]]
  );
  registerNaturalWonder(
    game,
    'test',
    { Wonder: TestReef, sitsOn: [Ocean], coast: true, at: SOMEWHERE },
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

  // A world of grassland, 9 by 7, ringed by ocean, with a special resource on every square that gives 2 Trade, and
  //  natural wonders placed on it by hand: the world's map is the Earth, which puts each real place where `squareAt`
  //  says (the engine's `EarthLocation` rule), and fixes `starts` for players to start on (`EarthStartSquares`).
  const placedBy = async (
    squareAt: (world: World, place: RealPlace) => Tile | null,
    starts: (world: World) => Tile[] = () => [],
    rows: string[] = island(9, 7)
  ) => {
    const game = new Game();

    game.rules.register(
      new TileYield(
        new Criterion((tile: Tile): boolean =>
          game.terrainFeatures
            .getByTerrain(tile.terrain())
            .some((feature) => feature instanceof Gold)
        ),
        new Effect((): Yield => new Trade(2))
      ),
      new EarthLocation(
        new Effect(
          (world: World, latitude: number, longitude: number): Tile | null =>
            squareAt(world, { latitude, longitude })
        )
      ),
      new EarthStartSquares(new Effect((world: World): Tile[] => starts(world)))
    );

    const world = await buildWorld(game, rows);

    world
      .entries()
      .forEach((tile) =>
        game.terrainFeatures.register(new Gold(tile.terrain()))
      );

    const placed = placeNaturalWonders({
      world,
      candidates: [
        {
          Wonder: TestPeak,
          sitsOn: [Grassland],
          becomes: Mountains,
          at: SOMEWHERE,
        },
        {
          Wonder: TestReef,
          sitsOn: [Ocean],
          coast: true,
          at: { latitude: 1, longitude: 1 },
        },
      ],
      terrainFeatures: game.terrainFeatures,
      rules: game.rules,
      randomNumberGenerator: game.rng,
    });

    return {
      game,
      world,
      placed: placed.map(
        ({ Wonder, tile }) => `${Wonder.name} ${tile.x()},${tile.y()}`
      ),
    };
  };

  // The peak's real place at 4,3, on the land, and the reef's at 1,3, in the sea beside it.
  const peakAndReef = (world: World, { latitude }: RealPlace): Tile =>
    latitude === 0 ? world.get(4, 3) : world.get(1, 3);

  it('on a map of the Earth, puts each wonder at the square for its real place', async (): Promise<void> => {
    const { placed } = await placedBy(peakAndReef);

    expect(placed).eql(['TestPeak 4,3', 'TestReef 1,3']);
  });

  it('leaves out a wonder its map has no square for, and places no other at random', async (): Promise<void> => {
    const { placed } = await placedBy((world, { latitude }) =>
      latitude === 0 ? world.get(4, 3) : null
    );

    expect(placed).eql(['TestPeak 4,3']);
  });

  it('moves a wonder off and away from a start square its map fixes, to the nearest square clear of it', async (): Promise<void> => {
    const { world, placed } = await placedBy(peakAndReef, (world) => [
        world.get(5, 4),
      ]),
      [peak] = placed,
      [x, y] = peak.replace('TestPeak ', '').split(',').map(Number),
      tile = world.get(x, y);

    expect(placed.length).equal(2);
    expect(tile.distanceFrom(world.get(5, 4))).gte(2);
    expect(tile.distanceFrom(world.get(4, 3))).equal(1);
  });

  it('never puts a wonder where it would cut its land or sea in two', async (): Promise<void> => {
    // A strait along the middle row: its squares join the sea to its west and east, while the land square at 4,1 has
    //  land all round it to keep its neighbours joined.
    const { world, placed } = await placedBy(
      (world, { latitude }) =>
        latitude === 0 ? world.get(4, 1) : world.get(4, 3),
      () => [],
      [
        'OOOOOOOOO',
        'OGGGGGGGO',
        'OGGGGGGGO',
        'OOOOOOOOO',
        'OGGGGGGGO',
        'OGGGGGGGO',
        'OOOOOOOOO',
      ]
    );

    expect(placed[0]).equal('TestPeak 4,1');
    expect(placed).not.include('TestReef 4,3');
    placed.forEach((entry) => {
      const [x, y] = entry.split(' ')[1].split(',').map(Number);

      expect(keepsNeighboursJoined(world.get(x, y)), entry).true;
    });
  });

  it('puts each wonder on the nearest square of its own kind to its real place', async (): Promise<void> => {
    // Both real places in the open sea at 0,0: the peak goes to the nearest land, the reef to the nearest sea beside it.
    const { placed } = await placedBy((world) => world.get(0, 0));

    expect(placed).eql(['TestPeak 2,2', 'TestReef 1,1']);
  });

  it('takes what was on the square off, and gives the square what the wonder gives, and nothing it did', async (): Promise<void> => {
    const { game, world } = await placedBy((world, { latitude }) =>
        latitude === 0 ? world.get(4, 3) : null
      ),
      tile = world.get(4, 3);

    // The square became Mountains: nothing is left on its old terrain, nor on its new, but the wonder.
    expect(tile.terrain()).instanceOf(Mountains);
    expect(
      game.terrainFeatures
        .entries()
        .filter(
          (feature) =>
            !world
              .entries()
              .some((square) => square.terrain() === feature.terrain())
        )
    ).eql([]);
    expect(
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => feature.constructor.name)
    ).eql(['TestPeak']);
    expect(tile.yields(null)).eql([]);
    expect(
      world
        .get(3, 3)
        .yields(null)
        .map((tileYield) => tileYield.value())
    ).eql([2]);
  });

  it('at random too, never puts a wonder on or beside a start square its map fixes', async (): Promise<void> => {
    const game = gameWith(1);

    // Every square west of the 20th column is a start square.
    game.rules.register(
      new EarthStartSquares(
        new Effect((world: World): Tile[] =>
          world.entries().filter((tile) => tile.x() < 20)
        )
      )
    );

    const wonders = wondersIn(game, await buildWorld(game, island(30, 30)));

    expect(wonders.length).equal(2);
    expect(wonders.every(([, tile]) => tile.x() >= 21)).true;
  });

  it('passes over a wonder no square fits', async (): Promise<void> => {
    const game = new Game();

    registerNaturalWonders(game);
    registerNaturalWonder(
      game,
      'test',
      { Wonder: TestRock, sitsOn: [Hills], at: SOMEWHERE },
      []
    );
    registerNaturalWonder(
      game,
      'test',
      { Wonder: TestReef, sitsOn: [Ocean], coast: true, at: SOMEWHERE },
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
