"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.improvementGuard = exports.warmingGuard = exports.seatGuard = exports.entryGuard = exports.isWonderSquare = void 0;
const Built_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Built"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Removed_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Removed"));
const WarmedTerrain_1 = __importDefault(require("@civ-clone/base-global-warming/Rules/WarmedTerrain"));
const naturalWonderOn_1 = __importDefault(require("./naturalWonderOn"));
// What keeps a natural wonder's square as it is, in one place: the engine's seams for what may stand on a square and
//  where a player may start are new, and their shape may still change.
/** Whether `tile` has a natural wonder: nothing may stand on it, start on it, or change its terrain. */
const isWonderSquare = (terrainFeatures) => (tile) => (0, naturalWonderOn_1.default)(tile, terrainFeatures) !== null;
exports.isWonderSquare = isWonderSquare;
/**
 * The rule refusing a unit the square of a natural wonder: whatever moves it there (a step, a landing, a route that
 *  ends there) asks the engine's entry rule, given the unit, the square it is on and the square it would enter.
 */
const entryGuard = (Rule, terrainFeatures) => new Rule('core-natural-wonder:unit/enter/not-a-wonder', new Criterion_1.default((unit, from, to) => (0, exports.isWonderSquare)(terrainFeatures)(to)), new Effect_1.default(() => false));
exports.entryGuard = entryGuard;
/** The rule refusing a player a start on the square of a natural wonder, given the square the picker considers. */
const seatGuard = (Rule, terrainFeatures) => new Rule('core-natural-wonder:player/start/not-a-wonder', new Criterion_1.default((...[tile]) => (0, exports.isWonderSquare)(terrainFeatures)(tile)), new Effect_1.default(() => false));
exports.seatGuard = seatGuard;
/**
 * Global warming leaves a natural wonder's square as it is: the first terrain a `WarmedTerrain` rule names decides, and
 *  this one comes before a rule set's (`High`), naming the square's own, which leaves it unchanged.
 */
const warmingGuard = (terrainFeatures) => new WarmedTerrain_1.default('core-natural-wonder:world/warmed-terrain/not-a-wonder', new High_1.default(), new Criterion_1.default((tile) => (0, exports.isWonderSquare)(terrainFeatures)(tile)), new Effect_1.default((tile) => tile.terrain().constructor));
exports.warmingGuard = warmingGuard;
/**
 * Nothing built stays on a natural wonder's square: a tile improvement put there (pollution, which no unit makes) is
 *  taken straight off again, as the rule set takes one off (`Removed`). After the rule set's own `Built` rules (`Low`),
 *  so that it is there to take off.
 */
const improvementGuard = (terrainFeatures, rules) => new Built_1.default('core-natural-wonder:tile-improvement/built/not-on-a-wonder', new Low_1.default(), new Criterion_1.default((tile) => (0, exports.isWonderSquare)(terrainFeatures)(tile)), new Effect_1.default((tile, tileImprovement) => {
    rules.process(Removed_1.default, tile, tileImprovement);
}));
exports.improvementGuard = improvementGuard;
//# sourceMappingURL=guards.js.map