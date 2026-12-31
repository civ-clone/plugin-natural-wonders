# plugin-natural-wonders

Natural wonders for [civ-clone](https://civ.one), as a plugin in a repository of its own, shaped like
civ-clone/plugin-religion.

When you tick the add-on in New Game's Rules section, for any set, the world gets a few of the Earth's natural wonders:

- **Placed once the land is made** (`Shaped`), before anyone starts. On a random world there are between 2 and 7,
  depending on how much land there is, as in Civilization V, each on a tile that suits it and well apart. On the
  Earth's maps every one stands at its real place, from its latitude and longitude (the engine's `EarthLocation`
  rules): the tile there, or the nearest within 3 steps that suits it, land for a mountain and the sea off a coast
  for a reef or an island volcano (or the open sea where there's no coast that near). One with no such tile is left
  out. Placement uses the game's random numbers, so a seeded game places them the same way every time.
- **Each one is a tile a city can work.** It gives its terrain's yields plus the wonder's own. No unit can enter it
  (the engine's `CanEnter`), so no unit can improve it or change its terrain, and no player starts on it
  (`StartTileAllowed`). Global warming leaves it as it is. Anything built on it, pollution included, is taken off
  again, and so is any special resource or goody hut the rule set puts there. On the Earth's maps, none stands on or
  beside a tile the map fixes for a player to start on (`EarthStartSquares`, answered for each set's Earth). A unit the rules put straight onto a tile (a barbarian
  landing, say) isn't asked, but can still leave it.
- **Discovering one** means seeing its tile for the first time.
  - The first time you're the first to discover a wonder, every one of your cities gets one more happy citizen for
    good, including cities you found later.
  - After that, being first again gives you 250 gold.
  - Discovering a wonder someone else found first gives you 100 gold.
  - The barbarians discover nothing.
  - Who discovered each wonder, who was first, and who has had the happiness are all saved with the game.

| Wonder             | Its tile gives                              | Civilization V (Brave New World)        |
| ------------------ | ------------------------------------------- | --------------------------------------- |
| Mount Fuji         | 2 Trade (+3 Faith with Religion)            | 2 gold, 3 culture, 3 faith              |
| Great Barrier Reef | 2 Food, 1 Production, 3 Trade               | 2 food, 1 production, 1 gold, 2 science |
| Old Faithful       | 2 Trade                                     | 2 science, 3 happiness                  |
| Uluru              | 2 Food (+6 Faith with Religion)             | 2 food, 6 faith                         |
| Krakatoa           | 5 Trade                                     | 5 science                               |
| Mount Kilimanjaro  | 3 Food                                      | 3 food, 2 culture, a unit promotion     |
| Mount Sinai        | 8 Faith (with Religion only)                | 8 faith                                 |
| Mount Kailash      | 6 Faith, 4 Luxuries (Religion only)         | 6 faith, 2 happiness                    |
| Sri Pada           | 2 Food, 4 Faith, 4 Luxuries (Religion only) | 2 food, 4 faith, 2 happiness            |

Gold and science become Trade. These rules have no culture, and a tile can't give happiness, so those are left out,
except that Mount Kailash's and Sri Pada's 2 happiness become 4 Luxuries for the city working the tile: 2 more happy
citizens in Civilization and Civilization II, more with a Marketplace. Faith, and the three holy mountains, come only
when Religion (civ-clone/plugin-religion) is ticked too.

## Packages

| Package                                                                        | What it is                                                                                                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| [`@civ-clone/core-natural-wonder`](packages/core-natural-wonder)               | `NaturalWonder`, the candidates, placement, the guards and discoveries.                                                |
| `@civ-clone/base-natural-wonder-*`                                             | One package per wonder: its class, the terrain it stands on, its yields and where it really is.                        |
| [`@civ-clone/natural-wonders`](packages/natural-wonders)                       | The add-on: the six wonders and the discovery bonus.                                                                   |
| [`@civ-clone/natural-wonders-religion`](packages/natural-wonders-religion)     | Mount Sinai, Mount Kailash and Sri Pada, and Mount Fuji's and Uluru's faith, when Religion is in the game too.         |
| [`@civ-clone/natural-wonders-civ1-earth`](packages/natural-wonders-civ1-earth) | The start tiles of Civilization's Earths, square and hexagonal, which no wonder stands on or beside.                   |
| [`@civ-clone/natural-wonders-civ2-earth`](packages/natural-wonders-civ2-earth) | The start tiles of Civilization II's Earth, likewise.                                                                  |
| [`@civ-clone/ui-natural-wonders`](packages/ui-natural-wonders)                 | What a player sees: the wonders on the 2D and 3D maps, their Civilopedia pages, their names and the discovery notices. |

The engine packages it builds on are peer dependencies, so a game has one copy of each.

`ui-natural-wonders` is compiled by web-renderer's build, as `ui-religion` is, so it isn't built here. Its sprites are one
per wonder for each pixel-art pack (square, hexagonal and isometric), drawn by
`packages/ui-natural-wonders/tools/drawWonders.js`, and for Civilization's, Civilization II's and Civilization III's imported
sets, drawn by `drawCiv1.js` and `drawCiv2.js` there; run them to redraw `art/`.

## Building and testing

pnpm waits a day before installing a new release, except our own packages (`@civ-clone`), which are often only
minutes old. The workspace file that says so is gitignored, so write it first, as CI does:

```bash
cat > pnpm-workspace.yaml <<'YAML'
minimumReleaseAge: 1440
minimumReleaseAgeStrict: true
minimumReleaseAgeExclude:
  - '@civ-clone/*'
YAML
pnpm install --ignore-scripts
npm run build
npm test
```

`npm test` runs the packages' own tests. The integration checks run in a checkout of civ-clone/web-renderer that has
been installed with `pnpm install`, along with a checkout of civ-clone/plugin-religion:

```bash
node integration/run.js ../web-renderer ../plugin-religion
```

The run installs the packages the way any installed plugin is found, then plays four-player games: unticked and ticked;
both add-ons on the Earth; every map of the Earth; and every set the add-on is offered for. It checks:

- where the wonders are and what their tiles give, and on the Earth that each is at its real place;
- that no unit or city is ever on a wonder's tile;
- the discoveries, and the notices each player is sent about them;
- that the UI package is found with the add-on, and its Civilopedia pages;
- that a save loads again;
- that a save made with the add-on is refused without it.

`NW_FULL=1` also plays a game to its end. Nothing in the checkout is committed.
