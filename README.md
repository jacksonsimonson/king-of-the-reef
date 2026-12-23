# King of the Reef

Push a crab onto a pearl reef. Pull a rival off another. Decide which injured creatures are worth carrying into deeper water.

[Play in your browser](https://jacksonsimonson.github.io/king-of-the-reef/) · [Watch one tide](docs/media/shoreline.mp4) · [Game design](docs/GAME_DESIGN.md)

[![CI](https://github.com/jacksonsimonson/king-of-the-reef/actions/workflows/ci.yml/badge.svg)](https://github.com/jacksonsimonson/king-of-the-reef/actions/workflows/ci.yml)

![A Shoreline battle with both hands, an active whirlpool pair and two occupied reefs](docs/media/shoreline.jpg)

## Two ways to play

**Quick Match** lets you choose a rival, region, board size and match format. Start with Shoreline to learn how pushes, defenses and currents interact.

**Voyage** carries a school through three branching maps. Fish for recruits, manage injuries, trade shells for charms and face a Colossal at the end of each sea. Both sides get a turn opening the battle across two tides. The board grows from 5×5 to 7×7 and plays per side grow from four to six per tide.

![Midnight Marauder before the Open Ocean boss fight](docs/media/midnight.jpg)

## Inside the project

A solo learning project built with TypeScript, Phaser and Vite. The [combat resolver](src/game/combat.ts) produces board snapshots for both the animations and the combat log. [Voyage state](src/game/run/state.ts) keeps seeded routes and versioned school rules separate from rendering. Browser saves stay on the device and origin where you play.

The [balance framework](docs/CREATURE_BALANCE.md) covers 167 creatures. [Boss comparisons and playtest notes](docs/PORTFOLIO_PASS.md) show how matched seeds help isolate a change. A desktop window is recommended for the native-size boards.

## Run locally

Use the Node version in `.node-version`, install locked dependencies, and start the development server:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the URL in the terminal. Run `npm.cmd run verify` to check workflow configuration, tests, types and the production build.

## Documentation

- [Contributor workflow, skills, and token-efficient tasks](CONTRIBUTING.md)
- [Game design](docs/GAME_DESIGN.md)
- [Voyage maps and roguelike rules](docs/VOYAGE.md)
- [Edge-effect rules](docs/EDGE_EFFECTS.md)
- [Roadmap](docs/ROADMAP.md)
- [Idea backlog](docs/IDEA_BACKLOG.md)
- [Design decisions](docs/DECISIONS.md)
- [Pixel-art sprite guide](docs/PIXEL_ART_GUIDE.md)
- [Changelog](CHANGELOG.md)

## Hosting

- The standalone playable build is deployed through [GitHub Pages](https://jacksonsimonson.github.io/king-of-the-reef/).
- The long-term public home is the [Jackson Game Dev hub](https://jackson-game-dev.cheme911.chatgpt.site/), which is intended to host King of the Reef alongside future games.
