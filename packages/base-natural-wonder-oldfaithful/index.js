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
  exports.OldFaithful =
    void 0;
const register_1 = require('@civ-clone/core-natural-wonder/register');
const Plains_1 = __importDefault(
  require('@civ-clone/base-terrain-plains/Plains')
);
const Grassland_1 = __importDefault(
  require('@civ-clone/base-terrain-grassland/Grassland')
);
const Tundra_1 = __importDefault(
  require('@civ-clone/base-terrain-tundra/Tundra')
);
const Hills_1 = __importDefault(require('@civ-clone/base-terrain-hills/Hills'));
const Forest_1 = __importDefault(
  require('@civ-clone/base-terrain-forest/Forest')
);
const Trade_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-trade/Trade')
);
const OldFaithful_1 = __importDefault(require('./OldFaithful'));
exports.OldFaithful = OldFaithful_1.default;
const earth_1 = __importDefault(require('./earth'));
/** Where Old Faithful may stand: a geyser in Yellowstone. */
exports.candidate = {
  Wonder: OldFaithful_1.default,
  sitsOn: [
    Plains_1.default,
    Grassland_1.default,
    Tundra_1.default,
    Hills_1.default,
    Forest_1.default,
  ],
  earth: earth_1.default,
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 science, 3 happiness while in your lands.
 *  Its science is trade here. Happiness from a square has no place in these rules.
 */
exports.yields = [[Trade_1.default, 2]];
/** Old Faithful in `game`: a candidate for its world, and what its square gives. */
const register = (game) =>
  (0, register_1.registerNaturalWonder)(
    game,
    'base-natural-wonder-oldfaithful',
    exports.candidate,
    exports.yields
  );
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map
