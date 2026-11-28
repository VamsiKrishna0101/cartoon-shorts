// "Percy got a two dollar bonus." — Percy Spencer (Raytheon, 1945) noticed a candy bar melt in his pocket next to a radar
// magnetron, popped popcorn, exploded an egg in a coworker's face, and invented the microwave oven. Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud } from "../../toon.js";
import { sweat, board2D, cashFly, confetti, soundRings, chocolateBar2D, popcornBurst, bowl2D, egg2D, eggBlast, yolkFace,
  waterDance, microBeams, thermometer2D, heatWaves, calendar2D, bill2D } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const PERCY = { jacket: "#f4f4ee", pants: "#3a3f4a", boots: "#2a1d18", hat: "hair", hair: "#8a8580", skin: "#f1c9a5", buttons: "#9aa1aa" };
const MATE = { jacket: "#f4f4ee", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#5a3b2a", skin: "#ffe2c2", buttons: "#9aa1aa", moustache: "#5a3b2a" };
const BOSS = { jacket: "#2a2d40", pants: "#2a2d40", boots: "#1d1a18", hat: "tophat", skin: "#f1c9a5", buttons: "#e0b04a", moustache: "#d9d4cc", build: "stout" };
const FOLK = (i) => ({ jacket: ["#e2453c", "#3bceac", "#ffd23f", "#5e60ce", "#ff9f1c", "#2a9a50"][i % 6], pants: ["#3a3a42", "#3b5b9a"][i % 2], boots: "#2a1d18",
  hat: i % 3 === 1 ? "cap" : "hair", cap: "#2a2d33", hair: ["#2a1d18", "#c9a46a", "#5a3b2a", "#1d1a18"][i % 4], skin: ["#ffe2c2", "#c99067", "#f1c9a5", "#8a5a3a"][i % 4], buttons: "#f4efe2" });

// sets (far apart so they never meet)
const LX = 0, LZ = 0;       // radar lab, 1945
const PX = 90, PZ = 0;      // dance party room
const OX = -90, OZ = 0;     // company office
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };

export default {
  frames: 900,
  async build(E) {
    P = await (await fetch("./stories/microwave/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.grass(), 1400, 0.22);
    S.backdrop(E, root, { hill: "#8fb35a" });
    this.clouds = S.clouds(E, 8);
    // lab
    S.room(E, root, { x: LX, z: LZ, w: 12, d: 8, wall: "#dfe8e4", trim: "#5a6a72", art: "#9aa1aa" });
    this.radar = S.radarMachine(E, root, LX + 0.95, LZ - 2.2);
    S.labDesk(E, root, LX - 1.9, LZ - 2.9);
    this.eggTable = S.table(E, root, LX + 0.3, LZ - 1.3, { w: 0.7, d: 0.6, cloth: "#e8ecef" });
    // party room
    S.room(E, root, { x: PX, z: PZ, w: 12, d: 8, wall: "#5a4a8a", trim: "#ffd23f", glass: "#2a2d55", glow: "#1a1d40", art: "#ff5a5f" });
    // office
    S.room(E, root, { x: OX, z: OZ, w: 12, d: 8, wall: "#e9dcc0", trim: "#6a4a2e", art: "#2a9a50" });
    S.table(E, root, OX - 1.6, OZ - 2.6, { w: 2.0, d: 0.9, cloth: "#6a4a2e" });
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i], Te = (i) => Math.round(P.phrases[i].end * E.FPS);
    const TM = T(8) + Math.round(3.15 * E.FPS); // "like a crowd dancing..."
    const shot = f < T(1) ? 1 : f < T(4) ? 2 : f < T(6) ? 4 : f < T(8) ? 5 : f < TM ? 6 : f < T(9) ? 7 : f < T(10) ? 8 : 9;
    const front = (id, look, o) => {
      const bl = blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const wallCard = (id, key, x, y, z, s, draw) => E.card({ id, key, res: 0.6, x, y, z, s, yaw: 0, blob: 0, idle: false, draw: (p, g) => draw(g) });
    const hum = (k) => this.radar.setGlow(k);
    // the machine hums the whole time we are in the lab: rings off the horn
    const rings = (id = "rings") => E.card({ id, key: "r" + Math.round(t * 15), res: 0.5, x: LX + 1.15, y: 1.55, z: LZ - 1.75, s: 0.9, blob: 0, idle: false,
      draw: (p, g) => { soundRings(g, t * 1.3, 300, 500); } });
    let cam, light = "gym", focus = E.V(LX, 0, LZ);
    const flashAt = [T(1), T(4), T(6), T(8), TM, T(9), T(10)];
    hum(0.5 + 0.5 * Math.sin(t * 9));

    if (shot === 1) {
      // ---- hook: close on Percy by the glowing machine; the candy bar in his hand melts and drips. He stares, then grins.
      const melt = E.smooth(E.prog(f, 10, T(1) - 30));
      front("percy", PERCY, { x: LX + 0.1, z: LZ - 0.7, expr: melt < 0.35 ? "neutral" : melt < 0.95 ? "shock" : "grin", pose: "lift", liftY: -0.3, seed: 5,
        extra: { key: "cb" + Math.round(melt * 30) + Math.round(t * 4), draw: (g, h) => { if (h[0] && h[1]) chocolateBar2D(g, (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 20, 1.1, melt, t); } } });
      rings();
      cam = E.camFromKeys([{ f: 0, pos: [LX + 0.35, 1.55, LZ + 2.6], look: [LX + 0.35, 1.3, LZ - 1.4], fov: 40, roll: -1.5 },
        { f: T(1), pos: [LX + 0.3, 1.5, LZ + 1.9], look: [LX + 0.3, 1.3, LZ - 1.2], fov: 38, roll: 1, ease: "lin" }], f);
    } else if (shot === 2) {
      // ---- America, 1945: crane down past the calendar; Percy strolls to the radar set with a clipboard; then the pocket goo
      wallCard("cal", "1945", LX - 1.3, 1.25, LZ - 3.8, 1.0, (g) => calendar2D(g, "1945"));
      const arrive = T(2) + 20, walk = E.prog(f, T(1) + 6, arrive);
      const x = LX - 1.2 + 1.3 * E.smooth(walk);
      const goo = E.smooth(E.prog(f, T(3) + 20, Te(3) - 6)), look = f >= T(3) + 26;
      front("percy", PERCY, { x, z: LZ - 0.7, expr: look ? (goo > 0.7 ? "pained" : "shock") : "smile", mode: walk > 0 && walk < 1 ? "stroll" : "stand",
        phase: (t * 1.5) % 1, pose: walk >= 1 && !look ? "lift" : null, liftY: -0.3, seed: 5, facing: walk < 1 ? 1 : 0, headTilt: look ? 0.12 : 0,
        extra: { key: "pk" + Math.round(goo * 30) + Math.round(t * 4) + (walk >= 1), draw: (g, h) => {
          if (walk >= 1 && h[0] && !look) { g.save(); g.translate((h[0][0] + h[1][0]) / 2 - 60, (h[0][1] + h[1][1]) / 2 - 30); g.rotate(-0.12); g.fillStyle = "#b07a45"; g.strokeStyle = "#241726"; g.lineWidth = 6;
            g.beginPath(); g.roundRect(-55, -75, 110, 150, 10); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(-42, -60, 84, 120); g.restore(); }
          // chest pocket with the bar
          g.save(); g.fillStyle = "#e6e6de"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.roundRect(330, 470, 74, 70, 8); g.fill(); g.stroke(); g.restore();
          chocolateBar2D(g, 368, 468, 0.55, goo, t);
          if (goo > 0.3) { g.fillStyle = "#7a4424"; g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.roundRect(340, 535, 52, 30 + goo * 90, 20); g.fill(); g.stroke(); }
        } } });
      rings();
      cam = E.camFromKeys([{ f: T(1), pos: [LX - 0.3, 4.6, LZ + 6], look: [LX - 0.4, 1.6, LZ - 3.6], fov: 46 },
        { f: T(2), pos: [LX - 0.6, 1.6, LZ + 4.2], look: [LX - 0.6, 1.4, LZ - 2.5], fov: 44, ease: "out" },
        { f: T(3), pos: [LX + 0.35, 1.5, LZ + 3.6], look: [LX + 0.35, 1.2, LZ - 1.5], fov: 42, ease: "smooth" },
        { f: T(3) + 18, pos: [LX + 0.12, 1.35, LZ + 1.6], look: [LX + 0.12, 1.2, LZ - 0.7], fov: 40, ease: "out" },
        { f: T(4), pos: [LX + 0.12, 1.32, LZ + 1.35], look: [LX + 0.12, 1.15, LZ - 0.7], fov: 39, ease: "lin" }], f);
    } else if (shot === 4) {
      // ---- popcorn: he holds a bowl of kernels up to the machine; they burst all over the lab
      const pop = T(5) + 4, popped = f >= pop, tp = (f - pop) / E.FPS;
      front("percy", PERCY, { x: LX + 0.0, z: LZ - 0.7, expr: popped ? (tp < 0.4 ? "shock" : "laugh") : "grin", pose: popped && tp > 0.5 ? "cheer" : "lift", liftY: -0.3, seed: 5,
        extra: { key: "bw" + popped + (tp > 0.5), draw: (g, h) => { if (!(popped && tp > 0.5) && h[0] && h[1]) bowl2D(g, (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 10, 0.9, popped ? 0 : 1); } } });
      if (popped) E.card({ id: "corn", key: "pc" + f, res: 0.7, x: LX + 0.05, y: 0, z: LZ - 0.4, s: 1.6, blob: 0, idle: false,
        draw: (p, g) => popcornBurst(g, tp, 300, 640, 46, 1.1) });
      if (popped && f < pop + 10) fx("pop", LX + 0.05, 0.9, LZ - 0.5, 1.2, (f - pop) / 10);
      rings();
      cam = E.camFromKeys([{ f: T(4), pos: [LX + 0.3, 1.45, LZ + 3.0], look: [LX + 0.3, 1.15, LZ - 1.2], fov: 42, roll: -1 },
        { f: pop, pos: [LX + 0.25, 1.4, LZ + 2.7], look: [LX + 0.25, 1.1, LZ - 1.2], fov: 41, ease: "lin" },
        { f: T(6), pos: [LX + 0.2, 1.5, LZ + 2.9], look: [LX + 0.2, 1.25, LZ - 1.2], fov: 43, roll: 1, ease: "out" }], f, { kicks: [{ f: pop, amp: 0.08 }] });
    } else if (shot === 5) {
      // ---- the egg: on a little table by the machine, it trembles; the coworker leans in to look... BOOM, yolk on his face
      const boom = T(7) + 8, blown = f >= boom, tb = (f - boom) / E.FPS;
      const shake = E.prog(f, T(6) + 10, boom);
      const ty = this.eggTable.topY;
      if (!blown) E.card({ id: "egg", key: "eg" + Math.round(shake * 10) + Math.round(t * 15), res: 0.5, x: LX + 0.3, y: ty, z: LZ - 1.25, s: 0.32, blob: 0, idle: false,
        draw: (p, g) => egg2D(g, 300, 975, 2.2, shake, t) });
      if (blown && tb < 0.9) E.card({ id: "blast", key: "bl" + f, res: 0.6, x: LX + 0.3, y: ty - 0.5, z: LZ - 1.1, s: 1.1, blob: 0, idle: false,
        draw: (p, g) => eggBlast(g, tb, 300, 500, 1.2) });
      const lean = blown ? 0.06 * Math.exp(-tb * 3) : -0.16 * E.smooth(E.prog(f, T(7) - 30, boom));
      front("mate", MATE, { x: LX - 0.25, z: LZ - 1.0, expr: blown ? (tb < 0.25 ? "shock" : "dazed") : f > T(7) - 30 ? "nervous" : "smile", seed: 12, facing: blown ? 0 : 1, lean,
        extra: { key: "yk" + blown + Math.round(Math.max(0, tb) * 10), draw: (g) => { if (blown) yolkFace(g, 300, 250, 1.25, tb); } } });
      front("percy", PERCY, { x: LX + 0.6, z: LZ - 1.9, expr: blown ? (tb < 0.4 ? "shock" : "nervous") : "grin", pose: blown ? "belly" : "point", seed: 5, facing: -1, flip: true });
      if (blown && f < boom + 10) fx("boomfx", LX + 0.3, 0.6, LZ - 1.0, 1.4, (f - boom) / 10, "#ffe27a");
      rings();
      cam = E.camFromKeys([{ f: T(6), pos: [LX + 0.3, 1.4, LZ + 3.0], look: [LX + 0.3, 1.05, LZ - 1.2], fov: 42 },
        { f: boom, pos: [LX + 0.2, 1.35, LZ + 2.4], look: [LX + 0.15, 1.1, LZ - 1.1], fov: 41, ease: "in" },
        { f: T(8), pos: [LX + 0.1, 1.4, LZ + 1.9], look: [LX + 0.05, 1.3, LZ - 1.0], fov: 41, ease: "out" }], f, { kicks: [{ f: boom, amp: 0.14 }] });
    } else if (shot === 6) {
      // ---- you see: microwaves shake the water inside food (the drops in the soup dance faster and faster)
      const energy = E.smooth(E.prog(f, T(8) + 20, TM - 20));
      const ty = 0.86;
      E.card({ id: "soup", key: "sp" + f, res: 0.8, x: LX + 0.3, y: ty - 0.1, z: LZ - 1.25, s: 0.55, blob: 0, idle: false,
        draw: (p, g) => { if (f > T(8) + 10) microBeams(g, t, 0, 480, 2); waterDance(g, t, energy, 300, 700); } });
      cam = E.camFromKeys([{ f: T(8), pos: [LX + 0.3, 1.25, LZ + 1.15], look: [LX + 0.3, 1.05, LZ - 1.25], fov: 40, roll: -1 },
        { f: TM, pos: [LX + 0.3, 1.18, LZ + 0.8], look: [LX + 0.3, 1.02, LZ - 1.25], fov: 38, roll: 1, ease: "lin" }], f);
    } else if (shot === 7) {
      // ---- like a crowd dancing until the whole room gets hot: bouncing dancers, thermometer climbs, sweat, heat lines
      light = "golden"; focus = E.V(PX, 0, PZ);
      const heat = E.smooth(E.prog(f, TM, T(9) - 6));
      wallCard("thermo", "th" + Math.round(heat * 30), PX + 0.05, 1.75, PZ - 3.8, 0.9, (g) => thermometer2D(g, 300, 700, 1.4, 0.15 + 0.85 * heat));
      for (let i = 0; i < 5; i++) {
        const row = i < 3 ? 0 : 1, x = PX + (row ? -0.32 + (i - 3) * 0.64 : -0.6 + i * 0.6), z = PZ - 1.0 - row * 1.1;
        const beat = Math.abs(Math.sin(t * 7 + i * 1.3));
        front("dancer" + i, FOLK(i), { x, y: 0.12 * beat, z, expr: heat > 0.6 ? (i % 2 ? "pained" : "laugh") : i % 2 ? "grin" : "laugh", pose: (Math.floor(t * 3.5 + i) % 2) ? "cheer" : "up",
          seed: 20 + i, facing: i % 2 ? -1 : 1, flip: i % 2 === 1, lean: 0.12 * Math.sin(t * 7 + i * 1.3),
          extra: { key: "sw" + (heat > 0.3 ? Math.round(t * 10) : 0), draw: (g) => { if (heat > 0.3) sweat(g, 300, 230, t + i); } } });
      }
      if (heat > 0.2) E.card({ id: "heat", key: "hw" + Math.round(t * 15), res: 0.5, x: PX, y: 1.9, z: PZ - 0.8, s: 1.3, blob: 0, idle: false, draw: (p, g) => heatWaves(g, t, 300, 600, 5) });
      cam = E.camFromKeys([{ f: TM, pos: [PX + 0.05, 1.5, PZ + 4.0], look: [PX + 0.05, 1.2, PZ - 1.4], fov: 44, roll: -1 },
        { f: T(9), pos: [PX + 0.05, 1.45, PZ + 3.5], look: [PX + 0.05, 1.2, PZ - 1.4], fov: 42, roll: 1.5, ease: "lin" }], f);
    } else if (shot === 8) {
      // ---- the company made millions: the boss cheers in a storm of cash under a PROFIT board
      light = "day"; focus = E.V(OX, 0, OZ);
      wallCard("board", "pf", OX - 0.2, 1.05, OZ - 3.8, 1.4, (g) => board2D(g, ["PROFIT", "$$$$"], { col: "#2a9a50" }));
      const tc = (f - T(9)) / E.FPS;
      front("boss", BOSS, { x: OX - 0.1, z: OZ - 1.2, expr: "laugh", pose: "cheer", seed: 33, y: 0.05 * Math.abs(Math.sin(t * 8)),
        extra: { key: "cf" + Math.round(tc * 30), draw: (g) => { cashFly(g, tc + 0.2, 300, 300, 14); } } });
      E.card({ id: "conf", key: "cn" + f, res: 0.6, x: OX - 0.1, y: 0.4, z: OZ - 0.6, s: 1.4, blob: 0, idle: false, draw: (p, g) => confetti(g, tc * 0.8 + 0.1, 4) });
      cam = E.camFromKeys([{ f: T(9), pos: [OX - 0.1, 1.6, OZ + 3.4], look: [OX - 0.1, 1.45, OZ - 1.5], fov: 44 },
        { f: T(10), pos: [OX - 0.1, 1.55, OZ + 2.9], look: [OX - 0.1, 1.4, OZ - 1.5], fov: 43, ease: "lin" }], f);
    } else {
      // ---- twist: hard cut + push-in with roll. Percy holds up one tiny $2 bill; it flops limp on "bonus".
      light = "day"; focus = E.V(OX, 0, OZ);
      const show = T(10) + 14, flop = Te(10) - 12;
      const droop = E.smooth(E.prog(f, flop, flop + 8));
      const tc = (f - T(9)) / E.FPS;
      front("boss", BOSS, { x: OX - 0.8, z: OZ - 2.6, expr: "laugh", pose: "cheer", seed: 33, y: 0.05 * Math.abs(Math.sin(t * 8)),
        extra: { key: "cf" + Math.round(tc * 30), draw: (g) => { cashFly(g, (tc % 1.6) + 0.2, 300, 300, 10); } } });
      front("percy", PERCY, { x: OX + 0.15, z: OZ - 1.0, expr: f < show ? "smile" : f < flop ? "nervous" : "pained", pose: "lift", liftY: -0.3, seed: 5,
        extra: { key: "bill" + (f >= show) + Math.round(droop * 12), draw: (g, h) => { if (f >= show && h[0] && h[1]) bill2D(g, (h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 30, 1.0, "$2", droop); } } });
      cam = E.camFromKeys([{ f: T(10), pos: [OX + 0.1, 1.55, OZ + 2.6], look: [OX + 0.05, 1.4, OZ - 1.0], fov: 42, roll: 0 },
        { f: END - 1, pos: [OX + 0.15, 1.5, OZ + 1.1], look: [OX + 0.12, 1.42, OZ - 1.0], fov: 38, roll: 4.5, ease: "in" }], f,
        { kicks: [{ f: flop, amp: 0.08 }] });
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};
