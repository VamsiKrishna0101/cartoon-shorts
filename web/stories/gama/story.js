// "The floor." — The Great Gama (Ghulam Mohammad Baksh, c.1878-1960), the undefeated Indian wrestler.
// In 1902 he lifted a stone of about 1,200 kg (roughly a car's weight); it is kept at the Baroda Museum.
// Legend says his daily routine was about 5,000 squats (baithaks) and 3,000 push-ups (dands) (framed as legend).
// Challengers came from around the world (e.g. Zbyszko, Roller in London, 1910); he was never beaten.
// Tip: your body is a free gym: squats for legs, push-ups for chest, start with ten of each every day.
// Timed to phrases.json.
import * as THREE from "three";
import { bodyFront, fxBurst, fxCloud, fxStars } from "../../toon.js";
import { sweat, impact, confetti, speedLines, calendar2D, board2D, bill2D, weekBoard2D, sparkle2D, burpeeGuy, balanceScale2D,
  boulder2D, carSide2D } from "../../lib/props.js";
import * as S from "../../lib/sets.js";

// people
const GAMA = { jacket: "#c9472f", buttons: "#c9472f", pants: "#f4f1ea", boots: "#8a5a3a", hat: "hair", hair: "#1d1a18", skin: "#a8714a", moustache: "#1d1a18", build: "stout" };
const CH = [
  { jacket: "#3c8ad2", buttons: "#3c8ad2", pants: "#1f2a44", boots: "#2a1d18", hat: "hair", hair: "#d9b44a", skin: "#f5c9a0", moustache: "#d9b44a", build: "stout" },
  { jacket: "#2ab050", buttons: "#2ab050", pants: "#3c4a6a", boots: "#2a1d18", hat: "hair", hair: "#5a3b2a", skin: "#ecd0b6", build: "stout" },
  { jacket: "#7a5aa8", buttons: "#7a5aa8", pants: "#2a2d33", boots: "#2a1d18", hat: "hair", hair: "#e4e4e4", skin: "#c99067", moustache: "#e4e4e4", build: "stout" },
];
const BRO = { jacket: "#ff5a5f", pants: "#2a2d33", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c99067", buttons: "#ff5a5f" };
const KURTA = ["#f0f0e8", "#e8b23a", "#6f8fc4", "#d9704a", "#8fb36a", "#c7779a", "#f4e3b0"];
const folk = (i) => ({ jacket: KURTA[i % KURTA.length], buttons: KURTA[i % KURTA.length], pants: ["#f4f1ea", "#e8dcc0", "#d9c9a0"][i % 3], boots: "#7a4a2a",
  hat: i % 3 === 0 ? "cap" : "hair", cap: ["#e8b23a", "#f0f0e8", "#d9704a"][i % 3], hair: ["#1d1a18", "#2e2018", "#5a3b2a"][i % 3],
  skin: ["#a8714a", "#c99067", "#8a5a3a", "#b98058"][i % 4], moustache: i % 2 ? "#1d1a18" : undefined, build: i % 4 === 0 ? "stout" : "adult" });

// world: village akhara at the origin, modern living room far away
const GX = 90, GZ = 60, BZ = GZ - 1.6;
let P = null, F = null, END = 0;
const blinkAt = (f, seed) => { const per = 45 + ((seed * 37) % 40); return ((f + seed * 13) % per) < 4 ? 1 : 0; };
const BS = 1.25; // side-view card scale

export default {
  frames: 1000,
  async build(E) {
    P = await (await fetch("./stories/gama/phrases.json")).json();
    F = P.phrases.map((p) => Math.round(p.start * E.FPS));
    END = Math.round((P.duration + 0.8) * E.FPS);
    this.frames = END;
    const root = new THREE.Group(); E.scene.add(root);
    S.ground(E, root, E.PAINT.sand(), 1400, 0.22, "#f0d8b0");
    S.backdrop(E, root, { hill: "#a9b45a", mountain: "#a39ab8" });
    S.akhara(E, root, 0, 0, { size: 7 });
    const r = E.prng(31);
    const cols = ["#f3e6cc", "#f0d2b0", "#e8e0c8", "#f6dcc0"], roofs = ["#c4583a", "#a8743f", "#b5653a"];
    for (let i = 0; i < 7; i++) S.house(E, root, -18 + i * 6 + r() * 1.5, -12 - r() * 3, (r() - 0.5) * 0.3, 4.2, 3.6, 2.8, { wall: cols[i % 4], roof: roofs[i % 3] });
    for (let i = 0; i < 5; i++) S.house(E, root, -26 + (i % 2) * 52 + r() * 3, -2 + i * 4, Math.PI / 2 * (i % 2 ? -1 : 1), 4, 3.4, 2.6, { wall: cols[(i + 1) % 4], roof: roofs[i % 3] });
    for (let i = 0; i < 10; i++) S.palm(E, root, -22 + i * 4.6 + r() * 2, -7 - r() * 4, 5 + r() * 2.5, i + 2);
    for (let i = 0; i < 6; i++) S.palm(E, root, (i % 2 ? 1 : -1) * (9 + r() * 6), 6 + r() * 10, 5 + r() * 2, i + 20);
    this.folkSpots = [];
    for (let i = 0; i < 9; i++) this.folkSpots.push({ x: -3.2 + i * 0.8 + r() * 0.2, z: -4.3 - (i % 2) * 0.5 });
    // modern living room
    const rm = new THREE.Group(); rm.position.set(GX, 0, GZ); root.add(rm);
    S.room(E, rm, { w: 10, d: 8, wall: "#e4ecf2", trim: "#5a6a80", art: "#ffb020" });
    this.clouds = S.clouds(E, 8);
  },

  frame(E, f) {
    const t = f / E.FPS, T = (i) => F[i];
    const shot = f < T(1) ? 0 : f < T(3) ? 1 : f < T(4) ? 2 : f < T(6) ? 3 : f < T(8) ? 4 : f < T(9) ? 5 : 6;
    const clouds = () => this.clouds.forEach((c, i) => E.card({ id: "cloud" + i, key: "c" + i, res: 0.35, draw: (p) => fxCloud(p, c.seed), x: c.x, y: c.y, z: c.z, s: c.s, blob: 0, bright: 1.05 }));
    const front = (id, look, o) => {
      const bl = o.blink ?? blinkAt(f, o.seed ?? 3), ex = o.extra ?? null;
      const key = [id, o.expr, o.pose, o.mode, Math.round((o.phase ?? 0) * 24), bl, o.facing ?? 0, o.headTilt ?? 0, Math.round((o.liftY ?? 0) * 40), ex ? ex.key : ""].join("|");
      return E.card({ id, key, res: o.res ?? 1, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? 1, flip: o.flip, lean: o.lean, blob: o.blob, idle: o.idle,
        draw: (p, g) => { bodyFront(p, look, { expr: o.expr ?? "neutral", pose: o.pose ?? null, mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: bl, seed: o.seed ?? 3,
          facing: o.facing ?? 0, headTilt: o.headTilt ?? 0, liftY: o.liftY ?? 0 });
          if (ex) ex.draw(g, p.hands || []); } });
    };
    const side = (id, look, st, o = {}) => {
      const bl = blinkAt(f, o.seed ?? 5);
      const key = [id, st.a, st.b, Math.round(st.u * 40), o.expr, bl, o.sweat ? Math.round(t * 12) : 0, o.extraKey ?? ""].join("|");
      return E.card({ id, key, res: o.res ?? 0.9, x: o.x ?? 0, y: o.y ?? 0, z: o.z ?? 0, s: o.s ?? BS, flip: o.flip, blob: o.blob ?? 0.5,
        draw: (p, g) => { const r = burpeeGuy(g, look, { ...st, expr: o.expr, blink: bl, t, sweat: o.sweat }); if (o.extra) o.extra(g, r); } });
    };
    const fx = (id, x, y, z, s, k, col = "#fff3b0") => E.card({ id, key: id + Math.round(k * 12), res: 0.5, x, y, z, s, blob: 0, draw: (p) => fxBurst(p, k, col) });
    const flat2D = (id, key, x, y, z, s, draw, res = 0.6) => E.card({ id, key, res, x, y, z, s, blob: 0, idle: false, draw: (p, g) => draw(g) });
    const pop = (f0, d = 8) => { const k = E.prog(f, f0, f0 + d); return k < 1 ? 0.01 + k * 1.15 - 0.15 * Math.sin(k * Math.PI) : 1; };
    // rep helpers: squat cycle (stand <-> squat) and push-up cycle (plank <-> push)
    const squat = (ph) => { const u = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2); return { a: "stand", b: "squat", u }; };
    const pushup = (ph) => { const u = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2); return { a: "plank", b: "push", u }; };
    const villagers = (watchX, mood = "cheer") => this.folkSpots.forEach((s, i) => {
      const fc = Math.max(-1, Math.min(1, (watchX - s.x) / 3)), up = mood === "cheer" && Math.floor(t * 3 + i * 0.7) % 2;
      front("vf" + i, folk(i), { x: s.x, z: s.z, s: 0.85, res: 0.45, seed: 40 + i, facing: Math.round(fc * 2) / 2,
        expr: mood === "shock" ? "shock" : (i % 2 ? "laugh" : "smile"), pose: mood === "watch" ? (i % 3 ? null : "belly") : up ? "cheer" : "up" });
    });

    let cam, light = "day", focus = E.V(0, 0, 0);
    const flashAt = [T(1), T(6), T(9)];

    if (shot === 0) {
      // ---- hook: Gama grabs a boulder bigger than him and presses it overhead; a "1902" calendar; then the camera slides to a
      //      market balance: a car on one pan, the same boulder on the other, dead level ("as heavy as a car")
      const GRAB = 0, UP = 50, OVER = 64, SC = 88;
      const gx = -0.3;
      let pose = "lift", liftY = -0.35, expr = "stern";
      if (f < GRAB) { liftY = -0.35; expr = "stern"; }
      else if (f < UP) { liftY = E.lerp(-0.38, -0.22, E.smooth(E.prog(f, GRAB, UP))); expr = "pained"; }
      else if (f < OVER) { pose = "up"; expr = "pained"; }
      else { pose = "up"; expr = f < SC ? "grin" : "laugh"; }
      const rock = { key: "rk" + pose + Math.round(liftY * 20), draw: (g, h) => {
        if (h.length < 2 || !h[0] || !h[1]) { boulder2D(g, 300, 880, 1.0); return; }
        const mx = (h[0][0] + h[1][0]) / 2, my = Math.min(h[0][1], h[1][1]);
        boulder2D(g, mx, pose === "up" ? my - 160 : my - 20, 1.0, 0.04 * Math.sin(t * 9) * (f < OVER ? 1 : 0.3));
      } };
      front("gama", GAMA, { x: gx, z: 0, expr, pose, liftY, seed: 4, extra: rock, lean: f >= GRAB && f < OVER ? 0.02 * Math.sin(t * 20) : 0 });
      if (f >= UP && f < UP + 10) fx("upPop", gx, 2.2, 0.2, 1.1, (f - UP) / 10);
      if (f >= GRAB && f < OVER) E.card({ id: "sw0", key: "sw" + Math.round(t * 12), res: 0.5, x: gx + 0.2, y: 1.6, z: 0.15, s: 0.6, blob: 0, idle: false, draw: (p, g) => sweat(g, 300, 400, t) });
      flat2D("cal", "1902", -1.25, 1.05, -1.2, 0.55, (g) => calendar2D(g, "1902", ""));
      if (f >= SC) {
        const k = pop(SC, 10), wob = 0.25 * Math.sin((f - SC) * 0.5) * Math.exp(-(f - SC) / 14);
        flat2D("scale", "sc" + Math.round(k * 10) + "|" + Math.round(wob * 40), 1.45, 0, 0.3, 1.45 * k,
          (g) => balanceScale2D(g, wob, (gg, x, y) => carSide2D(gg, x, y - 4, 0.58), (gg, x, y) => boulder2D(gg, x, y - 58, 0.55)), 0.7);
      }
      villagers(gx, f < OVER ? "watch" : "cheer");
      cam = E.camFromKeys([{ f: 0, pos: [-0.3, 0.7, 3.4], look: [-0.3, 1.55, 0], fov: 44, roll: -3 },
        { f: SC - 4, pos: [-0.3, 0.8, 3.9], look: [-0.3, 1.5, 0], fov: 44, roll: -1, ease: "lin" },
        { f: SC + 10, from: SC - 4, pos: [1.35, 1.3, 5.6], look: [1.35, 1.25, 0], fov: 42, roll: 1, ease: "smooth" },
        { f: T(1), pos: [1.45, 1.3, 5.3], look: [1.45, 1.25, 0], fov: 42, roll: 0, ease: "lin" }], f, { kicks: [{ f: UP, amp: 0.05 }] });
      focus = E.V(0.3, 0, 0);
      clouds();
    } else if (shot === 1) {
      // ---- "India." wide from high over the village; crane down to "The Great Gama" flexing, villagers cheering, sparkles
      const FL = T(2);
      front("gama", GAMA, { x: 0, z: 0, expr: f < FL ? "smile" : "grin", pose: f < FL ? null : "flex", seed: 4 });
      if (f >= FL) for (let i = 0; i < 4; i++) { const a = i * 1.6 + t * 1.2;
        flat2D("spk" + i, "k" + (f % 16), Math.cos(a) * 0.7, 1.3 + Math.sin(a * 1.3) * 0.5, 0.2, 0.35, (g) => sparkle2D(g, 300, 500, 2.2, t + i), 0.4); }
      if (f >= FL && f < FL + 10) fx("flexPop", 0, 1.4, 0.2, 1.4, (f - FL) / 10);
      flat2D("sign", "india", 1.3, 0, 2.2, 1.5, (g) => { g.fillStyle = "#6b4429"; g.fillRect(150, 600, 26, 380); g.fillRect(424, 600, 26, 380); calendar2D(g, "INDIA", ""); });
      villagers(0, f < FL ? "watch" : "cheer");
      cam = E.camFromKeys([{ f: T(1), pos: [4.5, 7.5, 16], look: [0, 0.6, 0], fov: 44, roll: 2 },
        { f: FL + 6, from: T(1) + 2, pos: [0.15, 1.35, 4.3], look: [0.1, 1.2, 0], fov: 42, roll: 0, ease: "smooth" },
        { f: T(3), pos: [0.05, 1.3, 3.9], look: [0.05, 1.2, 0], fov: 42, roll: -1, ease: "lin" }], f);
      clouds();
    } else if (shot === 2) {
      // ---- legend: 5,000 squats, then 3,000 push-ups; a counter board spins up; sweat flies
      const SW = T(3) + 80, PU = SW + 12;
      let st, expr = "stern";
      if (f < SW) { const ph = (f - T(3)) / E.lerp(18, 9, E.prog(f, T(3), SW)); st = squat(ph); expr = ph > 3 ? "grin" : "stern"; }
      else if (f < PU) { const k = E.smooth(E.prog(f, SW, PU)); st = { a: k < 0.5 ? "stand" : "hands", b: k < 0.5 ? "hands" : "plank", u: (k * 2) % 1 }; }
      else { st = pushup((f - PU) / 9); expr = "grin"; }
      side("gside", GAMA, st, { x: f < SW ? -0.15 : E.lerp(-0.15, 0.15, E.smooth(E.prog(f, SW, PU))), z: 0, seed: 4, expr, sweat: true });
      const n = f < SW ? Math.round(E.lerp(1, 5000, Math.pow(E.prog(f, T(3) + 6, SW - 6), 1.6))) : Math.round(E.lerp(1, 3000, Math.pow(E.prog(f, PU, T(4) - 8), 1.6)));
      const lab = f < SW ? "SQUATS" : "PUSH-UPS";
      flat2D("board", "b" + lab + n, 0.62, 1.15, -1.0, 0.55, (g) => board2D(g, [lab, String(n)]), 0.6);
      villagers(0, "watch");
      cam = E.camFromKeys([{ f: T(3), pos: [0.15, 1.05, 4.2], look: [0.15, 1.0, 0], fov: 42, roll: 1 },
        { f: SW, pos: [0.15, 1.0, 3.9], look: [0.15, 0.95, 0], fov: 42, roll: -1, ease: "lin" },
        { f: T(4), from: SW, pos: [0.1, 0.85, 3.8], look: [0.1, 0.8, 0], fov: 42, roll: 1, ease: "smooth" }], f);
      clouds();
    } else if (shot === 3) {
      // ---- challengers march in from all over; "not one ever beat him": they topple one by one, stars; Gama flexes
      const gx = -0.55, NB = T(5);
      front("gama", GAMA, { x: gx, z: 0.1, seed: 4, expr: f < NB ? "stern" : "grin", pose: f < NB ? "flex" : Math.floor((f - NB) / 10) % 2 ? "cheer" : "flex" });
      CH.forEach((look, i) => {
        const tx = 0.05 + i * 0.55, tz = -0.35 + i * 0.3, arrive = T(4) + 40 + i * 14;
        const k = E.prog(f, T(4) + i * 14, arrive), x = E.lerp(3.6 + i * 0.6, tx, k);
        const fall = NB + 8 + i * 12, down = f >= fall;
        front("ch" + i, look, { x, z: tz, s: 1.02, seed: 20 + i, flip: true, mode: down ? "fall" : k < 1 ? "march" : "stand", phase: t * 2 + i * 0.3,
          expr: down ? "dazed" : f > NB ? "shock" : "stern", pose: down || k < 1 ? null : "point", facing: down ? 0 : -1, blob: 0.5 });
        if (f >= fall && f < fall + 18) flat2D("dust" + i, "d" + (f - fall), x, 0.02, tz + 0.25, 1.2, (g) => impact(g, (f - fall) / 18, 300, 950), 0.5);
        if (f >= fall + 4) E.card({ id: "st" + i, key: "st" + ((f + i * 5) % 12), res: 0.5, x, y: 0.2, z: tz + 0.25, s: 0.7, blob: 0, draw: (p) => fxStars(p, ((f + i * 5) % 24) / 24) });
      });
      villagers(0.3, f < NB + 30 ? "watch" : "cheer");
      if (f >= NB + 40) flat2D("conf", "cf" + (f % 30), gx, 1.0, 0.3, 1.3, (g) => confetti(g, (f - NB - 40) / 30, 4), 0.5);
      cam = E.camFromKeys([{ f: T(4), pos: [0.6, 1.5, 6.4], look: [0.6, 1.0, 0], fov: 42, roll: -1 },
        { f: NB, pos: [0.4, 1.45, 6.0], look: [0.4, 1.0, 0], fov: 42, roll: 0, ease: "lin" },
        { f: T(6), pos: [0.3, 1.4, 5.6], look: [0.3, 1.0, 0], fov: 42, roll: 1, ease: "lin" }], f,
        { kicks: [0, 1, 2].map((i) => ({ f: NB + 8 + i * 12, amp: 0.04 })) });
      clouds();
    } else if (shot === 4) {
      // ---- modern living room: "your body is a free gym" (FREE tag pops over him), "you carry everywhere" (he strolls, the tag
      //      bobbing along), then squats (legs glow) and push-ups (chest)
      light = "gym"; focus = E.V(GX, 0, BZ);
      const WALK = T(6) + 62, SQ = T(7), PU = T(7) + 36, PU1 = PU + 10;
      if (f < SQ) {
        const k = E.prog(f, WALK, SQ - 4), bx = E.lerp(GX - 0.3, GX + 0.3, k), walking = f >= WALK && k < 1;
        front("bro", BRO, { x: bx, z: BZ, seed: 8, expr: f < T(6) + 20 ? "smile" : "grin", mode: walking ? "march" : "stand", phase: t * 2,
          pose: walking ? null : f > T(6) + 20 ? "flex" : null, facing: walking ? 1 : 0 });
        const tk = pop(T(6) + 20, 10);
        if (f >= T(6) + 20) flat2D("tag", "tag" + Math.round(tk * 10), bx, 1.62 + 0.04 * Math.sin(t * 5), BZ + 0.05, 0.6 * tk, (g) => bill2D(g, 300, 500, 2.4, "$0", 0), 0.5);
      } else {
        let st, ext = "";
        if (f < PU) st = squat((f - SQ) / 16);
        else if (f < PU1) { const k = E.prog(f, PU, PU1); st = { a: "stand", b: "plank", u: E.smooth(k) }; }
        else st = pushup((f - PU1) / 14);
        side("bside", BRO, st, { x: f < PU ? GX - 0.1 : GX + 0.05, z: BZ, seed: 8, expr: "grin", extraKey: f < PU ? "L" : "C",
          extra: (g, r) => { const q = f < PU ? r.hip : r.chest; for (let i = 0; i < 2; i++) sparkleAt(g, q[0] + (i ? 50 : -40), q[1] - 40 - i * 30, t + i); } });
      }
      cam = E.camFromKeys([{ f: T(6), pos: [GX, 1.35, BZ + 4.2], look: [GX, 1.25, BZ], fov: 42, roll: 1 },
        { f: SQ, pos: [GX, 1.3, BZ + 3.9], look: [GX, 1.2, BZ], fov: 42, roll: -1, ease: "lin" },
        { f: SQ + 12, from: SQ, pos: [GX + 0.1, 1.0, BZ + 3.8], look: [GX + 0.1, 0.9, BZ], fov: 42, roll: 0, ease: "smooth" },
        { f: T(8), pos: [GX + 0.1, 0.95, BZ + 3.5], look: [GX + 0.1, 0.85, BZ], fov: 42, roll: 1, ease: "lin" }], f);
    } else if (shot === 5) {
      // ---- "start with ten of each, every day": rep counter climbs to 10, week board ticks fill every day
      light = "gym"; focus = E.V(GX, 0, BZ);
      const ph = (f - T(8)) / 7.5, reps = Math.min(10, Math.floor(ph) + (ph % 1 > 0.5 ? 1 : 0));
      side("bside", BRO, ph < 10 ? squat(ph) : { a: "stand", b: "stand", u: 0 }, { x: GX - 0.25, z: BZ, seed: 8, expr: reps >= 10 ? "grin" : "stern", sweat: true });
      flat2D("reps", "r" + reps, GX - 0.62, 1.55, BZ - 0.9, 0.42, (g) => board2D(g, ["REPS", String(reps)], { col: reps >= 10 ? "#2a9a50" : "#e2453c" }), 0.5);
      flat2D("week", "w" + Math.round(E.prog(f, T(8) + 20, T(9) - 6) * 70), GX + 0.5, 1.45, BZ - 0.9, 0.5, (g) => weekBoard2D(g, 7 * E.prog(f, T(8) + 20, T(9) - 6), []), 0.5);
      cam = E.camFromKeys([{ f: T(8), pos: [GX, 1.3, BZ + 4.3], look: [GX, 1.2, BZ], fov: 42, roll: -1 },
        { f: T(9), pos: [GX, 1.25, BZ + 4.0], look: [GX, 1.15, BZ], fov: 42, roll: 1, ease: "lin" }], f);
    } else {
      // ---- twist (hard cut, golden): "Gama's fancy gym equipment?" he presents ta-da under sparkles; "The floor." hard cut +
      //      push-in with roll: he drops to push-ups on the bare dirt, the floor itself sparkles
      light = "golden";
      const FL = T(10);
      if (f < FL) {
        front("gama", GAMA, { x: 0, z: 0, seed: 4, expr: "grin", pose: f < T(9) + 12 ? null : "up" });
        for (let i = 0; i < 5; i++) { const a = i * 1.25 + t * 1.5;
          flat2D("spk" + i, "k" + (f % 16), Math.cos(a) * 0.75, 1.5 + Math.sin(a * 1.2) * 0.6, 0.2, 0.35, (g) => sparkle2D(g, 300, 500, 2.2, t + i), 0.4); }
        cam = E.camFromKeys([{ f: T(9), pos: [0, 1.0, 4.6], look: [0, 1.35, 0], fov: 42, roll: -2 },
          { f: FL, pos: [0, 1.05, 4.0], look: [0, 1.3, 0], fov: 42, roll: 0, ease: "lin" }], f);
      } else {
        side("gside", GAMA, pushup((f - FL) / 14), { x: -0.05, z: 0, seed: 4, expr: "grin" });
        for (let i = 0; i < 4; i++) flat2D("fl" + i, "f" + (f % 16), -0.55 + i * 0.4, 0.02, 0.35, 0.32, (g) => sparkle2D(g, 300, 900, 2.2, t + i * 0.7), 0.4);
        if (f < FL + 10) fx("floorPop", 0.1, 0.3, 0.4, 1.2, (f - FL) / 10);
        cam = E.camFromKeys([{ f: FL, pos: [0.2, 1.1, 3.6], look: [0.15, 0.55, 0], fov: 42, roll: -2 },
          { f: END - 1, pos: [0.25, 0.8, 3.0], look: [0.2, 0.5, 0], fov: 40, roll: 6, ease: "out" }], f, { kicks: [{ f: FL, amp: 0.06 }] });
      }
      villagers(0, "cheer");
      clouds();
    }

    for (const c of flashAt) if (f >= c && f < c + 6) E.post.flash.value = 1 - (f - c) / 6;
    E.applyLight(light, focus);
    E.setCam(cam);
  },
};

// a small twinkle drawn inside a character card (design units)
function sparkleAt(g, x, y, t) { sparkle2D(g, x, y, 0.8, t); }
