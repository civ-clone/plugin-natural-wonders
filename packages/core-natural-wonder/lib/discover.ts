import NaturalWonderDiscovery, { naturalWonderDiscoveries } from '../Discovery';
import Game from '@civ-clone/core-game/Game';
import NaturalWonderDiscovered from '../Rules/NaturalWonderDiscovered';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import naturalWonderOn from './naturalWonderOn';

/**
 * `player` sees `tile`: if it has a natural wonder they haven't discovered, they discover it now, first if nobody has
 *  before them, and `NaturalWonderDiscovered` is processed with the record. The barbarians discover nothing, and
 *  neither come before anyone else's discovery. Returns the new record, or `null`.
 *
 * Asked whenever a player first sees a square (`VisibilityChanged`), however they come to: a unit's or a city's
 *  sight, a map shared, or the whole map revealed. Players who see a square in the same turn discover it in the order
 *  the engine shows it to them, the first of them first.
 */
export const discover = (
  game: Game,
  tile: Tile,
  player: Player
): NaturalWonderDiscovery | null => {
  const wonder = naturalWonderOn(tile, game.terrainFeatures);

  if (wonder === null || isBarbarian(player)) {
    return null;
  }

  const discoveries = game.extension(naturalWonderDiscoveries);

  if (discoveries.by(wonder, player) !== null) {
    return null;
  }

  const discovery = new NaturalWonderDiscovery(
    wonder,
    player,
    game.turn.value(),
    discoveries.of(wonder).length === 0
  );

  discoveries.register(discovery);
  game.rules.process(NaturalWonderDiscovered, discovery);

  return discovery;
};

export default discover;
