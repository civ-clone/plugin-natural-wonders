'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.register = exports.yields = exports.candidate = exports.Uluru = void 0;
const register_1 = require('@civ-clone/core-natural-wonder/register');
const Desert_1 = __importDefault(
  require('@civ-clone/base-terrain-desert/Desert')
);
const Plains_1 = __importDefault(
  require('@civ-clone/base-terrain-plains/Plains')
);
const Food_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-food/Food')
);
const Uluru_1 = __importDefault(require('./Uluru'));
exports.Uluru = Uluru_1.default;
const earth_1 = __importDefault(require('./earth'));
/** Where Uluru may stand: a sandstone monolith in central Australia. */
exports.candidate = {
  Wonder: Uluru_1.default,
  sitsOn: [Desert_1.default, Plains_1.default],
  earth: earth_1.default,
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 2 food, 6 faith.
 *  Its faith is given with Religion (`natural-wonders-religion`).
 */
exports.yields = [[Food_1.default, 2]];
/** Uluru in `game`: a candidate for its world, and what its square gives. */
const register = (game) =>
  (0, register_1.registerNaturalWonder)(
    game,
    'base-natural-wonder-uluru',
    exports.candidate,
    exports.yields
  );
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map
