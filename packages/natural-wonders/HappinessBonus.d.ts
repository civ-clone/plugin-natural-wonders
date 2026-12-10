import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import NaturalWonder from '@civ-clone/core-natural-wonder/NaturalWonder';
import Player from '@civ-clone/core-player/Player';
/** A player's happiness for being the first to discover a natural wonder: which wonder brought it, and on which turn. */
export declare class NaturalWonderHappinessBonus extends DataObject {
    private _player;
    private _turn;
    private _wonder;
    constructor(player: Player, wonder: NaturalWonder, turn: number);
    player(): Player;
    turn(): number;
    wonder(): NaturalWonder;
}
/** The players who have had their happiness for a first discovery: each once. */
export declare class NaturalWonderHappinessBonusRegistry extends EntityRegistry<NaturalWonderHappinessBonus> {
    constructor();
    /** `player`'s bonus, or `null` if they haven't had it. */
    byPlayer(player: Player): NaturalWonderHappinessBonus | null;
}
/** Who has had their happiness for a first discovery, saved with the game. */
export declare const happinessBonuses: import("@civ-clone/core-game/Extension").Extension<NaturalWonderHappinessBonusRegistry>;
export default NaturalWonderHappinessBonus;
