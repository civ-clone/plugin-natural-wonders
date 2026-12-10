import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import NaturalWonder from './NaturalWonder';
import Player from '@civ-clone/core-player/Player';
/** A player's discovery of a natural wonder: which, by whom, on which turn, and whether they were the first to. */
export declare class NaturalWonderDiscovery extends DataObject {
    private _first;
    private _player;
    private _turn;
    private _wonder;
    constructor(wonder: NaturalWonder, player: Player, turn: number, first: boolean);
    first(): boolean;
    player(): Player;
    turn(): number;
    wonder(): NaturalWonder;
}
/** The natural wonders discovered in a game, one record for each wonder a player has discovered. */
export declare class NaturalWonderDiscoveryRegistry extends EntityRegistry<NaturalWonderDiscovery> {
    constructor();
    /** `player`'s discovery of `wonder`, or `null`. */
    by(wonder: NaturalWonder, player: Player): NaturalWonderDiscovery | null;
    /** The discoveries of `wonder`, first first. */
    of(wonder: NaturalWonder): NaturalWonderDiscovery[];
}
/** The natural wonders discovered in a game, saved with it. */
export declare const naturalWonderDiscoveries: import("@civ-clone/core-game/Extension").Extension<NaturalWonderDiscoveryRegistry>;
export default NaturalWonderDiscovery;
