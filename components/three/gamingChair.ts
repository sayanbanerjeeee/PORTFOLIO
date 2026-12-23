import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Local origin is the floor under the hips. The sitter faces -Z.
export function createGamingChair() {
  const chair = new THREE.Group();
  const upholstery = new THREE.MeshStandardMaterial({ color: 0x303345, roughness: .8 });
  const shell = new THREE.MeshStandardMaterial({ color: 0x181c29, roughness: .41 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x777e92, metalness: .52, roughness: .34 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x845df5, emissive: 0x4820af, roughness: .42 });
  const inset = new THREE.MeshStandardMaterial({ color: 0x0a0c13 });
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  function part(geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number,
                pitch = 0, yaw = 0, roll = 0) {
    geo.rotateX(pitch).rotateY(yaw).rotateZ(roll).translate(x, y, z);
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat)!.push(geo.index ? geo.toNonIndexed() : geo);
  }
  const cushion = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w,h,d,3,r);
  const axle = (r: number, length: number) => new THREE.CylinderGeometry(r,r,length,18);
  const seam = (points: number[][], radius: number) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x,y,z]) => new THREE.Vector3(x,y,z))), 26, radius, 7);

  // Sculpted back with shoulder wings, lumbar roll and a separate neck pillow.
  const outline = new THREE.Shape();
  outline.moveTo(-.18,0);
  outline.lineTo(-.21,.35);
  outline.bezierCurveTo(-.22,.49,-.33,.55,-.24,.64);
  outline.lineTo(-.165,.8);
  outline.quadraticCurveTo(-.14,.85,-.09,.85);
  outline.lineTo(.09,.85);
  outline.quadraticCurveTo(.14,.85,.165,.8);
  outline.lineTo(.24,.64);
  outline.bezierCurveTo(.33,.55,.22,.49,.21,.35);
  outline.lineTo(.18,0);
  outline.closePath();
  part(new THREE.ExtrudeGeometry(outline,{depth:.046,bevelThickness:.018,bevelSize:.017,bevelSegments:4}),shell,0,.45,.175,.135);
  // Inset spine and twin harness slots visible during the rear three-quarter view.
  part(cushion(.265,.53,.036,.017),inset,0,.866,.295,.135);
  part(cushion(.235,.49,.03,.014),upholstery,0,.866,.302,.135);
  for (const sign of [-1,1]) {
    part(cushion(.099,.044,.024,.012),metal,sign*.093,1.045,.336,.135,0,sign*.16);
    part(cushion(.084,.031,.024,.011),inset,sign*.093,1.045,.341,.135,0,sign*.16);
    part(seam([[sign*.155,.66,.27],[sign*.177,.87,.299],[sign*.208,1.038,.322],[sign*.147,1.188,.343]],.005),trim,0,0,0);
  }
  part(cushion(.37,.64,.102,.05),upholstery,0,.805,.19,.135);
  part(cushion(.36,.165,.13,.06),upholstery,0,.602,.111,.11);
  part(cushion(.32,.156,.133,.055),upholstery,0,1.203,.194,.14);
  part(cushion(.168,.014,.009,.004),trim,0,1.209,.126,.14);
  part(cushion(.5,.075,.474,.035),shell,0,.389,0);
  part(cushion(.49,.085,.49,.04),upholstery,0,.442,0);

  for (const side of [-1,1]) {
    const x = side * .224;
    part(cushion(.092,.452,.156,.044),shell,x*.83,.743,.148,.17,-side*.32,-side*.075);
    part(cushion(.11,.233,.151,.052),upholstery,x,1.007,.209,.27,-side*.31,-side*.24);
    part(cushion(.082,.09,.401,.039),shell,x,.468,-.012,-.1);
    part(seam([[.23,.49,.143],[.24,.71,.164],[.263,.93,.192],[.28,1.033,.23],[.267,1.1,.261],[.18,1.253,.29],[.135,1.296,.296]]
      .map(([a,b,c]) => [side*a,b,c]),.008),trim,0,0,0);
    part(cushion(.012,.018,.38,.006),trim,side*.249,.423,-.019);
    // Recline hinge and height-adjustable armrest.
    part(axle(.052,.04),shell,x,.5,.148,0,0,Math.PI/2);
    part(axle(.029,.043),metal,x,.5,.148,0,0,Math.PI/2);
    part(cushion(.045,.237,.06,.012),shell,side*.273,.512,.018,-.13);
    part(cushion(.034,.087,.041,.009),metal,side*.273,.636,.001);
    part(cushion(.087,.046,.244,.021),upholstery,side*.273,.678,-.04);
    part(cushion(.056,.009,.154,.004),trim,side*.273,.652,-.042);
  }
  part(axle(.108,.056),shell,0,.341,0);
  part(axle(.033,.21),metal,0,.218,0);
  part(axle(.049,.146),shell,0,.166,0);
  part(axle(.05,.012),trim,0,.233,0);
  part(axle(.076,.061),shell,0,.123,0);
  for (let i=0; i<5; i++) {
    const angle = i*2*Math.PI/5 + .2;
    const x = Math.sin(angle), z = Math.cos(angle);
    part(cushion(.055,.04,.307,.015),shell,.169*x,.109,.169*z,.145,angle);
    part(axle(.018,.045),metal,.31*x,.068,.31*z);
    for (const offset of [-.017,.017]) {
      part(axle(.036,.025),inset,.31*x + offset*z,.036,.31*z - offset*x,Math.PI/2,angle+Math.PI/2);
    }
    part(axle(.019,.063),metal,.31*x,.036,.31*z,Math.PI/2,angle+Math.PI/2);
  }
  // Keep the static chair to one draw per material.
  for (const [mat, geometries] of batches) {
    chair.add(new THREE.Mesh(mergeGeometries(geometries), mat));
  }
  return chair;
}
