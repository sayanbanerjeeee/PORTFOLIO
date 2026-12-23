import { createGamingChair } from "./gamingChair";
import { drawBanner } from "./banner";
import * as THREE from "three";
import { site } from "@/content/site";

const std = (color: number, roughness = 0.7, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function rockMat() {
  const t = new THREE.TextureLoader().load("/textures/stone.jpg");
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.5, 1.5);
  return new THREE.MeshStandardMaterial({ map: t, color: 0xdadbd2, bumpMap: t, bumpScale: .035, roughness: .95 });
}

// Rough boulder the avatar sits on.
export function createRock() {
  const geo = new THREE.IcosahedronGeometry(0.62, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 7.1) * Math.cos(v.y * 6.3) * Math.sin(v.z * 5.7) * 0.06 + Math.sin(v.x * 17 + v.z * 13) * 0.015;
    v.multiplyScalar(1 + n);
    const taper = 1 + Math.min(0, v.y) * .86;
    v.x *= taper;
    v.z *= taper;
    v.y = Math.min(.53, v.y) - Math.min(0, v.y) * .14;
    v.x += .16 * Math.min(0, v.y);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, rockMat());
  mesh.scale.set(1.03, .77, .78);
  mesh.position.y = 0.2;
  const g = new THREE.Group();
  g.add(mesh);
  // A grass shelf and a broken trail of basalt beneath the floating island.
  const turf = new THREE.TextureLoader().load("/textures/grass.jpg");
  turf.colorSpace = THREE.SRGBColorSpace;
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 14),
    new THREE.MeshStandardMaterial({ map: turf, color: 0x92af76, roughness: 1 }));
  crown.scale.set(.53, .108, .41);
  crown.position.y = .54;
  g.add(crown);
  const fragments = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mesh.material, 16);
  const shoots = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 4), std(0xffffff), 320);
  const stem = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < shoots.count; i++) {
    const a = i * 2.39996;
    const radius = .56 + .43 * ((i * 73) % 101) / 101;
    const h = .012 + .043 * Math.sin(i * 32.7) ** 2;
    stem.position.set(.51 * radius * Math.cos(a), .536 + .105 * Math.sqrt(1 - radius ** 2) + h * .4, .4 * radius * Math.sin(a));
    stem.scale.set(.009, h, .008);
    stem.rotation.set(.28 * Math.sin(a), a, -.3 * Math.cos(a));
    stem.updateMatrix();
    shoots.setMatrixAt(i, stem.matrix);
    shoots.setColorAt(i, tint.setHSL(.2 + .05 * Math.sin(i), .46, .21 + h * 2));
  }
  for (let i = 0; i < fragments.count; i++) {
    const a = i * 2.4;
    const r = .018 + .044 * Math.cos(i * 1.73) ** 2;
    stem.position.set(.52 * Math.cos(a), -.025 - .29 * (i / fragments.count), .32 * Math.sin(a));
    stem.scale.set(r, r * 1.42, r);
    stem.rotation.set(a, a * .6, 0);
    stem.updateMatrix();
    fragments.setMatrixAt(i, stem.matrix);
  }
  g.add(fragments, shoots);
  return g;
}

function screenTexture(kind: "code" | "neon" | "aurora") {
  return canvasTex(512, 320, (g) => {
    if (kind === "neon") {
      const grd = g.createRadialGradient(256, 160, 10, 256, 160, 260);
      grd.addColorStop(0, "#ff9cf0");
      grd.addColorStop(0.35, "#a12bd6");
      grd.addColorStop(1, "#2a0b52");
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 320);
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = 6;
      g.beginPath();
      g.arc(256, 150, 80, 0, Math.PI * 2);
      g.stroke();
      return;
    }
    if (kind === "aurora") {
      const W = 512, H = 320;
      g.fillStyle = "#061630";
      g.fillRect(0, 0, W, H);
      // aurora curtains
      for (let i = 0; i < 140; i++) {
        const x = (i / 140) * W;
        const y = 70 + Math.sin(i * 0.11) * 25 + Math.sin(i * 0.37) * 8;
        const grd = g.createLinearGradient(0, y - 70, 0, y + 30);
        grd.addColorStop(0, "rgba(40,255,170,0)");
        grd.addColorStop(0.8, `rgba(40,255,170,${0.25 + 0.2 * Math.abs(Math.sin(i * 0.23))})`);
        grd.addColorStop(1, "rgba(40,255,170,0)");
        g.fillStyle = grd;
        g.fillRect(x, y - 70, W / 140 + 1, 100);
      }
      for (let i = 0; i < 110; i++) {
        g.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.5})`;
        g.fillRect(Math.random() * W, Math.random() * H, 1.3, 1.3);
      }
      g.fillStyle = "#fff";
      g.font = "600 30px 'Space Grotesk', sans-serif";
      g.fillText(site.clients.title, 26, 62);
      g.font = "9px 'Space Grotesk', sans-serif";
      g.fillStyle = "rgba(255,255,255,.75)";
      g.fillText(site.clients.body, 26, 80);
      const logos = site.clients.logos;
      const faces = ["600 15px 'Space Grotesk', sans-serif", "15px Georgia, serif", "300 15px 'Space Grotesk', sans-serif"];
      for (let row = 0; row < 3; row++) {
        let x = -40 + row * 37;
        let k = row * 2;
        while (x < W) {
          const name = logos[k % logos.length];
          g.font = faces[(k + row) % faces.length];
          g.fillStyle = "rgba(255,255,255,.92)";
          const label = (k + row) % 3 === 1 ? name.toUpperCase() : name;
          g.fillText(label, x, 140 + row * 50);
          x += g.measureText(label).width + 34;
          k++;
        }
      }
      return;
    }
    g.fillStyle = "#1e1f24";
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#26272d";
    g.fillRect(0, 0, 90, 320);
    g.fillStyle = "#1b6fd1";
    g.fillRect(0, 300, 512, 20);
    const cols = ["#c586c0", "#9cdcfe", "#ce9178", "#4ec9b0", "#dcdcaa"];
    for (let i = 0; i < 16; i++) {
      let x = 110 + (i % 4) * 14;
      for (let k = 0; k < 4; k++) {
        const w = 20 + ((i * 37 + k * 53) % 70);
        g.fillStyle = cols[(i + k) % cols.length];
        g.fillRect(x, 16 + i * 17, w, 7);
        x += w + 8;
      }
    }
  });
}

function addKeyboard(g: THREE.Group, top: number, leg: THREE.Material) {
  g.add(box(0.5, 0.016, 0.16, leg, 0, top + 0.008, -0.04));
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.01, 0.026), std(0x60667a), 75);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < keys.count; i++) {
    keys.setMatrixAt(i, matrix.makeTranslation((i % 15 - 7) * 0.032, top + 0.021, (Math.floor(i / 15) - 2) * 0.03 - 0.04));
  }
  g.add(keys);
}

function createTower() {
  const tower = new THREE.Group();
  const shell = std(0x333948, 0.45, 0.18);
  tower.add(box(0.27, 0.56, 0.5, shell));
  const glass = new THREE.MeshBasicMaterial({ color: 0x101526 });
  tower.add(box(0.004, 0.514, 0.458, glass, 0.136));
  const fan = canvasTex(256, 256, (ctx) => {
    ctx.translate(128, 128);
    const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 128);
    halo.addColorStop(0, "#15182e");
    halo.addColorStop(0.72, "#47367e");
    halo.addColorStop(1, "#101526");
    ctx.fillStyle = halo;
    ctx.fillRect(-128, -128, 256, 256);
    for (let i = 0; i < 9; i++) {
      ctx.rotate(Math.PI * 2 / 9);
      ctx.fillStyle = "#141930";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-36, -60, 12, -93);
      ctx.quadraticCurveTo(42, -88, 53, -75);
      ctx.fill();
    }
    const rgb = ctx.createLinearGradient(-70, -70, 70, 70);
    rgb.addColorStop(0, "#65ffff");
    rgb.addColorStop(0.52, "#9184ff");
    rgb.addColorStop(1, "#ff75da");
    ctx.shadowColor = "#987bff";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = rgb;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = rgb;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
  });
  const fanMat = new THREE.MeshBasicMaterial({ map: fan, toneMapped: false });
  const rotor = new THREE.PlaneGeometry(0.164, 0.164);
  for (const y of [-0.166, 0, 0.166]) {
    const mesh = new THREE.Mesh(rotor, fanMat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(0.14, y, 0.135);
    tower.add(mesh);
  }
  const led = new THREE.MeshBasicMaterial({ color: 0x72edff, toneMapped: false });
  tower.add(box(0.008, 0.056, 0.245, shell, 0.142, -0.064, -0.084));
  tower.add(box(0.01, 0.008, 0.212, led, 0.143, -0.05, -0.084));
  for (const z of [-0.056, -0.026]) tower.add(box(0.01, 0.132, 0.012, led, 0.14, 0.101, z));
  tower.add(box(0.012, 0.488, 0.006, led, 0.102, 0, 0.251));
  return tower;
}

// Modern desk + monitor + tower (hero and testimonials scenes).
export function createDesk() {
  const g = new THREE.Group();
  const top = std(0xead8b6, 0.6);
  const leg = std(0x2b2d33, 0.5, 0.4);
  g.add(box(1.7, 0.05, 0.8, top, 0, 0.76, 0));
  const legs = new THREE.Group();
  for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) legs.add(box(0.045, 0.76, 0.045, leg, x, 0.38, z));
  const shade = canvasTex(128, 128, c => {
    const alpha = c.createRadialGradient(64,64,0,64,64,64);
    alpha.addColorStop(0, "#14203155");
    alpha.addColorStop(1, "#14203100");
    c.fillStyle = alpha;
    c.fillRect(0,0,128,128);
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 2.35),
    new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.z = .25;
  legs.add(shadow);
  g.add(legs);
  const mon = new THREE.Group();
  mon.position.set(0.13, 0.785, -0.26);
  mon.rotation.y = 0.68;
  mon.add(box(0.06, 0.25, 0.06, leg, 0, 0.12, 0));
  mon.add(box(0.23, 0.02, 0.108, leg, 0, 0.01, 0));
  mon.add(box(0.82, 0.48, 0.04, std(0x2a2027, 0.4), 0, 0.46, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.44), new THREE.MeshBasicMaterial({ map: screenTexture("neon"), toneMapped: false }));
  scr.position.set(0, 0.46, 0.022);
  const glow = new THREE.PointLight(0xb191ff, 0.24, 1.3);
  glow.position.set(-0.23, 0.4, 0.26);
  mon.add(scr, glow);
  g.add(mon);
  const tower = createTower();
  tower.position.set(-0.62, 1.065, 0.09);
  g.add(tower);
  addKeyboard(g, 0.785, leg);
  const chair = createGamingChair();
  chair.position.z = .66;
  g.add(chair);
  return { group: g, chair, legs };
}

// Wooden desk with code monitor and a sketch on paper (craft scene).
export function createWoodDesk() {
  const g = new THREE.Group();
  const grain = new THREE.TextureLoader().load("/textures/wood.jpg");
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.anisotropy = 8;
  const wood = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.7 });
  const dark = std(0x5a3a1c, 0.6);
  g.add(box(1.3, 0.06, 0.9, wood, 0, 0.75, 0));
  for (const [x, z] of [[-0.58, -0.38], [0.58, -0.38], [-0.58, 0.38], [0.58, 0.38]]) g.add(box(0.06, 0.75, 0.06, wood, x, 0.375, z));
  const mon = new THREE.Group();
  mon.position.set(0, 0.78, -0.29);
  mon.add(box(0.07, 0.3, 0.07, std(0x101624), 0, 0.15, 0));
  mon.add(box(0.36, 0.03, 0.22, std(0x101624), 0, 0.015, 0));
  mon.add(box(0.8, 0.5, 0.04, std(0x101624, 0.4), 0, 0.53, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), new THREE.MeshBasicMaterial({ map: screenTexture("code") }));
  scr.position.set(0, 0.53, 0.022);
  mon.add(scr);
  g.add(mon);
  // the sketch the camera dives into
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.44),
    new THREE.MeshStandardMaterial({
      map: canvasTex(680, 880, (c) => {
        c.fillStyle = "#faf6ec";
        c.fillRect(0, 0, 680, 880);
        c.fillStyle = "#222";
        c.font = "italic 600 40px 'Space Grotesk', sans-serif";
        c.fillText("Technical Skills", 50, 110);
        c.lineWidth = 4;
        c.strokeStyle = "#36332d";
        c.font = "bold 28px monospace";
        const labels = ["Java", "Python", "C", "C++", "JS", "TS", "SQL", "Go", "↵"];
        labels.forEach((label, i) => {
          const x = 55 + (i % 3) * 192;
          const y = 180 + Math.floor(i / 3) * 175;
          c.beginPath();
          c.roundRect(x, y, 172, 154, 16);
          if (i === 8) {
            c.fillStyle = "#ff662b";
            c.fill();
          }
          c.stroke();
          c.fillStyle = "#222";
          c.textAlign = "center";
          c.fillText(label, x + 86, y + 87);
        });
      }),
      roughness: 0.9,
    })
  );
  paper.rotation.x = -Math.PI / 2;
  paper.rotation.z = 0.08;
  paper.position.set(0.45, 0.785, 0.16);
  g.add(paper);
  addKeyboard(g, 0.78, std(0x1e2536));
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2), std(0xf2c230));
  pencil.rotation.z = Math.PI / 2;
  pencil.rotation.y = 0.6;
  pencil.position.set(0.45, 0.795, 0.32);
  g.add(pencil);
  // bentwood chair
  const chair = new THREE.Group();
  chair.position.set(0, 0, 0.66);
  chair.add(box(0.45, 0.05, 0.45, dark, 0, 0.47, 0));
  for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) chair.add(box(0.04, 0.47, 0.04, dark, x, 0.235, z));
  chair.add(box(0.4, 0.5, 0.05, dark, 0, 0.75, 0.21));
  g.add(chair);
  return { group: g, paper };
}

// Laptop with an opening lid.
// MacBook-style laptop: rounded aluminium unibody, black bezel with a notch,
// full key grid, wide trackpad. The lid opens on a hinge at the back edge.
function roundedSlab(w: number, d: number, h: number, r: number, bevel = 0.006) {
  const sh = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  sh.moveTo(x + r, y);
  sh.lineTo(x + w - r, y);
  sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + d - r);
  sh.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  sh.lineTo(x + r, y + d);
  sh.quadraticCurveTo(x, y + d, x, y + d - r);
  sh.lineTo(x, y + r);
  sh.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2); // lie flat: extrusion goes up (+y), shape spans x/z
  geo.translate(0, bevel, 0);
  return geo;
}

export function createLaptop() {
  const g = new THREE.Group();
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xdfe1e5, metalness: 0.35, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.35 }); // low metalness: there is no environment map, so full metal reads dark
  const W = 1.0, D = 0.7, T = 0.03;
  const base = new THREE.Mesh(roundedSlab(W, D, T, 0.035), alu);
  base.castShadow = base.receiveShadow = true;
  g.add(base);
  // keyboard well + keys
  g.add(box(0.86, 0.002, 0.33, std(0x1a1b1e, 0.8), 0, T + 0.001, -0.1));
  const keyGeo = new THREE.BoxGeometry(0.052, 0.006, 0.05);
  const keys = new THREE.InstancedMesh(keyGeo, std(0x0b0b0d, 0.55), 14 * 5 + 3);
  const m = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 14; c++) {
      m.makeTranslation(-0.39 + c * 0.06, T + 0.004, -0.235 + r * 0.06);
      keys.setMatrixAt(n++, m);
    }
  // space bar row
  for (const [x, sx] of [[-0.25, 1], [0, 4.6], [0.25, 1]] as [number, number][]) {
    m.makeScale(sx, 1, 0.55).setPosition(x, T + 0.004, 0.06);
    keys.setMatrixAt(n++, m);
  }
  g.add(keys);
  // trackpad
  const pad = new THREE.Mesh(roundedSlab(0.42, 0.22, 0.002, 0.015, 0.0005), new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 0.6, roughness: 0.25 }));
  pad.position.set(0, T, 0.2);
  g.add(pad);

  const hinge = new THREE.Group();
  hinge.position.set(0, T + 0.009, -D / 2 + 0.01);
  g.add(hinge);
  const lid = new THREE.Group();
  hinge.add(lid);
  // lid shell stands up along +y, its outer face toward -z
  const shell = new THREE.Mesh(roundedSlab(W, 0.68, 0.016, 0.035, 0.004), alu);
  shell.rotation.x = Math.PI / 2;
  shell.position.set(0, 0.34, -0.016);
  lid.add(shell);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16),
    new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128,128, c => {
      c.fillStyle = "#ffffffec";
      c.fill(new Path2D("M18 61 Q18 20 55 20 H111 L90 54 H55 L39 78 Z M110 67 Q110 108 73 108 H17 L38 74 H73 L89 50 Z"));
    }) }));
  badge.rotation.y = Math.PI;
  badge.position.set(0, .34, -.039);
  lid.add(badge);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, 0.65), new THREE.MeshBasicMaterial({ color: 0x050506 }));
  bezel.position.set(0, 0.34, 0.0006);
  lid.add(bezel);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture("aurora") });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.93, 0.585), screenMat);
  scr.position.set(0, 0.335, 0.0009);
  lid.add(scr);
  const notch = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.022), new THREE.MeshBasicMaterial({ color: 0x050506 }));
  notch.position.set(0, 0.645, 0.0012);
  lid.add(notch);
  return {
    group: g,
    // 0 = closed flat on the base, 1 = open and tilted back slightly
    setLid: (open: number) => {
      hinge.rotation.x = (Math.PI / 2) * (1 - open) - 0.28 * open;
    },
  };
}

// Patch of turf with instanced blades.
export function createGrass() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 2.1 + Math.sin(a * 5) * 0.12 + Math.sin(a * 11 + 1) * 0.07;
    const x = Math.cos(a) * r * 1.35;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const soil = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }), std(0x5b4430, 1));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = -0.18;
  g.add(soil);
  const turf = new THREE.TextureLoader().load("/textures/grass.jpg");
  turf.colorSpace = THREE.SRGBColorSpace;
  turf.wrapS = turf.wrapT = THREE.RepeatWrapping;
  turf.repeat.set(0.22, 0.22);
  turf.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ map: turf, roughness: 1 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.002;
  g.add(top);
  const blade = new THREE.ConeGeometry(0.012, 0.16, 3);
  blade.translate(0, 0.08, 0);
  const count = 5500;
  const inst = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = Math.sqrt(Math.random()) * 2.05;
    const x = Math.cos(a) * rr * 1.33;
    const z = Math.sin(a) * rr;
    if (Math.abs(x) < 0.85 && Math.abs(z - 0.25) < 0.62) { i--; continue; } // keep the laptop clear
    e.set((Math.random() - 0.5) * 0.7, Math.random() * 6, (Math.random() - 0.5) * 0.7);
    q.setFromEuler(e);
    const s = 0.6 + Math.random() * 0.9;
    m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s));
    inst.setMatrixAt(i, m);
    col.setHSL(0.2 + Math.random() * 0.08, 0.45 + Math.random() * 0.2, 0.25 + Math.random() * 0.2);
    inst.setColorAt(i, col);
  }
  g.add(inst);
  for (let i = 0; i < 4; i++) {
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), std(0x9b9a97, 0.9));
    stone.scale.set(1.4, 0.15, 1);
    stone.position.set((Math.random() - 0.5) * 4, 0.01, (Math.random() - 0.5) * 2.6);
    g.add(stone);
  }
  return g;
}

// Ring of curved project cards around the avatar.
export function createCards(projects: typeof site.work.projects) {
  const g = new THREE.Group();
  const R = 2.6;
  const n = projects.length;
  projects.forEach((p, i) => {
    const tex = canvasTex(800, 560, (c) => drawBanner(c, p));
    const image = new Image();
    image.onload = () => {
      drawBanner(tex.image.getContext("2d")!, p, image);
      tex.needsUpdate = true;
    };
    image.src = "/projects/" + p.art + ".webp";
    const arc = .91;
    const geo = new THREE.CylinderGeometry(R, R, 1.55, 24, 1, true, -arc / 2, arc);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, toneMapped: false, alphaTest: 0.1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.url = p.url;
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / n) * Math.PI * 2;
    pivot.position.y = Math.sin(i * 2.4) * .13;
    mesh.scale.set(.94, .94, 1);
    pivot.add(mesh);
    g.add(pivot);
  });
  return g;
}
