import { MOVEMENTS } from '../fishing/model.ts';
import { ABILITIES } from '../abilities.ts';
import { CHARMS } from '../data/tideCharms.ts';
import { TERRAIN_INFO } from '../terrain.ts';
import { EFFECT_HELP } from './cardVisuals.ts';

export interface GuideEntry { title: string; text: string }
export interface GuideSection { id: string; title: string; intro: string; entries: GuideEntry[] }
const entry = (title: string, text: string): GuideEntry => ({ title, text });
export const GUIDE_SECTIONS: GuideSection[] = [
  { id: 'basics', title: 'Start here', intro: 'Build your school. Move your creatures onto reefs. Hold them until the tide ends.', entries: [
    entry('1 · Claim the reefs', 'The three pearl tiles are scoring reefs. A creature on a reef usually scores one point. Most creatures cannot be played directly onto a reef: use their edges to move creatures into position.'),
    entry('2 · Play a creature', 'Select a hand card, then an empty legal tile, or drag the card there. Its directional edges resolve in their stored order. Edges can affect allies as well as enemies, so consider every side.'),
    entry('3 · Win the match', 'Voyage matches have two tides. You start the first, the rival starts the second. Add both final reef scores: the higher total wins. Quick Match also offers a Classic single tide.'),
    entry('A good first battle', 'Try a Beginner Quick Match in the Shoreline. Move an ally onto a reef, then use your remaining plays to protect it or remove a rival. You do not need to learn every ability before starting.'),
  ] },
  { id: 'battle', title: 'Battles', intro: 'Position matters more than filling the board.', entries: [
    entry('Your turn', 'You may use held charms before placing your creature. Choose any legal hand card and tile, complete any ability choices, and let its effects resolve. The played hand slot refills from your reserve when possible.'),
    entry('Edges and full-card abilities', 'An edge belongs to a particular side. A full-card ability belongs to the whole creature, like Rally or Mimicry. Shields and other defenses protect specific directions; a blank side has no edge defense. Shock disables edges, not full-card abilities.'),
    entry('Order of effects', 'Direct-play terrain can change placement before edges resolve. Ability timing is written on the card. Whirlpools move the played creature after its effects, if it survives on the pool and the exit is free. Movement onto terrain does not retrigger direct-play effects.'),
    entry('Removal', 'Creatures forced off the board or into a trench are killed. Most movement cannot pass through occupied destinations. Bite kills only when its normal movement and defense checks permit it.'),
    entry('Scoring', 'Only the final board of each tide scores. Sovereign is worth two on a reef; Shoal is worth two with an adjacent ally. Reef Network can add an off-reef point. Their stacking limits are listed in Abilities.'),
    entry('Two tides', 'The board, starting hands, reserves, and charms reset for tide two. The rival starts that tide. Add both scores for one match outcome. Creatures killed in either tide need hydration afterward. A charm used in either tide consumes one held copy, even if used again after the refresh.'),
    entry('Regional progression', 'Shoreline: 5 × 5 board, 4 plays per side per tide, 2–4 special tiles. Open Ocean: 6 × 6, 5 plays, 3–5 special tiles. Bermuda: 7 × 7, 6 plays, 4–6 special tiles. The three scoring reefs are additional; each whirlpool endpoint counts separately.'),
    entry('Quick Match', 'Choose region, difficulty, board size, and format. Classic allows 5–7 plays per side; Two tides uses the region’s 4/5/6 budget. You receive three random charms. Beginner favors immediate gains, Tactical considers positioning, and Expert anticipates replies.'),
    entry('Saving a battle', 'Voyage saves at stable decisions, including the tide intermission. Leaving during an animation resumes the previous saved decision. Older saved battles can keep their original single-tide rules.'),
  ] },
  { id: 'colossals', title: 'Colossals', intro: 'The rulers of the three seas. New voyages use their themed schools and signature powers.', entries: [
    entry('Reefback King', 'After its second and fourth plays each tide, the King gives one Shield to a rival creature with an orthogonally adjacent ally and a blank side. Reef holders take priority, then board order; the first blank side clockwise from up is armored. Separate the formation or attack its open approaches.'),
    entry('Midnight Marauder', 'After its second play each tide, the Marauder marks an isolated player creature with sonar. Reef holders take priority, then board order. After your next placement finishes, it takes that creature only if it is still on the marked tile with no orthogonally adjacent ally. Move it or bring support. Shields and Anchor do not stop the hunt. A killed creature needs hydration normally.'),
    entry('The Sunken Eye', 'The abandoned ARGUS observatory charges a red column after its second and fourth plays. After your next placement finishes, a laser fires from the top, stopping at the first rock or creature of either school. It shocks that creature unless an active upper Shield or Bulwark blocks it. Move out of the lane or put a protected creature in front. The column with most player pressure is targeted: reef occupants count three, others one; ties favor the leftmost column.'),
    entry('Colossal guards', 'New voyages include one specialist per boss school when its species is enabled. Crown Clam uses Escort to shield allies. Duskfang uses Pack Hunt to bite through defenses with support. Tripwire Net uses Snare Line to disrupt your next placement. These variants stay with the boss.'),
    entry('Timing and counterplay', 'Signatures resolve after card abilities and whirlpools. No new signature begins after your final allowed placement. Each tide resets armor, marks and charges. An announced attack needs a player placement to resolve; it does not fire again at tide end. Sonar and laser target markers remain visible until resolved, including after resuming a saved battle.'),
    entry('Companions', 'After defeating Reefback King or Midnight Marauder, choose one healthy themed creature with an innate full-card ability, or pass. These special copies keep their ability for the remaining voyage; the ordinary catalog stays unchanged. Reefback offers Hermit Crab with Escort or Giant Clam with Inflate. Midnight offers Lanternfish with Sonar or Gulper Eel with Pack Hunt. Each variant trades one edge for its ability: Hermit loses its left Shield; Clam its lower Shield; Lanternfish its left Standard; Gulper its left Bounce. Disabled creatures are not offered. Defeating The Sunken Eye completes the voyage.'),
  ] },
  { id: 'edges', title: 'Edges', intro: 'Read the side facing a target. Effects can help or hurt either school.', entries: Object.values(EFFECT_HELP).map(text => { const colon = text.indexOf(':'); return entry(text.slice(0, colon), text.slice(colon + 1).trim() + '.'); }) },
  { id: 'abilities', title: 'Abilities', intro: 'Full-card powers. Their text tells you when they resolve and what they can affect.', entries: Object.values(ABILITIES).map(a => entry(a.name, a.description)).sort((a,b) => a.title.localeCompare(b.title)) },
  { id: 'terrain', title: 'Terrain', intro: 'Special tiles change the value of a position. Inspect a target before committing.', entries: [
    entry('Reef', 'A pearl tile scores for its occupant at tide end. Direct placement requires Reefborn.'),
    entry('Rock', 'Blocks both placement and movement.'),
    entry('Whirlpool · A / B', 'After the played creature resolves its effects, it travels once to the paired pool if it is still on the entry pool and the exit is empty. An occupied exit leaves it in place.'),
    entry('Tide channels · all four directions', TERRAIN_INFO['channel-right'].rule),
    ...Object.entries(TERRAIN_INFO).filter(([id]) => !id.startsWith('channel-')).map(([,t]) => entry(t.name, t.rule)),
    entry('Afterimage and Snare', 'These are temporary ability markers, not permanent terrain. A decoy blocks placement but clears when a creature moves through it. An enemy directly played on a Snare skips its first offensive edge. See Abilities for expiration rules.'),
  ] },
  { id: 'charms', title: 'Charms', intro: 'Carry three charms. Use them before your creature placement; unfinished choices can be canceled without spending the charm.', entries: [
    entry('Inventory and purchases', 'Some charms require a selected hand card or board target. At a full inventory, buying a charm requires choosing one held charm to discard. There is no refund for that discarded charm. Two-tide refresh and consumption rules are in Battles.'),
    ...Object.values(CHARMS).map(c => entry(c.name, c.description)).sort((a,b) => a.title.localeCompare(b.title)),
  ] },
  { id: 'voyage', title: 'Voyage', intro: 'Follow connected routes through three seas. Each stop is a choice with consequences.', entries: [
    entry('Routes and seeds', 'Inspect a connected stop before entering. Entering commits your route. Viewing the chart during an encounter keeps that visit open. A seed reproduces the chart; saved voyages keep their original creature and encounter rules.'),
    entry('Battles and elites', 'A normal win earns 14/16/18 shells by area; an elite win earns eight more. Ties earn six shells and losses cost one resolve. Elites are optional stronger local schools. Their cards are still randomly drawn from the area.'),
    entry('Fish Camp', 'New voyages begin each region at Fish Camp. Release creatures one at a time, then continue to two local fishing attempts. Releases are permanent and stop before removing your reserve: keep six ready creatures in Shoreline, seven in Open Ocean and eight in Bermuda. Fishing locks the release phase. Each catch or escape spends one attempt; leaving forfeits any remaining attempts. No shop, fee or automatic healing. Older voyages keep their original departure stops.'),
    entry('Fishing', 'Choose one local creature to attempt, or skip the stop. A catch joins your school. An escape uses up the stop. See Fishing for controls and timing.'),
    entry('Shops and events', 'Shops offer three purchases, each buyable once. Events offer choices with their costs and rewards shown before you decide. Some require selecting a creature to trade or heal.'),
    entry('Injuries and hydration', 'Killed creatures remain in your school but cannot fight. Hydration restores up to three selected creatures and one resolve, up to three resolve. You can recover resolve even when no fish need healing. Zero resolve ends the voyage.'),
    entry('Release', 'Release permanently removes a creature from your school. Keep at least five creatures and one healthy creature. Release can trim your draw pool, but removing too many ready creatures leaves fewer options in battle.'),
    entry('Colossals', 'Win to advance to the next sea. A tie requires a rematch without losing resolve. A loss costs one resolve. Rematches keep the same rival school and terrain; injuries and spent charms carry over with no recovery between attempts. Region passage restores up to three killed creatures and one resolve.'),
    entry('Collection and roster', 'The Collection Journal records recruited species. Inspect School shows your current copies, health, edges, and abilities. All healthy copies enter the battle shuffle; inspection does not edit the school. Select up to two creatures to compare; selecting a third replaces the oldest selection. Gallery roster settings affect Quick Match and new voyages, not active saves. Newly added creatures start enabled.'),
  ] },
  { id: 'fishing', title: 'Fishing', intro: 'Keep the fish inside your capture zone to fill the catch meter.', entries: [
    entry('Move the zone', 'Hold the mouse button or touch on the fishing lane, or hold Right, to accelerate the weighted capture zone against a constant leftward pull. Release to coast, slow down and drift back; Left pulls back faster. Reversing direction takes time. Stay over the moving fish to gain progress; losing it drains progress. Fill the meter within 60 seconds to catch it.'),
    entry('Pause and resume', 'Escape or Pause pauses the attempt. Leaving or reloading preserves it. Resume continues the same attempt rather than granting a fresh try. Losing focus also pauses fishing.'),
    ...Object.values(MOVEMENTS).map(m => entry(m.name, m.description)),
    entry('Read the fish', 'Fish follow the movement patterns described above. Later seas have stronger water movement. Watch the fish and adjust your zone instead of holding one direction.'),
  ] },
  { id: 'controls', title: 'Controls', intro: 'Mouse and keyboard controls are both available.', entries: [
    entry('Menus and guide tabs', 'Use Tab and Shift+Tab to move focus, Enter or Space to activate buttons, and arrow keys inside selection lists. Guide tabs also support Left/Right arrows, Home, and End. Search filters the current guide tab.'),
    entry('Battle', 'Click or drag a hand card to an empty legal tile. The Battle controls button opens a panel with labeled card, charm, target, and follow-up choices without dragging. Selecting a card or target lets you inspect its actual effects before placing.'),
    entry('Ability choices', 'Choose an option, inspect its preview, and confirm. Cancel placement is available for optional pre-placement choices. Required choices such as Rally or Revelation must finish before the next turn.'),
    entry('Battle feedback', 'Gold hand borders mark your selected card; gold cell corners mark legal placements. Cyan trails show movement. An amber frame with a short bar marks a block; a red cross marks removal. Changed creatures briefly highlight. Blue or red strips beneath occupied reefs identify their owner, and signed numbers show changes in current reef points. Reduced motion keeps static cues without sliding or fading.'),
    entry('Inspection', 'Hover cards and charms for their effects. Use Inspect board in Battle controls for terrain and publicly revealed rival cards. Hidden enemy cards stay hidden. The optional Combat log records recent results.'),
    entry('Sound and motion', 'Settings controls music, effects, mute, menu contrast and chart labels. Enable audio if your browser blocks playback. Reduce battle motion replaces movement animations with brief markers.'),
  ] },
];
export function guideEntries(section: GuideSection, query: string): GuideEntry[] {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return section.entries.filter(e => words.every(word => `${e.title} ${e.text}`.toLocaleLowerCase().includes(word)));
}
