import Game from '@civ-clone/core-game/Game';
/**
 * Natural wonders and Religion together in `game`: the world's candidates gain Mount Sinai, Mount Kailash and Sri
 *  Pada, which only a game with faith has, and Mount Fuji and Uluru give the faith Civilization V's do. The numbers are
 *  Civilization V's (Brave New World): Mount Sinai 8 faith; Mount Kailash 6 faith and 2 happiness; Sri Pada 2 food, 4
 *  faith and 2 happiness; Mount Fuji 3 faith beside its gold and culture; Uluru 6 faith beside its food. Happiness from
 *  a square has no place in these rules.
 */
export declare const register: (game: Game) => void;
export default register;
