import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import { createDomeCourtTexture, createSimpleSignTexture } from '../textures';
import {
  addWindowGrid,
  createHippedRoof,
  createLowPolyTree,
  createLowPolyVehicle,
  tagBuilding,
} from './helpers';

export function buildCenterZone(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): void {
  const group = new THREE.Group();
  group.name = 'CenterZone';

  const darkRedRoofMat = new THREE.MeshStandardMaterial({
    color: 0xa63429,
    roughness: 0.56,
    metalness: 0.08,
    flatShading: true,
  });

  // =========================================================================
  // 1. ลานจอดรถข้างห้องสมุด + อาคารห้องสมุด + ลานจอดรถหน้าโดม ("smart box")
  //    Matched directly to 07.PNG top view!
  // =========================================================================
  const libGroup = new THREE.Group();
  libGroup.position.set(4, 0, 14);

  // Parking Pad #1 between Academic Back Wing (Z=26) and Library Building (Z=14)
  const libLot = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.1, 8.6), mats.roadMat);
  libLot.position.set(-2.5, 0.05, 7.2);
  libGroup.add(libLot);

  for (let px = -7.5; px <= 2.5; px += 2.5) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 3.8), mats.whiteWallMat);
    line.position.set(px, 0.11, 7.2);
    libGroup.add(line);
  }
  const libCar1 = createLowPolyVehicle(0xf8fafc, 'car', mats);
  libCar1.rotation.y = Math.PI / 2;
  libCar1.position.set(-6.2, 0.1, 7.2);
  libGroup.add(libCar1);

  const libCar2 = createLowPolyVehicle(0x10b981, 'car', mats);
  libCar2.rotation.y = Math.PI / 2;
  libCar2.position.set(-3.7, 0.1, 7.2);
  libGroup.add(libCar2);

  const libCar3 = createLowPolyVehicle(0xfacc15, 'van', mats);
  libCar3.rotation.y = Math.PI / 2;
  libCar3.position.set(-1.2, 0.1, 7.2);
  libGroup.add(libCar3);

  // Library Building (world X = -3.5 .. +12.5, Z = +14) — exact length from 07.PNG top view,
  // with courtyard trees to its right (+X) before meeting Right Spine!
  const libFloorH = 2.7;
  const libBase = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.4, 6.0), mats.concreteMat);
  libBase.position.set(0.5, 0.2, 0);
  libGroup.add(libBase);
  const libBody = new THREE.Mesh(new THREE.BoxGeometry(15.4, libFloorH * 2, 5.4), mats.creamWallMat);
  libBody.position.set(0.5, 0.4 + libFloorH, 0);
  libGroup.add(libBody);
  const libBand = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.32, 5.6), darkRedRoofMat);
  libBand.position.set(0.5, 0.4 + libFloorH, 0);
  libGroup.add(libBand);
  const libWin = new THREE.Group();
  libWin.position.set(0.5, 0.4, 0);
  addWindowGrid(libWin, {
    width: 13.0,
    floors: 2,
    floorHeight: libFloorH,
    cols: 5,
    zOffset: 2.72,
    side: 'both',
    mats,
  });
  libGroup.add(libWin);
  const libRoof = createHippedRoof(16.8, 6.8, 2.5, darkRedRoofMat);
  libRoof.position.set(0.5, 0.4 + libFloorH * 2, 0);
  libGroup.add(libRoof);

  // Green tree court between Library east end & Right Spine (clearly visible in 07.PNG!)
  const libCourtTree = createLowPolyTree(0.95, 0x15803d, 'round');
  libCourtTree.position.set(13.5, 0.1, 1.5);
  libGroup.add(libCourtTree);

  // Open Concrete Apron ("smart box" area) in front of Silver Dome & left of Canteen (world Z = +4.5)
  const sbApron = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.12, 12.0), mats.concreteMat);
  sbApron.position.set(-0.5, 0.06, -9.0);
  libGroup.add(sbApron);
  const sbCar1 = createLowPolyVehicle(0xf8fafc, 'car', mats);
  sbCar1.position.set(-4.0, 0.12, -9.0);
  libGroup.add(sbCar1);
  const sbCar2 = createLowPolyVehicle(0xe2e8f0, 'car', mats);
  sbCar2.position.set(0.0, 0.12, -9.0);
  libGroup.add(sbCar2);

  // Small covered shelter along road edge ("smart box")
  const sbShelter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 6.0), mats.whiteWallMat);
  sbShelter.position.set(-8.0, 1.2, -7.5);
  libGroup.add(sbShelter);
  const sbRoof = createHippedRoof(4.0, 7.0, 1.3, darkRedRoofMat);
  sbRoof.position.set(-8.0, 2.4, -7.5);
  libGroup.add(sbRoof);

  tagBuilding(libGroup, 'library-parking');
  group.add(libGroup);

  // =========================================================================
  // 2. ลานโดม (Silver Barrel-Vault Dome oriented along X-axis,
  //    exact footprint from 07.PNG: X = -3.5..+20.5, Z = -16..-2.5) [8.5, 0, -9.2]
  // =========================================================================
  const domeGroup = new THREE.Group();
  domeGroup.position.set(8.5, 0, -9.2);

  const domeLenX = 24.0;
  const domeSpanZ = 13.4;

  const courtTex = createDomeCourtTexture(maxAnisotropy);
  const courtMat = new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.6 });
  const courtBase = new THREE.Mesh(new THREE.BoxGeometry(domeLenX, 0.25, domeSpanZ), mats.concreteMat);
  courtBase.position.y = 0.125;
  domeGroup.add(courtBase);

  const courtSurface = new THREE.Mesh(new THREE.PlaneGeometry(domeLenX - 1.6, domeSpanZ - 1.4), courtMat);
  courtSurface.rotation.x = -Math.PI / 2;
  courtSurface.position.y = 0.27;
  domeGroup.add(courtSurface);

  for (const sz of [-6.1, 6.1]) {
    for (let sx = -10.8; sx <= 10.8; sx += 5.4) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.4, 8), mats.metalMat);
      col.position.set(sx, 2.7, sz);
      domeGroup.add(col);
    }
  }

  const archR = domeSpanZ / 2;
  const archGeo = new THREE.CylinderGeometry(archR, archR, domeLenX, 20, 1, true, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.scale(1.0, 0.56, 1.0);
  const archMesh = new THREE.Mesh(archGeo, mats.domeRoofMat);
  archMesh.position.y = 5.2;
  domeGroup.add(archMesh);

  for (let sx = -11.6; sx <= 11.6; sx += 5.8) {
    const ribGeo = new THREE.TorusGeometry(archR + 0.05, 0.14, 6, 20, Math.PI);
    ribGeo.scale(1.0, 0.56, 1.0);
    const rib = new THREE.Mesh(ribGeo, mats.metalMat);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(sx, 5.2, 0);
    domeGroup.add(rib);
  }

  // Red-roofed link connecting Dome east edge directly into Right Spine
  const domeEastBridge = createHippedRoof(5.5, 13.6, 1.8, darkRedRoofMat);
  domeEastBridge.position.set(13.8, 4.6, 0);
  domeGroup.add(domeEastBridge);

  for (const sx of [-5.5, 5.5]) {
    const domeLamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 0.8), mats.lampBulbMat);
    domeLamp.position.set(sx, 8.3, 0);
    domeGroup.add(domeLamp);
  }

  tagBuilding(domeGroup, 'dome-courtyard');
  group.add(domeGroup);

  // =========================================================================
  // 3. ห้องดนตรี [4.5, 0, -19.5] & 4. ห้องพละ [18.5, 0, -22]
  //    Matched to the L/T red-roofed wing immediately behind the Silver Dome in 07.PNG!
  // =========================================================================
  const musicGroup = new THREE.Group();
  musicGroup.position.set(4.5, 0, -19.5);
  const musicBase = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.35, 6.0), mats.concreteMat);
  musicBase.position.y = 0.175;
  musicGroup.add(musicBase);
  const musicBody = new THREE.Mesh(new THREE.BoxGeometry(17.0, 4.0, 5.4), mats.peachWallMat);
  musicBody.position.y = 2.35;
  musicGroup.add(musicBody);
  const musicRoof = createHippedRoof(18.2, 6.8, 2.3, darkRedRoofMat);
  musicRoof.position.y = 4.35;
  musicGroup.add(musicRoof);
  const musicSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.05),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ห้องดนตรี', 'Music Room', '#7C3AED', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  musicSign.rotation.y = -Math.PI / 2;
  musicSign.position.set(-8.55, 2.9, 0);
  musicGroup.add(musicSign);
  tagBuilding(musicGroup, 'music-room');
  group.add(musicGroup);

  // ห้องพละ oriented along Z-axis connecting Music Wing & Dome right side down toward Dorms (matching 07.PNG!)
  const peGroup = new THREE.Group();
  peGroup.position.set(17.5, 0, -22);
  const peBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 11.5), mats.concreteMat);
  peBase.position.y = 0.175;
  peGroup.add(peBase);
  const peBody = new THREE.Mesh(new THREE.BoxGeometry(6.6, 4.0, 10.8), mats.skyWallMat);
  peBody.position.y = 2.35;
  peGroup.add(peBody);
  const peRoof = createHippedRoof(8.0, 12.2, 2.3, darkRedRoofMat);
  peRoof.position.y = 4.35;
  peGroup.add(peRoof);

  // Small light-grey flat roof bay right next to PE wing (visible in 07.PNG!)
  const flatBay = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.0, 6.0), mats.concreteMat);
  flatBay.position.set(6.5, 1.5, -2.0);
  peGroup.add(flatBay);

  const peSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.05),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ห้องพละ', 'PE & Sports', '#0284C7', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  peSign.position.set(0, 2.9, -5.45);
  peSign.rotation.y = Math.PI;
  peGroup.add(peSign);
  tagBuilding(peGroup, 'pe-room');
  group.add(peGroup);

  // =========================================================================
  // 5. ลานจอดรถ (Parking Lot #2 along road behind Music Wing, matching 07.PNG!) [-2, 0, -32]
  // =========================================================================
  const parkGroup = new THREE.Group();
  parkGroup.position.set(-2, 0, -32);
  const parkPad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.1, 13.0), mats.roadMat);
  parkPad.position.y = 0.05;
  parkGroup.add(parkPad);

  for (let pz = -4.8; pz <= 4.8; pz += 2.4) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.02, 0.14), mats.whiteWallMat);
    line.position.set(0, 0.11, pz);
    parkGroup.add(line);
  }
  const pCar1 = createLowPolyVehicle(0x3b82f6, 'car', mats);
  pCar1.position.set(-0.6, 0.1, -2.4);
  parkGroup.add(pCar1);
  const pCar2 = createLowPolyVehicle(0xf8fafc, 'pickup', mats);
  pCar2.position.set(-0.6, 0.1, 2.4);
  parkGroup.add(pCar2);
  tagBuilding(parkGroup, 'main-parking');
  group.add(parkGroup);

  // Dormitory Helper
  const buildDormitory = (
    id: string,
    pos: [number, number, number],
    width: number,
    depth: number,
    floors: number,
    wallMats: THREE.Material[],
    roofMat: THREE.Material,
    cols: number,
    rotY = 0
  ) => {
    const dGroup = new THREE.Group();
    dGroup.position.set(...pos);
    dGroup.rotation.y = rotY;

    const floorH = 2.55;
    const base = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.35, depth + 0.5), mats.concreteMat);
    base.position.y = 0.175;
    dGroup.add(base);

    for (let f = 0; f < floors; f++) {
      const fMat = wallMats[f % wallMats.length];
      const story = new THREE.Mesh(new THREE.BoxGeometry(width, floorH, depth), fMat);
      story.position.y = 0.35 + f * floorH + floorH / 2;
      dGroup.add(story);

      if (f > 0) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.18, 0.9), mats.concreteMat);
        slab.position.set(0, 0.35 + f * floorH, depth / 2 + 0.45);
        dGroup.add(slab);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.62, 0.12), mats.whiteWallMat);
        rail.position.set(0, 0.35 + f * floorH + 0.36, depth / 2 + 0.85);
        dGroup.add(rail);
      }
    }

    const winGroup = new THREE.Group();
    winGroup.position.y = 0.35;
    addWindowGrid(winGroup, {
      width: width - 1.4,
      floors,
      floorHeight: floorH,
      cols,
      zOffset: depth / 2 + 0.02,
      side: 'both',
      mats,
      winW: 1.0,
      winH: 1.15,
    });
    dGroup.add(winGroup);

    const eave = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.24, depth + 1.4), mats.whiteWallMat);
    eave.position.y = 0.35 + floors * floorH + 0.1;
    dGroup.add(eave);

    const roof = createHippedRoof(width + 1.2, depth + 1.4, 2.3, roofMat);
    roof.position.y = 0.35 + floors * floorH + 0.2;
    dGroup.add(roof);

    tagBuilding(dGroup, id);
    group.add(dGroup);
  };

  // =========================================================================
  // Rear Dormitory Complex — EXACT orientation & connections from 07.PNG Top View!
  // =========================================================================

  // 6. หอนอนชาย 3 (บน) / หอหญิง 2 (ล่าง) [11.5, 0, -37]
  // Oriented PARALLEL TO ROAD (Z-axis, rotated PI/2) beside Parking Lot #2, matching 07.PNG!
  buildDormitory(
    'dorm-b3-g2',
    [11.5, 0, -37],
    17.0,
    5.8,
    2,
    [mats.creamWallMat, mats.whiteWallMat],
    darkRedRoofMat,
    6,
    Math.PI / 2
  );

  // 7. หอนอนชาย 1 ชั้น 2 (บน) / หอหญิง 1 ชั้น 1 (ล่าง) [24.5, 0, -48]
  // Long continuous East Dormitory Wing parallel to road (Z = -28 .. -68), connecting PE Wing down to Teacher Housing!
  buildDormitory(
    'dorm-b1-g1',
    [24.5, 0, -48],
    40.0,
    6.0,
    2,
    [mats.mintWallMat, mats.creamWallMat],
    darkRedRoofMat,
    12,
    Math.PI / 2
  );

  // Green Courtyard Lawn with trees in top-right quadrant (exact position from 07.PNG!)
  const rearLawn = new THREE.Mesh(new THREE.BoxGeometry(16, 0.1, 20), mats.lawnMat);
  rearLawn.position.set(11, 0.05, -56);
  group.add(rearLawn);
  for (const [tx, tz] of [[8, -50], [15, -58], [10, -61]]) {
    const rearTree = createLowPolyTree(0.85, 0x22c55e, 'round');
    rearTree.position.set(tx, 0.1, tz);
    group.add(rearTree);
  }

  // 8. อาคารหอนอน 3 ชั้น / หอนอนครูชั้น 3 บนสุด [1.5, 0, -61]
  // 3-story building parallel to road along left side of Rear Courtyard, matching 07.PNG!
  buildDormitory(
    'dorm-3f-teacher',
    [1.5, 0, -61],
    18.0,
    6.4,
    3,
    [mats.peachWallMat, mats.creamWallMat, mats.warmYellowWallMat],
    darkRedRoofMat,
    6,
    Math.PI / 2
  );

  // 9. อาคารพักครู 8 ยูนิต 2 ชั้น [13.5, 0, -71]
  // Connected across the back between Dorm 3F and Dorm B1/G1, enclosing the Rear Courtyard!
  buildDormitory(
    'teacher-housing-8',
    [13.5, 0, -71],
    24.0,
    6.2,
    2,
    [mats.peachWallMat, mats.creamWallMat],
    darkRedRoofMat,
    7
  );

  // 10. โรงน้ำดื่มเด็กดี [14.5, 0, -82] (Low red-roofed building directly behind Teacher Housing along rear exit lane!)
  const waterGroup = new THREE.Group();
  waterGroup.position.set(14.5, 0, -82);

  const wBase = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.3, 5.8), mats.concreteMat);
  wBase.position.y = 0.15;
  waterGroup.add(wBase);

  const wBody = new THREE.Mesh(new THREE.BoxGeometry(14.0, 3.0, 5.2), mats.whiteWallMat);
  wBody.position.y = 1.8;
  waterGroup.add(wBody);

  const wRoof = createHippedRoof(15.2, 6.4, 1.9, darkRedRoofMat);
  wRoof.position.y = 3.3;
  waterGroup.add(wRoof);

  for (const tx of [4.2, 5.6]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.0, 12), mats.metalMat);
    tank.position.set(tx, 1.3, 3.2);
    waterGroup.add(tank);
  }

  const wSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 1.15),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('โรงน้ำดื่มเด็กดี', 'น้ำดื่มสะอาดปลอดภัย', '#0284C7', '#FFFFFF', maxAnisotropy),
      roughness: 0.35,
    })
  );
  wSign.position.set(-1.5, 2.4, 2.65);
  waterGroup.add(wSign);

  tagBuilding(waterGroup, 'dekdee-water');
  group.add(waterGroup);

  scene.add(group);
}
