"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { store } from "@/lib/store";
import { Timeline } from "@/lib/timeline";
import { createSky } from "./three/sky";
import { createAvatar } from "./three/avatar";
import { createRock, createDesk, createWoodDesk, createLaptop, createGrass, createCards } from "./three/props";
import { DEFAULTS, sceneKeys } from "./three/choreo";
import { site } from "@/content/site";

export default function Stage() {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const fgRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sky = createSky(skyRef.current!);

    const renderer = new THREE.WebGLRenderer({ canvas: fgRef.current!, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const home = new THREE.Vector3(0, 0, 12);
    camera.position.copy(home);
    const focus = new THREE.Vector3();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const gaze = new THREE.Vector2();
    let pointerInside = false;
    const trackMouse = (event: PointerEvent) => { pointerInside = event.pointerType === "mouse"; };
    const resetMouse = () => { pointerInside = false; };
    window.addEventListener("pointermove", trackMouse);
    document.documentElement.addEventListener("pointerleave", resetMouse);
    window.addEventListener("blur", resetMouse);

    const hemi = new THREE.HemisphereLight(0xf2f5ff, 0x8a8f99, 1.6);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(4, 6, 6);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xbfd4ff, 0.9);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const world = new THREE.Group();
    scene.add(world);

    const avatar = createAvatar();
    world.add(avatar.root);
    if (site.avatarModel.url) avatar.loadModel(site.avatarModel.url, site.avatarModel.rotateY);
    const rock = createRock();
    world.add(rock);
    const deskObj = createDesk();
    const desk = deskObj.group;
    world.add(desk);
    const deskFree = { x: 0, y: 0, z: 0, ry: 0, k: 1 };
    const Y = new THREE.Vector3(0, 1, 0);
    const off = new THREE.Vector3();
    const lapSmall = createLaptop();
    lapSmall.setLid(0.92);
    // flat on the thighs, keyboard toward him, screen facing him (we see the lid)
    lapSmall.group.scale.setScalar(0.42);
    lapSmall.group.position.set(0, 0.5, 0.36);
    lapSmall.group.rotation.set(0.05, Math.PI, 0);
    avatar.root.add(lapSmall.group);
    const grassGroup = new THREE.Group();
    const grass = createGrass();
    const lapBig = createLaptop();
    lapBig.group.scale.setScalar(1.6);
    lapBig.group.position.set(0, 0.004, 0.25);
    grassGroup.add(grass, lapBig.group);
    world.add(grassGroup);
    const cards = createCards(site.work.projects);
    world.add(cards);
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const work = document.getElementById("work")!;
    function cardAt(event: MouseEvent) {
      if (!cards.visible || (event.target as Element).closest("a, button")) return;
      pointer.set(2 * event.clientX / window.innerWidth - 1, 1 - 2 * event.clientY / window.innerHeight);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(cards.children, true)[0];
      if (!hit) return;
      // A card on the far side of the ring can be behind the character.
      if (hit.point.z < 0 && avatar.body.visible) {
        const blocker = ray.intersectObject(avatar.body, true).find(({ object }) => {
          for (let node: THREE.Object3D | null = object; node; node = node.parent) {
            if (!node.visible) return false;
          }
          return true;
        });
        if (blocker && blocker.distance < hit.distance) return;
      }
      return hit.object.userData.url as string;
    }
    let hovered: string | undefined;
    const clearHover = () => { hovered = undefined; work.style.cursor = ""; };
    function hoverCard(event: PointerEvent) {
      hovered = cardAt(event);
      work.style.cursor = hovered ? "pointer" : "";
    }
    function openCard(event: MouseEvent) {
      const url = cardAt(event);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    }
    work.addEventListener("pointerleave", clearHover);
    work.addEventListener("pointermove", hoverCard);
    work.addEventListener("click", openCard);
    const wood = createWoodDesk();
    world.add(wood.group);

    let tl: Timeline;
    const station = { x: 0, y: 0, scale: 0, angle: 0 };
    let halfH = 1;
    let halfW = 1;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * home.z;
      halfW = halfH * camera.aspect;
      sky.resize();
      store.vh = h;
      store.vw = w;
      const keys = sceneKeys(w, h);
      const seated = keys.find(key => key.v?.dch === 1)!.v!;
      station.x = seated.ax * halfW;
      station.y = seated.ay * halfH;
      station.scale = seated.s;
      station.angle = seated.ry;
      tl = new Timeline(keys, DEFAULTS, "sitType");
      if (process.env.NODE_ENV !== "production") (window as unknown as { __tl: Timeline }).__tl = tl;
      tl.measure();
    };
    resize();
    // pinned sections with a solid background: [first, last] scroll positions where they fill the screen
    let opaque: [number, number][] = [];
    const measureOpaque = () => {
      opaque = ["why", "dev", "process"].flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [[el.offsetTop, el.offsetTop + el.offsetHeight - window.innerHeight] as [number, number]] : [];
      });
    };
    measureOpaque();
    const ro = new ResizeObserver(() => {
      tl.measure();
      measureOpaque();
    });
    ro.observe(document.body);
    window.addEventListener("resize", resize);

    const unit = (s: number) => (s * 2 * halfH) / avatar.height; // world scale for a screen-height fraction
    const place = (o: THREE.Object3D, x: number, y: number, s: number) => {
      o.position.set(x * halfW, y * halfH, 0);
      o.scale.setScalar(unit(s));
    };

    // Draw the real hero materials before the snap, including skinned
    // meshes and the laptop. compile() alone misses first-draw GPU work.
    const canvas = renderer.domElement;
    canvas.style.visibility = "hidden";
    const prevOnLoad = THREE.DefaultLoadingManager.onLoad;
    let assetsReady = false;
    let primed = false;
    THREE.DefaultLoadingManager.onLoad = () => {
      prevOnLoad?.();
      assetsReady = true;
    };
    const clock = new THREE.Clock();
    const paperWorld = new THREE.Vector3();
    let raf = 0;
    let heroDark = false;

    // adaptive quality: if frames run long for a couple of seconds, lower render resolution a step
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    const LEVELS = [
      { sky: 0.8, fg: dpr },
      { sky: 0.65, fg: Math.min(dpr, 1.25) },
      { sky: 0.5, fg: Math.min(dpr, 1) * 0.85 },
    ];
    let level = 0;
    let ema = 16.7;
    let lastT = performance.now();
    let checkAt = 0;
    const adapt = (now: number) => {
      const dt = now - lastT;
      lastT = now;
      if (!checkAt) checkAt = now + 600;
      if (dt > 100) return; // tab switch or stall, not steady load
      ema += (dt - ema) * 0.05;
      if (now > checkAt) {
        checkAt = now + 1000;
        if (ema > 18.2 && level < LEVELS.length - 1) {
          level++;
          renderer.setPixelRatio(LEVELS[level].fg);
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          sky.resize(LEVELS[level].sky);
          ema = 16.7;
        }
      }
    };

    let lastTime = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (store.intro === 0) {
        // The backdrop stays still until the hands snap. Avoid two full
        // WebGL passes per frame while the browser composites the hands.
        if (primed) {
          if (!store.stageReady) {
            renderer.clear();
            canvas.style.visibility = "";
            store.stageReady = true;
          }
          return;
        }
        if (!assetsReady) return;
        desk.visible = wood.group.visible = cards.visible = grassGroup.visible = false;
        avatar.apply("sitType", "sitType", 0, 0);
        place(avatar.root, 0, 0, .4);
        renderer.render(scene, camera);
        // Prime the sky textures in their own WebGL context.
        sky.render();
        primed = true;
        return;
      }
      if (canvas.style.visibility) canvas.style.visibility = "";
      adapt(performance.now());
      const time = clock.getElapsedTime();
      const dt = Math.min(.08, time - lastTime);
      lastTime = time;
      const { v, poseA, poseB, t } = tl.sample(store.scroll);

      const intro = store.intro;
      const U = sky.uniforms;
      U.uTime.value = time;
      U.uReveal.value = Math.min(1, intro * 1.6);
      const heroNight = store.heroSky.night * v.hm;
      // Blend the two daylight photos first, then composite the night sky.
      const sunsetWeight = THREE.MathUtils.lerp(v.sunset, store.heroSky.sunset, v.hm);
      U.uSunset.value = Math.min(1, sunsetWeight / Math.max(.001, 1 - heroNight));
      U.uNight.value = v.night;
      U.uAurora.value = Math.max(v.aurora, heroNight);
      if (heroDark !== (heroNight > .45)) {
        heroDark = !heroDark;
        document.documentElement.classList.toggle("hero-night", heroDark);
      }
      U.uHaze.value = v.haze;
      U.uDrift.value = v.drift * 0.6 + (1 - intro) * -1.5; // preloader fly-through
      U.uPointer.value.set(store.pointer.x, store.pointer.y);
      // an opaque section fills the viewport: the sky is hidden, skip it
      const sc = store.scroll;
      const covered = opaque.some(([a, b]) => sc >= a + 2 && sc <= b - 2);
      if (!covered) sky.render();

      // lights follow the sky mood
      const sunset = sunsetWeight;
      const night = Math.max(U.uNight.value, U.uAurora.value);
      sun.color.setRGB(1, 1 - sunset * 0.25, 1 - sunset * 0.4).multiplyScalar(1 - night * 0.55);
      hemi.color.setRGB(0.95 - night * 0.5, 0.96 - night * 0.3 - sunset * 0.1, 1);
      rim.color.setRGB(.72 + sunset * .28 - night * .45, .86 - sunset * .29 + night * .14, 1 - sunset * .65);
      rim.intensity = 1.5 + sunset * .8 + night * 1.6;
      hemi.groundColor.setRGB(.36 + .13 * sunset, .34, .37 + .18 * night);
      sun.position.set(4 - 2 * sunset, 6 - 4 * sunset, 6);

      // The snap launches the rig from the flash. A short compression
      // on landing lets the torso settle before the laptop opens.
      const arrival = THREE.MathUtils.smoothstep(intro, 0, .74);
      const seat = THREE.MathUtils.smoothstep(intro, .22, .76);
      const jump = 4 * arrival * (1 - arrival);
      const settle = THREE.MathUtils.smoothstep(intro, .74, .98);
      const dip = .055 * Math.sin(Math.PI * settle);
      const reveal = THREE.MathUtils.smoothstep(intro, 0, .38);
      // Keep an invertible transform while the hidden skeleton binds.
      avatar.root.visible = v.av > 0.01 && reveal > 0;
      const pushing = (poseA === "push" ? 1 - t : 0) + (poseB === "push" ? t : 0);
      const size = v.s * THREE.MathUtils.lerp(1, Math.min(1, camera.aspect * 1.35), pushing);
      const stride = (v.ax + .7) * halfW / unit(size) * (2 * Math.PI / 1.55);
      // The timeline interpolates the two floor heights. Add a parabola
      // with zero displacement at both ends for the jump itself.
      const air = 4 * v.flight * (1 - v.flight);
      const arc = reduceMotion.matches ? 0 : .43;
      place(avatar.root, v.ax * arrival, v.ay * arrival + air * arc + .2 * jump - dip, size * (reveal || 1));
      avatar.root.rotation.set(v.rx, v.ry + store.pointer.x * 0.12 * (1 - v.dv) * (1 - v.wv) - .7 * jump, v.rz);
      if (seat < 1) avatar.apply("jump", "sitType", seat, time);
      else if (poseA === "leap" && poseB === "touchdown") {
        if (t < .42) avatar.apply("leap", "airborne", THREE.MathUtils.smoothstep(t, 0, .42), time);
        else avatar.apply("airborne", "touchdown", THREE.MathUtils.smoothstep(t, .42, 1), time);
      } else avatar.apply(poseA, poseB, t, time, stride);
      avatar.shadow.visible = ["stand", "explain", "land", "look", "walk", "coil", "launch", "touchdown", "stretchPrep", "stretch", "rightStretch"].includes(t < 0.5 ? poseA : poseB) && Math.abs(v.rx) < 0.2;
      avatar.shadow.material.opacity = THREE.MathUtils.clamp(1 - air * 2, 0, 1);
      const laptopIn = THREE.MathUtils.smoothstep(intro, .56, .84);
      lapSmall.group.visible = v.lap > 0.01 && laptopIn > 0;
      lapSmall.group.scale.setScalar(.49 * laptopIn * THREE.MathUtils.smoothstep(v.lap, 0, .95));
      lapSmall.setLid(.92 * THREE.MathUtils.smoothstep(intro, .68, 1));

      const perch = THREE.MathUtils.smoothstep(intro, .12, .7);
      rock.visible = v.rv > 0.01 && perch > 0;
      place(rock, v.rkx, v.rky - (1 - perch) * .85 - (1 - v.rv) * .6, v.rks * Math.max(.001, v.rv));
      rock.rotation.y = v.rkr;
      rock.position.z = -0.25 * unit(v.rks);

      // desk: either attached in front of the avatar (he faces it) or left where it was
      desk.visible = v.dv > 0.01 && v.flight < .82;
      deskObj.chair.visible = v.dch > 0.5;
      deskObj.legs.visible = deskObj.chair.visible;
      const chair = deskObj.chair;
      chair.position.set(-.22 * v.chairRoll, 0, .66 + .79 * v.chairRoll);
      chair.rotation.y = -.62 * v.chairRoll;
      if (v.dch > .5) {
        const k = unit(station.scale);
        const angle = station.angle;
        deskFree.x = station.x + Math.sin(angle) * .66 * k;
        deskFree.y = station.y;
        deskFree.z = Math.cos(angle) * .66 * k;
        deskFree.ry = angle + Math.PI;
        deskFree.k = k;
      } else {
        const k = unit(size);
        if (pushing > 0) {
          // The near edge is 0.4 from the center and the top surface is at 0.785.
          avatar.palmCenter(off);
          off.set(0, off.y - .82, off.z + .454).multiplyScalar(k);
        } else {
          off.set(0, 0, 0.66 * k);
        }
        off.applyAxisAngle(Y, v.ry);
        deskFree.x = avatar.root.position.x + off.x;
        deskFree.y = avatar.root.position.y + off.y;
        deskFree.z = off.z;
        deskFree.ry = v.ry + Math.PI;
        deskFree.k = k;
      }
      desk.position.set(deskFree.x, deskFree.y - 2.6 * halfH * THREE.MathUtils.smoothstep(v.flight, 0, .82), deskFree.z);
      desk.rotation.y = deskFree.ry;
      desk.scale.setScalar(deskFree.k * Math.max(0.001, v.dv));

      cards.visible = v.cv > 0.01;
      // Keep the project navigation above the avatar on narrow screens.
      const layer = cards.visible ? "1" : "";
      if (renderer.domElement.style.zIndex !== layer) renderer.domElement.style.zIndex = layer;
      cards.position.set(0, v.cy * halfH, 0);
      cards.scale.setScalar(v.cv * (halfH / 3.2) * v.cs * Math.min(1.08, camera.aspect * 1.13));
      cards.rotation.set(.085, v.crot, -.055);
      if (cards.visible) {
        for (const pivot of cards.children) {
          const mesh = pivot.children[0];
          const facing = Math.cos(v.crot + pivot.rotation.y);
          const active = hovered === mesh.userData.url;
          const scale = THREE.MathUtils.damp(mesh.scale.y, active ? 1.12 : .94, 13, dt);
          mesh.scale.set(facing < 0 ? -scale : scale, scale, 1);
          const material = (mesh as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material;
          material.opacity = THREE.MathUtils.damp(material.opacity, active ? 1 : .71 + .29 * facing, 10, dt);
        }
      }

      grassGroup.visible = v.gv > 0.01;
      grassGroup.position.set(v.gx * halfW, v.gy * halfH, 0);
      grassGroup.scale.setScalar(v.gs * (halfH / 3.2));
      grassGroup.rotation.set(v.grx, 0, 0);
      lapBig.setLid(v.lid);

      // wood desk: keep the chair, keys and display on the avatar’s forward axis
      wood.group.visible = v.wv > 0.01;
      {
        const k = unit(v.s);
        off.set(Math.sin(v.ry), 0, Math.cos(v.ry)).multiplyScalar(0.66 * k);
        wood.group.position.set(avatar.root.position.x + off.x, avatar.root.position.y, off.z);
        wood.group.rotation.set(0, v.ry + Math.PI, 0);
        wood.group.scale.setScalar(k * Math.max(0.001, v.wv));
      }
      // Orbit about the keyboard while preserving its off-centre screen position.
      // Scroll controls the main arc. Pointer input adds a damped look-around.
      const orbit = reduceMotion.matches ? 0 : v.orbit;
      const tracking = orbit > 0 && hover.matches && pointerInside;
      const px = camera.aspect < 1 ? store.pointer.x : (store.pointer.x + .42) * 1.65;
      gaze.x = THREE.MathUtils.damp(gaze.x, tracking ? THREE.MathUtils.clamp(px, -1, 1) : 0, 6, dt);
      gaze.y = THREE.MathUtils.damp(gaze.y, tracking ? store.pointer.y : 0, 6, dt);
      camera.position.copy(home);
      camera.quaternion.identity();
      if (orbit > 0) {
        const compact = camera.aspect < 1.25;
        focus.copy(desk.position);
        focus.x -= deskFree.k * .35;
        focus.y += deskFree.k * .73;
        const yaw = orbit * (v.yaw + gaze.x * .27) * (compact ? .72 : 1);
        const elevation = orbit * (.115 + gaze.y * .135);
        camera.rotation.set(-elevation, yaw, 0, "YXZ");
        camera.position.sub(focus).applyQuaternion(camera.quaternion)
          .multiplyScalar(1 - orbit * (compact ? .012 : .054)).add(focus);
      }
      // dive into the sketch: scale the world around the paper and bring it to the center
      world.scale.setScalar(1);
      world.position.set(0, 0, 0);
      world.rotation.set(0.32 * v.wv + 0.26 * pushing, 0, 0);
      if (v.zoom > 0.001) {
        const z = v.zoom;
        const k = 1 + z * z * 14;
        world.rotation.x = THREE.MathUtils.lerp(world.rotation.x, 0.9, z); // tilt the desk up toward the camera
        world.updateMatrixWorld(true);
        wood.paper.getWorldPosition(paperWorld); // paper position at scale 1
        // paper ends at P*(1-z) (screen center when z=1): pos = P*(1-z) - P*k
        world.scale.setScalar(k);
        world.position.set(paperWorld.x * (1 - z - k), paperWorld.y * (1 - z - k), paperWorld.z * (1 - k) * 0.5);
      }

      renderer.render(scene, camera);
      store.stageReady = true;
    };
    loop();

    return () => {
      store.stageReady = false;
      document.documentElement.classList.remove("hero-night");
      cancelAnimationFrame(raf);
      work.removeEventListener("pointerleave", clearHover);
      work.removeEventListener("pointermove", hoverCard);
      work.removeEventListener("click", openCard);
      window.removeEventListener("pointermove", trackMouse);
      document.documentElement.removeEventListener("pointerleave", resetMouse);
      window.removeEventListener("blur", resetMouse);
      window.removeEventListener("resize", resize);
      THREE.DefaultLoadingManager.onLoad = prevOnLoad;
      ro.disconnect();
      renderer.dispose();
      sky.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={skyRef} className="stage-sky" aria-hidden />
      <canvas ref={fgRef} className="stage-fg" aria-hidden />
    </>
  );
}
