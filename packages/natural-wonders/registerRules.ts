import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerGreatBarrierReef from '@civ-clone/base-natural-wonder-greatbarrierreef';
import registerKilimanjaro from '@civ-clone/base-natural-wonder-kilimanjaro';
import registerKrakatoa from '@civ-clone/base-natural-wonder-krakatoa';
import registerMountFuji from '@civ-clone/base-natural-wonder-mountfuji';
import { registerNaturalWonders } from '@civ-clone/core-natural-wonder/register';
import registerOldFaithful from '@civ-clone/base-natural-wonder-oldfaithful';
import registerUluru from '@civ-clone/base-natural-wonder-uluru';
import guards from './guards';
import registerDiscovery from './registerDiscovery';

/**
 * Natural wonders in `game`: the world is given them as it is made, from Mount Fuji, the Great Barrier Reef, Old
 *  Faithful, Uluru, Krakatoa and Mount Kilimanjaro, in that order of candidates. A glue package adds more where
 *  another add-on is in the game too (Religion's three, `natural-wonders-religion`). A player who discovers one gains
 *  happiness or gold (`registerDiscovery`).
 */
export const register = (game: Game): void => {
  registerNaturalWonders(game, guards);
  registerDiscovery(game);

  [
    registerMountFuji,
    registerGreatBarrierReef,
    registerOldFaithful,
    registerUluru,
    registerKrakatoa,
    registerKilimanjaro,
  ].forEach((registerWonder) => registerWonder(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
