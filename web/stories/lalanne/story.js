// "Not one picked up an oar." — In 1984, aged 70, fitness pioneer Jack LaLanne swam about a mile through Long Beach Harbor,
// California, towing 70 rowboats (some carrying passengers). He kept up his daily workouts into his 90s.
// Tip: muscles are like a phone battery — charge them a bit every day; show up most days instead of one giant workout.
// Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud, fxStars } from "../../toon.js";
import { sweat, impact, battery2D, weekBoard2D, gull2D, swimFoam2D, splashUp2D, dumbbell2D, calendar2D, zzz } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const JACK = { jacket: "#e9b98e", buttons: "#e9b98e", pants: "#1f3c88", boots: "#e9b98e", hat: "hair", hair: "#e4e4e4", skin: "#e9b98e", build: "stout" };
const JACK_SUIT = { jacket: "#1f3c88", buttons: "#f4f1ea", pants: "#1f3c88", boots: "#f4f1ea", hat: "hair", hair: "#f4f4f4", skin: "#e9b98e", build: "stout" };
const BRO = { jacket: "#ff5a5f", pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c99067", buttons: "#ff5a5f" };
const PAX = [
  { jacket: "#ffb020", pants: "#3c5a8a", boots: "#2a1d18", hat: "cap", cap: "#e2453c", skin: "#f1c9a5", buttons: "#ffb020", moustache: "#5a3b2a", build: "stout" },
  { jacket: "#5e60ce", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#8a5a30", skin: "#c99067", buttons: "#5e60ce" },
  { jacket: "#2a9a50", pants: "#5a4e3a", boots: "#2a1d18", hat: "hair", hair: "#2a1d18", skin: "#ffe2c2", buttons: "#2a9a50", dress: "#2a9a50" },
  { jacket: "#f4f1ea", pants: "#3c4a6a", boots: "#2a1d18", hat: "cap", cap: "#3c5a8a", skin: "#ecd0b6", buttons: "#f4f1ea" },
  { jacket: "#c94f3a", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#c9a46a", skin: "#f1c9a5", buttons: "#c94f3a" },
];
const BOATCOL = ["#e2453c", "#f2b33d", "#3c8ad2", "#2ab050", "#f4f1ea", "#ff7a3c"];

// world layout
const DX = 0;                 // dock (beach at z 0..10, sea z < 0)
const FX0 = -40, FZ = -30;    // flotilla start (swimmer) — moves +x
const SPEED = 0.32;           // m/s
const GX = 0, GZ = 60;        // modern gym on the grass behind the beach
const NB = 70, GAP = 3.1;
const boatLocal = (i) => [-3.3 - i * GAP, 0.7 * Math.sin(i * 0.55)];
const RIDERS = { 0: [0, 1], 1: [2], 3: [3, 4], 5: [1], 8: [0, 2], 12: [4], 17: [3], 23: [2, 1] };
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };

export default {
  frames: 1000,
  async build(E) {
    P = await (await fetch("./stories/lalanne/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root, { hill: "#8fb35a" });
    this.clouds = S.clouds(E, 8);
    this.h = S.harbor(E, root, { dock: DX });
    // flotilla: 70 rowboats on one long rope
    const fl = new THREE.Group(); fl.position.set(FX0, 0, FZ); root.add(fl); this.fl = fl;
    this.boats = [];
    for (let i = 0; i < NB; i++) { const [bx, bz] = boatLocal(i); this.boats.push(S.rowboat(E, fl, bx, bz, { col: BOATCOL[i % BOATCOL.length] })); }
    const rope = E.toon("#d9c08a");
    const seg = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
      const m = E.add(fl, new THREE.CylinderGeometry(0.025, 0.025, L, 6), rope, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
    seg([0, 0.12, 0], [boatLocal(0)[0] + 1.25, 0.32, boatLocal(0)[1]]);
    for (let i = 0; i < NB - 1; i++) { const a = boatLocal(i), b = boatLocal(i + 1); seg([a[0] - 1.2, 0.32, a[1]], [b[0] + 1.25, 0.32, b[1]]); }
    const gy = new THREE.Group(); gy.position.set(GX, 0, GZ); root.add(gy);
    S.gym(E, gy, { accent: "#2ab050" });
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i];
    const shot = f < T(1) ? 0 : f < T(2) ? 1 : f < T(3) ? 2 : f < T(4) ? 3 : f < T(5) ? 4 : f < T(6) ? 5 : f < T(7) ? 6 : f < T(8) ? 7 : f < T(9) ? 8 : f < T(10) ? 9 : f < T(11) ? 10 : f < T(12) ? 11 : 12;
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

    // ---- flotilla state (always moving, boats bob)
    const fx0 = FX0 + SPEED * t;
    this.fl.position.x = fx0;
    this.boats.forEach((b, i) => { b.g.rotation.x = 0.05 * Math.sin(t * 1.6 + i * 0.7); b.g.position.y = 0.04 * Math.sin(t * 1.9 + i); });
    this.h.seaTex.offset.set(t * 0.02, t * 0.012);
    const boatW = (i) => { const [bx, bz] = boatLocal(i); return [fx0 + bx, bz + FZ]; };
    // the swimmer: old Jack chest-deep, arms stroking; card sits in the water (sea hides the legs)
    const STROKE = ["up", "cheer", "carry", "point"];
    const swimmer = (x, z, o = {}) => {
      const ph = (t * 1.4) % 1, k = Math.floor(t * 1.4 * 2) % 4;
      front("jack", JACK, { x, y: -0.72, z, expr: o.expr ?? (Math.floor(t * 0.7) % 2 ? "stern" : "pained"), pose: STROKE[k], seed: 4, blob: 0, headTilt: 0.06 * Math.sin(t * 4.4), facing: o.facing ?? 0,
        extra: o.sweat ? { key: "sw" + Math.round(t * 10), draw: (g) => sweat(g, 300, 330, t) } : null });
      flat2D("foam", "fo" + Math.round(t * 15), x, 0.06, z + 0.02, 1, (g) => swimFoam2D(g, t, ph), 0.5);
    };
    // riders in boats
    const riders = (n = 99, mood = "wave", skip = -1) => Object.entries(RIDERS).slice(0, n).forEach(([bi, list]) => {
      if (+bi === skip) return;
      const [bx, bz] = boatW(+bi), bob = this.boats[+bi].g.position.y;
      list.forEach((pi, j) => { const id = "pax" + bi + "_" + j, sd = 50 + +bi * 3 + j;
        const waving = mood === "wave" && Math.floor(t * 3 + j) % 2;
        front(id, PAX[pi], { x: bx + (j ? -0.42 : 0.42), y: 0.08 + bob, z: bz + 0.05, s: 0.72, mode: "sit", res: 0.5, blob: 0, seed: sd,
          expr: mood === "wave" ? (j ? "laugh" : "smile") : (j ? "whistle" : "neutral"), pose: mood === "wave" ? (waving ? "cheer" : "up") : "belly" }); });
    });

    let cam, light = "day", focus = E.V(fx0, 0, FZ), kicks = [];
    const flashAt = [T(1), T(7), T(9), T(12)];

    if (shot === 0) {
      // ---- hook: close on old Jack swimming, rope behind him; crane up and back to reveal the endless line of boats
      swimmer(fx0, FZ);
      riders(3);
      cam = E.camFromKeys([{ f: 0, pos: [fx0 + 3.4, 0.75, FZ + 1.6], look: [fx0 + 0.1, 0.35, FZ], fov: 40, roll: -2 },
        { f: 60, from: 22, pos: [fx0 + 3.0, 1.6, FZ + 4.2], look: [fx0 - 1.2, 0.3, FZ], fov: 42, ease: "smooth" },
        { f: T(1), from: 70, pos: [fx0 + 8, 10, FZ + 15], look: [fx0 - 30, 0, FZ - 2], fov: 46, roll: 2, ease: "smooth" }], f);
      clouds();
    } else if (shot === 1 || shot === 2) {
      // ---- California, 1984: the dock, a sign, palms. Jack walks to the end, flexes, jumps in.
      focus = E.V(DX, 0, -6);
      const top = this.h.dockTop, endZ = -10.6;
      flat2D("sign", "sign", DX + 1.05, top, -1.0, 1.0, (g) => {
        g.fillStyle = "#6b4429"; g.fillRect(150, 600, 26, 380); g.fillRect(424, 600, 26, 380);
        calendar2D(g, "1984", "CALIFORNIA"); });
      for (let i = 0; i < 4; i++) front("fan" + i, PAX[i + 1], { x: DX + (i % 2 ? 0.75 : -0.75), y: top, z: -3 - i * 1.4, s: 0.85, res: 0.5, seed: 30 + i,
        expr: shot === 2 && f > T(2) + 66 ? (i % 2 ? "shock" : "laugh") : "smile", pose: shot === 2 && f > T(2) + 30 ? (Math.floor(t * 4 + i) % 2 ? "cheer" : "up") : null });
      if (shot === 1) {
        front("jack", JACK, { x: DX, y: top, z: -4.5, mode: "stroll", phase: (t * 1.6) % 1, expr: "grin", seed: 4, facing: 0 });
        cam = E.camFromKeys([{ f: T(1), pos: [DX + 0.6, 1.75, 3.4], look: [DX + 1.1, 1.75, -3], fov: 42 },
          { f: T(2), pos: [DX + 0.6, 1.75, 2.6], look: [DX + 1.05, 1.7, -3], fov: 41, ease: "lin" }], f);
      } else {
        const J0 = T(2), JUMP = J0 + 40, LAND = JUMP + 22;
        const walk = E.smooth(E.prog(f, J0, J0 + 20));
        let jy = top, jz = E.lerp(-7.5, endZ, walk), pose = f < J0 + 20 ? null : f < JUMP ? "flex" : "up", expr = f < JUMP ? "grin" : "laugh";
        if (f >= JUMP) { const k = E.prog(f, JUMP, LAND); jz = endZ - 1.8 * k; jy = top + 1.2 * Math.sin(k * Math.PI) * (1 - k) * 1.6 + (-0.72 - top) * k * k; }
        if (f < LAND) front("jack", JACK, { x: DX, y: jy, z: jz, mode: f < J0 + 20 ? "stroll" : "stand", phase: (t * 1.6) % 1, expr, pose, seed: 4,
          blob: f < JUMP ? 0.4 : 0, extra: pose === "flex" && f > J0 + 26 ? { key: "fl", draw: (g) => { } } : null });
        else swimmer(DX + 0.4 * Math.sin((f - LAND) / 40), endZ - 1.8 - (f - LAND) * 0.02, { expr: "grin" });
        if (f >= LAND - 1 && f < LAND + 26) flat2D("splash", "sp" + (f - LAND), DX, 0.06, endZ - 1.8, 1.3, (g) => splashUp2D(g, (f - LAND + 1) / 26), 0.5);
        cam = E.camFromKeys([{ f: J0, pos: [DX + 3.6, 2.4, -5.2], look: [DX, 1.6, -9.5], fov: 42 },
          { f: JUMP, pos: [DX + 3.8, 2.2, -6.4], look: [DX, 1.5, -10.6], fov: 42, ease: "smooth" },
          { f: LAND + 6, pos: [DX + 4.2, 1.9, -8.0], look: [DX, 0.4, -12.2], fov: 43, roll: -1.5, ease: "smooth" },
          { f: T(3), pos: [DX + 3.9, 1.6, -8.6], look: [DX, 0.3, -12.6], fov: 42, roll: 0, ease: "lin" }], f,
          { kicks: [{ f: LAND, amp: 0.08 }] });
      }
      clouds();
    } else if (shot === 3) {
      // ---- behind him, a rope: low over the water from behind-side, pan from Jack back along the rope
      swimmer(fx0, FZ, { facing: 1 });
      riders(2);
      cam = E.camFromKeys([{ f: T(3), pos: [fx0 - 0.5, 1.1, FZ + 3.2], look: [fx0 - 0.05, 0.4, FZ], fov: 41 },
        { f: T(4), pos: [fx0 - 1.3, 1.35, FZ + 3.6], look: [fx0 - 0.45, 0.3, FZ], fov: 42, ease: "smooth" }], f);
      clouds();
    } else if (shot === 4) {
      // ---- behind the rope, seventy rowboats: high dolly back along the line, it never ends
      swimmer(fx0, FZ);
      riders();
      const k = E.prog(f, T(4), T(5));
      cam = E.camFromKeys([{ f: T(4), pos: [fx0 - 1, 4.5, FZ + 7], look: [fx0 - 10, 0, FZ], fov: 44, roll: -1 },
        { f: T(5), pos: [fx0 - 26, 7, FZ + 10], look: [fx0 - 60, 0, FZ - 1], fov: 46, roll: 1, ease: "smooth" }], f);
      clouds();
    } else if (shot === 5 || shot === 6) {
      // ---- some had people in them (waving)... just sitting (arms folded on bellies, whistling)
      swimmer(fx0, FZ, { sweat: shot === 6 });
      riders(99, shot === 5 ? "wave" : "sit");
      const [bx, bz] = boatW(0);
      cam = shot === 5
        ? E.camFromKeys([{ f: T(5), pos: [bx + 0.6, 1.45, bz + 4.6], look: [bx + 0.2, 0.75, bz], fov: 40, roll: 1 },
            { f: T(6), pos: [bx + 0.5, 1.35, bz + 4.2], look: [bx + 0.15, 0.75, bz], fov: 40, roll: -0.5, ease: "lin" }], f)
        : E.camFromKeys([{ f: T(6), pos: [bx + 0.1, 1.3, bz + 4.0], look: [bx + 0.05, 0.75, bz], fov: 40 },
            { f: T(7), pos: [bx + 0.05, 1.25, bz + 3.7], look: [bx + 0.05, 0.75, bz], fov: 40, ease: "lin" }], f);
      clouds();
    } else if (shot === 7 || shot === 8) {
      // ---- muscles are like a phone battery: bro flexes = full, slumps = empty. Then: a bit every day, one bar per day
      light = "gym"; focus = E.V(GX, 0, GZ);
      const bz = GZ - 1.6;
      if (shot === 7) {
        const flex = Math.floor((f - T(7)) / 24) % 2 === 0;
        front("bro", BRO, { x: GX - 0.38, z: bz, expr: flex ? "grin" : "nervous", pose: flex ? "flex" : null, seed: 8, lean: flex ? 0 : 0.05 });
        const lvl = flex ? 1 : 0.15;
        flat2D("batt", "b" + lvl, GX + 0.42, 0.25, bz + 0.1, 0.62, (g) => battery2D(g, lvl, { y: 540 }));
        if ((f - T(7)) % 24 < 6 && flex) fx("pop", GX - 0.38, 1.2, bz + 0.2, 0.9, ((f - T(7)) % 24) / 6);
        cam = E.camFromKeys([{ f: T(7), pos: [GX, 1.25, bz + 3.7], look: [GX, 1.0, bz], fov: 40, roll: -1 },
          { f: T(8), pos: [GX + 0.05, 1.2, bz + 3.3], look: [GX, 1.0, bz], fov: 40, roll: 1, ease: "lin" }], f);
      } else {
        // three days, one curl each; calendar flips, battery gains a bar per rep, charging bolt
        const D = ["MON", "TUE", "WED"], per = Math.round((T(9) - T(8)) / 3), day = Math.min(2, Math.floor((f - T(8)) / per)), u = ((f - T(8)) % per) / per;
        const up = Math.sin(Math.min(1, u * 1.6) * Math.PI);
        front("bro", BRO, { x: GX - 0.4, z: bz, expr: up > 0.5 ? "grin" : "smile", pose: "lift", liftY: -0.15 + 0.75 * up, seed: 8,
          extra: { key: "db" + Math.round(up * 10), draw: (g, h) => { const q = h[1] || h[0]; if (q) dumbbell2D(g, q[0], q[1], 0.9); } } });
        const lvl = Math.min(1, 0.2 + 0.2 * day + (u > 0.6 ? 0.2 : 0));
        flat2D("batt", "b" + lvl + (u > 0.6 && u < 0.85 ? "c" + Math.round(t * 10) : ""), GX + 0.42, 0.25, bz + 0.1, 0.62, (g) => battery2D(g, lvl, { y: 540, charging: u > 0.6 && u < 0.85, t }));
        flat2D("cal", "cal" + day, GX + 0.1, 1.6, bz - 0.6, 0.55, (g) => calendar2D(g, D[day], ""));
        cam = E.camFromKeys([{ f: T(8), pos: [GX + 0.05, 1.45, bz + 3.9], look: [GX + 0.02, 1.25, bz], fov: 40 },
          { f: T(9), pos: [GX + 0.05, 1.45, bz + 3.5], look: [GX + 0.02, 1.25, bz], fov: 40, ease: "lin" }], f);
      }
    } else if (shot === 9) {
      // ---- LaLanne trained daily into his nineties: old Jack in his jumpsuit curls on; the calendar races 1984 -> 2004, AGE 90
      light = "gym"; focus = E.V(GX, 0, GZ);
      const bz = GZ - 1.6, k = E.prog(f, T(9) + 6, T(10) - 20), yr = Math.round(1984 + 20 * k), age = yr - 1914;
      const ph = ((f - T(9)) / 18) % 1, up = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      front("old", JACK_SUIT, { x: GX - 0.38, z: bz, expr: up > 0.5 ? "grin" : "stern", pose: "lift", liftY: -0.15 + 0.7 * up, seed: 4,
        extra: { key: "db2" + Math.round(up * 10), draw: (g, h) => { for (const q of h) if (q) dumbbell2D(g, q[0], q[1], 0.8); } } });
      flat2D("cal2", "y" + yr, GX + 0.45, 0.0, bz + 0.1, 0.7, (g) => { g.fillStyle = "#6b4429"; g.fillRect(286, 680, 28, 300); calendar2D(g, String(yr), "AGE " + age); });
      if (yr === 2004 && f - T(10) > -20) fx("pop90", GX + 0.45, 1.0, bz + 0.2, 1.0, Math.min(1, (f - (T(10) - 20)) / 10));
      cam = E.camFromKeys([{ f: T(9), pos: [GX + 0.05, 1.3, bz + 3.8], look: [GX + 0.03, 1.05, bz], fov: 40, roll: 1 },
        { f: T(10), pos: [GX + 0.05, 1.25, bz + 3.3], look: [GX + 0.03, 1.05, bz], fov: 40, roll: -1, ease: "lin" }], f);
    } else if (shot === 10) {
      // ---- so skip the giant workout: bro under a huge barbell, wobble, SQUASH
      light = "gym"; focus = E.V(GX, 0, GZ);
      const bz = GZ - 1.6, SQ = T(10) + 30, sq = E.easeIn(E.prog(f, SQ, SQ + 5)), wob = f < SQ ? Math.sin(f * 1.3) * 0.04 : 0;
      const liftY = 0.55 - 0.7 * sq;
      const bar = (g, h) => { if (!h[0] || !h[1]) return; const y = (h[0][1] + h[1][1]) / 2;
        g.lineCap = "round"; g.lineWidth = 18; g.strokeStyle = "#241726"; g.beginPath(); g.moveTo(-10, y); g.lineTo(610, y); g.stroke();
        g.lineWidth = 10; g.strokeStyle = "#a9b0b8"; g.beginPath(); g.moveTo(-10, y); g.lineTo(610, y); g.stroke();
        for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { g.beginPath(); g.roundRect(300 + s * (200 + j * 34) - 16, y - 150 + j * 25, 32, 300 - j * 50, 10); g.fillStyle = ["#e2453c", "#3c8ad2", "#2f3338"][j]; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke(); } };
      E.card({ id: "bro", key: "giant" + Math.round(sq * 6) + "|" + blinkAt(f, 8) + "|" + (f >= SQ + 5 ? "d" : "u"), res: 1, x: GX, y: 0, z: bz, s: 0.95, lean: wob, idle: f < SQ,
        draw: (p, g) => { g.save(); if (sq > 0) { g.translate(0, 975); g.scale(1 + 0.35 * sq, 1 - 0.55 * sq); g.translate(0, -975); }
          bodyFront(p, BRO, { expr: f >= SQ + 5 ? "dazed" : "pained", pose: "lift", liftY, blink: blinkAt(f, 8), seed: 8, mode: "stand" });
          bar(g, p.hands || []); g.restore(); if (f < SQ) sweat(g, 300, 330, t); } });
      if (f >= SQ + 4 && f < SQ + 24) flat2D("dust", "du" + (f - SQ), GX, 0, bz + 0.3, 1.6, (g) => impact(g, (f - SQ - 4) / 20, 300, 950), 0.5);
      if (f >= SQ + 6) E.card({ id: "stars", key: "st" + (f % 12), res: 0.5, x: GX, y: 0.15, z: bz + 0.25, s: 0.8, blob: 0, draw: (p) => fxStars(p, (f % 24) / 24) });
      cam = E.camFromKeys([{ f: T(10), pos: [GX, 1.3, bz + 4.0], look: [GX, 1.0, bz], fov: 41 },
        { f: T(11), pos: [GX, 1.0, bz + 3.4], look: [GX, 0.7, bz], fov: 41, ease: "smooth" }], f, { kicks: [{ f: SQ + 5, amp: 0.1 }] });
    } else if (shot === 11) {
      // ---- show up most days: bro curls a small dumbbell, the week board ticks Mon-Fri, weekend gets a z
      light = "gym"; focus = E.V(GX, 0, GZ);
      const bz = GZ - 1.6, ph = ((f - T(11)) / 16) % 1, up = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      const ticks = 7 * E.prog(f, T(11) + 4, T(12) - 8);
      front("bro", BRO, { x: GX - 0.36, z: bz, expr: "laugh", pose: "lift", liftY: -0.1 + 0.6 * up, seed: 8,
        extra: { key: "db3" + Math.round(up * 10), draw: (g, h) => { const q = h[1] || h[0]; if (q) dumbbell2D(g, q[0], q[1], 0.8); } } });
      flat2D("week", "wk" + Math.round(ticks * 8), GX + 0.4, 0.6, bz + 0.1, 0.48, (g) => { g.fillStyle = "#6b4429"; g.fillRect(288, 600, 24, 380); weekBoard2D(g, ticks); });
      cam = E.camFromKeys([{ f: T(11), pos: [GX + 0.02, 1.35, bz + 4.4], look: [GX + 0.02, 1.1, bz], fov: 40, roll: -1 },
        { f: T(12), pos: [GX + 0.02, 1.3, bz + 4.0], look: [GX + 0.02, 1.1, bz], fov: 40, roll: 1, ease: "lin" }], f);
    } else {
      // ---- twist (hard cut + push-in with roll): the passengers lounge. One sleeps, one whistles. Nobody touches the oars.
      //      On "oar" a seagull lands on the unused oar blade.
      light = "golden";
      const [bx, bz] = boatW(0), bob = this.boats[0].g.position.y;
      swimmer(fx0, FZ, { sweat: true });
      riders(99, "sit", 0);
      front("paxA", PAX[0], { x: bx + 0.42, y: 0.08 + bob, z: bz + 0.05, s: 0.72, mode: "sit", res: 0.8, blob: 0, seed: 50, expr: "whistle", pose: "belly" });
      front("paxB", PAX[1], { x: bx - 0.95, y: 0.08 + bob, z: bz + 0.05, s: 0.72, mode: "sit", res: 0.8, blob: 0, seed: 51, expr: "relief", pose: "belly", blink: 1, headTilt: 0.18,
        extra: { key: "z" + Math.round(t * 8), draw: (g) => zzz(g, t, 360, 330) } });
      const LANDF = T(13) + Math.round((P.phrases[13].end - P.phrases[13].start) * E.FPS) - 22;
      const bl = [bx - 1.4, 0.4 + bob, bz + 0.2];
      const gk = E.easeIn(E.prog(f, LANDF - 18, LANDF)), landed = f >= LANDF;
      if (f >= LANDF - 18) flat2D("gull", "g" + (landed ? "L" : Math.round(t * 10)), bl[0] + 0.9 * (1 - gk), bl[1] - 0.05 + 1.4 * (1 - gk), bl[2] + 0.05, 0.55,
        (g) => gull2D(g, 300, 880, 1.5, { landed, flap: t * 3 }), 0.5);
      cam = E.camFromKeys([{ f: T(12), pos: [bx - 0.3, 1.5, bz + 4.4], look: [bx - 0.6, 0.7, bz], fov: 40, roll: 0 },
        { f: END - 1, pos: [bx - 1.35, 1.1, bz + 3.2], look: [bx - 1.45, 0.6, bz], fov: 42, roll: 4.5, ease: "in" }], f,
        { kicks: [{ f: T(12) + 2, amp: 0.05 }, { f: LANDF, amp: 0.04 }] });
      focus = E.V(bx, 0, bz);
      clouds();
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};
