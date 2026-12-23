# Voyage playtest and portfolio notes

## What changed

Departure, regular battle briefings and encounters have their own views. Select a chart space to preview its stakes. Settings, Tide Charms, Battle controls and Combat log open dialogs. Display preferences stay local and reduced motion initially follows the operating system.

New Colossal voyages use guard version 1. Each boss converts one matching card in its ten-card school, or replaces the first themed slot if needed. Disabling the base species skips the substitution. The ordinary catalog, companion rewards and older saves retain their prior cards. A guard can remain in reserve.

| Guard | Artwork | Edges kept | Role |
| --- | --- | --- | --- |
| Crown Clam | Giant Clam | Upper Shield | Escort protects adjacent allies |
| Duskfang | Viperfish | Right Bite | Pack Hunt rewards surrounding a target |
| Tripwire Net | Ghost Net | Upper and lower Hook | Snare Line discourages a nearby placement |

## Matched tests

Run from the repository root with the pinned Node version.

```powershell
node scripts/balance/colossals.mjs 24 9350 --guards
node scripts/balance/colossals.mjs 80 9600 --guards
node scripts/balance/colossal-voyages.mjs 1350 5
```

The first two commands compare the original boss school with its guard variant, keeping boss powers active on both sides of the comparison. The first batch covered 144 matches. These are the results from 480 more matches on fresh seeds. Margins are player points minus rival points over both tides.

| Region | Original wins / draws / losses | With guard | Mean margin before → after |
| --- | --- | --- | --- |
| Shoreline | 41 / 22 / 17 | 40 / 24 / 16 | +0.475 → +0.388 |
| Open Ocean | 13 / 15 / 52 | 10 / 16 / 54 | −1.175 → −1.175 |
| Bermuda | 19 / 11 / 50 | 18 / 13 / 49 | −0.750 → −0.875 |

The changes were small and did not consistently favor one side across batches. Keep guard tuning provisional. Leave ordinary cards and rival difficulty unchanged. The comparison includes games where the guard stayed in reserve.

Ten simulated routes paired two reward preferences on five seeds. All reached Shoreline, eight reached Open Ocean, four reached Bermuda and one won. Across 163 battles and 433 save reload checks, no route hit the retry cap. Runs sharing seeds are correlated. The simulation models fishing outcomes and cannot measure input feel or frustration.

## Human playtest still open

Use a separate browser profile to protect a preferred save. Start a Voyage with seed COLOSSAL-VOYAGE-1350. Note the first time a screen or a combat result is unclear. At Fish Camp, try holding and releasing, then using Left to brake. After each boss loss or draw, record the attempt number, available charms, the strategy you changed and whether the following attempt felt different. Check that reloading at a decision restores the same situation.

Record the region, school, score and time spent before deciding on balance changes. A recurring problem across different schools is stronger evidence than one hard run.

## Portfolio integration

Use [Play King of the Reef](https://jacksonsimonson.github.io/king-of-the-reef/) as a direct link from the portfolio. This keeps saves on the existing game origin and gives the board the full window. The [battle still](media/shoreline.jpg), [encounter still](media/midnight.jpg) and [silent gameplay clip](media/shoreline.mp4) are captured from the game. The clip uses sampled frames at ten frames per second, so its timing is illustrative. The portfolio site is managed separately.
