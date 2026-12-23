import { panel as makePanel } from '../ui/panels.ts';
import { FishingSession } from "../fishing/view.ts";
import {runRecapView} from '../ui/runRecap.ts';
import { COLOSSALS, GUARDS, companionCard } from './colossals.ts';
import { drawColossalArt } from './colossalArt.ts';
import { claimColossalReward } from './state.ts';
import { ABILITIES } from '../abilities.ts';
import { recordDiscoveries } from '../journal.ts';
import { openJournal } from '../ui/journal.ts';
import { voyageEvent, eventChoiceAvailable } from './events.ts';
import { reefAudio } from "../audio/audio.ts";
import { cardElement } from "../ui/cardElement";
import { tidePlayLimit } from '../twoTide';
import { voyageMatchFormat } from './battleSave';
import { CHARMS, availableCharms, CHARM_CAPACITY, charmCanvas } from "../data/tideCharms.ts";
import { shopOffers, battleWinReward, runFishDefinition } from "./state.ts";
import { drawEncounterArt, encounterTitle, isEncounterSpace } from "./encounters.ts";
import { drawIcon, drawSeascape } from "./art.ts";
import { REGIONS, SPACE_INFO, type MapNode, type Space } from "./maps.ts";
import { activeNode, beginFishing, finishFishing, canRelease, canCampRelease, campMinimum, createRun, enterNode, loadRun, offers, reachable, resolveVisit, saveRun, buyOffer, type Run } from "./state.ts";

let memory: Run | null = null;
export function currentRun(): Run | null {
  memory ??= loadRun();
  if (memory) recordDiscoveries(memory.school.map(f => f.texture));
  return memory;
}
export function persistRun(run: Run): boolean { memory = run; recordDiscoveries(run.school.map(f => f.texture)); return saveRun(run); }

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag); el.className = className; el.textContent = text; return el;
}
function button(text: string, callback: () => void, className = "voyage-button"): HTMLButtonElement {
  const el = element("button", className, text); el.type = "button"; el.onclick = callback; return el;
}
export class VoyageView {
  private root: HTMLElement;
  private run: Run | null;
  private preview: number;
  private observer?: ResizeObserver;
  private storageOk = true;
  private viewingMap = false;
  private fishing?: FishingSession;
  constructor(root: HTMLElement) {
    this.root = root; this.run = currentRun(); this.preview = this.run?.region ?? 0;
    this.render();
  }
  destroy(): void { this.fishing?.destroy(); this.fishing = undefined; this.observer?.disconnect(); this.root.replaceChildren(); }
  private save(): void { if (this.run) this.storageOk = persistRun(this.run); }
  private start(seed?: string): void {
    const id = seed?.trim().slice(0, 64) || crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();
    this.viewingMap = false; this.run = createRun(id, 2, undefined, true, true); this.preview = 0; this.save(); this.render();
  }
  private render(): void {
    reefAudio.setTrack(`map-${(this.run?.region ?? 0) as 0 | 1 | 2}`);
    this.fishing?.destroy(); this.fishing = undefined;
    if (this.run?.fishing && this.run.fishing.snapshot.status !== "playing") {
      finishFishing(this.run, this.run.fishing.snapshot); this.save();
    }
    this.observer?.disconnect(); this.root.replaceChildren();
    const run = this.run;
    this.root.dataset.region = REGIONS[this.preview].id;
    const top = element("header", "voyage-top");
    const encounter = run?.status === "active" && run.pending && (isEncounterSpace(activeNode(run).type) || run.colossalVersion===1 && activeNode(run).type==='boss') && !this.viewingMap;
    const title = element("div");
    title.append(element("p", "voyage-kicker", "KING OF THE REEF / EXPEDITION"), element("h2", "voyage-title", run?.status==="won" ? "Voyage victorious" : run?.status==="lost" ? "Voyage recap" : run?.pending && !this.viewingMap && !encounter ? "Rival school" : encounter ? (run && activeNode(run).type==="boss" ? "A Colossal awaits" : "A pause in the current") : run ? "Chart your course" : "Beyond the shallows"));
    const controls = element("nav", "voyage-controls");
    const menu = element("a", "voyage-button", "Main Menu"); menu.href = "#menu";
    controls.append(menu);
    controls.append(button('Collection journal', () => openJournal(run)));
    if (run) controls.append(button('Inspect school', () => openJournal(run, 'school')));
    if (run) controls.append(button("New voyage", () => this.newRunDialog()));
    if (run?.status === "active") controls.append(button("Tide Charms", () => this.popup("Tide Charms", this.charmInventory(run))));
    if (this.viewingMap && run?.pending) controls.prepend(button("Resume visit →", () => { this.viewingMap = false; this.preview = run.region; this.render(); }));
    top.append(title, controls); this.root.append(top);
    if(run&&run.status!=='active'){
      const recap=runRecapView(run,()=>this.newRunDialog());this.root.append(recap);
      const art = recap.querySelector<HTMLElement>(".run-finale-art")!;
      art.scrollLeft = (art.scrollWidth - art.clientWidth) / 2;
      recap.querySelector('h2')?.focus({preventScroll:true});window.scrollTo({top:0});return;
    }
    if (run?.colossalReward!==undefined) {
      const panel=element('section','encounter-content'),boss=COLOSSALS[run.colossalReward];
      panel.append(element('h3','',boss.name+' yields'),element('p','','Choose a companion'));
      const stock=element('div','shop-stock');
      boss.rewards.forEach((reward,index)=>{
        if (!run.roster.includes(reward.texture)) return;
        const fish=companionCard(runFishDefinition(run,reward.texture)!,reward);
        const item=element('div','shop-offer');item.append(cardElement(fish),element('p','',ABILITIES[reward.ability].name),button('Recruit '+fish.name,()=>{if(claimColossalReward(run,index)){this.preview=run.region;this.save();this.render();}}));stock.append(item);
      });
      panel.append(stock,button('Continue without recruiting',()=>{claimColossalReward(run,-1);this.preview=run.region;this.save();this.render();}));
      this.root.append(panel);return;
    }
    if (run?.pending && !encounter && !this.viewingMap && run.status === 'active') {
      const node = activeNode(run);
      const briefing = element('section', 'encounter-content battle-briefing');
      briefing.append(element('h3', '', node.type === 'boss' ? REGIONS[run.region].boss : node.elite ? 'Elite battle' : 'Battle'));
      this.renderEncounterActions(briefing, run, node);
      briefing.append(button('View chart', () => { this.viewingMap = true; this.render(); }));
      this.root.append(briefing);
      window.scrollTo(0, 0);
      return;
    }
    if (encounter && run) {
      this.renderEncounter(run, activeNode(run));
      if (run.fishing) this.openFishing(true);
      return;
    }
    if (!run) {
      const intro = element("div", "voyage-intro");
      intro.append(element("p", "voyage-kicker", "THREE SEAS. ONE SCHOOL."), element("h3", "", "Leave the shore. Find the impossible."), element("p", "", "Choose branching currents, catch new creatures, and challenge the Colossals of the reef, the abyss, and the Triangle."));
      const seed = element("input"); seed.placeholder = "Optional voyage seed"; seed.maxLength = 64; seed.setAttribute("aria-label", "Voyage seed");
      intro.append(seed, button("Begin voyage →", () => this.start(seed.value)));
      this.root.append(intro);
      window.scrollTo(0, 0);
      return;
    }
    const tabs = element("div", "voyage-regions");
    REGIONS.forEach((region, index) => {
      const tab = button(`0${index + 1}   ${region.name}${run && index > run.region ? " · UNCHARTED" : ""}`, () => { this.preview = index; this.render(); }, "region-tab");
      tab.setAttribute("aria-pressed", String(index === this.preview)); tabs.append(tab);
    });
    this.root.append(tabs);
    const region = REGIONS[this.preview];
    const regionHeading = element("div", "voyage-region-heading");
    regionHeading.append(element("h3", "", region.name), element("p", "", region.subtitle));
    if (run) {
      const resources = element("div", "voyage-resources");
      for (const [icon, label] of [["resolve", `${run.resolve}/3 Resolve`], ["shell", `${run.shells} Shells`], ["school", `${run.school.filter((f) => f.condition === "healthy").length}/${run.school.length} Ready`]]) {
        const resource = element("span", "resource");
        const symbol = element("span", `pixel-icon icon-${icon}`); symbol.setAttribute("aria-hidden", "true");
        resource.append(symbol, element("span", "", label)); resources.append(resource);
      }
      regionHeading.append(resources);
    }
    this.root.append(regionHeading);
    const map = run.maps[this.preview];
    const viewport = element("div", "voyage-map-scroll");
    const stage = element("div", "voyage-map");
    const background = element("canvas", "voyage-scenery"); background.setAttribute("aria-hidden", "true");
    const paths = element("canvas", "voyage-paths"); paths.setAttribute("aria-hidden", "true");
    stage.append(background, paths); viewport.append(stage); this.root.append(viewport);
    const buttons = new Map<string, HTMLButtonElement>();
    const available = run && run.region === this.preview ? reachable(run) : [];
    const layers = element("div", "voyage-zones");
    region.zones.forEach((zone) => layers.append(element("span", "", zone)));
    stage.append(layers);
    map.nodes.forEach((node) => {
      const info = SPACE_INFO[node.type];
      const label = node.type === "boss" ? run?.colossalVersion===1 ? COLOSSALS[this.preview].name : region.boss : node.elite ? "Elite battle" : info.name;
      const btn = button("", () => this.renderDetail(run, node), `map-node node-${node.type}`);
      btn.style.setProperty("--node-color", node.elite ? "#ffd582" : info.color);
      btn.setAttribute("aria-label", `${label}, step ${node.column}${available.includes(node.id) ? ", available" : ""}`);
      btn.title = label;
      if (available.includes(node.id)) btn.classList.add("available");
      if (run?.visited.includes(node.id)) btn.classList.add("visited");
      if (run?.current === node.id || run?.pending === node.id) btn.classList.add("current");
      const icon = element("canvas"); drawIcon(icon, node.type, node.elite ? "#ffd582" : info.color);
      btn.append(icon, element("span", "node-label", label));
      stage.append(btn); buttons.set(node.id, btn);
    });
    const draw = () => {
      const lastColumn = Math.max(...map.nodes.map(n => n.column));
      const width = Math.max(224 + lastColumn * 96, Math.floor(viewport.clientWidth));
      const height = Math.max(540, Math.min(740, window.innerHeight - 380));
      stage.style.width = `${width}px`; stage.style.height = `${height}px`;
      for (const canvas of [background, paths]) { canvas.width = width; canvas.height = height; }
      drawSeascape(background, region.id, run.seed);
      const positions = new Map<string, { x: number; y: number }>();
      map.nodes.forEach((node) => {
        const x = Math.round(108 + node.column * (width - 224) / lastColumn);
        const y = Math.round(110 + node.lane * (height - 224) / 4);
        positions.set(node.id, { x, y });
        const btn = buttons.get(node.id)!; btn.style.left = `${x - 24}px`; btn.style.top = `${y - 24}px`;
      });
      const ctx = paths.getContext("2d")!;
      map.nodes.forEach((node) => node.next.forEach((id) => {
        const a = positions.get(node.id)!, b = positions.get(id)!;
        const traveled = run?.visited.includes(node.id) && run?.visited.includes(id);
        const next = available.includes(id) && node.id === run?.current;
        ctx.strokeStyle = traveled ? "#edd6a1" : next ? "#d3fbe0" : "#88a7b366";
        ctx.lineWidth = traveled || next ? 3 : 2;
        ctx.setLineDash(traveled ? [] : [5, 7]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }));
    };
    draw(); this.observer = new ResizeObserver(draw); this.observer.observe(viewport);
    const focusNode = map.nodes.find(n => n.id === (run?.pending ?? run?.current));
    if (focusNode) viewport.scrollLeft = Math.max(0, parseInt(buttons.get(focusNode.id)!.style.left) - viewport.clientWidth / 3);
    const footer = element("div", "voyage-footer");
    const legend = element("div", "voyage-legend");
    (["camp", "battle", "fishing", "shop", "event", "hydration", "release", "boss"] as Space[]).forEach((type) => {
      const item = element("span"); const icon = element("canvas"); drawIcon(icon, type, SPACE_INFO[type].color);
      item.append(icon, element("span", "", SPACE_INFO[type].name)); legend.append(item);
    });
    if (map.nodes.some(n => n.elite)) {
      const item = element('span'), icon = element('canvas'); drawIcon(icon, 'battle', '#ffd582');
      item.append(icon, element('span', '', 'Elite battle')); legend.append(item);
    }
    footer.append(legend, element("p", "voyage-seed", run ? (this.storageOk ? "AUTO-SAVED" : "SAVE UNAVAILABLE — KEEP THIS TAB OPEN") : "A different chart for every voyage"));
    this.root.append(footer);
    if (run.log) regionHeading.append(element("p", "map-status", run.log));
    if (run?.fishing) this.openFishing(true);
  }
  private popup(title: string, content: HTMLElement): void {
    const dialog = makePanel(this.root, title, content);
    dialog.addEventListener('close', () => dialog.remove(), {once: true});
    dialog.showModal();
  }
  private charmInventory(run: Run): HTMLElement {
    const section = element("section", "held-charms");
    section.setAttribute("aria-label", "Your Tide Charms");
    section.append(element("h4", "", `Your Tide Charms · ${Math.min(run.charms.length, CHARM_CAPACITY)}/${CHARM_CAPACITY}`));
    const slots = element("div", "charm-inventory");
    const available = availableCharms(run.charms);
    for (let index = 0; index < CHARM_CAPACITY; index++) {
      const entry = element("div", "charm-entry");
      const id = available[index];
      if (id) entry.append(charmCanvas(id), element("strong", "", CHARMS[id].name), element("p", "", CHARMS[id].description));
      else entry.append(element("strong", "", "Empty Slot"));
      slots.append(entry);
    }
    section.append(slots);
    if (run.charms.length > CHARM_CAPACITY) section.append(element("p", "", `${run.charms.length - CHARM_CAPACITY} reserve charms`));
    return section;
  }
  private renderDetail(run: Run, node: MapNode): void {
    const panel = element('section', 'voyage-detail');
    this.describeSpace(panel, run, node);
    this.popup('Chart space', panel);
  }
  private describeSpace(panel: HTMLElement, run: Run, node: MapNode): void {
    if (this.preview !== run.region) {
      panel.append(element("h3", "", this.preview > run.region ? "Waters yet to be charted" : "A sea behind you"), button("Return to your school →", () => { this.preview = run.region; this.render(); })); return;
    }
    const info = SPACE_INFO[node.type];
    panel.append(element("h3", "", node.type === "boss" ? run.colossalVersion===1 ? COLOSSALS[run.region].name : REGIONS[run.region].boss : node.elite ? "Elite battle" : info.name));
    if (run.pending && node.id !== run.pending) {
      panel.append(element('p', '', 'Finish your current visit first.'));
      return;
    }
    if (node.type === 'battle' && run.rivalSchoolVersion === 1) {

      if (!run.pending) panel.append(element('p', '', 'Win: ' + battleWinReward(run, node) + ' shells. Tie: ' + (run.voyageVersion === 2 ? 6 : 4) + ' shells. Loss: −1 resolve.'));
    }
    if (!run.pending) {
      const impact: Partial<Record<Space, string>> = { fishing: '1 catch attempt', shop: '3 offers', hydration: 'Restore up to 3 creatures · +1 resolve', release: 'Permanent release · Minimum school: 5', event: 'Unknown encounter' };
      if (impact[node.type]) panel.append(element('p', '', impact[node.type]));
      if (reachable(run).includes(node.id)) panel.append(button("Enter this space →", () => { if (enterNode(run, node.id)) { this.viewingMap = false; this.save(); this.render(); } }));
      else panel.append(element("p", "", run.visited.includes(node.id) ? "Already visited." : "This space is not connected to your current position."));
      return;
    }
    if (isEncounterSpace(node.type) || node.type==='boss' && run.colossalVersion===1) {
      panel.append(button("Resume visit →", () => { this.viewingMap = false; this.render(); }));
      return;
    }
    panel.append(button("Resume battle →", () => { this.viewingMap = false; this.render(); }));
  }
  private renderEncounter(run: Run, node: MapNode): void {
    const screen = element("section", "encounter-screen"); screen.dataset.encounter = node.type;
    const nav = element("div", "encounter-navigation");
    nav.append(button("← View chart", () => { this.viewingMap = true; this.preview = run.region; this.render(); }), element("p", "voyage-kicker", REGIONS[run.region].name + " / " + SPACE_INFO[node.type].name));
    const artFrame = element("div", "encounter-art");
    const art = element("canvas"); art.setAttribute("aria-hidden", "true"); artFrame.append(art);
    const panel = element("div", "encounter-content");
    const heading = element("h3", "", node.type==='boss' ? COLOSSALS[run.region].name : node.type === 'event' && run.eventVersion === 1 ? voyageEvent(run, '').title : encounterTitle(node.type)); heading.tabIndex = -1;
    panel.append(heading);
    const resources = element("p", "encounter-resources", run.shells + " Shells · " + run.resolve + "/3 Resolve · " + run.school.filter(f => f.condition === "healthy").length + "/" + run.school.length + " Ready");
    const status = element("p", "encounter-status", node.type === "shop" ? `${run.shop?.purchased.length ?? 0} / 3 Offers Purchased · ${this.storageOk ? "Auto-saved" : "Save unavailable"}` : ""); status.setAttribute("role", "status");
    panel.append(resources); if (status.textContent) panel.append(status);
    if (run.camp?.attempts && !run.fishing) panel.append(element('p', 'encounter-status', run.log));
    if (!this.storageOk) panel.append(element("p", "encounter-status", "Save unavailable — keep this tab open."));
    this.renderEncounterActions(panel, run, node);
    screen.append(nav, artFrame, panel); this.root.append(screen);
    const draw = () => { art.width = Math.max(640, Math.floor(artFrame.clientWidth)); art.height = 256; if(node.type==='boss')drawColossalArt(art,REGIONS[run.region].id,run.seed);else drawEncounterArt(art, node.type, REGIONS[run.region].id, run.seed); };
    draw(); this.observer = new ResizeObserver(draw); this.observer.observe(artFrame);
    artFrame.scrollLeft = (art.width - artFrame.clientWidth) / 2;
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
  private renderEncounterActions(panel: HTMLElement, run: Run, node: MapNode): void {
    const actions = element("div", "encounter-actions");
    if (node.type === "battle" || node.type === "boss") {
      panel.append(element("p", "", voyageMatchFormat(run.battle) === 'two-tide'
        ? `2 tides · ${tidePlayLimit(REGIONS[run.region].id)} plays per side each`
        : '1 tide · Saved battle'));
      const reward = battleWinReward(run, node);
      panel.append(element("p", "", `Win: ${reward} shells. ${node.type === "boss" ? "Tie: rematch." : `Tie: ${run.voyageVersion === 2 ? 6 : 4} shells.`} Loss: −1 resolve.`));
      const guard = GUARDS[run.region];
      if (node.type === 'boss' && run.guardVersion && run.roster.includes(guard.texture)) {
        panel.append(element('p', 'guard-name', guard.name + ' · ' + ABILITIES[guard.ability].name));
      }
      const attempts=node.type==='boss'?run.recap?.regions[run.region].bossAttempts:undefined;
      if(node.type==='boss')panel.append(element('p','encounter-status',`${attempts===undefined?'':`Attempt ${attempts+1} · `}${run.charms.length} charm${run.charms.length===1?'':'s'} remaining`));
      actions.append(button(run.battle ? "Resume saved battle →" : node.type === "boss" ? attempts ? "Rematch Colossal →" : "Challenge Colossal →" : "Enter battle →", () => { this.save(); window.location.hash = "#voyage-battle"; }));
    } else if (node.type === "shop") {
      panel.append(this.charmInventory(run));

      const stock = element("div", "shop-stock");
      for (const offer of shopOffers(run)) {
        const full = offer.kind === "charm" && run.charms.length >= CHARM_CAPACITY;
        const sold = run.shop?.purchased.includes(offer.id) ?? false;
        const pick = button("", () => full ? this.replaceCharm(offer.id) : this.resolve(offer.id), "catch-choice shop-offer");
        pick.dataset.offerId = offer.id;
        if (offer.kind === "fish") {
          const fish = runFishDefinition(run, offer.texture)!;
          pick.append(cardElement({ ...fish, owner: "player", condition: "healthy" }), element("strong", "", fish.name), element("span", "offer-description", "Ready"));
        } else {
          const art = element("span", "school-card-art charm-card"); art.append(charmCanvas(offer.charm, 8));
          art.style.borderColor = CHARMS[offer.charm].color;
          pick.append(art, element("strong", "", CHARMS[offer.charm].name), element("span", "offer-description", CHARMS[offer.charm].description));
        }
        pick.append(element("small", "", `${offer.price} Shells`), element("span", "offer-status", sold ? "Sold Out" : run.shells < offer.price ? `Need ${offer.price - run.shells} More` : full ? "Choose Charm to Replace (3/3)" : "Buy"));
        pick.disabled = sold || run.shells < offer.price;
        stock.append(pick);
      }
      panel.append(stock);
      actions.append(button("Sail On", () => this.resolve("leave")));
    } else if (node.type === "fishing" || node.type === "camp" && run.camp?.phase === "fishing") {
      if (run.camp) panel.append(element("p", "care-selection", `${2 - run.camp.attempts} / 2 fishing attempts remaining`));
      for (const texture of run.camp && run.camp.attempts >= 2 ? [] : offers(run)) {
        const fish = runFishDefinition(run, texture)!;
        const pick = button("", () => {
          if (beginFishing(run, texture)) { this.save(); this.openFishing(false); }
        }, "catch-choice");
        pick.append(cardElement({ ...fish, owner: "player", condition: "healthy" }), element("strong", "", fish.name), element("small", "", "Fish"));
        actions.append(pick);
      }
      actions.append(button(run.camp ? "Leave Camp →" : "Skip", () => this.resolve("leave")));
    } else if (node.type === "hydration" || node.type === "release" || node.type === "camp") {
      const hydration = node.type === "hydration";
      const choices = hydration ? run.school.filter((f) => f.condition === "killed") : run.school;
      const selected = new Set<string>();
      const limit = hydration ? 3 : 1;
      const status = element("p", "care-selection");
      const confirm = button("", () => {
        if (resolveVisit(run, hydration ? "rest" : [...selected][0], [...selected])) {
          reefAudio.play(hydration ? "heal" : "reward");
          this.save(); this.render();
        }
      });
      const picks: HTMLButtonElement[] = [];
      const update = () => {
        status.textContent = hydration ? `${selected.size} / ${Math.min(3, choices.length)} Cards Selected` : "Permanent release · 1 creature";
        confirm.textContent = hydration ? `${selected.size ? `Hydrate ${selected.size} ${selected.size === 1 ? "Card" : "Cards"}` : "Continue"}${run.resolve < 3 ? " · +1 Resolve" : ""}` : "Confirm Release";
        confirm.disabled = !hydration && selected.size === 0;
        picks.forEach((pick) => {
          const checked = selected.has(pick.dataset.cardId!);
          pick.setAttribute("aria-pressed", String(checked));
          pick.disabled = (!checked && selected.size >= limit) || (!hydration && !(node.type === "camp" ? canCampRelease(run, pick.dataset.cardId!) : canRelease(run, pick.dataset.cardId!)));
        });
      };
      for (const fish of choices) {
        const pick = button("", () => {
          if (selected.has(fish.id)) selected.delete(fish.id); else selected.add(fish.id);
          update();
        }, "catch-choice care-choice");
        pick.dataset.cardId = fish.id;
        pick.append(cardElement(fish), element("strong", "", fish.name), element("small", "", fish.condition === "killed" ? "Killed" : "Ready"));
        picks.push(pick); actions.append(pick);
      }
      if (hydration && !choices.length) panel.append(element("p", "", run.resolve < 3 ? "All creatures healthy · +1 resolve available" : "All creatures healthy"));
      if (node.type === "camp") panel.append(element("p", "care-selection", `Keep at least ${campMinimum(run)} ready creatures`));
      panel.append(status); update();
      const controls = element("div", "care-controls"); controls.append(confirm);
      if (!hydration) controls.append(button(node.type === "camp" ? "Continue to Fishing →" : "Keep My School", () => this.resolve(node.type === "camp" ? "fish" : "leave")));
      actions.append(controls);
    }
    else if (node.type === "event" && run.eventVersion === 1) {
      const offered = runFishDefinition(run, offers(run)[0])!;
      const event = voyageEvent(run, offered.name);
      panel.append(element('p', '', event.text));
      if (event.choices.some(c => c.recruit)) panel.append(cardElement({...offered, id:'event-offer', owner:'player', condition:'healthy'}));
      let selected: string[] = [];
      const buttons: HTMLButtonElement[] = [];
      const update = () => event.choices.forEach((choice,i) => { buttons[i].disabled = !eventChoiceAvailable(run, choice, choice.trade || choice.heal ? selected : []); });
      if (event.choices.some(c => c.trade || c.heal)) {
        const label = element('label', '', event.choices.some(c => c.trade) ? 'Creature to exchange (removed permanently): ' : 'Killed creature to restore: ');
        const select = element('select'); select.append(new Option('Choose a creature', ''));
        run.school.filter(f => event.choices.some(c => c.trade) || f.condition === 'killed').forEach(f => select.append(new Option(`${f.name} · ${f.condition}`, f.id)));
        select.onchange = () => { selected = select.value ? [select.value] : []; update(); };
        label.append(select); panel.append(label);
      }
      for (const choice of event.choices) {
        const pick = button(choice.label, () => {
          if (resolveVisit(run, choice.id, choice.trade || choice.heal ? selected : [])) { reefAudio.play('reward'); this.save(); this.render(); }
        }); buttons.push(pick); actions.append(pick);
      }

      update();
    }
    else if (node.type === "event") {
      panel.append(element("p", "", ["A tide-stranded skiff carries a shell chest and a tangled fishing net.", "Beneath the ice, a wreck holds a chest and a creature caught in its rigging.", "Lightning exposes a ghost ship. A trapped creature calls from beside its treasure."][run.region]));
      actions.append(button("Rescue the creature", () => this.resolve("rescue")), button("Salvage: +14 shells, −1 resolve (min 1)", () => this.resolve("salvage")));
    }
    panel.append(actions);
  }
  private resolve(choice: string): void {
    if (this.run && resolveVisit(this.run, choice)) { if (choice !== "leave") reefAudio.play("reward"); this.save(); this.render(); }
  }
  private replaceCharm(offerId: string): void {
    const run = this.run, offer = run && shopOffers(run).find(o => o.id === offerId);
    if (!run || !offer || offer.kind !== "charm") return;
    const dialog = element("dialog", "voyage-dialog"); dialog.setAttribute("aria-label", "Replace a held charm");
    dialog.append(element("h3", "", `Buy ${CHARMS[offer.charm].name} · ${offer.price} Shells`), element("p", "", "Discard one held charm. No refund."));
    const status = element("p", ""); status.setAttribute("role", "status");
    let selected: number | undefined;
    const confirm = button("Choose a charm first", () => {
      if (selected === undefined) return;
      if (!buyOffer(run, offerId, selected)) { status.textContent = "Purchase unavailable. Your shells and charms were kept."; return; }
      reefAudio.play("reward"); this.save(); dialog.close(); dialog.remove(); this.render();
    }); confirm.disabled = true;
    const picks = availableCharms(run.charms).map((id, index) => button(`${index + 1}. ${CHARMS[id].name} — ${CHARMS[id].description}`, () => {
      selected = index;
      picks.forEach((pick, i) => pick.setAttribute("aria-pressed", String(i === index)));
      status.textContent = `Discard ${CHARMS[id].name}; receive ${CHARMS[offer.charm].name}. ${run.shells} → ${run.shells - offer.price} shells.`;
      confirm.textContent = `Confirm replacement · ${offer.price} Shells`; confirm.disabled = false;
    }));
    picks.forEach(pick => { pick.setAttribute("aria-pressed", "false"); dialog.append(pick); });
    dialog.append(status, confirm, button("Cancel · Keep My Charms", () => { dialog.close(); }));
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    this.root.append(dialog); dialog.showModal();
  }
  private openFishing(resumed: boolean): void {
    const run = this.run, attempt = run?.fishing;
    if (!run || !attempt || this.fishing) return;
    const fish = runFishDefinition(run, attempt.texture)!;
    this.fishing = new FishingSession({ ...fish, owner: "player", condition: "healthy" }, attempt.snapshot, run.seed, resumed,
      (snapshot) => { if (run.fishing?.nodeId === attempt.nodeId) { run.fishing.snapshot = snapshot; this.save(); } },
      (snapshot) => { reefAudio.play(snapshot.status === "caught" ? "reward" : "defeat"); finishFishing(run, snapshot); this.save(); },
      () => { this.fishing = undefined; this.render(); });
  }
  private newRunDialog(): void {
    const dialog = element("dialog", "voyage-dialog");
    dialog.append(element("h3", "", "Chart a new voyage?"), element("p", "", "This replaces your saved voyage with three newly generated maps."));
    const seed = element("input"); seed.placeholder = "Optional seed"; seed.maxLength = 64; seed.setAttribute("aria-label", "New voyage seed");
    dialog.append(seed, button("Start new voyage", () => { dialog.close(); dialog.remove(); this.start(seed.value); }), button("Keep sailing", () => { dialog.close(); dialog.remove(); }));
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    this.root.append(dialog); dialog.showModal();
  }
}
