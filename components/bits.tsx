"use client";
import { useEffect, useRef, type CSSProperties } from "react";

export function Chars({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((c, i) => (
        <span className="ch" key={i}>{c}</span>
      ))}
    </>
  );
}

export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((l) => (
        <span className="mask" key={l}><span>{l}</span></span>
      ))}
    </>
  );
}

// Hand-drawn arrow pointing up-left (or right when flipped).
export function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 40" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" style={flip ? { transform: "scaleX(-1) rotate(-25deg)" } : undefined}>
      <path d="M56 30 C40 34 20 30 10 8" />
      <path d="M4 14 L10 7 L17 12" />
    </svg>
  );
}

// Placeholder monogram mark. Replace with your own logo SVG.
export function Logo({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 32 32" fill="currentColor" aria-hidden>
      <path d="M6 4h14a6 6 0 0 1 0 12H12a2 2 0 0 0 0 4h14v8H12A10 10 0 0 1 12 8h-6z" />
      <circle cx="8" cy="25" r="4" />
    </svg>
  );
}

// Round cursor that inverts what it passes over and swells on anything clickable.
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const el = ref.current!;
    const dot = el.firstElementChild as HTMLElement;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
      const t = e.target as Element | null;
      const hot = t?.closest?.("a, button, [data-hover]");
      dot.classList.toggle("hot", !!hot);
    };
    const leave = () => (el.style.opacity = "0");
    const down = () => dot.classList.add("down");
    const up = () => dot.classList.remove("down");
    const loop = () => {
      raf = requestAnimationFrame(loop);
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };
    loop();
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  return (
    <div ref={ref} className="cursor" aria-hidden>
      <span />
    </div>
  );
}
