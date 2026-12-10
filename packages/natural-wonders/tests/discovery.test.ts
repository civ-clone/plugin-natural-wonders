import {
  DISCOVERED_EVENT,
  DiscoveryBonus,
  registerDiscovery,
} from '../registerDiscovery';
import {
  FIRST_FINDER_GOLD,
  FIRST_FINDER_HAPPINESS,
  LATER_FINDER_GOLD,
} from '../numbers';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Happiness from '@civ-clone/base-city-yield-happiness/Happiness';
import NaturalWonder from '@civ-clone/core-natural-wonder/NaturalWonder';
import NaturalWonderDiscovered from '@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import { expect } from 'chai';
import NaturalWonderHappinessBonus, {
  happinessBonuses,
} from '../HappinessBonus';

class TestSpring extends NaturalWonder {}
class TestRock extends NaturalWonder {}
class TestReef extends NaturalWonder {}

const setUp = () => {
  const game = new Game(),
    players = [new Player(game.rules), new Player(game.rules)],
    told: [NaturalWonderDiscovery, DiscoveryBonus][] = [];

  players.forEach((player) =>
    game.playerTreasuries.register(
      new PlayerTreasury(player, Gold, game.cityBuilds, game.rules)
    )
  );
  registerDiscovery(game);
  game.engine.on(
    DISCOVERED_EVENT,
    (discovery: NaturalWonderDiscovery, bonus: DiscoveryBonus) =>
      told.push([discovery, bonus])
  );

  return {
    game,
    players,
    told,
    discover: (
      wonder: NaturalWonder,
      player: Player,
      first: boolean
    ): NaturalWonderDiscovery => {
      const discovery = new NaturalWonderDiscovery(wonder, player, 1, first);

      game.rules.process(NaturalWonderDiscovered, discovery);

      return discovery;
    },
    gold: (player: Player): number =>
      game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
    // The happiness rule's answer for a city of `player`'s.
    happiness: (player: Player): number =>
      new City(player, {} as Tile, 'City', game.rules, game.workedTiles)
        .yields()
        .filter((cityYield) => cityYield instanceof Happiness)
        .reduce((total, cityYield) => total + cityYield.value(), 0),
  };
};

describe('the discovery bonus', (): void => {
  it('makes a player’s cities happier the first time they are first to discover a wonder, and gives no gold for it', (): void => {
    const { players, told, discover, gold, happiness } = setUp(),
      [player] = players;

    expect(happiness(player)).equal(0);

    const discovery = discover(new TestSpring(new Terrain()), player, true);

    expect(happiness(player)).equal(FIRST_FINDER_HAPPINESS);
    expect(gold(player)).equal(0);
    expect(told).eql([
      [discovery, { bonus: 'happiness', happiness: FIRST_FINDER_HAPPINESS }],
    ]);
  });

  it('gives a player’s second first discovery 250 gold, not more happiness', (): void => {
    const { players, told, discover, gold, happiness } = setUp(),
      [player] = players;

    discover(new TestSpring(new Terrain()), player, true);
    discover(new TestRock(new Terrain()), player, true);

    expect(happiness(player)).equal(FIRST_FINDER_HAPPINESS);
    expect(gold(player)).equal(FIRST_FINDER_GOLD);
    expect(told.map(([, bonus]) => bonus)).eql([
      { bonus: 'happiness', happiness: 1 },
      { bonus: 'gold', gold: 250 },
    ]);
  });

  it('gives a later finder 100 gold, and no happiness', (): void => {
    const { players, discover, gold, happiness } = setUp(),
      [first, later] = players,
      wonder = new TestSpring(new Terrain());

    discover(wonder, first, true);
    discover(wonder, later, false);

    expect([gold(later), happiness(later)]).eql([LATER_FINDER_GOLD, 0]);
  });

  it('makes a city founded after the bonus happier too', (): void => {
    const { game, players, discover } = setUp(),
      [player] = players;

    discover(new TestSpring(new Terrain()), player, true);

    const city = new City(
      player,
      {} as Tile,
      'Later',
      game.rules,
      game.workedTiles
    );

    expect(
      city.yields().filter((cityYield) => cityYield instanceof Happiness)
    ).length(1);
  });

  it('records each player’s happiness once, with the wonder that brought it', (): void => {
    const { game, players, discover } = setUp(),
      [player] = players,
      spring = new TestSpring(new Terrain());

    discover(spring, player, true);
    discover(new TestReef(new Terrain()), player, true);

    expect(
      game
        .extension(happinessBonuses)
        .entries()
        .map((bonus) => [bonus.player(), bonus.wonder()])
    ).eql([[player, spring]]);
  });

  it('still tells of a discovery whose player has no gold to gain', (): void => {
    const game = new Game(),
      told: DiscoveryBonus[] = [];

    registerDiscovery(game);
    game.engine.on(DISCOVERED_EVENT, (_, bonus) => told.push(bonus));

    game.rules.process(
      NaturalWonderDiscovered,
      new NaturalWonderDiscovery(
        new TestSpring(new Terrain()),
        new Player(game.rules),
        1,
        false
      )
    );

    expect(told).eql([{ bonus: 'gold', gold: 0 }]);
  });
});

describe('the happiness record', (): void => {
  it('is registered as a class the game knows, as a save needs (the integration loads one)', (): void => {
    const game = new Game();

    registerDiscovery(game);

    expect(game.classes.get('NaturalWonderHappinessBonus')).equal(
      NaturalWonderHappinessBonus
    );
  });
});
