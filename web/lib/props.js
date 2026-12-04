// 2D card drawings that are not people: animals, food, effects. Design canvas 600x1000, soles at y = 975.
// Same look as toon.js: flat fills, plum ink outline, one painted shadow tone.
import { INK, shade, mix } from "../toon.js";

const ell = (g, cx, cy, rx, ry, fill, lw = 7, rot = 0) => {
  g.beginPath(); g.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
};
const stick = (g, pts, w, col) => {
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [ww, c] of [[w + 7, INK], [w, col]]) {
    g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q);
    g.lineWidth = ww; g.strokeStyle = c; g.stroke();
  }
};
const rr = (g, x, y, w, h, r, fill, lw = 7) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
};

/**
 * Cow / calf / bull, side view facing right (flip the card to face left).
 * o = { k: size 0.4 calf .. 1 bull, bull: horns+ring, phase: walk 0..1, expr: 'calm'|'happy'|'shock'|'chew'|'smug', blink: 0..1,
 *       body: base colour, spots: spot colour, dangle: legs hang (carried) }
 */
export const cow = (g, o = {}) => {
  const k = o.k ?? 1, base = o.body ?? "#f4efe6", spot = o.spots ?? "#3b2f2c", bull = !!o.bull;
  const legL = 150 * k, bw = 430 * k, bh = 210 * k;
  const bodyY = 975 - legL - bh * 0.42, cx = 300 - 40 * k;
  const ph = (o.phase ?? 0) * Math.PI * 2;
  const legCol = shade(base, 0.86);
  // legs (far pair darker, drawn first)
  const hipX = [cx - bw * 0.33, cx + bw * 0.3];
  const legs = (far) => {
    for (let i = 0; i < 2; i++) {
      const x0 = hipX[i] + (far ? 18 * k : -10 * k), sw = Math.sin(ph + (i ? Math.PI : 0) + (far ? Math.PI : 0)) * 26 * k;
      const top = [x0, bodyY + bh * 0.25];
      const foot = o.dangle ? [x0 + 10 * k, top[1] + legL * 0.85] : [x0 + sw, 975 - 8 * k];
      const knee = [(top[0] + foot[0]) / 2 + (o.dangle ? -14 * k : 0), (top[1] + foot[1]) / 2];
      stick(g, [top, knee, foot], 26 * k, far ? shade(legCol, 0.8) : legCol);
      rr(g, foot[0] - 16 * k, foot[1] - 4 * k, 32 * k, 20 * k, 6 * k, "#4a3a36", 6);
    }
  };
  legs(true);
  // tail
  g.lineWidth = 9; g.strokeStyle = INK; g.beginPath();
  g.moveTo(cx - bw * 0.48, bodyY - bh * 0.15); g.quadraticCurveTo(cx - bw * 0.62, bodyY + bh * 0.1, cx - bw * 0.58, bodyY + bh * 0.45); g.stroke();
  ell(g, cx - bw * 0.58, bodyY + bh * 0.5, 12 * k + 5, 18 * k + 6, spot, 6);
  // body
  g.save(); g.beginPath(); g.ellipse(cx, bodyY, bw / 2, bh / 2, 0, 0, Math.PI * 2); g.fillStyle = base; g.fill(); g.clip();
  g.fillStyle = spot;
  for (const [sx, sy, r] of [[-0.25, -0.2, 0.22], [0.12, 0.1, 0.18], [0.3, -0.3, 0.12], [-0.05, 0.4, 0.12]]) {
    g.beginPath(); g.ellipse(cx + sx * bw, bodyY + sy * bh, r * bw * 0.55, r * bh * 0.95, 0.4, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(60,40,80,.18)"; g.fillRect(cx - bw, bodyY + bh * 0.18, bw * 2, bh); // belly shade
  g.restore();
  ell(g, cx, bodyY, bw / 2, bh / 2, null, 8);
  if (!bull && k > 0.75) ell(g, cx - bw * 0.05, bodyY + bh * 0.5, 34 * k, 20 * k, "#f2a7b0", 6); // udder only on grown cows
  legs(false);
  // head
  const hx = cx + bw * 0.5 + 10 * k, hy = bodyY - bh * 0.3;
  if (bull) { // horns
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx - 10 * k + s * 26 * k, hy - 62 * k); g.quadraticCurveTo(hx + s * 80 * k, hy - 110 * k, hx + s * 64 * k, hy - 150 * k);
      g.quadraticCurveTo(hx + s * 50 * k, hy - 100 * k, hx + s * 6 * k, hy - 66 * k); g.closePath(); g.fillStyle = "#f6ecd2"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  }
  for (const s of [-1, 1]) ell(g, hx + s * 62 * k, hy - 40 * k, 34 * k, 16 * k, shade(base, 0.92), 6, s * -0.4); // ears
  ell(g, hx, hy, 70 * k, 82 * k, base, 8);
  ell(g, hx + 6 * k, hy + 56 * k, 62 * k, 40 * k, "#f6b8b8", 7); // snout
  ell(g, hx - 14 * k, hy + 54 * k, 7 * k + 2, 9 * k + 2, INK, 0); ell(g, hx + 26 * k, hy + 54 * k, 7 * k + 2, 9 * k + 2, INK, 0);
  if (bull) { g.lineWidth = 7; g.strokeStyle = "#e3b94a"; g.beginPath(); g.arc(hx + 6 * k, hy + 74 * k, 18 * k, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  // eyes
  const blink = (o.blink ?? 0) > 0.5, ex = [hx - 26 * k, hx + 30 * k], ey = hy - 12 * k, expr = o.expr ?? "calm";
  for (const x of ex) {
    if (blink || expr === "happy") { g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(x, ey + 4 * k, 12 * k, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (expr === "shock") { ell(g, x, ey, 17 * k + 3, 19 * k + 3, "#ffffff", 5); ell(g, x, ey, 6 * k + 2, 6 * k + 2, INK, 0); }
    else if (expr === "smug") { ell(g, x, ey, 10 * k + 2, 7 * k + 2, INK, 0); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 16 * k, ey - 8 * k); g.lineTo(x + 16 * k, ey - 10 * k); g.stroke(); }
    else ell(g, x, ey, 9 * k + 3, 11 * k + 3, INK, 0);
  }
  if (expr === "chew" || expr === "happy") { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(hx + 6 * k, hy + 66 * k, 16 * k, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (expr === "shock") ell(g, hx + 6 * k, hy + 74 * k, 12 * k, 14 * k, "#5a1e28", 5);
};

/** pile of clean cartoon bones on a plate (after the meal) */
export const bonePile = (g, n = 9) => {
  ell(g, 300, 930, 230, 42, "#e8e2d6", 8);
  ell(g, 300, 922, 190, 30, "#f6f2ea", 5);
  const bone = (x, y, a, L) => {
    g.save(); g.translate(x, y); g.rotate(a);
    rr(g, -L / 2, -11, L, 22, 8, "#fbf4e2", 6);
    for (const s of [-1, 1]) for (const t of [-1, 1]) ell(g, s * L / 2, t * 12, 16, 16, "#fbf4e2", 6);
    rr(g, -L / 2 + 4, -8, L - 8, 16, 6, "#fbf4e2", 0);
    g.restore();
  };
  const P = [[220, 900, 0.3, 150], [370, 905, -0.4, 170], [300, 880, 0.05, 190], [250, 860, -0.6, 130], [350, 850, 0.7, 140], [300, 830, -0.15, 160], [200, 870, 1.2, 110], [400, 880, -1.0, 120], [290, 805, 0.4, 120]];
  for (let i = 0; i < Math.min(n, P.length); i++) bone(...P[i]);
};

/** dumbbell drawn flat (for cards held by characters) */
export const dumbbell2D = (g, x, y, size = 1, col = "#3b3f46") => {
  rr(g, x - 60 * size, y - 7 * size, 120 * size, 14 * size, 5, "#9aa1aa", 5);
  for (const s of [-1, 1]) rr(g, x + s * 52 * size - 14 * size, y - 34 * size, 28 * size, 68 * size, 8, col, 6);
};

/** "moo" speech bubble (no words other than the sound) */
export const mooBubble = (g, t = 1) => {
  const s = Math.min(1, t);
  g.save(); g.translate(300, 500); g.scale(s, s);
  ell(g, 0, 0, 200, 120, "#ffffff", 9);
  g.beginPath(); g.moveTo(-60, 90); g.lineTo(-120, 190); g.lineTo(-10, 110); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  ell(g, 0, 0, 196, 116, "#ffffff", 0);
  g.font = "bold 110px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
  g.fillText("MOO", 0, 8);
  g.restore();
};

/** sweat drops / effort lines around a head at (x,y) */
export const sweat = (g, x, y, t) => {
  for (let i = 0; i < 3; i++) {
    const a = -0.6 + i * 0.6, d = 120 + ((t * 60 + i * 30) % 50);
    const px = x + Math.sin(a) * d, py = y - Math.cos(a) * d * 0.7 + ((t * 60 + i * 30) % 50);
    g.beginPath(); g.moveTo(px, py - 22); g.quadraticCurveTo(px + 14, py + 4, px, py + 12); g.quadraticCurveTo(px - 14, py + 4, px, py - 22);
    g.fillStyle = "#9fd8ff"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  }
};

/** confetti burst (flat card, t = seconds since burst) */
export const confetti = (g, t, seed = 1) => {
  const cols = ["#ff5a5f", "#ffd23f", "#3bceac", "#5e60ce", "#ff9f1c", "#ffffff"];
  for (let i = 0; i < 70; i++) {
    const r1 = Math.sin(seed * 31 + i * 12.9898) * 43758.5453 % 1, r2 = Math.sin(seed * 17 + i * 78.233) * 12543.123 % 1;
    const a = Math.abs(r1) * Math.PI * 2, v = 250 + Math.abs(r2) * 300;
    const x = 300 + Math.cos(a) * v * t, y = 450 + Math.sin(a) * v * t * 0.8 + 380 * t * t;
    g.save(); g.translate(x, y); g.rotate(i + t * 8); g.fillStyle = cols[i % cols.length]; g.fillRect(-9, -5, 18, 10); g.restore();
  }
};

/** speed lines for whooshes (flat card) */
export const speedLines = (g, t) => {
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const y = 150 + i * 90, x = 80 + ((i * 97 + t * 900) % 400); g.lineWidth = 10 - (i % 3) * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140, y); g.stroke(); }
};

/** iron ball and chain lying by a foot; (fx, fy) = ankle point on the card */
export const ballChain = (g, fx = 340, fy = 950, t = 0) => {
  const bx = fx + 120, by = 975 - 46 + Math.abs(Math.sin(t * 6)) * 0;
  for (let i = 0; i < 5; i++) { const k = i / 4, x = fx + (bx - fx) * k, y = fy + (by - 20 - fy) * k + Math.sin(k * Math.PI) * 18;
    ell(g, x, y, 13, 9, null, 6, i % 2 ? 0 : 1.2); }
  ell(g, bx, by, 46, 46, "#3a3a42", 8); ell(g, bx - 14, by - 16, 12, 9, "#6a6a78", 0);
};

/** paper grocery bag held at (x, y) = hand point; bread + greens poke out */
export const groceryBag = (g, x, y, s = 1, seed = 0) => {
  g.save(); g.translate(x, y + 70 * s); g.scale(s, s);
  rr(g, -22, -150, 30, 70, 12, "#e9c27a", 6); // baguette
  ell(g, 24, -88, 26, 30, "#6db35a", 6); ell(g, 10, -102, 18, 22, "#86c96c", 5);
  if (seed % 2) ell(g, -30, -84, 20, 20, "#ff7a3d", 6);
  rr(g, -58, -80, 116, 150, 10, "#d6a96e", 7);
  g.fillStyle = "rgba(80,40,10,.18)"; g.fillRect(-50, -70, 26, 132);
  g.restore();
};

/** cartoon flame (calorie burn), t animates the flicker, s = size */
export const flame = (g, x, y, s = 1, t = 0) => {
  const w = Math.sin(t * 17) * 8, h2 = Math.sin(t * 23 + 1) * 10;
  const blob = (sc, col) => { g.beginPath(); g.moveTo(x, y - (170 + h2) * s * sc); g.bezierCurveTo(x + (70 + w) * s * sc, y - 90 * s * sc, x + 80 * s * sc, y, x, y);
    g.bezierCurveTo(x - 80 * s * sc, y, x - (70 - w) * s * sc, y - 90 * s * sc, x, y - (170 + h2) * s * sc); g.fillStyle = col; g.fill(); g.lineWidth = sc === 1 ? 8 : 0; g.strokeStyle = INK; if (sc === 1) g.stroke(); };
  blob(1, "#ff7a2f"); blob(0.62, "#ffd23f"); blob(0.3, "#fff6c9");
};

/** wallet spilling gold coins; t = seconds since it opened */
export const wallet = (g, t = 0, x = 300, y = 520) => {
  for (let i = 0; i < 14; i++) { const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), r2 = Math.abs(Math.sin(i * 78.233) * 12543.12 % 1);
    const tt = Math.max(0, t - i * 0.05), px = x + (r1 - 0.5) * 380 * tt, py = y - 40 - 520 * tt + 900 * tt * tt;
    if (tt <= 0 || py > 990) continue;
    g.save(); g.translate(px, py); g.scale(Math.abs(Math.cos(tt * 9 + i)) * 0.8 + 0.2, 1);
    ell(g, 0, 0, 30, 30, "#ffc93c", 6); ell(g, 0, 0, 18, 18, null, 4); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(-0.15);
  rr(g, -95, -55, 190, 110, 18, "#7a4a2e", 8); rr(g, -95, -55, 190, 40, 14, "#94603c", 6); ell(g, 70, -18, 10, 10, "#ffd23f", 5);
  g.restore();
};

/** wall clock face; hand angle from t (hours spin) */
export const clock = (g, t = 0) => {
  ell(g, 300, 500, 200, 200, "#fbf6ea", 12); ell(g, 300, 500, 14, 14, INK, 0);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.moveTo(300 + Math.sin(a) * 160, 500 - Math.cos(a) * 160); g.lineTo(300 + Math.sin(a) * 182, 500 - Math.cos(a) * 182); g.stroke(); }
  const hand = (a, L, w) => { g.lineWidth = w; g.strokeStyle = INK; g.beginPath(); g.moveTo(300, 500); g.lineTo(300 + Math.sin(a) * L, 500 - Math.cos(a) * L); g.stroke(); };
  hand(t * 0.5, 100, 16); hand(t * 6, 150, 10);
};

/** church bell, flat; o = { x, y, s, rot, tape: mouth taped shut (a "dumb" bell), col } */
export const bell2D = (g, o = {}) => {
  const x = o.x ?? 300, y = o.y ?? 420, s = o.s ?? 1, col = o.col ?? "#e0b04a";
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s);
  rr(g, -26, -230, 52, 50, 16, shade(col, 0.8), 7); // crown loop
  g.beginPath(); g.moveTo(-70, -190); g.bezierCurveTo(-90, -120, -95, -20, -170, 40); g.lineTo(170, 40);
  g.bezierCurveTo(95, -20, 90, -120, 70, -190); g.quadraticCurveTo(0, -215, -70, -190); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.ellipse(-35, -110, 14, 60, 0.15, 0, Math.PI * 2); g.fill();
  rr(g, -175, 32, 350, 26, 12, shade(col, 0.85), 7);
  if (o.tape) {
    for (const [a, c] of [[0.2, "#f2e6c8"], [-0.2, "#efe0bd"]]) { g.save(); g.translate(0, 45); g.rotate(a); rr(g, -150, -18, 300, 36, 4, c, 6); g.restore(); }
  } else ell(g, 0 + Math.sin((o.t ?? 0) * 9) * 30, 70, 28, 28, "#4a4650", 7); // clapper
  g.restore();
};

/** loud sound rings radiating from (x, y); t = 0..1 */
export const soundRings = (g, t, x = 300, y = 500) => {
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.6 + i * 0.33) % 1, r = 60 + k * 230;
    g.globalAlpha = 1 - k; g.lineWidth = 16 * (1 - k) + 4; g.strokeStyle = "#ffffff";
    for (const side of [-1, 1]) { g.beginPath(); g.arc(x, y, r, side > 0 ? -0.7 : Math.PI - 0.7, side > 0 ? 0.7 : Math.PI + 0.7); g.stroke(); }
  }
  g.globalAlpha = 1;
};

/** swaddled sleeping baby, lying across (x, y), s = size; awake = eyes open */
export const baby = (g, x = 300, y = 600, s = 1, o = {}) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? 0);
  rr(g, -150, -55, 230, 110, 55, o.blanket ?? "#9fd0ff", 8);
  g.lineWidth = 5; g.strokeStyle = shade(o.blanket ?? "#9fd0ff", 0.75); g.beginPath(); g.moveTo(-60, -50); g.quadraticCurveTo(-30, 0, -70, 50); g.stroke();
  ell(g, 110, -5, 72, 66, SK, 8);
  ell(g, 90, 22, 13, 8, "#ffb0a8", 0); ell(g, 140, 22, 13, 8, "#ffb0a8", 0);
  g.lineWidth = 6; g.strokeStyle = INK; g.lineCap = "round";
  if (o.awake) { ell(g, 92, -8, 7, 9, INK, 0); ell(g, 132, -8, 7, 9, INK, 0); }
  else for (const ex of [92, 132]) { g.beginPath(); g.arc(ex, -12, 11, 0.2, Math.PI - 0.2); g.stroke(); }
  g.beginPath(); g.arc(112, 30, 7, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(105, -68); g.quadraticCurveTo(125, -95, 112, -110); g.stroke(); // curl
  g.restore();
};
const SK = "#ffe2c2";

/** floating sleep Z's above (x, y); t seconds (comic symbol, no words) */
export const zzz = (g, t, x = 300, y = 400) => {
  g.font = "bold 70px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = "#ffffff";
  for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1, px = x + k * 120 + Math.sin(k * 6) * 15, py = y - k * 260, sz = 0.6 + k * 0.7;
    g.save(); g.globalAlpha = Math.min(1, (1 - k) * 2.5); g.translate(px, py); g.scale(sz, sz); g.strokeText("Z", 0, 0); g.fillText("Z", 0, 0); g.restore(); }
  g.globalAlpha = 1;
};

/** impact burst lines + dust at floor point (x, y); t = 0..1 */
export const impact = (g, t, x = 300, y = 900) => {
  const k = Math.min(1, t);
  g.lineCap = "round"; g.strokeStyle = INK;
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, r0 = 60 + k * 120, r1 = r0 + 90 * (1 - k) + 20;
    g.lineWidth = 12 * (1 - k) + 3; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7); g.stroke(); }
  for (let i = 0; i < 6; i++) ell(g, x + (i - 2.5) * 70 * (0.6 + k), y - 20 - Math.sin(i) * 15 * k, 40 * (1 - k * 0.6), 28 * (1 - k * 0.6), "rgba(230,225,215,.9)", 5);
};

// ---------------------------------------------------------------- burpee story
/** Side-view burpee athlete (facing right). Joints per pose in design units, floor y = 975.
 *  burpeeGuy(g, look, { a, b, u, expr, blink, t, sweat }) blends pose a -> b by u (0..1). look = same colour object as toon.js. */
const BP = {
  //        ankle      knee       hip        shoulder   elbow      wrist      head
  stand:  [[ 320, 958], [ 322, 840], [ 320, 722], [ 320, 552], [ 334, 650], [ 338, 742], [ 324, 458]],
  squat:  [[ 320, 958], [ 378, 872], [ 265, 890], [ 332, 738], [ 398, 770], [ 460, 752], [ 370, 652]],
  hands:  [[ 320, 958], [ 385, 880], [ 295, 858], [ 400, 770], [ 406, 868], [ 410, 962], [ 466, 702]],
  plank:  [[  42, 955], [ 132, 905], [ 222, 862], [ 400, 772], [ 402, 868], [ 406, 962], [ 486, 728]],
  hinge:  [[ 320, 958], [ 352, 872], [ 250, 812], [ 402, 700], [ 372, 776], [ 334, 848], [ 470, 640]],  // kettlebell swing, bottom
  top:    [[ 320, 958], [ 324, 840], [ 318, 722], [ 316, 552], [ 400, 556], [ 486, 560], [ 326, 458]],  // kettlebell swing, arms level
  push:   [[  42, 958], [ 132, 940], [ 222, 918], [ 400, 885], [ 352, 918], [ 406, 962], [ 486, 845]],
  jump:   [[ 320, 800], [ 320, 682], [ 320, 564], [ 320, 394], [ 378, 330], [ 430, 250], [ 324, 300]],
  flat:   [[  30, 958], [ 125, 958], [ 222, 950], [ 392, 940], [ 460, 958], [ 526, 960], [ 482, 900]],
};
export const BURPEE_POSES = Object.keys(BP);
/** where a rep cycle is: ph in 0..1 per rep. opts = { push, jump } add the push-up / jump. Returns { a, b, u } */
export const burpeeCycle = (ph, o = {}) => {
  const seq = ["stand", "squat", "hands", "plank"];
  if (o.push) seq.push("push", "plank");
  seq.push("hands", "squat");
  if (o.jump) seq.push("jump");
  seq.push("stand");
  const n = seq.length - 1, x = (((ph % 1) + 1) % 1) * n, i = Math.floor(x), f = x - i;
  const s = f * f * (3 - 2 * f);
  return { a: seq[i], b: seq[Math.min(n, i + 1)], u: s };
};
export const burpeeGuy = (g, look, o = {}) => {
  const A = BP[o.a ?? "stand"], B = BP[o.b ?? o.a ?? "stand"], u = o.u ?? 0;
  const J = o.joints ?? A.map((p, i) => [p[0] + (B[i][0] - p[0]) * u, p[1] + (B[i][1] - p[1]) * u]);
  const [an, kn, hp, sh, el, wr, hd] = J;
  const pants = look.pants ?? "#2a2d33", jacket = look.jacket ?? "#2f6fd6", skin = look.skin ?? "#ffe2c2", boots = look.boots ?? "#f4f1ea";
  const far = (c) => mix(c, INK, 0.35);
  const foot = (p, col) => { const flatK = Math.min(1, Math.max(0, (p[0] - 120) / 150)); // standing feet flat, plank feet on toes
    g.save(); g.translate(p[0], p[1]); g.rotate(-1.1 * (1 - flatK)); ell(g, 22, 4, 36, 16, col, 6); g.restore(); };
  // far limbs (offset back a little)
  const off = (p, d = -14) => [p[0] + d, p[1] - 4];
  stick(g, [off(hp), off(kn), off(an)], 30, far(pants)); foot(off(an), far(boots));
  stick(g, [off(sh, -10), off(el, -10), off(wr, -10)], 22, far(jacket)); ell(g, wr[0] - 10, wr[1] - 4, 15, 15, far(skin), 5);
  // torso: thick capsule hip -> shoulder
  stick(g, [hp, sh], 74, jacket);
  stick(g, [[hp[0], hp[1]], [hp[0] + (sh[0] - hp[0]) * 0.12, hp[1] + (sh[1] - hp[1]) * 0.12]], 70, pants);
  // near leg + arm
  stick(g, [hp, kn, an], 32, pants); foot(an, boots);
  stick(g, [sh, el, wr], 24, jacket); ell(g, wr[0], wr[1], 17, 17, skin, 6);
  // head, tilted with the torso
  const tilt = o.headRot ?? Math.atan2(sh[0] - hp[0], hp[1] - sh[1]) * 0.45;
  g.save(); g.translate(hd[0], hd[1]); g.rotate(tilt);
  ell(g, 0, 0, 74, 84, skin, 8);
  if (look.hat === "cap") {
    g.beginPath(); g.ellipse(0, -18, 76, 70, 0, Math.PI, Math.PI * 2); g.closePath(); g.fillStyle = look.cap ?? "#e2453c"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    rr(g, 20, -30, 80, 18, 8, shade(look.cap ?? "#e2453c", 0.8), 6);
  } else if (look.hat === "helmet") {
    g.beginPath(); g.ellipse(0, -20, 86, 74, 0, Math.PI, Math.PI * 2); g.closePath(); g.fillStyle = look.cap ?? "#6b7a4a"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    rr(g, -92, -26, 184, 14, 7, shade(look.cap ?? "#6b7a4a", 0.8), 6);
  } else {
    g.beginPath(); g.ellipse(-6, -34, 74, 54, 0, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillStyle = look.hair ?? "#2a1d18"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  }
  // face (profile, looking right)
  const ex = o.expr ?? "smile", bl = o.blink ? 1 : 0;
  ell(g, 70, 10, 12, 14, skin, 6); // nose
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 7;
  if (bl && ex !== "dazed" && ex !== "pained") { g.beginPath(); g.moveTo(26, -6); g.lineTo(46, -6); g.stroke(); }
  else if (ex === "shock") { ell(g, 38, -8, 14, 17, "#ffffff", 5); ell(g, 41, -6, 6, 7, INK, 0); }
  else if (ex === "pained") { g.beginPath(); g.moveTo(26, -16); g.lineTo(44, -6); g.lineTo(26, 2); g.stroke(); }
  else if (ex === "dazed") { g.beginPath(); for (let a = 0; a < 12; a += 0.4) { const r = a * 1.4; g.lineTo(36 + Math.cos(a + (o.t ?? 0) * 6) * r, -6 + Math.sin(a + (o.t ?? 0) * 6) * r); } g.stroke(); }
  else ell(g, 36, -6, 7, 10, INK, 0);
  // brow
  g.lineWidth = 7; g.beginPath();
  if (ex === "stern" || ex === "pained") { g.moveTo(20, -36); g.lineTo(50, -28); } else if (ex === "shock") { g.moveTo(22, -40); g.quadraticCurveTo(38, -50, 54, -40); } else { g.moveTo(22, -32); g.quadraticCurveTo(38, -38, 52, -32); }
  g.stroke();
  // mouth
  g.beginPath();
  if (ex === "shock") { ell(g, 42, 40, 12, 16, "#7a2030", 6); }
  else if (ex === "pained") { g.moveTo(28, 44); g.lineTo(38, 36); g.lineTo(48, 44); g.lineTo(58, 36); g.stroke(); }
  else if (ex === "dazed") { g.moveTo(28, 44); g.quadraticCurveTo(42, 34, 56, 44); g.stroke(); ell(g, 52, 54, 6, 10, "#ff9fb0", 4); }
  else if (ex === "stern") { g.moveTo(30, 40); g.lineTo(54, 40); g.stroke(); }
  else if (ex === "grin") { g.moveTo(22, 30); g.quadraticCurveTo(44, 62, 62, 28); g.closePath(); g.fillStyle = "#ffffff"; g.fill(); g.stroke(); }
  else { g.moveTo(26, 34); g.quadraticCurveTo(42, 52, 58, 32); g.stroke(); }
  g.restore();
  if (o.sweat) sweat(g, hd[0] - 10, hd[1] + 10, o.t ?? 0);
  return { head: hd, chest: [(hp[0] + sh[0] * 2) / 3, (hp[1] + sh[1] * 2) / 3], hand: wr, shoulder: sh, hip: hp };
};

/** wall whiteboard with marker lines (diegetic sign). lines = ["BURPEES", "x 100"] */
export const board2D = (g, lines, o = {}) => {
  rr(g, 40, 260, 520, 380, 14, "#f8f8f4", 10);
  rr(g, 40, 620, 520, 22, 6, "#c9ccd2", 6);
  g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((L, i) => { const sz = i === 0 ? 92 : 150; g.font = `bold ${sz}px Arial Black, Arial, sans-serif`;
    g.fillStyle = i === 0 ? "#2f3d8a" : (o.col ?? "#e2453c"); g.fillText(L, 300, 350 + i * 160, 470); });
  if (o.strike) { g.lineWidth = 16; g.strokeStyle = "#2a2d33"; g.beginPath(); g.moveTo(140, 470); g.lineTo(460, 560); g.stroke(); }
};

/** clipboard with a ticked sheet; check = 0..1 tick progress */
export const clipboard2D = (g, x, y, s = 1, check = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.12);
  rr(g, -60, -80, 120, 160, 10, "#b07a45", 6); rr(g, -48, -62, 96, 132, 4, "#ffffff", 4); rr(g, -24, -92, 48, 22, 6, "#9aa1aa", 5);
  g.lineWidth = 5; g.strokeStyle = "#9fb3d0"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-34, -36 + i * 26); g.lineTo(30, -36 + i * 26); g.stroke(); }
  if (check > 0) { g.lineWidth = 12; g.strokeStyle = "#2a9a50"; g.beginPath(); const k = Math.min(1, check * 2);
    g.moveTo(-30, 10); g.lineTo(-30 + 22 * k, 10 + 24 * k); if (check > 0.5) { const k2 = (check - 0.5) * 2; g.lineTo(-8 + 50 * k2, 34 - 80 * k2); } g.stroke(); }
  g.restore();
};

/** stopwatch; t = seconds (hand spins) */
export const stopwatch2D = (g, x, y, s = 1, t = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -12, -78, 24, 22, 5, "#c9ccd2", 5); ell(g, 0, 0, 62, 62, "#f2f2ee", 8); ell(g, 0, 0, 50, 50, null, 4);
  g.lineWidth = 7; g.strokeStyle = "#e2453c"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(t * 6.28) * 42, -Math.cos(t * 6.28) * 42); g.stroke();
  ell(g, 0, 0, 7, 7, INK, 0);
  g.restore();
};

/** cartoon heart; beat = 0..1 pulse */
export const heart2D = (g, x, y, s = 1, beat = 0) => {
  const k = s * (1 + 0.18 * beat);
  g.save(); g.translate(x, y); g.scale(k, k);
  g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-90, 0, -70, -70, 0, -30); g.bezierCurveTo(70, -70, 90, 0, 0, 60);
  g.fillStyle = "#ff4d6d"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(-30, -22, 10, 16, -0.5, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** hot sauce bottle (no brand: a chili on the label); rot tilts it, pour = drops falling from the mouth */
export const hotSauce2D = (g, x, y, s = 1, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.moveTo(-50, 120); g.lineTo(-50, -10); g.quadraticCurveTo(-50, -50, -18, -70); g.lineTo(-18, -120); g.lineTo(18, -120); g.lineTo(18, -70);
  g.quadraticCurveTo(50, -50, 50, -10); g.lineTo(50, 120); g.closePath(); g.fillStyle = "#d8261f"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  rr(g, -22, -150, 44, 34, 6, "#2a9a50", 6);
  rr(g, -42, 0, 84, 80, 8, "#fff3d0", 6);
  g.save(); g.translate(0, 40); g.rotate(-0.5); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -22, 26, -4); g.quadraticCurveTo(4, 24, -26, 0);
  g.fillStyle = "#e2453c"; g.fill(); g.lineWidth = 4; g.stroke(); g.restore();
  g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(-32, 60, 6, 40, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** falling red drops from (x, y); n drops, t = seconds since pour */
export const sauceDrops = (g, x, y, t, n = 1, spread = 0) => {
  for (let i = 0; i < n; i++) { const tt = t - i * 0.07; if (tt < 0) continue; const py = y + 900 * tt * tt, px = x + Math.sin(i * 7.1) * spread;
    if (py > 990) continue; g.beginPath(); g.moveTo(px, py - 20); g.quadraticCurveTo(px + 13, py + 6, px, py + 12); g.quadraticCurveTo(px - 13, py + 6, px, py - 20);
    g.fillStyle = "#e0261f"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
};
/** dinner plate with noodles (top-ish view); red = 0..1 sauce coverage */
export const plate2D = (g, x, y, s = 1, red = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  ell(g, 0, 0, 170, 56, "#f4f6fa", 8); ell(g, 0, -4, 120, 38, "#e6e9ef", 4);
  ell(g, 0, -16, 92, 34, mix("#f2cf6b", "#d8261f", red), 6);
  g.lineWidth = 4; g.strokeStyle = mix("#c9a040", "#8a1410", red);
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-50 + i * 25, -16, 18, 0.3, 2.6); g.stroke(); }
  if (red < 0.5) { ell(g, -20, -30, 13, 11, "#a0522d", 4); ell(g, 22, -24, 13, 11, "#a0522d", 4); }
  g.restore();
};
/** smoke puffs rising from (x, y), t seconds */
export const smoke = (g, x, y, t, n = 5) => {
  for (let i = 0; i < n; i++) { const k = (t * 0.8 + i / n) % 1, r = 22 + 40 * k;
    g.globalAlpha = Math.min(1, (1 - k) * 1.6); ell(g, x + Math.sin(i * 2.3 + k * 4) * 40, y - k * 380, r, r * 0.85, "#6d6a72", 5); }
  g.globalAlpha = 1;
};

// ---------------------------------------------------------------- kettlebell story
/** kettlebell swing cycle for burpeeGuy: ph 0..1 per rep, hinge -> top -> hinge. Returns { a, b, u } */
export const swingCycle = (ph) => {
  const x = ((ph % 1) + 1) % 1, up = x < 0.5, k = up ? x * 2 : (x - 0.5) * 2, s = k * k * (3 - 2 * k);
  return up ? { a: "hinge", b: "top", u: s } : { a: "top", b: "hinge", u: s };
};
/** cast-iron kettlebell, handle grip at (x, y); rot turns it about the grip (0 = bell hangs straight down) */
export const kettlebell2D = (g, x, y, s = 1, rot = 0, col = "#34373d") => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.lineCap = "round";
  for (const [w, c] of [[30, INK], [18, shade(col, 1.25)]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-34, 52); g.bezierCurveTo(-46, -14, 46, -14, 34, 52); g.stroke(); }
  ell(g, 0, 98, 62, 58, col, 8);
  rr(g, -38, 146, 76, 14, 6, shade(col, 0.8), 6);
  g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(-24, 80, 11, 22, 0.4, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** burlap grain sack, bottom centre at (x, y) */
export const grainSack2D = (g, x, y, s = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(-88, -70, -52, -128); g.lineTo(-30, -150); g.lineTo(30, -150); g.lineTo(52, -128);
  g.quadraticCurveTo(88, -70, 70, 0); g.closePath(); g.fillStyle = "#d9b77a"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  rr(g, -34, -160, 68, 16, 6, "#a8834a", 5);
  for (let i = 0; i < 4; i++) ell(g, -16 + i * 11, -176 - (i % 2) * 8, 7, 11, "#f2d060", 3, 0.3);
  g.lineWidth = 4; g.strokeStyle = "rgba(90,60,20,.35)"; g.beginPath(); g.moveTo(-40, -60); g.lineTo(40, -60); g.moveTo(-46, -30); g.lineTo(46, -30); g.stroke();
  g.restore();
};
/** market balance scale. tilt > 0 drops the LEFT pan. left/right(g, x, y) draw what sits on each pan (y = pan surface). */
export const balanceScale2D = (g, tilt = 0, left = null, right = null) => {
  const cx = 300, by = 360, L = 220, a = Math.max(-0.35, Math.min(0.35, tilt * 0.35));
  rr(g, cx - 120, 950, 240, 26, 10, "#7a4e2e", 7);
  rr(g, cx - 14, by, 28, 595, 8, "#8a5a3a", 7);
  const ends = [-1, 1].map((sd) => [cx + sd * L * Math.cos(a), by - sd * L * Math.sin(a)]);
  g.save(); g.translate(cx, by); g.rotate(-a); rr(g, -L - 10, -10, 2 * L + 20, 20, 8, "#c99a4a", 7); g.restore();
  ell(g, cx, by, 20, 20, "#e0b04a", 6);
  ends.forEach(([ex, ey], i) => {
    const py = ey + 230;
    g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 70, py); g.moveTo(ex, ey); g.lineTo(ex + 70, py); g.stroke();
    const fill = i === 0 ? left : right; if (fill) fill(g, ex, py);
    g.beginPath(); g.ellipse(ex, py, 92, 22, 0, 0, Math.PI); g.fillStyle = "#c99a4a"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(ex - 92, py); g.lineTo(ex + 92, py); g.stroke();
  });
};
/** cash notes fluttering out of a point (x, y); t = seconds since they fly */
export const cashFly = (g, t, x = 300, y = 500, n = 8) => {
  for (let i = 0; i < n; i++) { const tt = t - i * 0.06; if (tt <= 0) continue;
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), px = x + (r1 < 0.5 ? -1 : 1) * (160 + r1 * 500) * tt + Math.sin(tt * 7 + i) * 30, py = y - 200 * tt + 300 * tt * tt;
    if (py > 990) continue;
    g.save(); g.translate(px, py); g.rotate(Math.sin(tt * 6 + i) * 0.8); g.scale(1, Math.abs(Math.cos(tt * 5 + i)) * 0.7 + 0.3);
    rr(g, -42, -22, 84, 44, 5, "#8fd18a", 5); ell(g, 0, 0, 13, 13, "#5aa456", 4); g.restore(); }
};

// ---------------------------------------------------------------- microwave story
/** candy bar (plain foil wrapper, no brand) centred at (x, y); melt 0..1 sags it and grows chocolate drips */
export const chocolateBar2D = (g, x, y, s = 1, melt = 0, t = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const sag = 26 * melt;
  // chocolate body: a bar that sags in the middle as it melts
  g.beginPath(); g.moveTo(-70, -34); g.quadraticCurveTo(0, -34 + sag * 1.4, 70, -34); g.lineTo(70, 34); g.quadraticCurveTo(0, 34 + sag * 2.2, -70, 34); g.closePath();
  g.fillStyle = mix("#6b3a1f", "#7a4424", melt); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (melt < 0.6) { g.strokeStyle = "rgba(40,15,5,.55)"; g.lineWidth = 4; for (const dx of [-25, 25]) { g.beginPath(); g.moveTo(dx, -30 + sag); g.lineTo(dx, 30 + sag); g.stroke(); } }
  // foil sleeve on the right half (silver, blank)
  rr(g, 10, -40, 70, 80, 8, "#cfd6de", 6); g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(22, -32, 10, 64);
  // drips
  for (let i = 0; i < 4; i++) { const dx = -55 + i * 22, L = melt * (40 + 70 * Math.abs(Math.sin(i * 2.3))) + Math.sin(t * 3 + i) * 6 * melt;
    if (L < 4) continue; const y0 = 30 + sag * (1 - Math.abs(dx) / 70) * 2;
    g.beginPath(); g.moveTo(dx - 9, y0); g.lineTo(dx - 7, y0 + L); g.arc(dx, y0 + L, 8, Math.PI, 0, true); g.lineTo(dx + 9, y0); g.closePath();
    g.fillStyle = "#7a4424"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
};

/** one popped kernel */
export const popcorn2D = (g, x, y, s = 1, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (const [dx, dy, r] of [[-12, -6, 16], [10, -10, 15], [0, 8, 15], [14, 8, 11]]) ell(g, dx, dy, r, r * 0.9, "#fff8e0", 5);
  ell(g, -2, 2, 7, 5, "#f2c14a", 0);
  g.restore();
};
/** kernels burst out of (x, y): t = seconds since the first pop; they fall to the floor (y 975) and stay there */
export const popcornBurst = (g, t, x = 300, y = 500, n = 40, spread = 1) => {
  for (let i = 0; i < n; i++) { const tt = t - (i % 10) * 0.035; if (tt <= 0) continue;
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), r2 = Math.abs(Math.sin(i * 78.233) * 12543.12 % 1);
    const vx = (r1 - 0.5) * 900 * spread, vy = -(500 + r2 * 700);
    let px = x + vx * tt, py = y + vy * tt + 1100 * tt * tt, rot = tt * (r1 * 14 - 7);
    if (py > 955) { py = 955 - (i % 3) * 10; const tl = (-vy - Math.sqrt(vy * vy + 4 * 1100 * (955 - y))) / (-2 * 1100); px = x + vx * Math.max(0, tl); rot = r1 * 6; }
    popcorn2D(g, px, py, 0.9 + r2 * 0.5, rot); }
};
/** small bowl of kernels held at (x, y); full 0..1 */
export const bowl2D = (g, x, y, s = 1, kernels = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (kernels > 0) for (let i = 0; i < 9; i++) ell(g, -60 + i * 15, -8 - Math.abs(Math.sin(i * 1.7)) * 14, 9, 8, "#f2c14a", 4);
  g.beginPath(); g.moveTo(-90, -10); g.quadraticCurveTo(-80, 60, 0, 62); g.quadraticCurveTo(80, 60, 90, -10); g.closePath();
  g.fillStyle = "#e2453c"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(-60, 6, 16, 30);
  g.restore();
};

/** egg standing on a tiny cup at (x, y = cup base); shake 0..1 trembles it */
export const egg2D = (g, x, y, s = 1, shake = 0, t = 0) => {
  g.save(); g.translate(x + Math.sin(t * 70) * 7 * shake, y); g.scale(s, s);
  rr(g, -38, -40, 76, 40, 10, "#5e60ce", 6);
  g.save(); g.rotate(Math.sin(t * 55) * 0.08 * shake); ell(g, 0, -105, 52, 68, "#fbf3e2", 7);
  g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(-18, -130, 9, 18, -0.3, 0, Math.PI * 2); g.fill(); g.restore();
  if (shake > 0.4) { g.lineWidth = 5; g.strokeStyle = INK; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(sd * (70 + i * 16), -140 + i * 26); g.lineTo(sd * (86 + i * 16), -150 + i * 26); g.stroke(); } }
  g.restore();
};
/** egg explosion from (x, y): yolk + white splats + shell bits, t seconds */
export const eggBlast = (g, t, x = 300, y = 500, s = 1) => {
  const k = Math.min(1, t * 4);
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.3, r = (60 + 260 * k) * (0.7 + 0.3 * Math.sin(i * 3.1)), sz = 26 * (1 - 0.4 * k);
    ell(g, Math.cos(a) * r, Math.sin(a) * r * 0.8 + 400 * t * t, sz, sz * 0.8, i % 3 ? "#fbf3e2" : "#ffbf1f", 5); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 120 + 360 * k; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r * 0.7 + 600 * t * t); g.rotate(t * 9 + i);
    g.beginPath(); g.moveTo(-18, 0); g.lineTo(0, -16); g.lineTo(18, 0); g.lineTo(6, 4); g.lineTo(0, -4); g.lineTo(-6, 4); g.closePath(); g.fillStyle = "#fbf3e2"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  if (t < 0.2) ell(g, 0, 0, 90 + 300 * t, 80 + 260 * t, "rgba(255,246,200,.9)", 0);
  g.restore();
};
/** yolk splattered over a face centred at (x, y); drip grows with t */
export const yolkFace = (g, x, y, s = 1, t = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const blobs = [[-50, -40, 46], [30, -20, 52], [-10, 40, 40], [60, 50, 28], [-70, 30, 24]];
  for (const [dx, dy, r] of blobs) ell(g, dx, dy, r, r * 0.85, "#fbf3e2", 6);
  ell(g, 10, 0, 44, 40, "#ffbf1f", 6); g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(-4, -14, 10, 7, -0.4, 0, Math.PI * 2); g.fill();
  const L = Math.min(110, 30 + t * 50);
  g.beginPath(); g.moveTo(0, 30); g.lineTo(2, 30 + L); g.arc(10, 30 + L, 8, Math.PI, 0, true); g.lineTo(22, 30); g.closePath(); g.fillStyle = "#ffbf1f"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.restore();
};

/** soup bowl seen from the front with water drops (little faces) inside; energy 0..1 = how hard they shake */
export const waterDance = (g, t, energy = 0, x = 300, y = 640) => {
  // steam
  if (energy > 0.4) for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; g.globalAlpha = (1 - k) * (energy - 0.3);
    g.lineWidth = 12; g.strokeStyle = "#ffffff"; g.beginPath(); const sx = x - 90 + i * 90; g.moveTo(sx, y - 140 - k * 200);
    g.bezierCurveTo(sx + 30, y - 190 - k * 200, sx - 30, y - 240 - k * 200, sx, y - 290 - k * 200); g.stroke(); }
  g.globalAlpha = 1;
  ell(g, x, y - 120, 230, 50, "#ff9f6b", 8);
  for (let i = 0; i < 6; i++) { const j = energy * (18 + 10 * (i % 2)), dx = -160 + i * 64 + Math.sin(t * 40 + i * 2) * j, dy = -150 - (i % 2) * 40 + Math.cos(t * 47 + i) * j;
    const X = x + dx, Y = y + dy;
    g.beginPath(); g.moveTo(X, Y - 46); g.quadraticCurveTo(X + 34, Y + 2, X, Y + 26); g.quadraticCurveTo(X - 34, Y + 2, X, Y - 46);
    g.fillStyle = "#6ec6ff"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    ell(g, X - 9, Y + 2, 4, energy > 0.5 ? 6 : 4, INK, 0); ell(g, X + 9, Y + 2, 4, energy > 0.5 ? 6 : 4, INK, 0);
    g.lineWidth = 4; g.beginPath(); if (energy > 0.5) g.arc(X, Y + 10, 8, 0.1, Math.PI - 0.1); else { g.moveTo(X - 6, Y + 13); g.lineTo(X + 6, Y + 13); } g.stroke();
    if (energy > 0.2) { g.lineWidth = 5; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X + sd * 40, Y - 20); g.lineTo(X + sd * 52, Y - 10); g.moveTo(X + sd * 42, Y); g.lineTo(X + sd * 56, Y + 6); g.stroke(); } } }
  g.beginPath(); g.moveTo(x - 240, y - 120); g.quadraticCurveTo(x - 220, y + 40, x, y + 50); g.quadraticCurveTo(x + 220, y + 40, x + 240, y - 120); g.closePath();
  g.fillStyle = "#f4f1ea"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 10; g.strokeStyle = "#3a6ad8"; g.beginPath(); g.moveTo(x - 228, y - 80); g.quadraticCurveTo(x, y - 40, x + 228, y - 80); g.stroke();
};
/** zig-zag microwave beams travelling right from x0 */
export const microBeams = (g, t, x0 = 0, y = 450, n = 3) => {
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * 110, off = (t * 260 + i * 40) % 60;
    for (const [w, c] of [[16, INK], [9, "#ffd23f"]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath();
      for (let k = 0; k <= 14; k++) { const xx = x0 + k * 22 - off; if (xx < x0) continue; g.lineTo(xx, yy + (k % 2 ? -18 : 18)); } g.stroke(); } }
};
/** wall thermometer; level 0..1 */
export const thermometer2D = (g, x, y, s = 1, level = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -34, -330, 68, 360, 34, "#f8f8f4", 8); ell(g, 0, 40, 52, 52, "#e2453c", 8);
  const top = 10 - level * 310; rr(g, -14, top, 28, 40 - top, 12, "#e2453c", 0);
  g.lineWidth = 5; g.strokeStyle = INK; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(18, -280 + i * 50); g.lineTo(30, -280 + i * 50); g.stroke(); }
  g.restore();
};
/** wavy heat lines rising from (x, y) */
export const heatWaves = (g, t, x = 300, y = 300, n = 4) => {
  g.lineWidth = 7; g.strokeStyle = "rgba(255,140,60,.85)"; g.lineCap = "round";
  for (let i = 0; i < n; i++) { const k = (t * 0.7 + i / n) % 1, sx = x - 160 + i * (320 / Math.max(1, n - 1)), sy = y - k * 160; g.globalAlpha = Math.sin(Math.PI * k);
    g.beginPath(); for (let j = 0; j <= 8; j++) g.lineTo(sx + Math.sin(j * 1.2 + t * 6) * 12, sy - j * 14); g.stroke(); }
  g.globalAlpha = 1;
};
/** tear-off wall calendar showing a year */
export const calendar2D = (g, year = "1945", sub = "") => {
  rr(g, 110, 250, 380, 440, 16, "#fbf6ea", 10); rr(g, 110, 250, 380, 110, 14, "#e2453c", 10);
  for (const dx of [190, 410]) rr(g, dx - 12, 225, 24, 60, 8, "#9aa1aa", 6);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#241726";
  g.font = "bold 140px Arial Black, Arial, sans-serif"; g.fillText(year, 300, 500, 350);
  if (sub) { g.font = "bold 50px Arial, sans-serif"; g.fillText(sub, 300, 620, 350); }
};
/** a single small banknote with a big label ("$2"); droop 0..1 bends it limp */
export const bill2D = (g, x, y, s = 1, label = "$2", droop = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const d = droop * 70;
  g.beginPath(); g.moveTo(-90, -45); g.quadraticCurveTo(0, -45 + d * 0.6, 90, -45 + d * 1.6); g.lineTo(90, 45 + d * 1.6); g.quadraticCurveTo(0, 45 + d * 0.6, -90, 45); g.closePath();
  g.fillStyle = "#8fd18a"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  ell(g, 0, d * 0.5, 30, 30, "#5aa456", 4);
  g.fillStyle = "#1f4a22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 46px Arial Black, Arial, sans-serif";
  g.fillText(label, -54, -18 + d * 0.15); g.fillText(label, 54, 20 + d * 1.2);
  g.restore();
};

// ---------------------------------------------------------------- pilates story
/** coil spring from (x0,y0) to (x1,y1); coils spread as it stretches. o = { n coils, w width, col, hooks } */
export const spring2D = (g, x0, y0, x1, y1, o = {}) => {
  const n = o.n ?? 9, w = o.w ?? 20, col = o.col ?? "#c9ced6";
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, lead = Math.min(26, L * 0.12);
  const pts = [[x0, y0], [x0 + ux * lead, y0 + uy * lead]];
  for (let i = 0; i <= n * 2; i++) { const k = lead + (L - 2 * lead) * (i / (n * 2)), side = i === 0 || i === n * 2 ? 0 : i % 2 ? 1 : -1;
    pts.push([x0 + ux * k + nx * w * side, y0 + uy * k + ny * w * side]); }
  pts.push([x1, y1]);
  stick(g, pts, 7, col);
  ell(g, x0, y0, 9, 9, "#7a808a", 5); ell(g, x1, y1, 9, 9, "#7a808a", 5);
};
/** tension lines either side of a stretched spring/strap at (x, y); t seconds, k strength 0..1 */
export const tension = (g, x, y, t, k = 1) => {
  if (k <= 0.02) return;
  g.strokeStyle = INK; g.lineCap = "round";
  for (let i = 0; i < 3; i++) { const j = Math.sin(t * 40 + i * 2) * 4 * k; g.lineWidth = 6;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * (40 + i * 6) + j, y - 40 + i * 40); g.lineTo(x + sd * (62 + i * 6) + j, y - 50 + i * 40); g.stroke(); } }
};
/** two-bone IK: knee point bending "up" (negative y) between hip and ankle */
const knee2 = (hp, an, L1, L2, up = -1) => {
  const dx = an[0] - hp[0], dy = an[1] - hp[1], d = Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
  const c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const k = [hp[0] + Math.cos(a + up * c) * L1, hp[1] + Math.sin(a + up * c) * L1];
  const real = [hp[0] + Math.cos(a) * d, hp[1] + Math.sin(a) * d];
  return [k, Math.hypot(dx, dy) > d ? real : an];
};
/** joints for a person lying on their back, head to the left, torso resting on surface y; feet aimed at `ankle`.
 *  arm = 0 by the sides .. 1 reaching up (forward toward the feet). Feed to burpeeGuy({ joints, headRot: -PI/2 }). */
export const lyingJoints = (hipX, surf, ankle, arm = 0) => {
  const y = surf - 38, hp = [hipX, y], sh = [hipX - 150, y];
  const [kn, an] = knee2(hp, ankle, 135, 140, -1);
  const el = [sh[0] + 55 + 20 * arm, y + 16 - 80 * arm], wr = [sh[0] + 120 + 30 * arm, y + 20 - 150 * arm];
  return [an, kn, hp, sh, el, wr, [hipX - 240, y - 18]];
};
/** 1910s iron hospital bed, side view, with a patient on it. o = { look, k: leg press 0 (feet up) .. 1 (pushed down),
 *  spring: 0 none .. 1 tied on (grows in), expr, blink, t, sweat, blanket } */
export const springBed2D = (g, o = {}) => {
  const iron = "#e8ebe6", t = o.t ?? 0, top = 720;
  // posts + frame
  stick(g, [[40, 975], [40, 560]], 14, iron); stick(g, [[40, 600], [40, 560], [110, 560], [110, 720]], 10, iron);
  stick(g, [[575, 975], [575, 330]], 14, iron);
  if (o.spring) stick(g, [[575, 340], [470, 340]], 12, iron); // overhead arm for the spring
  rr(g, 40, top, 535, 40, 10, "#d9d4c8", 7); // mattress
  stick(g, [[40, 790], [575, 790]], 10, iron);
  // patient
  const k = o.k ?? 0, up = [470, 600], dn = [560, 690];
  const an = o.spring ? [up[0] + (dn[0] - up[0]) * k, up[1] + (dn[1] - up[1]) * k] : [560, 700];
  const J = lyingJoints(345, top, an, 0);
  const r = burpeeGuy(g, o.look ?? {}, { joints: J, headRot: -Math.PI / 2, expr: o.expr ?? "smile", blink: o.blink, t, sweat: o.sweat });
  if (o.blanket) rr(g, 190, top - 70, 170, 74, 30, o.blanket, 7);
  if (o.spring) {
    const s = Math.min(1, o.spring), ax = 480, ay = 345, fx = J[0][0], fy = J[0][1] - 10;
    spring2D(g, ax, ay, ax + (fx - ax) * s, ay + (fy - ay) * s, { n: 8, w: 16 });
    if (s >= 1) tension(g, (ax + fx) / 2, (ay + fy) / 2, t, k > 0.6 ? (k - 0.6) * 2.5 : 0);
  }
  return r;
};
/** pilates reformer, side view, with a person on the carriage doing footwork. o = { look, k: 0 knees bent .. 1 legs long,
 *  springs (count), expr, blink, t, sweat, core: 0..1 belly glow, flat: lie flat & relax (legs down) } */
export const reformer2D = (g, o = {}) => {
  const k = o.k ?? 0, t = o.t ?? 0, frame = o.frame ?? "#c9a46a", rail = 850;
  for (const x of [50, 300, 555]) stick(g, [[x, 975], [x, rail]], 12, "#3a3a42");
  rr(g, 20, rail - 10, 570, 34, 12, frame, 7); // frame box
  stick(g, [[548, rail], [548, 640], [580, 640], [580, rail]], 10, "#9aa1aa"); // footbar
  const cx = 170 - 60 * k; // carriage slides left as legs extend
  // springs: from carriage front edge to the frame's foot end
  const n = o.springs ?? 3;
  for (let i = 0; i < n; i++) spring2D(g, cx + 250, rail + 6 + i * 3, 520, rail + 6 + i * 3, { n: 7, w: 9, col: ["#ff5a5f", "#3bceac", "#ffd23f", "#5e60ce"][i % 4] });
  rr(g, cx, rail - 50, 255, 46, 14, o.pad ?? "#5e60ce", 7); // carriage pad
  rr(g, cx - 40, rail - 74, 60, 44, 14, shade(o.pad ?? "#5e60ce", 0.8), 7); // headrest
  const hipX = cx + 215;
  const an = o.flat ? [hipX + 250, rail - 60] : [548, 660];
  const J = lyingJoints(hipX, rail - 50, an, o.arm ?? 0);
  if (o.core) { g.save(); g.globalAlpha = 0.55 * o.core; ell(g, hipX - 70, rail - 90, 120, 60, "#ffd23f", 0); g.restore(); }
  const r = burpeeGuy(g, o.look ?? {}, { joints: J, headRot: -Math.PI / 2, expr: o.expr ?? "smile", blink: o.blink, t, sweat: o.sweat });
  if (o.core) { g.save(); g.globalAlpha = o.core; g.strokeStyle = "#ffb300"; g.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + t * 2;
    g.beginPath(); g.moveTo(hipX - 70 + Math.cos(a) * 90, rail - 100 + Math.sin(a) * 50); g.lineTo(hipX - 70 + Math.cos(a) * 125, rail - 100 + Math.sin(a) * 70); g.stroke(); } g.restore(); }
  if (n && k > 0.5) tension(g, cx + 385, rail + 10, t, (k - 0.5) * 2);
  return r;
};

// ---------------------------------------------------------------- sandow story
/** magnifying glass held at (x, y) (the grip), lens up and out along angle rot (rad, 0 = straight up); s = size */
export const magnifier2D = (g, x, y, s = 1, rot = 0.5) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  stick(g, [[0, 20], [0, -70]], 16, "#6b4429");
  ell(g, 0, -150, 80, 80, "rgba(200,235,255,0.55)", 0);
  g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.arc(0, -150, 80, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 12; g.strokeStyle = "#d9a520"; g.beginPath(); g.arc(0, -150, 80, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(0, -150, 52, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  g.restore();
};
/** marble pedestal from y = top down to the floor (975), centred on x */
export const pedestal2D = (g, x = 300, top = 760, w = 230, col = "#f2efe8") => {
  rr(g, x - w / 2 - 14, top, w + 28, 34, 8, shade(col, 0.92), 8);
  rr(g, x - w / 2, top + 30, w, 975 - top - 60, 4, col, 8);
  rr(g, x - w / 2 - 20, 975 - 36, w + 40, 36, 8, shade(col, 0.92), 8);
};
/** four-point twinkle star; t drives the pulse */
export const sparkle2D = (g, x, y, s = 1, t = 0) => {
  const k = s * (0.6 + 0.4 * Math.abs(Math.sin(t * 6)));
  g.save(); g.translate(x, y); g.rotate(t * 1.5); g.scale(k, k);
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 46; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = "#fff6c8"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore();
};

// ---------------------------------------------------------------- lalanne story
/** big phone battery; level 0..1 (bars), charging = lightning bolt pulse */
export const battery2D = (g, level = 1, o = {}) => {
  const x = o.x ?? 300, y = o.y ?? 520, s = o.s ?? 1, t = o.t ?? 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -46, -250, 92, 40, 10, "#9aa1aa", 9);
  rr(g, -130, -220, 260, 440, 30, "#f4f1ea", 12);
  const col = level < 0.25 ? "#e2453c" : level < 0.55 ? "#ffb020" : "#2ab050";
  const n = 5, on = Math.round(level * n);
  for (let i = 0; i < n; i++) { const by = 180 - i * 80; rr(g, -100, by - 60, 200, 64, 12, i < on ? col : "#e3dfd6", 6); }
  if (o.charging) { const k = 0.8 + 0.25 * Math.abs(Math.sin(t * 7));
    g.save(); g.scale(k, k); g.beginPath(); g.moveTo(20, -150); g.lineTo(-60, 20); g.lineTo(-5, 20); g.lineTo(-25, 150); g.lineTo(60, -20); g.lineTo(5, -20); g.closePath();
    g.fillStyle = "#ffe14a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); }
  g.restore();
};
/** week board: 7 day boxes M..S, ticks appear for the first `ticks` days (fractional = drawing in), rest days get a little Z */
export const weekBoard2D = (g, ticks = 0, rest = [5, 6]) => {
  rr(g, 20, 300, 560, 300, 18, "#f8f8f4", 10); rr(g, 20, 580, 560, 22, 6, "#c9ccd2", 6);
  const D = ["M", "T", "W", "T", "F", "S", "S"];
  g.textAlign = "center"; g.textBaseline = "middle";
  D.forEach((d, i) => { const cx = 70 + i * 77;
    g.font = "bold 46px Arial Black, Arial, sans-serif"; g.fillStyle = "#2f3d8a"; g.fillText(d, cx, 360);
    rr(g, cx - 30, 410, 60, 60, 10, "#ffffff", 6);
    const k = Math.max(0, Math.min(1, ticks - i));
    if (k > 0 && !rest.includes(i)) { g.lineWidth = 12; g.strokeStyle = "#2a9a50"; g.beginPath(); const a = Math.min(1, k * 2);
      g.moveTo(cx - 18, 440); g.lineTo(cx - 18 + 14 * a, 440 + 16 * a); if (k > 0.5) { const b = (k - 0.5) * 2; g.lineTo(cx - 4 + 30 * b, 456 - 46 * b); } g.stroke(); }
    if (k > 0 && rest.includes(i)) { g.font = "bold 40px Arial Black, Arial, sans-serif"; g.fillStyle = "#9aa1aa"; g.fillText("z", cx, 442); }
  });
};
/** seagull, side view facing right; flap 0..1 wing phase, landed = wings folded */
export const gull2D = (g, x = 300, y = 600, s = 1, o = {}) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const fl = o.landed ? 0 : Math.sin((o.flap ?? 0) * Math.PI * 2);
  if (o.landed) for (const lx of [-12, 12]) { g.lineWidth = 7; g.strokeStyle = "#f2a33a"; g.beginPath(); g.moveTo(lx, 40); g.lineTo(lx, 80); g.stroke(); }
  ell(g, 0, 0, 80, 48, "#ffffff", 8);
  ell(g, 66, -38, 36, 32, "#ffffff", 8);
  g.beginPath(); g.moveTo(96, -42); g.lineTo(140, -32); g.lineTo(96, -26); g.closePath(); g.fillStyle = "#f2a33a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  ell(g, 76, -46, 6, 7, INK, 0);
  g.beginPath(); g.moveTo(-74, -6); g.lineTo(-120, -20); g.lineTo(-110, 14); g.closePath(); g.fillStyle = "#9aa1aa"; g.fill(); g.lineWidth = 6; g.stroke();
  g.beginPath();
  if (o.landed) { g.moveTo(-40, -14); g.quadraticCurveTo(10, -30, 40, -6); g.quadraticCurveTo(0, 20, -50, 10); }
  else { g.moveTo(-30, -10); g.quadraticCurveTo(-20, -10 - 120 * fl, 40 - 30 * Math.abs(fl), -20 - 150 * fl); g.quadraticCurveTo(20, -10 - 40 * fl, 30, -6); }
  g.closePath(); g.fillStyle = "#c9ced6"; g.fill(); g.lineWidth = 6; g.stroke();
  g.restore();
};
/** white foam ring around a swimmer at the waterline (card sole line = water); t seconds, k stroke 0..1 splash */
export const swimFoam2D = (g, t, k = 0, x = 300, y = 950) => {
  for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1;
    g.globalAlpha = 1 - q; ell(g, x, y, 170 + q * 220, 26 + q * 26, null, 7 - q * 4); }
  g.globalAlpha = 1;
  ell(g, x, y, 170, 30, null, 9);
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 6), d = 140 + 90 * k, r = 16 * (1 - k) + 6;
    if (k > 0.05 && k < 0.95) ell(g, x + Math.cos(a) * d, y - 40 + Math.sin(a) * d * 0.9 * Math.sin(k * Math.PI), r, r * 1.2, "#bfe8ff", 5); }
};
/** splash column when something lands in water; t 0..1 */
export const splashUp2D = (g, t, x = 300, y = 950) => {
  const rise = Math.sin(Math.min(1, t * 1.25) * Math.PI);
  if (rise > 0.02) { g.beginPath(); g.moveTo(x - 230, y);
    for (let i = 0; i <= 14; i++) { const h = (i % 2 ? 380 : 190) * rise * (0.7 + 0.3 * Math.sin(i * 1.7)); g.lineTo(x - 230 + 460 * i / 14, y - h); }
    g.lineTo(x + 230, y); g.closePath(); g.fillStyle = "#bfe8ff"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 9), d = 120 + 330 * t, r = 22 * (1 - t) + 6;
    const py = y - 60 + d * Math.sin(a) + 600 * t * t; if (t > 0.08 && py < y) ell(g, x + d * Math.cos(a), py, r, r * 1.25, "#bfe8ff", 6); }
  ell(g, x, y - 6, 230 + 80 * t, 34, "#eaf6ff", 7);
};

// ---------------------------------------------------------------- halteres story
/** ancient Greek jumping weight (haltere): a dark stone half-moon with a grip notch, drawn centred on a hand (x, y) */
export const haltere2D = (g, x, y, s = 1, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.moveTo(-70, -20); g.quadraticCurveTo(-74, 46, 0, 50); g.quadraticCurveTo(74, 46, 70, -20);
  g.quadraticCurveTo(40, -34, 26, -6); g.quadraticCurveTo(0, 12, -26, -6); g.quadraticCurveTo(-40, -34, -70, -20); g.closePath();
  g.fillStyle = "#8a8378"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-50, 26); g.quadraticCurveTo(0, 42, 50, 26); g.lineWidth = 10; g.strokeStyle = "rgba(60,50,60,.35)"; g.stroke();
  ell(g, -36, 4, 9, 6, "#a59e92", 0);
  g.restore();
};
/** giant wooden slingshot (front view), pull 0..1 drags the pouch down, snap > 0 flings it up; a small rock in the pouch */
export const slingshot2D = (g, pull = 0, o = {}) => {
  const wood = "#a0683c", band = "#e2453c";
  stick(g, [[300, 975], [300, 620]], 34, wood);
  stick(g, [[300, 640], [190, 470], [170, 330]], 30, wood);
  stick(g, [[300, 640], [410, 470], [430, 330]], 30, wood);
  const py = 360 + 330 * pull - (o.snap ?? 0) * 220;
  stick(g, [[170, 350], [300, py]], 8, band); stick(g, [[430, 350], [300, py]], 8, band);
  rr(g, 255, py - 22, 90, 44, 18, "#6b4429", 6);
  if (o.rock !== false) ell(g, 300, py - 30, 30, 26, "#8a8378", 6);
};
/** measuring board on a stand: a ruler with two landing flags; k 0..1 slides the second flag out, label pops when k > .7 */
export const tape2D = (g, k = 1, label = "+17 cm") => {
  g.fillStyle = "#6b4429"; g.fillRect(140, 560, 26, 415); g.fillRect(434, 560, 26, 415);
  rr(g, 40, 430, 520, 150, 14, "#fbf6ea", 10);
  rr(g, 70, 520, 460, 36, 6, "#f2c94c", 6);
  g.strokeStyle = INK; g.lineWidth = 4;
  for (let i = 0; i <= 23; i++) { const x = 80 + i * 19.5; g.beginPath(); g.moveTo(x, 520); g.lineTo(x, i % 5 ? 534 : 546); g.stroke(); }
  const flag = (x, col) => { stick(g, [[x, 556], [x, 455]], 6, "#3b3f46"); g.beginPath(); g.moveTo(x, 455); g.lineTo(x + 50, 472); g.lineTo(x, 489); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); };
  const xb = 190, xr = xb + 230 * Math.min(1, k);
  flag(xb, "#3c8ad2"); flag(xr, "#e2453c");
  if (k > 0.7) {
    const a = Math.min(1, (k - 0.7) / 0.3);
    g.save(); g.translate(300, 380); g.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a);
    rr(g, -150, -60, 300, 110, 30, "#e2453c", 9);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 74px Arial Black, Arial, sans-serif"; g.fillText(label, 0, -4, 270);
    g.restore();
  }
};
/** crack lines radiating from a point (a cartoon "crack!" on a hard landing) */
export const crack2D = (g, t, x = 300, y = 900) => {
  const k = Math.min(1, t * 1.6);
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * (0.15 + 0.7 * i / 4), r = 70 + 110 * k;
    g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * r * 0.45 + 14, y + Math.sin(a) * r * 0.45); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#fff3b0"; g.stroke();
  }
};

// ---------------------------------------------------------------- gama story
/** huge lumpy grey boulder centred on (x, y) (y = its middle); s scales; wob 0..1 adds a strain wobble */
export const boulder2D = (g, x, y, s = 1, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.moveTo(-150, 40); g.quadraticCurveTo(-170, -60, -90, -100); g.quadraticCurveTo(-20, -140, 60, -110);
  g.quadraticCurveTo(160, -90, 155, 10); g.quadraticCurveTo(160, 90, 60, 100); g.quadraticCurveTo(-40, 120, -110, 95); g.quadraticCurveTo(-160, 80, -150, 40); g.closePath();
  g.fillStyle = "#8f8a82"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-120, 60); g.quadraticCurveTo(0, 105, 130, 50); g.lineWidth = 16; g.strokeStyle = "rgba(60,50,60,.3)"; g.stroke();
  ell(g, -60, -50, 26, 14, "#b0aba2", 0, -0.3); ell(g, 50, -10, 10, 8, "#6f6a63", 0); ell(g, -20, 30, 8, 6, "#6f6a63", 0);
  g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(80, -70); g.lineTo(100, -40); g.lineTo(90, -20); g.stroke();
  g.restore();
};
/** small side-view cartoon car standing on (x, y) (y = tyre bottom), facing right */
export const carSide2D = (g, x, y, s = 1, col = "#3bceac") => {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -150, -110, 300, 70, 26, col, 8);
  g.beginPath(); g.moveTo(-90, -108); g.lineTo(-60, -170); g.lineTo(60, -170); g.lineTo(95, -108); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-70, -112); g.lineTo(-50, -156); g.lineTo(-5, -156); g.lineTo(-5, -112); g.closePath(); g.fillStyle = "#bfe0ff"; g.fill(); g.lineWidth = 6; g.stroke();
  g.beginPath(); g.moveTo(8, -112); g.lineTo(8, -156); g.lineTo(52, -156); g.lineTo(78, -112); g.closePath(); g.fill(); g.stroke();
  ell(g, 140, -85, 12, 10, "#fff4c0", 5); ell(g, -142, -85, 9, 9, "#ff5a5f", 5);
  for (const wx of [-85, 85]) { ell(g, wx, -36, 36, 36, "#26292d", 8); ell(g, wx, -36, 14, 14, "#c9ccd2", 5); }
  g.restore();
};
