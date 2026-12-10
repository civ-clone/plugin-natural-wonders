import { FIRST_FINDER_GOLD, LATER_FINDER_GOLD } from './numbers';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import NaturalWonderDiscovered from '@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered';
import NaturalWonderDiscovery from '@civ-clone/core-natural-wonder/Discovery';

/** The event a discovery is told by, with the discovery and the gold it brought: the UI package's notice. */
export const DISCOVERED_EVENT = 'natural-wonders:discovered';

/** The gold `discovery` brings its player. */
export const finderGold = (discovery: NaturalWonderDiscovery): number =>
  discovery.first() ? FIRST_FINDER_GOLD : LATER_FINDER_GOLD;

/**
 * A player who discovers a natural wonder in `game` gains its finder's gold (`finderGold`), in their treasury, and
 *  the discovery is told (`DISCOVERED_EVENT`). A player with no gold treasury (a rule set without one) gains nothing,
 *  and is still told.
 */
export const registerDiscovery = (game: Game): void => {
  game.rules.register(
    new NaturalWonderDiscovered(
      'natural-wonders:natural-wonder/discovered/finder-gold',
      new Effect((discovery: NaturalWonderDiscovery): void => {
        let gold = 0;

        try {
          game.playerTreasuries
            .getByPlayerAndType(discovery.player(), Gold)
            .add(finderGold(discovery));

          gold = finderGold(discovery);
        } catch (error) {
          // No gold treasury: nothing to add to.
        }

        game.engine.emit(DISCOVERED_EVENT, discovery, gold);
      })
    )
  );
};

export default registerDiscovery;
