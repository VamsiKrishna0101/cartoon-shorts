// "We pay monthly." — the Russian girya (kettlebell) began as a market counterweight for weighing crops (1700s);
// workers and circus strongmen swung and tossed them; the swing is a hip snap. Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxCloud, fxBurst } from "../../toon.js";
import { sweat, burpeeGuy, board2D, wallet, impact, kettlebell2D, grainSack2D, balanceScale2D, swingCycle, cashFly, groceryBag } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const BRO = { jacket: "#2f6fd6", pants: "#2a2d33", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: "#c99067", buttons: "#2f6fd6" };
const SELLER = { jacket: "#8a3a3a", pants: "#3a3a42", boots: "#2a1d18", hat: "cap", cap: "#4a3426", skin: "#f1c9a5", buttons: "#d9b44a", moustache: "#4a3426", build: "stout" };
const BUYER = { jacket: "#5a4a7a", pants: "#3a3a42", boots: "#2a1d18", hat: "bonnet", hair: "#c9a46a", skin: "#ffe2c2", buttons: "#d9b44a" };
const WORKER = (i) => ({ jacket: ["#7a6a4a", "#3a5a6a"][i], pants: "#3a3a42", boots: "#2a1d18", hat: "cap", cap: ["#3e3a36", "#5a4030"][i],
  skin: ["#ecd0b6", "#c99067"][i], buttons: "#3e3a36", moustache: i ? "#2a201a" : undefined, build: "stout" });
const STRONG = { jacket: "#d8323a", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#1d1a18", skin: "#f1c9a5", buttons: "#e0b04a", moustache: "#1d1a18", build: "stout" };
const FOLK = (i) => ({ jacket: ["#5a4a7a", "#8a3a3a", "#3a5a6a", "#7a6a4a", "#2a9a50", "#e0b04a"][i % 6], pants: "#3a3a42", boots: "#2a1d18", hat: i % 2 ? "bonnet" : "hair",
  hair: ["#2a1d18", "#c9a46a", "#5a3b2a", "#1d1a18"][i % 4], skin: ["#ffe2c2", "#c99067", "#f1c9a5", "#ecd0b6"][i % 4], buttons: "#d9b44a" });
const DRIVER = { jacket: "#ffd23f", pants: "#3b5b9a", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", skin: "#ffe2c2", buttons: "#d9a92a" };

// sets (far apart so they never meet)
const GX = 90, GZ = 0;     // modern gym
const MX = -90, MZ = 0;    // Russian market, 1700s
const CX = 0, CZ = 90;     // circus ring
const KX = 60, KZ = 60;    // street with a car
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };

export default {
  frames: 900,
  async build(E) {
    P = await (await fetch("./stories/kettlebell/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root, { hill: "#8fb35a" });
    this.clouds = S.clouds(E, 8);
    const gy = new THREE.Group(); gy.position.set(GX, 0, GZ); root.add(gy);
    S.gym(E, gy, { accent: "#e2453c" });
    S.market(E, root, { x: MX, z: MZ });
    this.ring = S.circusRing(E, root, { x: CX, z: CZ });
    S.cityStreet(E, root, { x: KX, z: KZ });
    this.car = S.car(E, root, KX, KZ - 1.2, { col: "#3bceac" });
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i], Te = (i) => Math.round(P.phrases[i].end * E.FPS);
    const shot = f < T(1) ? 1 : f < T(5) && f >= T(1) ? (f < T(4) ? 2 : 5) : f < T(6) ? 6 : f < T(7) ? 7 : f < T(9) ? 8 : f < T(10) ? 9 : 10;
    const clouds = () => this.clouds.forEach((c, i) => E.card({ id: "cloud" + i, key: "c" + i, res: 0.35, draw: (p) => fxCloud(p, c.seed), x: c.x, y: c.y, z: c.z, s: c.s, blob: 0, bright: 1.05 }));
    const front = (id, look, o) => {
      const bl = blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    // kettlebells in both hands (front view)
    const kbHands = (k, s = 0.5, which = [0, 1]) => ({ key: "kb" + k + which.join(), draw: (g, h) => which.forEach((i) => { if (h[i]) kettlebell2D(g, h[i][0], h[i][1] - 20, s); }) });
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const board = (lines, x = GX - 1.2) => E.card({ id: "board", key: "bd" + lines.join(), res: 0.6, x, y: 1.0, z: GZ - 5.75, s: 1.5, yaw: 0, blob: 0, idle: false, draw: (p, g) => board2D(g, lines, { col: "#2a9a50" }) });
    const swingY = (ph) => 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
    let cam, light = "day", focus = E.V(0, 0, 0);
    const flashAt = [T(1), T(4), T(5), T(6), T(7), T(9), T(10)];

    if (shot === 1) {
      // ---- hook: gym bro swings kettlebells next to an old market scale; he drops one on the pan -> it weighs the grain sack level
      light = "gym"; focus = E.V(GX, 0, GZ);
      const drop = 54, dropped = f >= drop;
      const tilt = dropped ? -Math.exp(-(f - drop) / 6) * Math.cos((f - drop) * 0.55) : -1;
      E.card({ id: "scale", key: "sc" + Math.round(tilt * 40) + dropped, res: 0.7, x: GX + 0.5, z: GZ + 0.5, s: 0.75, blob: 0.4,
        draw: (p, g) => balanceScale2D(g, tilt, dropped ? (g2, x, y) => kettlebell2D(g2, x, y - 150, 0.55) : null, (g2, x, y) => grainSack2D(g2, x, y, 0.8)) });
      const ly = dropped ? -0.35 : -0.35 + 0.6 * swingY(t / 0.9);
      front("bro", BRO, { x: GX - 0.38, z: GZ + 0.2, expr: dropped ? (f < drop + 14 ? "shock" : "grin") : "stern", pose: "lift", liftY: ly, seed: 8,
        extra: kbHands(dropped ? 0 : Math.round(ly * 20), 0.5, dropped ? [0] : [0, 1]) });
      cam = E.camFromKeys([{ f: 0, pos: [GX + 0.0, 1.35, GZ + 4.6], look: [GX + 0.05, 1.05, GZ], fov: 42, roll: -1.5 },
        { f: drop, pos: [GX + 0.1, 1.3, GZ + 4.2], look: [GX + 0.1, 1.0, GZ], fov: 41, roll: 0.5, ease: "lin" },
        { f: drop + 8, pos: [GX + 0.14, 1.25, GZ + 4.0], look: [GX + 0.14, 1.0, GZ], fov: 41, ease: "out" }], f, { kicks: [{ f: drop, amp: 0.08 }] });
      if (dropped && f < drop + 12) fx("pop", GX + 0.25, 1.2, GZ + 0.7, 1.2, (f - drop) / 12);
    } else if (shot === 2) {
      // ---- the market, 1700s: crane down, the seller weighs a sack with an iron weight, then workers start showing off
      light = "day"; focus = E.V(MX, 0, MZ);
      // scale + seller
      const place = T(2) + 40, placed = f >= place;
      const tilt = placed ? -Math.exp(-(f - place) / 7) * Math.cos((f - place) * 0.5) : -1;
      E.card({ id: "scale", key: "sc" + Math.round(tilt * 40) + placed, res: 0.7, x: MX + 0.4, z: MZ - 0.6, s: 0.8, blob: 0.4,
        draw: (p, g) => balanceScale2D(g, tilt, placed ? (g2, x, y) => kettlebell2D(g2, x, y - 150, 0.6) : null, (g2, x, y) => grainSack2D(g2, x, y, 0.8)) });
      const lifting = f >= T(2) && !placed;
      front("seller", SELLER, { x: MX - 0.42, z: MZ - 1.0, expr: placed ? (f > place + 30 ? "grin" : "smile") : lifting ? "pained" : "smile",
        pose: placed ? "point" : "lift", liftY: lifting ? 0.25 * E.smooth(E.prog(f, T(2), T(2) + 20)) : 0, seed: 7, facing: 1,
        extra: placed ? null : kbHands(lifting ? Math.round(f / 3) : 0, 0.55, [1]) });
      const happy = f > place + 30;
      front("buyer", BUYER, { x: MX + 0.95, z: MZ - 1.8, expr: happy ? "laugh" : "neutral", pose: happy ? "cheer" : null, seed: 21, facing: -1, flip: true });
      if (f >= place + 30 && f < place + 42) fx("pop", MX + 0.4, 1.4, MZ - 0.5, 1.1, (f - place - 30) / 12, "#bff2c8");
      // workers at the red stall: idle, then swinging to show off
      const go = f >= T(3);
      for (let i = 0; i < 2; i++) {
        const ly = go ? -0.35 + 0.65 * swingY((f - T(3)) / 22 + i * 0.5) : -0.35;
        front("wk" + i, WORKER(i), { x: MX - 4.05 + i * 0.9, z: MZ - 1.6, expr: go ? (i ? "grin" : "laugh") : "neutral", pose: "lift", liftY: ly, seed: 30 + i,
          extra: kbHands(Math.round(ly * 20), 0.5) });
      }
      for (let i = 0; i < 3; i++) {
        const dir = i % 2 ? -1 : 1, x = MX + dir * (-3 + ((t * 0.9 + i * 2.1) % 6));
        front("folk" + i, FOLK(i + 2), { x, z: MZ - 5 - i * 0.7, mode: "stroll", phase: (t * 1.4 + i * 0.3) % 1, seed: 40 + i, facing: dir, flip: dir < 0 });
      }
      cam = E.camFromKeys([{ f: T(1), pos: [MX + 1.2, 13, MZ + 12], look: [MX, 9, MZ - 14], fov: 46 },
        { f: T(2), pos: [MX + 0.2, 1.5, MZ + 4.6], look: [MX + 0.15, 1.15, MZ - 0.9], fov: 42, ease: "out" },
        { f: T(3), from: T(3) - 6, pos: [MX + 0.0, 1.45, MZ + 3.9], look: [MX + 0.1, 1.1, MZ - 0.9], fov: 41, ease: "lin" },
        { f: T(3) + 16, pos: [MX - 3.6, 1.45, MZ + 3.2], look: [MX - 3.6, 1.15, MZ - 1.6], fov: 42 },
        { f: T(4), pos: [MX - 3.55, 1.35, MZ + 2.8], look: [MX - 3.6, 1.1, MZ - 1.6], fov: 42, ease: "lin" }], f);
      clouds();
    } else if (shot === 5) {
      // ---- circus strongman tosses a kettlebell for a cheering crowd
      light = "golden"; focus = E.V(CX, 0, CZ);
      const ry = this.ring.ringY, per = 38, k = ((f - T(4) - 6) / per), ph = k - Math.floor(k), air = k >= 0;
      const kbY = ry + 2.05 + (air ? 1.5 * Math.sin(Math.PI * ph) : 0);
      front("strong", STRONG, { x: CX, y: ry, z: CZ, expr: air && ph > 0.15 && ph < 0.85 ? "grin" : "stern", pose: "up", seed: 9, s: 1.05 });
      E.card({ id: "tossKb", key: "tk" + Math.round(ph * 16), res: 0.5, x: CX + 0.02, y: kbY - 0.9, z: CZ + 0.05, s: 0.8, blob: 0, idle: false,
        draw: (p, g) => kettlebell2D(g, 300, 520, 1.7, air ? ph * Math.PI * 2 : 0) });
      for (let i = 0; i < 4; i++) {
        const sd = i % 2 ? 1 : -1, jump = 0.06 * Math.abs(Math.sin(t * 9 + i));
        front("crowd" + i, FOLK(i), { x: CX + sd * (0.95 + (i > 1 ? 0.35 : 0)), y: ry + jump, z: CZ - 0.6 - (i > 1 ? 0.9 : 0), expr: i % 2 ? "laugh" : "shock",
          pose: "cheer", seed: 50 + i, facing: -sd, flip: sd > 0 });
      }
      cam = E.camFromKeys([{ f: T(4), pos: [CX + 0.2, 1.7, CZ + 5.6], look: [CX + 0.05, 2.1, CZ], fov: 44, roll: -1 },
        { f: T(5), pos: [CX + 0.1, 1.8, CZ + 5.0], look: [CX, 2.25, CZ], fov: 43, roll: 1.5, ease: "lin" }], f);
    } else if (shot === 6) {
      // ---- now we pay a gym to lift them
      light = "gym"; focus = E.V(GX, 0, GZ);
      board(["MEMBERSHIP", "$49"], GX - 0.9);
      const ly = -0.3 + 0.4 * swingY((f - T(5)) / 34);
      front("bro", BRO, { x: GX - 0.05, z: GZ + 0.2, expr: "pained", pose: "lift", liftY: ly, seed: 8,
        extra: { key: "kbs" + Math.round(ly * 20) + Math.round(t * 10), draw: (g, h) => { h.forEach((q) => kettlebell2D(g, q[0], q[1] - 20, 0.5)); sweat(g, 300, 200, t); } } });
      cam = E.camFromKeys([{ f: T(5), pos: [GX - 0.5, 1.5, GZ + 5.0], look: [GX - 0.5, 1.6, GZ - 5], fov: 42 },
        { f: T(5) + 18, pos: [GX - 0.1, 1.35, GZ + 4.6], look: [GX - 0.05, 1.05, GZ], fov: 42, ease: "out" },
        { f: T(6), pos: [GX - 0.05, 1.3, GZ + 4.1], look: [GX - 0.05, 1.0, GZ], fov: 41, ease: "lin" }], f);
    } else if (shot === 7) {
      // ---- the analogy: hands full of groceries, he bumps the car door shut with his hip
      light = "golden"; focus = E.V(KX, 0, KZ);
      const bump = Te(6) - 14, k = E.prog(f, bump, bump + 4), door = 1 - E.easeIn(k);
      this.car.setDoor(door);
      const walk = E.prog(f, T(6), bump - 8), shove = Math.sin(Math.PI * E.prog(f, bump - 6, bump + 8));
      const x = KX + 1.15 - 0.75 * walk - 0.3 * shove;
      front("driver", DRIVER, { x, z: KZ + 0.55, expr: f > bump + 8 ? "grin" : f > bump - 6 ? "stern" : "smile", pose: null, mode: walk < 1 ? "stroll" : "stand",
        phase: (t * 1.6) % 1, lean: -0.18 * shove, seed: 11, facing: -1, flip: true,
        extra: { key: "gb", draw: (g, h) => h.forEach((q, i) => groceryBag(g, q[0], q[1] - 40, 0.7, i)) } });
      if (f >= bump + 3 && f < bump + 20) E.card({ id: "imp", key: "im" + (f - bump), res: 0.5, x: KX - 0.1, y: 0.2, z: KZ + 0.4, s: 1.0, blob: 0,
        draw: (p, g) => impact(g, (f - bump - 3) / 17, 300, 700) });
      cam = E.camFromKeys([{ f: T(6), pos: [KX + 0.6, 1.45, KZ + 4.9], look: [KX + 0.4, 1.0, KZ], fov: 42 },
        { f: bump, pos: [KX + 0.35, 1.25, KZ + 4.2], look: [KX + 0.25, 0.85, KZ], fov: 41, ease: "lin" },
        { f: T(7), pos: [KX + 0.3, 1.2, KZ + 4.0], look: [KX + 0.2, 0.8, KZ], fov: 41, ease: "lin" }], f, { kicks: [{ f: bump + 3, amp: 0.09 }] });
      clouds();
    } else if (shot === 8) {
      // ---- side view swing: the hips snap, the arms just hold on
      light = "gym"; focus = E.V(GX, 0, GZ);
      const st = swingCycle((f - T(7) + 4) / 26), snap = st.a === "hinge" && st.u > 0.1 && st.u < 0.7;
      const arms = f >= T(8);
      E.card({ id: "swinger", key: ["sw", st.a, Math.round(st.u * 40), blinkAt(f, 8), snap ? Math.round(t * 15) : 0, arms].join("|"), res: 0.9, x: GX - 0.25, z: GZ + 0.2, s: 1.25, blob: 0.5,
        draw: (p, g) => {
          const r = burpeeGuy(g, BRO, { ...st, expr: arms ? "grin" : "stern", blink: blinkAt(f, 8), t });
          const v = [r.hand[0] - r.shoulder[0], r.hand[1] - r.shoulder[1]];
          kettlebell2D(g, r.hand[0], r.hand[1], 0.62, Math.atan2(-v[0], v[1]));
          if (snap) { g.strokeStyle = "#241726"; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.lineWidth = 9; g.beginPath(); g.moveTo(r.hip[0] - 150, r.hip[1] - 30 + i * 30); g.lineTo(r.hip[0] - 70, r.hip[1] - 30 + i * 30); g.stroke(); } }
        } });
      cam = arms
        ? E.camFromKeys([{ f: T(8), pos: [GX + 0.05, 1.45, GZ + 4.0], look: [GX + 0.05, 1.15, GZ], fov: 40 },
          { f: T(9), pos: [GX + 0.1, 1.5, GZ + 3.6], look: [GX + 0.1, 1.2, GZ], fov: 39, ease: "lin" }], f)
        : E.camFromKeys([{ f: T(7), pos: [GX + 0.1, 1.0, GZ + 4.4], look: [GX + 0.05, 0.95, GZ], fov: 41 },
          { f: T(8), pos: [GX + 0.0, 0.95, GZ + 3.7], look: [GX - 0.05, 0.9, GZ], fov: 40, ease: "lin" }], f);
    } else if (shot === 9) {
      // ---- the market guys, strong for free: flexing, laughing, kettlebells at their feet
      light = "day"; focus = E.V(MX, 0, MZ);
      for (let i = 0; i < 2; i++) {
        const x = MX - 4.05 + i * 0.9;
        front("wk" + i, WORKER(i), { x, z: MZ - 1.6, expr: "laugh", pose: "flex", seed: 30 + i, y: 0.03 * Math.abs(Math.sin(t * 8 + i)) });
        E.card({ id: "kbF" + i, key: "kbf", res: 0.4, x: x + (i ? 0.35 : -0.35), z: MZ - 1.4, s: 0.35, blob: 0.15, idle: false, draw: (p, g) => kettlebell2D(g, 300, 640, 1.6) });
      }
      front("seller", SELLER, { x: MX - 3.6, z: MZ - 2.8, expr: "grin", pose: "flex", seed: 7 });
      cam = E.camFromKeys([{ f: T(9), pos: [MX - 3.55, 1.5, MZ + 3.4], look: [MX - 3.6, 1.25, MZ - 1.6], fov: 42 },
        { f: T(10), pos: [MX - 3.6, 1.45, MZ + 2.9], look: [MX - 3.6, 1.25, MZ - 1.6], fov: 41, ease: "lin" }], f);
      clouds();
    } else {
      // ---- twist: hard cut + push-in with roll. We pay monthly: the wallet opens and the cash flies out on "monthly".
      light = "gym"; focus = E.V(GX, 0, GZ);
      board(["MEMBERSHIP", "$49 / MO"], GX - 0.6);
      const pay = T(10) + 14, tt = Math.max(0, (f - pay) / E.FPS);
      front("bro", BRO, { x: GX, z: GZ + 0.2, expr: f < pay ? "nervous" : f < pay + 10 ? "shock" : "pained", pose: "lift", liftY: -0.45, seed: 8,
        extra: { key: "w" + Math.round(tt * 30), draw: (g, h) => { if (h[0] && h[1]) { const x = (h[0][0] + h[1][0]) / 2, y = (h[0][1] + h[1][1]) / 2;
          g.save(); g.translate(x, y); g.scale(0.7, 0.7); g.translate(-x, -y); wallet(g, tt, x, y); g.restore(); cashFly(g, tt, x, y - 40, 7); } } } });
      cam = E.camFromKeys([{ f: T(10), pos: [GX + 0.05, 1.5, GZ + 3.8], look: [GX, 1.3, GZ], fov: 41, roll: 0 },
        { f: END - 1, pos: [GX + 0.1, 1.45, GZ + 2.6], look: [GX + 0.05, 1.3, GZ], fov: 38, roll: 4.5, ease: "in" }], f,
        { kicks: [{ f: pay, amp: 0.1 }] });
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};
