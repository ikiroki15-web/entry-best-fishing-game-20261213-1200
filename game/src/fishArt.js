// Hand-drawn canvas fish: each species gets its own silhouette and markings,
// so a perch never reads as a pike even shrunk to a thumbnail.

function bodyPath(ctx, len, depth, long) {
  const h = len * depth;
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.34, -h * 0.62, -len * 0.08, -h * 0.58, -len * (long ? 0.46 : 0.38), -h * 0.14);
  ctx.lineTo(-len * (long ? 0.46 : 0.38), h * 0.14);
  ctx.bezierCurveTo(-len * 0.08, h * 0.58, len * 0.34, h * 0.62, len * 0.52, 0);
  ctx.closePath();
}

function tailFin(ctx, len, depth, color, wag) {
  const h = len * depth;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, 0);
  ctx.quadraticCurveTo(-len * 0.52, -h * (0.62 + wag), -len * 0.6, -h * (0.78 + wag));
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.6, h * (0.78 - wag));
  ctx.quadraticCurveTo(-len * 0.52, h * (0.62 - wag), -len * 0.36, 0);
  ctx.closePath(); ctx.fill();
}

function dorsalFin(ctx, len, depth, color, spiky) {
  const h = len * depth;
  ctx.fillStyle = color;
  ctx.beginPath();
  if (spiky) {
    ctx.moveTo(len * 0.22, -h * 0.42);
    for (let i = 0; i < 6; i++) {
      const x = len * (0.22 - i * 0.075);
      ctx.lineTo(x - len * 0.035, -h * (0.95 - i * 0.07));
      ctx.lineTo(x - len * 0.07, -h * 0.48);
    }
  } else {
    ctx.moveTo(len * 0.2, -h * 0.44);
    ctx.quadraticCurveTo(-len * 0.05, -h * 0.82, -len * 0.28, -h * 0.4);
    ctx.quadraticCurveTo(-len * 0.02, -h * 0.3, len * 0.2, -h * 0.44);
  }
  ctx.closePath(); ctx.fill();
}

function markings(ctx, species, len, depth) {
  const h = len * depth;
  ctx.save();
  bodyPath(ctx, len, depth, species.id === "pike" || species.id === "eel");
  ctx.clip();
  if (species.pattern === "bars") {
    ctx.fillStyle = "rgba(70,45,20,0.55)";
    for (let i = 0; i < 5; i++) {
      const x = len * (0.3 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.6); ctx.lineTo(x - len * 0.05, -h * 0.6);
      ctx.lineTo(x - len * 0.1, h * 0.6); ctx.lineTo(x - len * 0.04, h * 0.6);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === "rainbow") {
    const band = ctx.createLinearGradient(0, -h * 0.25, 0, h * 0.3);
    band.addColorStop(0, "rgba(232,120,140,0)");
    band.addColorStop(0.5, "rgba(232,110,135,0.85)");
    band.addColorStop(1, "rgba(232,120,140,0)");
    ctx.fillStyle = band;
    ctx.fillRect(-len * 0.45, -h * 0.3, len, h * 0.65);
    ctx.fillStyle = "rgba(35,55,50,0.75)";
    for (let i = 0; i < 46; i++) {
      const x = -len * 0.42 + ((i * 37) % 90) / 90 * len * 0.92;
      const y = -h * 0.48 + ((i * 53) % 70) / 70 * h * 0.8;
      ctx.beginPath(); ctx.arc(x, y, len * 0.012, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === "scales" || species.pattern === "plates") {
    ctx.strokeStyle = species.pattern === "plates" ? "rgba(40,52,60,0.8)" : "rgba(110,80,40,0.55)";
    ctx.lineWidth = Math.max(1.2, len * 0.008);
    const rows = species.pattern === "plates" ? 3 : 5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 9; c++) {
        const x = len * 0.42 - c * len * 0.1 - (r % 2) * len * 0.05;
        const y = -h * 0.38 + r * h * (0.76 / Math.max(1, rows - 1));
        ctx.beginPath(); ctx.arc(x, y, len * (species.pattern === "plates" ? 0.075 : 0.055), 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    if (species.pattern === "plates") {
      ctx.fillStyle = "rgba(240,230,190,0.9)";
      for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(len * 0.36 - c * len * 0.12, -h * 0.42, len * 0.02, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (species.pattern === "moons") {
    ctx.fillStyle = "rgba(238,240,205,0.85)";
    for (let i = 0; i < 26; i++) {
      const x = -len * 0.44 + ((i * 41) % 95) / 95 * len * 0.95;
      const y = -h * 0.42 + ((i * 29) % 60) / 60 * h * 0.75;
      ctx.beginPath(); ctx.arc(x, y, len * 0.022, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = species.body;
      ctx.beginPath(); ctx.arc(x + len * 0.012, y - len * 0.008, len * 0.018, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(238,240,205,0.85)";
    }
  } else if (species.pattern === "crown") {
    ctx.fillStyle = "rgba(90,40,30,0.5)";
    for (let i = 0; i < 30; i++) {
      const x = -len * 0.4 + ((i * 43) % 88) / 88 * len * 0.9;
      const y = -h * 0.5 + ((i * 31) % 45) / 45 * h * 0.55;
      ctx.beginPath(); ctx.arc(x, y, len * 0.014, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,205,110,0.95)";
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -h * 0.52);
    ctx.lineTo(len * 0.36, -h * 0.78); ctx.lineTo(len * 0.42, -h * 0.54);
    ctx.lineTo(len * 0.47, -h * 0.8); ctx.lineTo(len * 0.5, -h * 0.5);
    ctx.closePath(); ctx.fill();
  } else if (species.pattern === "glass") {
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = Math.max(1, len * 0.006);
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.4 - i * len * 0.13, -h * 0.4);
      ctx.lineTo(len * 0.36 - i * len * 0.13, h * 0.4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFish(ctx, species, x, y, len, angle, flip, time, alpha = 1) {
  const depth = species.id === "pike" ? 0.2 : species.id === "eel" ? 0.15
    : species.id === "catfish" ? 0.3 : species.id === "carp" ? 0.38
    : species.id === "perch" ? 0.36 : species.id === "sturgeon" ? 0.26 : 0.3;
  const wag = Math.sin(time * 9 + x * 0.01) * 0.14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha;

  tailFin(ctx, len, depth, species.fin, wag);
  dorsalFin(ctx, len, depth, species.fin, species.id === "perch");

  const grad = ctx.createLinearGradient(0, -len * depth * 0.6, 0, len * depth * 0.6);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath(ctx, len, depth, species.id === "pike" || species.id === "eel");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(20,35,35,0.35)";
  ctx.lineWidth = Math.max(1, len * 0.006);
  ctx.stroke();

  markings(ctx, species, len, depth);

  // Pectoral fin, gill curve, lateral line.
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.18, len * depth * 0.18);
  ctx.quadraticCurveTo(len * 0.04, len * depth * 0.68, -len * 0.05, len * depth * 0.48);
  ctx.quadraticCurveTo(len * 0.06, len * depth * 0.3, len * 0.18, len * depth * 0.18);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "rgba(20,35,35,0.4)";
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, len * depth * 0.52, -0.9, 0.9);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.moveTo(len * 0.44, len * depth * 0.05);
  ctx.quadraticCurveTo(0, len * depth * 0.16, -len * 0.38, 0);
  ctx.stroke();

  if (species.pattern === "whiskers") {
    ctx.strokeStyle = "rgba(230,232,240,0.9)";
    ctx.lineWidth = Math.max(1.2, len * 0.008);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, s * len * 0.03);
      ctx.quadraticCurveTo(len * 0.72, s * len * 0.16, len * 0.86, s * len * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.48, s * len * 0.07);
      ctx.quadraticCurveTo(len * 0.66, s * len * 0.3, len * 0.78, s * len * 0.34);
      ctx.stroke();
    }
  }

  // Eye and mouth: the line ties to the mouth point at the nose.
  const eyeX = len * (species.id === "pike" ? 0.4 : 0.37);
  const eyeY = -len * depth * 0.22;
  ctx.fillStyle = "#fff8ea";
  ctx.beginPath(); ctx.arc(eyeX, eyeY, len * 0.024, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#17242a";
  ctx.beginPath(); ctx.arc(eyeX + len * 0.006, eyeY, len * 0.014, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.arc(eyeX + len * 0.011, eyeY - len * 0.007, len * 0.005, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,30,30,0.65)";
  ctx.lineWidth = Math.max(1.2, len * 0.009);
  ctx.beginPath();
  ctx.moveTo(len * 0.52, len * 0.01);
  ctx.quadraticCurveTo(len * 0.44, len * depth * 0.22, len * 0.36, len * depth * 0.2);
  ctx.stroke();
  ctx.restore();
}

export function mouthPoint(x, y, len, angle, flip) {
  const dir = flip ? -1 : 1;
  return {
    x: x + Math.cos(angle) * len * 0.52 * dir,
    y: y + Math.sin(angle) * len * 0.52 * dir,
  };
}
