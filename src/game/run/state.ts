import { weightedRivalSchool, rivalStyle } from './rivalSchools.ts';
import { COLOSSALS, colossalSchool, companionCard } from './colossals.ts';
import {freshRecap,validRecap,type RunRecap} from './recap.ts';
import { drawOceanCard, LEGACY_OCEAN_POOL } from "../data/oceanPool.ts";
import { STARTERS, BATCH_SIX_STARTERS, BATCH_FIVE_STARTERS, BATCH_FOUR_STARTERS, BATCH_THREE_STARTERS, BATCH_TWO_STARTERS, BATCH_ONE_STARTERS, PRE_BALANCE_STARTERS, LEGACY_STARTERS, ORIGINAL_FISH_TEXTURES, type FishCard } from "../data/starterFish.ts";
import { drawReefCard } from "../data/reefPool.ts";
import { FishingModel, movementFor, validSnapshot, type FishingSnapshot } from "../fishing/model.ts";
import { generateMap, addEliteSpaces, random, REGIONS, SPACE_INFO, type MapNode, type RegionMap } from "./maps.ts";
import { isCharm, CHARM_CAPACITY, availableCharms, type CharmId } from "../data/tideCharms.ts";
import { generateShop, type ShopOffer } from "./shop.ts";
import { enabledTextures } from "../data/roster.ts";
import { validBattleSave, type BattleSave } from "./battleSave.ts";
import { voyageEvent, eventChoiceAvailable } from './events.ts';
import { startingTextures, isStartingSchool, type StartingSchoolId } from './startingSchools.ts';
import { tidePlayLimit } from '../twoTide.ts';

export interface Run {
  recap?:RunRecap;
  colossalVersion?: 1;
  guardVersion?: 1;
  colossalReward?: 0 | 1;
  version: 1; seed: string; region: number; maps: RegionMap[]; current: string;
  visited: string[]; pending: string | null; school: FishCard[]; shells: number;
  resolve: number; status: "active" | "won" | "lost"; log: string; serial: number;
  roster: string[];
  startingSchool?: StartingSchoolId;
  reefPoolVersion: 1 | 2 | 3;
  cardBalanceVersion?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  oceanPoolVersion?: 1;
  charmPoolVersion?: 1 | 2 | 3;
  fishing?: { nodeId: string; texture: string; snapshot: FishingSnapshot };
  charms: CharmId[];
  shop?: { nodeId: string; purchased: string[] };
  battle?: BattleSave;
  voyageVersion?: 2;
  eventVersion?: 1;
  rivalSchoolVersion?: 1;
  campVersion?: 1;
  camp?: { nodeId: string; phase: "release" | "fishing"; attempts: number };
}
export const SAVE_KEY = "king-of-the-reef-voyage-v1";
export const BOSS_REMATCH_GUIDANCE = "Rematches keep the same terrain and rival school. Injuries and spent charms carry over; there is no recovery between attempts. Try different placements or save a counter for the last play.";
export function runFishDefinition(run: Run, texture: string) {
  return (run.reefPoolVersion < 3 ? LEGACY_STARTERS : run.cardBalanceVersion === 7 ? STARTERS : run.cardBalanceVersion === 6 ? BATCH_SIX_STARTERS : run.cardBalanceVersion === 5 ? BATCH_FIVE_STARTERS : run.cardBalanceVersion === 4 ? BATCH_FOUR_STARTERS : run.cardBalanceVersion === 3 ? BATCH_THREE_STARTERS : run.cardBalanceVersion === 2 ? BATCH_TWO_STARTERS : run.cardBalanceVersion === 1 ? BATCH_ONE_STARTERS : PRE_BALANCE_STARTERS).find((fish) => fish.texture === texture);
}
export function recruit(run: Run, texture: string): void {
  const definition = runFishDefinition(run, texture);
  if (!definition) throw new Error("Unknown creature");
  run.school.push({ ...definition, id: `run-${++run.serial}`, owner: "player", condition: "healthy" });
  if(run.recap)run.recap.recruited++;
}
/** The playable departure opts into camps; the default preserves historical study fixtures. */
export function createRun(seed: string, version: 1 | 2 = 2, startingSchool?: StartingSchoolId, withCamp = false, withColossals = false): Run {
  const maps = REGIONS.map((_, i) => generateMap(seed, i, version));
  const roster = enabledTextures();
  const run: Run = { version: 1, seed, region: 0, maps, current: maps[0].nodes[0].id, visited: [maps[0].nodes[0].id], pending: null, school: [], roster, reefPoolVersion: 3, cardBalanceVersion: 7, oceanPoolVersion: 1, charmPoolVersion: 3, charms: [], shells: 18, resolve: 3, status: "active", log: "A new school gathers in the shallows. Choose your first fishing spot.", serial: 0 };
  if(startingSchool!==undefined)run.startingSchool=startingSchool;
  run.eventVersion = 1;
  if (withColossals) { run.colossalVersion = 1; run.guardVersion = 1; }
  run.rivalSchoolVersion = 1;
  if (version === 2) maps.forEach(map => addEliteSpaces(map, seed));
  if (version === 2) { run.voyageVersion = 2; run.shells = 24; }
  for(const texture of startingTextures(roster,startingSchool))recruit(run,texture);
  if(withColossals)run.recap=freshRecap();
  if (withCamp) {
    run.campVersion = 1;
    maps.forEach(map => { map.nodes[0].type = 'camp'; });
    arriveAtCamp(run);
  }
  return run;
}
function arriveAtCamp(run: Run): void {
  if (run.campVersion !== 1) return;
  run.pending = run.current;
  run.camp = {nodeId: run.current, phase: 'release', attempts: 0};
}
export function campMinimum(run: Run): number { return tidePlayLimit(REGIONS[run.region].id) + 2; }
export function canCampRelease(run: Run, id: string): boolean {
  const fish = run.school.find(f => f.id === id);
  return Boolean(run.status === 'active' && run.camp?.nodeId === run.pending && run.camp?.phase === 'release'
    && !run.fishing && fish && run.school.length > campMinimum(run)
    && (fish.condition === 'killed' || run.school.filter(f => f.condition === 'healthy').length > campMinimum(run)));
}
export function activeNode(run: Run): MapNode {
  return run.maps[run.region].nodes.find((node) => node.id === (run.pending ?? run.current))!;
}
export function reachable(run: Run): string[] {
  if (run.status !== "active" || run.pending || run.colossalReward !== undefined) return [];
  return activeNode(run).next;
}
export function enterNode(run: Run, id: string): boolean {
  if (!reachable(run).includes(id)) return false;
  run.pending = id;
  return true;
}
function regionPool(run: Run): readonly string[] {
  return run.region === 1 && run.oceanPoolVersion !== 1 ? LEGACY_OCEAN_POOL : REGIONS[run.region].pool;
}
/** Keep rarity progression proportional when a region has more encounters. */
function encounterDepth(run: Run): number {
  return Math.round(activeNode(run).column * 12 / Math.max(...run.maps[run.region].nodes.map(n => n.column)));
}
export function offers(run: Run): string[] {
  const enabled = new Set(run.roster);
  const pool: string[] = regionPool(run).filter((texture) => enabled.has(texture));
  const rng = random(`${run.seed}:${run.pending}:offers${run.camp ? ":camp:" + run.camp.attempts : ""}`);
  if (run.region === 0) {
    const result: string[] = [];
    while (result.length < 3) result.push(drawReefCard(rng, [...result, ...REGIONS[0].pool.filter((texture) => !enabled.has(texture))], run.reefPoolVersion));
    return result;
  }
  if (run.region === 1 && run.oceanPoolVersion === 1) {
    const result: string[] = [];
    while (result.length < Math.min(3, pool.length)) result.push(drawOceanCard(rng, run.roster, result, encounterDepth(run)));
    return result;
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export function rivalDeckFor(run: Run): FishCard[] {
  const node = activeNode(run);
  if (run.colossalVersion === 1 && node.type === 'boss') {
    const pool=regionPool(run).filter(texture=>run.roster.includes(texture)).map(texture=>({...runFishDefinition(run,texture)!,owner:'rival' as const,condition:'healthy' as const}));
    return colossalSchool(pool,run.region,run.seed+':'+node.id,run.guardVersion === 1);
  }
  if (run.rivalSchoolVersion === 1 && node.type === 'battle') {
    const pool = [...new Set(regionPool(run))].filter(texture => run.roster.includes(texture))
      .map(texture => ({ ...runFishDefinition(run, texture)!, owner: 'rival' as const, condition: 'healthy' as const }));
    return weightedRivalSchool(pool, run.seed + ':' + node.id + ':weighted-rival', rivalStyle(run.seed, node.id), node.elite === true, run.region);
  }
  const enabled = new Set(run.roster);
  const pool = regionPool(run).filter((texture) => enabled.has(texture));
  const excluded = REGIONS[0].pool.filter((texture) => !enabled.has(texture));
  const rng = random(`${run.seed}:${run.pending}:rival`);
  const leader = ["octopus", "swordfish", "hypno-squid"][run.region];
  return Array.from({ length: 10 }, (_, i) => {
    const texture = activeNode(run).type === "boss" && i < 5 && enabled.has(leader)
      ? leader : run.region === 0 ? drawReefCard(rng, excluded, run.reefPoolVersion) : run.region === 1 && run.oceanPoolVersion === 1 ? drawOceanCard(rng, run.roster, [], encounterDepth(run)) : pool[Math.floor(rng() * pool.length)];
    return { ...runFishDefinition(run, texture)!, id: `rival-${i}`, owner: "rival", condition: "healthy" };
  });
}
function finishNode(run: Run, message: string): void {
  if (!run.pending) return;
  run.current = run.pending;
  if (!run.visited.includes(run.pending)) run.visited.push(run.pending);
  run.pending = null;
  delete run.shop;
  delete run.camp;
  run.log = message;
}
export function canRelease(run: Run, id: string): boolean {
  const fish = run.school.find((f) => f.id === id);
  return Boolean(fish && run.school.length > 5 && (fish.condition === "killed" || run.school.filter((f) => f.condition === "healthy").length > 1));
}
export function shopOffers(run: Run): ShopOffer[] {
  if (!run.pending || activeNode(run).type !== "shop") return [];
  return generateShop(run.seed, run.pending, run.region, offers(run), run.reefPoolVersion, run.oceanPoolVersion === 1, run.charmPoolVersion ?? 1, run.voyageVersion === 2);
}
export function buyOffer(run: Run, id: string, replaceIndex?: number): boolean {
  if (run.status !== "active") return false;
  const offer = shopOffers(run).find((entry) => entry.id === id);
  if (!offer || run.shop?.purchased.includes(id) || run.shells < offer.price) return false;
  const full = offer.kind === "charm" && run.charms.length >= CHARM_CAPACITY;
  if (full && (replaceIndex === undefined || !Number.isInteger(replaceIndex) || replaceIndex < 0 || replaceIndex >= CHARM_CAPACITY)) return false;
  if (!full && replaceIndex !== undefined) return false;
  run.shop ??= { nodeId: run.pending!, purchased: [] };
  run.shells -= offer.price;
  if(run.recap)run.recap.purchases++;
  run.shop.purchased.push(id);
  if (offer.kind === "fish") recruit(run, offer.texture);
  else if (full) run.charms[replaceIndex!] = offer.charm;
  else run.charms.push(offer.charm);
  return true;
}
export function consumeCharm(run: Run, id: CharmId): boolean {
  if (run.status !== "active" || !run.pending || !["battle", "boss"].includes(activeNode(run).type)) return false;
  if (!availableCharms(run.charms).includes(id)) return false;
  const index = run.charms.indexOf(id);
  if (index < 0) return false;
  run.charms.splice(index, 1);
  if(run.recap)run.recap.charmsUsed++;
  return true;
}
export function beginFishing(run: Run, texture: string): boolean {
  if (run.status !== "active" || !run.pending || run.fishing || !((activeNode(run).type === "fishing") || (activeNode(run).type === "camp" && run.camp?.phase === "fishing" && run.camp.attempts < 2)) || !offers(run).includes(texture)) return false;
  const seed = Math.floor(random(run.seed + ":" + run.pending + ":fishing" + (run.camp ? ":" + run.camp.attempts : ""))() * 4294967296);
  run.fishing = { nodeId: run.pending, texture, snapshot: new FishingModel(movementFor(texture), REGIONS[run.region].id, seed).snapshot() };
  return true;
}
export function finishFishing(run: Run, snapshot: FishingSnapshot): boolean {
  const attempt = run.fishing;
  if (!attempt || run.status !== "active" || run.pending !== attempt.nodeId || !["fishing", "camp"].includes(activeNode(run).type)
    || activeNode(run).type === 'camp' && (run.camp?.phase !== 'fishing' || run.camp.attempts >= 2)
    || !validSnapshot(snapshot) || snapshot.status === "playing" || snapshot.movement !== movementFor(attempt.texture)
    || snapshot.region !== REGIONS[run.region].id
    || (snapshot.status === "caught" ? snapshot.progress < 1 : snapshot.progress > 0 && snapshot.elapsed < 60)) return false;
  const name = STARTERS.find((fish) => fish.texture === attempt.texture)!.name;
  if (snapshot.status === "caught") recruit(run, attempt.texture);
  if(snapshot.status==='caught'&&run.recap)run.recap.caught++;
  delete run.fishing;
  if (run.camp) {
    run.camp.attempts++;
    run.log = name + (snapshot.status === "caught" ? " Caught! Joined Your School." : " Escaped.");
    return true;
  }
  finishNode(run, snapshot.status === "caught" ? name + " Caught! Joined Your School." : name + " Escaped. This Fishing Stop Is Used Up.");
  return true;
}
export function resolveVisit(run: Run, choice: string, selected: string[] = []): boolean {
  if (!run.pending || run.status !== "active") return false;
  const node = activeNode(run);
  if (node.type === "battle" || node.type === "boss") return false;
  if (node.type === "camp") {
    if (!run.camp || run.fishing) return false;
    if (choice === "leave") { finishNode(run, "You set out from Fish Camp."); return true; }
    if (choice === "fish" && run.camp.phase === "release") { run.camp.phase = "fishing"; return true; }
    if (!canCampRelease(run, choice)) return false;
    const fish = run.school.find(f => f.id === choice)!;
    run.school = run.school.filter(f => f.id !== choice);
    if(run.recap)run.recap.departed++;
    run.log = fish.name + " was released.";
    return true;
  } else if (node.type === "fishing") {
    if (choice !== "leave" || run.fishing) return false;
    finishNode(run, "You Skipped This Fishing Stop.");
  } else if (node.type === "shop") {
    if (choice !== "leave") return buyOffer(run, choice);
    finishNode(run, "You followed the current onward.");
  } else if (node.type === "hydration") {
    if (choice !== "rest" || selected.length > 3 || new Set(selected).size !== selected.length
      || !selected.every((id) => run.school.some((fish) => fish.id === id && fish.condition === "killed"))) return false;
    run.school.forEach((fish) => { if (selected.includes(fish.id)) fish.condition = "healthy"; });
    if(run.recap)run.recap.recoveries+=selected.length;
    run.resolve = Math.min(3, run.resolve + 1);
    finishNode(run, `Hydrated ${selected.length} card${selected.length === 1 ? "" : "s"} and recovered one resolve.`);
  } else if (node.type === "release") {
    if (choice === "leave") finishNode(run, "You kept your school together.");
    else {
      if (!canRelease(run, choice)) return false;
      const fish = run.school.find((f) => f.id === choice)!;
      run.school = run.school.filter((f) => f.id !== choice);
      if(run.recap)run.recap.departed++;
      finishNode(run, `${fish.name} was released back into the ocean.`);
    }
  } else if (node.type === "event") {
    if (run.eventVersion === 1) {
      const texture = offers(run)[0], definition = runFishDefinition(run, texture);
      if (!definition) return false;
      const event = voyageEvent(run, definition.name);
      const option = event.choices.find(o => o.id === choice);
      if (!option || !eventChoiceAvailable(run, option, selected)) return false;
      if (option.trade) run.school = run.school.filter(f => f.id !== selected[0]);
      if(option.trade&&run.recap)run.recap.departed++;
      if (option.heal) run.school.find(f => f.id === selected[0])!.condition = 'healthy';
      if(option.heal&&run.recap)run.recap.recoveries++;
      if (option.recruit) recruit(run, texture);
      run.shells += option.shells ?? 0;
      run.resolve = Math.min(3, run.resolve + (option.resolve ?? 0));
      finishNode(run, `${event.title}: ${option.label}.`);
    } else if (choice === "salvage") {
      run.shells += 14;
      if (run.resolve > 1) run.resolve--;
      finishNode(run, "Recovered 14 shells from the wreck. The dangerous dive cost one resolve (minimum one).");
    } else if (choice === "rescue") {
      recruit(run, offers(run)[0]);
      finishNode(run, `You rescued a ${run.school.at(-1)!.name} from the drifting net.`);
    } else return false;
  } else return false;
  return true;
}
export function battleWinReward(run: Run, node: MapNode): number {
  const base = run.voyageVersion === 2 ? (node.type === 'boss' ? 28 + run.region * 4 : 14 + run.region * 2) : node.type === 'boss' ? 25 : 12;
  return base + (run.rivalSchoolVersion === 1 && node.type === 'battle' && node.elite ? 8 : 0);
}
export function battleResult(run: Run, player: number, rival: number, killedIds: string[] = [], spentCharms: CharmId[] = []): void {
  if (!run.pending || run.status !== "active") return;
  const node = activeNode(run);
  if (node.type !== "battle" && node.type !== "boss") return;
  if(run.recap){
    const record=run.recap.regions[run.region];record[player>rival?'wins':player<rival?'losses':'draws']++;
    record.pointsFor+=player;record.pointsAgainst+=rival;
    if(node.type==='boss'){record.bossAttempts++;if(player>rival)record.bossDefeated=true;}
    run.recap.casualties+=run.school.filter(f=>f.condition==='healthy'&&killedIds.includes(f.id)).length;
  }
  for (const id of spentCharms) consumeCharm(run, id);
  delete run.battle;
  for (const fish of run.school) if (killedIds.includes(fish.id)) fish.condition = "killed";
  if (player < rival) {
    run.resolve--;
    run.log = "The rival won. Lost one resolve. Killed cards need hydration.";
    if (run.resolve <= 0) { run.status = "lost"; run.pending = null; return; }
    if (node.type === "battle") finishNode(run, run.log);
    return;
  }
  if (node.type === "boss" && player === rival) {
    run.log = "The Colossal held the reef. Rematch to pass; no resolve lost.";
    return;
  }
  const reward = player > rival ? battleWinReward(run, node) : run.voyageVersion === 2 ? 6 : 4;
  run.shells += reward;
  finishNode(run, player > rival ? `Victory! Earned ${reward} shells.` : `A tied match. Earned ${reward} shells and sailed onward.`);
  if (node.type === "boss") {
    if (run.region === 2) { run.status = "won"; run.log = "You reached the heart of the Triangle. The three seas are yours."; }
    else {
      if (run.colossalVersion === 1) run.colossalReward=run.region as 0|1;
      run.region++;
      if (run.voyageVersion === 2) {
        if(run.recap)run.recap.recoveries+=Math.min(3,run.school.filter(f=>f.condition==='killed').length);
        run.school.filter(f => f.condition === "killed").slice(0, 3).forEach(f => { f.condition = "healthy"; });
        run.resolve = Math.min(3, run.resolve + 1);
      }
      run.current = run.maps[run.region].nodes[0].id;
      if (!run.visited.includes(run.current)) run.visited.push(run.current);
      arriveAtCamp(run);
      run.log = `The Colossal yields. Welcome to ${REGIONS[run.region].name}.${run.voyageVersion === 2 ? " Passage restored up to three killed fish and one resolve." : ""}`;
    }
  }
}
export function loadRun(): Run | null {
  try {
    const run: Run = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null");
    if (!run || run.version !== 1 || typeof run.seed !== "string" || !Number.isInteger(run.region) || run.region < 0 || run.region > 2 || !Array.isArray(run.school) || run.school.length < 5 || !Array.isArray(run.visited) || !["active", "won", "lost"].includes(run.status)) return null;
    // Rebuild topology, but preserve existing encounter types when rates change.
    const savedMaps = run.maps;
    if(run.recap!==undefined&&!validRecap(run.recap))return null;
    if (run.colossalVersion !== undefined && run.colossalVersion !== 1) return null;
    if (run.guardVersion !== undefined && (run.guardVersion !== 1 || run.colossalVersion !== 1)) return null;
    if (run.colossalReward !== undefined && (run.colossalVersion !== 1 || ![0,1].includes(run.colossalReward) || run.region!==run.colossalReward+1 || run.status!=='active' || run.battle)) return null;
    if (run.campVersion !== undefined && run.campVersion !== 1) return null;
    if (run.rivalSchoolVersion !== undefined && run.rivalSchoolVersion !== 1) return null;
    if (run.eventVersion !== undefined && run.eventVersion !== 1) return null;
    if (run.startingSchool !== undefined && !isStartingSchool(run.startingSchool)) return null;
    if (run.voyageVersion !== undefined && run.voyageVersion !== 2) return null;
    run.maps = REGIONS.map((_, i) => generateMap(run.seed, i, run.voyageVersion ?? 1));
    run.maps.forEach((map, i) => map.nodes.forEach((node) => {
      const saved = savedMaps?.[i]?.nodes?.find((n) => n.id === node.id);
      if (saved && Object.hasOwn(SPACE_INFO, saved.type) && saved.type !== "camp") node.type = saved.type;
      if (run.campVersion === 1 && node.column === 0) node.type = "camp";
      if (run.rivalSchoolVersion === 1 && node.type === 'battle' && saved?.elite === true) node.elite = true;
    }));
    if (!run.maps[run.region].nodes.some((node) => node.id === run.current)) return null;
    const inCamp = run.campVersion === 1 && run.pending === run.current && activeNode(run).type === "camp";
    if (run.camp && (run.status !== 'active' || !inCamp || run.camp.nodeId !== run.pending || !["release", "fishing"].includes(run.camp.phase) || !Number.isInteger(run.camp.attempts) || run.camp.attempts < 0 || run.camp.attempts > 2 || run.camp.phase === "release" && run.camp.attempts !== 0)) return null;
    if (inCamp && !run.camp) return null;
    if (run.pending && !inCamp && !run.maps[run.region].nodes.find((node) => node.id === run.current)?.next.includes(run.pending)) return null;
    if (!run.school.every((fish) => STARTERS.some((s) => s.texture === fish.texture) && ["healthy", "killed", "knocked-out"].includes(fish.condition))) return null;
    // Preserve schools from the earlier recovery model.
    run.school.forEach((fish) => { if ((fish.condition as string) === "knocked-out") fish.condition = "killed"; });
    if (![run.shells, run.resolve, run.serial].every(Number.isFinite)) return null;
    if (run.charmPoolVersion !== undefined && ![1, 2, 3].includes(run.charmPoolVersion)) return null;
    run.charms ??= []; // Older voyages have no Tide Charms yet.
    if (!Array.isArray(run.charms) || !run.charms.every(isCharm)) return null;
    // Older voyages predate roster selection and retain the original full pool.
    run.roster ??= [...ORIGINAL_FISH_TEXTURES];
    if (run.cardBalanceVersion !== undefined && ![1, 2, 3, 4, 5, 6, 7].includes(run.cardBalanceVersion)) return null;
    run.reefPoolVersion ??= 1;
    if (run.oceanPoolVersion !== undefined && run.oceanPoolVersion !== 1) return null;
    if (![1, 2, 3].includes(run.reefPoolVersion)) return null;
    if (!Array.isArray(run.roster) || run.roster.length < 5 || !run.roster.every((texture) => STARTERS.some((fish) => fish.texture === texture))) return null;
    if (run.shop && (run.shop.nodeId !== run.pending || activeNode(run).type !== "shop"
      || !Array.isArray(run.shop.purchased) || new Set(run.shop.purchased).size !== run.shop.purchased.length
      || !run.shop.purchased.every((id) => shopOffers(run).some((offer) => offer.id === id)))) return null;
    if (run.fishing && (run.fishing.nodeId !== run.pending || !['fishing', 'camp'].includes(activeNode(run).type)
      || activeNode(run).type === "camp" && (run.camp?.phase !== "fishing" || run.camp.attempts >= 2)
      || !offers(run).includes(run.fishing.texture) || !validSnapshot(run.fishing.snapshot)
      || run.fishing.snapshot.movement !== movementFor(run.fishing.texture) || run.fishing.snapshot.region !== REGIONS[run.region].id)) return null;
    if (run.battle && (!run.pending || run.status !== "active" || !["battle", "boss"].includes(activeNode(run).type) || !validBattleSave(run.battle, run.pending))) return null;
    return run;
  } catch { return null; }
}
export function saveRun(run: Run): boolean {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(run)); return true; }
  catch { return false; }
}

export function claimColossalReward(run: Run, choice: number): boolean {
  if (run.status!=='active'||run.colossalReward===undefined||!Number.isInteger(choice)) return false;
  const options=COLOSSALS[run.colossalReward].rewards,option=options[choice];
  if (!option && choice!==-1) return false;
  if (option) {
    if (!run.roster.includes(option.texture)) return false;
    const definition=runFishDefinition(run,option.texture);
    if (!definition) return false;
    run.school.push({...companionCard(definition,option),id:`run-${++run.serial}`});
    if(run.recap){run.recap.recruited++;run.recap.companions.push({region:run.colossalReward,name:definition.name,ability:option.ability});}
    run.log=definition.name+' joined your school.';
  }
  delete run.colossalReward;
  return true;
}
