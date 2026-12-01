import * as THREE from 'three';
import { CampusMaterialLibrary } from '../materials';

export function tagBuilding(root: THREE.Object3D, buildingId: string): void {
  root.userData.buildingId = buildingId;
  root.traverse((child) => {
    child.userData.buildingId = buildingId;
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
}

export function createHippedRoof(
  width: number,
  depth: number,
  height: number,
  material: THREE.Material
): THREE.Mesh {
  // Rectangular pyramid-like frustum (4-sided hip roof)
  const geo = new THREE.ConeGeometry(1, height, 4);
  geo.rotateY(Math.PI / 4);
  // Scale X and Z to fit width x depth
  const sx = (width / Math.SQRT2);
  const sz = (depth / Math.SQRT2);
  geo.scale(sx, 1, sz);
  const roof = new THREE.Mesh(geo, material);
  roof.position.y = height / 2;
  roof.castShadow = true;
  roof.receiveShadow = true;
  return roof;
}

export function createGableRoof(
  width: number,
  depth: number,
  height: number,
  material: THREE.Material
): THREE.Mesh {
  const halfW = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  shape.lineTo(0, height);
  shape.lineTo(halfW, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depth / 2);
  const roof = new THREE.Mesh(geo, material);
  roof.castShadow = true;
  roof.receiveShadow = true;
  return roof;
}

export function addWindowGrid(
  parent: THREE.Group,
  opts: {
    width: number;
    floors: number;
    floorHeight: number;
    cols: number;
    zOffset: number;
    side?: 'front' | 'back' | 'both';
    mats: CampusMaterialLibrary;
    winW?: number;
    winH?: number;
  }
): void {
  const { width, floors, floorHeight, cols, zOffset, mats } = opts;
  const side = opts.side ?? 'both';
  const winW = opts.winW ?? 1.1;
  const winH = opts.winH ?? 1.25;
  const winGeo = new THREE.BoxGeometry(winW, winH, 0.14);
  const frameGeo = new THREE.BoxGeometry(winW + 0.22, winH + 0.22, 0.08);

  const startX = -((cols - 1) * (width / (cols + 0.5))) / 2;
  const stepX = cols > 1 ? (width / (cols + 0.5)) : 0;

  for (let f = 0; f < floors; f++) {
    const y = f * floorHeight + floorHeight * 0.55;
    for (let c = 0; c < cols; c++) {
      const x = startX + c * stepX;
      if (side === 'front' || side === 'both') {
        const frame = new THREE.Mesh(frameGeo, mats.whiteWallMat);
        frame.position.set(x, y, zOffset);
        parent.add(frame);

        const pane = new THREE.Mesh(winGeo, mats.windowLitMat);
        pane.position.set(x, y, zOffset + 0.04);
        parent.add(pane);
      }
      if (side === 'back' || side === 'both') {
        const frame = new THREE.Mesh(frameGeo, mats.whiteWallMat);
        frame.position.set(x, y, -zOffset);
        parent.add(frame);

        const pane = new THREE.Mesh(winGeo, mats.windowLitMat);
        pane.position.set(x, y, -zOffset - 0.04);
        parent.add(pane);
      }
    }
  }
}

export function createLowPolyVehicle(
  colorHex: number,
  type: 'car' | 'van' | 'pickup',
  mats: CampusMaterialLibrary
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.35,
    flatShading: true,
  });
  const tireMat = mats.darkSlateMat;

  const length = type === 'van' ? 3.8 : type === 'pickup' ? 3.7 : 3.1;
  const width = 1.65;
  const bodyH = type === 'van' ? 1.15 : 0.72;

  // Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(length, bodyH, width), bodyMat);
  chassis.position.y = 0.35 + bodyH / 2;
  chassis.castShadow = true;
  g.add(chassis);

  // Cabin / Top
  if (type === 'van') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(length * 0.92, 0.75, width * 0.92), bodyMat);
    roof.position.set(-0.08, 0.35 + bodyH + 0.32, 0);
    roof.castShadow = true;
    g.add(roof);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(length * 0.94, 0.52, width * 0.86),
      mats.windowLitMat
    );
    windshield.position.set(-0.04, 0.35 + bodyH + 0.3, 0);
    g.add(windshield);
  } else {
    const cabLen = type === 'pickup' ? length * 0.44 : length * 0.54;
    const cabX = type === 'pickup' ? 0.35 : -0.1;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(cabLen, 0.65, width * 0.86), bodyMat);
    cabin.position.set(cabX, 0.35 + bodyH + 0.3, 0);
    cabin.castShadow = true;
    g.add(cabin);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(cabLen + 0.04, 0.46, width * 0.88),
      mats.windowLitMat
    );
    glass.position.set(cabX, 0.35 + bodyH + 0.28, 0);
    g.add(glass);
  }

  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
  wheelGeo.rotateX(Math.PI / 2);
  const wx = length * 0.31;
  const wz = width * 0.48;
  for (const sx of [-wx, wx]) {
    for (const sz of [-wz, wz]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(sx, 0.32, sz);
      g.add(wheel);
    }
  }

  // Headlights
  const hlGeo = new THREE.BoxGeometry(0.08, 0.18, 0.28);
  for (const sz of [-width * 0.32, width * 0.32]) {
    const hl = new THREE.Mesh(hlGeo, mats.lampBulbMat);
    hl.position.set(length / 2 + 0.02, 0.65, sz);
    g.add(hl);
  }

  return g;
}

export function createLowPolyTree(
  scale = 1,
  foliageColor = 0x22c55e,
  variant: 'cone' | 'round' | 'blossom' = 'round'
): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.85, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.2 * scale, 6), trunkMat);
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  if (variant === 'cone') {
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((1.8 - i * 0.4) * scale, (2.2 - i * 0.3) * scale, 7),
        leafMat
      );
      cone.position.y = (2.3 + i * 1.15) * scale;
      cone.castShadow = true;
      g.add(cone);
    }
  } else {
    const mainCanopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65 * scale, 0), leafMat);
    mainCanopy.position.y = 3.2 * scale;
    mainCanopy.castShadow = true;
    g.add(mainCanopy);

    const side1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * scale, 0), leafMat);
    side1.position.set(0.95 * scale, 2.75 * scale, 0.55 * scale);
    side1.castShadow = true;
    g.add(side1);

    const side2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0 * scale, 0), leafMat);
    side2.position.set(-0.85 * scale, 2.9 * scale, -0.5 * scale);
    side2.castShadow = true;
    g.add(side2);
  }

  return g;
}

export function createStreetLamp(mats: CampusMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.8, 7), mats.metalMat);
  pole.position.y = 2.4;
  pole.castShadow = true;
  g.add(pole);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 8), mats.darkSlateMat);
  base.position.y = 0.2;
  g.add(base);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), mats.metalMat);
  arm.position.set(0.5, 4.75, 0);
  g.add(arm);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.32), mats.darkSlateMat);
  housing.position.set(0.95, 4.72, 0);
  g.add(housing);

  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.24), mats.lampBulbMat);
  bulb.position.set(0.95, 4.64, 0);
  g.add(bulb);

  return g;
}
