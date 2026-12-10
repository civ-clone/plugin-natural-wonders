"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.naturalWonderDiscoveries = exports.NaturalWonderDiscoveryRegistry = exports.NaturalWonderDiscovery = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A player's discovery of a natural wonder: which, by whom, on which turn, and whether they were the first to. */
class NaturalWonderDiscovery extends DataObject_1.DataObject {
    constructor(wonder, player, turn, first) {
        super();
        this._wonder = wonder;
        this._player = player;
        this._turn = turn;
        this._first = first;
        this.addKey('first', 'player', 'turn', 'wonder');
    }
    first() {
        return this._first;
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
exports.NaturalWonderDiscovery = NaturalWonderDiscovery;
/** The natural wonders discovered in a game, one record for each wonder a player has discovered. */
class NaturalWonderDiscoveryRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(NaturalWonderDiscovery);
    }
    /** `player`'s discovery of `wonder`, or `null`. */
    by(wonder, player) {
        var _a;
        return ((_a = this.entries().find((discovery) => discovery.wonder() === wonder && discovery.player() === player)) !== null && _a !== void 0 ? _a : null);
    }
    /** The discoveries of `wonder`, first first. */
    of(wonder) {
        return this.entries().filter((discovery) => discovery.wonder() === wonder);
    }
}
exports.NaturalWonderDiscoveryRegistry = NaturalWonderDiscoveryRegistry;
/** The natural wonders discovered in a game, saved with it. */
exports.naturalWonderDiscoveries = (0, Extension_1.defineExtension)('core-natural-wonder:discoveries', {
    create: () => new NaturalWonderDiscoveryRegistry(),
    disposition: 'state',
});
exports.default = NaturalWonderDiscovery;
//# sourceMappingURL=Discovery.js.map