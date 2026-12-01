import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import { createDomeCourtTexture, createSimpleSignTexture } from '../textures';
import {
  addWindowGrid,
  createGableRoof,
  createHippedRoof,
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

  // 1. ลานจอดรถข้างห้องสมุด + อาคารห้องสมุด [-16, 0, 31]
  const libGroup = new THREE.Group();
  libGroup.position.set(-16, 0, 31);

  const libBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.4, 5.2), mats.skyWallMat);
  libBody.position.set(-2.5, 1.7, 3.2);
  libGroup.add(libBody);
  const libRoof = createHippedRoof(9.6, 6.2, 2.0, mats.blueRoofMat);
  libRoof.position.set(-2.5, 3.4, 3.2);
  libGroup.add(libRoof);
  addWindowGrid(libGroup, {
    width: 7.2,
    floors: 1,
    floorHeight: 3.2,
    cols: 4,
    zOffset: 5.8,
    side: 'front',
    mats,
  });

  const libLot = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.1, 7.5), mats.roadMat);
  libLot.position.set(0, 0.05, -2.5);
  libGroup.add(libLot);

  for (let px = -4.5; px <= 4.5; px += 3.0) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 4.2), mats.whiteWallMat);
    line.position.set(px, 0.11, -2.5);
    libGroup.add(line);
  }
  const libCar1 = createLowPolyVehicle(0x10b981, 'car', mats);
  libCar1.position.set(-3.0, 0.1, -2.5);
  libCar1.rotation.y = Math.PI / 2;
  libGroup.add(libCar1);

  const libCar2 = createLowPolyVehicle(0xf8fafc, 'car', mats);
  libCar2.position.set(3.0, 0.1, -2.5);
  libCar2.rotation.y = Math.PI / 2;
  libGroup.add(libCar2);

  tagBuilding(libGroup, 'library-parking');
  group.add(libGroup);

  // 2. ลานจอดรถ (Main Parking Lot) [-16, 0, 14]
  const parkGroup = new THREE.Group();
  parkGroup.position.set(-16, 0, 14);

  const parkPad = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.1, 13.5), mats.roadMat);
  parkPad.position.y = 0.05;
  parkGroup.add(parkPad);

  for (let pz = -4.5; pz <= 4.5; pz += 3.0) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.02, 0.14), mats.whiteWallMat);
    line.position.set(-3.6, 0.11, pz);
    parkGroup.add(line);
  }
  const van = createLowPolyVehicle(0xfacc15, 'van', mats);
  van.position.set(-3.4, 0.1, -3.0);
  parkGroup.add(van);

  const pickup = createLowPolyVehicle(0x64748b, 'pickup', mats);
  pickup.position.set(-3.4, 0.1, 0);
  parkGroup.add(pickup);

  const car3 = createLowPolyVehicle(0x3b82f6, 'car', mats);
  car3.position.set(-3.4, 0.1, 3.0);
  parkGroup.add(car3);

  const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 11.5), mats.blueRoofMat);
  shelterRoof.position.set(-3.4, 3.0, 0);
  parkGroup.add(shelterRoof);
  for (const sz of [-5.2, 0, 5.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.0, 6), mats.metalMat);
    post.position.set(-5.7, 1.5, sz);
    parkGroup.add(post);
  }

  tagBuilding(parkGroup, 'main-parking');
  group.add(parkGroup);

  // 3. ลานโดม (Large Arched Dome Courtyard behind Academic Buildings) [20, 0, -14]
  const domeGroup = new THREE.Group();
  domeGroup.position.set(20, 0, -14);

  const courtTex = createDomeCourtTexture(maxAnisotropy);
  const courtMat = new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.6 });
  const courtBase = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 14.5), mats.concreteMat);
  courtBase.position.y = 0.125;
  domeGroup.add(courtBase);

  const courtSurface = new THREE.Mesh(new THREE.PlaneGeometry(20, 13), courtMat);
  courtSurface.rotation.x = -Math.PI / 2;
  courtSurface.position.y = 0.27;
  domeGroup.add(courtSurface);

  for (const sz of [-6.8, 6.8]) {
    for (let sx = -9.5; sx <= 9.5; sx += 4.75) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 5.2, 8), mats.metalMat);
      col.position.set(sx, 2.6, sz);
      domeGroup.add(col);
    }
  }

  const archGeo = new THREE.CylinderGeometry(7.2, 7.2, 21.0, 18, 1, true, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.scale(1.0, 0.58, 1.0);
  const archMesh = new THREE.Mesh(archGeo, mats.domeRoofMat);
  archMesh.position.y = 5.0;
  domeGroup.add(archMesh);

  for (let sx = -9.5; sx <= 9.5; sx += 4.75) {
    const ribGeo = new THREE.TorusGeometry(7.25, 0.15, 6, 18, Math.PI);
    ribGeo.rotateY(Math.PI / 2);
    ribGeo.scale(1.0, 0.58, 1.0);
    const rib = new THREE.Mesh(ribGeo, mats.blueRoofMat);
    rib.position.set(sx, 5.0, 0);
    domeGroup.add(rib);
  }

  for (const sx of [-5, 5]) {
    const domeLamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 1.8), mats.lampBulbMat);
    domeLamp.position.set(sx, 8.2, 0);
    domeGroup.add(domeLamp);
  }

  tagBuilding(domeGroup, 'dome-courtyard');
  group.add(domeGroup);

  // 4. ห้องดนตรี (Music Room) [13, 0, -31]
  const musicGroup = new THREE.Group();
  musicGroup.position.set(13, 0, -31);

  const musicBase = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.3, 6.2), mats.concreteMat);
  musicBase.position.y = 0.15;
  musicGroup.add(musicBase);

  const musicBody = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.0, 5.6), mats.peachWallMat);
  musicBody.position.y = 1.8;
  musicGroup.add(musicBody);

  const musicRoof = createGableRoof(8.6, 6.4, 1.8, darkRedRoofMat);
  musicRoof.position.y = 3.3;
  musicGroup.add(musicRoof);

  addWindowGrid(musicGroup, {
    width: 6.0,
    floors: 1,
    floorHeight: 3.0,
    cols: 3,
    zOffset: 2.82,
    side: 'both',
    mats,
  });

  const musicSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.1),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ห้องดนตรี', 'Music Room', '#7C3AED', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  musicSign.position.set(0, 2.7, 2.86);
  musicGroup.add(musicSign);

  tagBuilding(musicGroup, 'music-room');
  group.add(musicGroup);

  // 5. ห้องพละ (PE Room) [26, 0, -31]
  const peGroup = new THREE.Group();
  peGroup.position.set(26, 0, -31);

  const peBase = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.3, 6.4), mats.concreteMat);
  peBase.position.y = 0.15;
  peGroup.add(peBase);

  const peBody = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.2, 5.8), mats.skyWallMat);
  peBody.position.y = 1.9;
  peGroup.add(peBody);

  const peRoof = createGableRoof(8.8, 6.6, 1.8, mats.blueRoofMat);
  peRoof.position.y = 3.5;
  peGroup.add(peRoof);

  addWindowGrid(peGroup, {
    width: 6.2,
    floors: 1,
    floorHeight: 3.2,
    cols: 3,
    zOffset: 2.92,
    side: 'both',
    mats,
  });

  const peSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 1.1),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('ห้องพละ', 'PE & Sports', '#0284C7', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  peSign.position.set(0, 2.8, 2.96);
  peGroup.add(peSign);

  tagBuilding(peGroup, 'pe-room');
  group.add(peGroup);

  // Dormitory builder with white roof trim matching 06.PNG
  const buildDormitory = (
    id: string,
    pos: [number, number, number],
    width: number,
    depth: number,
    floors: number,
    wallMats: THREE.Material[],
    roofMat: THREE.Material,
    cols: number
  ) => {
    const dGroup = new THREE.Group();
    dGroup.position.set(...pos);

    const floorH = 2.6;
    const base = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.35, depth + 0.8), mats.concreteMat);
    base.position.y = 0.175;
    dGroup.add(base);

    for (let f = 0; f < floors; f++) {
      const fMat = wallMats[f % wallMats.length];
      const story = new THREE.Mesh(new THREE.BoxGeometry(width, floorH, depth), fMat);
      story.position.y = 0.35 + f * floorH + floorH / 2;
      dGroup.add(story);

      if (f > 0) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.18, 1.1), mats.concreteMat);
        slab.position.set(0, 0.35 + f * floorH, depth / 2 + 0.55);
        dGroup.add(slab);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.7, 0.12), mats.whiteWallMat);
        rail.position.set(0, 0.35 + f * floorH + 0.4, depth / 2 + 1.02);
        dGroup.add(rail);
      }
    }

    const winGroup = new THREE.Group();
    winGroup.position.y = 0.35;
    addWindowGrid(winGroup, {
      width: width - 1.5,
      floors,
      floorHeight: floorH,
      cols,
      zOffset: depth / 2 + 0.02,
      side: 'both',
      mats,
      winW: 1.05,
      winH: 1.15,
    });
    dGroup.add(winGroup);

    const eave = new THREE.Mesh(new THREE.BoxGeometry(width + 1.4, 0.25, depth + 1.6), mats.whiteWallMat);
    eave.position.y = 0.35 + floors * floorH + 0.1;
    dGroup.add(eave);

    const roof = createHippedRoof(width + 1.4, depth + 1.6, 2.4, roofMat);
    roof.position.y = 0.35 + floors * floorH + 0.2;
    dGroup.add(roof);

    tagBuilding(dGroup, id);
    group.add(dGroup);
  };

  // 6. หอนอนชาย 3 (บน) / หอหญิง 2 (ล่าง) [-16, 0, -24]
  buildDormitory(
    'dorm-b3-g2',
    [-16, 0, -24],
    13.0,
    6.4,
    2,
    [mats.creamWallMat, mats.whiteWallMat],
    darkRedRoofMat,
    5
  );

  // 7. อาคารหอนอน 3 ชั้น / หอนอนครูชั้น 3 บนสุด [18, 0, -45] (Tall 3-story building visible in upper back of 06.PNG!)
  buildDormitory(
    'dorm-3f-teacher',
    [18, 0, -45],
    18.0,
    7.2,
    3,
    [mats.whiteWallMat, mats.creamWallMat, mats.warmYellowWallMat],
    darkRedRoofMat,
    7
  );

  // 8. หอนอนชาย 1 ชั้น 2 (บน) / หอหญิง 1 ชั้น 1 (ล่าง) [-16, 0, -41]
  buildDormitory(
    'dorm-b1-g1',
    [-16, 0, -41],
    13.0,
    6.4,
    2,
    [mats.mintWallMat, mats.creamWallMat],
    darkRedRoofMat,
    5
  );

  // 9. โรงน้ำดื่มเด็กดี [22, 0, -60]
  const waterGroup = new THREE.Group();
  waterGroup.position.set(22, 0, -60);

  const wBase = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.3, 6.8), mats.concreteMat);
  wBase.position.y = 0.15;
  waterGroup.add(wBase);

  const wBody = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 6.0), mats.whiteWallMat);
  wBody.position.y = 1.9;
  waterGroup.add(wBody);

  const wRoof = createGableRoof(9.4, 7.0, 1.8, mats.blueRoofMat);
  wRoof.position.y = 3.5;
  waterGroup.add(wRoof);

  for (const tx of [2.6, 4.1]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.4, 12), mats.metalMat);
    tank.position.set(tx, 1.5, 4.1);
    waterGroup.add(tank);
  }

  const wSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.3),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('โรงน้ำดื่มเด็กดี', 'น้ำดื่มสะอาดปลอดภัย', '#0284C7', '#FFFFFF', maxAnisotropy),
      roughness: 0.35,
    })
  );
  wSign.position.set(-0.5, 2.7, 3.05);
  waterGroup.add(wSign);

  addWindowGrid(waterGroup, {
    width: 6.5,
    floors: 1,
    floorHeight: 3.0,
    cols: 3,
    zOffset: 3.02,
    side: 'back',
    mats,
  });

  tagBuilding(waterGroup, 'dekdee-water');
  group.add(waterGroup);

  // 10. อาคารพักครู 8 ยูนิต 2 ชั้น [-18, 0, -60]
  buildDormitory(
    'teacher-housing-8',
    [-18, 0, -60],
    18.0,
    7.2,
    2,
    [mats.creamWallMat, mats.creamWallMat],
    mats.blueRoofMat,
    8
  );

  scene.add(group);
}
