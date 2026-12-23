import * as THREE from "three";

// Procedural sky: perspective cloud layer, day / sunset / night palettes,
// stars and an aurora. Everything is computed in one fullscreen shader.
const frag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform float uReveal;   // preloader: flat gradient -> clouds
uniform float uSunset;
uniform float uNight;
uniform float uAurora;
uniform float uDrift;    // scroll-driven cloud travel
uniform float uHaze;     // white haze over everything
uniform vec2 uPointer;
uniform sampler2D uSkyDay;
uniform sampler2D uSkySun;
uniform float uTexOn;    // 0 until the photo panoramas have loaded
#define TRAIL 24
uniform vec4 uTrail[TRAIL]; // xy position (sky space), z age 0..1, w strength
uniform vec2 uTrailV[TRAIL]; // velocity
varying vec2 vUv;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  vec2 u = f*f*(3.0-2.0*f);
  return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8,-0.6,0.6,0.8);
  for(int i=0;i<6;i++){ v += a*noise(p); p = r*p*2.03 + 7.1; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = vUv;
  float aspect = uRes.x/uRes.y;
  vec2 p = vec2((uv.x-0.5)*aspect, uv.y);
  p += uPointer*0.012;

  // watery glass: the pointer stirs the sky like a finger through water
  vec2 disp = vec2(0.0);
  for(int i=0;i<TRAIL;i++){
    vec4 tp = uTrail[i];
    if(tp.w <= 0.0) continue;
    vec2 d = p - tp.xy;
    float r = 0.085 + tp.z*0.12;              // ripples spread as they age
    float f = exp(-dot(d,d)/(r*r)) * (1.0-tp.z)*(1.0-tp.z) * tp.w;
    disp += uTrailV[i]*f*7.0;                // drag along the stroke
    disp += vec2(-d.y, d.x)*f*7.5;           // swirl
    disp += d*f*sin(length(d)*70.0 - tp.z*14.0)*0.6; // ring wobble
  }
  p += disp;

  // palettes
  vec3 topDay = vec3(0.47,0.62,0.83), botDay = vec3(0.86,0.88,0.91);
  vec3 topSun = vec3(0.36,0.42,0.60), botSun = vec3(0.93,0.80,0.66);
  vec3 topNgt = vec3(0.02,0.05,0.12), botNgt = vec3(0.02,0.08,0.18);
  vec3 top = mix(mix(topDay, topSun, uSunset), topNgt, uNight);
  vec3 bot = mix(mix(botDay, botSun, uSunset), botNgt, uNight);
  float g = smoothstep(0.0, 1.0, uv.y);
  vec3 col = mix(bot, top, g);

  // sun glow (sunset sits bottom right)
  vec2 sunPos = vec2(0.42*aspect, 0.22);
  float sd = length(p - sunPos);
  vec3 sunCol = mix(vec3(1.0,0.97,0.92), vec3(1.0,0.93,0.82), uSunset);
  col += sunCol * (0.55*exp(-sd*3.2)) * (1.0-uNight) * (0.35 + 0.65*uSunset);

  float cloud = 0.0;
  if(uTexOn < 0.999){
    // cloud layer: gentle perspective so clouds fill the whole sky and stretch near the horizon
    float horizon = -0.25;
    float h = uv.y - horizon;
    vec2 cp = vec2(p.x / (0.55 + h*0.6), 1.6/(h + 0.35));
    cp *= 1.35;
    cp.y += uDrift + uTime*0.012;
    cp.x += uTime*0.008;
    vec2 warp = vec2(fbm(cp*0.7 + 3.0), fbm(cp*0.7 - 5.0));
    float d = fbm(cp*1.1 + warp*1.4);
    float cover = mix(0.335, 0.38, uSunset);
    cloud = smoothstep(cover, cover+0.2, d);
    float cdepth = smoothstep(cover, cover+0.42, d);
    cloud *= mix(0.55, 1.0, smoothstep(0.05, 0.45, uv.y));
    cloud *= uReveal * (1.0 - uAurora);

    vec3 cLitDay = vec3(1.0), cShDay = vec3(0.70,0.75,0.86);
    vec3 cLitSun = vec3(1.0,0.66,0.55), cShSun = vec3(0.42,0.43,0.58);
    vec3 cLitNgt = vec3(0.20,0.24,0.30), cShNgt = vec3(0.07,0.09,0.13);
    vec3 cLit = mix(mix(cLitDay,cLitSun,uSunset), cLitNgt, uNight);
    vec3 cSh  = mix(mix(cShDay,cShSun,uSunset), cShNgt, uNight);
    // light from the sun side: cloud edges toward sun are lit
    float lightDir = fbm(cp*1.25 + warp*1.6 + vec2(0.06, -0.08));
    float lit = clamp(0.5 + (d - lightDir)*6.0, 0.0, 1.0);
    vec3 cCol = mix(cSh, cLit, mix(lit, 1.0 - cdepth*0.6, 0.45));
    col = mix(col, cCol, cloud*0.92);
  }

  // photographic sky (CC0 panoramas): pans with scroll, swirls with the pointer
  if(uTexOn > 0.001){
    float fly = 1.0 - uReveal;
    vec2 q = vec2(p.x, uv.y);
    q = (q - vec2(0.0, 0.45)) / (1.0 + fly*0.6) + vec2(0.0, 0.45); // fly-in: start zoomed out
    vec2 tuv = vec2(0.37 + q.x*0.12 + uDrift*0.012 + uTime*0.0012 + uPointer.x*0.004, 0.08 + q.y*0.8);
    tuv.y = clamp(tuv.y, 0.002, 0.998);
    vec3 dayC = texture2D(uSkyDay, tuv).rgb;
    vec3 sunC = texture2D(uSkySun, tuv + vec2(0.18, 0.0)).rgb;
    // sunset: the cropped sunset pano is grey-violet; warm it toward the reference's peach clouds
    sunC = mix(sunC, sunC*vec3(1.18,0.92,0.86) + vec3(0.06,0.02,0.0), 0.7);
    // Sample a second, slower bank of clouds for parallax and sunlit edges.
    vec2 farUV = vec2(tuv.x * .73 + .23 - uTime * .00045, tuv.y * .78 + .11);
    float veil = smoothstep(.61, .94, texture2D(uSkyDay, farUV).g);
    dayC = mix(dayC, vec3(.96,.98,1.), veil * .21);
    float glow = exp(-3.4 * sd);
    sunC += vec3(.18,.078,.022) * (veil * .55 + glow);
    vec3 photo = mix(dayC, sunC, uSunset);
    float lum = dot(dayC, vec3(0.299,0.587,0.114));
    vec3 nightC = mix(vec3(0.015,0.04,0.10), vec3(0.16,0.19,0.26), smoothstep(0.55, 0.95, lum)) ;
    photo = mix(photo, nightC, uNight);
    photo = mix(mix(bot, top, g), photo, smoothstep(0.0, 1.0, uReveal*1.3));
    col = mix(col, photo, uTexOn);
    cloud = mix(cloud, smoothstep(0.6, 0.95, lum), uTexOn);
  }

  // Two moving curtains. The narrow lower rim fades into a broad teal glow.
  if (uAurora > .001) {
    float x = p.x / max(.7, aspect) + .5;
    float y = p.y;
    float t = uTime * .075;
    vec3 polar = mix(vec3(.009,.026,.095), vec3(.016,.096,.168), smoothstep(.06,.67,y));
    polar += vec3(.022,.028,.09) * exp(-8.0*abs(y-.57));
    for (int i=0; i<2; i++) {
      float k = float(i);
      float phase = x*6.2 + t + k*3.4;
      float fold = x + .033*sin(phase*2.0) + .026*sin(phase*3.1-t) + .048*(y-.55);
      float edge = .52 - .275*k + .068*sin(phase) + .048*sin(phase*2.2)
                 + .14*(noise(vec2(fold*6.0+t,k+3.0))-.5) + .17*smoothstep(.66,1.0,x)*(1.0-k);
      float dy = y-edge;
      float beam = .36 + .48*noise(vec2(fold*28.0-t, k+t*.4))
                         + .16*noise(vec2(fold*112.0+t,k));
      float strength = .36 + .64*noise(vec2(x*5.0-t*.7, k*4.0));
      float ribbon = exp(-abs(dy)*(dy < 0.0 ? 22.0 : 6.0));
      float haze = exp(-abs(dy)*7.0);
      float light = (ribbon*beam*.85 + haze*.23)*strength*(1.0-.45*k);
      polar += mix(vec3(.0,.92,.49), vec3(.02,.42,.55), smoothstep(.015,.19,dy))
             * light * (1.0-smoothstep(.73,1.0,y));
    }
    col = mix(col, polar, uAurora);
  }
  float night = max(uNight, uAurora);
  if (night > .001) {
    // Pixel-sized stars with independent brightness and twinkle.
    vec2 grid = uv * vec2(aspect,1.0) * 29.0;
    vec2 cell = floor(grid);
    float seed = hash(cell);
    vec2 center = .15 + .7*vec2(hash(cell+11.1),hash(cell+51.7));
    float d = length(fract(grid)-center) * uRes.y/29.0;
    float star = (1.0-smoothstep(.08,.7+1.1*hash(cell+2.3),d))*step(.68,seed);
    star *= .7+.23*sin(uTime*(.4+seed)+seed*141.0);
    col += vec3(1.0,.96,.9)*star*night*smoothstep(.12,.55,uv.y);
  }

  col = mix(col, vec3(0.96,0.97,0.98), uHaze);
  // subtle film grain
  col += (hash(uv*uRes + uTime) - 0.5)*0.018;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createSky(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uReveal: { value: 0 },
    uSunset: { value: 0 },
    uNight: { value: 0 },
    uAurora: { value: 0 },
    uDrift: { value: 0 },
    uHaze: { value: 0 },
    uPointer: { value: new THREE.Vector2() },
    uSkyDay: { value: null as THREE.Texture | null },
    uSkySun: { value: null as THREE.Texture | null },
    uTexOn: { value: 0 },
    uTrail: { value: Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, 1, 0)) },
    uTrailV: { value: Array.from({ length: 24 }, () => new THREE.Vector2()) },
  };

  // photo panoramas; the procedural sky shows until both have loaded
  const loader = new THREE.TextureLoader();
  let loaded = 0;
  const prep = (t: THREE.Texture) => {
    t.colorSpace = THREE.NoColorSpace; // the shader works in display (sRGB) values
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    if (++loaded === 2) texFade = true;
  };
  let texFade = false;
  uniforms.uSkyDay.value = loader.load("/textures/sky-day.jpg", prep);
  uniforms.uSkySun.value = loader.load("/textures/sky-sunset.jpg", prep);

  // pointer trail for the watery distortion (sky space: x scaled by aspect, y 0..1 from bottom)
  const mouse = { x: 0, y: 0, px: 0, py: 0, has: false, moved: 0 };
  let head = 0;
  let lastDrop = 0;
  const onMove = (e: PointerEvent) => {
    const aspect = window.innerWidth / window.innerHeight;
    mouse.x = (e.clientX / window.innerWidth - 0.5) * aspect;
    mouse.y = 1 - e.clientY / window.innerHeight;
    if (!mouse.has) { mouse.px = mouse.x; mouse.py = mouse.y; mouse.has = true; }
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  const updateTrail = (time: number) => {
    const T = uniforms.uTrail.value;
    const V = uniforms.uTrailV.value;
    for (const t of T) t.z = Math.min(1, t.z + 0.009);
    const vx = mouse.x - mouse.px;
    const vy = mouse.y - mouse.py;
    const speed = Math.hypot(vx, vy);
    if (mouse.has && speed > 0.002 && time - lastDrop > 0.016) {
      lastDrop = time;
      head = (head + 1) % T.length;
      T[head].set(mouse.x, mouse.y, 0, Math.min(1, speed * 70));
      V[head].set(vx, vy).multiplyScalar(-1 / Math.max(speed, 0.0001) * Math.min(speed, 0.05));
    }
    mouse.px += (mouse.x - mouse.px) * 0.35;
    mouse.py += (mouse.y - mouse.py) * 0.35;
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }",
    fragmentShader: frag,
    depthTest: false,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  let scale = 0.8; // photo sky: close to full resolution, lowered on slow GPUs
  const resize = (next?: number) => {
    if (next) scale = next;
    const w = Math.round(window.innerWidth * scale);
    const h = Math.round(window.innerHeight * scale);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  };
  resize();

  return {
    uniforms,
    resize,
    render: () => {
      updateTrail(uniforms.uTime.value);
      if (texFade && uniforms.uReveal.value === 0) uniforms.uTexOn.value = 1;
      if (texFade) uniforms.uTexOn.value = Math.min(1, uniforms.uTexOn.value + 0.04);
      renderer.render(scene, cam);
    },
    dispose: () => {
      window.removeEventListener("pointermove", onMove);
      mat.dispose();
      renderer.dispose();
    },
  };
}
