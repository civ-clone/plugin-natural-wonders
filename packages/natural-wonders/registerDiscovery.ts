import {
  FIRST_FINDER_GOLD,
  FIRST_FINDER_HAPPINESS,
  LATER_FINDER_GOLD,
} from './numbers';
import NaturalWonderHappinessBonus, {
  happinessBonuses,
} from './HappinessBonus';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Happiness from '@civ-clone/base-city-yield-happiness/Happiness';
import NaturalWonder from '@civ-clone/core-natural-wonder/NaturalWonder';
import NaturalWonderDiscovered from '@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';
import Yield from '@civ-clone/core-yield/Yield';

/** The event a discovery is told by, with the discovery and what it brought (`DiscoveryBonus`): the UI's notice. */
export const DISCOVERED_EVENT = 'natural-wonders:discovered';

/**
 * What a discovery brought its player: happiness in all their cities (their first first discovery), or gold (any
 *  other, `gold` of it: 0 for a player with no gold treasury).
 */
export type DiscoveryBonus =
  | { bonus: 'happiness'; happiness: number }
  | { bonus: 'gold'; gold: number };

/**
 * A player who discovers a natural wonder in `game` gains:
 *  - the first time they are the first to discover one, `FIRST_FINDER_HAPPINESS` happy citizens in every city of
 *    theirs, for good, those they found later too (`happinessBonuses` records it, once a player);
 *  - for being first again, `FIRST_FINDER_GOLD` gold;
 *  - for discovering one someone found first, `LATER_FINDER_GOLD` gold.
 * Each discovery is told (`DISCOVERED_EVENT`), with what it brought.
 */
export const registerDiscovery = (game: Game): void => {
  // Saved with the game, so a load can make them again.
  game.classes.register(NaturalWonderHappinessBonus);

  const bonusOf = (discovery: NaturalWonderDiscovery): DiscoveryBonus => {
    const bonuses = game.extension(happinessBonuses),
      player = discovery.player();

    if (discovery.first() && bonuses.byPlayer(player) === null) {
      bonuses.register(
        new NaturalWonderHappinessBonus(
          player,
          discovery.wonder(),
          discovery.turn()
        )
      );

      return { bonus: 'happiness', happiness: FIRST_FINDER_HAPPINESS };
    }

    const gold = discovery.first() ? FIRST_FINDER_GOLD : LATER_FINDER_GOLD;

    try {
      game.playerTreasuries.getByPlayerAndType(player, Gold).add(gold);
    } catch (error) {
      // No gold treasury: nothing to add to.
      return { bonus: 'gold', gold: 0 };
    }

    return { bonus: 'gold', gold };
  };

  game.rules.register(
    new NaturalWonderDiscovered(
      'natural-wonders:natural-wonder/discovered/bonus',
      new Effect((discovery: NaturalWonderDiscovery): void => {
        game.engine.emit(DISCOVERED_EVENT, discovery, bonusOf(discovery));
      })
    ),
    new CityYield(
      'natural-wonders:city/yield/first-finder-happiness',
      new Criterion(
        (city: City): boolean =>
          game.extension(happinessBonuses).byPlayer(city.player()) !== null
      ),
      new Effect(
        (): Yield => new Happiness(FIRST_FINDER_HAPPINESS, NaturalWonder.name)
      ),
      // Said of discovering one, not of each wonder, which would each seem to make every city happier.
      new Description({
        type: 'happy',
        subject: NaturalWonderDiscovery,
        value: FIRST_FINDER_HAPPINESS,
        scope: 'player',
      })
    )
  );
};

export default registerDiscovery;
