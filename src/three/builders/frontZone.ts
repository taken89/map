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

  // 1. ประตูทางเข้าและป้อมยาม (Entrance Gate & Guard House spanning main road + wheelchair walkway) [-5, 0, 64]
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-5, 0, 64);

  for (const sx of [-5.2, 5.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.1), mats.whiteWallMat);
    pillar.position.set(sx, 1.6, 0);
    gateGroup.add(pillar);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), mats.whiteWallMat);
    topCap.position.set(sx, 3.45, 0);
    gateGroup.add(topCap);
  }

  const barrierBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.55), mats.orangeRoofMat);
  barrierBase.position.set(4.2, 0.55, -0.8);
  gateGroup.add(barrierBase);
  const barrierArm = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.14), mats.whiteWallMat);
  barrierArm.position.set(1.4, 1.0, -0.8);
  barrierArm.rotation.z = 0.08;
  gateGroup.add(barrierArm);

  // Guard Booth
  const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 2.8), mats.whiteWallMat);
  booth.position.set(7.2, 1.25, -1.6);
  gateGroup.add(booth);
  const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.9), mats.windowLitMat);
  boothWin.position.set(7.2, 1.5, -1.6);
  gateGroup.add(boothWin);
  const boothRoof = createHippedRoof(3.8, 3.4, 1.0, mats.darkSlateMat);
  boothRoof.position.set(7.2, 2.5, -1.6);
  gateGroup.add(boothRoof);

  // Traditional wooden/brick sign left of entrance
  const leftPost1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.28), mats.darkWoodMat);
  leftPost1.position.set(-8.6, 1.2, 1.2);
  gateGroup.add(leftPost1);
  const leftPost2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.28), mats.darkWoodMat);
  leftPost2.position.set(-6.2, 1.2, 1.2);
  gateGroup.add(leftPost2);
  const signBoardLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 0.2), mats.woodMat);
  signBoardLeft.position.set(-7.4, 1.5, 1.2);
  gateGroup.add(signBoardLeft);
  const miniRoof = createGableRoof(3.0, 1.2, 0.8, mats.orangeRoofMat);
  miniRoof.position.set(-7.4, 2.3, 1.2);
  gateGroup.add(miniRoof);

  tagBuilding(gateGroup, 'entrance-gate');
  group.add(gateGroup);

  // 2. ป้ายชื่อโรงเรียนศรีสังวาลย์เชียงใหม่ [9, 0, 64]
  const signGroup = new THREE.Group();
  signGroup.position.set(9, 0, 64);

  const signBase = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.6, 1.4), mats.whiteWallMat);
  signBase.position.y = 0.3;
  signGroup.add(signBase);

  const signBackWall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.2, 0.65), mats.whiteWallMat);
  signBackWall.position.y = 1.9;
  signGroup.add(signBackWall);

  const archGeo = new THREE.CylinderGeometry(2.1, 2.1, 0.72, 18, 1, false, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  archGeo.rotateY(Math.PI / 2);
  const arch = new THREE.Mesh(archGeo, mats.whiteWallMat);
  arch.position.set(0, 3.2, 0);
  signGroup.add(arch);

  const signTex = createSchoolSignTexture(maxAnisotropy);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.25,
    metalness: 0.15,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 3.1), signFaceMat);
  signFace.position.set(0, 2.0, 0.36);
  signGroup.add(signFace);

  const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 16), mats.goldMat);
  emblem.rotation.x = Math.PI / 2;
  emblem.position.set(0, 4.15, 0.38);
  signGroup.add(emblem);

  const ixoraMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.85, flatShading: true });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85, flatShading: true });
  for (let fx = -4.8; fx <= 4.8; fx += 1.6) {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), Math.abs(fx) < 2.5 ? ixoraMat : bushMat);
    fl.position.set(fx, 0.42, 1.35);
    signGroup.add(fl);
  }

  const miniFlagTex = createThaiFlagTexture(maxAnisotropy);
  const miniFlagMat = new THREE.MeshStandardMaterial({ map: miniFlagTex, side: THREE.DoubleSide, roughness: 0.6 });
  for (const fx of [-5.8, -3.5, 3.5, 5.8]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.2, 6), mats.metalMat);
    p.position.set(fx, 2.1, -0.3);
    signGroup.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), miniFlagMat);
    f.position.set(fx + 0.45, 3.85, -0.3);
    signGroup.add(f);
  }

  tagBuilding(signGroup, 'school-sign');
  group.add(signGroup);

  // 3. พระพุทธรูปปางห้ามญาติ (Golden Standing Buddha behind School Sign) [9, 0, 57]
  const buddhaGroup = new THREE.Group();
  buddhaGroup.position.set(9, 0, 57);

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

  // 4. ร้านค้าเพื่อสวัสดิการชุมชน ร้านหลานย่า [-23, 0, 55]
  const larnYaGroup = new THREE.Group();
  larnYaGroup.position.set(-23, 0, 55);

  const mainCafe = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.0, 7.0), mats.creamWallMat);
  mainCafe.position.set(0, 1.5, 0);
  larnYaGroup.add(mainCafe);
  const mainCafeRoof = createHippedRoof(10.6, 8.4, 2.3, mats.orangeRoofMat);
  mainCafeRoof.position.set(0, 3.0, 0);
  larnYaGroup.add(mainCafeRoof);

  const cafeWin = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 7.12), mats.windowLitMat);
  cafeWin.position.set(0, 1.65, 0);
  larnYaGroup.add(cafeWin);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 5.0), mats.peachWallMat);
  wing.position.set(-6.4, 1.3, -1.0);
  larnYaGroup.add(wing);
  const wingRoof = createGableRoof(6.2, 6.0, 1.9, mats.orangeRoofMat);
  wingRoof.position.set(-6.4, 2.6, -1.0);
  larnYaGroup.add(wingRoof);

  const larnYaTex = createLarnYaSignTexture(maxAnisotropy);
  const larnYaSignMat = new THREE.MeshStandardMaterial({ map: larnYaTex, roughness: 0.4 });
  const larnYaBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.0, 0.2), larnYaSignMat);
  larnYaBoard.position.set(0, 2.8, 4.3);
  larnYaGroup.add(larnYaBoard);

  const ped = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 1.6), mats.whiteWallMat);
  ped.position.set(-5.8, 0.3, 5.2);
  larnYaGroup.add(ped);
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 0.28), ribbonMat);
  ribbon.position.set(-5.8, 0.95, 5.2);
  larnYaGroup.add(ribbon);

  const statueBench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.0), mats.darkWoodMat);
  statueBench.position.set(3.2, 0.22, 4.6);
  larnYaGroup.add(statueBench);
  const bluePantsMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.7 });
  for (const cx of [2.7, 3.7]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.65, 8), mats.whiteWallMat);
    body.position.set(cx, 0.75, 4.6);
    larnYaGroup.add(body);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.65), bluePantsMat);
    legs.position.set(cx, 0.52, 4.9);
    larnYaGroup.add(legs);
    const chHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), mats.peachWallMat);
    chHead.position.set(cx, 1.22, 4.6);
    larnYaGroup.add(chHead);
  }

  const cafeTree = createLowPolyTree(0.95, 0x16a34a, 'round');
  cafeTree.position.set(5.4, 0, 3.5);
  larnYaGroup.add(cafeTree);

  tagBuilding(larnYaGroup, 'larn-ya-shop');
  group.add(larnYaGroup);

  // 5. เสาธงชาติ (Centered in Front Lawn directly facing the Academic Building Gable Portico — matching 06.PNG!) [20, 0, 41]
  const flagGroup = new THREE.Group();
  flagGroup.position.set(20, 0, 41);

  const flagBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.45, 14), mats.whiteWallMat);
  flagBase.position.y = 0.225;
  flagGroup.add(flagBase);

  const flagBaseInner = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.2, 0.45, 12), mats.concreteMat);
  flagBaseInner.position.y = 0.65;
  flagGroup.add(flagBaseInner);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 12.2, 10), mats.whiteWallMat);
  pole.position.y = 6.5;
  flagGroup.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 10), mats.goldMat);
  finial.position.y = 12.7;
  flagGroup.add(finial);

  const flagGeo = new THREE.PlaneGeometry(3.4, 2.05, 10, 4);
  flagGeo.translate(1.7, 0, 0);
  const thaiFlagTex = createThaiFlagTexture(maxAnisotropy);
  const flagMat = new THREE.MeshStandardMaterial({
    map: thaiFlagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.1, 11.2, 0);
  flagGroup.add(flagMesh);

  tagBuilding(flagGroup, 'flagpole');
  group.add(flagGroup);

  // 6. สนามหญ้าหน้าโรงเรียน (Lush Front Lawn & Ceremonial Plaza matching 06.PNG) [20, 0, 49]
  const lawnGroup = new THREE.Group();
  lawnGroup.position.set(20, 0, 49);

  // Main groomed green lawn
  const lawnPad = new THREE.Mesh(new THREE.BoxGeometry(30, 0.12, 16), mats.lawnMat);
  lawnPad.position.set(0, 0.06, -4);
  lawnGroup.add(lawnPad);

  // Paved walkway strip leading from flagpole toward building entrance
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 14), mats.concreteMat);
  walkway.position.set(0, 0.08, -7);
  lawnGroup.add(walkway);

  // Curved driveway apron at front edge
  const frontDrive = new THREE.Mesh(new THREE.BoxGeometry(32, 0.12, 3.6), mats.concreteMat);
  frontDrive.position.set(0, 0.07, -12.5);
  lawnGroup.add(frontDrive);

  // Neatly trimmed spherical shrubs flanking the walkway (as seen in 06.PNG!)
  const trimBushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85, flatShading: true });
  for (const bx of [-11, -6.5, 6.5, 11]) {
    for (const bz of [-10, -2, 3]) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), trimBushMat);
      bush.position.set(bx, 0.65, bz);
      lawnGroup.add(bush);
    }
  }

  tagBuilding(lawnGroup, 'front-lawn');
  group.add(lawnGroup);

  scene.add(group);
  return { flagMesh };
}
