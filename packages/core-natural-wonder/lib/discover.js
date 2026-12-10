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
exports.discover = void 0;
const Discovery_1 = __importStar(require('../Discovery'));
const NaturalWonderDiscovered_1 = __importDefault(
  require('../Rules/NaturalWonderDiscovered')
);
const isBarbarian_1 = __importDefault(
  require('@civ-clone/base-civilization-barbarian/isBarbarian')
);
const naturalWonderOn_1 = __importDefault(require('./naturalWonderOn'));
/**
 * `player` sees `tile`: if it has a natural wonder they haven't discovered, they discover it now, first if nobody has
 *  before them, and `NaturalWonderDiscovered` is processed with the record. The barbarians discover nothing, and
 *  neither come before anyone else's discovery. Returns the new record, or `null`.
 *
 * Asked whenever a player first sees a square (`VisibilityChanged`), however they come to: a unit's or a city's
 *  sight, a map shared, or the whole map revealed. Players who see a square in the same turn discover it in the order
 *  the engine shows it to them, the first of them first.
 */
const discover = (game, tile, player) => {
  const wonder = (0, naturalWonderOn_1.default)(tile, game.terrainFeatures);
  if (wonder === null || (0, isBarbarian_1.default)(player)) {
    return null;
  }
  const discoveries = game.extension(Discovery_1.naturalWonderDiscoveries);
  if (discoveries.by(wonder, player) !== null) {
    return null;
  }
  const discovery = new Discovery_1.default(
    wonder,
    player,
    game.turn.value(),
    discoveries.of(wonder).length === 0
  );
  discoveries.register(discovery);
  game.rules.process(NaturalWonderDiscovered_1.default, discovery);
  return discovery;
};
exports.discover = discover;
exports.default = exports.discover;
//# sourceMappingURL=discover.js.map
