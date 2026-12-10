"use strict";
// What discovering a natural wonder brings, as Civilization V (Brave New World) gives it, where these rules have it.
//
// Civilization V gives every player who discovers a natural wonder, first or not, 1 Happiness for good
//  (`HAPPINESS_PER_NATURAL_WONDER` in its `GlobalDefines.xml`, counted by `CvPlayer::GetHappinessFromNaturalWonders`).
//  A first finder's gold is a wonder's own (`FirstFinderGold` in `CIV5Features.xml`): none of these wonders has any;
//  only El Dorado does. The only gold for discovering one is Spain's trait (`TRAIT_SEVEN_CITIES`): 250 to the first
//  finder, 100 to a later one.
//
// These rules have no happiness a player holds, so a discovery brings gold instead, Spain's numbers for everyone: a
//  choice to be made, not Civilization V's.
Object.defineProperty(exports, "__esModule", { value: true });
exports.LATER_FINDER_GOLD = exports.FIRST_FINDER_GOLD = void 0;
/** The gold the first player to discover a natural wonder gains. */
exports.FIRST_FINDER_GOLD = 250;
/** The gold each later player to discover a natural wonder gains. */
exports.LATER_FINDER_GOLD = 100;
//# sourceMappingURL=numbers.js.map