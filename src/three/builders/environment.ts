import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import { createHighwayRoadTexture, createWheelchairPathTexture } from '../textures';
import { createLowPolyTree, createLowPolyVehicle, createStreetLamp, tagBuilding } from './helpers';

export interface EnvironmentRefs {
  animatedCars: { mesh: THREE.Group; speed: number; minX: number; maxX: number }[];
  clouds: THREE.Group[];
  stars: THREE.Points;
  nightLights: THREE.PointLight[];
}

export function buildEnvironment(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): EnvironmentRefs {
  const envGroup = new THREE.Group();
  envGroup.name = 'Environment';

  // 1. Extended Terrain Ground
  const outerGroundGeo = new THREE.PlaneGeometry(600, 600);
  outerGroundGeo.rotateX(-Math.PI / 2);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0x95d182,
    roughness: 0.96,
    metalness: 0.0,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.position.y = -0.1;
  outerGround.receiveShadow = true;
  envGroup.add(outerGround);

  // Main School Campus Footprint matching the elongated rectangle in 09.jpg (78 wide x 190 long)
  const campusSoilBase = new THREE.Mesh(
    new THREE.BoxGeometry(78.4, 0.5, 190.4),
    mats.soilMat
  );
  campusSoilBase.position.set(-1, -0.32, 0);
  envGroup.add(campusSoilBase);

  const campusPadGeo = new THREE.BoxGeometry(78, 0.24, 190);
  const campusPad = new THREE.Mesh(campusPadGeo, mats.grassMat);
  campusPad.position.set(-1, -0.08, 0);
  campusPad.receiveShadow = true;
  envGroup.add(campusPad);

  // Continuous Chiang Mai Mountain Ridge Backdrop
  const mountainMatBack = new THREE.MeshStandardMaterial({
    color: 0x5c8f73,
    roughness: 0.95,
    flatShading: true,
  });
  const mountainMatFront = new THREE.MeshStandardMaterial({
    color: 0x6ea378,
    roughness: 0.95,
    flatShading: true,
  });
  const ridgeConfigs: [number, number, number, number, boolean][] = [
    [-190, -210, 78, 42, false],
    [-115, -220, 92, 54, true],
    [-40, -215, 82, 46, false],
    [35, -225, 96, 58, true],
    [115, -217, 86, 48, false],
    [195, -205, 76, 40, true],
    [-205, -120, 66, 32, false],
    [205, -115, 68, 34, false],
  ];
  for (const [hx, hz, hr, hh, front] of ridgeConfigs) {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(hr, hh, 7),
      front ? mountainMatFront : mountainMatBack
    );
    hill.position.set(hx, hh * 0.44 - 2, hz);
    hill.rotation.y = hx * 0.08;
    envGroup.add(hill);
  }

  // 2. Highway 1001 along Front / West edge (Z = +102)
  const highwayGroup = new THREE.Group();
  const roadTex = createHighwayRoadTexture(maxAnisotropy);
  const hwyMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.85,
    metalness: 0.05,
  });
  const hwyMesh = new THREE.Mesh(new THREE.BoxGeometry(360, 0.16, 13.0), hwyMat);
  hwyMesh.position.set(0, 0.04, 102);
  hwyMesh.receiveShadow = true;
  highwayGroup.add(hwyMesh);

  const median = new THREE.Mesh(new THREE.BoxGeometry(360, 0.22, 1.4), mats.curbMat);
  median.position.set(0, 0.08, 102);
  highwayGroup.add(median);

  const shrubGeo = new THREE.DodecahedronGeometry(0.45, 0);
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85, flatShading: true });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.8, flatShading: true });
  for (let mx = -96; mx <= 96; mx += 8) {
    const s = new THREE.Mesh(shrubGeo, mx % 16 === 0 ? flowerMat : shrubMat);
    s.position.set(mx, 0.4, 102);
    highwayGroup.add(s);
  }

  // Entrance Apron connecting Highway 1001 to Gate & Wheelchair Walkway
  const apron = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 8), mats.roadMat);
  apron.position.set(-11, 0.03, 95);
  apron.receiveShadow = true;
  highwayGroup.add(apron);

  tagBuilding(highwayGroup, 'highway-1001');
  envGroup.add(highwayGroup);

  // Animated cars on Highway 1001
  const animatedCars: EnvironmentRefs['animatedCars'] = [];
  const carSpecs: { x: number; z: number; dir: 1 | -1; color: number; type: 'car' | 'van' | 'pickup'; speed: number }[] = [
    { x: -60, z: 99.0, dir: 1, color: 0xef4444, type: 'car', speed: 12 },
    { x: 25, z: 99.0, dir: 1, color: 0x3b82f6, type: 'pickup', speed: 10 },
    { x: 75, z: 105.0, dir: -1, color: 0xf8fafc, type: 'van', speed: 11 },
    { x: -20, z: 105.0, dir: -1, color: 0xf59e0b, type: 'car', speed: 13.5 },
  ];
  for (const spec of carSpecs) {
    const car = createLowPolyVehicle(spec.color, spec.type, mats);
    car.position.set(spec.x, 0.12, spec.z);
    if (spec.dir === -1) car.rotation.y = Math.PI;
    envGroup.add(car);
    animatedCars.push({ mesh: car, speed: spec.speed * spec.dir, minX: -125, maxX: 125 });
  }

  // 3. Single Main Straight Road (X = -10.0) & Parallel 2m Wheelchair Walkway on Left (X = -13.7)
  // Running continuously from Front Entrance (Z = +95) all the way to Rear Exit (Z = -95)
  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.1, 190), mats.roadMat);
  mainRoad.position.set(-10.0, 0.05, 0);
  mainRoad.receiveShadow = true;
  envGroup.add(mainRoad);

  const dashGeo = new THREE.BoxGeometry(0.2, 0.02, 2.2);
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.7 });
  for (let dz = -92; dz <= 92; dz += 5) {
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(-10.0, 0.105, dz);
    envGroup.add(dash);
  }

  // Parallel 2m Wheelchair Walkway on Left of Single Road
  const wheelchairGroup = new THREE.Group();
  const wcTex = createWheelchairPathTexture(maxAnisotropy);
  wcTex.repeat.set(1, 18);
  const wcMat = new THREE.MeshStandardMaterial({
    map: wcTex,
    roughness: 0.65,
    metalness: 0.05,
  });
  const wcDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 190), mats.concreteMat);
  wcDeck.position.set(-13.7, 0.06, 0);
  wcDeck.receiveShadow = true;
  wheelchairGroup.add(wcDeck);

  const wcSurface = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 190), wcMat);
  wcSurface.rotation.x = -Math.PI / 2;
  wcSurface.position.set(-13.7, 0.13, 0);
  wcSurface.receiveShadow = true;
  wheelchairGroup.add(wcSurface);

  const curbDivider = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 190), mats.curbMat);
  curbDivider.position.set(-14.9, 0.07, 0);
  wheelchairGroup.add(curbDivider);

  tagBuilding(wheelchairGroup, 'wheelchair-walkway');
  envGroup.add(wheelchairGroup);

  // 4. Perimeter Fence (Front Z = +92, Back Z = -94, Left X = -39, Right X = +37)
  const pillarGeo = new THREE.BoxGeometry(0.6, 2.1, 0.6);
  const wallPanelGeo = new THREE.BoxGeometry(5.5, 1.25, 0.22);
  const railGeo = new THREE.BoxGeometry(5.5, 0.72, 0.14);

  const buildFenceLine = (x1: number, z1: number, x2: number, z2: number, hasFrontRail = false) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const dist = Math.hypot(dx, dz);
    const segments = Math.max(1, Math.round(dist / 6));
    const angle = Math.atan2(dx, dz);
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const px = x1 + dx * t;
      const pz = z1 + dz * t;
      const pillar = new THREE.Mesh(pillarGeo, mats.whiteWallMat);
      pillar.position.set(px, 1.05, pz);
      pillar.castShadow = true;
      envGroup.add(pillar);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), mats.whiteWallMat);
      cap.position.set(px, 2.25, pz);
      envGroup.add(cap);

      if (i < segments) {
        const mx = px + (dx / segments) * 0.5;
        const mz = pz + (dz / segments) * 0.5;
        const seg = new THREE.Mesh(wallPanelGeo, mats.whiteWallMat);
        seg.position.set(mx, 0.62, mz);
        seg.rotation.y = angle + Math.PI / 2;
        envGroup.add(seg);

        if (hasFrontRail) {
          const rail = new THREE.Mesh(railGeo, mats.darkWoodMat);
          rail.position.set(mx, 1.5, mz);
          rail.rotation.y = angle + Math.PI / 2;
          envGroup.add(rail);
        }
      }
    }
  };

  // Front fence: LEFT side (-39..-16) is OPEN so visitors can enter ร้านหลานย่า directly from Highway 1001!
  // Right side has entrance gate gap (-16..-6.5) and School Sign gap (+1.0..+13.0) so the sign protrudes cleanly from the fence line
  buildFenceLine(-6.5, 92, 1.0, 92, true);
  buildFenceLine(13.0, 92, 37, 92, true);
  // Left & Right side fences
  buildFenceLine(-39, 92, -39, -94);
  buildFenceLine(37, 92, 37, -94);
  // Rear fence with rear exit gate gap X = -16 .. -6.5
  buildFenceLine(-39, -94, -16, -94);
  buildFenceLine(-6.5, -94, 37, -94);

  // Rear Exit Gate Pillars (ทางออกด้านหลังโรงเรียน)
  for (const rx of [-15.5, -6.8]) {
    const rPillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.0, 0.95), mats.whiteWallMat);
    rPillar.position.set(rx, 1.5, -94);
    rPillar.castShadow = true;
    envGroup.add(rPillar);
    const rCap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), mats.whiteWallMat);
    rCap.position.set(rx, 3.2, -94);
    envGroup.add(rCap);
  }

  // 5. Instanced Perimeter & Campus Trees (matching 09.jpg lush borders)
  const treeGroup = new THREE.Group();
  const treePositions: { x: number; z: number; scale: number; tint: number }[] = [];
  const palette = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d, 0xfacc15];

  // Right perimeter trees (โซนขวา ต้นไม้รอบรั้ว)
  for (let z = -90; z <= 88; z += 11) {
    treePositions.push({
      x: 34.5 + Math.sin(z) * 0.9,
      z,
      scale: 1.0 + Math.abs(Math.cos(z)) * 0.45,
      tint: z % 22 === 0 ? 0xfacc15 : palette[Math.abs(Math.round(z)) % 4],
    });
  }
  // Left perimeter trees
  for (let z = -90; z <= 88; z += 12) {
    treePositions.push({
      x: -36.5 + Math.cos(z) * 0.8,
      z,
      scale: 0.95 + Math.abs(Math.sin(z)) * 0.35,
      tint: palette[Math.abs(Math.round(z)) % 4],
    });
  }
  // Back perimeter trees (excluding rear exit gap)
  for (let x = -34; x <= 34; x += 9) {
    if (x > -17 && x < -5) continue;
    treePositions.push({
      x,
      z: -91 + Math.sin(x) * 0.8,
      scale: 1.0 + Math.abs(Math.cos(x)) * 0.3,
      tint: palette[Math.abs(Math.round(x)) % 5],
    });
  }
  // Front-right & Front-roadside trees visible in 09.jpg
  const extraTrees: [number, number, number, number][] = [
    [-4, 78, 1.35, 0x15803d],
    [-3, 68, 1.15, 0x16a34a],
    [23, 86, 1.25, 0xfacc15],
    [17, 86, 1.15, 0x22c55e],
    [28, 72, 1.25, 0x16a34a],
    [14, 75, 1.1, 0x15803d],
    [-32, 86, 1.15, 0x22c55e],
    [-19, 86, 1.05, 0x16a34a],
  ];
  for (const [x, z, s, c] of extraTrees) {
    treePositions.push({ x, z, scale: s, tint: c });
  }

  const count = treePositions.length;
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.4, 6);
  trunkGeo.translate(0, 1.2, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, flatShading: true });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const crownGeo = new THREE.DodecahedronGeometry(1.7, 0);
  crownGeo.translate(0, 3.3, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, count);
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorObj = new THREE.Color();

  treePositions.forEach((tp, idx) => {
    dummy.position.set(tp.x, 0, tp.z);
    dummy.scale.setScalar(tp.scale);
    dummy.rotation.y = (idx * 1.37) % (Math.PI * 2);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownInst.setMatrixAt(idx, dummy.matrix);

    colorObj.setHex(tp.tint);
    crownInst.setColorAt(idx, colorObj);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();

  treeGroup.add(trunkInst);
  treeGroup.add(crownInst);

  for (const [hx, hz] of [[33, 18], [33, 27], [33, 9]]) {
    const heroTree = createLowPolyTree(1.25, hz === 18 ? 0xfacc15 : 0x22c55e, 'round');
    heroTree.position.set(hx, 0, hz);
    treeGroup.add(heroTree);
  }
  tagBuilding(treeGroup, 'perimeter-trees');
  envGroup.add(treeGroup);

  // 6. Street Lamps along Highway 1001 & single main campus road + wheelchair path
  const lampSpecs: [number, number, number][] = [
    [-32, 96, Math.PI / 2],
    [-10, 96, Math.PI / 2],
    [12, 96, Math.PI / 2],
    [32, 96, Math.PI / 2],
    [-7.1, 76, Math.PI],
    [-15.2, 58, 0],
    [-7.1, 40, Math.PI],
    [-15.2, 22, 0],
    [-7.1, 4, Math.PI],
    [-15.2, -14, 0],
    [-7.1, -32, Math.PI],
    [-15.2, -50, 0],
    [-7.1, -68, Math.PI],
    [-15.2, -84, 0],
  ];
  for (const [lx, lz, rot] of lampSpecs) {
    const lamp = createStreetLamp(mats);
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;
    envGroup.add(lamp);
  }

  // Budgeted Warm PointLights for Night Illumination
  const nightLights: THREE.PointLight[] = [];
  const lightSpots: [number, number, number, number][] = [
    [-11, 6.5, 90, 24],     // Entrance gate
    [7, 6.0, 86, 22],       // School Sign & Buddha
    [-25, 6.0, 81, 22],     // Larn-Ya Cafe
    [10, 8.5, 62, 32],      // Flagpole & Front Lawn
    [12, 9.0, 40, 42],      // Academic Courtyard
    [10, 8.5, -12, 34],     // Dome Courtyard
    [12, 8.0, -64, 38],     // Rear Dormitories
    [-24, 6.5, 22, 32],     // Left Farm Zone mid
    [-24, 6.5, -45, 32],    // Left Farm Zone back
  ];
  for (const [px, py, pz, dist] of lightSpots) {
    const pl = new THREE.PointLight(0xffcf70, 0, dist, 1.6);
    pl.position.set(px, py, pz);
    envGroup.add(pl);
    nightLights.push(pl);
  }

  // 7. Clouds
  const clouds: THREE.Group[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < 7; i++) {
    const cg = new THREE.Group();
    const puffs = [
      [0, 0, 0, 3.2],
      [-2.8, -0.4, 0.3, 2.4],
      [2.9, -0.5, -0.2, 2.3],
      [1.1, 0.8, 0.6, 2.2],
    ];
    for (const [cx, cy, cz, cr] of puffs) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), cloudMat);
      puff.position.set(cx, cy, cz);
      cg.add(puff);
    }
    cg.position.set(-90 + i * 32, 40 + (i % 3) * 4, -85 + (i % 4) * 42);
    envGroup.add(cg);
    clouds.push(cg);
  }

  // 8. Night Starfield
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 205 + Math.random() * 30;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 15;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfef9c3,
    size: 1.5,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  envGroup.add(stars);

  scene.add(envGroup);

  return {
    animatedCars,
    clouds,
    stars,
    nightLights,
  };
}
