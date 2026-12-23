import * as THREE from "three";

// Two weathered stone hands reaching for each other, built from primitives.
// Each hand's origin is the tip of its index finger, the arm runs along -x,
// the back of the hand faces +y. Moss is painted with vertex colors.

function capsule(r: number, len: number) {
  const g = new THREE.CapsuleGeometry(r, len, 6, 12);
  g.rotateZ(-Math.PI / 2); // along +x
  g.translate(len / 2, 0, 0);
  return g;
}

function finger(mat: THREE.Material, lens: number[], r: number, curls: number[]) {
  const root = new THREE.Group();
  let parent: THREE.Object3D = root;
  lens.forEach((len, i) => {
    const seg = new THREE.Group();
    seg.rotation.z = curls[i];
    const m = new THREE.Mesh(capsule(r * (1 - i * 0.1), len), mat);
    m.castShadow = true;
    seg.add(m);
    parent.add(seg);
    const next = new THREE.Group();
    next.position.x = len;
    seg.add(next);
    parent = next;
  });
  return root;
}

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
const smoothNoise = (x: number, y: number, z: number) =>
  0.5 + 0.25 * Math.sin(x * 3.1 + Math.sin(z * 2.3)) * Math.cos(y * 2.7 + x * 0.8) + 0.25 * Math.sin(z * 4.3 + y * 1.7 + Math.cos(x * 1.9));

function paint(hand: THREE.Object3D) {
  const stoneA = new THREE.Color(0x9a9f96);
  const stoneB = new THREE.Color(0xe4e8de);
  const moss = new THREE.Color(0x8fb04a);
  const mossDark = new THREE.Color(0x5a7a2c);
  const c = new THREE.Color();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  hand.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(hand.matrixWorld).invert();
  hand.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geo = mesh.geometry as THREE.BufferGeometry;
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const toHand = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
    nm.getNormalMatrix(toHand);
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(toHand);
      n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      const k = smoothNoise(p.x * 2, p.y * 2, p.z * 2);
      c.copy(stoneA).lerp(stoneB, Math.min(1, k * 0.9 + hash(p.x, p.y, p.z) * 0.15));
      // cracks: darker streaks
      if (Math.abs(Math.sin(p.x * 9 + Math.sin(p.z * 5) * 2)) < 0.06) c.multiplyScalar(0.6);
      // moss collects on upward faces and between knuckles
      const up = n.y;
      const m = smoothNoise(p.x * 3.7 + 4, p.y * 3.1, p.z * 3.3 - 2);
      if (up > 0.45 && m > 0.7) c.copy(mossDark).lerp(moss, hash(p.z, p.x, p.y) * 0.6 + (m - 0.7) * 2);
      c.multiplyScalar(1.5);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  });
}

export function createStoneHand(seed = 1) {
  const stone = new THREE.TextureLoader().load("/textures/stone.jpg");
  stone.colorSpace = THREE.SRGBColorSpace;
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  stone.repeat.set(2, 1);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: stone, roughness: 0.92, metalness: 0.05 });
  const hand = new THREE.Group();

  // forearm, slightly flattened, wider toward the elbow
  const armGeo = new THREE.CylinderGeometry(0.25, 0.31, 3.4, 18, 6);
  armGeo.rotateZ(Math.PI / 2);
  const arm = new THREE.Mesh(armGeo, mat);
  arm.scale.set(1, 0.92, 1.05);
  arm.position.x = -2.45;
  hand.add(arm);
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), mat);
  wrist.scale.set(1.1, 0.85, 1.05);
  wrist.position.x = -0.78;
  hand.add(wrist);

  // palm
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), mat);
  palm.scale.set(0.9, 0.36, 0.8);
  palm.position.set(-0.4, 0, 0.02);
  hand.add(palm);

  // fingers: index (front, +z) reaches, the rest curl under
  const fingers: [number, number[], number[], number][] = [
    [0.29, [0.32, 0.23, 0.18], [-0.04, -0.12, -0.08], 0.092],
    [0.1, [0.34, 0.24, 0.18], [-0.45, -0.75, -0.55], 0.095],
    [-0.1, [0.32, 0.22, 0.16], [-0.6, -0.8, -0.6], 0.09],
    [-0.28, [0.26, 0.18, 0.14], [-0.75, -0.8, -0.6], 0.08],
  ];
  for (const [z, lens, curls, r] of fingers) {
    const f = finger(mat, lens, r, curls);
    f.position.set(-0.02, 0.0, z);
    f.rotation.y = -z * 0.25;
    hand.add(f);
  }
  // thumb
  const thumb = finger(mat, [0.28, 0.21], 0.1, [-0.2, -0.35]);
  thumb.position.set(-0.5, -0.08, 0.36);
  thumb.rotation.set(0.4, -0.75, 0);
  hand.add(thumb);

  // leafy tufts on top of the arm and knuckles
  const leaf = new THREE.MeshStandardMaterial({ color: 0x46672a, roughness: 0.85 });
  const leafGeo = new THREE.ConeGeometry(0.035, 0.12, 4);
  let s = seed * 97;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const x = -0.6 - rnd() * 3.2;
    const a = (rnd() - 0.5) * 1.6;
    const r = 0.33 + (-x - 0.6) * 0.022;
    const tuft = new THREE.Mesh(leafGeo, leaf);
    tuft.position.set(x, Math.cos(a) * r * 0.92, Math.sin(a) * r);
    tuft.rotation.set(a * 0.8 + (rnd() - 0.5), rnd() * 6, (rnd() - 0.5) * 0.8);
    tuft.scale.setScalar(0.6 + rnd() * 1.1);
    hand.add(tuft);
  }

  // origin at the index fingertip
  const inner = new THREE.Group();
  inner.add(hand);
  inner.position.x = -0.72;
  const outer = new THREE.Group();
  outer.add(inner);
  hand.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).material === mat) o.castShadow = true;
  });
  paint(hand);
  return outer;
}

export function createHands() {
  const left = createStoneHand(1);
  const right = createStoneHand(2);
  // left hand: from the lower left, back of the hand tilted toward the camera
  left.children[0].rotation.set(0.75, 0.15, 0.12);
  // right hand: mirrored, reaching down-left from the upper right
  right.children[0].rotation.set(-0.75, 0, 0);
  right.rotation.set(0, Math.PI, 0);
  const rightWrap = new THREE.Group();
  rightWrap.add(right);
  rightWrap.rotation.z = 0.42;
  const group = new THREE.Group();
  group.add(left, rightWrap);
  return { group, left, right: rightWrap };
}
