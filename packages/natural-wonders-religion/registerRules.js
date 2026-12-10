'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.register = void 0;
const Wonders_1 = require('./Wonders');
const register_1 = require('@civ-clone/core-natural-wonder/register');
const earth_1 = require('./earth');
const Desert_1 = __importDefault(
  require('@civ-clone/base-terrain-desert/Desert')
);
const Faith_1 = __importDefault(require('@civ-clone/base-yield-faith/Faith'));
const Food_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-food/Food')
);
const Forest_1 = __importDefault(
  require('@civ-clone/base-terrain-forest/Forest')
);
const Hills_1 = __importDefault(require('@civ-clone/base-terrain-hills/Hills'));
const Jungle_1 = __importDefault(
  require('@civ-clone/base-terrain-jungle/Jungle')
);
const MountFuji_1 = __importDefault(
  require('@civ-clone/base-natural-wonder-mountfuji/MountFuji')
);
const Mountains_1 = __importDefault(
  require('@civ-clone/base-terrain-mountains/Mountains')
);
const Tundra_1 = __importDefault(
  require('@civ-clone/base-terrain-tundra/Tundra')
);
const Uluru_1 = __importDefault(
  require('@civ-clone/base-natural-wonder-uluru/Uluru')
);
const defaultGame_1 = require('@civ-clone/core-game/defaultGame');
const OWNER = 'natural-wonders-religion';
/**
 * Natural wonders and Religion together in `game`: the world's candidates gain Mount Sinai, Mount Kailash and Sri
 *  Pada, which only a game with faith has, and Mount Fuji and Uluru give the faith Civilization V's do. The numbers are
 *  Civilization V's (Brave New World): Mount Sinai 8 faith; Mount Kailash 6 faith and 2 happiness; Sri Pada 2 food, 4
 *  faith and 2 happiness; Mount Fuji 3 faith beside its gold and culture; Uluru 6 faith beside its food. Happiness from
 *  a square has no place in these rules.
 */
const register = (game) => {
  (0, register_1.registerNaturalWonder)(
    game,
    OWNER,
    {
      Wonder: Wonders_1.MountSinai,
      sitsOn: [Mountains_1.default, Hills_1.default, Desert_1.default],
      becomes: Mountains_1.default,
      earth: earth_1.mountSinai,
    },
    [[Faith_1.default, 8]]
  );
  (0, register_1.registerNaturalWonder)(
    game,
    OWNER,
    {
      Wonder: Wonders_1.MountKailash,
      sitsOn: [Mountains_1.default, Hills_1.default, Tundra_1.default],
      becomes: Mountains_1.default,
      earth: earth_1.mountKailash,
    },
    [[Faith_1.default, 6]]
  );
  (0, register_1.registerNaturalWonder)(
    game,
    OWNER,
    {
      Wonder: Wonders_1.SriPada,
      sitsOn: [
        Mountains_1.default,
        Hills_1.default,
        Jungle_1.default,
        Forest_1.default,
      ],
      becomes: Mountains_1.default,
      earth: earth_1.sriPada,
    },
    [
      [Food_1.default, 2],
      [Faith_1.default, 4],
    ]
  );
  game.rules.register(
    ...(0, register_1.wonderYieldRules)(game, OWNER, MountFuji_1.default, [
      [Faith_1.default, 3],
    ]),
    ...(0, register_1.wonderYieldRules)(game, OWNER, Uluru_1.default, [
      [Faith_1.default, 6],
    ])
  );
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map
