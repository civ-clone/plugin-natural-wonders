import { MountKailash, MountSinai, SriPada } from './Wonders';
import {
  registerNaturalWonder,
  wonderYieldRules,
} from '@civ-clone/core-natural-wonder/register';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Food from '@civ-clone/base-terrain-yield-food/Food';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Game from '@civ-clone/core-game/Game';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import MountFuji from '@civ-clone/base-natural-wonder-mountfuji/MountFuji';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Tundra from '@civ-clone/base-terrain-tundra/Tundra';
import Uluru from '@civ-clone/base-natural-wonder-uluru/Uluru';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

const OWNER = 'natural-wonders-religion';

/**
 * Natural wonders and Religion together in `game`: the world's candidates gain Mount Sinai, Mount Kailash and Sri
 *  Pada, which only a game with faith has, and Mount Fuji and Uluru give the faith Civilization V's do. The numbers are
 *  Civilization V's (Brave New World): Mount Sinai 8 faith; Mount Kailash 6 faith and 2 happiness; Sri Pada 2 food, 4
 *  faith and 2 happiness; Mount Fuji 3 faith beside its gold and culture; Uluru 6 faith beside its food. Happiness from
 *  a square has no place in these rules.
 */
export const register = (game: Game): void => {
  registerNaturalWonder(
    game,
    OWNER,
    {
      Wonder: MountSinai,
      sitsOn: [Mountains, Hills, Desert],
      becomes: Mountains,
      // Jebel Musa, in the south of the Sinai peninsula.
      at: { latitude: 28.5394, longitude: 33.9753 },
    },
    [[Faith, 8]]
  );
  registerNaturalWonder(
    game,
    OWNER,
    {
      Wonder: MountKailash,
      sitsOn: [Mountains, Hills, Tundra],
      becomes: Mountains,
      at: { latitude: 31.0675, longitude: 81.3119 },
    },
    [[Faith, 6]]
  );
  registerNaturalWonder(
    game,
    OWNER,
    {
      Wonder: SriPada,
      sitsOn: [Mountains, Hills, Jungle, Forest],
      becomes: Mountains,
      // Adam's Peak, in Sri Lanka.
      at: { latitude: 6.8096, longitude: 80.4994 },
    },
    [
      [Food, 2],
      [Faith, 4],
    ]
  );

  game.rules.register(
    ...wonderYieldRules(game, OWNER, MountFuji, [[Faith, 3]]),
    ...wonderYieldRules(game, OWNER, Uluru, [[Faith, 6]])
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
