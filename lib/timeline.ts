// Scroll keyframe engine. Each keyframe is anchored to a section (by id) and a
// progress value through that section's pinned range. Values carry forward, so a
// keyframe only lists what changes. Between keyframes values follow a monotone
// cubic spline: speed carries through keyframes instead of stopping at each one,
// and nothing overshoots. A key with an explicit ease uses that curve instead.

export type Vals = Record<string, number>;
export type Key = { at: [string, number]; pose?: string; v?: Vals; ease?: "io" | "lin" | "out" | "in" };
type Resolved = { y: number; pose: string; v: Vals; ease: Key["ease"]; m: Vals };

const easeFns = {
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  lin: (t: number) => t,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  in: (t: number) => t * t * t,
};

export class Timeline {
  private resolved: Resolved[] = [];
  constructor(private keys: Key[], private defaults: Vals, private defaultPose = "stand") {}

  measure() {
    const vh = window.innerHeight;
    let v: Vals = { ...this.defaults };
    let pose = this.defaultPose;
    this.resolved = this.keys.map((k) => {
      const el = document.getElementById(k.at[0]);
      let y = 0;
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        const range = Math.max(1, el.offsetHeight - vh);
        y = top + k.at[1] * range;
      }
      v = { ...v, ...(k.v || {}) };
      pose = k.pose ?? pose;
      return { y, pose, v, ease: k.ease, m: {} };
    });
    this.resolved.sort((a, b) => a.y - b.y);
    // tangents (Fritsch-Butland): zero at plateaus and turning points, so there is no overshoot
    const r = this.resolved;
    for (let j = 0; j < r.length; j++) {
      for (const key in r[j].v) {
        if (j === 0 || j === r.length - 1) { r[j].m[key] = 0; continue; }
        const h0 = Math.max(1, r[j].y - r[j - 1].y);
        const h1 = Math.max(1, r[j + 1].y - r[j].y);
        const d0 = (r[j].v[key] - (r[j - 1].v[key] ?? r[j].v[key])) / h0;
        const d1 = ((r[j + 1].v[key] ?? r[j].v[key]) - r[j].v[key]) / h1;
        r[j].m[key] = d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
      }
    }
  }

  sample(scroll: number): { v: Vals; poseA: string; poseB: string; t: number } {
    const r = this.resolved;
    if (!r.length) return { v: { ...this.defaults }, poseA: this.defaultPose, poseB: this.defaultPose, t: 0 };
    if (scroll <= r[0].y) return { v: { ...r[0].v }, poseA: r[0].pose, poseB: r[0].pose, t: 0 };
    const last = r[r.length - 1];
    if (scroll >= last.y) return { v: { ...last.v }, poseA: last.pose, poseB: last.pose, t: 0 };
    let i = 0;
    while (i < r.length - 1 && r[i + 1].y < scroll) i++;
    const a = r[i];
    const b = r[i + 1];
    const h = Math.max(1, b.y - a.y);
    const u = Math.min(1, Math.max(0, (scroll - a.y) / h));
    const v: Vals = {};
    if (b.ease) {
      const t = easeFns[b.ease](u);
      for (const k in b.v) v[k] = (a.v[k] ?? b.v[k]) + (b.v[k] - (a.v[k] ?? b.v[k])) * t;
    } else {
      // cubic Hermite with the precomputed tangents
      const u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      for (const k in b.v) {
        const v0 = a.v[k] ?? b.v[k];
        v[k] = h00 * v0 + h10 * h * (a.m[k] ?? 0) + h01 * b.v[k] + h11 * h * (b.m[k] ?? 0);
      }
    }
    // pose blends stay gentle (smoothstep) so limbs do not snap
    const t = b.ease ? easeFns[b.ease](u) : u * u * (3 - 2 * u);
    return { v, poseA: a.pose, poseB: b.pose, t };
  }
}
