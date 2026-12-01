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

  // 1. ร้านค้า (โซนเกษตร) [-36, 0, 48]
  const shopGroup = new THREE.Group();
  shopGroup.position.set(-36, 0, 48);

  const shopDeck = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.25, 5.8), mats.concreteMat);
  shopDeck.position.y = 0.125;
  shopGroup.add(shopDeck);
  const shopWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.7, 4.8), mats.warmYellowWallMat);
  shopWall.position.y = 1.6;
  shopGroup.add(shopWall);
  const shopRoof = createHippedRoof(7.8, 6.0, 1.7, mats.orangeRoofMat);
  shopRoof.position.y = 2.95;
  shopGroup.add(shopRoof);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.15, 1.4), mats.redRoofMat);
  awning.position.set(0, 2.35, 2.9);
  awning.rotation.x = 0.25;
  shopGroup.add(awning);

  const shopSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.0),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ร้านค้าเกษตร', 'ผลผลิตนักเรียน', '#EA580C', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  shopSign.position.set(0, 2.8, 3.05);
  shopGroup.add(shopSign);

  tagBuilding(shopGroup, 'left-shop');
  group.add(shopGroup);

  // 2. สวนเกษตรในวงบ่อ [-36, 0, 34]
  const ringGardenGroup = new THREE.Group();
  ringGardenGroup.position.set(-36, 0, 34);

  const rgPad = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 10), mats.lawnMat);
  rgPad.position.y = 0.05;
  ringGardenGroup.add(rgPad);

  const ringGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.7, 12);
  const soilDiskGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.74, 12);
  const plantGeo = new THREE.DodecahedronGeometry(0.55, 0);
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, flatShading: true });

  for (let rx = -3.6; rx <= 3.6; rx += 2.4) {
    for (let rz = -2.6; rz <= 2.6; rz += 2.6) {
      const ring = new THREE.Mesh(ringGeo, mats.concreteMat);
      ring.position.set(rx, 0.4, rz);
      ringGardenGroup.add(ring);

      const soil = new THREE.Mesh(soilDiskGeo, mats.soilMat);
      soil.position.set(rx, 0.42, rz);
      ringGardenGroup.add(soil);

      const plant = new THREE.Mesh(plantGeo, plantMat);
      plant.position.set(rx, 1.05, rz);
      ringGardenGroup.add(plant);
    }
  }
  tagBuilding(ringGardenGroup, 'ring-garden');
  group.add(ringGardenGroup);

  // 3. บ้านปีกไม้ [-58, 0, 34]
  const woodHouseGroup = new THREE.Group();
  woodHouseGroup.position.set(-58, 0, 34);

  const whStilts = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 5.8), mats.concreteMat);
  whStilts.position.y = 0.25;
  woodHouseGroup.add(whStilts);

  const whBody = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.8, 5.2), mats.woodMat);
  whBody.position.y = 1.9;
  woodHouseGroup.add(whBody);

  const whPorch = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.2, 1.6), mats.darkWoodMat);
  whPorch.position.set(0, 0.6, 3.2);
  woodHouseGroup.add(whPorch);

  const whRoof = createGableRoof(7.8, 7.2, 2.2, mats.darkWoodMat);
  whRoof.position.set(0, 3.3, 0.3);
  woodHouseGroup.add(whRoof);

  addWindowGrid(woodHouseGroup, {
    width: 4.8,
    floors: 1,
    floorHeight: 2.8,
    cols: 2,
    zOffset: 2.62,
    side: 'both',
    mats,
  });

  tagBuilding(woodHouseGroup, 'slab-wood-house');
  group.add(woodHouseGroup);

  // 4. บ่อปลา [-36, 0, 17]
  const pondGroup = new THREE.Group();
  pondGroup.position.set(-36, 0, 17);

  const pondBank = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.25, 11.0), mats.soilMat);
  pondBank.position.y = 0.12;
  pondGroup.add(pondBank);

  const waterSurface = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.18, 9.2), mats.waterMat);
  waterSurface.position.y = 0.22;
  pondGroup.add(waterSurface);

  const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 4.2), mats.woodMat);
  pier.position.set(0, 0.48, 3.2);
  pondGroup.add(pier);
  for (const px of [-0.9, 0.9]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 6), mats.darkWoodMat);
    post.position.set(px, 0.35, 1.3);
    pondGroup.add(post);
  }

  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  for (const [lx, lz] of [[-3.5, -2.0], [-2.5, -1.2], [3.5, 1.5], [2.8, 2.2]]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 8), lilyMat);
    pad.position.set(lx, 0.33, lz);
    pondGroup.add(pad);
  }

  const fishGroup = new THREE.Group();
  fishGroup.position.set(0, 0.28, -0.5);
  const koiMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 6), koiMat);
    body.rotation.z = Math.PI / 2;
    f.add(body);
    const angle = (i / 4) * Math.PI * 2;
    f.position.set(Math.cos(angle) * 2.5, 0, Math.sin(angle) * 1.8);
    f.rotation.y = -angle;
    fishGroup.add(f);
  }
  pondGroup.add(fishGroup);

  tagBuilding(pondGroup, 'fish-pond');
  group.add(pondGroup);

  // 5. บ้านดิน [-59, 0, 17]
  const clayGroup = new THREE.Group();
  clayGroup.position.set(-59, 0, 17);

  const clayPad = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.3, 12), mats.soilMat);
  clayPad.position.y = 0.15;
  clayGroup.add(clayPad);

  const clayDomeBody = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 2.8, 10), mats.clayWallMat);
  clayDomeBody.position.y = 1.7;
  clayGroup.add(clayDomeBody);

  const clayRoof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.2, 10), mats.orangeRoofMat);
  clayRoof.position.y = 4.1;
  clayGroup.add(clayRoof);

  const clayDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.3), mats.darkWoodMat);
  clayDoor.position.set(0, 1.2, 3.35);
  clayGroup.add(clayDoor);

  const clayWin = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.3), mats.windowLitMat);
  clayWin.position.set(2.1, 1.9, 2.5);
  clayWin.rotation.y = 0.6;
  clayGroup.add(clayWin);

  tagBuilding(clayGroup, 'clay-house');
  group.add(clayGroup);

  // 6. แปลงปลูกผัก [-36, 0, 1]
  const vegGroup = new THREE.Group();
  vegGroup.position.set(-36, 0, 1);

  const vegPad = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.1, 10.5), mats.lawnMat);
  vegPad.position.y = 0.05;
  vegGroup.add(vegPad);

  const bedGeo = new THREE.BoxGeometry(10.0, 0.35, 1.5);
  const vegMat1 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85, flatShading: true });
  const vegMat2 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85, flatShading: true });
  const headGeo = new THREE.DodecahedronGeometry(0.38, 0);

  for (let row = -3; row <= 3; row += 2) {
    const bed = new THREE.Mesh(bedGeo, mats.soilMat);
    bed.position.set(0, 0.22, row);
    vegGroup.add(bed);

    for (let cx = -4.0; cx <= 4.0; cx += 1.15) {
      const head = new THREE.Mesh(headGeo, Math.abs(row) === 1 ? vegMat1 : vegMat2);
      head.position.set(cx, 0.56, row);
      vegGroup.add(head);
    }
  }
  tagBuilding(vegGroup, 'vegetable-plots');
  group.add(vegGroup);

  // 7. โรงปลูกผักไฮโดรโพนิก โรงเพาะชำ [-59, 0, 1]
  const hydroGroup = new THREE.Group();
  hydroGroup.position.set(-59, 0, 1);

  const hBase = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.25, 8.2), mats.concreteMat);
  hBase.position.y = 0.125;
  hydroGroup.add(hBase);

  const hShell = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.8, 7.2), mats.glassMat);
  hShell.position.y = 1.65;
  hydroGroup.add(hShell);

  const hRoof = createGableRoof(10.2, 7.6, 1.6, mats.glassMat);
  hRoof.position.y = 3.05;
  hydroGroup.add(hRoof);

  const leafRowMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8, flatShading: true });
  for (const hz of [-2.0, 0, 2.0]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.85, 1.0), mats.whiteWallMat);
    bench.position.set(0, 0.65, hz);
    hydroGroup.add(bench);

    const greens = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.35, 0.85), leafRowMat);
    greens.position.set(0, 1.25, hz);
    hydroGroup.add(greens);
  }

  tagBuilding(hydroGroup, 'hydroponic-nursery');
  group.add(hydroGroup);

  // 8. โรงเลี้ยงไก่ [-36, 0, -17]
  const coopGroup = new THREE.Group();
  coopGroup.position.set(-36, 0, -17);

  const coopPen = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 8.0), mats.soilMat);
  coopPen.position.y = 0.06;
  coopGroup.add(coopPen);

  const coopHouse = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 4.2), mats.woodMat);
  coopHouse.position.set(-2.0, 1.3, -1.2);
  coopGroup.add(coopHouse);
  const coopRoof = createGableRoof(6.6, 5.0, 1.4, mats.redRoofMat);
  coopRoof.position.set(-2.0, 2.5, -1.2);
  coopGroup.add(coopRoof);

  for (const fx of [-4.8, 4.8]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 7.6), mats.darkWoodMat);
    f.position.set(fx, 0.55, 0);
    coopGroup.add(f);
  }
  for (const fz of [-3.8, 3.8]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.1, 0.15), mats.darkWoodMat);
    f.position.set(0, 0.55, fz);
    coopGroup.add(f);
  }

  const chickens: THREE.Group[] = [];
  const chickMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const ch = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.55), chickMat);
    body.position.y = 0.25;
    ch.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), chickMat);
    head.position.set(0, 0.5, 0.25);
    ch.add(head);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.14), combMat);
    comb.position.set(0, 0.65, 0.25);
    ch.add(comb);

    ch.position.set(1.2 + (i % 3) * 1.4, 0.12, -1.2 + Math.floor(i / 3) * 2.4);
    ch.rotation.y = i * 1.1;
    coopGroup.add(ch);
    chickens.push(ch);
  }

  tagBuilding(coopGroup, 'chicken-coop');
  group.add(coopGroup);

  // 9. นาในวงบ่อ [-59, 0, -17]
  const riceGroup = new THREE.Group();
  riceGroup.position.set(-59, 0, -17);

  const ricePad = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.1, 9.0), mats.lawnMat);
  ricePad.position.y = 0.05;
  riceGroup.add(ricePad);

  const riceRingGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.65, 12);
  const riceWaterGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.68, 12);
  const riceStalkGeo = new THREE.ConeGeometry(0.65, 1.1, 6);
  const riceGreenMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.85, flatShading: true });

  for (let rx = -3.2; rx <= 3.2; rx += 3.2) {
    for (let rz = -2.4; rz <= 2.4; rz += 2.4) {
      const rr = new THREE.Mesh(riceRingGeo, mats.concreteMat);
      rr.position.set(rx, 0.35, rz);
      riceGroup.add(rr);
      const rw = new THREE.Mesh(riceWaterGeo, mats.waterMat);
      rw.position.set(rx, 0.38, rz);
      riceGroup.add(rw);
      const rs = new THREE.Mesh(riceStalkGeo, riceGreenMat);
      rs.position.set(rx, 1.0, rz);
      riceGroup.add(rs);
    }
  }
  tagBuilding(riceGroup, 'ring-rice-paddy');
  group.add(riceGroup);

  // 10. สวนมะนาว [-36, 0, -33]
  const limeGroup = new THREE.Group();
  limeGroup.position.set(-36, 0, -33);

  const limeLawn = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.1, 10.5), mats.lawnMat);
  limeLawn.position.y = 0.05;
  limeGroup.add(limeLawn);

  const limeFruitMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 });
  for (let lx = -3.8; lx <= 3.8; lx += 3.8) {
    for (let lz = -3.0; lz <= 3.0; lz += 3.0) {
      const tree = createLowPolyTree(0.75, 0x15803d, 'round');
      tree.position.set(lx, 0.1, lz);
      limeGroup.add(tree);

      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), limeFruitMat);
      fruit.position.set(lx + 0.55, 2.1, lz + 0.5);
      limeGroup.add(fruit);
    }
  }
  tagBuilding(limeGroup, 'lime-orchard');
  group.add(limeGroup);

  // 11. แท้งน้ำ (Tall White Water Tower visible in 06.PNG!) [-59, 0, -33]
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-59, 0, -33);

  const tPad = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.35, 5.5), mats.concreteMat);
  tPad.position.y = 0.175;
  towerGroup.add(tPad);

  for (const lx of [-1.4, 1.4]) {
    for (const lz of [-1.4, 1.4]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.2, 8), mats.whiteWallMat);
      leg.position.set(lx, 3.8, lz);
      towerGroup.add(leg);
    }
  }
  const tDeck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 4.2), mats.whiteWallMat);
  tDeck.position.y = 7.4;
  towerGroup.add(tDeck);

  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.8, 14), mats.whiteWallMat);
  tankBody.position.y = 9.45;
  towerGroup.add(tankBody);

  const tankCap = new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.1, 14), mats.blueRoofMat);
  tankCap.position.y = 11.9;
  towerGroup.add(tankCap);

  tagBuilding(towerGroup, 'water-tower');
  group.add(towerGroup);

  // 12. บ้านพักผู้อำนวยการ [-36, 0, -53]
  const dirGroup = new THREE.Group();
  dirGroup.position.set(-36, 0, -53);

  const dirYard = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.12, 10.5), mats.lawnMat);
  dirYard.position.y = 0.06;
  dirGroup.add(dirYard);

  const dirBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.4, 7.6), mats.concreteMat);
  dirBase.position.y = 0.3;
  dirGroup.add(dirBase);

  const dirBody = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.2, 6.6), mats.creamWallMat);
  dirBody.position.y = 2.1;
  dirGroup.add(dirBody);

  const dirRoof = createHippedRoof(10.4, 8.2, 2.3, mats.tealRoofMat);
  dirRoof.position.y = 3.7;
  dirGroup.add(dirRoof);

  addWindowGrid(dirGroup, {
    width: 7.0,
    floors: 1,
    floorHeight: 3.2,
    cols: 3,
    zOffset: 3.35,
    side: 'both',
    mats,
  });

  const dirTree = createLowPolyTree(0.9, 0xfacc15, 'round');
  dirTree.position.set(5.2, 0.1, 3.2);
  dirGroup.add(dirTree);

  tagBuilding(dirGroup, 'director-house');
  group.add(dirGroup);

  // 13. อาคารพักคนงาน 2 ชั้น [-59, 0, -51]
  const workerGroup = new THREE.Group();
  workerGroup.position.set(-59, 0, -51);

  const wkBase = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 6.8), mats.concreteMat);
  wkBase.position.y = 0.175;
  workerGroup.add(wkBase);

  const wkBody = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.0, 6.0), mats.peachWallMat);
  wkBody.position.y = 2.85;
  workerGroup.add(wkBody);

  const wkRoof = createHippedRoof(12.2, 7.2, 2.1, mats.redRoofMat);
  wkRoof.position.y = 5.35;
  workerGroup.add(wkRoof);

  const wkWin = new THREE.Group();
  wkWin.position.y = 0.35;
  addWindowGrid(wkWin, {
    width: 9.2,
    floors: 2,
    floorHeight: 2.5,
    cols: 4,
    zOffset: 3.02,
    side: 'both',
    mats,
  });
  workerGroup.add(wkWin);

  tagBuilding(workerGroup, 'worker-quarters');
  group.add(workerGroup);

  // 14. โรงจอดรถ [-48, 0, -64]
  const garGroup = new THREE.Group();
  garGroup.position.set(-48, 0, -64);

  const garPad = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.14, 7.0), mats.roadMat);
  garPad.position.y = 0.07;
  garGroup.add(garPad);

  const garBack = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.0, 0.35), mats.whiteWallMat);
  garBack.position.set(0, 1.6, -3.1);
  garGroup.add(garBack);

  for (const gx of [-5.6, 0, 5.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 8), mats.metalMat);
    col.position.set(gx, 1.55, 2.9);
    garGroup.add(col);
  }
  const garRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.25, 7.2), mats.blueRoofMat);
  garRoof.position.set(0, 3.25, 0);
  garRoof.rotation.x = 0.06;
  garGroup.add(garRoof);

  const garPickup = createLowPolyVehicle(0xf59e0b, 'pickup', mats);
  garPickup.position.set(-2.6, 0.14, 0);
  garPickup.rotation.y = Math.PI / 2;
  garGroup.add(garPickup);

  const garVan = createLowPolyVehicle(0xe2e8f0, 'van', mats);
  garVan.position.set(2.6, 0.14, 0);
  garVan.rotation.y = Math.PI / 2;
  garGroup.add(garVan);

  tagBuilding(garGroup, 'garage');
  group.add(garGroup);

  scene.add(group);
  return { fishGroup, chickens };
}
