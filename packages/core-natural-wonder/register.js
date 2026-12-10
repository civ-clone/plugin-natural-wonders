'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.registerNaturalWonder =
  exports.wonderYieldRules =
  exports.registerNaturalWonders =
    void 0;
const guards_1 = require('./lib/guards');
const Criterion_1 = __importDefault(require('@civ-clone/core-rule/Criterion'));
const Description_1 = __importDefault(
  require('@civ-clone/core-rule/Description')
);
const Effect_1 = __importDefault(require('@civ-clone/core-rule/Effect'));
const NaturalWonder_1 = __importDefault(require('./NaturalWonder'));
const Shaped_1 = __importDefault(require('@civ-clone/core-world/Rules/Shaped'));
const Yield_1 = __importDefault(require('@civ-clone/core-world/Rules/Yield'));
const Discovery_1 = __importDefault(require('./Discovery'));
const VisibilityChanged_1 = __importDefault(
  require('@civ-clone/core-player-world/Rules/Player/VisibilityChanged')
);
const Candidates_1 = require('./Candidates');
const discover_1 = __importDefault(require('./lib/discover'));
const naturalWonderOn_1 = __importDefault(require('./lib/naturalWonderOn'));
const place_1 = __importDefault(require('./lib/place'));
/**
 * Natural wonders in `game`: as its world is made, once its land is (`Shaped`), it is given wonders from its
 *  candidates (`candidatesOf`, which the wonders' own packages fill), with `game`'s random number generator. A player
 *  who first sees one discovers it, which is saved with the game (`naturalWonderDiscoveries`). Global warming leaves
 *  their squares as they are, and, with the engine's `guards`, no unit enters them and no player starts on them.
 */
const registerNaturalWonders = (game, guards = {}) => {
  game.classes.register(NaturalWonder_1.default, Discovery_1.default);
  game.rules.register(
    new Shaped_1.default(
      'core-natural-wonder:world/shaped/place-natural-wonders',
      new Effect_1.default((world) => {
        (0, place_1.default)({
          world,
          candidates: (0, Candidates_1.candidatesOf)(game).entries(),
          terrainFeatures: game.terrainFeatures,
          rules: game.rules,
          randomNumberGenerator: game.rng,
        });
      })
    ),
    (0, guards_1.warmingGuard)(game.terrainFeatures),
    // A player who sees a wonder's square for the first time discovers it (`discover`).
    new VisibilityChanged_1.default(
      'core-natural-wonder:player/visibility-changed/discover',
      new Effect_1.default((tile, player) => {
        (0, discover_1.default)(game, tile, player);
      })
    )
  );
  if (guards.entry !== undefined) {
    game.rules.register(
      (0, guards_1.entryGuard)(guards.entry, game.terrainFeatures)
    );
  }
  if (guards.seat !== undefined) {
    game.rules.register(
      (0, guards_1.seatGuard)(guards.seat, game.terrainFeatures)
    );
  }
};
exports.registerNaturalWonders = registerNaturalWonders;
/**
 * What a city working `Wonder`'s square gains of each of `yields`, on top of what the square's terrain gives, as a
 *  special resource's does, each a rule with the id `<owner>:tile/yield/<wonder>-<yield>`.
 */
const wonderYieldRules = (game, owner, Wonder, yields) =>
  yields
    .filter(([, value]) => value !== 0)
    .map(
      ([YieldType, value]) =>
        new Yield_1.default(
          `${owner}:tile/yield/${Wonder.name.toLowerCase()}-${YieldType.name.toLowerCase()}`,
          new Criterion_1.default(
            (tile) =>
              (0, naturalWonderOn_1.default)(
                tile,
                game.terrainFeatures
              ) instanceof Wonder
          ),
          new Effect_1.default(() => new YieldType(value, Wonder.name)),
          // What it gives, for the Civilopedia.
          new Description_1.default({
            type: 'terrain_yield',
            subject: Wonder,
            yield: YieldType,
            value,
          })
        )
    );
exports.wonderYieldRules = wonderYieldRules;
/**
 * A natural wonder in `game`: its class, saved and loaded as its terrain's feature; a candidate for its worlds; and
 *  what its square gives (`wonderYieldRules`).
 */
const registerNaturalWonder = (game, owner, candidate, yields) => {
  (0, Candidates_1.candidatesOf)(game).register(candidate);
  game.classes.register(candidate.Wonder);
  game.availableTerrainFeatures.register(candidate.Wonder);
  game.rules.register(
    ...(0, exports.wonderYieldRules)(game, owner, candidate.Wonder, yields)
  );
};
exports.registerNaturalWonder = registerNaturalWonder;
//# sourceMappingURL=register.js.map
