'use strict';
// How many natural wonders a world is given, and where, where it isn't the Earth. Civilization V gives a Duel map 2 and a
//  Huge one 7 (its `Worlds` table's `NumNaturalWonders`: 2, 3, 3, 5, 6, 7 from Duel to Huge), about one for every 250
//  of a Standard map's squares of land. Here the count follows the land the world has, between the same two.
Object.defineProperty(exports, '__esModule', { value: true });
exports.POLE_ROWS =
  exports.WONDER_DISTANCE =
  exports.MOST_WONDERS =
  exports.FEWEST_WONDERS =
  exports.LAND_PER_WONDER =
    void 0;
/** The squares of land each natural wonder is given for. */
exports.LAND_PER_WONDER = 250;
/** The fewest natural wonders a world is given, where it has that many that fit. */
exports.FEWEST_WONDERS = 2;
/** The most natural wonders a world is given. */
exports.MOST_WONDERS = 7;
/** How far apart two natural wonders are at least, in squares. */
exports.WONDER_DISTANCE = 6;
/** The rows at each pole no natural wonder is placed in. */
exports.POLE_ROWS = 2;
//# sourceMappingURL=numbers.js.map
