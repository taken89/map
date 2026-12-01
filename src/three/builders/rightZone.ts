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

  const academicRedRoofMat = new THREE.MeshStandardMaterial({
    color: 0xa63429,
    roughness: 0.56,
    metalness: 0.08,
    flatShading: true,
  });

  // Helper to build a 2-story red-roof wing
  const createWing = (w: number, d: number, cols: number): THREE.Group => {
    const wing = new THREE.Group();
    const floorH = 2.8;

    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), mats.concreteMat);
    base.position.y = 0.2;
    wing.add(base);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, floorH * 2, d), mats.creamWallMat);
    body.position.y = 0.4 + floorH;
    wing.add(body);

    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.34, d + 0.16), academicRedRoofMat);
    band.position.y = 0.4 + floorH;
    wing.add(band);

    const winWrap = new THREE.Group();
    winWrap.position.y = 0.4;
    addWindowGrid(winWrap, {
      width: Math.max(2, w - 2.2),
      floors: 2,
      floorHeight: floorH,
      cols,
      zOffset: d / 2 + 0.02,
      side: 'both',
      mats,
      winW: 1.2,
      winH: 1.25,
    });
    wing.add(winWrap);

    const eaveTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.3, 0.26, d + 1.4), mats.whiteWallMat);
    eaveTrim.position.y = 0.4 + floorH * 2 + 0.12;
    wing.add(eaveTrim);

    const roof = createHippedRoof(w + 1.3, d + 1.4, 2.7, academicRedRoofMat);
    roof.position.y = 0.4 + floorH * 2 + 0.24;
    wing.add(roof);

    return wing;
  };

  // 1. อาคารเรียนหลัก 2 ชั้น หลังคาสีแดง 3 อาคาร + ปีกขวาต่อเนื่องตลอดแนว (Top-view match to 07.PNG & 09.jpg)
  const acadGroup = new THREE.Group();
  acadGroup.position.set(12, 0, 41);

  // Inner Courtyard Lawn & Trees
  const courtLawn = new THREE.Mesh(new THREE.BoxGeometry(22, 0.1, 20), mats.lawnMat);
  courtLawn.position.set(0, 0.06, 0);
  acadGroup.add(courtLawn);

  for (const [tx, tz] of [[-5, 4], [4, -4], [-3, -5], [5, 4], [0, 0]]) {
    const t = createLowPolyTree(0.85, 0x16a34a, 'round');
    t.position.set(tx, 0.1, tz);
    acadGroup.add(t);
  }

  // Front Wing facing Front Lawn & Flagpole (world Z = +53)
  const frontWing = createWing(32.5, 5.8, 10);
  frontWing.position.set(0.5, 0, 12);
  acadGroup.add(frontWing);

  // Iconic Protruding Front Gable Portico (มุขหน้าจั่วตรงเสาธงชาติ world X = +6.5, Z = +57)
  const portico = new THREE.Group();
  portico.position.set(-5.5, 0, 15.6);
  const porticoBody = new THREE.Mesh(new THREE.BoxGeometry(7.0, 5.6, 3.0), mats.whiteWallMat);
  porticoBody.position.y = 3.2;
  portico.add(porticoBody);
  for (const px of [-2.7, -0.9, 0.9, 2.7]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.6, 0.4), mats.creamWallMat);
    col.position.set(px, 3.2, 1.5);
    portico.add(col);
  }
  const porticoRoof = createGableRoof(8.4, 4.8, 3.2, academicRedRoofMat);
  porticoRoof.position.set(0, 6.0, -0.4);
  portico.add(porticoRoof);

  const porticoSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.35),
    new THREE.MeshStandardMaterial({
      map: createSchoolSignTexture(maxAnisotropy),
      roughness: 0.35,
    })
  );
  porticoSign.position.set(0, 4.35, 1.55);
  portico.add(porticoSign);
  acadGroup.add(portico);

  // อาคารที่ 1 เป็นรูปตัวยู 3 อาคาร (หน้า + ปีกขวา + หลัง) ด้านซ้ายมือติดถนนเปิดโล่ง ไม่มีตึกฝั่งซ้าย!
  // Back Wing of U-Shape Courtyard (world Z = +29)
  const backWing = createWing(32.5, 5.6, 9);
  backWing.position.set(0.5, 0, -12);
  acadGroup.add(backWing);

  // Long Continuous Right Spine Wing along East Perimeter (world X = +26.5, Z = -16..+55 -> length 71, center Z = +19.5 -> local Z = -21.5)
  const rightLongWing = createWing(71, 5.8, 20);
  rightLongWing.rotation.y = Math.PI / 2;
  rightLongWing.position.set(14.5, 0, -21.5);
  acadGroup.add(rightLongWing);

  tagBuilding(acadGroup, 'academic-3-buildings');
  group.add(acadGroup);

  // 2. โรงอาหาร (Terracotta-red roof building parallel to Right Spine between "smart box" apron & Right Spine, matching 07.PNG!) [18.5, 0, 4.5]
  const cafGroup = new THREE.Group();
  cafGroup.position.set(18.5, 0, 4.5);

  const cafPad = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 13.5), mats.concreteMat);
  cafPad.position.y = 0.175;
  cafGroup.add(cafPad);

  for (const cx of [-3.4, 3.4]) {
    for (let cz = -5.5; cz <= 5.5; cz += 3.6) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.0, 0.4), mats.creamWallMat);
      col.position.set(cx, 2.35, cz);
      cafGroup.add(col);
    }
  }

  const kitchen = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 12.2), mats.peachWallMat);
  kitchen.position.set(2.4, 2.05, 0);
  cafGroup.add(kitchen);

  const tableColors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xf87171];
  for (let tz = -4.5; tz <= 4.5; tz += 2.8) {
    const tMat = new THREE.MeshStandardMaterial({
      color: tableColors[Math.abs(Math.round(tz)) % 4],
      roughness: 0.55,
    });
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.05), tMat);
    table.position.set(-1.2, 1.05, tz);
    cafGroup.add(table);

    const legs = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.7), mats.metalMat);
    legs.position.set(-1.2, 0.7, tz);
    cafGroup.add(legs);
  }

  const cafRoof = createHippedRoof(9.4, 14.8, 2.6, academicRedRoofMat);
  cafRoof.position.y = 4.4;
  cafGroup.add(cafRoof);

  const cafSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 1.2),
    new THREE.MeshStandardMaterial({
      map: createSimpleSignTexture('โรงอาหาร', 'Canteen', '#A63429', '#FFFFFF', maxAnisotropy),
      roughness: 0.4,
    })
  );
  cafSign.rotation.y = -Math.PI / 2;
  cafSign.position.set(-3.9, 3.5, 0);
  cafGroup.add(cafSign);

  tagBuilding(cafGroup, 'cafeteria');
  group.add(cafGroup);

  scene.add(group);
}
