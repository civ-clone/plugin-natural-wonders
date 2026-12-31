"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _NaturalWonderCandidates_candidates;
Object.defineProperty(exports, "__esModule", { value: true });
exports.candidatesOf = exports.NaturalWonderCandidates = exports.domainOf = exports.NaturalWonderCandidateError = void 0;
const NaturalWonder_1 = __importDefault(require("./NaturalWonder"));
const Types_1 = require("@civ-clone/core-terrain/Types");
/** Thrown by `NaturalWonderCandidates.register` for a candidate it refuses, adding nothing. */
class NaturalWonderCandidateError extends TypeError {
}
exports.NaturalWonderCandidateError = NaturalWonderCandidateError;
/** Whether `TerrainType` is land or water, or is all land or all water (`Land`, `Water`), or `null` for neither. */
const domainOf = (TerrainType) => TerrainType.prototype instanceof Types_1.Land || TerrainType === Types_1.Land
    ? 'land'
    : TerrainType.prototype instanceof Types_1.Water ||
        TerrainType === Types_1.Water
        ? 'water'
        : null;
exports.domainOf = domainOf;
/**
 * The natural wonders a game's world can be given, in the order they were registered: what the placement rule draws
 *  from as the world is made. Not saved: a world's wonders are its terrain's features once it is made, and a save
 *  carries those.
 */
class NaturalWonderCandidates {
    constructor() {
        _NaturalWonderCandidates_candidates.set(this, []);
    }
    entries() {
        return [...__classPrivateFieldGet(this, _NaturalWonderCandidates_candidates, "f")];
    }
    /** The candidate for `Wonder`, or `null`. */
    get(Wonder) {
        var _a;
        return ((_a = __classPrivateFieldGet(this, _NaturalWonderCandidates_candidates, "f").find((candidate) => candidate.Wonder === Wonder)) !== null && _a !== void 0 ? _a : null);
    }
    /**
     * Adds each of `candidates`, checked first, all or none: a class that isn't a `NaturalWonder`, or whose name another
     *  candidate has; no terrain to sit on; terrains of both kinds, or a `becomes` of another kind from them; or a real
     *  place that isn't one.
     */
    register(...candidates) {
        const names = new Set(__classPrivateFieldGet(this, _NaturalWonderCandidates_candidates, "f").map((candidate) => candidate.Wonder.name));
        candidates.forEach((candidate) => {
            var _a;
            const { Wonder, sitsOn, becomes, at } = candidate !== null && candidate !== void 0 ? candidate : {}, name = (_a = Wonder === null || Wonder === void 0 ? void 0 : Wonder.name) !== null && _a !== void 0 ? _a : '';
            if (typeof Wonder !== 'function' ||
                !(Wonder.prototype instanceof NaturalWonder_1.default)) {
                throw new NaturalWonderCandidateError(`NaturalWonderCandidates: ${String(name || Wonder)} isn't a NaturalWonder (is a second copy of @civ-clone/core-natural-wonder installed?).`);
            }
            if (names.has(name)) {
                throw new NaturalWonderCandidateError(`NaturalWonderCandidates: there's a candidate named ${name} already.`);
            }
            if (!Array.isArray(sitsOn) || sitsOn.length === 0) {
                throw new NaturalWonderCandidateError(`NaturalWonderCandidates: ${name} sits on no terrain.`);
            }
            const domains = new Set([...sitsOn, ...(becomes === undefined ? [] : [becomes])].map((TerrainType) => typeof TerrainType === 'function' ? (0, exports.domainOf)(TerrainType) : null));
            if (domains.size !== 1 || domains.has(null)) {
                throw new NaturalWonderCandidateError(`NaturalWonderCandidates: ${name}'s terrains must all be land, or all water: its square's kind can't change once the world's land masses are made.`);
            }
            if (typeof (at === null || at === void 0 ? void 0 : at.latitude) !== 'number' ||
                typeof (at === null || at === void 0 ? void 0 : at.longitude) !== 'number' ||
                !(Math.abs(at.latitude) <= 90) ||
                !(Math.abs(at.longitude) <= 180)) {
                throw new NaturalWonderCandidateError(`NaturalWonderCandidates: ${name}'s real place isn't one: ${JSON.stringify(at)}.`);
            }
            names.add(name);
        });
        __classPrivateFieldGet(this, _NaturalWonderCandidates_candidates, "f").push(...candidates.map((candidate) => ({
            ...candidate,
            sitsOn: [...candidate.sitsOn],
            at: { ...candidate.at },
        })));
    }
}
exports.NaturalWonderCandidates = NaturalWonderCandidates;
_NaturalWonderCandidates_candidates = new WeakMap();
const byGame = new WeakMap();
/** `game`'s natural wonder candidates, made the first time they are asked for. */
const candidatesOf = (game) => {
    let candidates = byGame.get(game);
    if (candidates === undefined) {
        candidates = new NaturalWonderCandidates();
        byGame.set(game, candidates);
    }
    return candidates;
};
exports.candidatesOf = candidatesOf;
exports.default = NaturalWonderCandidates;
//# sourceMappingURL=Candidates.js.map