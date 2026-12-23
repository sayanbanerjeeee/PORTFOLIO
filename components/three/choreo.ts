import type { Key, Vals } from "@/lib/timeline";

// Scroll choreography for the 3D layer.
// Screen units: x,y in half-viewport (-1..1, feet / base position), s = height as a fraction of viewport height.
// av avatar visible · rv rock · dv desk · lap laptop-in-lap · cv cards · gv grass laptop · wv wood desk
export const DEFAULTS: Vals = {
  // sky
  sunset: 0, night: 0, aurora: 0, haze: 0, hm: 0, drift: 0,
  // avatar
  av: 0, ax: 0, ay: -0.5, s: 0.45, ry: 0, rx: 0, rz: 0,
  // rock
  rv: 0, rkx: 0, rky: -0.5, rks: 0.45, rkr: -0.4,
  // laptop on lap
  lap: 0,
  // modern desk
  dv: 0, dch: 0, chairRoll: 0, flight: 0, orbit: 0, yaw: 0,
  // project cards
  cv: 0, crot: 0, cy: -0.24, cs: 1,
  // grass + big laptop
  gv: 0, gx: 0, gy: -0.9, gs: 1.1, grx: 0.75, lid: 0,
  // wood desk
  wv: 0, wx: 0, wy: -0.6, ws: 0.55, wry: 0.9, zoom: 0,
};

export const KEYS: Key[] = [
  // HERO: sitting on a boulder with a laptop, day sky that follows the Day/Sunset/Night switch
  { at: ["hero", 0], pose: "sitType", v: { av: 1, ax: -0.28, ay: -0.51, s: 0.5, ry: 0.73, rv: 1, rkx: -0.28, rky: -0.63, rks: 0.5, lap: 1, hm: 1, drift: 0 } },
  { at: ["hero", 0.1], pose: "sitType", v: { ax: -0.3, drift: 0.4, rkx: -0.3 } },
  { at: ["hero", 0.24], pose: "look", v: { ax: -0.74, ay: -0.32, s: 0.5, ry: 0.95, rv: 0, lap: 0, hm: 0, sunset: 1, drift: 1.4 } },
  { at: ["hero", 0.25], pose: "look", v: { rv: 0 } },
  { at: ["hero", 0.3], pose: "look", v: { ry: 1.1 } },
  // Plant both hands before moving the workstation, then push it out of frame.
  { at: ["hero", 0.38], pose: "push", v: { ax: -0.7, ay: -0.52, s: 0.54, ry: 1.96, dv: 1, drift: 2 } },
  { at: ["hero", 0.52], pose: "push", v: { ax: -0.08, drift: 3 } },
  { at: ["hero", 0.64], pose: "push", v: { ax: 1.45, drift: 3.6 } },
  { at: ["hero", 0.68], pose: "jump", v: { av: 0, dv: 0 } },
  // teleport into the testimonials scene while hidden
  { at: ["hero", 0.8], pose: "sitDesk", v: { ax: -0.56, ay: -0.61, s: 0.53, ry: 1.73, dch: 1, drift: 4.4, yaw: .21 } },
  { at: ["hero", 0.9], pose: "sitDesk", v: { av: 1, dv: 1, sunset: 0.6, orbit: .4 } },

  // Release the keyboard, press down on the armrests, then roll the chair
  // away as the feet take the load. Keep the workstation fixed in world space.
  { at: ["why", 0], pose: "sitDesk", v: { orbit: 1, yaw: .17, sunset: .3 } },
  { at: ["why", .3], pose: "sitDesk", v: { yaw: -.22, sunset: 0 } },
  { at: ["why", .44], pose: "sitDesk", v: { yaw: -.39 } },
  { at: ["why", .53], pose: "brace", v: { yaw: -.29, orbit: .75 } },
  { at: ["why", .62], pose: "rise", v: { chairRoll: .18, orbit: .34, ry: 1.51 } },
  { at: ["why", .73], pose: "stand", v: { chairRoll: .79, orbit: 0, yaw: 0, ry: .72 } },
  { at: ["why", .82], pose: "coil", v: { chairRoll: .95, ry: .54 } },
  { at: ["why", .91], pose: "launch", v: { chairRoll: 1, ry: .48 } },
  { at: ["why", 1], pose: "leap", v: { flight: .12, ry: .41 } },

  // The gap between the pinned sections is exactly one viewport. Travel
  // continuously across it and absorb the impact before stretching.
  { at: ["dev", 0], pose: "touchdown", v: { flight: 1, ax: 0, ay: -.84, ry: 0, s: .61 }, ease: "lin" },
  { at: ["dev", .065], pose: "land", v: { dv: 0 } },
  { at: ["dev", .17], pose: "stand" },
  { at: ["dev", .29], pose: "stretchPrep" },
  { at: ["dev", .39], pose: "stretch" },
  { at: ["dev", .46], pose: "stretch" },
  { at: ["dev", .58], pose: "rightStretch" },
  { at: ["dev", .65], pose: "rightStretch" },
  { at: ["dev", .74], pose: "stand" },
  { at: ["dev", 0.8], pose: "jump", v: { ay: -0.55 } },
  { at: ["dev", 1], pose: "fall", v: { ay: 0.45, rx: 0.72, s: 0.68, ax: 0.05 } },

  // WORK: giant avatar reaching through a ring of orbiting project cards
  { at: ["work", 0.06], pose: "reach", v: { ay: -1.26, s: 0.88, rx: 0, ry: 0.25, ax: 0 } },
  { at: ["work", 0.18], pose: "reach", v: { cv: 1, crot: 0 } },
  { at: ["work", 0.78], pose: "reach", v: { crot: 5.03, ay: -1.31 } },
  { at: ["work", 1], pose: "reach", v: { ay: -4.4, cy: 1.8, crot: 6.28 } },

  // BRAND: laptop on turf opens; camera dives into the screen
  { at: ["brand", 0], pose: "reach", v: { av: 0, cv: 0, gv: 1, gy: -0.85, gs: 1.35, grx: 0.95, lid: 0 } },
  { at: ["brand", 0.3], v: { gy: -0.8, grx: 0.85 } },
  { at: ["brand", 0.55], v: { lid: 1, grx: 0.5, gs: 1.45, gy: -0.85 } },
  { at: ["brand", 0.7], v: { grx: 0.25, gs: 1.45, gy: -1.05 } },
  { at: ["brand", 0.95], v: { gs: 7, gy: -3.6, grx: 0.0, aurora: 1 }, ease: "in" },
  { at: ["brand", 1], v: { gv: 0 } },

  // COMPANY: aurora, logo rows, then the long walk and the "Oops!" fall
  { at: ["company", 0.3], pose: "walk", v: { ax: 0.85, ay: -1.4, s: 0.42, ry: -0.5, rx: 0 } },
  { at: ["company", 0.42], pose: "walk", v: { av: 1, ay: -0.8 } },
  { at: ["company", 0.58], pose: "run", v: { ax: 0.2, ay: -0.3, ry: -1.3 } },
  { at: ["company", 0.72], pose: "fall", v: { ax: -0.62, ay: -0.92, rx: -1.25, ry: -1.4, s: 0.38 } },
  { at: ["company", 0.8], pose: "fall", v: { aurora: 1 } },
  { at: ["company", 1], pose: "look", v: { aurora: 0, night: 1, ax: -0.85, ay: -0.75, rx: 0, ry: 0.4, s: 0.5 } },

  // SERVICES: night → sunset → day clouds, sits on the boulder with a laptop
  { at: ["services", 0.18], pose: "look", v: { night: 0, sunset: 1 } },
  { at: ["services", 0.34], pose: "sitType", v: { sunset: 0, haze: 0.35, rv: 1, rkx: -0.78, rky: -0.65, rks: 0.55, ax: -0.78, ay: -0.55, s: 0.55, ry: 0.55, lap: 1 } },
  { at: ["services", 0.62], pose: "sitType", v: { haze: 0.55 } },
  { at: ["services", 0.78], pose: "jump", v: { lap: 0, ay: -0.2, ax: -0.5 } },
  { at: ["services", 0.95], pose: "tuck", v: { rv: 0, ax: -0.15, ay: -0.55 } },

  // CRAFT: types at a wooden desk, then the camera dives into the paper
  { at: ["craft", 0.05], pose: "sitDesk", v: { ax: -0.3, ay: -0.66, s: 0.58, ry: 2.47, wv: 1 } },
  { at: ["craft", 0.6], pose: "sitDesk", v: { ry: 2.6 } },
  { at: ["craft", 0.95], pose: "sitDesk", v: { zoom: 1 }, ease: "in" },
  { at: ["craft", 1], pose: "sitDesk", v: { av: 0, wv: 0, zoom: 0 } },

  // CONTACT: clear day sky behind the footer card
  { at: ["process", 0.9], v: { haze: 1 } },
  { at: ["contact", 0], v: { haze: 0, drift: 6 } },
];


// Fit the pinned scenes before interpolating so transitions inherit the
// same framing in both scroll directions.
export function sceneKeys(width: number, height: number): Key[] {
  const aspect = width / height;
  const stacked = aspect < 1;
  const reachScale = Math.min(.88, .52 + aspect * .34);
  return KEYS.map(key => {
    const [section, at] = key.at;
    const v = { ...key.v };
    if (!stacked && section === "hero" && at === .8) {
      v.s = Math.min(.53, .425 * aspect);
    }
    if (stacked) {
      if (section === "hero" && at === 0) {
        const scale = Math.min(height < 720 ? .36 : .42, aspect * .91);
        Object.assign(v, { s: scale, rks: scale, ay: -.255, rky: -.255 - scale * .24 });
      }
      if (section === "hero" && at === .8) {
        const scale = Math.min(.32, aspect * .71, height < 720 ? .26 : .32);
        Object.assign(v, { s: scale, ax: -.36 * scale / aspect, ay: height < 720 ? -.035 : -.09 });
      }
      if (section === "dev" && at === 0) v.s = .435;
      if (section === "services" && at === .34) {
        const scale = Math.min(.36, aspect * .53);
        Object.assign(v, { s: scale, rks: scale, ax: -.57, rkx: -.57, ay: -.35, rky: -.35 - scale * .24 });
      }
    }
    if (section === "work" && at === .06) {
      v.s = reachScale;
      v.ay = .53 - 2 * v.s;
    }
    if (section === "work" && at === .78) v.ay = .49 - 2 * reachScale;
    return { ...key, v };
  });
}
