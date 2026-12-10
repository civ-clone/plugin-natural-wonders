import { registerNaturalWonder, registerNaturalWonders } from '../register';
import { SOMEWHERE, buildWorld, island, placedAt } from './lib/world';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import World from '@civ-clone/core-world/World';
import WorldBuilt from '@civ-clone/core-world/Rules/Built';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import NaturalWonder from '../NaturalWonder';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import CanStart from '@civ-clone/core-world-generator/Rules/StartTileAllowed';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import WarmedTerrain from '@civ-clone/base-global-warming/Rules/WarmedTerrain';
import { expect } from 'chai';

class TestPeak extends NaturalWonder {}
class TestPollution extends TileImprovement {}
class Gold extends TerrainFeature {}

const setUp = async (before: (game: Game) => void = () => {}) => {
  const game = new Game();

  before(game);

  registerNaturalWonders(game, { entry: CanEnter, seat: CanStart });
  registerNaturalWonder(
    game,
    'test',
    {
      Wonder: TestPeak,
      sitsOn: [Grassland],
      at: SOMEWHERE,
    },
    []
  );

  // A rule set's own answers: anyone may go anywhere, and warming turns grassland to desert.
  game.rules.register(
    new CanEnter(new Effect((): boolean => true)),
    new CanStart(new Effect((): boolean => true)),
    new WarmedTerrain(
      new Criterion(
        (tile: Tile): boolean => tile.terrain() instanceof Grassland
      ),
      new Effect((): typeof Terrain => Desert)
    )
  );

  return {
    game,
    world: await placedAt(4, 3, () => buildWorld(game, island(9, 7))),
  };
};

const and = (results: boolean[]): boolean => results.every((result) => result);

describe('natural wonder guards', (): void => {
  it('lets no unit enter a wonder square, and leaves other squares to the rule set', async (): Promise<void> => {
    const { game, world } = await setUp();

    expect(
      and(
        game.rules.process(
          CanEnter,
          null as never,
          world.get(4, 3),
          world.get(3, 3)
        )
      )
    ).false;
    expect(
      and(
        game.rules.process(
          CanEnter,
          null as never,
          world.get(3, 3),
          world.get(4, 3)
        )
      )
    ).true;
    expect(
      and(
        game.rules.process(
          CanEnter,
          null as never,
          world.get(3, 4),
          world.get(3, 3)
        )
      )
    ).true;
  });

  it('starts no player on a wonder square', async (): Promise<void> => {
    const { game, world } = await setUp();

    expect(and(game.rules.process(CanStart, world.get(4, 3)))).false;
    expect(and(game.rules.process(CanStart, world.get(3, 3)))).true;
  });

  it('leaves a wonder square as it is when the world warms', async (): Promise<void> => {
    const { game, world } = await setUp(),
      warmed = (tile: Tile) => game.rules.process(WarmedTerrain, tile, 0)[0];

    expect(warmed(world.get(4, 3))).equal(Grassland);
    expect(warmed(world.get(3, 3))).equal(Desert);
  });

  it('takes anything built on a wonder square straight off again, as pollution, which no unit makes', async (): Promise<void> => {
    const { game, world } = await setUp(),
      removed: TileImprovement[] = [];

    // The rule set's own: building puts it on the square, removing takes it off.
    game.rules.register(
      new Built(
        new Effect((tile: Tile, improvement: TileImprovement): void =>
          game.tileImprovements.register(improvement)
        )
      ),
      new Removed(
        new Effect((tile: Tile, improvement: TileImprovement): void => {
          removed.push(improvement);
          game.tileImprovements.unregister(improvement);
        })
      )
    );

    const onWonder = new TestPollution(world.get(4, 3), game.rules),
      beside = new TestPollution(world.get(3, 3), game.rules);

    expect(game.tileImprovements.getByTile(world.get(4, 3))).eql([]);
    expect(game.tileImprovements.getByTile(world.get(3, 3))).eql([beside]);
    expect(removed).eql([onWonder]);
  });

  it('puts no goody hut on a wonder square, and leaves other squares to the rule set', async (): Promise<void> => {
    const { game, world } = await setUp(),
      allowed = (tile: Tile): boolean =>
        game.rules.get(Distribution).every((rule) => rule.validate(tile));

    expect([allowed(world.get(4, 3)), allowed(world.get(3, 3))]).eql([
      false,
      true,
    ]);
  });

  it('takes off a special resource or goody hut the rule set puts on a wonder square once the world is built', async (): Promise<void> => {
    // A rule set that, once the world is built, puts gold and a hut on every square without asking (civ1's patterned
    //  ones), registered before the natural wonders, as a rule set's are.
    const { game, world } = await setUp((game) =>
        game.rules.register(
          new WorldBuilt(
            new Effect((world: World): void =>
              world.entries().forEach((tile) => {
                game.terrainFeatures.register(new Gold(tile.terrain()));
                game.goodyHuts.register(new GoodyHut(tile, game.rules));
              })
            )
          )
        )
      ),
      on = (tile: Tile): string[] => [
        ...game.terrainFeatures
          .getByTerrain(tile.terrain())
          .map((feature) => feature.constructor.name),
        ...(game.goodyHuts.getByTile(tile) === null ? [] : ['GoodyHut']),
      ];

    expect([on(world.get(4, 3)), on(world.get(3, 3))]).eql([
      ['TestPeak'],
      ['Gold', 'GoodyHut'],
    ]);
  });
});
