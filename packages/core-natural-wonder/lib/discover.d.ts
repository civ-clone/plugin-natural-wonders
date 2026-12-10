import NaturalWonderDiscovery from '../Discovery';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * `player` sees `tile`: if it has a natural wonder they haven't discovered, they discover it now, first if nobody has
 *  before them, and `NaturalWonderDiscovered` is processed with the record. The barbarians discover nothing, and
 *  neither come before anyone else's discovery. Returns the new record, or `null`.
 *
 * Asked whenever a player first sees a square (`VisibilityChanged`), however they come to: a unit's or a city's
 *  sight, a map shared, or the whole map revealed. Players who see a square in the same turn discover it in the order
 *  the engine shows it to them, the first of them first.
 */
export declare const discover: (
  game: Game,
  tile: Tile,
  player: Player
) => NaturalWonderDiscovery | null;
export default discover;
