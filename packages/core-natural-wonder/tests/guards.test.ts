import { registerNaturalWonder, registerNaturalWonders } from '../register';
import { buildWorld, island } from './lib/world';
import Criterion from '@civ-clone/core-rule/Criterion';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import NaturalWonder from '../NaturalWonder';
import Rule from '@civ-clone/core-rule/Rule';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import WarmedTerrain from '@civ-clone/base-global-warming/Rules/WarmedTerrain';
import { expect } from 'chai';

class TestPeak extends NaturalWonder {}

// Stand-ins for the engine's rules, each asked with "and", as the guards expect.
class CanEnter extends Rule<[unknown, Tile, Tile], boolean> {}
class CanStart extends Rule<[Tile], boolean> {}

const setUp = async () => {
  const game = new Game();

  registerNaturalWonders(game, { entry: CanEnter, seat: CanStart });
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

  return { game, world: await buildWorld(game, island(9, 7), 'earth') };
};

const and = (results: boolean[]): boolean => results.every((result) => result);

describe('natural wonder guards', (): void => {
  it('lets no unit enter a wonder square, and leaves other squares to the rule set', async (): Promise<void> => {
    const { game, world } = await setUp();

    expect(
      and(game.rules.process(CanEnter, null, world.get(3, 3), world.get(4, 3)))
    ).false;
    expect(
      and(game.rules.process(CanEnter, null, world.get(4, 3), world.get(3, 3)))
    ).true;
    expect(
      and(game.rules.process(CanEnter, null, world.get(3, 3), world.get(3, 4)))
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
});
