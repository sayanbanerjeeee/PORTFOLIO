import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Procedural avatar (hoodie, joggers, white sneakers, glasses). It is also the
// invisible "driver" rig: when a rigged GLB is loaded (site.avatarModel), its
// bones copy the driver's joint rotations, so every pose name keeps working.

type J = [number, number, number];
export type Pose = Partial<Record<JointName, J>> & { lift?: number };
type JointName =
  | "hips" | "spine" | "neck"
  | "shL" | "elL" | "shR" | "elR"
  | "hpL" | "knL" | "hpR" | "knR";

const Z: J = [0, 0, 0];

export const POSES: Record<string, Pose> = {
  stand: { shL: [0.05, 0, 0.12], shR: [0.05, 0, -0.12], elL: [-0.2, 0, 0], elR: [-0.2, 0, 0] },
  look: { spine: [0.25, 0, 0], neck: [0.45, 0, 0], shL: [0.1, 0, 0.1], shR: [0.1, 0, -0.1], elL: [-0.15, 0, 0], elR: [-0.15, 0, 0] },
  sit: {
    spine: [0.18, 0, 0], neck: [0.25, 0, 0],
    shL: [-0.55, 0, 0.15], shR: [-0.55, 0, -0.15], elL: [-1.05, 0, 0], elR: [-1.05, 0, 0],
    hpL: [-1.45, 0, 0.06], knL: [1.5, 0, 0], hpR: [-1.45, 0, -0.06], knR: [1.5, 0, 0],
    lift: -0.46,
  },
  sitType: {
    spine: [0.12, 0, 0], neck: [0.3, 0, 0],
    shL: [-0.26, 0, -0.3], shR: [-0.26, 0, 0.3], elL: [-1.08, -1.4, 0], elR: [-1.08, 1.4, 0],
    hpL: [-1.5, 0, 0.1], knL: [1.45, 0, 0], hpR: [-1.5, 0, -0.1], knR: [1.45, 0, 0],
    lift: -0.46,
  },
  // at the desk: leaning in, forearms on the tabletop, hands on the keyboard
  sitDesk: {
    spine: [0.22, 0, 0], neck: [-0.22, 0, 0],
    shL: [-1.29, 0, -0.19], shR: [-1.29, 0, 0.19], elL: [-0.45, -1.4, 0], elR: [-0.45, 1.4, 0],
    hpL: [-1.5, 0, 0.1], knL: [1.45, 0, 0], hpR: [-1.5, 0, -0.1], knR: [1.45, 0, 0],
    lift: -0.46,
  },
  brace: {
    spine: [.29, 0, 0], neck: [.07, 0, 0], lift: -.46,
    shL: [.81, 0, .2], shR: [.81, 0, -.2], elL: [-2.23, -.92, 0], elR: [-2.23, .92, 0],
    hpL: [-1.44, 0, .1], knL: [1.78, 0, 0], hpR: [-1.44, 0, -.1], knR: [1.78, 0, 0],
  },
  rise: {
    spine: [.48, 0, 0], neck: [-.2, 0, 0], lift: -.15,
    shL: [.32, 0, .16], shR: [.32, 0, -.16], elL: [-.31, -.6, 0], elR: [-.31, .6, 0],
    hpL: [-.82, 0, .1], knL: [1.44, 0, 0], hpR: [-.82, 0, -.1], knR: [1.44, 0, 0],
  },
  coil: {
    spine: [.48, 0, 0], neck: [-.53, 0, 0], lift: -.11,
    shL: [1.18, 0, .22], shR: [1.18, 0, -.22], elL: [-.22, 0, 0], elR: [-.22, 0, 0],
    hpL: [-.68, 0, .12], knL: [1.28, 0, 0], hpR: [-.68, 0, -.12], knR: [1.28, 0, 0],
  },
  airborne: {
    spine: [.23, 0, 0], neck: [-.04, 0, 0],
    shL: [-.66, 0, .84], shR: [-.91, 0, -.79], elL: [-.69, 0, 0], elR: [-.8, 0, 0],
    hpL: [-1.38, 0, .15], knL: [1.86, 0, 0], hpR: [-.87, 0, -.12], knR: [1.64, 0, 0],
  },
  launch: {
    neck: [-.27, 0, 0], shL: [-.88, 0, .27], shR: [-.94, 0, -.27],
    elL: [-.65, 0, 0], elR: [-.7, 0, 0],
  },
  leap: {
    spine: [.04, 0, 0], neck: [-.2, 0, 0],
    shL: [-1.16, 0, .68], shR: [-1.65, 0, -.45], elL: [-.68, 0, 0], elR: [-.45, 0, 0],
    hpL: [-.87, 0, .13], knL: [1.25, 0, 0], hpR: [-.13, 0, -.12], knR: [.86, 0, 0],
  },
  touchdown: {
    spine: [.12, 0, 0], neck: [.09, 0, 0],
    shL: [-.3, 0, .76], shR: [-.34, 0, -.82], elL: [-.38, 0, 0], elR: [-.4, 0, 0],
    hpL: [-.18, 0, .1], knL: [.31, 0, 0], hpR: [-.15, 0, -.1], knR: [.26, 0, 0],
  },
  stretchPrep: {
    spine: [.08, 0, 0], neck: [.17, 0, 0],
    shL: [-1.12, 0, .12], shR: [-1.12, 0, -.12], elL: [-1.15, 0, .12], elR: [-1.15, 0, -.12],
  },
  stretch: {
    spine: [-.115, 0, 0], neck: [-.2, 0, 0],
    shL: [-2.91, 0, .17], shR: [-2.91, 0, -.17], elL: [-.18, 0, -.42], elR: [-.18, 0, .42],
  },
  rightStretch: {
    spine: [-.045, -.05, -.12], neck: [-.17, -.18, .1],
    shL: [.06, 0, .1], elL: [-.2, 0, 0], shR: [-3.01, 0, -.07], elR: [-.18, 0, .1],
  },
  push: {
    spine: [0.48, 0, 0], neck: [-0.23, 0, 0],
    shL: [-1.46, 0, -0.06], shR: [-1.46, 0, 0.06],
    elL: [-0.58, -1.53, 0], elR: [-0.58, 1.53, 0],
    hpL: [-0.18, 0, 0.08], knL: [0.35, 0, 0], hpR: [-0.18, 0, -0.08], knR: [0.35, 0, 0],
    lift: -0.07,
  },
  run: {
    spine: [0.35, 0, 0], neck: [-0.1, 0, 0],
    shL: [0.75, 0, 0.1], elL: [-1.1, 0, 0], shR: [-0.9, 0, -0.1], elR: [-1.3, 0, 0],
    hpL: [-1.0, 0, 0], knL: [1.3, 0, 0], hpR: [0.55, 0, 0], knR: [0.7, 0, 0],
  },
  jump: {
    spine: [-0.12, 0, 0], neck: [-0.2, 0, 0],
    shL: [0, 0, 2.6], shR: [0, 0, -2.6], elL: [0, 0, 0.3], elR: [0, 0, -0.3],
    hpL: [-0.55, 0, 0.1], knL: [1.1, 0, 0], hpR: [-0.3, 0, -0.1], knR: [0.9, 0, 0],
  },
  tuck: {
    spine: [0.4, 0, 0], neck: [0.2, 0, 0],
    shL: [-0.4, 0, 1.2], shR: [-0.4, 0, -1.2], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0],
    hpL: [-1.6, 0, 0.15], knL: [2.0, 0, 0], hpR: [-1.5, 0, -0.15], knR: [1.9, 0, 0],
  },
  land: {
    spine: [0.45, 0, 0], neck: [-0.1, 0, 0],
    shL: [-0.3, 0, 0.5], shR: [-0.3, 0, -0.5], elL: [-0.4, 0, 0], elR: [-0.4, 0, 0],
    hpL: [-1.05, 0, 0.2], knL: [1.6, 0, 0], hpR: [-1.05, 0, -0.2], knR: [1.6, 0, 0],
    lift: -0.142,
  },
  fall: {
    spine: [-0.2, 0, 0], neck: [-0.5, 0, 0],
    shL: [-2.7, 0, 0.35], shR: [-2.7, 0, -0.35], elL: [-0.2, 0, 0], elR: [-0.2, 0, 0],
    hpL: [0.25, 0, 0.12], knL: [0.6, 0, 0], hpR: [0.1, 0, -0.12], knR: [0.9, 0, 0],
  },
  reach: {
    spine: [0.15, 0.25, 0], neck: [0.05, -0.2, 0],
    shL: [-0.4, 0, 0.6], elL: [-0.5, 0, 0], shR: [-1.35, 0.6, -0.9], elR: [-0.15, 0, 0],
    hpL: [-0.25, 0, 0.35], knL: [0.45, 0, 0], hpR: [-0.25, 0, -0.35], knR: [0.45, 0, 0],
    lift: -0.08,
  },
  explain: {
    neck: [0.05, 0, 0],
    shL: [-0.7, 0, 0.35], elL: [-1.75, 0, 0], shR: [-0.6, 0, -0.35], elR: [-1.6, 0, 0],
  },
  walk: {
    spine: [0.08, 0, 0],
    shL: [0.35, 0, 0.1], elL: [-0.3, 0, 0], shR: [-0.35, 0, -0.1], elR: [-0.4, 0, 0],
    hpL: [-0.45, 0, 0], knL: [0.35, 0, 0], hpR: [0.35, 0, 0], knR: [0.5, 0, 0],
  },
};

export function createAvatar() {
  const root = new THREE.Group(); // feet at origin
  const body = new THREE.Group();
  root.add(body);

  const hoodie = new THREE.MeshStandardMaterial({ color: 0xaab2c6, roughness: 0.95 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x1b1e28, roughness: 0.8 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe6a98a, roughness: 0.7 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.9 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0xf3f4f8, roughness: 0.55 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.4 });

  const cap = (r: number, len: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m);
    mesh.castShadow = true;
    return mesh;
  };
  const joint = (parent: THREE.Object3D, x: number, y: number, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const hips = joint(body, 0, 0.94);
  const pelvis = cap(0.15, 0.12, pants);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.scale.set(1, 1.05, 0.8);
  hips.add(pelvis);

  const spine = joint(hips, 0, 0.06);
  const torso = cap(0.2, 0.3, hoodie);
  torso.position.y = 0.27;
  torso.scale.set(1.12, 1, 0.78);
  spine.add(torso);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.05), hoodie);
  pocket.position.set(0, 0.16, 0.15);
  spine.add(pocket);
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 8, 18), hoodie);
  hood.position.set(0, 0.55, -0.02);
  hood.rotation.x = Math.PI / 2.2;
  spine.add(hood);

  const neck = joint(spine, 0, 0.6);
  const head = new THREE.Group();
  head.position.y = 0.15;
  neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 18), skin);
  skull.scale.set(0.92, 1.08, 1);
  head.add(skull);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.143, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hair);
  hairCap.position.set(0, 0.04, -0.02);
  hairCap.scale.set(0.98, 1.05, 1.05);
  head.add(hairCap);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 12, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.2), hair);
  beard.position.set(0, -0.02, 0.006);
  beard.scale.set(0.96, 1.05, 1.02);
  head.add(beard);
  for (const sx of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 20), black);
    lens.position.set(sx * 0.05, 0.02, 0.128);
    head.add(lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), black);
  bridge.position.set(0, 0.025, 0.13);
  head.add(bridge);

  const limbs: Record<string, THREE.Group> = {};
  const palms: THREE.Mesh[] = [];
  for (const [side, sx] of [["L", 1], ["R", -1]] as const) {
    const sh = joint(spine, sx * 0.25, 0.47);
    const upper = cap(0.068, 0.22, hoodie);
    upper.position.y = -0.15;
    sh.add(upper);
    const el = joint(sh, 0, -0.3);
    const fore = cap(0.058, 0.2, hoodie);
    fore.position.y = -0.13;
    el.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), skin);
    hand.scale.set(0.8, 1.2, 0.55);
    hand.position.y = -0.3;
    // The fallback hands are already palm-down before the forearm roll.
    palms.push(hand);
    el.add(hand);

    const hp = joint(hips, sx * 0.1, -0.04);
    const thigh = cap(0.082, 0.33, pants);
    thigh.position.y = -0.22;
    hp.add(thigh);
    const kn = joint(hp, 0, -0.44);
    const shin = cap(0.066, 0.34, pants);
    shin.position.y = -0.21;
    kn.add(shin);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.14, 4, 10), shoe);
    foot.rotation.x = Math.PI / 2;
    foot.scale.set(1.15, 1, 0.9);
    foot.position.set(0, -0.44, 0.05);
    kn.add(foot);

    limbs["sh" + side] = sh;
    limbs["el" + side] = el;
    limbs["hp" + side] = hp;
    limbs["kn" + side] = kn;
  }
  const joints: Record<JointName, THREE.Group> = {
    hips, spine, neck,
    shL: limbs.shL, elL: limbs.elL, shR: limbs.shR, elR: limbs.elR,
    hpL: limbs.hpL, knL: limbs.knL, hpR: limbs.hpR, knR: limbs.knR,
  };

  // soft contact shadow
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.45)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  root.add(shadow);

  const tmpA: J = [0, 0, 0];
  const names = Object.keys(joints) as JointName[];

  function apply(a: string, b: string, t: number, time: number, stride: number) {
    const pa = POSES[a] || POSES.stand;
    const pb = POSES[b] || POSES.stand;
    for (const n of names) {
      const ja = pa[n] || Z;
      const jb = pb[n] || Z;
      for (let i = 0; i < 3; i++) tmpA[i] = ja[i] + (jb[i] - ja[i]) * t;
      joints[n].rotation.set(tmpA[0], tmpA[1], tmpA[2]);
    }
    const lift = (pa.lift ?? 0) + ((pb.lift ?? 0) - (pa.lift ?? 0)) * t;
    hips.position.y = 0.94 + lift;
    // idle life: breathing, head drift, typing hands
    const push = (a === "push" ? 1 - t : 0) + (b === "push" ? t : 0);
    const br = Math.sin(time * 1.6) * 0.015 * (1 - push);
    const desk = (a === "sitDesk" ? 1 - t : 0) + (b === "sitDesk" ? t : 0);
    spine.rotation.x += br;
    // Counter the breathing motion at the shoulders to keep wrists over the keys.
    joints.shL.rotation.x -= br * 1.18 * desk;
    joints.shR.rotation.x -= br * 1.18 * desk;
    neck.rotation.y += Math.sin(time * 0.5) * (0.08 - 0.065 * desk);
    const typing = (a.startsWith("sit") ? 1 - t : 0) + (b.startsWith("sit") ? t : 0);
    // Pause briefly between bursts, with a small glance towards the keys.
    const pause = THREE.MathUtils.smoothstep(Math.sin(time * 1.85), .53, .99);
    neck.rotation.x += typing * pause * .047;
    const stroke = (.05 * typing - .028 * desk) * (1 - .84 * pause);
    palms[0].rotation.y = -joints.elL.rotation.y;
    palms[1].rotation.y = -joints.elR.rotation.y;
    joints.elL.rotation.x += Math.sin(time * 14) * stroke;
    joints.elR.rotation.x += Math.sin(time * 14 + 1.7) * stroke;
    if (push > 0) {
      // Distance drives the feet. Stopping the scroll holds the braced pose.
      const swing = Math.cos(stride) * .44 * push;
      const lift = Math.sin(stride) * push;
      joints.hpL.rotation.x -= swing + .22 * Math.max(0, -lift);
      joints.hpR.rotation.x += swing - .22 * Math.max(0, lift);
      joints.knL.rotation.x += .62 * Math.max(0, -lift) - .19 * Math.abs(lift);
      joints.knR.rotation.x += .62 * Math.max(0, lift) - .19 * Math.abs(lift);
      hips.position.y += .024 * lift * lift;
    }
    const exp = (a === "explain" ? 1 - t : 0) + (b === "explain" ? t : 0);
    joints.shL.rotation.z += Math.sin(time * 1.3) * 0.25 * exp;
    joints.elR.rotation.x += Math.sin(time * 1.7 + 1) * 0.3 * exp;
    const run = (a === "run" ? 1 - t : 0) + (b === "run" ? t : 0);
    if (run > 0) {
      const s = Math.sin(time * 9) * run;
      joints.hpL.rotation.x += s * 0.5;
      joints.hpR.rotation.x -= s * 0.5;
      joints.shL.rotation.x -= s * 0.5;
      joints.shR.rotation.x += s * 0.5;
    }
    return push;
  }

  // ---------- optional GLB (your own model) ----------
  let rig: GlbRig | null = null;
  const procedural = body.children.slice();

  function loadModel(url: string, rotateY = 0) {
    new GLTFLoader().load(
      url,
      (gltf) => {
        const model = gltf.scene;
        const wrap = new THREE.Group(); // scaled/centred, feet at y=0
        const holder = new THREE.Group(); // receives the pose "lift"
        model.rotation.y = rotateY;
        wrap.add(model);
        holder.add(wrap);
        body.add(holder);
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const k = 1.82 / (size.y || 1);
        wrap.scale.setScalar(k);
        const c = box.getCenter(new THREE.Vector3());
        wrap.position.set(-c.x * k, -box.min.y * k, -c.z * k);
        // Fine weave on clothing only. Preserve the original albedo and skin.
        const grain = new Uint8Array(128 * 128);
        for (let i = 0; i < grain.length; i++) {
          grain[i] = 127 + 65 * Math.sin(i * 41.17) + 49 * Math.cos((i % 128 + (i >> 7)) * Math.PI);
        }
        const weave = new THREE.DataTexture(grain, 128, 128, THREE.RedFormat);
        weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
        weave.repeat.set(8, 8);
        weave.minFilter = THREE.LinearMipmapLinearFilter;
        weave.generateMipmaps = true;
        weave.needsUpdate = true;
        model.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = true;
            const mat = m.material;
            if (mat instanceof THREE.MeshStandardMaterial && m.geometry.hasAttribute("uv") &&
                /suede|denim|jersey/i.test(mat.name)) {
              mat.bumpMap = weave;
              mat.bumpScale = .009;
              mat.roughness = .86;
            }
            m.frustumCulled = false; // skinned bounds don't follow poses
          }
        });
        for (const p of procedural) p.visible = false;
        rig = bindRig(model, joints, root, holder);
        if (!rig) console.info("[avatar] model has no humanoid skeleton; showing it static");
      },
      undefined,
      (err) => console.warn("[avatar] could not load", url, "- keeping the procedural avatar", err)
    );
  }

  function applyAll(a: string, b: string, t: number, time: number, stride = 0) {
    const grip = apply(a, b, t, time, stride);
    if (rig) rig.update(hips.position.y - 0.94, time, grip);
  }

  const other = new THREE.Vector3();
  function palmCenter(out: THREE.Vector3) {
    const pair = rig?.hands ?? palms;
    pair[0].getWorldPosition(out);
    pair[1].getWorldPosition(other);
    return root.worldToLocal(out.lerp(other, 0.5));
  }

  return { root, body, shadow, apply: applyAll, palmCenter, loadModel, height: 1.82 };
}

// ---------- retargeting: procedural joints -> GLB humanoid bones ----------

const ALIASES: Record<JointName, string[]> = {
  hips: ["hips", "pelvis", "jbipchips"],
  spine: ["spine", "spine01", "jbipcspine"],
  neck: ["neck", "neck01", "jbipcneck"],
  shL: ["leftarm", "leftupperarm", "upperarml", "lupperarm", "jbiplupperarm"],
  elL: ["leftforearm", "leftlowerarm", "lowerarml", "forearml", "llowerarm", "jbipllowerarm"],
  shR: ["rightarm", "rightupperarm", "upperarmr", "rupperarm", "jbiprupperarm"],
  elR: ["rightforearm", "rightlowerarm", "lowerarmr", "forearmr", "rlowerarm", "jbiprlowerarm"],
  hpL: ["leftupleg", "leftupperleg", "thighl", "upperlegl", "lthigh", "jbiplupperleg"],
  knL: ["leftleg", "leftlowerleg", "calfl", "shinl", "lowerlegl", "lcalf", "jbipllowerleg"],
  hpR: ["rightupleg", "rightupperleg", "thighr", "upperlegr", "rthigh", "jbiprupperleg"],
  knR: ["rightleg", "rightlowerleg", "calfr", "shinr", "lowerlegr", "rcalf", "jbiprlowerleg"],
};
const ORDER: JointName[] = ["hips", "spine", "neck", "shL", "elL", "shR", "elR", "hpL", "knL", "hpR", "knR"];
// end of each driver segment, in that joint's local space (limbs only)
const SEG_END: Partial<Record<JointName, [JointName | null, number]>> = {
  shL: ["elL", 0], elL: [null, -0.3], shR: ["elR", 0], elR: [null, -0.3],
  hpL: ["knL", 0], knL: [null, -0.44], hpR: ["knR", 0], knR: [null, -0.44],
};
const NEXT_BONE: Partial<Record<JointName, JointName>> = { shL: "elL", shR: "elR", hpL: "knL", hpR: "knR" };

type GlbRig = { hands?: THREE.Bone[]; update: (lift: number, time: number, grip: number) => void };
const norm = (n: string) => n.toLowerCase().replace(/^mixamorig\d*[:_]?/, "").replace(/[^a-z0-9]/g, "");

function bindRig(
  model: THREE.Object3D,
  joints: Record<JointName, THREE.Group>,
  root: THREE.Object3D,
  holder: THREE.Object3D
): GlbRig | null {
  const byName = new Map<string, THREE.Bone>();
  model.traverse((o) => {
    if ((o as THREE.Bone).isBone) {
      const k = norm(o.name);
      if (!byName.has(k)) byName.set(k, o as THREE.Bone);
    }
  });
  const bones: Partial<Record<JointName, THREE.Bone>> = {};
  for (const j of ORDER) {
    for (const a of ALIASES[j]) {
      const b = byName.get(a);
      if (b) { bones[j] = b; break; }
    }
  }
  if (!bones.hips || !bones.shL || !bones.shR || !bones.hpL || !bones.hpR) return null;

  const qRootInv = new THREE.Quaternion();
  const tq = new THREE.Quaternion();
  const tv = new THREE.Vector3();
  const rootQ = (o: THREE.Object3D, out: THREE.Quaternion) => out.copy(qRootInv).multiply(o.getWorldQuaternion(tq));
  const rootP = (o: THREE.Object3D, out: THREE.Vector3) => root.worldToLocal(o.getWorldPosition(out));

  // capture rest with the driver at zero rotation
  const saved = ORDER.map((j) => joints[j].rotation.clone());
  const savedY = joints.hips.position.y;
  for (const j of ORDER) joints[j].rotation.set(0, 0, 0);
  joints.hips.position.y = 0.94;
  root.updateWorldMatrix(true, true);
  root.getWorldQuaternion(qRootInv).invert();

  type Bind = { j: JointName; bone: THREE.Bone; pre: THREE.Quaternion }; // target = D(t) * pre
  const binds: Bind[] = [];
  for (const j of ORDER) {
    const bone = bones[j];
    if (!bone) continue;
    const dRest = rootQ(joints[j], new THREE.Quaternion());
    const bRest = rootQ(bone, new THREE.Quaternion());
    const align = new THREE.Quaternion();
    const seg = SEG_END[j];
    if (seg) {
      // driver segment direction
      const a = rootP(joints[j], new THREE.Vector3());
      const e = seg[0]
        ? rootP(joints[seg[0]], new THREE.Vector3())
        : root.worldToLocal(joints[j].localToWorld(new THREE.Vector3(0, seg[1], 0)));
      const dD = e.sub(a).normalize();
      // bone direction: towards the next mapped bone, else its first child bone
      const nb = NEXT_BONE[j] ? bones[NEXT_BONE[j]!] : bone.children.find((c) => (c as THREE.Bone).isBone);
      if (nb) {
        const bp = rootP(bone, new THREE.Vector3());
        const dB = rootP(nb, tv).sub(bp).normalize();
        align.setFromUnitVectors(dB, dD);
      }
    }
    binds.push({ j, bone, pre: dRest.invert().multiply(align).multiply(bRest) });
  }

  joints.hips.position.y = savedY;
  ORDER.forEach((j, i) => joints[j].rotation.copy(saved[i]));

  const D = new THREE.Quaternion();
  const P = new THREE.Quaternion();
  const hands = [byName.get("lefthand"), byName.get("righthand")].filter((b): b is THREE.Bone => !!b);
  const fingers = [...byName].flatMap(([name, bone]) => {
    const match = /^(left|right)hand(index|middle|ring|pinky)2$/.exec(name);
    if (!match) return [];
    const elbow = match[1] === "left" ? joints.elL : joints.elR;
    const phase = ["index", "middle", "ring", "pinky"].indexOf(match[2]) * 1.6;
    return [{ bone, elbow, phase, rest: bone.quaternion.clone() }];
  });
  return {
    hands: hands.length === 2 ? hands : undefined,
    update(lift: number, time: number, grip: number) {
      holder.position.y = lift;
      for (const { bone, elbow, phase, rest } of fingers) {
        const roll = Math.abs(elbow.rotation.y) / 1.4;
        bone.quaternion.copy(rest);
        bone.rotateX(roll * THREE.MathUtils.lerp(0.32 + 0.12 * Math.sin(time * 14 + phase), 0.12, grip));
      }
      root.updateWorldMatrix(true, true);
      root.getWorldQuaternion(qRootInv).invert();
      for (const { j, bone, pre } of binds) {
        rootQ(joints[j], D).multiply(pre); // desired bone orientation in root space
        rootQ(bone.parent!, P).invert();
        bone.quaternion.copy(P.multiply(D));
        bone.updateWorldMatrix(false, true);
      }
    },
  };
}
