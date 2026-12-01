// "Even the prize was flexing." — The first big bodybuilding contest (Royal Albert Hall, London, 14 Sept 1901) was organised by
// strongman Eugen Sandow and judged by Sandow, sculptor Charles Lawes and Arthur Conan Doyle (Sherlock Holmes' author).
// The winner got a gold statuette of Sandow. Tip: a body is like a house — train your back and legs, not just the mirror muscles.
// Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud } from "../../toon.js";
import { sweat, board2D, calendar2D, confetti, impact, magnifier2D, pedestal2D, sparkle2D } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const DOYLE = { jacket: "#7a6a4a", pants: "#5a4e3a", boots: "#2a1d18", hat: "cap", cap: "#8a7650", skin: "#f1c9a5", buttons: "#c9b48e", moustache: "#5a3b2a", build: "stout" };
const SANDOW = { jacket: "#f4f1ea", pants: "#2a2d33", boots: "#c9a46a", hat: "hair", hair: "#c9a46a", skin: "#f1c9a5", buttons: "#f4f1ea", moustache: "#a8884a" };
const SUITS = ["#c94f3a", "#3c5a8a", "#2a9a50", "#ff9f1c", "#5e60ce"];
const STRONG = (i) => ({ jacket: SUITS[i % 5], pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: ["#2a1d18", "#5a3b2a", "#8a5a30", "#1d1a18", "#c9a46a"][i % 5],
  skin: ["#f1c9a5", "#e9b98e", "#ffe2c2", "#c99067", "#ecd0b6"][i % 5], buttons: SUITS[i % 5], moustache: i % 2 ? "#2a1d18" : null, build: "stout" });
const GOLD = { jacket: "#e8b830", pants: "#d9a520", boots: "#c99a20", hat: "hair", hair: "#d9a520", skin: "#f2c84a", buttons: "#e8b830", moustache: "#b8862a" };
const BRO = { jacket: "#ff5a5f", pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c99067", buttons: "#ff5a5f" };
const FOLK = (i) => ({ jacket: ["#2a2d33", "#5a4e3a", "#3c4a6a", "#6b4429", "#7a2a35"][i % 5], pants: "#2a2d33", boots: "#1d1a18",
  hat: i % 3 === 0 ? "tophat" : i % 3 === 1 ? "bonnet" : "hair", hair: ["#2a1d18", "#8a5a30", "#c9a46a"][i % 3], skin: ["#ffe2c2", "#f1c9a5", "#ecd0b6", "#c99067"][i % 4],
  buttons: "#c9c2b6", dress: i % 3 === 1 ? ["#7a2a35", "#3c4a6a", "#5a7a4a"][i % 3 === 1 ? (i >> 1) % 3 : 0] : null, moustache: i % 3 === 0 && i % 2 ? "#3a2a20" : null });

// sets (far apart so they never meet)
const HX = 0, HZ = 0;      // the hall (stage centre at HX, HZ - 1.2, stage top 0.5)
const SX = 70, SZ = 0;     // London street, 1901
const MX = 0, MZ = 90;     // show-off house on grass
const GX = -70, GZ = 40;   // modern gym
const SY = 0.5;            // stage top
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };

export default {
  frames: 900,
  async build(E) {
    P = await (await fetch("./stories/sandow/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root, { hill: "#8fb35a" });
    this.clouds = S.clouds(E, 8);
    S.concertHall(E, root, { x: HX, z: HZ });
    // judges' table in front of the stage
    E.tbox(root, 2.2, 0.08, 0.8, E.toon("#ffffff", E.PAINT.wood()), HX - 0.6, 0.74, HZ + 2.6);
    for (const sx of [-1, 1]) E.tbox(root, 0.1, 0.74, 0.7, E.toon("#6b4429"), HX - 0.6 + sx * 1.0, 0, HZ + 2.6);
    E.tbox(root, 2.2, 0.6, 0.05, E.toon("#a3283a"), HX - 0.6, 0.16, HZ + 3.0);
    this.seats = S.hallSeats().filter((s) => s.row < 4 && s.i % 2 === 0);
    S.cityStreet(E, root, { x: SX, z: SZ });
    this.house = S.showHouse(E, root, { x: MX, z: MZ });
    for (let i = 0; i < 6; i++) S.olive(E, root, MX - 9 + i * 3.6 + (i > 2 ? 3 : 0), MZ - 7 - (i % 2) * 2, 1, i);
    const gy = new THREE.Group(); gy.position.set(GX, 0, GZ); root.add(gy);
    S.gym(E, gy, { accent: "#ff5a5f" });
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i];
    const shot = f < T(1) ? 0 : f < T(2) ? 1 : f < T(3) ? 2 : f < T(4) ? 3 : f < T(5) ? 4 : f < T(6) ? 5 : f < T(7) ? 6 : f < T(8) ? 7 : f < T(9) ? 8 : f < T(10) ? 9 : f < T(11) ? 10 : 11;
    const clouds = () => this.clouds.forEach((c, i) => E.card({ id: "cloud" + i, key: "c" + i, res: 0.35, draw: (p) => fxCloud(p, c.seed), x: c.x, y: c.y, z: c.z, s: c.s, blob: 0, bright: 1.05 }));
    const front = (id, look, o) => {
      const bl = o.blink ?? blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob, idle: o.idle,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    // Doyle with his magnifying glass (pose "point": right hand = hands[1]); rot tilts the lens
    const doyle = (o) => front("doyle", DOYLE, { seed: 5, pose: "lift", liftY: o.liftY ?? 0.55, ...o,
      extra: { key: "mg" + Math.round((o.rot ?? 0.5) * 20), draw: (g, h) => { const q = h[1] || h[0]; if (q) magnifier2D(g, q[0], q[1], 0.75, o.rot ?? 0.5); } } });
    // golden statue of Sandow on a pedestal; sc = figure scale inside the card
    const statue = (id, x, y, z, s, o = {}) => E.card({ id, key: [id, o.expr ?? "grin", o.pose ?? "flex", o.blink ? 1 : 0, Math.round(t * 10)].join("|"), res: 0.8, x, y, z, s, blob: o.blob ?? 0, idle: false,
      draw: (p, g) => { g.save(); g.translate(300, 975 - 230); g.scale(0.72, 0.72); g.translate(-300, -975);
        bodyFront(p, GOLD, { expr: o.expr ?? "grin", pose: o.pose ?? "flex", mode: "stand", blink: o.blink ? 1 : 0, seed: 21 });
        g.restore(); pedestal2D(g, 300, 745, 240);
        sparkle2D(g, 150, 330, 0.9, t); sparkle2D(g, 470, 520, 0.7, t + 1.3); } });
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const wallCard = (id, key, x, y, z, s, draw) => E.card({ id, key, res: 0.6, x, y, z, s, yaw: 0, blob: 0, idle: false, draw: (p, g) => draw(g) });
    const crowd = (cheer, n = 999) => this.seats.slice(0, n).forEach((sp, i) => {
      const jump = cheer ? Math.abs(Math.sin(t * 9 + i)) * 0.2 : 0;
      E.card({ id: "fan" + i, key: "fan" + i + (cheer ? "|ch" + Math.round(((t * 4 + i * 0.37) % 1) * 4) : "|sit" + blinkAt(f, 40 + i)), res: 0.33, x: HX + sp.x, y: sp.y + jump, z: HZ + sp.z, s: 0.95, blob: 0.4,
        draw: (p) => bodyFront(p, FOLK(i), { mode: "stand", expr: cheer ? (i % 3 ? "laugh" : "grin") : (i % 4 ? "smile" : "shock"), pose: cheer ? (i % 2 ? "cheer" : "up") : null, blink: cheer ? 0 : blinkAt(f, 40 + i), seed: 40 + i }) });
    });
    // the line-up on stage: x positions of five strongmen
    const LINE = [-1.6, -0.8, 0, 0.8, 1.6].map((x) => HX + x);
    const flexPose = (i, ph) => (Math.floor(ph * 2 + i * 0.5) % 2 ? "flex" : "up");
    let cam, light = "gym", focus = E.V(HX, 0, HZ), kicks = [];
    const flashAt = [T(1), T(2), T(7), T(9), T(10), T(11)];

    if (shot === 0) {
      // ---- hook: strongmen flex on stage; pull back to the man at the judges' table with a magnifying glass
      LINE.forEach((x, i) => front("s" + i, STRONG(i), { x, y: SY, z: HZ - 1.3 - (i % 2) * 0.25, expr: i % 2 ? "grin" : "stern", pose: flexPose(i, t * 0.9), seed: 10 + i }));
      const lean = E.smooth(E.prog(f, 70, 100));
      const rise = E.back(E.prog(f, 38, 52), 1.6);
      doyle({ x: HX - 0.35, y: -1.3 * (1 - rise), z: HZ + 2.2, expr: f > 75 ? "stern" : "neutral", rot: 0.25 - 0.2 * lean, headTilt: 0.08 * lean, facing: -1, flip: true });
      wallCard("judge", "jd", HX - 0.55, 0.12, HZ + 3.06, 0.3, (g) => board2D(g, ["JUDGE"]));
      crowd(false, 60);
      cam = E.camFromKeys([{ f: 0, pos: [HX + 0.1, 1.7, HZ + 4.6], look: [HX, 1.5, HZ - 1.3], fov: 42, roll: -1.5 },
        { f: 62, from: 40, pos: [HX + 0.1, 1.55, HZ + 7.6], look: [HX - 0.1, 1.1, HZ + 0.5], fov: 42, ease: "smooth" },
        { f: T(1), pos: [HX - 0.25, 1.45, HZ + 5.4], look: [HX - 0.35, 1.15, HZ + 2.2], fov: 40, roll: 1, ease: "smooth" }], f);
    } else if (shot === 1) {
      // ---- London, 1901: golden street, calendar on the wall, gentlemen in top hats stroll by
      light = "golden"; focus = E.V(SX, 0, SZ);
      wallCard("cal", "1901", SX + 0.9, 1.9, SZ - 7.9, 0.9, (g) => calendar2D(g, "1901", "LONDON"));
      for (let i = 0; i < 4; i++) { const dir = i % 2 ? -1 : 1, ph = (t * 1.3 + i * 0.3) % 1;
        front("walker" + i, FOLK(i * 3 + (i % 2)), { x: SX - 1.6 + i * 1.1 + dir * (t - T(1) / 30) * 0.8, z: SZ - 4.5 - (i % 2) * 0.8, mode: "stroll", phase: ph, expr: "smile", seed: 30 + i, facing: dir, flip: dir < 0, res: 0.5 }); }
      cam = E.camFromKeys([{ f: T(1), pos: [SX - 0.4, 1.7, SZ + 1.0], look: [SX + 0.6, 1.8, SZ - 8], fov: 42 },
        { f: T(2), pos: [SX + 0.2, 1.65, SZ + 0.2], look: [SX + 0.9, 1.85, SZ - 8], fov: 41, ease: "lin" }], f);
      clouds();
    } else if (shot === 2) {
      // ---- a giant hall: crane down from the dome over the crowd to the empty stage
      crowd(false);
      cam = E.camFromKeys([{ f: T(2), pos: [HX + 1.5, 13, HZ + 14], look: [HX, 3, HZ - 6], fov: 46, roll: -2 },
        { f: T(3), pos: [HX + 0.6, 4.2, HZ + 10], look: [HX, 1.6, HZ - 1.2], fov: 44, roll: 0, ease: "out" }], f);
    } else if (shot === 3) {
      // ---- Sandow lines up the strongest men: they march on one by one, then flex together
      const arrive = (i) => T(3) + 12 + i * 22;
      LINE.forEach((x, i) => {
        const k = E.smooth(E.prog(f, arrive(i) - 20, arrive(i) + 14));
        if (k <= 0) return;
        const ready = f > T(3) + 140;
        front("s" + i, STRONG(i), { x: E.lerp(HX + 4.2, x, k), y: SY, z: HZ - 1.6 - (i % 2) * 0.25, mode: k < 1 ? "march" : "stand", phase: (t * 1.8 + i * 0.2) % 1,
          expr: ready ? (i % 2 ? "grin" : "stern") : k < 1 ? "smile" : "neutral", pose: k < 1 ? null : ready ? flexPose(i, t * 1.1) : "belly", seed: 10 + i, facing: k < 1 ? -1 : 0, flip: k < 1 });
      });
      const sk = E.prog(f, T(3), T(4));
      front("sandow", SANDOW, { x: HX - 0.6 + 1.2 * E.smooth(E.prog(f, T(3) + 20, T(3) + 120)), y: SY, z: HZ - 0.55, mode: sk > 0.1 && sk < 0.55 ? "stroll" : "stand", phase: (t * 1.6) % 1,
        expr: f > T(3) + 140 ? "laugh" : "grin", pose: f > T(3) + 140 ? "cheer" : sk > 0.55 ? "point" : null, seed: 7, facing: 1 });
      if (f > T(3) + 140 && f < T(3) + 152) fx("pop", HX, SY + 1.2, HZ - 1.4, 1.3, (f - T(3) - 140) / 12);
      crowd(f > T(3) + 140, 50);
      cam = E.camFromKeys([{ f: T(3), pos: [HX + 0.7, 1.7, HZ + 6.0], look: [HX + 0.5, 1.4, HZ - 1.4], fov: 42 },
        { f: T(3) + 130, pos: [HX + 0.1, 1.65, HZ + 7.0], look: [HX, 1.35, HZ - 1.4], fov: 42, ease: "smooth" },
        { f: T(4), pos: [HX + 0.1, 1.55, HZ + 6.3], look: [HX, 1.35, HZ - 1.4], fov: 41, roll: 1.5, ease: "lin" }], f,
        { kicks: [{ f: T(3) + 140, amp: 0.06 }] });
    } else if (shot === 4 || shot === 5 || shot === 6) {
      // ---- the inspection: Doyle with the magnifier, arm, chest, then he walks around the back
      const M = HX + 0.0, MZ0 = HZ - 1.3;
      if (shot === 4) {
        front("s0", STRONG(0), { x: M, y: SY, z: MZ0, expr: "grin", pose: "flex", seed: 10 });
        const sweep = E.smooth(E.prog(f, T(4) + 10, T(5) - 10));
        doyle({ x: M - 0.62, y: SY, z: MZ0 + 0.45, expr: "stern", rot: 0.9 - 0.5 * sweep, headTilt: 0.1, facing: 1 });
        cam = E.camFromKeys([{ f: T(4), pos: [M - 0.15, 1.95, MZ0 + 3.4], look: [M - 0.2, 1.75, MZ0], fov: 40 },
          { f: T(5), pos: [M - 0.1, 1.9, MZ0 + 3.0], look: [M - 0.15, 1.75, MZ0], fov: 39, ease: "lin" }], f);
      } else if (shot === 5) {
        const puff = E.back(E.prog(f, T(5) + 2, T(5) + 14), 2);
        front("s1", STRONG(1), { x: M, y: SY, z: MZ0, s: 1 + 0.08 * puff, expr: "grin", pose: "belly", seed: 11 });
        doyle({ x: M - 0.6, y: SY, z: MZ0 + 0.45, expr: f > T(5) + 18 ? "smile" : "stern", rot: 1.15, headTilt: -0.06, facing: 1 });
        cam = E.camFromKeys([{ f: T(5), pos: [M - 0.15, 1.75, MZ0 + 3.2], look: [M - 0.2, 1.55, MZ0], fov: 40, roll: -1 },
          { f: T(6), pos: [M - 0.1, 1.72, MZ0 + 2.9], look: [M - 0.15, 1.55, MZ0], fov: 39, roll: 1, ease: "lin" }], f, { kicks: [{ f: T(5) + 3, amp: 0.04 }] });
      } else {
        // Doyle strolls round behind; the strongman sweats; camera arcs to follow
        const k = E.smooth(E.prog(f, T(6), T(6) + 50)), a = -Math.PI * 0.75 + k * Math.PI * 1.25;
        const dx = M + Math.cos(a) * 0.55, dz = MZ0 + Math.sin(a) * -0.55;
        front("s1", STRONG(1), { x: M, y: SY, z: MZ0, expr: k > 0.4 ? "nervous" : "grin", pose: "belly", seed: 11,
          extra: k > 0.4 ? { key: "sw" + Math.round(t * 10), draw: (g) => sweat(g, 300, 300, t) } : null });
        doyle({ x: dx, y: SY, z: dz, mode: k < 1 ? "stroll" : "stand", phase: (t * 1.8) % 1, expr: k < 1 ? "stern" : "shock", rot: 0.6, facing: -1, flip: true });
        cam = E.camFromKeys([{ f: T(6), pos: [M - 0.2, 1.8, MZ0 + 3.4], look: [M, 1.45, MZ0], fov: 41 },
          { f: T(7), pos: [M + 1.9, 1.85, MZ0 + 2.8], look: [M, 1.45, MZ0 - 0.2], fov: 40, ease: "smooth" }], f);
      }
      crowd(false, 40);
    } else if (shot === 7 || shot === 8) {
      // ---- a body is like a house: big golden front door... then the shabby back wall falls down
      light = "golden"; focus = E.V(MX, 0, MZ);
      const FALL = T(8) + 70;
      const k = E.easeIn(E.prog(f, FALL, FALL + 14)), kr = E.easeIn(E.prog(f, FALL + 8, FALL + 22));
      this.house.back.rotation.x = -k * Math.PI / 2;
      this.house.roof.rotation.x = -kr * 0.42;
      const fallen = f >= FALL + 14;
      if (shot === 7) {
        doyle({ x: MX + 0.95, z: MZ + 4.2, expr: "grin", rot: 0.4, facing: -1, flip: true });
        cam = E.camFromKeys([{ f: T(7), pos: [MX + 0.6, 1.9, MZ + 12], look: [MX + 0.2, 2.2, MZ], fov: 42 },
          { f: T(8), pos: [MX + 0.55, 1.6, MZ + 7.6], look: [MX + 0.45, 1.6, MZ + 2], fov: 42, ease: "smooth" }], f);
      } else {
        // walk round to the side to see the back, wall slams down
        doyle({ x: MX + 2.4, z: MZ - 3.0, expr: fallen ? "shock" : "neutral", rot: 0.4, facing: -1, flip: true, headTilt: fallen ? -0.1 : 0 });
        cam = E.camFromKeys([{ f: T(8), pos: [MX + 0.5, 1.6, MZ + 7.4], look: [MX + 0.35, 1.6, MZ + 2], fov: 42 },
          { f: T(8) + 28, pos: [MX + 8.5, 2.3, MZ + 5.5], look: [MX + 1.0, 1.4, MZ], fov: 44, ease: "smooth" },
          { f: T(8) + 58, pos: [MX + 6.5, 2.2, MZ - 8.0], look: [MX + 1.2, 1.0, MZ - 2.6], fov: 46, ease: "smooth" },
          { f: T(9), pos: [MX + 6.2, 2.1, MZ - 7.6], look: [MX + 1.2, 1.0, MZ - 2.6], fov: 45, ease: "lin" }], f,
          { kicks: [{ f: FALL + 14, amp: 0.12 }, { f: FALL + 22, amp: 0.06 }] });
        if (f >= FALL + 12 && f < FALL + 34) E.card({ id: "dust", key: "du" + (f - FALL), res: 0.5, x: MX + 0.3, y: 0, z: MZ - 5.0, s: 2.4, blob: 0,
          draw: (p, g) => impact(g, (f - FALL - 12) / 22, 300, 900) });
      }
      clouds();
    } else if (shot === 9) {
      // ---- so train your back and legs too: modern gym, barbell squats, Doyle approves through the glass
      focus = E.V(GX, 0, GZ);
      const ph = ((f - T(9)) / 34) % 1, up = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2), liftY = -0.65 + 0.6 * up;
      front("bro", BRO, { x: GX + 0.1, z: GZ - 1.2, expr: up > 0.6 ? "grin" : "pained", pose: "lift", liftY, lean: (1 - up) * 0.06, seed: 8,
        extra: { key: "bb", draw: (g, h) => { if (!h[0] || !h[1]) return; const y = (h[0][1] + h[1][1]) / 2;
          g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = "#241726"; g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke();
          g.lineWidth = 9; g.strokeStyle = "#a9b0b8"; g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke();
          for (const s of [-1, 1]) { g.beginPath(); g.roundRect(300 + s * 215 - 16, y - 75, 32, 150, 8); g.fillStyle = "#2f3338"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke(); } } } });
      doyle({ x: GX + 0.85, z: GZ - 0.6, expr: "grin", rot: 0.2, facing: -1, flip: true });
      cam = E.camFromKeys([{ f: T(9), pos: [GX + 0.45, 1.5, GZ + 3.4], look: [GX + 0.4, 1.05, GZ - 1.0], fov: 41 },
        { f: T(10), pos: [GX + 0.4, 1.45, GZ + 3.0], look: [GX + 0.4, 1.05, GZ - 1.0], fov: 40, ease: "lin" }], f);
    } else if (shot === 10) {
      // ---- the winner gets a golden statue: confetti, crowd up
      const W = HX, WZ = HZ - 0.9, lift = E.back(E.prog(f, T(10) + 4, T(10) + 20), 1.6);
      front("win", STRONG(2), { x: W, y: SY, z: WZ, expr: "laugh", pose: "up", seed: 12 });
      statue("statue", W, SY + 1.55 + 0.25 * lift, WZ + 0.05, 0.6);
      LINE.forEach((x, i) => { if (i === 2) return; front("s" + i, STRONG(i), { x, y: SY, z: HZ - 1.8, expr: i % 2 ? "smile" : "nervous", pose: i % 2 ? "cheer" : null, seed: 10 + i, res: 0.6 }); });
      for (let i = 0; i < 2; i++) E.card({ id: "conf" + i, key: "cf" + i + Math.round((t - T(10) / 30) * 30), res: 0.6, x: W + (i ? 1.1 : -1.1), y: 1.6, z: WZ + 1.0, s: 1.6, blob: 0,
        draw: (p, g) => confetti(g, Math.max(0, t - T(10) / 30) * 0.9, i + 1) });
      crowd(true, 60);
      cam = E.camFromKeys([{ f: T(10), pos: [W + 0.3, 2.2, WZ + 6.0], look: [W, 2.15, WZ], fov: 42, roll: -1 },
        { f: T(11), pos: [W + 0.2, 2.3, WZ + 5.2], look: [W, 2.25, WZ], fov: 41, roll: 1, ease: "lin" }], f);
    } else {
      // ---- twist: hard cut + push-in with roll. "Of Sandow." Sandow pops in beside his own statue... "Even the prize was flexing": it winks
      const W = HX, WZ = HZ - 0.9;
      const pop = E.back(E.prog(f, T(11) + 4, T(11) + 14), 2.2);
      const wink = f > T(12) + 22;
      front("win", STRONG(2), { x: W + 0.05, y: SY, z: WZ - 0.5, expr: wink ? "shock" : "laugh", pose: "up", seed: 12 });
      statue("statue", W + 0.12, SY + 1.55, WZ - 0.45, 0.6, { blink: wink && f < T(12) + 40, expr: wink ? "laugh" : "grin" });
      if (pop > 0) front("sandow", SANDOW, { x: W - 0.3, y: SY, z: WZ + 0.25, s: pop, expr: "grin", pose: "flex", seed: 7, facing: 1 });
      if (wink && f < T(12) + 34) fx("tw", W + 0.05, SY + 2.0, WZ - 0.3, 0.7, (f - T(12) - 22) / 12);
      cam = E.camFromKeys([{ f: T(11), pos: [W - 0.1, 2.3, WZ + 4.6], look: [W - 0.05, 2.2, WZ - 0.4], fov: 40, roll: 0 },
        { f: END - 1, pos: [W - 0.02, 2.7, WZ + 3.0], look: [W - 0.02, 2.6, WZ - 0.4], fov: 37, roll: 4.5, ease: "in" }], f,
        { kicks: [{ f: T(11) + 4, amp: 0.06 }, { f: T(12) + 22, amp: 0.05 }] });
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    cam.kx = (cam.kx ?? 0); if (kicks.length) { const kk = kicks.reduce((a, k) => { const d = f - k.f; return d >= 0 && d < 8 ? a + k.amp * (1 - d / 8) * (d % 2 ? -1 : 1) : a; }, 0); cam.kx += kk; cam.ky = (cam.ky ?? 0) + kk * 0.6; }
    E.setCam(cam);
  },
};
