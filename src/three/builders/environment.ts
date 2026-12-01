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
  const outerGroundGeo = new THREE.PlaneGeometry(560, 560);
  outerGroundGeo.rotateX(-Math.PI / 2);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0x95d182,
    roughness: 0.96,
    metalness: 0.0,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.position.y = -0.08;
  outerGround.receiveShadow = true;
  envGroup.add(outerGround);

  // Main School Campus Grass Pad
  const campusPadGeo = new THREE.BoxGeometry(156, 0.24, 144);
  const campusPad = new THREE.Mesh(campusPadGeo, mats.grassMat);
  campusPad.position.set(0, -0.1, -6);
  campusPad.receiveShadow = true;
  envGroup.add(campusPad);

  // Continuous Chiang Mai Mountain Ridge Backdrop (matching upper horizon of 06.PNG)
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
    [-190, -185, 78, 42, false],
    [-115, -195, 92, 54, true],
    [-40, -190, 82, 46, false],
    [35, -200, 96, 58, true],
    [115, -192, 86, 48, false],
    [195, -182, 76, 40, true],
    [-205, -100, 66, 32, false],
    [205, -95, 68, 34, false],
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

  // 2. Highway 1001 (Front / West along Z = +76)
  const highwayGroup = new THREE.Group();
  const roadTex = createHighwayRoadTexture(maxAnisotropy);
  const hwyMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.85,
    metalness: 0.05,
  });
  const hwyMesh = new THREE.Mesh(new THREE.BoxGeometry(360, 0.16, 13.5), hwyMat);
  hwyMesh.position.set(0, 0.04, 76);
  hwyMesh.receiveShadow = true;
  highwayGroup.add(hwyMesh);

  // Median strip with flowering shrubs
  const median = new THREE.Mesh(new THREE.BoxGeometry(360, 0.22, 1.4), mats.curbMat);
  median.position.set(0, 0.08, 76);
  highwayGroup.add(median);

  const shrubGeo = new THREE.DodecahedronGeometry(0.45, 0);
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85, flatShading: true });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.8, flatShading: true });
  for (let mx = -96; mx <= 96; mx += 8) {
    const s = new THREE.Mesh(shrubGeo, mx % 16 === 0 ? flowerMat : shrubMat);
    s.position.set(mx, 0.4, 76);
    highwayGroup.add(s);
  }

  // Entrance Apron connecting Highway 1001 to Gate & Wheelchair Walkway
  const apron = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 9), mats.roadMat);
  apron.position.set(-5.2, 0.03, 67.5);
  apron.receiveShadow = true;
  highwayGroup.add(apron);

  tagBuilding(highwayGroup, 'highway-1001');
  envGroup.add(highwayGroup);

  // Animated cars on Highway 1001
  const animatedCars: EnvironmentRefs['animatedCars'] = [];
  const carSpecs: { x: number; z: number; dir: 1 | -1; color: number; type: 'car' | 'van' | 'pickup'; speed: number }[] = [
    { x: -60, z: 73.0, dir: 1, color: 0xef4444, type: 'car', speed: 12 },
    { x: 25, z: 73.0, dir: 1, color: 0x3b82f6, type: 'pickup', speed: 10 },
    { x: 75, z: 79.0, dir: -1, color: 0xf8fafc, type: 'van', speed: 11 },
    { x: -20, z: 79.0, dir: -1, color: 0xf59e0b, type: 'car', speed: 13.5 },
  ];
  for (const spec of carSpecs) {
    const car = createLowPolyVehicle(spec.color, spec.type, mats);
    car.position.set(spec.x, 0.12, spec.z);
    if (spec.dir === -1) car.rotation.y = Math.PI;
    envGroup.add(car);
    animatedCars.push({ mesh: car, speed: spec.speed * spec.dir, minX: -125, maxX: 125 });
  }

  // 3. Single Main Road & Parallel 2m Wheelchair Walkway (Front Gate Z=+66 -> Rear Exit Z=-78)
  const addRoadSegment = (x: number, z: number, w: number, d: number) => {
    const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mats.roadMat);
    road.position.set(x, 0.04, z);
    road.receiveShadow = true;
    envGroup.add(road);

    const len = d;
    const dashCount = Math.floor(len / 5);
    const dashGeo = new THREE.BoxGeometry(0.22, 0.02, 2.2);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.7 });
    for (let i = 0; i < dashCount; i++) {
      const offset = -len / 2 + 2.5 + i * 5;
      const dash = new THREE.Mesh(dashGeo, dashMat);
      dash.position.set(x, 0.095, z + offset);
      envGroup.add(dash);
    }
  };

  // One single straight main campus road from Front Gate to Rear Exit
  addRoadSegment(-3.5, -6, 5.2, 144);

  // Parallel 2-meter Wheelchair Walkway on the LEFT side of the single road
  const wheelchairGroup = new THREE.Group();
  const wcTex = createWheelchairPathTexture(maxAnisotropy);
  const wcMat = new THREE.MeshStandardMaterial({
    map: wcTex,
    roughness: 0.65,
    metalness: 0.05,
  });
  const wcDeck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 144), mats.concreteMat);
  wcDeck.position.set(-7.3, 0.05, -6);
  wcDeck.receiveShadow = true;
  wheelchairGroup.add(wcDeck);

  const wcSurface = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 144), wcMat);
  wcSurface.rotation.x = -Math.PI / 2;
  wcSurface.position.set(-7.3, 0.125, -6);
  wcSurface.receiveShadow = true;
  wheelchairGroup.add(wcSurface);

  // Subtle low green border strip separating left-side buildings from wheelchair path
  const curbDivider = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 144), mats.curbMat);
  curbDivider.position.set(-8.5, 0.06, -6);
  wheelchairGroup.add(curbDivider);

  tagBuilding(wheelchairGroup, 'wheelchair-walkway');
  envGroup.add(wheelchairGroup);

  // 4. White-Pillared Perimeter Fence (Front Gate & Rear Exit Gate openings at X = -10.5 .. +0.5)
  const pillarGeo = new THREE.BoxGeometry(0.65, 2.2, 0.65);
  const wallPanelGeo = new THREE.BoxGeometry(5.5, 1.3, 0.22);
  const railGeo = new THREE.BoxGeometry(5.5, 0.75, 0.14);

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
      pillar.position.set(px, 1.1, pz);
      pillar.castShadow = true;
      envGroup.add(pillar);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), mats.whiteWallMat);
      cap.position.set(px, 2.35, pz);
      envGroup.add(cap);

      if (i < segments) {
        const mx = px + (dx / segments) * 0.5;
        const mz = pz + (dz / segments) * 0.5;
        const seg = new THREE.Mesh(wallPanelGeo, mats.whiteWallMat);
        seg.position.set(mx, 0.65, mz);
        seg.rotation.y = angle + Math.PI / 2;
        envGroup.add(seg);

        if (hasFrontRail) {
          const rail = new THREE.Mesh(railGeo, mats.darkWoodMat);
          rail.position.set(mx, 1.55, mz);
          rail.rotation.y = angle + Math.PI / 2;
          envGroup.add(rail);
        }
      }
    }
  };

  buildFenceLine(-75, 64, -10.5, 64, true);
  buildFenceLine(0.5, 64, 75, 64, true);
  buildFenceLine(-75, 64, -75, -74);
  buildFenceLine(75, 64, 75, -74);
  // Rear fence with Back Exit Gate opening (ทางออกด้านหลังโรงเรียน)
  buildFenceLine(-75, -74, -10.5, -74);
  buildFenceLine(0.5, -74, 75, -74);

  // Rear Exit Gate Pillars & Sign Arch
  for (const rx of [-10.0, 0.2]) {
    const rPillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.0, 0.95), mats.whiteWallMat);
    rPillar.position.set(rx, 1.5, -74);
    rPillar.castShadow = true;
    envGroup.add(rPillar);
    const rCap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), mats.whiteWallMat);
    rCap.position.set(rx, 3.2, -74);
    envGroup.add(rCap);
  }

  // 5. Instanced Perimeter & Campus Trees (green + golden Ratchaphruek + lush courtyard edges)
  const treeGroup = new THREE.Group();
  const treePositions: { x: number; z: number; scale: number; tint: number }[] = [];
  const palette = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d, 0xfacc15];

  // Right perimeter trees (โซนขวา ต้นไม้รอบรั้ว)
  for (let z = -70; z <= 58; z += 9.0) {
    treePositions.push({
      x: 68 + Math.sin(z) * 1.4,
      z,
      scale: 1.05 + Math.abs(Math.cos(z)) * 0.45,
      tint: z % 18 === 0 ? 0xfacc15 : palette[Math.abs(Math.round(z)) % 4],
    });
  }
  // Right-side garden grove flanking Front Lawn & Cafeteria (as seen on the right of 06.PNG!)
  for (let z = 14; z <= 54; z += 10) {
    treePositions.push({
      x: 52 + (z % 20 === 0 ? 5 : 0),
      z,
      scale: 1.15 + (z % 15) * 0.02,
      tint: palette[Math.abs(Math.round(z)) % 4],
    });
  }
  // Left perimeter trees
  for (let z = -70; z <= 58; z += 10.5) {
    treePositions.push({
      x: -70.5 + Math.cos(z) * 1.2,
      z,
      scale: 1.0 + Math.abs(Math.sin(z)) * 0.4,
      tint: palette[Math.abs(Math.round(z)) % 4],
    });
  }
  // Back perimeter trees (skipping rear exit gate gap X = -12 to +2)
  for (let x = -68; x <= 68; x += 10.5) {
    if (x > -14 && x < 4) continue;
    treePositions.push({
      x,
      z: -70 + Math.sin(x) * 1.2,
      scale: 1.05 + Math.abs(Math.cos(x)) * 0.35,
      tint: palette[Math.abs(Math.round(x)) % 5],
    });
  }
  // Front decorative trees near entrance & school sign
  const extraTrees: [number, number, number, number][] = [
    [22, 59, 1.25, 0xfacc15],
    [32, 59, 1.15, 0x22c55e],
    [44, 59, 1.25, 0x16a34a],
    [58, 59, 1.3, 0xfacc15],
    [-34, 59, 1.1, 0x22c55e],
    [-46, 59, 1.25, 0x15803d],
    [-58, 59, 1.15, 0x4ade80],
    [3, 48, 1.0, 0x16a34a],
    [38, 46, 1.1, 0x22c55e],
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

  const crownGeo = new THREE.DodecahedronGeometry(1.75, 0);
  crownGeo.translate(0, 3.4, 0);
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

  for (const [hx, hz] of [[66, 12], [66, 21], [66, 3]]) {
    const heroTree = createLowPolyTree(1.3, hz === 12 ? 0xfacc15 : 0x22c55e, 'round');
    heroTree.position.set(hx, 0, hz);
    treeGroup.add(heroTree);
  }
  tagBuilding(treeGroup, 'perimeter-trees');
  envGroup.add(treeGroup);

  // 6. Street Lamps (along Highway 1001 & single main campus road + wheelchair walkway)
  const lampSpecs: [number, number, number][] = [
    [-38, 70, Math.PI / 2],
    [-16, 70, Math.PI / 2],
    [10, 70, Math.PI / 2],
    [35, 70, Math.PI / 2],
    [-0.4, 52, Math.PI],
    [-8.8, 38, 0],
    [-0.4, 24, Math.PI],
    [-8.8, 10, 0],
    [-0.4, -6, Math.PI],
    [-8.8, -22, 0],
    [-0.4, -38, Math.PI],
    [-8.8, -54, 0],
    [-0.4, -68, Math.PI],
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
    [-8, 6.5, 63, 24],     // Entrance gate
    [9, 6.0, 58, 22],      // School Sign & Buddha
    [-23, 6.0, 55, 22],    // Larn-Ya Cafe
    [20, 8.5, 42, 30],     // Flagpole & Front Lawn
    [20, 8.5, 18, 42],     // 3 Red-Roof Academic Buildings
    [20, 8.5, -14, 32],    // Dome Courtyard
    [48, 6.5, -4, 28],     // Cafeteria
    [6, 7.0, -38, 38],     // Dormitories center
    [-44, 6.5, 16, 30],    // Left zone farm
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
    cg.position.set(-90 + i * 32, 38 + (i % 3) * 4, -65 + (i % 4) * 28);
    envGroup.add(cg);
    clouds.push(cg);
  }

  // 8. Night Starfield
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 195 + Math.random() * 30;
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
