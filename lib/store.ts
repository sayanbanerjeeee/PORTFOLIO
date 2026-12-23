// Shared mutable state between DOM (GSAP/Lenis) and the WebGL stage.
export type SkyMode = 0 | 1 | 2; // day, sunset, night

export const store = {
  scroll: 0,
  vh: 1,
  vw: 1,
  intro: 0, // 0..1 preloader → hero fly-in
  loaded: false,
  stageReady: false,
  heroSky: { sunset: 0, night: 0 },
  sound: false,
  pointer: { x: 0, y: 0 },
};
