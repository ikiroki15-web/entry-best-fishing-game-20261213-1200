// Sora Ledger entry point: input, the frame loop, and painting order.
// Hold to charge, release to cast, click on the dive, reel against the surge.
import { newState, updateFishing, pressAction, releaseAction, setSpot, buyGear, nextDay, endDay, setupMoment, toast } from "./fishing.js";
import { drawSky, drawWater, drawSpotDressing, drawBoatAndAngler, drawLineAndBobber, drawParticles, drawHookedFish } from "./lake.js";
import { drawTopBar, drawSpotTabs, drawPrompt, drawPowerMeter, drawTensionMeter, drawCatchCard, drawLedger, drawToast } from "./hud.js";
import { wakeAudio } from "./audio.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
document.getElementById("fallback")?.remove();
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261213;
const state = newState(seed);
const input = { holding: false, lean: 0, mouseX: 900, mouseY: 520 };
const keys = new Set();

const moment = params.get("moment");
if (moment) setupMoment(state, moment);
else toast(state, "Dawn on Lake Sora. Hold to cast.", 4);

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * canvas.width,
    y: (event.clientY - rect.top) / rect.height * canvas.height,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  input.mouseX = point.x;
  input.mouseY = point.y;
  state.aimY = Math.min(1, Math.max(0, point.y / canvas.height));
});
canvas.addEventListener("pointerdown", (event) => {
  wakeAudio();
  const point = canvasPoint(event);
  if (point.x < 226 && point.y > 84 && point.y < 282 && state.phase !== "fight") {
    setSpot(state, Math.floor((point.y - 92) / 62));
    return;
  }
  input.holding = true;
  pressAction(state);
});
window.addEventListener("pointerup", () => {
  if (input.holding) releaseAction(state);
  input.holding = false;
});

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  wakeAudio();
  const key = event.key.toLowerCase();
  keys.add(key);
  if (key === " " || key === "enter") {
    event.preventDefault();
    if (state.phase === "ledger" && key === "enter") { nextDay(state); return; }
    input.holding = true;
    pressAction(state);
  } else if (key >= "1" && key <= "3") setSpot(state, Number(key) - 1);
  else if (key >= "4" && key <= "6") buyGear(state, Number(key) - 4);
  else if (key === "l") {
    if (state.phase === "ledger") nextDay(state);
    else state.showLedger = !state.showLedger;
  } else if (key === "e") endDay(state);
  else if (key === "7") setupMoment(state, "leap");
  else if (key === "8") setupMoment(state, "bite");
  else if (key === "9") setupMoment(state, "catch");
  else if (key === "0") setupMoment(state, "ledger");
});
window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === " ") {
    releaseAction(state);
    input.holding = false;
  }
});

function readLean() {
  let lean = 0;
  if (keys.has("a") || keys.has("arrowleft")) lean -= 1;
  if (keys.has("d") || keys.has("arrowright")) lean += 1;
  if (lean === 0 && state.phase === "fight") {
    lean = Math.max(-1, Math.min(1, (input.mouseX - 760) / 260));
    if (Math.abs(lean) < 0.25) lean = 0;
  }
  return lean;
}

function drawAimGuide() {
  if (state.phase !== "charge" && state.phase !== "idle") return;
  const reach = state.phase === "charge" ? state.power : 0.55;
  const tx = 640 + reach * 520;
  const ty = 486 + reach * 128;
  ctx.save();
  ctx.strokeStyle = "rgba(255,246,220,0.5)";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 9]);
  ctx.beginPath();
  ctx.moveTo(560, 300);
  ctx.quadraticCurveTo((560 + tx) / 2, Math.min(300, ty) - 150, tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,217,138,0.9)";
  ctx.beginPath(); ctx.ellipse(tx, ty, 26, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function render() {
  const { pal, sunX } = drawSky(ctx, state);
  drawWater(ctx, state, pal, sunX);
  drawSpotDressing(ctx, state);
  drawAimGuide();
  const tip = drawBoatAndAngler(ctx, state);
  drawLineAndBobber(ctx, state, tip);
  drawHookedFish(ctx, state);
  drawParticles(ctx, state);
  drawTopBar(ctx, state);
  drawSpotTabs(ctx, state);
  drawTensionMeter(ctx, state);
  drawPowerMeter(ctx, state);
  drawCatchCard(ctx, state);
  drawLedger(ctx, state);
  drawToast(ctx, state);
  drawPrompt(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  input.lean = readLean();
  if (!moment) updateFishing(state, dt, input);
  else {
    // Postcard moments still breathe: water, particles and the fish keep moving.
    state.time += dt;
    for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.15; }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const ring of state.rings) { ring.r += 46 * dt; ring.life -= dt * 0.9; }
    state.rings = state.rings.filter((r) => r.life > 0);
    for (const shadow of state.shadows) {
      shadow.x += shadow.dir * shadow.speed * dt;
      if (shadow.x > 1240) shadow.dir = -1;
      if (shadow.x < 560) shadow.dir = 1;
    }
    if (state.phase === "leap-pose") state.phase = "fight";
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
