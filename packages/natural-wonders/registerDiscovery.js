'use strict';
var __createBinding =
  (this && this.__createBinding) ||
  (Object.create
    ? function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (
          !desc ||
          ('get' in desc ? !m.__esModule : desc.writable || desc.configurable)
        ) {
          desc = {
            enumerable: true,
            get: function () {
              return m[k];
            },
          };
        }
        Object.defineProperty(o, k2, desc);
      }
    : function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
      });
var __setModuleDefault =
  (this && this.__setModuleDefault) ||
  (Object.create
    ? function (o, v) {
        Object.defineProperty(o, 'default', { enumerable: true, value: v });
      }
    : function (o, v) {
        o['default'] = v;
      });
var __importStar =
  (this && this.__importStar) ||
  (function () {
    var ownKeys = function (o) {
      ownKeys =
        Object.getOwnPropertyNames ||
        function (o) {
          var ar = [];
          for (var k in o)
            if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
          return ar;
        };
      return ownKeys(o);
    };
    return function (mod) {
      if (mod && mod.__esModule) return mod;
      var result = {};
      if (mod != null)
        for (var k = ownKeys(mod), i = 0; i < k.length; i++)
          if (k[i] !== 'default') __createBinding(result, mod, k[i]);
      __setModuleDefault(result, mod);
      return result;
    };
  })();
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.registerDiscovery = exports.DISCOVERED_EVENT = void 0;
const numbers_1 = require('./numbers');
const HappinessBonus_1 = __importStar(require('./HappinessBonus'));
const Yield_1 = __importDefault(require('@civ-clone/core-city/Rules/Yield'));
const Criterion_1 = __importDefault(require('@civ-clone/core-rule/Criterion'));
const Description_1 = __importDefault(
  require('@civ-clone/core-rule/Description')
);
const Effect_1 = __importDefault(require('@civ-clone/core-rule/Effect'));
const Gold_1 = __importDefault(require('@civ-clone/base-city-yield-gold/Gold'));
const Happiness_1 = __importDefault(
  require('@civ-clone/base-city-yield-happiness/Happiness')
);
const NaturalWonder_1 = __importDefault(
  require('@civ-clone/core-natural-wonder/NaturalWonder')
);
const NaturalWonderDiscovered_1 = __importDefault(
  require('@civ-clone/core-natural-wonder/Rules/NaturalWonderDiscovered')
);
/** The event a discovery is told by, with the discovery and what it brought (`DiscoveryBonus`): the UI's notice. */
exports.DISCOVERED_EVENT = 'natural-wonders:discovered';
/**
 * A player who discovers a natural wonder in `game` gains:
 *  - the first time they are the first to discover one, `FIRST_FINDER_HAPPINESS` happy citizens in every city of
 *    theirs, for good, those they found later too (`happinessBonuses` records it, once a player);
 *  - for being first again, `FIRST_FINDER_GOLD` gold;
 *  - for discovering one someone found first, `LATER_FINDER_GOLD` gold.
 * Each discovery is told (`DISCOVERED_EVENT`), with what it brought.
 */
const registerDiscovery = (game) => {
  // Saved with the game, so a load can make them again.
  game.classes.register(HappinessBonus_1.default);
  const bonusOf = (discovery) => {
    const bonuses = game.extension(HappinessBonus_1.happinessBonuses),
      player = discovery.player();
    if (discovery.first() && bonuses.byPlayer(player) === null) {
      bonuses.register(
        new HappinessBonus_1.default(
          player,
          discovery.wonder(),
          discovery.turn()
        )
      );
      return {
        bonus: 'happiness',
        happiness: numbers_1.FIRST_FINDER_HAPPINESS,
      };
    }
    const gold = discovery.first()
      ? numbers_1.FIRST_FINDER_GOLD
      : numbers_1.LATER_FINDER_GOLD;
    try {
      game.playerTreasuries
        .getByPlayerAndType(player, Gold_1.default)
        .add(gold);
    } catch (error) {
      // No gold treasury: nothing to add to.
      return { bonus: 'gold', gold: 0 };
    }
    return { bonus: 'gold', gold };
  };
  game.rules.register(
    new NaturalWonderDiscovered_1.default(
      'natural-wonders:natural-wonder/discovered/bonus',
      new Effect_1.default((discovery) => {
        game.engine.emit(
          exports.DISCOVERED_EVENT,
          discovery,
          bonusOf(discovery)
        );
      })
    ),
    new Yield_1.default(
      'natural-wonders:city/yield/first-finder-happiness',
      new Criterion_1.default(
        (city) =>
          game
            .extension(HappinessBonus_1.happinessBonuses)
            .byPlayer(city.player()) !== null
      ),
      new Effect_1.default(
        () =>
          new Happiness_1.default(
            numbers_1.FIRST_FINDER_HAPPINESS,
            NaturalWonder_1.default.name
          )
      ),
      new Description_1.default({
        type: 'happy',
        subject: NaturalWonder_1.default,
        value: numbers_1.FIRST_FINDER_HAPPINESS,
        scope: 'player',
      })
    )
  );
};
exports.registerDiscovery = registerDiscovery;
exports.default = exports.registerDiscovery;
//# sourceMappingURL=registerDiscovery.js.map
