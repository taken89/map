import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import { createSchoolSignTexture, createSimpleSignTexture } from '../textures';
import {
  addWindowGrid,
  createGableRoof,
  createHippedRoof,
  createLowPolyTree,
  tagBuilding,
} from './helpers';

export function buildRightZone(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): void {
  const group = new THREE.Group();
  group.name = 'RightZone';

  // Deep maroon-red roof material matching photo 06.PNG
  const academicRedRoofMat = new THREE.MeshStandardMaterial({
    color: 0xa63429,
    roughness: 0.56,
    metalness: 0.08,
    flatShading: true,
  });

  // 1. อาคารเรียนหลัก 2 ชั้น หลังคาสีแดง 3 อาคาร (Exact Axial Tiered Complex from 06.PNG!) [20, 0, 16]
  const acadGroup = new THREE.Group();
  acadGroup.position.set(20, 0, 16);

  // Helper to build one 2-story Academic Building Tier with white fascia eaves & central triangular gable
  const createAcademicTier = (
    w: number,
    d: number,
    cols: number,
    hasFrontPortico: boolean
  ): THREE.Group => {
    const tier = new THREE.Group();
    const floorH = 2.9;

    // Concrete plinth
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.45, d + 0.8), mats.concreteMat);
    base.position.y = 0.225;
    tier.add(base);

    // 2-story white/cream body
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, floorH * 2, d), mats.whiteWallMat);
    body.position.y = 0.45 + floorH;
    tier.add(body);

    // Maroon/grey horizontal floor divider band
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.35, d + 0.2), academicRedRoofMat);
    band.position.y = 0.45 + floorH;
    tier.add(band);

    // Windows on both floors
    const winWrap = new THREE.Group();
    winWrap.position.y = 0.45;
    addWindowGrid(winWrap, {
      width: w - 2.4,
      floors: 2,
      floorHeight: floorH,
      cols,
      zOffset: d / 2 + 0.02,
      side: 'both',
      mats,
      winW: 1.45,
      winH: 1.4,
    });
    tier.add(winWrap);

    // Crisp White Fascia Trim right below the roof eaves (signature look in 06.PNG!)
    const eaveTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.9, 0.32, d + 2.1), mats.whiteWallMat);
    eaveTrim.position.y = 0.45 + floorH * 2 + 0.14;
    tier.add(eaveTrim);

    // Red Hipped Roof
    const roof = createHippedRoof(w + 1.9, d + 2.1, 3.2, academicRedRoofMat);
    roof.position.y = 0.45 + floorH * 2 + 0.28;
    tier.add(roof);

    // Central Triangular Gable Peak (หน้าจั่วกลางอาคาร)
    const gableW = hasFrontPortico ? 8.6 : 6.6;
    const gableD = hasFrontPortico ? d + 3.6 : d + 2.2;
    const gableH = hasFrontPortico ? 3.8 : 2.9;

    const gableRoof = createGableRoof(gableW, gableD, gableH, academicRedRoofMat);
    gableRoof.position.set(0, 0.45 + floorH * 2 + 0.25, hasFrontPortico ? 0.9 : 0);
    tier.add(gableRoof);

    // White triangular pediment infill on front of gable
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-(gableW * 0.44), 0);
    pedShape.lineTo(0, gableH * 0.85);
    pedShape.lineTo(gableW * 0.44, 0);
    pedShape.closePath();
    const pedGeo = new THREE.ShapeGeometry(pedShape);
    const pedMesh = new THREE.Mesh(pedGeo, mats.whiteWallMat);
    pedMesh.position.set(0, 0.45 + floorH * 2 + 0.26, (gableD / 2) + (hasFrontPortico ? 0.92 : 0.02));
    tier.add(pedMesh);

    if (hasFrontPortico) {
      // Protruding 2-story Entrance Portico facing Flagpole (+Z)
      const porticoBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, floorH * 2, 2.6), mats.whiteWallMat);
      porticoBody.position.set(0, 0.45 + floorH, d / 2 + 1.1);
      tier.add(porticoBody);

      // Entrance columns & dark doorway arch
      for (const px of [-2.8, -1.0, 1.0, 2.8]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, floorH * 2, 0.45), mats.creamWallMat);
        col.position.set(px, 0.45 + floorH, d / 2 + 2.45);
        tier.add(col);
      }

      const doorway = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.3), mats.darkSlateMat);
      doorway.position.set(0, 1.65, d / 2 + 2.35);
      tier.add(doorway);

      // School Sign Banner above front portico (as seen directly behind flagpole in 06.PNG!)
      const porticoSign = new THREE.Mesh(
        new THREE.PlaneGeometry(5.4, 1.5),
        new THREE.MeshStandardMaterial({
          map: createSchoolSignTexture(maxAnisotropy),
          roughness: 0.35,
        })
      );
      porticoSign.position.set(0, 4.4, d / 2 + 2.46);
      tier.add(porticoSign);

      // 2nd floor balcony windows on portico
      const porticoWin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.25, 0.2), mats.windowLitMat);
      porticoWin.position.set(0, 0.45 + floorH + 1.6, d / 2 + 2.42);
      tier.add(porticoWin);
    }

    return tier;
  };

  // Building 1 (Front-most Flagship Wing facing Flagpole & Front Lawn)
  const bldg1 = createAcademicTier(32, 6.8, 10, true);
  bldg1.position.set(0, 0, 11.5);
  acadGroup.add(bldg1);

  // Building 2 (Middle Parallel Wing)
  const bldg2 = createAcademicTier(32, 6.8, 10, false);
  bldg2.position.set(0, 0, 0);
  acadGroup.add(bldg2);

  // Building 3 (Rear Parallel Wing)
  const bldg3 = createAcademicTier(32, 6.6, 10, false);
  bldg3.position.set(0, 0, -11.5);
  acadGroup.add(bldg3);

  // Central Covered Red-Roof Spine Walkway connecting all 3 buildings (matching 06.PNG!)
  const spineWalkBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 29), mats.concreteMat);
  spineWalkBase.position.set(0, 0.175, 0);
  acadGroup.add(spineWalkBase);

  const spineRoof = createGableRoof(4.8, 28, 1.5, academicRedRoofMat);
  spineRoof.position.set(0, 3.6, 0);
  acadGroup.add(spineRoof);

  // Lush inner courtyard gardens between Building 1-2 and Building 2-3
  for (const cz of [5.8, -5.8]) {
    for (const cx of [-8.5, 8.5]) {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 3.6), mats.lawnMat);
      patch.position.set(cx, 0.06, cz);
      acadGroup.add(patch);

      const shrub = createLowPolyTree(0.55, 0x22c55e, 'round');
      shrub.position.set(cx, 0.1, cz);
      acadGroup.add(shrub);
    }
  }

  tagBuilding(acadGroup, 'academic-3-buildings');
  group.add(acadGroup);

  // 2. โรงอาหาร (Cafeteria / Canteen) on Right Side [48, 0, -4]
  const cafGroup = new THREE.Group();
  cafGroup.position.set(48, 0, -4);

  const cafPad = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.35, 13.5), mats.concreteMat);
  cafPad.position.y = 0.175;
  cafGroup.add(cafPad);

  for (const cx of [-7.8, -2.6, 2.6, 7.8]) {
    for (const cz of [-5.8, 5.8]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.8, 0.45), mats.creamWallMat);
      col.position.set(cx, 2.25, cz);
      cafGroup.add(col);
    }
  }

  const kitchen = new THREE.Mesh(new THREE.BoxGeometry(16.0, 3.2, 3.2), mats.peachWallMat);
  kitchen.position.set(0, 1.95, -4.4);
  cafGroup.add(kitchen);
  addWindowGrid(cafGroup, {
    width: 13.0,
    floors: 1,
    floorHeight: 3.2,
    cols: 5,
    zOffset: -2.78,
    side: 'front',
    mats,
  });

  const tableColors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf87171];
  for (let tx = -5.5; tx <= 5.5; tx += 3.6) {
    for (let tz = -0.5; tz <= 3.5; tz += 2.2) {
      const tMat = new THREE.MeshStandardMaterial({
        color: tableColors[Math.abs(Math.round(tx + tz)) % 4],
        roughness: 0.55,
      });
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.0), tMat);
      table.position.set(tx, 1.05, tz);
      cafGroup.add(table);

      const legs = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.7), mats.metalMat);
      legs.position.set(tx, 0.7, tz);
      cafGroup.add(legs);
    }
  }

  const cafRoof = createGableRoof(19.4, 14.8, 2.8, academicRedRoofMat);
  cafRoof.position.y = 4.15;
  cafGroup.add(cafRoof);

  const cafSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.4),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('โรงอาหาร', 'Canteen', '#A63429', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  cafSign.position.set(0, 3.7, 6.2);
  cafGroup.add(cafSign);

  tagBuilding(cafGroup, 'cafeteria');
  group.add(cafGroup);

  scene.add(group);
}
