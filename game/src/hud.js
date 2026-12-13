// Interface drawn on the canvas: the day ledger, spot tabs, tension meter,
// catch card and the tackle shop. Panels stay at the edges, off the water.
import { SPOTS, GEAR, gradeOf } from "./species.js";
import { drawFish } from "./fishArt.js";
import { W, H } from "./lake.js";

export function panel(ctx, x, y, w, h, r = 14, fill = "rgba(16,34,42,0.82)") {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = "rgba(245,225,180,0.35)"; ctx.lineWidth = 1.4; ctx.stroke();
}

export function text(ctx, str, x, y, size = 16, color = "#f4ead2", align = "left", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function clockLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function drawTopBar(ctx, state) {
  panel(ctx, 18, 14, 430, 58, 16);
  text(ctx, "SORA LEDGER", 38, 36, 25, "#ffe9b8", "left", "bold");
  text(ctx, `Day ${state.day}  ·  ${clockLabel(state.hour)}  ·  ${state.spot.name}`, 38, 59, 15, "#cfe0d8");
  panel(ctx, W - 468, 14, 450, 58, 16);
  text(ctx, `Caught  ${state.log.length}`, W - 438, 36, 21, "#ffffff", "left", "bold");
  text(ctx, `Day value  ${state.dayValue} coins`, W - 438, 59, 15, "#ffd98a");
  text(ctx, `Purse  ${state.coins}`, W - 42, 36, 21, "#ffe9b8", "right", "bold");
  text(ctx, state.best ? `Best  ${state.best.species.name} ${state.best.kg.toFixed(1)} kg` : "Best  —", W - 42, 59, 14, "#cfe0d8", "right");
}

export function drawSpotTabs(ctx, state) {
  SPOTS.forEach((spot, i) => {
    const x = 18, y = 92 + i * 62, w = 196, h = 52;
    const active = state.spot.id === spot.id;
    panel(ctx, x, y, w, h, 12, active ? "rgba(122,84,40,0.92)" : "rgba(16,34,42,0.68)");
    ctx.fillStyle = spot.tint;
    ctx.beginPath(); ctx.arc(x + 22, y + 26, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}  ${spot.name}`, x + 40, y + 19, 16.5, active ? "#fff3d6" : "#e6ddc8", "left", "bold");
    text(ctx, spot.hint, x + 40, y + 39, 12.5, active ? "#ffe2ae" : "#b9c9c2");
  });
  panel(ctx, 18, 286, 196, 74, 12, "rgba(16,34,42,0.62)");
  text(ctx, "TACKLE", 34, 306, 13, "#ffd98a", "left", "bold");
  text(ctx, GEAR[0].tiers[state.gear.rod], 34, 328, 13.5, "#e6ddc8");
  text(ctx, `${GEAR[1].tiers[state.gear.lure]} · ${GEAR[2].tiers[state.gear.line]}`, 34, 348, 13.5, "#e6ddc8");
}

export function drawPrompt(ctx, state) {
  const prompts = {
    idle: "Hold SPACE or mouse to charge the cast — aim with the mouse, release to throw",
    charge: "Release to cast…  farther water is deeper water",
    cast: "The lure settles…",
    wait: state.nibble > 0 ? "A nibble. Wait for the bobber to dive…" : "Watch the bobber. Click or SPACE the instant it dives",
    bite: "NOW! Click or SPACE to set the hook!",
    fight: "Hold to reel · ease off in the red · A / D to lean against the surge",
    landed: "In the creel! It goes in the ledger.",
    escaped: "Gone. The lake keeps that one.",
    ledger: "The day is written. Spend, then sleep.",
  };
  const label = prompts[state.phase] || "";
  const w = Math.max(430, label.length * 8.6);
  panel(ctx, W / 2 - w / 2, H - 62, w, 44, 22, state.phase === "bite" ? "rgba(150,52,32,0.92)" : "rgba(16,34,42,0.8)");
  text(ctx, label, W / 2, H - 40, state.phase === "bite" ? 23 : 17.5, "#fff6e0", "center", state.phase === "bite" ? "bold" : "");
  text(ctx, "1–3 spot · L ledger & shop · M mute", W - 24, H - 88, 13.5, "rgba(244,234,210,0.85)", "right");
}

export function drawPowerMeter(ctx, state) {
  if (state.phase !== "charge") return;
  const x = W / 2 - 190, y = H - 128, w = 380, h = 20;
  panel(ctx, x - 12, y - 30, w + 24, 66, 14);
  text(ctx, "CAST POWER", W / 2, y - 14, 13, "#ffd98a", "center", "bold");
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#7fb069"); grad.addColorStop(0.65, "#e8c96a"); grad.addColorStop(1, "#d64533");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * state.power, h, 10); ctx.fill();
  text(ctx, state.power < 0.35 ? "shallows" : state.power < 0.7 ? "mid-water" : "the deep", W / 2, y + 10, 13, "#17242a", "center", "bold");
}

export function drawTensionMeter(ctx, state) {
  if (state.phase !== "fight" || !state.fish) return;
  const x = W - 86, y = 120, w = 34, h = 336;
  panel(ctx, x - 26, y - 44, 92, h + 96, 16);
  text(ctx, "LINE", x + 17, y - 26, 14, "#ffd98a", "center", "bold");
  const zones = [[0, 0.32, "#5a7d8c"], [0.32, 0.72, "#7fb069"], [0.72, 0.9, "#e8c96a"], [0.9, 1, "#d64533"]];
  for (const [lo, hi, color] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(x, y + h * (1 - hi), w, h * (hi - lo));
  }
  ctx.globalAlpha = 1;
  const ty = y + h * (1 - state.tension);
  ctx.fillStyle = "#fff6e0";
  ctx.beginPath();
  ctx.moveTo(x - 12, ty); ctx.lineTo(x - 2, ty - 8); ctx.lineTo(x - 2, ty + 8); ctx.closePath(); ctx.fill();
  ctx.fillRect(x, ty - 2.5, w, 5);
  text(ctx, state.tension > 0.9 ? "SNAP!" : state.tension > 0.72 ? "straining" : state.tension < 0.2 ? "slack!" : "holding",
    x + 17, y + h + 24, 13.5, state.tension > 0.9 ? "#ff9a7a" : "#f4ead2", "center", "bold");
  // Fish stamina + distance under the meter.
  text(ctx, `${Math.max(0, state.fish.distance).toFixed(0)} m`, x + 17, y + h + 46, 14, "#cfe0d8", "center");
  if (state.fish.surgeDir !== 0) {
    const arrow = state.fish.surgeDir > 0 ? "▶ SURGE" : "SURGE ◀";
    panel(ctx, W / 2 - 110, 96, 220, 44, 22, "rgba(150,52,32,0.9)");
    text(ctx, arrow, W / 2, 118, 22, "#fff6e0", "center", "bold");
  }
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c || (state.phase !== "landed" && !state.showCard)) return;
  const x = W / 2 - 300, y = 108, w = 600, h = 238;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
  panel(ctx, x, y, w, h, 20, "rgba(246,236,210,0.97)");
  ctx.restore();
  ctx.strokeStyle = "#b08968"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 14); ctx.stroke();
  text(ctx, `CATCH No. ${state.log.length}  ·  ${gradeOf(c.species, c.kg)}`, x + 34, y + 36, 15, "#9a6a3a", "left", "bold");
  text(ctx, c.species.name, x + 34, y + 72, 40, "#27404a", "left", "bold");
  text(ctx, c.species.latin, x + 36, y + 104, 17, "#7a6a52", "left", "italic");
  drawFish(ctx, c.species, x + 160, y + 162, 252, -0.06, false, state.time);
  text(ctx, `${c.kg.toFixed(1)} kg`, x + w - 36, y + 84, 44, "#27404a", "right", "bold");
  text(ctx, `worth ${c.value} coins`, x + w - 36, y + 124, 21, "#9a6a3a", "right", "bold");
  text(ctx, `Caught at ${clockLabel(c.hour)}`, x + w - 36, y + 156, 15.5, "#5d5340", "right");
  text(ctx, `in the ${c.spotName}`, x + w - 36, y + 180, 15.5, "#5d5340", "right");
  text(ctx, c.species.note, x + w / 2, y + h - 22, 14.5, "#7a6a52", "center", "italic");
}

export function drawLedger(ctx, state) {
  if (state.phase !== "ledger" && !state.showLedger) return;
  const x = W - 512, y = 84, w = 478, h = 556;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  panel(ctx, x, y, w, h, 18, "rgba(246,236,210,0.98)");
  ctx.restore();
  text(ctx, `DAY ${state.day} LEDGER`, x + 30, y + 38, 27, "#27404a", "left", "bold");
  text(ctx, "what the day was worth", x + 30, y + 66, 15.5, "#7a6a52", "left", "italic");
  text(ctx, `${state.dayValue} coins`, x + w - 30, y + 40, 27, "#9a6a3a", "right", "bold");
  ctx.strokeStyle = "#c9b48a"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 28, y + 84); ctx.lineTo(x + w - 28, y + 84); ctx.stroke();

  const rows = state.log.slice(-7);
  if (rows.length === 0) text(ctx, "An empty creel. The lake was kind anyway.", x + 30, y + 116, 16, "#5d5340");
  rows.forEach((entry, i) => {
    const ry = y + 104 + i * 33;
    drawFish(ctx, entry.species, x + 70, ry, 68, 0, false, state.time + i);
    text(ctx, entry.species.name, x + 112, ry - 8, 17, "#27404a", "left", "bold");
    text(ctx, `${clockLabel(entry.hour)} · ${entry.spotName}`, x + 112, ry + 13, 13, "#7a6a52");
    text(ctx, `${entry.kg.toFixed(1)} kg`, x + w - 118, ry, 17, "#27404a", "right");
    text(ctx, `${entry.value}c`, x + w - 30, ry, 17, "#9a6a3a", "right", "bold");
  });
  const totalY = y + 104 + Math.max(rows.length, 1) * 33 + 4;
  ctx.beginPath(); ctx.moveTo(x + 28, totalY); ctx.lineTo(x + w - 28, totalY); ctx.stroke();
  text(ctx, `${state.log.length} fish counted · purse ${state.coins} coins`, x + 30, totalY + 24, 16, "#27404a", "left", "bold");

  const shopY = totalY + 44;
  text(ctx, "TACKLE SHOP — press 4 / 5 / 6 to buy", x + 30, shopY, 14.5, "#9a6a3a", "left", "bold");
  GEAR.forEach((gear, i) => {
    const tier = state.gear[gear.id];
    const gy = shopY + 27 + i * 38;
    const next = tier + 1;
    const owned = next >= gear.tiers.length;
    const afford = !owned && state.coins >= gear.prices[next];
    ctx.fillStyle = owned ? "rgba(127,176,105,0.25)" : afford ? "rgba(232,201,106,0.4)" : "rgba(0,0,0,0.06)";
    ctx.beginPath(); ctx.roundRect(x + 26, gy - 19, w - 52, 38, 10); ctx.fill();
    text(ctx, `${4 + i}  ${owned ? gear.tiers[tier] : gear.tiers[next]}`, x + 42, gy - 6, 16.5, "#27404a", "left", "bold");
    text(ctx, gear.blurb, x + 42, gy + 12, 12.5, "#7a6a52");
    text(ctx, owned ? "OWNED" : `${gear.prices[next]} coins`, x + w - 42, gy, 16, owned ? "#4d7a4a" : afford ? "#9a6a3a" : "#a08a6a", "right", "bold");
  });
  text(ctx, state.phase === "ledger" ? "ENTER — sleep, wake to a new dawn" : "L — close the ledger", x + w / 2, y + h - 24, 15.5, "#7a6a52", "center", "italic");
}

export function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  const w = Math.max(300, state.toast.length * 10);
  panel(ctx, W / 2 - w / 2, 150, w, 50, 25, "rgba(122,84,40,0.94)");
  text(ctx, state.toast, W / 2, 175, 21, "#fff6e0", "center", "bold");
}
