import type { FishCard } from "../data/starterFish.ts";
import { REGIONS } from "../run/maps.ts";
import { drawSeascape } from "../run/art.ts";
import { cardElement } from "../ui/cardElement.ts";
import { FishingModel, STEP, ZONE_WIDTH, type FishingSnapshot } from "./model.ts";

export class FishingSession {
  private dialog = document.createElement("dialog");
  private canvas = document.createElement("canvas");
  private status = document.createElement("p");
  private action = document.createElement("button");
  private progress = document.createElement("progress");
  private keys = new Set<string>();
  private pointerHeld = false;
  private model: FishingModel;
  private phase: "playing" | "paused" | "caught" = "paused";
  private frame = 0;
  private lastTime = 0;
  private accumulator = 0;
  private saveTime = 0;
  private controller = new AbortController();
  private disposed = false;
  private scenery = document.createElement("canvas");
  constructor(private fish: FishCard, snapshot: FishingSnapshot, seed: string, resumed: boolean,
    private onSave: (snapshot: FishingSnapshot) => void,
    private onFinish: (snapshot: FishingSnapshot) => void, private onClose: () => void) {
    this.model = FishingModel.restore(snapshot);
    this.dialog.className = "voyage-dialog fishing-dialog";
    this.dialog.setAttribute("aria-label", "Fishing for " + fish.name);
    const heading = document.createElement("h3"); heading.textContent = "Fishing · " + REGIONS.find((r) => r.id === snapshot.region)!.name;
    const layout = document.createElement("div"); layout.className = "fishing-layout";
    const info = document.createElement("div"); info.className = "fishing-info";
    const name = document.createElement("h4"); name.textContent = fish.name;
    info.append(cardElement(fish), name);
    const stage = document.createElement("div"); stage.className = "fishing-stage";
    this.canvas.width = 672; this.canvas.height = 320; this.canvas.className = "fishing-canvas";
    this.canvas.tabIndex = 0; this.canvas.setAttribute("aria-label", "Fishing lane. Hold the mouse button, touch, or Right to accelerate against the leftward pull. Left pulls back faster. Release retains momentum. Escape pauses.");
    this.scenery.width = 672; this.scenery.height = 320; drawSeascape(this.scenery, snapshot.region, seed);
    stage.append(this.canvas); layout.append(info, stage);
    this.status.className = "fishing-status"; this.status.setAttribute("role", "status");
    this.progress.max = 1; this.progress.value = this.model.progress; this.progress.setAttribute("aria-label", "Catch progress");
    this.action.className = "voyage-button"; this.action.type = "button";
    this.action.onclick = () => {
      if (this.phase === "caught") { this.close(); return; }
      if (this.phase === "playing") this.pause(); else this.resume();
    };
    this.dialog.append(heading, layout, this.progress, this.status, this.action); document.body.append(this.dialog);
    const options = { signal: this.controller.signal };
    this.dialog.addEventListener("keydown", (event) => {
      if (event.key.startsWith("Arrow")) {
        event.preventDefault();
        if (this.phase === "playing" && (event.key === "ArrowLeft" || event.key === "ArrowRight")) this.keys.add(event.key);
      }
    }, options);
    this.canvas.style.touchAction = "none";
    this.canvas.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || this.phase !== "playing") return;
      event.preventDefault(); this.canvas.focus();
      this.pointerHeld = true; this.canvas.setPointerCapture(event.pointerId);
    }, options);
    const releasePointer = () => { this.pointerHeld = false; };
    this.canvas.addEventListener("pointerup", releasePointer, options);
    this.canvas.addEventListener("pointercancel", releasePointer, options);
    this.canvas.addEventListener("lostpointercapture", releasePointer, options);
    window.addEventListener("keyup", (event) => this.keys.delete(event.key), options);
    window.addEventListener("blur", () => this.pause(), options);
    this.dialog.addEventListener("focusout", () => { this.keys.clear(); this.pointerHeld = false; }, options);
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.pause(); }, options);
    this.dialog.addEventListener("cancel", (event) => { event.preventDefault(); if (this.phase === "caught") this.close(); else this.pause(); }, options);
    this.dialog.showModal();
    // Repaint the lane in local pixels. Fish position and catch physics stay normalized.
    const fitLane = () => {
      this.canvas.width = Math.min(672, Math.max(224, stage.clientWidth));
      this.draw();
    };
    const observer = new ResizeObserver(fitLane);
    observer.observe(stage);
    this.controller.signal.addEventListener("abort", () => observer.disconnect(), { once: true });
    this.updateStatus(); fitLane();
    if (resumed) this.action.focus(); else this.resume();
  }
  destroy(): void {
    if (this.disposed) return;
    if (this.model.status === "playing") this.onSave(this.model.snapshot());
    this.disposed = true; cancelAnimationFrame(this.frame); this.controller.abort(); this.keys.clear(); this.pointerHeld = false;
    this.dialog.close(); this.dialog.remove();
  }
  private close(): void { this.destroy(); this.onClose(); }
  private pause(): void {
    this.keys.clear(); this.pointerHeld = false;
    if (this.phase !== "playing") return;
    this.phase = "paused"; cancelAnimationFrame(this.frame); this.accumulator = 0;
    this.onSave(this.model.snapshot()); this.updateStatus(); this.draw();
  }
  private resume(): void {
    this.canvas.focus();
    this.phase = "playing"; this.keys.clear(); this.pointerHeld = false; this.lastTime = performance.now(); this.accumulator = 0;
    this.updateStatus(); this.frame = requestAnimationFrame(this.tick);
  }
  private tick = (now: number): void => {
    if (this.disposed || this.phase !== "playing") return;
    if (now - this.lastTime > 250) { this.pause(); return; }
    this.accumulator += Math.max(0, now - this.lastTime) / 1000; this.lastTime = now;
    while (this.accumulator >= STEP && this.model.status === "playing") {
      this.model.step(this.keys.has("ArrowLeft"), this.keys.has("ArrowRight") || this.pointerHeld); this.accumulator -= STEP;
    }
    this.progress.value = this.model.progress;
    if (this.model.status !== "playing") {
      this.onFinish(this.model.snapshot());
      if (this.model.status === "escaped") { this.close(); return; }
      this.phase = "caught"; this.keys.clear(); this.pointerHeld = false; this.updateStatus(); this.draw(); this.action.focus(); return;
    }
    if (this.model.elapsed - this.saveTime >= 0.5) { this.onSave(this.model.snapshot()); this.saveTime = this.model.elapsed; }
    this.draw(); this.frame = requestAnimationFrame(this.tick);
  };
  private updateStatus(): void {
    const labels = {
      playing: ["Pause", "Fishing"],
      paused: ["Resume", "Paused"],
      caught: ["Continue", this.fish.name + " Caught! Added To Your School."],
    };
    [this.action.textContent, this.status.textContent] = labels[this.phase];
  }
  private draw(): void {
    const ctx = this.canvas.getContext("2d")!;
    const center = Math.floor(this.canvas.width / 2);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(this.scenery, center - 336, 0);
    ctx.fillStyle = "#061f2de6"; ctx.fillRect(16, 32, this.canvas.width - 32, 256);
    const x = 40, y = 104, width = this.canvas.width - 80, height = 88;
    ctx.fillStyle = "#98b9ae"; ctx.fillRect(x - 4, y - 4, width + 8, height + 8);
    ctx.fillStyle = "#061d2c"; ctx.fillRect(x, y, width, height);
    for (let i = 1; i < 8; i++) { ctx.fillStyle = "#163a4c"; ctx.fillRect(x + Math.round(i * width / 8), y, 2, height); }
    const zoneX = x + Math.round((this.model.zone - ZONE_WIDTH / 2) * width);
    const zoneWidth = Math.round(ZONE_WIDTH * width);
    ctx.fillStyle = this.model.contained ? "#73ddae" : "#609ca7"; ctx.fillRect(zoneX, y + 4, zoneWidth, height - 8);
    ctx.fillStyle = this.model.contained ? "#295c51" : "#214351"; ctx.fillRect(zoneX + 4, y + 8, zoneWidth - 8, height - 16);
    const fishX = x + Math.round(this.model.fish * width);
    const pattern = ["......####....", "#...########..", "##.#######.##.", "##############", "##.##########.", "#...########..", "......####...."];
    ctx.fillStyle = "#fff0bf";
    pattern.forEach((row, py) => [...row].forEach((p, px) => { if (p === "#") ctx.fillRect(fishX - 14 + px * 2, y + 36 + py * 2, 2, 2); }));
    ctx.fillStyle = "#ffffff"; ctx.fillRect(fishX + 6, y + 40, 2, 2);
    ctx.fillStyle = "#355565"; ctx.fillRect(x, 232, width, 16);
    ctx.fillStyle = "#eed49b"; ctx.fillRect(x, 232, Math.round(width * this.model.progress), 16);
    ctx.font = '16px "Reef Pixel"'; ctx.textAlign = "center";
    ctx.fillText("CATCH " + Math.round(this.model.progress * 100) + "% · " + Math.max(0, Math.ceil(60 - this.model.elapsed)) + "s", center, 276);
    if (this.phase !== "playing") {
      ctx.fillStyle = "#061d2cee"; ctx.fillRect(center - 96, 112, 192, 72);
      ctx.fillStyle = "#eed49b"; ctx.fillText(this.phase === "paused" ? "PAUSED" : "CAUGHT!", center, 156);
    }
  }
}
