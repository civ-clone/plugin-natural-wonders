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
  exports.Kilimanjaro =
    void 0;
const register_1 = require('@civ-clone/core-natural-wonder/register');
const Mountains_1 = __importDefault(
  require('@civ-clone/base-terrain-mountains/Mountains')
);
const Hills_1 = __importDefault(require('@civ-clone/base-terrain-hills/Hills'));
const Grassland_1 = __importDefault(
  require('@civ-clone/base-terrain-grassland/Grassland')
);
const Plains_1 = __importDefault(
  require('@civ-clone/base-terrain-plains/Plains')
);
const Food_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-food/Food')
);
const Kilimanjaro_1 = __importDefault(require('./Kilimanjaro'));
exports.Kilimanjaro = Kilimanjaro_1.default;
const earth_1 = __importDefault(require('./earth'));
/** Where Mount Kilimanjaro may stand: a mountain in Tanzania. */
exports.candidate = {
  Wonder: Kilimanjaro_1.default,
  sitsOn: [
    Mountains_1.default,
    Hills_1.default,
    Grassland_1.default,
    Plains_1.default,
  ],
  becomes: Mountains_1.default,
  earth: earth_1.default,
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 3 food, 2 culture; units next to it learn to climb.
 *  Culture has no place in these rules, and its promotion for units is left out.
 */
exports.yields = [[Food_1.default, 3]];
/** Mount Kilimanjaro in `game`: a candidate for its world, and what its square gives. */
const register = (game) =>
  (0, register_1.registerNaturalWonder)(
    game,
    'base-natural-wonder-kilimanjaro',
    exports.candidate,
    exports.yields
  );
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map
