# Roadmap

The roadmap contains accepted work. Speculative ideas remain in [IDEA_BACKLOG.md](IDEA_BACKLOG.md).

## Completed

- Create the first browser combat prototype
- Implement a 4×4 grid
- Add directional pushing
- Add objective spaces and scoring
- Add a basic computer opponent
- Preserve the first prototype in Git history

## Current foundation

- Document the game vision
- Establish TypeScript, Vite, and Phaser
- Replace the first prototype with the scalable playable build
- Add automated GitHub Pages deployment

## Battle prototype v2

- Expand the board to 5×5
- Add three reef objectives
- Prevent direct placement on reefs
- Add legal-move previews
- Establish a ten-placement match-ending rule with five-card round hands
- Show player and rival decks, hidden rival cards, and reserved powerup slots
- Use a desktop-first full-viewport battle layout with side-based hands and decks
- Support card dragging with translucent legal-placement previews
- Improve computer move selection
- Add readable movement and push feedback

## Fish identity

- Create the first structured fish-card data model
- Define a small starter set of fish
- Add side-specific Standard, Double, Shield, Bite, Swap, Hook, and Wave effects
- Add a creation-order card gallery with eight entries per desktop row
- Test weight or resistance
- Add concise species abilities
- Add temporary pixel-art card assets

## First roguelike loop

- Create a branching map
- Progress through Shoreline, Open Ocean, and Bermuda Triangle regions
- Add battle, fishing, shop, event, hydration, and Colossal spaces
- Track a school across encounters
- Add knockout and hydration recovery
- Add a basic run win/loss flow

The first playable version of the above loop is implemented in Voyage; see [generation rules and current encounter scope](VOYAGE.md). Fishing gameplay, casualty rules, regional events, and stable combat saves are implemented. Bespoke Colossals are now implemented for new voyages; see the later-development milestone.

## Fishing prototype

- Implement mouse press-and-hold control
- Add a moving capture window
- Connect performance to catch success
- Award fish cards through catches

## Next design work

- [Screen separation, display settings and Colossal guards](PORTFOLIO_PASS.md) implemented. The remaining playtest needs human observations on fishing, combat clarity and retry pacing before further balance changes.

- Colossal adaptation/retry pass complete: 13 carried states from eight seeds, 118 sequential matches, three policies and exact reproduction of three previously capped routes. Varied openings broke two Reefback loops, but did not rescue sampled later bosses; no balance change justified. Added concise rematch labels, recorded attempt number and remaining charms. Browser checks cover one full Reefback rematch and focused sonar/laser counters. Human later-region difficulty and prolonged retry pacing remain unresolved; see the 2026-11-16 adaptation decision.

- Full Voyage pass with Colossals and an ending recap implemented: 112 seeded routes, 1,495 two-tide matches and 3,953 save/load checks cover carried schools, companions, camps, charms, injuries and regional progression. Victory/defeat screens record regional results, boss attempts, companions and run totals; older saves retain a final snapshot without invented history. No balance values changed. Four of five sampled stalled encounters had a winning alternate opening; one remained unresolved. Next: human adaptive Colossal playtests and retry pacing, especially Midnight Marauder and Bermuda. See the 2026-11-16 recap decision for reproducible commands and limitations.

- Battle presentation pass implemented: clearer selection/legal targets, movement and block/removal cues, affected-creature highlights, reef ownership and score deltas. Tested synthetic combat cases on all three board sizes, reduced motion and valid/invalid dragging; rules and balance unchanged. Keep human readability feedback separate from functional validation.

- [Three-region Voyage playability pass](VOYAGE_PLAYABILITY.md): 32 seeded route attempts, 434 matches, 1,088 save round trips and browser encounter checks across all regions. Added fishing pointer hold and corrected capped hydration reward labels; no balance changes. Three full browser matches validate flow, not skilled-play difficulty. Human fishing feel and adaptive boss feedback remain open.

- [Fish Camp](FISH_CAMP.md) implemented at each new Voyage region entrance: safe optional thinning followed by two local fishing attempts, with original camp art, saved phases and no repeat payouts. Fishing now has momentum, acceleration and passive leftward resistance. Existing voyages/active fishing attempts remain compatible. Paired 64-run study shows more local recruitment but mixed progression; human fishing feel and boss retry pacing remain open.

- [Rival composition versus AI](RIVAL_ATTRIBUTION.md): 136 carried encounters × three compositions × three AI levels, including eight new map seeds; 2,448 tides and exact baseline reproduction. The regional-versus-carried school gap is larger than the tested AI changes, and removing weighting does not resolve it. Keep gameplay values unchanged. The requested Fish Camp checkpoint is implemented above and compared against unchanged progression; no blanket AI or roster nerfs.

- [Carried-school rival target experiment](CARRIED_RIVAL_STUDY.md): 104 distinct later-region encounters, three target settings and 624 tides across discovery and two fresh-seed checks. Reject −0.1/−0.2 standard-deviation target reductions: lower heuristic ratings did not reliably ease actual encounters. Current weights stay unchanged. The composition-versus-AI diagnostic is complete above; human checks remain. No blanket roster or economy changes.

- [Current full Voyage integration pass](VOYAGE_INTEGRATION.md): 128 runs, 1,831 two-tide matches and 4,423 encounter save/reloads cover current abilities, weighted rivals/elites, recruiting/trimming, shops/charms, injuries/recovery and summaries together. No balance values changed; later-region ordinary battles remain the main difficulty concern despite ample healthy cards. The controlled carried-school target comparison is complete above; human validation remains. Boss caps are unresolved outcomes, not losses; this does not certify human pacing or visual behavior.

- Four additional Tide Charms implemented: Guardian Ribbon, Cuttle Ink, Surge Bottle and Undertow Lure. New Voyages use the expanded 16-item pool; prior shop pools remain stable. [Twenty battle abilities](BATTLE_ABILITY_IMPLEMENTATION.md) are implemented on their assigned creatures, with reduced edges, choice controls, rival support and preserved old saves. [Scoring/coverage follow-up](SCORING_COVERAGE_STUDY.md): 5,760 fresh tides, ablations, small restoration prototypes and ordinary counterplay scenarios complete; no balance changes justified yet. [Unified all-20 mixed-school pass](ALL_ABILITY_SCHOOL_STUDY.md) complete: 6,320 tides, all 16 charms, two fresh Tactical seed batches and an Expert smoke check. All twenty assignments retained; Octopus is included in this completed pass, not a separate queued PR. Future tuning follows broad human gameplay evidence. Recruiting/trimming UI expansion is deferred.

- [Starting-school choices](STARTING_SCHOOLS.md) shelved at the owner’s request; the original departure screen and fixed school are restored. Historical validation: reef-only Tidepool Guides, Shellguard and Reef Tethers, with equal resources. Tested through 960 two-tide matchups, 432 simulated Voyages and browser departure/save flows. Existing runs retain their actual cards. Keep human preference/pacing checks separate from provisional automated balance evidence.

- [Later-region browser playtest](LATER_REGION_PLAYTEST.md) complete: three full matches with actual carried schools, including a stalled-route boss rematch. Verified tactical counters and settlement; corrected combined-draw wording and clarified persistent boss-rematch resources. No balance values changed. Human comprehension/pacing and varied-seed, charm-equipped encounters remain untested.

- [Deliberate recruiting/trimming comparison](DELIBERATE_SCHOOL_STUDY.md) complete: 768 policy runs on 24 map seeds, including exact reproduction of the prior 96-run baseline. Recruiting reduced shortages but progression remained mixed; trimming did not consistently help. No gameplay balance values changed. Recommended next evaluation: human later-region and stalled-boss playtests before resource or roster adjustments.

- [Finished-roster full Voyage validation](FINISHED_ROSTER_VOYAGE_BALANCE.md) complete: 96 policy runs on 12 paired seeds, 1,232 matches. Healthy-school shortages were rare, while later-region losses and repeated boss draws remain concerns. Keep gameplay values unchanged; compare deliberate school-building/recruitment policies and human adaptation before resource buffs. This study does not certify perfect balance. The 192-run study below predates the completed roster.

- Prioritize a complete role/coherence and balance pass over the existing roster before starting-school choices. Work in small tested batches, progressing from Shoreline foundations through Open Ocean and Bermuda; every creature needs a thematic primary job, deliberate limitations, and a recorded keep/change decision. Preserve staged mechanic introductions and coherent gimmicks. Validate under current two-tide 4/5/6 rules with mixed schools and charms; an inventory or automated role label is not balance sign-off.
- [Complete Shoreline pass](SHORELINE_BALANCE.md): 77/77 reviewed in nine internal families, 11 changed and 66 retained. Authored identities appear in the journal and inventory; ordinary contribution, counters and saved versions are tested. Two regional seed batches cover 24,960 tides, with every species actually played. Open Ocean is complete below; ongoing human tuning is separate from the completed Shoreline checklist.
- Use [Creature Balancing Guidelines](CREATURE_BALANCE.md), now part of the game design, to inventory tactical roles, redundant upgrades, and missing ordinary counters.
- Initial [167-creature inventory and ten-creature pilot](BALANCE_PILOT.md) complete, including three simulation-only proposals. The [first role-specific content batch](BALANCE_BATCH_1.md) follows with two changes and a preserved Eel gimmick. The [896-match mixed-school study](MIXED_SCHOOL_STUDY.md) is complete. The [fresh-seed charm follow-up](BALANCE_BATCH_2.md) adopts the Angler/Buoy reductions. The optional [two-tide Quick Match prototype](TWO_TIDE_PROTOTYPE.md) is implemented. Voyage now uses the same 4/5/6 progression with resumable tides and one settlement. The [192-run combat/economy study](FULL_VOYAGE_BALANCE.md) and post-match summary are implemented, with no balance-value changes justified. Next: human pacing/adaptation checks; no catalog-wide reshuffle yet.
- The ordinary roster and main-system passes preceded the three bespoke Colossals, now implemented for new voyages.

## Later development

Implemented: twelve regional event presentations across rescue, salvage, recovery, and trading choices; a ten-tab Game Guide at the bottom of the main menu; keyboard/text battle and gallery controls. Further accessibility testing with assistive technologies remains useful.

Implemented: three regional rival difficulty levels, 5×5/6×6/7×7 boards with five/six/seven plays per side, sparse seeded terrain, and a Quick Match setup popup with independent choices. Rival strength still needs human playtesting; Expert uses bounded public-information counterplay forecasts.

Implemented: stable battle checkpoints (including charms and pending choices), confirmed shop charm replacement, and a versioned longer-voyage balance pass. New regions have 18 stops, regular recovery, two guaranteed shops, affordable consumables and scaled rewards. Automated route scenarios cover pacing; extended human combat/balance playtesting remains ongoing.

- Multiple aquatic regions
- Environmental board tiles and currents
- Expanded events and shops
- Colossal-specific rules: implemented Reefback King, Midnight Marauder and The Sunken Eye for new voyages, with themed schools, armor/sonar/laser signatures, encounter art and companion choices after the first two bosses. See [implementation and checks](DECISIONS.md#2026-11-16--three-themed-colossals). Next: human encounter pacing/readability and reward-choice feedback; exclusive new species remain optional.
- Collection journal and school inspection: implemented persistent recruited-species discovery, regional progress, searchable/filterable creature inspection, saved-copy health and role counts, and two-card comparison. Further roster-role changes remain incremental and evidence-based.
- Accessibility and input options
- Sound and music: implemented three original regional map loops, an escalating battle arrangement per area, combat/encounter cues, and saved audio controls. Next: listening feedback and mix refinement.
- Save data and broader balancing

- [Complete Open Ocean pass](OPEN_OCEAN_BALANCE.md): 47/47 entries reviewed in seven internal families, 11 changed and 36 retained. Authored journal roles, 15,232 simulated tides across two seed batches, ordinary counters and all saved balance versions checked. Bermuda is complete below; human tuning remains evidence-driven.

- [Complete Bermuda pass](BERMUDA_BALANCE.md): 43/43 entries reviewed in six internal families, 23 changed and 20 retained. This completes authored roles for all 167 catalog entries. Ordinary counters, saved versions, internal role batches and 13,952 final-evidence simulated tides validate the pass; future tuning remains evidence-driven. Starting-school choices can now build on the reviewed roster; Colossals remain last.

- Implemented weighted random regional rival schools with five broad playstyles and optional elite branches for new voyages. Paired Tactical and Expert simulation evidence is recorded in [Voyage](VOYAGE.md#weighted-rival-schools-and-optional-elites). Implemented presentation cleanup: a bottom main-menu Game Guide tab holds long explanations; active play retains decision-critical information and optional accessible controls. Next: full-Voyage integration across recruiting, injuries, charms, and elite rewards; bespoke Colossals remain last.
