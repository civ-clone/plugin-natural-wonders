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
  exports.Krakatoa =
    void 0;
const register_1 = require('@civ-clone/core-natural-wonder/register');
const Ocean_1 = __importDefault(require('@civ-clone/base-terrain-ocean/Ocean'));
const Trade_1 = __importDefault(
  require('@civ-clone/base-terrain-yield-trade/Trade')
);
const Krakatoa_1 = __importDefault(require('./Krakatoa'));
exports.Krakatoa = Krakatoa_1.default;
const earth_1 = __importDefault(require('./earth'));
/** Where Krakatoa may stand: a volcanic island between Java and Sumatra. */
exports.candidate = {
  Wonder: Krakatoa_1.default,
  sitsOn: [Ocean_1.default],
  coast: true,
  earth: earth_1.default,
};
/**
 * What its square gives a city working it, on top of its terrain's. Civilization V's (Brave New World): 5 science.
 *  Its science is trade here. It stands on the sea, as Civilization V's does.
 */
exports.yields = [[Trade_1.default, 5]];
/** Krakatoa in `game`: a candidate for its world, and what its square gives. */
const register = (game) =>
  (0, register_1.registerNaturalWonder)(
    game,
    'base-natural-wonder-krakatoa',
    exports.candidate,
    exports.yields
  );
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=index.js.map
