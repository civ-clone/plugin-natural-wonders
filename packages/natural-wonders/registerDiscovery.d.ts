import Game from '@civ-clone/core-game/Game';
/** The event a discovery is told by, with the discovery and what it brought (`DiscoveryBonus`): the UI's notice. */
export declare const DISCOVERED_EVENT = 'natural-wonders:discovered';
/**
 * What a discovery brought its player: happiness in all their cities (their first first discovery), or gold (any
 *  other, `gold` of it: 0 for a player with no gold treasury).
 */
export type DiscoveryBonus =
  | {
      bonus: 'happiness';
      happiness: number;
    }
  | {
      bonus: 'gold';
      gold: number;
    };
/**
 * A player who discovers a natural wonder in `game` gains:
 *  - the first time they are the first to discover one, `FIRST_FINDER_HAPPINESS` happy citizens in every city of
 *    theirs, for good, those they found later too (`happinessBonuses` records it, once a player);
 *  - for being first again, `FIRST_FINDER_GOLD` gold;
 *  - for discovering one someone found first, `LATER_FINDER_GOLD` gold.
 * Each discovery is told (`DISCOVERED_EVENT`), with what it brought.
 */
export declare const registerDiscovery: (game: Game) => void;
export default registerDiscovery;
