// "Now healthy people pay to lie down." — Joseph Pilates, interned on the Isle of Man in WWI, tied springs to hospital
// beds so bedridden men could exercise; that bed became the Pilates reformer. Tip: springs pull back the whole way, so move
// slow and the core can't cheat. Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud } from "../../toon.js";
import { sweat, board2D, wallet, cashFly, calendar2D, zzz, clipboard2D, stopwatch2D, spring2D, tension, springBed2D, reformer2D, impact } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const JOE = { jacket: "#f4f1ea", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#8a6a4a", skin: "#f1c9a5", buttons: "#c9c2b6", build: "stout" };
const GUARD = { jacket: "#6b6f5a", pants: "#4a4e3a", boots: "#1d1a18", hat: "cap", cap: "#4a4e3a", skin: "#ecd0b6", buttons: "#d9b44a", moustache: "#3a2a20", build: "stout" };
const PATIENT = (i) => ({ jacket: ["#cfe0ef", "#e8d8c0", "#d8e8d0"][i % 3], pants: ["#a9c3dc", "#d4bf9e", "#b9d4b0"][i % 3], boots: ["#f1c9a5", "#ecd0b6", "#c99067"][i % 3],
  hat: "hair", hair: ["#5a3b2a", "#2a1d18", "#c9a46a"][i % 3], skin: ["#f1c9a5", "#ecd0b6", "#c99067"][i % 3] });
const BRO = { jacket: "#ff5a5f", pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c99067", buttons: "#ff5a5f" };
const FRIEND = { jacket: "#2a9a50", pants: "#1f4a32", boots: "#f4f1ea", hat: "cap", cap: "#1d1a18", skin: "#ffe2c2", buttons: "#f4f1ea" };
const FIT = (i) => ({ jacket: ["#3bceac", "#ffd23f", "#5e60ce"][i % 3], pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: ["#c9a46a", "#5a3b2a", "#1d1a18"][i % 3],
  skin: ["#ffe2c2", "#f1c9a5", "#8a5a3a"][i % 3], buttons: "#f4f1ea" });

// sets (far apart so they never meet)
const CX = -40, CZ = 0;    // island camp, WWI (island top y = 0.3)
const WX = 40, WZ = -30;   // camp hospital ward
const GX = 40, GZ = 30;    // modern pilates studio
const SX = 10, SZ = 72;    // street
const Y0 = 0.3;
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };

export default {
  frames: 900,
  async build(E) {
    P = await (await fetch("./stories/pilates/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root, { hill: "#8fb35a" });
    this.clouds = S.clouds(E, 8);
    S.islandCamp(E, root, { x: CX, z: CZ, sea: 42 });
    S.room(E, root, { x: WX, z: WZ, w: 12, d: 12, wall: "#dfe8d6", trim: "#6a7a6a", art: "#9aa1aa" });
    const gy = new THREE.Group(); gy.position.set(GX, 0, GZ); root.add(gy);
    S.gym(E, gy, { accent: "#5e60ce" });
    S.cityStreet(E, root, { x: SX, z: SZ });
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i];
    const PAY = T(11) + 30, LIE = T(11) + 50; // "pay", "lie down"
    const shot = f < T(1) ? 0 : f < T(2) ? 1 : f < T(3) ? 2 : f < T(4) ? 3 : f < T(5) ? 4 : f < T(6) ? 5 : f < T(7) ? 6 : f < T(9) ? 7 : f < T(10) ? 8 : f < T(11) ? 9 : 10;
    const clouds = () => this.clouds.forEach((c, i) => E.card({ id: "cloud" + i, key: "c" + i, res: 0.35, draw: (p) => fxCloud(p, c.seed), x: c.x, y: c.y, z: c.z, s: c.s, blob: 0, bright: 1.05 }));
    const front = (id, look, o) => {
      const bl = blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    // a bed with a patient (side view); k = leg press, sp = spring grown 0..1
    const bed = (id, i, x, y, z, o = {}) => E.card({ id, key: [id, Math.round((o.k ?? 0) * 30), Math.round((o.sp ?? 0) * 20), o.expr, blinkAt(f, 20 + i), o.sweat ? Math.round(t * 12) : 0, (o.sp ?? 0) >= 1 && (o.k ?? 0) > 0.6 ? Math.round(t * 15) : 0].join("|"),
      res: 0.8, x, y, z, s: o.s ?? 1, blob: 0.5, idle: o.idle,
      draw: (p, g) => springBed2D(g, { look: PATIENT(i), k: o.k ?? 0, spring: o.sp ?? 0, expr: o.expr ?? "pained", blink: blinkAt(f, 20 + i), t, sweat: o.sweat, blanket: o.blanket }) });
    const reformer = (id, look, x, y, z, o = {}) => E.card({ id, key: [id, Math.round((o.k ?? 0) * 30), o.expr, blinkAt(f, o.seed ?? 8), o.flat ? 1 : 0, Math.round((o.core ?? 0) * 10), (o.k ?? 0) > 0.5 || o.core || o.sweat ? Math.round(t * 15) : 0, o.zz ? Math.round(t * 15) : 0].join("|"),
      res: 0.8, x, y, z, s: o.s ?? 1, blob: 0.55, idle: o.idle,
      draw: (p, g) => { const r = reformer2D(g, { look, k: o.k ?? 0, expr: o.expr ?? "smile", blink: blinkAt(f, o.seed ?? 8), t, sweat: o.sweat, core: o.core, flat: o.flat, pad: o.pad });
        if (o.zz) zzz(g, t, r.head[0] + 40, r.head[1] - 90); } });
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const wallCard = (id, key, x, y, z, s, draw) => E.card({ id, key, res: 0.6, x, y, z, s, yaw: 0, blob: 0, idle: false, draw: (p, g) => draw(g) });
    const pump = (ph) => 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
    let cam, light = "day", focus = E.V(0, 0, 0);
    const flashAt = [T(1), T(3), T(6), T(7), T(9), T(10), T(11)];

    if (shot === 0) {
      // ---- hook: a modern guy on a reformer in the middle of a WWI barbed-wire camp; a guard stares at him
      light = "day"; focus = E.V(CX, 0, CZ);
      reformer("ref", BRO, CX + 0.1, Y0, CZ + 0.6, { k: pump(t / 1.4), expr: "grin", seed: 8 });
      const look = f > 28;
      front("guard", GUARD, { x: CX - 0.75, y: Y0, z: CZ - 0.6, expr: look ? "shock" : "stern", pose: look ? "point" : null, seed: 12, facing: 1 });
      cam = E.camFromKeys([{ f: 0, pos: [CX + 0.05, 1.45, CZ + 5.6], look: [CX + 0.05, 0.95, CZ], fov: 42, roll: -1.5 },
        { f: T(1), pos: [CX + 0.05, 1.35, CZ + 5.0], look: [CX + 0.05, 0.9, CZ], fov: 41, roll: 1, ease: "lin" }], f);
      clouds();
    } else if (shot === 1) {
      // ---- World War One: the camp in 1914, calendar on the hut, guard marches past, tower behind
      light = "day"; focus = E.V(CX, 0, CZ - 4);
      wallCard("cal", "1914", CX + 1.5, Y0 + 0.9, CZ - 4.9, 0.9, (g) => calendar2D(g, "1914"));
      const k = E.prog(f, T(1), T(2));
      front("guard", GUARD, { x: CX + 0.0 + 1.4 * k, y: Y0, z: CZ - 2.6, mode: "march", phase: (t * 1.8) % 1, expr: "stern", seed: 12, facing: 1 });
      cam = E.camFromKeys([{ f: T(1), pos: [CX - 0.2, 1.6, CZ + 1.4], look: [CX + 0.6, 1.3, CZ - 5], fov: 42 },
        { f: T(2), pos: [CX + 0.6, 1.5, CZ + 0.6], look: [CX + 1.2, 1.25, CZ - 5], fov: 41, ease: "lin" }], f);
      clouds();
    } else if (shot === 2) {
      // ---- locked up on a tiny island: aerial over the sea, crane down to Joseph gripping the wire
      light = "day"; focus = E.V(CX, 0, CZ + 9);
      front("joe", JOE, { x: CX + 0.78, y: Y0, z: CZ + 9.5, expr: f > T(2) + 40 ? "pained" : "neutral", pose: "up", seed: 5 });
      front("guard", GUARD, { x: CX + 1.6, y: Y0, z: CZ + 7.2, expr: "stern", seed: 12, facing: -1, flip: true });
      cam = E.camFromKeys([{ f: T(2), pos: [CX + 2, 34, CZ + 40], look: [CX, 0, CZ], fov: 44 },
        { f: T(2) + 40, pos: [CX + 1.0, 6, CZ + 18], look: [CX + 0.78, 1.2, CZ + 9], fov: 42, ease: "smooth" },
        { f: T(2) + 62, pos: [CX + 0.83, 1.5, CZ + 12.4], look: [CX + 0.78, 1.35, CZ + 9.5], fov: 40, ease: "out" },
        { f: T(3), pos: [CX + 0.83, 1.5, CZ + 12.0], look: [CX + 0.78, 1.35, CZ + 9.5], fov: 40, ease: "lin" }], f);
      clouds();
    } else if (shot === 3 || shot === 4 || shot === 5 || shot === 9) {
      // ---- the camp hospital ward: three beds, Joseph between them
      light = "gym"; focus = E.V(WX, 0, WZ);
      const beds = [[WX - 0.95, WZ - 3.6], [WX + 0.55, WZ - 2.3], [WX - 0.2, WZ - 0.6]];
      const tieAt = [T(4) + 8, T(4) + 22, T(4) + 36];
      const trained = shot === 5 || shot === 9;
      beds.forEach(([x, z], i) => {
        const sp = shot === 3 ? 0 : trained ? 1 : E.smooth(E.prog(f, tieAt[i], tieAt[i] + 10));
        const k = trained ? pump((f - T(5)) / (shot === 9 ? 26 : 34) + i * 0.33) : 0;
        const expr = shot === 3 ? "pained" : trained ? (shot === 9 ? (k > 0.5 ? "pained" : "stern") : "grin") : sp >= 1 ? "shock" : "pained";
        bed("bed" + i, i, x, 0, z, { sp, k, expr, sweat: shot === 9, blanket: shot === 3 ? "#e8e2d2" : null });
        if (shot === 4 && f >= tieAt[i] + 10 && f < tieAt[i] + 22) fx("pop" + i, x + 0.4, 1.3, z + 0.1, 0.8, (f - tieAt[i] - 10) / 12, "#dff1ff");
      });
      if (shot === 3) {
        front("joe", JOE, { x: WX + 0.95, z: WZ - 1.0, expr: f > T(3) + 25 ? "stern" : "neutral", seed: 5, facing: -1, flip: true });
        cam = E.camFromKeys([{ f: T(3), pos: [WX + 0.1, 1.7, WZ + 5.2], look: [WX - 0.1, 0.95, WZ - 1.8], fov: 44 },
          { f: T(4), pos: [WX + 0.0, 1.6, WZ + 4.6], look: [WX - 0.1, 0.95, WZ - 1.8], fov: 43, ease: "lin" }], f);
      } else if (shot === 4) {
        // Joseph hurries along the beds tying a spring on each
        const k = E.prog(f, T(4), T(4) + 40), jx = WX + 0.95 - 1.1 * E.smooth(k);
        front("joe", JOE, { x: jx, z: WZ - 1.15 + 0.4 * Math.sin(k * 3), mode: k < 1 ? "stroll" : "stand", phase: (t * 2.2) % 1, expr: "grin", pose: k < 1 ? null : "point", seed: 5, facing: -1, flip: true });
        cam = E.camFromKeys([{ f: T(4), pos: [WX + 0.1, 1.6, WZ + 4.6], look: [WX - 0.1, 1.0, WZ - 1.8], fov: 43 },
          { f: T(5), pos: [WX - 0.05, 1.5, WZ + 3.9], look: [WX - 0.15, 1.0, WZ - 1.8], fov: 42, ease: "lin" }], f);
      } else if (shot === 5) {
        front("joe", JOE, { x: WX + 0.85, z: WZ - 1.6, expr: "laugh", pose: "cheer", seed: 5, y: 0.04 * Math.abs(Math.sin(t * 8)), facing: -1, flip: true });
        cam = E.camFromKeys([{ f: T(5), pos: [WX + 0.3, 1.3, WZ + 4.0], look: [WX + 0.25, 0.9, WZ - 1.0], fov: 42, roll: -1 },
          { f: T(6), pos: [WX + 0.3, 1.25, WZ + 3.5], look: [WX + 0.25, 0.9, WZ - 1.0], fov: 41, roll: 1, ease: "lin" }], f);
      } else {
        // sick men work out in bed: Joseph counts on his clipboard
        front("joe", JOE, { x: WX + 0.8, z: WZ - 1.4, expr: "grin", pose: "lift", liftY: -0.3, seed: 5, facing: -1, flip: true,
          extra: { key: "cl", draw: (g, h) => { if (h[0] && h[1]) clipboard2D(g, (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 30, 0.8, 1); } } });
        cam = E.camFromKeys([{ f: T(10), pos: [WX + 0.15, 1.6, WZ + 5.0], look: [WX + 0.0, 0.95, WZ - 1.8], fov: 43 },
          { f: T(11), pos: [WX + 0.1, 1.5, WZ + 4.5], look: [WX - 0.05, 0.95, WZ - 1.8], fov: 42, ease: "lin" }], f);
      }
    } else if (shot === 6) {
      // ---- today that bed is called a reformer: modern studio
      light = "gym"; focus = E.V(GX, 0, GZ);
      wallCard("board", "bd", GX - 0.1, 1.15, GZ - 5.75, 1.4, (g) => board2D(g, ["REFORMER"], { col: "#5e60ce" }));
      reformer("ref", BRO, GX, 0, GZ - 0.6, { k: pump((f - T(6)) / 36), expr: "grin", seed: 8 });
      cam = E.camFromKeys([{ f: T(6), pos: [GX + 0.0, 1.9, GZ + 3.6], look: [GX - 0.05, 1.3, GZ - 5], fov: 42 },
        { f: T(6) + 40, pos: [GX + 0.12, 1.3, GZ + 3.5], look: [GX + 0.12, 0.7, GZ - 0.6], fov: 41, ease: "smooth" },
        { f: T(7), pos: [GX + 0.12, 1.25, GZ + 3.2], look: [GX + 0.12, 0.7, GZ - 0.6], fov: 40, ease: "lin" }], f);
    } else if (shot === 7) {
      // ---- a spring is like a strict friend: he walks off toward the donut shop, his friend holds the spring, it yanks him back
      light = "golden"; focus = E.V(SX, 0, SZ);
      const fx0 = SX - 0.5, z = SZ - 0.6;
      const out = E.smooth(E.prog(f, T(7), T(8) - 4));          // walking away
      const back = E.easeIn(E.prog(f, T(8) + 10, T(8) + 24));  // yanked back
      const gx = SX - 0.05 + 0.6 * out - 0.55 * back;
      const pulled = f >= T(8) - 4;
      front("friend", FRIEND, { x: fx0, z, expr: "stern", pose: "lift", liftY: -0.2, seed: 14, facing: 1 });
      front("bro", BRO, { x: gx, z: z + 0.02, mode: !pulled ? "stroll" : "stand", phase: (t * 1.8) % 1, expr: back > 0.9 ? "shock" : pulled ? "pained" : "smile",
        lean: pulled && back < 0.9 ? 0.18 : back >= 0.9 ? -0.08 : 0, seed: 8, facing: 1, s: 1 });
      // the spring: from the friend's hands to the guy's belt (world -> card coords on a card at x = SX)
      const u = (wx) => 300 + (wx - SX) / 0.00225, a = [u(fx0 + 0.22), 975 - 0.85 / 0.00225], b = [u(gx - 0.16), 975 - 0.82 / 0.00225];
      E.card({ id: "spring", key: "sp" + Math.round(a[0]) + Math.round(b[0]) + (pulled ? Math.round(t * 15) : 0), res: 0.6, x: SX, y: 0, z: z + 0.08, s: 1, yaw: 0, blob: 0, idle: false,
        draw: (p, g) => { spring2D(g, a[0], a[1], b[0], b[1], { n: 6, w: 14 }); if (pulled && back < 1) tension(g, (a[0] + b[0]) / 2, a[1], t, 1); } });
      if (f >= T(8) + 24 && f < T(8) + 40) E.card({ id: "imp", key: "im" + (f - T(8)), res: 0.5, x: fx0 + 0.3, y: 0.6, z: z + 0.1, s: 0.8, blob: 0,
        draw: (p, g) => impact(g, (f - T(8) - 24) / 16, 300, 700) });
      wallCard("shop", "donut", SX + 1.6, 2.6, SZ - 3.85, 1.0, (g) => board2D(g, ["DONUTS"], { col: "#ff5a5f" }));
      cam = E.camFromKeys([{ f: T(7), pos: [SX + 0.05, 1.45, SZ + 3.6], look: [SX + 0.05, 1.05, SZ - 0.6], fov: 42 },
        { f: T(8), pos: [SX + 0.2, 1.4, SZ + 3.4], look: [SX + 0.2, 1.0, SZ - 0.6], fov: 42, ease: "lin" },
        { f: T(9), pos: [SX - 0.1, 1.35, SZ + 3.1], look: [SX - 0.15, 1.0, SZ - 0.6], fov: 41, ease: "smooth" }], f, { kicks: [{ f: T(8) + 24, amp: 0.08 }] });
      clouds();
    } else if (shot === 8) {
      // ---- move slow, your core can't cheat: slow press, core glows, the strict friend times it
      light = "gym"; focus = E.V(GX, 0, GZ);
      const k = pump((f - T(9)) / 70);
      reformer("ref", BRO, GX, 0, GZ - 0.6, { k, expr: "stern", core: E.smooth(E.prog(f, T(9) + 10, T(9) + 30)), sweat: true, seed: 8 });
      front("friend", FRIEND, { x: GX + 0.42, z: GZ - 1.7, expr: "stern", pose: "lift", liftY: 0.1, seed: 14, facing: -1, flip: true,
        extra: { key: "sw" + Math.round(t * 4), draw: (g, h) => { if (h[0]) stopwatch2D(g, h[0][0], h[0][1] - 40, 0.8, t); } } });
      cam = E.camFromKeys([{ f: T(9), pos: [GX + 0.1, 1.35, GZ + 3.8], look: [GX + 0.08, 0.85, GZ - 0.9], fov: 42 },
        { f: T(10), pos: [GX + 0.1, 1.3, GZ + 3.4], look: [GX + 0.08, 0.85, GZ - 0.9], fov: 41, ease: "lin" }], f);
    } else {
      // ---- twist: hard cut + push-in with roll. Healthy people pay (cash flies) ... then lie down and nap.
      light = "gym"; focus = E.V(GX, 0, GZ);
      wallCard("board", "bd2", GX - 0.1, 1.15, GZ - 5.75, 1.4, (g) => board2D(g, ["PILATES", "$40"], { col: "#5e60ce" }));
      reformer("refA", FIT(0), GX - 0.55, 0, GZ - 2.6, { flat: true, expr: "smile", zz: true, seed: 31, pad: "#3bceac" });
      reformer("refB", FIT(1), GX + 0.7, 0, GZ - 2.9, { flat: true, expr: "smile", zz: true, seed: 32, pad: "#ffd23f" });
      if (f < LIE) {
        const tt = Math.max(0, (f - PAY) / E.FPS);
        front("bro", BRO, { x: GX + 0.05, z: GZ - 0.5, expr: f < PAY ? "smile" : "shock", pose: "lift", liftY: -0.45, seed: 8,
          extra: { key: "w" + Math.round(tt * 30), draw: (g, h) => { if (h[0] && h[1]) { const x = (h[0][0] + h[1][0]) / 2, y = (h[0][1] + h[1][1]) / 2;
            g.save(); g.translate(x, y); g.scale(0.7, 0.7); g.translate(-x, -y); wallet(g, tt, x, y); g.restore(); cashFly(g, tt, x, y - 40, 7); } } } });
      } else {
        reformer("ref", BRO, GX, 0, GZ - 0.6, { flat: true, expr: f < LIE + 8 ? "smile" : "grin", zz: f > LIE + 6, seed: 8 });
        if (f < LIE + 10) fx("pop", GX, -0.6, GZ - 0.3, 0.9, (f - LIE) / 10, "#dff1ff");
      }
      cam = E.camFromKeys([{ f: T(11), pos: [GX + 0.05, 1.35, GZ + 3.6], look: [GX, 0.9, GZ - 1], fov: 42, roll: 0 },
        { f: END - 1, pos: [GX + 0.05, 1.05, GZ + 2.4], look: [GX, 0.6, GZ - 0.8], fov: 38, roll: 4.5, ease: "in" }], f,
        { kicks: [{ f: PAY, amp: 0.08 }, { f: LIE, amp: 0.06 }] });
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};
