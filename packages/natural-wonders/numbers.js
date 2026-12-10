'use strict';
// What discovering a natural wonder brings: Dom's rules, after Civilization V (Brave New World).
//
// In Civilization V, every player who discovers a natural wonder, first or not, gains 1 Happiness for good
//  (`HAPPINESS_PER_NATURAL_WONDER` in its `GlobalDefines.xml`, counted by `CvPlayer::GetHappinessFromNaturalWonders`).
//  A first finder's gold is a wonder's own (`FirstFinderGold` in `CIV5Features.xml`), which none of these wonders has.
//  The only gold for discovering one is Spain's trait (`TRAIT_SEVEN_CITIES`): 250 to the first finder, 100 to a
//  later one.
//
// Here, the first time a player is the first to discover a wonder, every city of theirs is happier for good, those
//  founded later too. Every other discovery brings gold, Spain's numbers for everyone.
Object.defineProperty(exports, '__esModule', { value: true });
exports.LATER_FINDER_GOLD =
  exports.FIRST_FINDER_GOLD =
  exports.FIRST_FINDER_HAPPINESS =
    void 0;
/** The citizens made happy in each city of a player who was first to discover a natural wonder, once per player. */
exports.FIRST_FINDER_HAPPINESS = 1;
/** The gold a player gains for being the first to discover a natural wonder, once they've had their happiness. */
exports.FIRST_FINDER_GOLD = 250;
/** The gold a player gains for discovering a natural wonder someone else discovered first. */
exports.LATER_FINDER_GOLD = 100;
//# sourceMappingURL=numbers.js.map
