import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';
import {
  createLarnYaSignTexture,
  createSchoolSignTexture,
  createThaiFlagTexture,
} from '../textures';
import { createGableRoof, createHippedRoof, createLowPolyTree, tagBuilding } from './helpers';

export interface FrontZoneRefs {
  flagMesh: THREE.Mesh;
}

export function buildFrontZone(
  scene: THREE.Scene,
  mats: CampusMaterialLibrary,
  maxAnisotropy: number
): FrontZoneRefs {
  const group = new THREE.Group();
  group.name = 'FrontZone';

  // 1. ประตูทางเข้าและป้อมยาม (Guard booth on the RIGHT-HAND side of entrance road) [-11.5, 0, 90]
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-11.5, 0, 90);

  for (const sx of [-4.6, 4.6]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.1, 1.0), mats.whiteWallMat);
    pillar.position.set(sx, 1.55, 0);
    gateGroup.add(pillar);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), mats.whiteWallMat);
    topCap.position.set(sx, 3.35, 0);
    gateGroup.add(topCap);
  }

  const barrierBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.05, 0.5), mats.orangeRoofMat);
  barrierBase.position.set(3.8, 0.52, -0.8);
  gateGroup.add(barrierBase);
  const barrierArm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.14), mats.whiteWallMat);
  barrierArm.position.set(1.2, 0.98, -0.8);
  barrierArm.rotation.z = 0.08;
  gateGroup.add(barrierArm);

  // Guard Booth clearly on the RIGHT side of entrance road (world X = -5.0, Z = 89.2)
  const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 2.8), mats.whiteWallMat);
  booth.position.set(6.6, 1.25, -0.8);
  gateGroup.add(booth);
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.9), mats.windowLitMat);
  boothWin.position.set(6.6, 1.5, -0.8);
  gateGroup.add(boothWin);
  const boothRoof = createHippedRoof(3.8, 3.4, 0.95, mats.darkSlateMat);
  boothRoof.position.set(6.6, 2.5, -0.8);
  gateGroup.add(boothRoof);

  // Wooden sign left of entrance road (matching 02.PNG)
  const leftPost1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.3, 0.25), mats.darkWoodMat);
  leftPost1.position.set(-7.6, 1.15, 1.4);
  gateGroup.add(leftPost1);
  const leftPost2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.3, 0.25), mats.darkWoodMat);
  leftPost2.position.set(-5.4, 1.15, 1.4);
  gateGroup.add(leftPost2);
  const signBoardLeft = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.18), mats.woodMat);
  signBoardLeft.position.set(-6.5, 1.45, 1.4);
  gateGroup.add(signBoardLeft);
  const miniRoof = createGableRoof(2.8, 1.1, 0.75, mats.orangeRoofMat);
  miniRoof.position.set(-6.5, 2.2, 1.4);
  gateGroup.add(miniRoof);

  tagBuilding(gateGroup, 'entrance-gate');
  group.add(gateGroup);

  // 2. ป้ายชื่อโรงเรียนศรีสังวาลย์เชียงใหม่ (Integrated & protruding forward from the front fence line Z = +92.3!) [7, 0, 92.3]
  const signGroup = new THREE.Group();
  signGroup.position.set(7, 0, 92.3);

  const signBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.65, 1.5), mats.whiteWallMat);
  signBase.position.y = 0.325;
  signGroup.add(signBase);

  const signBackWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.3, 0.7), mats.whiteWallMat);
  signBackWall.position.y = 1.95;
  signGroup.add(signBackWall);

  const archGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.76, 18, 1, false, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.rotateY(Math.PI / 2);
  const arch = new THREE.Mesh(archGeo, mats.whiteWallMat);
  arch.position.set(0, 3.25, 0);
  signGroup.add(arch);

  const signTex = createSchoolSignTexture(maxAnisotropy);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.25,
    metalness: 0.15,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 3.15), signFaceMat);
  signFace.position.set(0, 2.05, 0.38);
  signGroup.add(signFace);

  const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 16), mats.goldMat);
  emblem.rotation.x = Math.PI / 2;
  emblem.position.set(0, 4.2, 0.4);
  signGroup.add(emblem);

  // Flower bed right in front of the sign facing Highway 1001
  const ixoraMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.85, flatShading: true });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85, flatShading: true });
  for (let fx = -5.0; fx <= 5.0; fx += 1.65) {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), Math.abs(fx) < 2.6 ? ixoraMat : bushMat);
    fl.position.set(fx, 0.42, 1.35);
    signGroup.add(fl);
  }

  const miniFlagTex = createThaiFlagTexture(maxAnisotropy);
  const miniFlagMat = new THREE.MeshStandardMaterial({ map: miniFlagTex, side: THREE.DoubleSide, roughness: 0.6 });
  for (const fx of [-6.0, -3.6, 3.6, 6.0]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.3, 6), mats.metalMat);
    p.position.set(fx, 2.15, -0.3);
    signGroup.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), miniFlagMat);
    f.position.set(fx + 0.45, 3.9, -0.3);
    signGroup.add(f);
  }

  tagBuilding(signGroup, 'school-sign');
  group.add(signGroup);

  // 3. พระพุทธรูปปางห้ามญาติ (Directly behind the School Sign so golden figure peeks above the arch!) [7, 0, 86.2]
  const buddhaGroup = new THREE.Group();
  buddhaGroup.position.set(7, 0, 86.2);

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 5.2), mats.whiteWallMat);
  step1.position.y = 0.25;
  buddhaGroup.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 3.8), mats.creamWallMat);
  step2.position.y = 0.8;
  buddhaGroup.add(step2);

  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.9, 10), mats.goldMat);
  lotus.position.y = 1.55;
  buddhaGroup.add(lotus);

  const robeLower = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.3, 10), mats.goldMat);
  robeLower.position.y = 3.1;
  buddhaGroup.add(robeLower);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 1.4, 10), mats.goldMat);
  torso.position.y = 4.55;
  buddhaGroup.add(torso);

  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 8), mats.goldMat);
  rightArm.position.set(0.68, 4.75, 0.35);
  rightArm.rotation.x = -Math.PI / 3;
  buddhaGroup.add(rightArm);

  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.1), mats.goldMat);
  rightHand.position.set(0.68, 5.15, 0.75);
  buddhaGroup.add(rightHand);

  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 1.2, 8), mats.goldMat);
  leftArm.position.set(-0.68, 4.35, 0.05);
  buddhaGroup.add(leftArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), mats.goldMat);
  head.position.y = 5.65;
  buddhaGroup.add(head);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 8), mats.goldMat);
  flame.position.y = 6.28;
  buddhaGroup.add(flame);

  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 16), mats.goldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 5.65, -0.35);
  buddhaGroup.add(halo);

  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 0.9), mats.whiteWallMat);
  altar.position.set(0, 1.5, 1.55);
  buddhaGroup.add(altar);

  tagBuilding(buddhaGroup, 'buddha-statue');
  group.add(buddhaGroup);

  // 4. ศาลเจ้าปู่เจ้าย่า และศาลพระภูมิ (Far-right front corner!) [29.5, 0, 86.5]
  const shrineGroup = new THREE.Group();
  shrineGroup.position.set(29.5, 0, 86.5);

  const shrinePlaza = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 5.4), mats.concreteMat);
  shrinePlaza.position.y = 0.08;
  shrineGroup.add(shrinePlaza);

  // ศาลเจ้าปู่เจ้าย่า (Larger red-gold traditional Thai shrine)
  const mainPedestal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 2.0), mats.whiteWallMat);
  mainPedestal.position.set(-1.3, 0.76, -0.3);
  shrineGroup.add(mainPedestal);
  const mainHouse = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), mats.creamWallMat);
  mainHouse.position.set(-1.3, 1.96, -0.3);
  shrineGroup.add(mainHouse);
  const mainShrineRoof = createGableRoof(2.2, 2.0, 1.0, mats.redRoofMat);
  mainShrineRoof.position.set(-1.3, 2.56, -0.3);
  shrineGroup.add(mainShrineRoof);
  const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), mats.goldMat);
  mainSpire.position.set(-1.3, 3.7, -0.3);
  shrineGroup.add(mainSpire);

  // ศาลพระภูมิ (Slender pillar spirit house beside it)
  const spBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 1.2), mats.whiteWallMat);
  spBase.position.set(1.5, 0.36, 0.1);
  shrineGroup.add(spBase);
  const spPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.5, 8), mats.whiteWallMat);
  spPillar.position.set(1.5, 1.3, 0.1);
  shrineGroup.add(spPillar);
  const spHouse = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), mats.goldMat);
  spHouse.position.set(1.5, 2.45, 0.1);
  shrineGroup.add(spHouse);
  const spRoof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.85, 4), mats.redRoofMat);
  spRoof.rotation.y = Math.PI / 4;
  spRoof.position.set(1.5, 3.25, 0.1);
  shrineGroup.add(spRoof);

  // Offering table in front
  const offerTable = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.85), mats.creamWallMat);
  offerTable.position.set(0, 0.44, 1.5);
  shrineGroup.add(offerTable);

  tagBuilding(shrineGroup, 'spirit-shrine');
  group.add(shrineGroup);

  // 5. ร้านค้าเพื่อสวัสดิการชุมชน ร้านหลานย่า (Open front access directly off Highway 1001!) [-25, 0, 81]
  const larnYaGroup = new THREE.Group();
  larnYaGroup.position.set(-25, 0, 81);

  // Open paved front parking / entry apron connecting Larn-Ya straight to Highway 1001 (Z = +85..+95)
  const larnYaApron = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.1, 8.5), mats.roadMat);
  larnYaApron.position.set(0, 0.05, 9.8);
  larnYaGroup.add(larnYaApron);
  for (let px = -6; px <= 6; px += 4) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 4.2), mats.whiteWallMat);
    line.position.set(px, 0.11, 11.2);
    line.rotation.y = 0.25;
    larnYaGroup.add(line);
  }

  const mainCafe = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.9, 6.4), mats.creamWallMat);
  mainCafe.position.set(0, 1.45, 0);
  larnYaGroup.add(mainCafe);
  const mainCafeRoof = createHippedRoof(9.8, 7.6, 2.1, mats.orangeRoofMat);
  mainCafeRoof.position.set(0, 2.9, 0);
  larnYaGroup.add(mainCafeRoof);

  const cafeWin = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.4, 6.52), mats.windowLitMat);
  cafeWin.position.set(0, 1.6, 0);
  larnYaGroup.add(cafeWin);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.5, 4.6), mats.peachWallMat);
  wing.position.set(-5.8, 1.25, -0.8);
  larnYaGroup.add(wing);
  const wingRoof = createGableRoof(5.8, 5.4, 1.7, mats.orangeRoofMat);
  wingRoof.position.set(-5.8, 2.5, -0.8);
  larnYaGroup.add(wingRoof);

  const larnYaTex = createLarnYaSignTexture(maxAnisotropy);
  const larnYaSignMat = new THREE.MeshStandardMaterial({ map: larnYaTex, roughness: 0.4 });
  const larnYaBoard = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 0.2), larnYaSignMat);
  larnYaBoard.position.set(4.6, 2.7, 4.2);
  larnYaGroup.add(larnYaBoard);

  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 1.4), mats.whiteWallMat);
  ped.position.set(-5.2, 0.28, 6.0);
  larnYaGroup.add(ped);
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 0.25), ribbonMat);
  ribbon.position.set(-5.2, 0.88, 6.0);
  larnYaGroup.add(ribbon);

  const statueBench = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.9), mats.darkWoodMat);
  statueBench.position.set(2.5, 0.21, 4.2);
  larnYaGroup.add(statueBench);
  const bluePantsMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.7 });
  for (const cx of [2.0, 3.0]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.62, 8), mats.whiteWallMat);
    body.position.set(cx, 0.72, 4.2);
    larnYaGroup.add(body);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.6), bluePantsMat);
    legs.position.set(cx, 0.5, 4.5);
    larnYaGroup.add(legs);
    const chHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.peachWallMat);
    chHead.position.set(cx, 1.18, 4.2);
    larnYaGroup.add(chHead);
  }

  const cafeTree = createLowPolyTree(0.9, 0x16a34a, 'round');
  cafeTree.position.set(6.2, 0, 2.5);
  larnYaGroup.add(cafeTree);

  tagBuilding(larnYaGroup, 'larn-ya-shop');
  group.add(larnYaGroup);

  // 6. เสาธงชาติ (Centered right in front of Building 1's protruding gable portico!) [6.5, 0, 62]
  const flagGroup = new THREE.Group();
  flagGroup.position.set(6.5, 0, 62);

  const flagBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 0.4, 14), mats.whiteWallMat);
  flagBase.position.y = 0.2;
  flagGroup.add(flagBase);

  const flagBaseInner = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.4, 12), mats.concreteMat);
  flagBaseInner.position.y = 0.6;
  flagGroup.add(flagBaseInner);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 11.8, 10), mats.whiteWallMat);
  pole.position.y = 6.3;
  flagGroup.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mats.goldMat);
  finial.position.y = 12.3;
  flagGroup.add(finial);

  const flagGeo = new THREE.PlaneGeometry(3.3, 2.0, 10, 4);
  flagGeo.translate(1.65, 0, 0);
  const thaiFlagTex = createThaiFlagTexture(maxAnisotropy);
  const flagMat = new THREE.MeshStandardMaterial({
    map: thaiFlagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.1, 10.8, 0);
  flagGroup.add(flagMesh);

  tagBuilding(flagGroup, 'flagpole');
  group.add(flagGroup);

  // 7. สนามหญ้าหน้าโรงเรียน [12, 0, 72]
  const lawnGroup = new THREE.Group();
  lawnGroup.position.set(12, 0, 72);

  const lawnPad = new THREE.Mesh(new THREE.BoxGeometry(36, 0.1, 24), mats.lawnMat);
  lawnPad.position.set(0, 0.05, 0);
  lawnGroup.add(lawnPad);

  const walkway = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 12), mats.concreteMat);
  walkway.position.set(-5.5, 0.07, -11);
  lawnGroup.add(walkway);

  const trimBushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85, flatShading: true });
  for (const bx of [-10, -1, 8]) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), trimBushMat);
    bush.position.set(bx, 0.6, -12);
    lawnGroup.add(bush);
  }

  tagBuilding(lawnGroup, 'front-lawn');
  group.add(lawnGroup);

  scene.add(group);
  return { flagMesh };
}
