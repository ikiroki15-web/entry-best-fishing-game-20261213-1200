// The fishing itself: cast, wait, read the bite, fight the surge, land it,
// write it in the ledger. Spots, hours and gear all change the odds.
import { SPOTS, SPECIES, GEAR, pickSpecies, rollWeight, valueOf } from "./species.js";
import { sfx } from "./audio.js";

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newState(seed = 20261213) {
  const rand = seededRandom(seed);
  return {
    rand, time: 0, day: 1, hour: 6.4, coins: 40, dayValue: 0,
    spot: SPOTS[0], phase: "idle", phaseTime: 0,
    power: 0, aimY: 0.5, reeling: false, lean: 0,
    lure: { active: false, x: 0, y: 0, tx: 0, ty: 0, t: 0, depth: 0.3 },
    biteAt: 0, biteWindow: 0, nibble: 0, hooked: null,
    fish: null, tension: 0, slackTime: 0,
    log: [], lastCatch: null, best: null,
    gear: { rod: 0, lure: 0, line: 0 },
    particles: [], rings: [],
    shadows: Array.from({ length: 7 }, (_, i) => ({
      x: 620 + rand() * 560, y: 470 + rand() * 190, len: 60 + rand() * 90,
      dir: i % 2 ? 1 : -1, speed: 9 + rand() * 16,
    })),
    toast: "", toastUntil: 0, showLedger: false, showCard: false, muted: false,
  };
}

export function toast(state, message, seconds = 2.6) {
  state.toast = message;
  state.toastUntil = state.time + seconds;
}

function splash(state, x, y, count, color = "#eaf6f2", power = 1) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (state.rand() - 0.5) * 1.7;
    const speed = (60 + state.rand() * 190) * power;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: 1.6 + state.rand() * 3.4, life: 0.55 + state.rand() * 0.6, color,
    });
  }
  state.rings.push({ x, y: y + 3, r: 12, life: 1 });
}

export function setSpot(state, index) {
  if (state.phase === "fight" || state.phase === "cast") return;
  state.spot = SPOTS[index];
  state.phase = "idle"; state.lure.active = false; state.fish = null; state.showCard = false;
  toast(state, `${state.spot.name} — ${state.spot.hint}`);
}

export function pressAction(state) {
  if (state.phase === "idle") {
    state.phase = "charge"; state.phaseTime = 0; state.power = 0; state.showCard = false;
  } else if (state.phase === "bite") {
    hookFish(state);
  } else if (state.phase === "wait") {
    // Striking at a nibble spooks the fish: reading beats mashing.
    state.phase = "idle"; state.lure.active = false;
    toast(state, "Too soon — that was only a nibble.");
    sfx.deny();
  } else if (state.phase === "landed" || state.phase === "escaped") {
    state.phase = "idle"; state.showCard = false; state.fish = null;
  }
}

export function releaseAction(state) {
  if (state.phase !== "charge") return;
  const rodBonus = state.gear.rod * 0.09;
  const reach = Math.min(1, state.power + rodBonus);
  state.lure = {
    active: true, t: 0,
    x: 500, y: 330,
    tx: 640 + reach * 520,
    ty: 486 + reach * 128 + (state.aimY - 0.5) * 40,
    depth: Math.min(1, 0.12 + reach * 0.85 * (0.55 + state.spot.depth * 0.6)),
  };
  state.phase = "cast"; state.phaseTime = 0;
  state.hour = Math.min(18.6, state.hour + 0.22);
  sfx.cast();
}

function scheduleBite(state) {
  const lureBonus = state.gear.lure * 0.9;
  state.biteAt = state.time + Math.max(1.6, 3.2 + state.rand() * 4.5 - lureBonus);
  state.nibble = 0;
}

function hookFish(state) {
  const species = state.hooked;
  const kg = rollWeight(species, state.lure.depth, state.rand);
  const distance = 14 + state.lure.depth * 24;
  state.fish = {
    species, kg, value: valueOf(species, kg),
    distance, stamina: 0.55 + species.temper * 0.5 + kg * 0.05,
    x: state.lure.x, y: state.lure.y + 26,
    len: 120 + Math.min(190, kg * 26),
    angle: 0.25, flip: true,
    surgeDir: 0, surgeAt: state.time + 1.1, surgeUntil: 0, leap: 0,
  };
  state.phase = "fight"; state.phaseTime = 0;
  state.tension = 0.45; state.slackTime = 0;
  splash(state, state.fish.x, state.lure.y, 26, "#eaf6f2", 1.2);
  toast(state, `${species.name} on! ${kg.toFixed(1)} kg of temper.`);
  sfx.bite();
}

function landFish(state) {
  const fish = state.fish;
  const entry = {
    species: fish.species, kg: fish.kg, value: fish.value,
    hour: state.hour, spotName: state.spot.name,
  };
  state.log.push(entry);
  state.lastCatch = entry;
  state.dayValue += entry.value;
  state.coins += entry.value;
  if (!state.best || entry.kg > state.best.kg) state.best = entry;
  state.phase = "landed"; state.phaseTime = 0; state.showCard = true;
  state.lure.active = false;
  splash(state, 560, 556, 42, "#fff3d6", 1.35);
  sfx.splash(); sfx.land(); sfx.coin();
  state.hour = Math.min(18.6, state.hour + 0.3);
}

function loseFish(state, why) {
  state.phase = "escaped"; state.phaseTime = 0;
  state.lure.active = false;
  if (state.fish) splash(state, state.fish.x, 540, 30, "#eaf6f2", 1.1);
  toast(state, why, 3);
  if (why.includes("snapped")) sfx.snap(); else sfx.splash();
}

export function buyGear(state, index) {
  const gear = GEAR[index];
  const tier = state.gear[gear.id];
  if (tier + 1 >= gear.tiers.length) { toast(state, `${gear.tiers[tier]} is already the best.`); return; }
  const price = gear.prices[tier + 1];
  if (state.coins < price) { toast(state, `Need ${price} coins for the ${gear.tiers[tier + 1]}.`); sfx.deny(); return; }
  state.coins -= price;
  state.gear[gear.id] = tier + 1;
  toast(state, `${gear.tiers[tier + 1]} bought — ${gear.blurb}.`);
  sfx.coin();
}

export function endDay(state) {
  state.phase = "ledger"; state.showLedger = true; state.lure.active = false; state.fish = null;
}

export function nextDay(state) {
  state.day += 1;
  state.hour = 6.4;
  state.log = [];
  state.dayValue = 0;
  state.lastCatch = null;
  state.showLedger = false;
  state.phase = "idle";
  toast(state, `Day ${state.day}. The lake is glass again.`);
}

export function updateFishing(state, dt, input) {
  state.time += dt;
  state.phaseTime += dt;
  state.lean = input.lean;
  state.reeling = input.holding && state.phase === "fight";

  for (const shadow of state.shadows) {
    shadow.x += shadow.dir * shadow.speed * dt;
    if (shadow.x > 1240) shadow.dir = -1;
    if (shadow.x < 560) shadow.dir = 1;
    shadow.y += Math.sin(state.time * 0.6 + shadow.len) * 3 * dt;
  }
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const ring of state.rings) { ring.r += 46 * dt; ring.life -= dt * 0.9; }
  state.rings = state.rings.filter((r) => r.life > 0);
  if (state.nibble > 0) state.nibble -= dt;

  if (state.phase === "charge") {
    state.power = Math.min(1, state.phaseTime / 1.15);
  } else if (state.phase === "cast") {
    const lure = state.lure;
    lure.t = Math.min(1, lure.t + dt / 0.85);
    const t = lure.t;
    lure.x = 500 + (lure.tx - 500) * t;
    lure.y = 330 + (lure.ty - 330) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) {
      lure.y = lure.ty;
      state.phase = "wait"; state.phaseTime = 0;
      splash(state, lure.x, lure.y, 12, "#eaf6f2", 0.55);
      sfx.plop();
      scheduleBite(state);
    }
  } else if (state.phase === "wait") {
    if (state.time > state.biteAt - 1.4 && state.nibble <= 0 && state.rand() < dt * 0.9) {
      state.nibble = 0.7; sfx.nibble();
    }
    if (state.time >= state.biteAt) {
      state.hooked = pickSpecies(state.spot, state.lure.depth, state.hour, state.gear.lure, state.rand);
      state.phase = "bite"; state.phaseTime = 0;
      state.biteWindow = 0.85 + state.gear.lure * 0.12;
      splash(state, state.lure.x, state.lure.y, 16, "#eaf6f2", 0.8);
      sfx.bite();
    }
  } else if (state.phase === "bite") {
    if (state.phaseTime > state.biteWindow) {
      state.phase = "idle"; state.lure.active = false;
      toast(state, "It spat the hook. Watch for the dive, not the dip.");
      sfx.deny();
    }
  } else if (state.phase === "fight" && state.fish) {
    updateFight(state, dt, input);
  }

  if (state.hour >= 18.6 && !["fight", "ledger", "landed"].includes(state.phase)) endDay(state);
}

function updateFight(state, dt, input) {
  const fish = state.fish;
  const temper = fish.species.temper;
  if (state.time >= fish.surgeAt && fish.surgeDir === 0) {
    fish.surgeDir = state.rand() < 0.5 ? -1 : 1;
    fish.surgeUntil = state.time + 0.9 + state.rand() * 0.7;
    fish.leap = state.rand() < 0.55 ? 1 : 0;
    if (fish.leap) splash(state, fish.x, 548, 24, "#eaf6f2", 1.15);
    sfx.surge();
  }
  if (fish.surgeDir !== 0 && state.time >= fish.surgeUntil) {
    fish.surgeDir = 0;
    fish.surgeAt = state.time + 1.3 + state.rand() * 1.6 / temper;
    fish.leap = 0;
  }
  const surging = fish.surgeDir !== 0;
  const countered = surging && Math.sign(input.lean) === -fish.surgeDir && input.lean !== 0;
  const lineStrength = 1 + state.gear.line * 0.22;

  let tensionDelta = -0.34;
  if (input.holding) tensionDelta += 0.62;
  if (surging) tensionDelta += countered ? 0.1 : 0.42 * temper;
  tensionDelta -= fish.stamina < 0.25 ? 0.12 : 0;
  state.tension = Math.max(0, Math.min(1.12, state.tension + tensionDelta * dt / lineStrength));

  if (input.holding && state.tension < 0.92) {
    const reelRate = (surging && !countered ? 1.1 : 4.6) * (1 + state.gear.rod * 0.18);
    fish.distance -= reelRate * dt;
    fish.stamina -= dt * (state.tension > 0.4 ? 0.075 : 0.035);
    if (Math.floor(state.time * 9) !== Math.floor((state.time - dt) * 9)) sfx.reel();
  } else if (surging && !countered) {
    fish.distance += 2.6 * temper * dt;
  }
  if (state.tension < 0.14) {
    state.slackTime += dt;
    if (state.slackTime > 1.6) { loseFish(state, "Slack line — it shook the hook free."); return; }
  } else state.slackTime = 0;
  if (state.tension >= 1.02) { loseFish(state, "The line snapped! Ease off in the red."); return; }
  if (fish.distance <= 3.2) { landFish(state); return; }

  const targetX = 545 + fish.distance * 15.5 + (surging ? fish.surgeDir * 34 : 0);
  fish.x += (targetX - fish.x) * Math.min(1, dt * 3.2);
  const surfaceY = 532 + Math.min(70, fish.distance * 1.4);
  if (fish.leap && surging) {
    const leapT = 1 - (fish.surgeUntil - state.time) / 1.2;
    fish.y = surfaceY - Math.sin(Math.min(1, Math.max(0, leapT)) * Math.PI) * 150;
    fish.angle = -0.75 + leapT * 1.5;
    fish.flip = fish.surgeDir > 0;
    if (state.rand() < dt * 22) splash(state, fish.x, fish.y + 26, 2, "#eaf6f2", 0.5);
  } else {
    fish.y += ((surfaceY + Math.sin(state.time * 3.1) * 12) - fish.y) * Math.min(1, dt * 4);
    fish.angle = Math.sin(state.time * 2.6) * 0.22 - 0.08;
    fish.flip = true;
  }
}

// Postcard moments: the same state the game reaches by playing, posed so the
// maker can photograph it (keys 7/8/9/0). Nothing here is drawn differently.
export function setupMoment(state, name) {
  const byId = (id) => SPECIES.find((s) => s.id === id);
  const seedLog = [
    { species: byId("perch"), kg: 1.1, value: 16, hour: 7.2, spotName: "Reed Shallows" },
    { species: byId("trout"), kg: 2.4, value: 34, hour: 8.1, spotName: "Reed Shallows" },
    { species: byId("carp"), kg: 4.2, value: 24, hour: 10.4, spotName: "Reed Shallows" },
    { species: byId("trout"), kg: 3.1, value: 44, hour: 12.2, spotName: "Deep Channel" },
    { species: byId("pike"), kg: 4.8, value: 48, hour: 15.6, spotName: "Deep Channel" },
    { species: byId("perch"), kg: 0.9, value: 13, hour: 16.3, spotName: "Sunken Dock" },
    { species: byId("catfish"), kg: 6.4, value: 46, hour: 17.1, spotName: "Sunken Dock" },
  ];
  state.log = seedLog;
  state.dayValue = seedLog.reduce((n, e) => n + e.value, 0);
  state.coins = 40 + state.dayValue;
  state.best = seedLog[6];
  state.showLedger = false; state.showCard = false;
  state.particles = []; state.rings = [];

  if (name === "leap") {
    state.spot = SPOTS[1]; state.hour = 17.35; state.phase = "fight";
    state.tension = 0.78;
    state.fish = { species: byId("salmon"), kg: 5.6, value: 74, distance: 21, stamina: 0.6,
      x: 862, y: 402, len: 262, angle: -0.42, flip: false, surgeDir: 1,
      surgeAt: state.time + 99, surgeUntil: state.time + 99, leap: 0 };
    state.lure.active = true;
    splash(state, 872, 552, 34, "#eaf6f2", 1.25);
    toast(state, "Crown Salmon on! 5.6 kg of temper.", 99);
  } else if (name === "bite") {
    state.spot = SPOTS[0]; state.hour = 8.2; state.phase = "bite"; state.phaseTime = 0;
    state.biteWindow = 99; state.fish = null;
    state.lure = { active: true, x: 930, y: 566, tx: 930, ty: 566, t: 1, depth: 0.4 };
    splash(state, 930, 566, 20, "#eaf6f2", 0.85);
  } else if (name === "catch") {
    state.spot = SPOTS[1]; state.hour = 17.5; state.phase = "landed"; state.showCard = true;
    const entry = { species: byId("pike"), kg: 6.9, value: 71, hour: 17.4, spotName: "Deep Channel" };
    state.log = [...seedLog, entry];
    state.dayValue += entry.value; state.coins += entry.value;
    state.lastCatch = entry; state.best = entry;
    state.fish = { species: entry.species, kg: entry.kg, value: entry.value, distance: 3, stamina: 0,
      x: 726, y: 486, len: 205, angle: 0.5, flip: true, surgeDir: 0, surgeAt: 0, surgeUntil: 0, leap: 0 };
    state.lure = { active: true, x: 632, y: 435, tx: 632, ty: 435, t: 1, depth: 0.8 };
    splash(state, 716, 556, 30, "#fff3d6", 1.2);
  } else if (name === "ledger") {
    state.spot = SPOTS[2]; state.hour = 18.45; state.phase = "ledger"; state.showLedger = true;
    state.fish = null; state.lure.active = false;
    state.gear = { rod: 1, lure: 0, line: 0 };
  }
}
