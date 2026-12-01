import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMPUS_BUILDINGS, OVERVIEW_CAMERA } from '../data/campusBuildings';
import { BuildingEntry, ProjectedLabel } from '../types/campus';
import { createMaterialLibrary, CampusMaterialLibrary } from './materials';
import { buildEnvironment, EnvironmentRefs } from './builders/environment';
import { buildFrontZone, FrontZoneRefs } from './builders/frontZone';
import { buildCenterZone } from './builders/centerZone';
import { buildLeftZone, LeftZoneRefs } from './builders/leftZone';
import { buildRightZone } from './builders/rightZone';

// Pre-allocated math helpers (zero GC in render loop)
const _projVec = new THREE.Vector3();
const _mouseVec = new THREE.Vector2();
const _skyColor = new THREE.Color();
const _fogColor = new THREE.Color();
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();

const COLOR_NIGHT_SKY = new THREE.Color(0x0b1224);
const COLOR_DAWN_SKY = new THREE.Color(0xf6a985);
const COLOR_DAY_SKY = new THREE.Color(0x87cefa);
const COLOR_DUSK_SKY = new THREE.Color(0xf07f5b);

const COLOR_SUN_NOON = new THREE.Color(0xfff5e0);
const COLOR_SUN_GOLDEN = new THREE.Color(0xff9e5e);
const COLOR_MOON = new THREE.Color(0x9cb8ff);

const COLOR_HEMI_DAY_SKY = new THREE.Color(0xbfe8ff);
const COLOR_HEMI_DAY_GND = new THREE.Color(0x527948);
const COLOR_HEMI_NIGHT_SKY = new THREE.Color(0x1f2d52);
const COLOR_HEMI_NIGHT_GND = new THREE.Color(0x131926);

export interface SceneCallbacks {
  onSelectBuilding: (buildingId: string | null) => void;
  onHoverBuilding: (buildingId: string | null) => void;
  onLabelsUpdate: (labels: ProjectedLabel[]) => void;
}

export class CampusSceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: CampusMaterialLibrary;
  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Clock();

  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  // Scene dynamic refs
  private dirLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private envRefs: EnvironmentRefs;
  private frontRefs: FrontZoneRefs;
  private leftRefs: LeftZoneRefs;
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;

  // Time of day (0..24)
  private currentTimeHour = 10.5;
  private targetTimeHour = 10.5;

  // Smooth Camera Fly-To state
  private flying = false;
  private flyTargetPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
  private flyTargetLook = new THREE.Vector3(...OVERVIEW_CAMERA.target);

  // Pointer tracking to separate drags from clicks
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;
  private buildingAnchors: { id: string; worldPos: THREE.Vector3 }[];

  constructor(container: HTMLElement, callbacks: SceneCallbacks, initialHour = 10.5) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentTimeHour = initialHour;
    this.targetTimeHour = initialHour;

    // 1. Software WebGL detection
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    // 3. Scene & Studio Environment Map
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87cefa);
    this.scene.fog = new THREE.FogExp2(0x87cefa, 0.0020);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // 4. Camera & OrbitControls
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.5, 480);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 215;
    this.controls.panSpeed = 0.9;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 1.1;

    // Cancel automatic camera fly-to when user grabs controls
    this.controls.addEventListener('start', () => {
      this.flying = false;
    });

    // 5. Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xbfe8ff, 0x527948, 0.85);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
    this.dirLight.position.set(55, 85, 65);
    this.dirLight.castShadow = !this.isSoftwareGl;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 300;
    const sd = 115;
    this.dirLight.shadow.camera.left = -sd;
    this.dirLight.shadow.camera.right = sd;
    this.dirLight.shadow.camera.top = sd;
    this.dirLight.shadow.camera.bottom = -sd;
    this.dirLight.shadow.bias = -0.0005;
    this.dirLight.shadow.normalBias = 0.03;
    this.scene.add(this.dirLight);

    // Visual Sun & Moon discs in the sky
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
    );
    this.scene.add(this.sunMesh);

    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false })
    );
    this.scene.add(this.moonMesh);

    // 6. Build Materials & Campus Zones
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.mats = createMaterialLibrary(this.isSoftwareGl);

    this.envRefs = buildEnvironment(this.scene, this.mats, maxAnisotropy);
    this.frontRefs = buildFrontZone(this.scene, this.mats, maxAnisotropy);
    buildCenterZone(this.scene, this.mats, maxAnisotropy);
    this.leftRefs = buildLeftZone(this.scene, this.mats, maxAnisotropy);
    buildRightZone(this.scene, this.mats, maxAnisotropy);

    // Pre-compute label 3D anchor points
    this.buildingAnchors = CAMPUS_BUILDINGS.map((b) => ({
      id: b.id,
      worldPos: new THREE.Vector3(b.position[0], b.position[1] + b.labelHeight, b.position[2]),
    }));

    // Pre-warm shaders on hardware GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Apply initial time-of-day lighting
    this.applyTimeOfDay(this.currentTimeHour);

    // 7. Bind DOM Events
    this.bindEvents();

    // 8. Start animation loop
    this.tick();
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('resize', this.onResize);
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent): void => {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // User was dragging/orbiting

    const hitId = this.raycastBuilding(e.clientX, e.clientY);
    if (hitId) {
      this.callbacks.onSelectBuilding(hitId);
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 55) return;
    this.lastHoverCheck = now;

    const hitId = this.raycastBuilding(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    this.callbacks.onHoverBuilding(hitId);
  };

  private raycastBuilding(clientX: number, clientY: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouseVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_mouseVec, this.camera);
    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (obj.userData && obj.userData.buildingId) {
          return obj.userData.buildingId as string;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public setTimeHour(hour: number): void {
    this.targetTimeHour = THREE.MathUtils.clamp(hour, 0, 24);
  }

  public focusBuilding(building: BuildingEntry): void {
    const [bx, by, bz] = building.position;
    const [ox, oy, oz] = building.cameraOffset;
    const [tx, ty, tz] = building.targetOffset ?? [0, 1.8, 0];

    this.flyTargetLook.set(bx + tx, by + ty, bz + tz);
    this.flyTargetPos.set(bx + ox, by + oy, bz + oz);
    this.flying = true;
  }

  public resetOverview(): void {
    this.flyTargetPos.set(...OVERVIEW_CAMERA.position);
    this.flyTargetLook.set(...OVERVIEW_CAMERA.target);
    this.flying = true;
  }

  private applyTimeOfDay(hour: number): void {
    // Sun angle: 6:00 rises at East (+X or -X), 12:00 at zenith, 18:00 sets
    const sunPhase = ((hour - 6) / 24) * Math.PI * 2;
    const sunY = Math.sin(sunPhase); // +1 at noon, -1 at midnight
    const sunX = -Math.cos(sunPhase) * 140;
    const sunZ = 45;
    const sunPosY = sunY * 130;

    this.sunMesh.position.set(sunX, sunPosY, sunZ);
    this.sunMesh.visible = sunPosY > -15;

    // Moon opposite to sun
    this.moonMesh.position.set(-sunX, -sunPosY, -sunZ);
    this.moonMesh.visible = -sunPosY > -15;

    // Normalized daylight factor (0 = deep night, 1 = bright day)
    const dayFactor = THREE.MathUtils.smoothstep(sunY, -0.18, 0.35);
    const goldenFactor = Math.max(0, 1 - Math.abs(sunY - 0.08) * 3.8);

    // Sky & Fog blend
    _skyColor.copy(COLOR_NIGHT_SKY).lerp(COLOR_DAY_SKY, dayFactor);
    if (goldenFactor > 0.01) {
      const warmColor = hour < 12 ? COLOR_DAWN_SKY : COLOR_DUSK_SKY;
      _skyColor.lerp(warmColor, goldenFactor * 0.65);
    }
    _fogColor.copy(_skyColor);
    (this.scene.background as THREE.Color).copy(_skyColor);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_fogColor);
    }

    // Directional Light (Sun during day, Moon during night)
    if (sunY >= -0.05) {
      this.dirLight.position.set(sunX * 0.6, Math.max(18, sunPosY * 0.75), sunZ);
      _sunColor.copy(COLOR_SUN_NOON).lerp(COLOR_SUN_GOLDEN, goldenFactor);
      this.dirLight.color.copy(_sunColor);
      this.dirLight.intensity = THREE.MathUtils.lerp(0.35, 1.65, dayFactor);
    } else {
      this.dirLight.position.set(-sunX * 0.5, Math.max(25, -sunPosY * 0.7), -sunZ);
      this.dirLight.color.copy(COLOR_MOON);
      this.dirLight.intensity = 0.48;
    }

    // Hemisphere fill
    _hemiSky.copy(COLOR_HEMI_NIGHT_SKY).lerp(COLOR_HEMI_DAY_SKY, dayFactor);
    _hemiGround.copy(COLOR_HEMI_NIGHT_GND).lerp(COLOR_HEMI_DAY_GND, dayFactor);
    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.42, 0.92, dayFactor);

    // Environment reflection intensity
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.22, 0.58, dayFactor);

    // Night illumination factor (turns on smoothly around dusk!)
    const nightGlow = 1 - THREE.MathUtils.smoothstep(sunY, -0.1, 0.22);

    // Glowing windows & street lamps
    this.mats.windowLitMat.emissiveIntensity = nightGlow * 1.45;
    this.mats.lampBulbMat.emissiveIntensity = 0.1 + nightGlow * 2.4;

    for (const pl of this.envRefs.nightLights) {
      pl.intensity = nightGlow * 32;
    }

    // Starfield visibility
    const starMat = this.envRefs.stars.material as THREE.PointsMaterial;
    starMat.opacity = nightGlow * 0.88;
  }

  private updateAnimations(delta: number, elapsed: number): void {
    // 1. Waving Thai Flag
    const flagGeo = this.frontRefs.flagMesh.geometry;
    const posAttr = flagGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const wave = Math.sin(x * 2.2 - elapsed * 5.2 + y * 0.6) * (x / 3.2) * 0.28;
      posAttr.setZ(i, wave);
    }
    posAttr.needsUpdate = true;

    // 2. Cars on Highway 1001
    for (const car of this.envRefs.animatedCars) {
      car.mesh.position.x += car.speed * delta;
      if (car.speed > 0 && car.mesh.position.x > car.maxX) {
        car.mesh.position.x = car.minX;
      } else if (car.speed < 0 && car.mesh.position.x < car.minX) {
        car.mesh.position.x = car.maxX;
      }
    }

    // 3. Swimming Fish in Fish Pond
    this.leftRefs.fishGroup.rotation.y = elapsed * 0.65;

    // 4. Pecking Chickens
    this.leftRefs.chickens.forEach((ch, idx) => {
      const bob = Math.max(0, Math.sin(elapsed * 4.5 + idx * 1.7));
      ch.rotation.x = bob * 0.35;
    });

    // 5. Drifting Low-Poly Clouds
    for (const c of this.envRefs.clouds) {
      c.position.x += delta * 1.1;
      if (c.position.x > 115) c.position.x = -115;
    }
  }

  private updateProjectedLabels(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    const camPos = this.camera.position;
    const labels: ProjectedLabel[] = [];

    for (const anchor of this.buildingAnchors) {
      _projVec.copy(anchor.worldPos);
      const distance = camPos.distanceTo(_projVec);
      _projVec.project(this.camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const x = ((_projVec.x + 1) * 0.5) * width;
      const y = ((-_projVec.y + 1) * 0.5) * height;
      const onScreen = x > -80 && x < width + 80 && y > -40 && y < height + 40;

      const scale = THREE.MathUtils.clamp(1.12 - distance * 0.0022, 0.72, 1.05);

      labels.push({
        id: anchor.id,
        x,
        y,
        visible: inFront && onScreen,
        scale,
        distance,
      });
    }

    this.callbacks.onLabelsUpdate(labels);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.elapsedTime;

    // Smooth Time-of-Day transition
    if (Math.abs(this.currentTimeHour - this.targetTimeHour) > 0.001) {
      this.currentTimeHour = THREE.MathUtils.damp(this.currentTimeHour, this.targetTimeHour, 8, delta);
      this.applyTimeOfDay(this.currentTimeHour);
    }

    // Smooth Camera Fly-To damping
    if (this.flying) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.flyTargetPos.x, 5.2, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.flyTargetPos.y, 5.2, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.flyTargetPos.z, 5.2, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.flyTargetLook.x, 6.0, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.flyTargetLook.y, 6.0, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.flyTargetLook.z, 6.0, delta);

      if (
        this.camera.position.distanceTo(this.flyTargetPos) < 0.22 &&
        this.controls.target.distanceTo(this.flyTargetLook) < 0.22
      ) {
        this.flying = false;
      }
    }

    this.controls.update();
    this.updateAnimations(delta, elapsed);
    this.renderer.render(this.scene, this.camera);
    this.updateProjectedLabels();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('resize', this.onResize);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else if (mesh.material) {
          mesh.material.dispose();
        }
      }
    });

    this.mats.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
