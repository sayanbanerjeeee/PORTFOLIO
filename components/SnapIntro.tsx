import gsap from "gsap";
import "./snap.css";

// The three rows are reach, thumb press, and release. Keep the wrist
// registered while changing frames, with the thumb press at screen center.
export function SnapIntro() {
  return (
    <div className="snap-stage" aria-hidden>
      <div className="snap-arm snap-left"><div /></div>
      <div className="snap-arm snap-right"><div /></div>
      <div className="snap-spark" />
      <canvas className="snap-dust" />
      <div className="snap-flash" />
    </div>
  );
}

export const impact = 2.18;

export function animateSnap(tl: gsap.core.Timeline) {
  const left = ".snap-left", right = ".snap-right";
  // Prepaint the sprite atlas and flash during WebGL initialization.
  gsap.set(".snap-stage", { opacity: .005, visibility: "visible" });
  tl.set(".snap-stage", { opacity: 1, visibility: "visible" })
    .fromTo(left, { xPercent: -61, yPercent: 42, rotation: -18 },
      { xPercent: 0, yPercent: 24, rotation: -12, duration: 1.05, ease: "power3.out" }, 0)
    .fromTo(right, { xPercent: 61, yPercent: -35, rotation: -22 },
      { xPercent: 0, yPercent: -1, rotation: -12, duration: 1.05, ease: "power3.out" }, 0.09)
    // Exchange heights as the fingertips pass each other.
    .to(left, { xPercent: 12, yPercent: -9, rotation: 9, duration: .56, ease: "power2.inOut" }, .93)
    .to(right, { xPercent: -11, yPercent: 28, rotation: 8, duration: .56, ease: "power2.inOut" }, .93)
    .to(left, { xPercent: -77, yPercent: -37, rotation: 17, duration: .65, ease: "power3.in" }, 1.49)
    .set(".snap-right div", { yPercent: -32.13 }, 1.58)
    .to(right, { xPercent: -18.4, yPercent: 2, rotation: -4, duration: .38, ease: "power3.out" }, 1.55)
    .fromTo(".snap-spark", { scale: 1, opacity: .005 }, { scale: 1, opacity: 1, duration: .35 }, 1.81)
    .set(".snap-right div", { yPercent: -65.73 }, impact)
    .to(right, { rotation: 8, yPercent: -8, duration: .11, ease: "power3.out" }, impact)
    .to(right, { xPercent: 71, yPercent: 25, rotation: -16, ease: "power3.in", duration: .48 }, impact + .09)
    .to(".snap-spark", { opacity: 0, scale: 3, duration: .22 }, impact)
    .to(".snap-flash", { opacity: .95, duration: .075 }, impact)
    .to(".snap-flash", { opacity: 0, duration: .56 }, impact + .075);
  // Draw all sparks in one transparent layer, with no layout work at impact.
  const canvas = document.querySelector<HTMLCanvasElement>(".snap-dust")!;
  const size = Math.min(960, window.innerWidth);
  canvas.width = size;
  canvas.height = Math.round(size * window.innerHeight / window.innerWidth);
  const ctx = canvas.getContext("2d")!;
  const unit = Math.min(size, canvas.height) / 100;
  ctx.fillStyle = "#ffffff02";
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff02";
  ctx.stroke();
  const pulse = { time: 0 };
  ctx.translate(size / 2, canvas.height / 2);
  tl.to(pulse, {
    time: 1.35, duration: 1.35, ease: "none",
    onUpdate() {
      ctx.clearRect(-size / 2, -canvas.height / 2, size, canvas.height);
      const progress = Math.min(1, pulse.time / .82);
      if (progress < 1) {
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = "#fff6c8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(size, canvas.height) * .65 * (1 - (1 - progress) ** 3), 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 54; i++) {
        const t = (pulse.time - (i % 4) * .016) / (.55 + (i % 9) * .09);
        if (t < 0 || t > 1) continue;
        const radius = (12 + (i * 37) % 56) * unit * (1 - (1 - t) ** 3);
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = i % 2 ? "#ffd172" : "#fffceb";
        ctx.beginPath();
        ctx.arc(Math.cos(i * 2.4) * radius, Math.sin(i * 2.4) * radius, unit * (.18 + i % 3 * .14), 0, Math.PI * 2);
        ctx.fill();
      }
    },
  }, impact);
  tl.set(".snap-stage", { visibility: "hidden", display: "none" }, impact + 1.38);
}
