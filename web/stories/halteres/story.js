// "Broke his leg." — Ancient Greek long jumpers held stone weights (halteres) and swung them to jump farther.
// In 2002 Minetti & Ardigò (Nature) tested it: hand weights added about 17 cm to a 3 m standing jump.
// Legend says Phayllos of Croton jumped 55 ft, cleared the pit and broke his leg (framed as legend).
// Tip: arms are a slingshot: pull back, snap forward, they pull your body up. Swing your arms on every jump.
// Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud, fxStars } from "../../toon.js";
import { sweat, impact, dumbbell2D, calendar2D, confetti, speedLines, haltere2D, slingshot2D, tape2D, crack2D } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const JUMPER = { jacket: "#e8dcc0", buttons: "#e8dcc0", pants: "#d9a27a", boots: "#7a4a2a", hat: "hair", hair: "#2e2018", skin: "#d9a27a", build: "adult" };
const PHAY = { jacket: "#c94f3a", buttons: "#c94f3a", pants: "#c99067", boots: "#7a4a2a", hat: "hair", hair: "#1d1a18", skin: "#c99067", moustache: "#1d1a18", build: "adult" };
const JUDGE = { jacket: "#7a5aa8", buttons: "#7a5aa8", pants: "#7a5aa8", boots: "#5a3b2a", hat: "hair", hair: "#e4e4e4", skin: "#f1c9a5", moustache: "#e4e4e4", build: "stout", dress: "#7a5aa8" };
const SCI = { jacket: "#f4f6f8", buttons: "#9aa1aa", pants: "#3c4a6a", boots: "#2a1d18", hat: "hair", hair: "#9a9aa0", skin: "#ecd0b6", build: "stout" };
const ATH = { jacket: "#3c8ad2", buttons: "#3c8ad2", pants: "#1f2a44", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: "#f5c9a0" };
const BRO = { jacket: "#ff5a5f", pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c99067", buttons: "#ff5a5f" };
const BUD = { jacket: "#2ab050", pants: "#3c4a6a", boots: "#f4f1ea", hat: "cap", cap: "#f2b33d", skin: "#ffe2c2", buttons: "#2ab050" };
const TUNICS = ["#e8dcc0", "#6f8fc4", "#d9b44a", "#8fb36a", "#c7779a", "#f0f0e8", "#a7745a"];
const folk = (i) => ({ jacket: TUNICS[i % TUNICS.length], pants: ["#d9a27a", "#c99067", "#f5c9a0"][i % 3], boots: "#7a4a2a", hat: "hair",
  hair: ["#2e2018", "#5a3b2a", "#1d1a18", "#8a5a30"][i % 4], skin: ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][i % 4], buttons: TUNICS[i % TUNICS.length], build: i % 5 === 0 ? "stout" : "adult" });

// world layout: Olympia stadium at the origin (take-off board x = 0, pit 0.6..8.6, stone pavement beyond), modern gym far away
const GX = 90, GZ = 60, BZ = GZ - 1.6;
const PIT_END = 8.8, LAND_X = 16.5;
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };
const arc = (k, h) => 4 * h * k * (1 - k);

export default {
  frames: 1000,
  async build(E) {
    P = await (await fetch("./stories/halteres/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root);
    // Olympia
    const st = new THREE.Group(); root.add(st);
    S.ground(E, st, E.PAINT.sand(), 70, 0.3).position.y = 0.01;
    S.stadium(E, st, { radius: 22 });
    S.jumpPit(E, st, 0, 0, { len: 8, run: 18 });
    E.tbox(st, 14, 0.04, 3.2, E.toon("#ffffff", E.PAINT.stone()), PIT_END + 0.4 + 7, 0, 0, 0, 1.2); // hard stone pavement past the pit
    E.tbox(st, 0.7, 0.75, 0.55, E.toon("#ffffff", E.PAINT.marble()), -1.25, 0, -0.35); // pedestal holding the weights
    S.temple(E, root, 0, -40, 0, 1.25);
    S.temple(E, root, -30, -34, 0.5, 0.8, { cols: 4 });
    const r = E.prng(21);
    for (let i = 0; i < 12; i++) S.cypress(E, root, -70 + i * 12 + r() * 4, -48 - r() * 10, 8 + r() * 4, i);
    for (let i = 0; i < 14; i++) { const x = -50 + r() * 100, z = 26 + r() * 20; S.olive(E, root, x, z, 1 + r() * 0.4, i); }
    this.seats = S.stadiumSeats({ radius: 22 }).filter((s) => s.row < 4 && s.i % 2 === 0);
    // modern gym / lab
    const gy = new THREE.Group(); gy.position.set(GX, 0, GZ); root.add(gy);
    S.gym(E, gy, { accent: "#3c8ad2" });
    this.box = S.plyoBox(E, gy, 0.45, -1.6, { h: 0.6 });
    S.labDesk(E, gy, 1.6, -3.4);
    this.clouds = S.clouds(E, 8);
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i];
    const shot = f < T(2) ? 0 : f < T(5) ? 2 : f < T(7) ? 5 : f < T(9) ? 7 : f < T(10) ? 9 : 10;
    const clouds = () => this.clouds.forEach((c, i) => E.card({ id: "cloud" + i, key: "c" + i, res: 0.35, draw: (p) => fxCloud(p, c.seed), x: c.x, y: c.y, z: c.z, s: c.s, blob: 0, bright: 1.05 }));
    const front = (id, look, o) => {
      const bl = o.blink ?? blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob, idle: o.idle,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const flat2D = (id, key, x, y, z, s, draw, res = 0.6) => E.card({ id, key, res, x, y, z, s, blob: 0, idle: false, draw: (p, g) => draw(g) });
    const rocks = (tag, rot = 0) => ({ key: "rk" + tag, draw: (g, h) => { for (const q of h) if (q) haltere2D(g, q[0], q[1] + 18, 0.72, rot); } });
    const bells = (tag) => ({ key: "db" + tag, draw: (g, h) => { for (const q of h) if (q) dumbbell2D(g, q[0], q[1], 0.7); } });
    // crowd on the stands: watchX = where they look; mood cheer|shock
    const crowd = (watchX, mood = "cheer") => this.seats.forEach((s, i) => {
      if (Math.abs(s.x - watchX) > 30) return;
      const fc = Math.max(-1, Math.min(1, (watchX - s.x) / 6)), up = mood === "cheer" && Math.floor(t * 3 + i * 0.7) % 2;
      front("cr" + i, folk(i), { x: s.x, y: s.y, z: s.z, s: 0.85, res: 0.4, blob: 0, seed: 40 + i, facing: Math.round(fc * 2) / 2,
        expr: mood === "shock" ? "shock" : (i % 2 ? "laugh" : "smile"), pose: mood === "shock" ? (i % 2 ? "up" : null) : up ? "cheer" : "up" });
    });

    this.box.g.visible = shot === 7;
    let cam, light = "day", focus = E.V(0, 0, 0), kicks = [];
    const flashAt = [T(2), T(5), T(10)];

    if (shot === 0) {
      // ---- hook + "On purpose.": a jumper sails over the pit in slow motion, a stone weight in each fist; lands, grins, holds them up
      const L0 = 96, k = E.lerp(0.12, 1, E.prog(f, 0, L0));
      const x = E.lerp(-0.6, 7.4, k), y = f < L0 ? arc(k, 0.75) : 0;
      const landed = f >= L0, pr = f >= T(1) + 4;
      front("jumper", JUMPER, { x, y, z: 0, expr: landed ? (pr ? "grin" : "laugh") : "stern", pose: !landed ? "up" : pr ? "cheer" : "lift", liftY: 0, seed: 5, blob: landed ? 0.5 : 0,
        lean: landed ? 0 : -0.12, extra: rocks(landed ? "L" : "A") });
      if (!landed) flat2D("speed", "sl" + (f % 6), x - 0.9, y + 0.25, -0.05, 1.1, (g) => speedLines(g, t), 0.4);
      if (landed && f < L0 + 22) flat2D("dust", "du" + (f - L0), x, 0.02, 0.25, 1.4, (g) => impact(g, (f - L0) / 22, 300, 950), 0.5);
      if (f >= T(1)) front("judge", JUDGE, { x: 8.7, z: -1.3, s: 0.95, expr: f < T(1) + 18 ? "shock" : "smile", pose: f < T(1) + 18 ? null : "point", flip: true, seed: 9, headTilt: f > T(1) + 18 ? 0.08 * Math.sin(t * 9) : 0 });
      crowd(x, "cheer");
      if (f < L0) cam = { pos: E.V(x + 0.15, 1.3 + y * 0.6, 4.4), look: E.V(x + 0.05, 1.05 + y * 0.7, 0), fov: 42, roll: E.lerp(-2, 1, f / L0), kx: 0, ky: 0 };
      else cam = E.camFromKeys([{ f: L0, pos: [7.55, 1.3, 4.4], look: [7.45, 1.05, 0], fov: 42, roll: 1 },
        { f: T(2), from: L0 + 10, pos: [8.0, 1.3, 4.0], look: [8.0, 1.05, 0], fov: 41, roll: 0, ease: "smooth" }], f, { kicks: [{ f: L0, amp: 0.06 }] });
      focus = E.V(x, 0, 0);
      clouds();
    } else if (shot === 2) {
      // ---- "Olympia." wide from high (sign by the runway); crane down to a jumper at the board; he grabs the weights off a pedestal,
      //      swings back, swings forward, and flies
      const GRAB = T(3) + 34, BACK = T(4), FWD = T(4) + 28, TO = T(4) + 50;
      const held = f >= GRAB;
      let x = -0.45, y = 0, pose = null, expr = "smile", lean = 0, liftY = 0;
      if (f < GRAB - 12) { pose = null; expr = f < T(3) ? "smile" : "grin"; }
      else if (f < BACK) { pose = "lift"; liftY = E.lerp(-0.3, 0.45, E.smooth(E.prog(f, GRAB - 12, GRAB + 14))); expr = held ? "grin" : "stern"; }
      else if (f < FWD) { pose = null; lean = -0.06 * E.smooth(E.prog(f, BACK, BACK + 10)); expr = "stern"; y = -0.04 * E.smooth(E.prog(f, BACK, FWD)); }
      else if (f < TO) { pose = "lift"; liftY = 0.15; lean = 0.05; expr = "grin"; }
      else { const k = E.prog(f, TO, TO + 50); x = E.lerp(-0.45, 4.2, k); y = arc(k * 0.5, 0.9) ; pose = "up"; expr = "laugh"; lean = -0.1; }
      front("jumper2", ATH === null ? JUMPER : JUMPER, { x, y, z: 0, expr, pose, liftY, lean, seed: 6, blob: f < TO ? 0.5 : 0, extra: held ? rocks(pose + Math.round(liftY * 10)) : null });
      if (!held) flat2D("wts", "w", -1.25, 0.75, -0.35, 0.6, (g) => { haltere2D(g, 220, 930, 1.3); haltere2D(g, 380, 930, 1.3, 0.1); });
      if (f >= GRAB && f < GRAB + 8) fx("grabpop", x, 0.9, 0.2, 0.8, (f - GRAB) / 8);
      if (f >= TO) flat2D("speed2", "sl" + (f % 6), x - 0.9, y + 0.3, -0.05, 1.1, (g) => speedLines(g, t), 0.4);
      flat2D("sign", "sign", -3.3, 0, 3.4, 1.7, (g) => { g.fillStyle = "#6b4429"; g.fillRect(150, 600, 26, 380); g.fillRect(424, 600, 26, 380); calendar2D(g, "OLYMPIA", "GREECE"); });
      crowd(x, "cheer");
      cam = E.camFromKeys([{ f: T(2), pos: [-4.5, 3.2, 10.5], look: [-1.5, 1.6, -6], fov: 44, roll: 2 },
        { f: T(3) + 10, from: T(2) + 4, pos: [-0.85, 1.35, 3.9], look: [-0.8, 1.1, 0], fov: 42, roll: 0, ease: "smooth" },
        { f: TO, from: T(3) + 40, pos: [-0.5, 1.3, 3.8], look: [-0.45, 1.05, 0], fov: 42, ease: "smooth" }], f);
      if (f >= TO) { const k = E.smooth(E.prog(f, TO, TO + 12)); cam = { pos: E.V(E.lerp(-0.5, x + 0.2, k), 1.3 + y * 0.6 * k, E.lerp(3.8, 4.4, k)), look: E.V(E.lerp(-0.45, x, k), 1.05 + y * 0.7 * k, 0), fov: 42, roll: -2 * k, kx: 0, ky: 0 }; }
      focus = E.V(x, 0, 0);
      clouds();
    } else if (shot === 5) {
      // ---- 2002: a scientist with a clipboard, an athlete holding dumbbells; then the athlete jumps, the board slides out "+17 cm"
      light = "gym"; focus = E.V(GX, 0, BZ);
      const J0 = T(6) + 12, J1 = J0 + 26;
      let ax = GX - 0.45, ay = 0, apose = "lift", aexpr = "grin", aly = 0.1;
      if (f >= T(6)) {
        const k = E.prog(f, J0, J1);
        ax = E.lerp(GX - 0.45, GX + 0.05, k); ay = arc(k, 0.45);
        apose = f < J0 - 10 ? "lift" : f < J0 ? "carry" : f < J1 ? "up" : "cheer"; aexpr = f < J1 ? "stern" : "laugh"; aly = 0.1;
      }
      front("ath", ATH, { x: ax, y: ay, z: BZ, expr: aexpr, pose: apose, liftY: aly, seed: 12, blob: ay > 0.02 ? 0 : 0.5, extra: bells(apose + (f >= J1 ? "L" : "")) });
      if (f >= J1 && f < J1 + 18) flat2D("dust2", "d" + (f - J1), ax, 0.02, BZ + 0.25, 1.2, (g) => impact(g, (f - J1) / 18, 300, 950), 0.5);
      if (f < T(6)) {
        front("sci", SCI, { x: GX + 0.45, z: BZ - 0.2, expr: "smile", pose: "carry", seed: 13, flip: true,
          extra: { key: "clip", draw: (g, h) => { const q = h[0]; if (q) { g.save(); g.translate(q[0], q[1] - 40); g.rotate(-0.15); g.fillStyle = "#a0683c"; g.fillRect(-55, -70, 110, 150); g.lineWidth = 6; g.strokeStyle = "#241726"; g.strokeRect(-55, -70, 110, 150); g.fillStyle = "#fbf6ea"; g.fillRect(-42, -50, 84, 115); g.restore(); } } } });
        flat2D("cal", "2002", GX + 0.05, 1.35, BZ - 1.4, 0.55, (g) => calendar2D(g, "2002", ""));
      } else {
        const k = E.prog(f, J1 + 4, J1 + 40);
        flat2D("tape", "tp" + Math.round(k * 30), GX - 0.1, 0.95, BZ - 1.3, 0.8, (g) => tape2D(g, k));
        front("sci2", SCI, { x: GX + 0.62, z: BZ - 0.7, s: 0.9, expr: f > J1 + 30 ? "shock" : "smile", pose: f > J1 + 30 ? "up" : "carry", seed: 13, flip: true });
      }
      cam = E.camFromKeys([{ f: T(5), pos: [GX, 1.3, BZ + 4.0], look: [GX, 1.05, BZ], fov: 41, roll: 1 },
        { f: T(6) + 6, pos: [GX, 1.3, BZ + 3.9], look: [GX, 1.05, BZ], fov: 41, ease: "lin" },
        { f: T(7), from: T(6) + 20, pos: [GX + 0.05, 1.5, BZ + 4.3], look: [GX + 0.05, 1.35, BZ - 0.3], fov: 41, roll: -1, ease: "smooth" }], f);
    } else if (shot === 7) {
      // ---- arms are like a slingshot: bro beside a giant slingshot, it pulls back and fires a rock; then the box jump:
      //      pull back, snap forward, his arms haul him up onto the box
      light = "gym"; focus = E.V(GX, 0, BZ);
      const SX = GX - 1.15, PULL0 = T(7) + 6, FIRE = T(8) - 30;
      const pull = f < FIRE ? E.smooth(E.prog(f, PULL0, FIRE - 6)) : 0, snap = f >= FIRE ? Math.max(0, 1 - (f - FIRE) / 6) : 0;
      flat2D("sling", "s" + Math.round(pull * 20) + "|" + Math.round(snap * 6), SX, 0, BZ - 0.1, 0.75, (g) => slingshot2D(g, pull, { snap, rock: f < FIRE }));
      if (f >= FIRE && f < FIRE + 24) { const u = (f - FIRE) / 24; flat2D("rockfly", "rf" + (f - FIRE), SX, 0.6 + 4 * u, BZ - 0.05, 0.4, (g) => haltere2D(g, 300, 500, 2.2, u * 6)); }
      // box jump timing inside phrase 8
      const BACK = T(8), FWD = T(8) + 38, J0 = T(8) + 78, J1 = J0 + 26;
      let x = GX - 0.35, y = 0, pose = null, expr = "grin", lean = 0;
      if (f < T(8)) { pose = f < FIRE ? "point" : "cheer"; expr = f < FIRE ? "grin" : f < FIRE + 12 ? "shock" : "laugh"; }
      else if (f < FWD) { pose = null; lean = -0.07; expr = "stern"; y = -0.03 * E.smooth(E.prog(f, BACK, FWD)); }
      else if (f < J0) { pose = f < FWD + 18 ? "carry" : "up"; lean = 0.04; expr = "grin"; }
      else if (f < J1) { const k = E.prog(f, J0, J1); x = E.lerp(GX - 0.35, GX + 0.45, k); y = arc(k, 0.55) + this.box.top * E.smooth(k); pose = "up"; expr = "laugh"; }
      else { x = GX + 0.45; y = this.box.top; pose = "cheer"; expr = "laugh"; }
      front("bro", BRO, { x, y, z: BZ, expr, pose, lean, seed: 8, blob: y > 0.02 && f < J1 ? 0 : 0.5 });
      if (f >= J1 && f < J1 + 10) fx("boxpop", x, y + 1.0, BZ + 0.2, 0.9, (f - J1) / 10);
      if (f >= J1 + 4) flat2D("conf", "cf" + (f % 30), x, y + 0.6, BZ + 0.15, 1.3, (g) => confetti(g, (f - J1) / 30, 3), 0.5);
      cam = E.camFromKeys([{ f: T(7), pos: [GX - 0.75, 1.3, BZ + 4.6], look: [GX - 0.75, 1.05, BZ], fov: 41, roll: -1 },
        { f: T(8) + 4, from: T(8) - 8, pos: [GX + 0.05, 1.3, BZ + 4.3], look: [GX + 0.05, 1.05, BZ], fov: 41, roll: 0, ease: "smooth" },
        { f: T(9), from: J0 - 10, pos: [GX + 0.25, 1.95, BZ + 4.4], look: [GX + 0.3, 1.6, BZ], fov: 41, roll: 1, ease: "smooth" }], f,
        { kicks: [{ f: FIRE, amp: 0.05 }, { f: J1, amp: 0.06 }] });
    } else if (shot === 9) {
      // ---- so before any jump, swing your arms: buddy (hands on belly) hops an inch; bro swings and flies
      light = "gym"; focus = E.V(GX, 0, BZ);
      const per = 32, u = ((f - T(9)) % per) / per, air = u > 0.45 ? E.prog(u, 0.45, 1) : 0;
      const by = arc(air, 0.07), ry = arc(air, 0.55);
      front("bud", BUD, { x: GX - 0.42, y: by, z: BZ + 0.1, s: 0.85, expr: "nervous", pose: "belly", seed: 15, blob: 0.4 });
      front("bro", BRO, { x: GX + 0.42, y: ry, z: BZ, s: 0.85, expr: air > 0 ? "laugh" : "stern", pose: u < 0.3 ? null : u < 0.45 ? "carry" : "up", lean: u < 0.3 ? -0.06 : 0, seed: 8, blob: air > 0 ? 0 : 0.45 });
      cam = E.camFromKeys([{ f: T(9), pos: [GX, 1.2, BZ + 4.3], look: [GX, 1.0, BZ], fov: 41, roll: 1 },
        { f: T(10), pos: [GX, 1.15, BZ + 3.9], look: [GX, 0.95, BZ], fov: 41, roll: -1, ease: "lin" }], f);
    } else {
      // ---- twist (hard cut, golden): legend says one jumper flew so far he cleared the whole pit, landed on stone: thunk, crack, stars.
      light = "golden";
      const TO = T(10) + 54, LAND = T(10) + 162, LEG = LAND + 28;
      let x = -0.45, y = 0, pose = null, expr = "grin", lean = 0, mode = "stand";
      if (f < TO - 22) { pose = "lift"; expr = "smile"; }
      else if (f < TO - 10) { pose = null; lean = -0.07; expr = "stern"; }
      else if (f < TO) { pose = "carry"; lean = 0.05; expr = "grin"; }
      else if (f < LAND) { const k = E.prog(f, TO, LAND); x = E.lerp(-0.45, LAND_X, k); y = arc(k, 3.6); pose = "up"; lean = -0.1;
        expr = x < PIT_END - 1 ? "laugh" : x < PIT_END + 2 ? "shock" : "pained"; }
      else { x = LAND_X; mode = "fall"; pose = null; expr = f < LEG ? "pained" : "dazed"; }
      front("phay", PHAY, { x, y, z: 0, expr, pose, lean, mode, liftY: 0.3, seed: 7, blob: f < TO || f >= LAND ? 0.5 : 0, extra: rocks(pose + mode) });
      if (f >= TO && f < LAND) flat2D("speed3", "sl" + (f % 6), x - 0.9, y + 0.3, -0.05, 1.1, (g) => speedLines(g, t), 0.4);
      if (f >= LAND && f < LAND + 22) flat2D("dust3", "d" + (f - LAND), x, 0.05, 0.3, 1.5, (g) => impact(g, (f - LAND) / 22, 300, 950), 0.5);
      if (f >= LEG && f < LEG + 16) flat2D("crack", "ck" + (f - LEG), x + 0.25, 0.05, 0.35, 0.9, (g) => crack2D(g, (f - LEG) / 16, 300, 930), 0.5);
      if (f >= LAND + 6) E.card({ id: "stars", key: "st" + (f % 12), res: 0.5, x, y: 0.25, z: 0.25, s: 0.8, blob: 0, draw: (p) => fxStars(p, (f % 24) / 24) });
      front("judge2", JUDGE, { x: PIT_END + 0.6, z: -1.4, s: 0.95, seed: 9, expr: x > PIT_END ? "shock" : "smile", pose: x > PIT_END ? "up" : "point", facing: x > PIT_END + 1 ? 1 : 0 });
      crowd(x, x > PIT_END ? "shock" : "cheer");
      if (f < TO) cam = E.camFromKeys([{ f: T(10), pos: [-0.2, 0.75, 3.5], look: [-0.45, 1.45, 0], fov: 42, roll: -3 },
        { f: TO, pos: [-0.05, 0.85, 3.9], look: [-0.3, 1.35, 0], fov: 42, roll: -1, ease: "lin" }], f);
      else if (f < LAND) { const k = E.smooth(E.prog(f, TO, TO + 20)); const cx = E.lerp(-0.05, x + 0.6, k);
        cam = { pos: E.V(cx, E.lerp(0.85, 1.6 + y * 0.6, k), E.lerp(3.9, 6.5, k)), look: E.V(E.lerp(-0.3, x, k), E.lerp(1.35, y + 0.9, k), 0), fov: E.lerp(42, 46, k), roll: E.lerp(-1, 1.5, k), kx: 0, ky: 0 }; }
      else cam = E.camFromKeys([{ f: LAND, pos: [LAND_X + 0.6, 1.6, 6.5], look: [LAND_X, 0.9, 0], fov: 46, roll: 1.5 },
        { f: END - 1, pos: [LAND_X + 0.12, 0.95, 3.7], look: [LAND_X + 0.04, 0.8, 0], fov: 40, roll: 6, ease: "out" }], f,
        { kicks: [{ f: LAND, amp: 0.12 }, { f: LEG, amp: 0.06 }] });
      focus = E.V(x, 0, 0);
      clouds();
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};
