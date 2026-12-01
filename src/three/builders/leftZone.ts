import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import { createSimpleSignTexture } from '../textures';
import {
  addWindowGrid,
  createGableRoof,
  createHippedRoof,
  createLowPolyTree,
  createLowPolyVehicle,
  tagBuilding,
} from './helpers';

export interface LeftZoneRefs {
  fishGroup: THREE.Group;
  chickens: THREE.Group[];
}

export function buildLeftZone(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): LeftZoneRefs {
  const group = new THREE.Group();
  group.name = 'LeftZone';

  // 1. ร้านค้า (โซนเกษตร) [-22, 0, 70]
  const shopGroup = new THREE.Group();
  shopGroup.position.set(-22, 0, 70);

  const shopDeck = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.2, 5.4), mats.concreteMat);
  shopDeck.position.y = 0.1;
  shopGroup.add(shopDeck);
  const shopWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.5, 4.6), mats.warmYellowWallMat);
  shopWall.position.y = 1.45;
  shopGroup.add(shopWall);
  const shopRoof = createHippedRoof(8.2, 5.6, 1.5, mats.concreteMat);
  shopRoof.position.y = 2.7;
  shopGroup.add(shopRoof);

  // Small adjacent white shed visible in 07.PNG
  const smallShed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 4.0), mats.whiteWallMat);
  smallShed.position.set(-8.5, 1.1, 0);
  shopGroup.add(smallShed);
  const smallShedRoof = createHippedRoof(4.8, 4.6, 1.1, mats.concreteMat);
  smallShedRoof.position.set(-8.5, 2.2, 0);
  shopGroup.add(smallShedRoof);

  const shopSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.95),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ร้านค้าเกษตร', 'ผลผลิตนักเรียน', '#EA580C', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  shopSign.rotation.y = Math.PI / 2;
  shopSign.position.set(3.65, 2.1, 0);
  shopGroup.add(shopSign);

  tagBuilding(shopGroup, 'left-shop');
  group.add(shopGroup);

  // 2. บ่อปลา (Square Pond with Red-Roofed Pavilion Pier from 07.PNG & 09.jpg) [-25, 0, 54]
  const pondGroup = new THREE.Group();
  pondGroup.position.set(-25, 0, 54);

  const pondBank = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.25, 12.0), mats.soilMat);
  pondBank.position.y = 0.12;
  pondGroup.add(pondBank);

  const waterSurface = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.18, 10.2), mats.waterMat);
  waterSurface.position.y = 0.22;
  pondGroup.add(waterSurface);

  const pier = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.8), mats.woodMat);
  pier.position.set(4.0, 0.48, 0);
  pondGroup.add(pier);
  for (const px of [2.4, 5.4]) {
    for (const pz of [-1.1, 1.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 6), mats.darkWoodMat);
      post.position.set(px, 1.3, pz);
      pondGroup.add(post);
    }
  }
  const pavRoof = createHippedRoof(4.4, 3.4, 1.2, mats.redRoofMat);
  pavRoof.position.set(3.9, 2.15, 0);
  pondGroup.add(pavRoof);

  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  for (const [lx, lz] of [[-4.0, -2.5], [-3.0, 2.2], [0.5, 2.8]]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 8), lilyMat);
    pad.position.set(lx, 0.33, lz);
    pondGroup.add(pad);
  }

  const fishGroup = new THREE.Group();
  fishGroup.position.set(-1.5, 0.28, 0);
  const koiMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 6), koiMat);
    body.rotation.z = Math.PI / 2;
    f.add(body);
    const angle = (i / 4) * Math.PI * 2;
    f.position.set(Math.cos(angle) * 2.2, 0, Math.sin(angle) * 2.0);
    f.rotation.y = -angle;
    fishGroup.add(f);
  }
  pondGroup.add(fishGroup);

  tagBuilding(pondGroup, 'fish-pond');
  group.add(pondGroup);

  // 3. สวนเกษตรในวงบ่อ [-31, 0, 41]
  const ringGardenGroup = new THREE.Group();
  ringGardenGroup.position.set(-31, 0, 41);

  const rgPad = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.1, 8.0), mats.lawnMat);
  rgPad.position.y = 0.05;
  ringGardenGroup.add(rgPad);

  const ringGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.6, 12);
  const soilDiskGeo = new THREE.CylinderGeometry(0.78, 0.78, 0.62, 12);
  const plantGeo = new THREE.DodecahedronGeometry(0.45, 0);
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, flatShading: true });

  for (let rx = -2.2; rx <= 2.2; rx += 2.2) {
    for (let rz = -2.2; rz <= 2.2; rz += 2.2) {
      const ring = new THREE.Mesh(ringGeo, mats.concreteMat);
      ring.position.set(rx, 0.34, rz);
      ringGardenGroup.add(ring);

      const soil = new THREE.Mesh(soilDiskGeo, mats.soilMat);
      soil.position.set(rx, 0.36, rz);
      ringGardenGroup.add(soil);

      const plant = new THREE.Mesh(plantGeo, plantMat);
      plant.position.set(rx, 0.9, rz);
      ringGardenGroup.add(plant);
    }
  }
  tagBuilding(ringGardenGroup, 'ring-garden');
  group.add(ringGardenGroup);

  // 4. บ้านปีกไม้ [-20.5, 0, 41]
  const woodHouseGroup = new THREE.Group();
  woodHouseGroup.position.set(-20.5, 0, 41);

  const whStilts = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.4, 5.2), mats.concreteMat);
  whStilts.position.y = 0.2;
  woodHouseGroup.add(whStilts);
  const whBody = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.4, 4.6), mats.woodMat);
  whBody.position.y = 1.6;
  woodHouseGroup.add(whBody);
  const whRoof = createHippedRoof(7.0, 5.8, 1.8, mats.orangeRoofMat);
  whRoof.position.y = 2.8;
  woodHouseGroup.add(whRoof);

  tagBuilding(woodHouseGroup, 'slab-wood-house');
  group.add(woodHouseGroup);

  // 5. แปลงปลูกผัก [-25, 0, 27]
  const vegGroup = new THREE.Group();
  vegGroup.position.set(-25, 0, 27);

  const vegPad = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.1, 9.5), mats.lawnMat);
  vegPad.position.y = 0.05;
  vegGroup.add(vegPad);

  const bedGeo = new THREE.BoxGeometry(11.5, 0.3, 1.3);
  const vegMat1 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85, flatShading: true });
  const vegMat2 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, flatShading: true });
  const headGeo = new THREE.DodecahedronGeometry(0.32, 0);

  for (let row = -3; row <= 3; row += 2) {
    const bed = new THREE.Mesh(bedGeo, mats.soilMat);
    bed.position.set(0, 0.18, row);
    vegGroup.add(bed);

    for (let cx = -4.5; cx <= 4.5; cx += 1.15) {
      const head = new THREE.Mesh(headGeo, Math.abs(row) === 1 ? vegMat1 : vegMat2);
      head.position.set(cx, 0.48, row);
      vegGroup.add(head);
    }
  }
  tagBuilding(vegGroup, 'vegetable-plots');
  group.add(vegGroup);

  // 6. บ้านดิน [-21, 0, 15] (Accurately scaled round clay house matching 07.PNG top view!)
  const clayGroup = new THREE.Group();
  clayGroup.position.set(-21, 0, 15);

  const clayPad = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.2, 14), mats.soilMat);
  clayPad.position.y = 0.1;
  clayGroup.add(clayPad);
  const clayDomeBody = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 2.2, 12), mats.clayWallMat);
  clayDomeBody.position.y = 1.3;
  clayGroup.add(clayDomeBody);
  const clayRoof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.9, 12), mats.woodMat);
  clayRoof.position.y = 3.35;
  clayGroup.add(clayRoof);
  const clayDoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 0.3), mats.darkWoodMat);
  clayDoor.position.set(2.75, 0.95, 0);
  clayGroup.add(clayDoor);

  tagBuilding(clayGroup, 'clay-house');
  group.add(clayGroup);

  // 7. โรงปลูกผักไฮโดรโพนิก โรงเพาะชำ [-25, 0, -2] (Twin elongated greenhouses matching 07.PNG!)
  const hydroGroup = new THREE.Group();
  hydroGroup.position.set(-25, 0, -2);

  const hBase = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.18, 10.5), mats.concreteMat);
  hBase.position.y = 0.09;
  hydroGroup.add(hBase);

  const leafRowMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8, flatShading: true });
  for (const hz of [-2.4, 2.4]) {
    const hShell = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.2, 3.6), mats.glassMat);
    hShell.position.set(0, 1.28, hz);
    hydroGroup.add(hShell);

    const hRoof = createGableRoof(4.0, 11.8, 1.2, mats.glassMat);
    hRoof.rotation.y = Math.PI / 2;
    hRoof.position.set(0, 2.38, hz);
    hydroGroup.add(hRoof);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.7, 1.3), mats.whiteWallMat);
    bench.position.set(0, 0.5, hz);
    hydroGroup.add(bench);
    const greens = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 1.1), leafRowMat);
    greens.position.set(0, 1.0, hz);
    hydroGroup.add(greens);
  }

  tagBuilding(hydroGroup, 'hydroponic-nursery');
  group.add(hydroGroup);

  // 8. โรงเลี้ยงไก่ [-20.5, 0, -17]
  const coopGroup = new THREE.Group();
  coopGroup.position.set(-20.5, 0, -17);

  const coopPen = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.12, 6.8), mats.soilMat);
  coopPen.position.y = 0.06;
  coopGroup.add(coopPen);
  const coopHouse = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 3.4), mats.woodMat);
  coopHouse.position.set(-1.2, 1.1, -1.0);
  coopGroup.add(coopHouse);
  const coopRoof = createGableRoof(4.6, 4.0, 1.2, mats.redRoofMat);
  coopRoof.position.set(-1.2, 2.1, -1.0);
  coopGroup.add(coopRoof);

  const chickens: THREE.Group[] = [];
  const chickMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const ch = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.32, 0.48), chickMat);
    body.position.y = 0.22;
    ch.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), chickMat);
    head.position.set(0, 0.44, 0.22);
    ch.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.12), combMat);
    comb.position.set(0, 0.58, 0.22);
    ch.add(comb);
    ch.position.set(1.0 + (i % 2) * 1.2, 0.12, -0.8 + Math.floor(i / 2) * 2.0);
    ch.rotation.y = i * 1.2;
    coopGroup.add(ch);
    chickens.push(ch);
  }
  tagBuilding(coopGroup, 'chicken-coop');
  group.add(coopGroup);

  // 9. นาในวงบ่อ [-31, 0, -17]
  const riceGroup = new THREE.Group();
  riceGroup.position.set(-31, 0, -17);
  const ricePad = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.1, 8.0), mats.lawnMat);
  ricePad.position.y = 0.05;
  riceGroup.add(ricePad);

  const riceRingGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.58, 12);
  const riceWaterGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.6, 12);
  const riceStalkGeo = new THREE.ConeGeometry(0.5, 0.95, 6);
  const riceGreenMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.85, flatShading: true });

  for (let rx = -2.1; rx <= 2.1; rx += 2.1) {
    for (let rz = -2.1; rz <= 2.1; rz += 2.1) {
      const rr = new THREE.Mesh(riceRingGeo, mats.concreteMat);
      rr.position.set(rx, 0.31, rz);
      riceGroup.add(rr);
      const rw = new THREE.Mesh(riceWaterGeo, mats.waterMat);
      rw.position.set(rx, 0.33, rz);
      riceGroup.add(rw);
      const rs = new THREE.Mesh(riceStalkGeo, riceGreenMat);
      rs.position.set(rx, 0.88, rz);
      riceGroup.add(rs);
    }
  }
  tagBuilding(riceGroup, 'ring-rice-paddy');
  group.add(riceGroup);

  // 10. สวนมะนาว [-25, 0, -34]
  const limeGroup = new THREE.Group();
  limeGroup.position.set(-25, 0, -34);

  const limeLawn = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.1, 13.5), mats.lawnMat);
  limeLawn.position.y = 0.05;
  limeGroup.add(limeLawn);

  const limeFruitMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 });
  for (let lx = -5.0; lx <= 5.0; lx += 2.5) {
    for (let lz = -4.5; lz <= 4.5; lz += 3.0) {
      const tree = createLowPolyTree(0.54, 0x15803d, 'round');
      tree.position.set(lx, 0.1, lz);
      limeGroup.add(tree);

      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), limeFruitMat);
      fruit.position.set(lx + 0.35, 1.6, lz + 0.32);
      limeGroup.add(fruit);
    }
  }
  tagBuilding(limeGroup, 'lime-orchard');
  group.add(limeGroup);

  // 11. บ้านพักผู้อำนวยการ [-20.5, 0, -52] (Narrow red-roofed residence beside road behind lime orchard in 07.PNG!)
  const dirGroup = new THREE.Group();
  dirGroup.position.set(-20.5, 0, -52);

  const dirYard = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.1, 11.5), mats.lawnMat);
  dirYard.position.y = 0.05;
  dirGroup.add(dirYard);
  const dirBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 9.6), mats.concreteMat);
  dirBase.position.y = 0.22;
  dirGroup.add(dirBase);
  const dirBody = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.7, 9.0), mats.creamWallMat);
  dirBody.position.y = 1.7;
  dirGroup.add(dirBody);
  const dirRoof = createHippedRoof(6.2, 10.2, 1.7, mats.orangeRoofMat);
  dirRoof.position.y = 3.05;
  dirGroup.add(dirRoof);

  tagBuilding(dirGroup, 'director-house');
  group.add(dirGroup);

  // 12. แท้งน้ำ [-32, 0, -52] (Proportioned elevated water tank)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-32, 0, -52);

  const tPad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.3, 4.4), mats.concreteMat);
  tPad.position.y = 0.15;
  towerGroup.add(tPad);
  for (const lx of [-1.0, 1.0]) {
    for (const lz of [-1.0, 1.0]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.2, 8), mats.whiteWallMat);
      leg.position.set(lx, 2.75, lz);
      towerGroup.add(leg);
    }
  }
  const tDeck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 3.2), mats.whiteWallMat);
  tDeck.position.y = 5.4;
  towerGroup.add(tDeck);
  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 2.8, 14), mats.whiteWallMat);
  tankBody.position.y = 6.95;
  towerGroup.add(tankBody);
  const tankCap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.85, 14), mats.blueRoofMat);
  tankCap.position.y = 8.75;
  towerGroup.add(tankCap);

  tagBuilding(towerGroup, 'water-tower');
  group.add(towerGroup);

  // 13. อาคารพักคนงาน 2 ชั้น [-28, 0, -68] (Pale cream building visible at top-left of 07.PNG!)
  const workerGroup = new THREE.Group();
  workerGroup.position.set(-28, 0, -68);

  const wkBase = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 5.8), mats.concreteMat);
  wkBase.position.y = 0.175;
  workerGroup.add(wkBase);
  const wkBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.4, 5.2), mats.creamWallMat);
  wkBody.position.y = 2.55;
  workerGroup.add(wkBody);
  const wkRoof = createHippedRoof(9.6, 6.2, 1.8, mats.concreteMat);
  wkRoof.position.y = 4.75;
  workerGroup.add(wkRoof);
  const wkWin = new THREE.Group();
  wkWin.position.y = 0.35;
  addWindowGrid(wkWin, {
    width: 7.0,
    floors: 2,
    floorHeight: 2.2,
    cols: 3,
    zOffset: 2.62,
    side: 'both',
    mats,
  });
  workerGroup.add(wkWin);

  tagBuilding(workerGroup, 'worker-quarters');
  group.add(workerGroup);

  // 14. โรงจอดรถ [-22.5, 0, -83] (Silver-white arched roof garage at rear-left corner of 07.PNG & 09.jpg!)
  const garGroup = new THREE.Group();
  garGroup.position.set(-22.5, 0, -83);

  const garPad = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.14, 10.0), mats.roadMat);
  garPad.position.y = 0.07;
  garGroup.add(garPad);

  for (const gx of [-5.2, 5.2]) {
    for (const gz of [-3.8, 0, 3.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.4, 8), mats.metalMat);
      col.position.set(gx, 1.7, gz);
      garGroup.add(col);
    }
  }
  const garArchGeo = new THREE.CylinderGeometry(5.6, 5.6, 8.8, 16, 1, true, 0, Math.PI);
  garArchGeo.rotateZ(Math.PI / 2);
  garArchGeo.rotateY(Math.PI / 2);
  garArchGeo.scale(1.0, 0.42, 1.0);
  const garArch = new THREE.Mesh(garArchGeo, mats.domeRoofMat);
  garArch.position.y = 3.3;
  garGroup.add(garArch);

  const garPickup = createLowPolyVehicle(0xf59e0b, 'pickup', mats);
  garPickup.position.set(-2.4, 0.14, 0);
  garPickup.rotation.y = Math.PI / 2;
  garGroup.add(garPickup);

  const garVan = createLowPolyVehicle(0xe2e8f0, 'van', mats);
  garVan.position.set(2.4, 0.14, 0);
  garVan.rotation.y = Math.PI / 2;
  garGroup.add(garVan);

  tagBuilding(garGroup, 'garage');
  group.add(garGroup);

  scene.add(group);
  return { fishGroup, chickens };
}
