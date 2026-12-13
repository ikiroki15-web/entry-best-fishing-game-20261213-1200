// Painting Lake Sora: sky by the hour, pine shore, glittering water,
// the wooden boat and its angler. Everything is drawn, nothing is loaded.
import { drawFish, mouthPoint } from "./fishArt.js";

export const W = 1280;
export const H = 720;
export const HORIZON = 398;

const PALETTES = [
  { hour: 6, skyTop: "#3d5a80", skyMid: "#e5989b", skyLow: "#ffd9a0", sun: "#ffdf9e", waterTop: "#4d7d8c", waterDeep: "#173f4d", hill: "#33566b", hillFar: "#6d8ea3" },
  { hour: 9, skyTop: "#5aa7c7", skyMid: "#a8d8d8", skyLow: "#f2ecd8", sun: "#fff3c4", waterTop: "#4f96a8", waterDeep: "#1d5568", hill: "#3c6b5d", hillFar: "#7fa8a0" },
  { hour: 13, skyTop: "#4a90c4", skyMid: "#9fd0e0", skyLow: "#eef3da", sun: "#fff8d8", waterTop: "#4593a8", waterDeep: "#174e63", hill: "#356552", hillFar: "#74a08e" },
  { hour: 17, skyTop: "#5b6fa6", skyMid: "#e8a37c", skyLow: "#ffd9a3", sun: "#ffc98a", waterTop: "#527f8f", waterDeep: "#1b4256", hill: "#3a5468", hillFar: "#7d8ba3" },
  { hour: 18.6, skyTop: "#2e3a5c", skyMid: "#b56576", skyLow: "#f2b880", sun: "#ffab73", waterTop: "#3d6274", waterDeep: "#122f42", hill: "#263d4f", hillFar: "#55677f" },
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
}
export function paletteAt(hour) {
  let lo = PALETTES[0], hi = PALETTES[PALETTES.length - 1];
  for (let i = 0; i < PALETTES.length - 1; i++) {
    if (hour >= PALETTES[i].hour && hour <= PALETTES[i + 1].hour) { lo = PALETTES[i]; hi = PALETTES[i + 1]; break; }
  }
  const t = Math.min(1, Math.max(0, (hour - lo.hour) / Math.max(0.001, hi.hour - lo.hour)));
  const out = {};
  for (const k of Object.keys(lo)) if (k !== "hour") out[k] = mix(lo[k], hi[k], t);
  return out;
}

function ridge(ctx, baseY, amp, seed, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON + 4);
  for (let x = 0; x <= W; x += 16) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, HORIZON + 4);
  ctx.closePath(); ctx.fill();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - s * 0.04, y - s * 0.18, s * 0.08, s * 0.2);
  for (let i = 0; i < 3; i++) {
    const w = s * (0.62 - i * 0.16);
    const top = y - s * (0.35 + i * 0.3);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + s * 0.34);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, top + s * 0.34);
    ctx.closePath(); ctx.fill();
  }
}

function cloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#fff4e0";
  for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -14, 24], [-16, -10, 20]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawSky(ctx, state) {
  const pal = paletteAt(state.hour);
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.55, pal.skyMid); sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  const sunT = (state.hour - 6) / 12.6;
  const sunX = 180 + sunT * 920;
  const sunY = 330 - Math.sin(sunT * Math.PI) * 235;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, "rgba(255,230,170,0.95)");
  glow.addColorStop(0.25, "rgba(255,205,140,0.45)");
  glow.addColorStop(1, "rgba(255,205,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();

  const drift = (state.time * 4) % 1400;
  cloud(ctx, ((160 + drift) % 1400) - 60, 92, 1.15, 0.34);
  cloud(ctx, ((720 + drift * 0.6) % 1400) - 60, 64, 0.85, 0.3);
  cloud(ctx, ((1080 + drift * 0.8) % 1400) - 60, 150, 1.35, 0.27);
  cloud(ctx, ((430 + drift * 0.45) % 1400) - 60, 196, 0.7, 0.22);

  ctx.strokeStyle = "rgba(40,55,70,0.75)";
  ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const bx = 240 + i * 150 + Math.sin(state.time * 0.5 + i) * 18;
    const by = 120 + (i % 3) * 34 + Math.cos(state.time * 0.8 + i * 2) * 5;
    const flap = Math.sin(state.time * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  ridge(ctx, 348, 120, 1.7, pal.hillFar);
  ridge(ctx, 382, 74, 4.2, pal.hill);
  for (let i = 0; i < 46; i++) {
    const x = (i * 61) % 1300 - 10;
    const y = HORIZON - 6 - ((i * 29) % 26);
    pine(ctx, x, y, 34 + ((i * 37) % 30), pal.hill);
  }
  return { pal, sunX, sunY };
}

export function drawWater(ctx, state, pal, sunX) {
  const water = ctx.createLinearGradient(0, HORIZON, 0, H);
  water.addColorStop(0, pal.waterTop);
  water.addColorStop(0.35, mix(pal.waterTop.startsWith("#") ? pal.waterTop : "#4d7d8c", "#1d5568", 0.4));
  water.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  // Sun glitter path: short bright dashes widening toward the viewer.
  for (let i = 0; i < 90; i++) {
    const t = i / 90;
    const y = HORIZON + 8 + t * t * 300;
    const spread = 26 + t * 210;
    const x = sunX + Math.sin(i * 12.9898) * spread + Math.sin(state.time * 1.6 + i) * 7;
    const len = 10 + t * 38 * (0.5 + Math.abs(Math.sin(i * 7.3)));
    ctx.strokeStyle = `rgba(255,224,160,${0.42 - t * 0.22})`;
    ctx.lineWidth = 1.6 + t * 2.4;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  // Ambient ripple strokes across the whole lake.
  ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const y = HORIZON + 14 + ((i * 47) % 300);
    const x = ((i * 173 + Math.sin(state.time * 0.7 + i) * 22) % 1320) - 20;
    const len = 16 + (i % 5) * 9;
    ctx.strokeStyle = `rgba(230,245,240,${0.06 + (i % 4) * 0.025})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // Dark fish shadows cruising under the surface: a hint where to cast.
  for (const shadow of state.shadows) {
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.translate(shadow.x, shadow.y);
    ctx.scale(shadow.dir, 1);
    ctx.fillStyle = "#0b2c3a";
    ctx.beginPath();
    ctx.ellipse(0, 0, shadow.len / 2, shadow.len * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-shadow.len / 2, 0);
    ctx.lineTo(-shadow.len * 0.72, -shadow.len * 0.16);
    ctx.lineTo(-shadow.len * 0.72, shadow.len * 0.16);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

export function drawSpotDressing(ctx, state) {
  const spot = state.spot.id;
  if (spot === "reeds") {
    for (let i = 0; i < 26; i++) {
      const x = 880 + (i * 53) % 390;
      const base = 640 + (i * 31) % 70;
      const sway = Math.sin(state.time * 1.3 + i) * 5;
      ctx.strokeStyle = i % 3 ? "#4d7a4a" : "#6d9a58";
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + sway * 0.4, base - 60, x + sway, base - 108 - (i % 4) * 14); ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = "#7a5230";
        ctx.beginPath(); ctx.ellipse(x + sway, base - 118 - (i % 4) * 14, 5, 17, sway * 0.01, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 700 + (i * 83) % 520, y = 596 + (i * 41) % 96;
      ctx.fillStyle = "rgba(84,140,84,0.9)";
      ctx.beginPath(); ctx.ellipse(x, y, 30, 9, 0, 0.25, Math.PI * 2 - 0.25); ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = "#f2b8c6";
        for (let p = 0; p < 5; p++) {
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(p * 1.26) * 7, y - 6 + Math.sin(p * 1.26) * 3, 6, 4, p, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#ffd97a";
        ctx.beginPath(); ctx.arc(x, y - 6, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (spot === "dock") {
    ctx.fillStyle = "rgba(90,64,42,0.92)";
    for (let i = 0; i < 7; i++) ctx.fillRect(952 + i * 46, 486 - i * 3, 40, 13);
    ctx.fillStyle = "rgba(70,48,30,0.95)";
    for (const px of [970, 1080, 1190]) ctx.fillRect(px, 492, 15, 118);
    ctx.strokeStyle = "rgba(50,36,24,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(962, 500); ctx.lineTo(1270, 484); ctx.stroke();
    ctx.fillStyle = "rgba(120,90,60,0.9)";
    ctx.save(); ctx.translate(1120, 560); ctx.rotate(0.5); ctx.fillRect(-70, -8, 140, 15); ctx.restore();
  } else {
    ctx.strokeStyle = "rgba(190,230,235,0.35)"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const x = 640 + i * 78, y = 470 + (i % 3) * 52;
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(state.time + i) * 8, y, 44, 8, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = "#d64533";
    ctx.beginPath(); ctx.ellipse(1150, 452, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4ead2"; ctx.fillRect(1147, 434, 6, 12);
  }
}

export function rodTip(state) {
  const bend = state.phase === "fight" ? state.tension * 0.85
    : state.phase === "charge" ? state.power * 0.35 : 0.12;
  const sway = Math.sin(state.time * 1.8) * 3;
  return { x: 566 - bend * 104 + sway, y: 296 + bend * 128, bend };
}

export function drawBoatAndAngler(ctx, state) {
  const bob = Math.sin(state.time * 1.15) * 4;
  const bx = 286, by = 574 + bob;
  // Reflection smear under the hull.
  ctx.fillStyle = "rgba(12,40,52,0.4)";
  ctx.beginPath(); ctx.ellipse(bx + 10, by + 62, 215, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(235,248,245,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(bx + 8, by + 56 + i * 9, 180 + i * 26 + Math.sin(state.time * 2 + i) * 6, 7 + i * 2, 0, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  // Hull with planks and a painted stripe.
  ctx.beginPath();
  ctx.moveTo(bx - 196, by - 26);
  ctx.quadraticCurveTo(bx - 150, by + 52, bx - 40, by + 58);
  ctx.lineTo(bx + 130, by + 58);
  ctx.quadraticCurveTo(bx + 205, by + 40, bx + 232, by - 38);
  ctx.lineTo(bx + 196, by - 44);
  ctx.quadraticCurveTo(bx + 60, by - 20, bx - 150, by - 34);
  ctx.closePath();
  const hull = ctx.createLinearGradient(0, by - 44, 0, by + 60);
  hull.addColorStop(0, "#9a6a42"); hull.addColorStop(0.5, "#7c5230"); hull.addColorStop(1, "#5d3c22");
  ctx.fillStyle = hull; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = "rgba(45,28,14,0.55)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(bx - 200, by - 8 + i * 18);
    ctx.quadraticCurveTo(bx, by + 8 + i * 18, bx + 235, by - 22 + i * 18); ctx.stroke();
  }
  ctx.fillStyle = "#c2542b";
  ctx.fillRect(bx - 205, by - 40, 445, 11);
  ctx.restore();
  ctx.strokeStyle = "rgba(40,24,12,0.7)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(bx - 196, by - 26);
  ctx.quadraticCurveTo(bx, by - 6, bx + 232, by - 38); ctx.stroke();

  // Bench, creel basket, lantern, tackle box.
  ctx.fillStyle = "#a87c4f"; ctx.fillRect(bx - 92, by - 44, 150, 13);
  ctx.fillStyle = "#8a6238"; ctx.fillRect(bx - 80, by - 31, 12, 26); ctx.fillRect(bx + 34, by - 31, 12, 26);
  ctx.fillStyle = "#c9a35f";
  ctx.beginPath();
  ctx.moveTo(bx - 168, by - 16); ctx.lineTo(bx - 104, by - 16);
  ctx.lineTo(bx - 114, by + 34); ctx.lineTo(bx - 158, by + 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,84,36,0.8)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(bx - 166 + i * 2, by - 4 + i * 11); ctx.lineTo(bx - 106 - i * 2, by - 4 + i * 11); ctx.stroke(); }
  ctx.fillStyle = "#3e5c50"; ctx.fillRect(bx + 96, by - 30, 62, 34);
  ctx.fillStyle = "#2e463c"; ctx.fillRect(bx + 96, by - 30, 62, 9);
  ctx.fillStyle = "#e8c96a"; ctx.fillRect(bx + 120, by - 20, 13, 8);
  const lampGlow = ctx.createRadialGradient(bx + 196, by - 62, 2, bx + 196, by - 62, 54);
  lampGlow.addColorStop(0, "rgba(255,214,130,0.85)"); lampGlow.addColorStop(1, "rgba(255,214,130,0)");
  ctx.fillStyle = lampGlow; ctx.fillRect(bx + 140, by - 118, 112, 112);
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(bx + 196, by - 34); ctx.lineTo(bx + 196, by - 80); ctx.stroke();
  ctx.strokeStyle = "#33413c"; ctx.lineWidth = 3;
  ctx.strokeRect(bx + 186, by - 78, 20, 30);
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(bx + 190, by - 72, 12, 18);

  // The angler: mustard jacket, teal scarf, wide hat, leaning into the rod.
  const lean = state.phase === "fight" ? state.tension * 10 : state.phase === "charge" ? -state.power * 8 : 0;
  const ax = bx - 18 + lean, ay = by - 48;
  ctx.strokeStyle = "#4a3b2c"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax - 6, ay + 6); ctx.lineTo(ax + 52, ay + 16); ctx.lineTo(ax + 58, ay + 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - 14, ay + 8); ctx.lineTo(ax + 30, ay + 26); ctx.lineTo(ax + 28, ay + 46); ctx.stroke();
  ctx.fillStyle = "#2e2a26";
  ctx.beginPath(); ctx.ellipse(ax + 62, ay + 48, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 32, ay + 50, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  const jacket = ctx.createLinearGradient(ax - 30, ay - 92, ax + 30, ay + 14);
  jacket.addColorStop(0, "#d9a441"); jacket.addColorStop(1, "#b97f27");
  ctx.fillStyle = jacket;
  ctx.beginPath();
  ctx.moveTo(ax - 30, ay + 12);
  ctx.quadraticCurveTo(ax - 38, ay - 58, ax - 12, ay - 84);
  ctx.quadraticCurveTo(ax + 22, ay - 92, ax + 30, ay - 52);
  ctx.quadraticCurveTo(ax + 34, ay - 10, ax + 24, ay + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2f6f6a";
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 82, 24, 11, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ax + 16, ay - 80); ctx.lineTo(ax + 34, ay - 38); ctx.lineTo(ax + 20, ay - 34); ctx.lineTo(ax + 6, ay - 74); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(ax + 6, ay - 104, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d4030";
  ctx.beginPath(); ctx.arc(ax + 13, ay - 92, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  ctx.fillStyle = "#17242a";
  ctx.beginPath(); ctx.arc(ax + 16, ay - 106, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a5a34";
  ctx.beginPath(); ctx.ellipse(ax + 4, ay - 120, 40, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 128, 22, 13, -0.06, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c2542b"; ctx.fillRect(ax - 20, ay - 124, 44, 6);

  // Rod: a tapered curve from hands to tip, bending with tension.
  const tip = rodTip(state);
  const handX = ax + 62, handY = ay - 44;
  ctx.strokeStyle = "#d9a441"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax + 22, ay - 62); ctx.quadraticCurveTo(ax + 52, ay - 58, handX, handY); ctx.stroke();
  ctx.strokeStyle = "#b97f27"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 44); ctx.quadraticCurveTo(ax + 44, ay - 34, handX - 14, handY + 12); ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(handX, handY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(handX - 16, handY + 13, 8, 0, Math.PI * 2); ctx.fill();

  const buttX = handX - 34, buttY = handY + 22;
  const ctrlX = (buttX + tip.x) / 2 + 30, ctrlY = (buttY + tip.y) / 2 - 66 + tip.bend * 60;
  for (let i = 0; i < 12; i++) {
    const t0 = i / 12, t1 = (i + 1) / 12;
    const px = (t) => (1 - t) * (1 - t) * buttX + 2 * (1 - t) * t * ctrlX + t * t * tip.x;
    const py = (t) => (1 - t) * (1 - t) * buttY + 2 * (1 - t) * t * ctrlY + t * t * tip.y;
    ctx.strokeStyle = i % 2 ? "#6d4a2f" : "#7d5636";
    ctx.lineWidth = 7 - t0 * 5;
    ctx.beginPath(); ctx.moveTo(px(t0), py(t0)); ctx.lineTo(px(t1), py(t1)); ctx.stroke();
  }
  ctx.fillStyle = "#33413c";
  ctx.beginPath(); ctx.arc(handX - 6, handY + 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9c9c9"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(handX - 6, handY + 18, 7, state.time * (state.reeling ? 14 : 0.6), state.time * (state.reeling ? 14 : 0.6) + 4); ctx.stroke();
  return tip;
}

export function drawLineAndBobber(ctx, state, tip) {
  const lure = state.lure;
  if (!lure.active) return;
  const taut = state.phase === "fight";
  ctx.strokeStyle = taut ? "rgba(255,246,220,0.95)" : "rgba(255,250,235,0.75)";
  ctx.lineWidth = taut ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (taut && state.fish) {
    const m = mouthPoint(state.fish.x, state.fish.y, state.fish.len, state.fish.angle, state.fish.flip);
    const sag = Math.max(0, 26 - state.tension * 30);
    ctx.quadraticCurveTo((tip.x + m.x) / 2, (tip.y + m.y) / 2 + sag, m.x, m.y);
  } else {
    const sag = state.phase === "cast" ? 12 : 54;
    ctx.quadraticCurveTo((tip.x + lure.x) / 2, Math.max(tip.y, lure.y) + sag, lure.x, lure.y);
  }
  ctx.stroke();

  if (state.phase === "wait" || state.phase === "bite" || state.phase === "cast") {
    const dip = state.phase === "bite" ? 9 + Math.sin(state.time * 22) * 3
      : state.nibble > 0 ? Math.sin(state.time * 18) * 3 : Math.sin(state.time * 2.4) * 2;
    ctx.strokeStyle = "rgba(240,250,248,0.55)"; ctx.lineWidth = 2;
    const ringR = state.phase === "bite" ? 30 + Math.sin(state.time * 8) * 7 : 17 + Math.sin(state.time * 2.4) * 4;
    ctx.beginPath(); ctx.ellipse(lure.x, lure.y + 4, ringR, ringR * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(lure.x, lure.y + 4, ringR * 1.7, ringR * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#e8e2d2";
    ctx.beginPath(); ctx.arc(lure.x, lure.y + dip, 9, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#d64533";
    ctx.beginPath(); ctx.arc(lure.x, lure.y + dip, 9, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff6e0";
    ctx.fillRect(lure.x - 1.6, lure.y + dip - 24, 3.2, 17);
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(lure.x, lure.y + dip - 26, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const ring of state.rings) {
    ctx.strokeStyle = `rgba(240,250,248,${Math.max(0, ring.life) * 0.7})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(ring.x, ring.y, ring.r, ring.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawHookedFish(ctx, state) {
  const fish = state.fish;
  if (!fish) return;
  if (fish.y > HORIZON + 30) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#0b2c3a";
    ctx.beginPath(); ctx.ellipse(fish.x, Math.min(H - 30, fish.y + 46), fish.len * 0.55, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawFish(ctx, fish.species, fish.x, fish.y, fish.len, fish.angle, fish.flip, state.time);
}
