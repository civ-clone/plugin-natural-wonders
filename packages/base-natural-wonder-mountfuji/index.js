'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.register =
  exports.yields =
  exports.candidate =
  exports.MountFuji =
    void 0;
const register_1 = require('@civ-clone/core-natural-wonder/register');
const Mountains_1 = __importDefault(
  require('@civ-clone/base-terrain-mountains/Mountains')
);
const Hills_1 = __importDefault(require('@civ-clone/base-terrain-hills/Hills'));
const Trade_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-trade/Trade')
);
const MountFuji_1 = __importDefault(require('./MountFuji'));
exports.MountFuji = MountFuji_1.default;
const earth_1 = __importDefault(require('./earth'));
/** Where Mount Fuji may stand: a peak in Japan. */
exports.candidate = {
  Wonder: MountFuji_1.default,
  sitsOn: [Mountains_1.default, Hills_1.default],
  becomes: Mountains_1.default,
  earth: earth_1.default,
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 gold, 3 culture, 3 faith.
 *  Its gold is trade here. Culture has no place in these rules. Its faith is given with Religion (`natural-wonders-religion`).
 */
exports.yields = [[Trade_1.default, 2]];
/** Mount Fuji in `game`: a candidate for its world, and what its square gives. */
const register = (game) =>
  (0, register_1.registerNaturalWonder)(
    game,
    'base-natural-wonder-mountfuji',
    exports.candidate,
    exports.yields
  );
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map
