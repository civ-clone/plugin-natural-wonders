"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.happinessBonuses = exports.NaturalWonderHappinessBonusRegistry = exports.NaturalWonderHappinessBonus = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A player's happiness for being the first to discover a natural wonder: which wonder brought it, and on which turn. */
class NaturalWonderHappinessBonus extends DataObject_1.DataObject {
    constructor(player, wonder, turn) {
        super();
        this._player = player;
        this._wonder = wonder;
        this._turn = turn;
        this.addKey('player', 'turn', 'wonder');
    }
    player() {
        return this._player;
    }
    turn() {
        return this._turn;
    }
    wonder() {
        return this._wonder;
    }
}
exports.NaturalWonderHappinessBonus = NaturalWonderHappinessBonus;
/** The players who have had their happiness for a first discovery: each once. */
class NaturalWonderHappinessBonusRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(NaturalWonderHappinessBonus);
    }
    /** `player`'s bonus, or `null` if they haven't had it. */
    byPlayer(player) {
        var _a;
        return (_a = this.entries().find((bonus) => bonus.player() === player)) !== null && _a !== void 0 ? _a : null;
    }
}
exports.NaturalWonderHappinessBonusRegistry = NaturalWonderHappinessBonusRegistry;
/** Who has had their happiness for a first discovery, saved with the game. */
exports.happinessBonuses = (0, Extension_1.defineExtension)('natural-wonders:happiness-bonuses', {
    create: () => new NaturalWonderHappinessBonusRegistry(),
    disposition: 'state',
});
exports.default = NaturalWonderHappinessBonus;
//# sourceMappingURL=HappinessBonus.js.map