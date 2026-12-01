import * as THREE from 'three';

export interface CampusMaterialLibrary {
  grassMat: THREE.MeshStandardMaterial;
  lawnMat: THREE.MeshStandardMaterial;
  soilMat: THREE.MeshStandardMaterial;
  roadMat: THREE.MeshStandardMaterial;
  curbMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  creamWallMat: THREE.MeshStandardMaterial;
  whiteWallMat: THREE.MeshStandardMaterial;
  warmYellowWallMat: THREE.MeshStandardMaterial;
  mintWallMat: THREE.MeshStandardMaterial;
  peachWallMat: THREE.MeshStandardMaterial;
  skyWallMat: THREE.MeshStandardMaterial;
  clayWallMat: THREE.MeshStandardMaterial;
  redRoofMat: THREE.MeshStandardMaterial;
  orangeRoofMat: THREE.MeshStandardMaterial;
  blueRoofMat: THREE.MeshStandardMaterial;
  greenRoofMat: THREE.MeshStandardMaterial;
  tealRoofMat: THREE.MeshStandardMaterial;
  darkSlateMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  windowLitMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  lampBulbMat: THREE.MeshStandardMaterial;
  domeRoofMat: THREE.MeshStandardMaterial;
  waterMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(isSoftwareGl: boolean): CampusMaterialLibrary {
  const created: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    created.push(m);
    return m;
  };

  return {
    grassMat: reg(new THREE.MeshStandardMaterial({ color: 0x7bc96f, roughness: 0.92, metalness: 0.0, flatShading: true })),
    lawnMat: reg(new THREE.MeshStandardMaterial({ color: 0x5cb85c, roughness: 0.88, metalness: 0.0, flatShading: true })),
    soilMat: reg(new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.95, metalness: 0.0, flatShading: true })),
    roadMat: reg(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, metalness: 0.05 })),
    curbMat: reg(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, metalness: 0.05 })),
    concreteMat: reg(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8, metalness: 0.05, flatShading: true })),

    creamWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.82, metalness: 0.02 })),
    whiteWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78, metalness: 0.02 })),
    warmYellowWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8, metalness: 0.02 })),
    mintWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.8, metalness: 0.02 })),
    peachWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.8, metalness: 0.02 })),
    skyWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.8, metalness: 0.02 })),
    clayWallMat: reg(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9, metalness: 0.0, flatShading: true })),

    redRoofMat: reg(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55, metalness: 0.08, flatShading: true })),
    orangeRoofMat: reg(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55, metalness: 0.08, flatShading: true })),
    blueRoofMat: reg(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.52, metalness: 0.12, flatShading: true })),
    greenRoofMat: reg(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58, metalness: 0.08, flatShading: true })),
    tealRoofMat: reg(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55, metalness: 0.1, flatShading: true })),
    darkSlateMat: reg(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 })),

    woodMat: reg(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85, metalness: 0.02, flatShading: true })),
    darkWoodMat: reg(new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.88, metalness: 0.02, flatShading: true })),
    metalMat: reg(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.78 })),
    goldMat: reg(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.85 })),

    // Shared glowing window material (emissive increases at night!)
    windowLitMat: reg(
      new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        roughness: 0.15,
        metalness: 0.25,
        emissive: new THREE.Color(0xffd27d),
        emissiveIntensity: 0.0,
      })
    ),
    glassMat: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.12,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.45 : 0.62,
        side: THREE.DoubleSide,
      })
    ),
    // Street lamp & dome bulb material (emissive increases at night!)
    lampBulbMat: reg(
      new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        roughness: 0.2,
        metalness: 0.1,
        emissive: new THREE.Color(0xffdf80),
        emissiveIntensity: 0.1,
      })
    ),
    domeRoofMat: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.38,
        metalness: 0.25,
        side: THREE.DoubleSide,
      })
    ),
    waterMat: reg(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        roughness: 0.12,
        metalness: 0.18,
        transparent: true,
        opacity: 0.86,
        flatShading: true,
      })
    ),
    dispose: () => {
      created.forEach((m) => m.dispose());
    },
  };
}
