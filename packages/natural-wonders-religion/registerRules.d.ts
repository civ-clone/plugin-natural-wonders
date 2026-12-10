import Game from '@civ-clone/core-game/Game';
/**
 * Natural wonders and Religion together in `game`: the world's candidates gain Mount Sinai, Mount Kailash and Sri
 *  Pada, which only a game with faith has, and Mount Fuji and Uluru give the faith Civilization V's do. The numbers are
 *  Civilization V's (Brave New World): Mount Sinai 8 faith; Mount Kailash 6 faith; Sri Pada 2 food and 4 faith; Mount
 *  Fuji 3 faith beside its gold and culture; Uluru 6 faith beside its food. In place of Mount Kailash's and Sri Pada's
 *  2 happiness, which a square can't give in these rules, a city working either square gets 4 Luxuries: Civilization's
 *  and Civilization II's cities take every yield of the squares they work, and every 2 Luxuries make a citizen happier,
 *  so that's 2 happier citizens, more with a Marketplace.
 */
export declare const register: (game: Game) => void;
export default register;
