import * as THREE from 'three';
import {
  ATTIC_Y,
  BASEMENT_Y,
  buildWallAABBsByFloor,
  FLOOR_2_Y,
  STORY_HEIGHT,
  TRUE_SAFE_CODE,
  WALL_SEGMENTS,
  WALL_THICKNESS,
} from './houseLayout';
import {
  createBrickHearthTexture,
  createCalendarTexture,
  createCarDashTexture,
  createCarPhoneScreenTexture,
  createClockFaceTexture,
  createConcreteBumpTexture,
  createConcreteTexture,
  createFabricBumpTexture,
  createFurnitureWoodTexture,
  createGlowSpriteTexture,
  createGrassTexture,
  createGravelTexture,
  createHospitalNoticeTexture,
  createMarbleTexture,
  createMirrorTexture,
  createOilPaintingTexture,
  createRoadAsphaltTexture,
  createRoadRoughnessBumpTexture,
  createRugTexture,
  createShedTimelinePhotoTexture,
  createSidingFacadeTexture,
  createTileBumpTexture,
  createTileTexture,
  createTornPhotoTexture,
  createUltrasoundTexture,
  createVelvetFabricTexture,
  createWallpaperBumpTexture,
  createWallpaperTexture,
  createWeddingPortraitTexture,
  createWindowMoonTexture,
  createWoodBumpTexture,
  createWoodFloorTexture,
} from './textures';
import {
  buildBathroomSuite,
  buildBookcaseWithBooks,
  buildBotanicalPlant,
  buildChesterfieldSofa,
  buildDetailedBed,
  buildDiningTableSet,
  buildDrapedAtticChair,
  buildFramedPainting,
  buildGramophoneAndCello,
  buildGrandfatherClock,
  buildGrandPiano,
  buildLeatherSuitcase,
  buildRockingHorse,
  buildSpindleDiningChair,
  buildWallSconce,
  buildWardrobeCabinets,
  buildWingbackArmchair,
  createSharedFurnitureGeos,
  FurniturePalette,
} from './furnitureBuilder';
import { AABB, InteractableItem, RoomId } from './types';

export interface BuiltHouse {
  group: THREE.Group;
  collidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] };
  wallCollidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] };
  interactables: InteractableItem[];
  flickerLights: { light: THREE.PointLight; baseIntensity: number; phase: number }[];
  pendulum: THREE.Object3D;
  antidoteMesh: THREE.Object3D;
  safeDoorPivot: THREE.Object3D;
  musicBoxLid: THREE.Object3D;
  clockHourHand: THREE.Object3D;
  clockMinuteHand: THREE.Object3D;
  clockDrawer: THREE.Object3D;
  secretBoxLid: THREE.Object3D;
  epilogueGroup: THREE.Group;
  // 5 Empty Horror Room Dynamic Refs
  dollHeadGroup: THREE.Group;
  kidsShadow: THREE.Group;
  kidsShadowLight: THREE.PointLight;
  washerGroup: THREE.Group;
  washerDrum: THREE.Object3D;
  washerDoorPivot: THREE.Group;
  diningChairSlide: THREE.Group;
  diningExtraBowls: THREE.Group;
  atticShadow: THREE.Group;
  musicDoorItem: InteractableItem | null;
  bedroomDoorItem: InteractableItem | null;
  bedroomCabinetDoorL: THREE.Group;
  bedroomCabinetDoorR: THREE.Group;
  basementDoorPivot: THREE.Group;
  basementLight: THREE.PointLight;
  basementBloodPool: THREE.Group;
  bedroomTrueLight: THREE.PointLight;
  childApparitionGroup: THREE.Group;
  childApparitionLight: THREE.PointLight;
  phantomWifeGroup: THREE.Group;
  dynamicDropsGroup: THREE.Group;
  // Escape Ending Dynamic Refs
  frontDoorItem: InteractableItem;
  shedDoorItem: InteractableItem;
  dirtMoundRaised: THREE.Group;
  dirtMoundDug: THREE.Group;
  shovelMesh: THREE.Group;
  workbenchSlotMeshes: THREE.Object3D[];
  workbenchAssembledShotgun: THREE.Group;
  workbenchShellMesh: THREE.Group;
  escapeKeyItem: InteractableItem;
  escapeKeyMesh: THREE.Group;
  carGroup: THREE.Group;
  carDoorPivot: THREE.Group;
  carHeadlightL: THREE.SpotLight;
  carHeadlightR: THREE.SpotLight;
  carHeadlightBeams: THREE.Group;
  carHeadlightGlowMat: THREE.MeshBasicMaterial;
  carMirrorPlane: THREE.Mesh;
  carDashGlow: THREE.Mesh;
  // Story Intro & Exterior Realism Refs
  moonDirLight: THREE.DirectionalLight;
  introWindowLight: THREE.PointLight;
  introWindowGlassMat: THREE.MeshStandardMaterial;
  introWindowSilhouette: THREE.Group;
  introLivingBriefcase: THREE.Group;
  introHungCoat: THREE.Group;
  carBriefcase: THREE.Group;
  carPhoneGroup: THREE.Group;
  carPhoneScreenMat: THREE.MeshBasicMaterial;
  carWiperL: THREE.Object3D;
  carWiperR: THREE.Object3D;
  streetLights: THREE.PointLight[];
  rainStreaks: THREE.LineSegments;
  // Garden Generator Refs
  generatorGroup: THREE.Group;
  generatorBasePos: THREE.Vector3;
  generatorLight: THREE.PointLight;
  generatorIndicatorMat: THREE.MeshStandardMaterial;
  generatorLeverPivot: THREE.Group;
  // 8-digit Safe Puzzle Refs (Kids Crib & Garden Baby Grave)
  bathroomTeddyMesh: THREE.Group;
  cribTeddyMesh: THREE.Group;
  cribLetterMesh: THREE.Group;
  graveMoundRaised: THREE.Group;
  graveMoundDug: THREE.Group;
  // Support Weapon Puzzle Refs (Garden Shed Bolt Cutters & Attic Locked Cabinet)
  boltCuttersMesh: THREE.Group;
  atticCabDoorL: THREE.Group;
  atticCabDoorR: THREE.Group;
  atticCabChainGroup: THREE.Group;
  atticStunGunMesh: THREE.Group;
  atticTranqDartMeshes: [THREE.Group, THREE.Group];
  // Power Outage Lighting Control Refs
  powerLights: { light: THREE.PointLight; baseIntensity: number }[];
  powerGlowObjects: THREE.Object3D[];
  powerBulbMats: { mat: THREE.MeshBasicMaterial; onColor: number }[];
  powerEmissiveMats: { mat: THREE.MeshStandardMaterial; onIntensity: number }[];
  clueDimLights: { light: THREE.PointLight; baseIntensity: number }[];
  moonGlassMat: THREE.MeshStandardMaterial;
  moonShaftMat: THREE.MeshBasicMaterial;
  gardenMoonLight: THREE.PointLight;
  drivewayMoonLight: THREE.PointLight;
  updateRain: (dt: number, camPos: THREE.Vector3, active: boolean) => void;
  updateDust: (dt: number, camPos: THREE.Vector3, active: boolean) => void;
  setMirrorCleared: (cleared: boolean) => void;
  setPortraitRevealed: (revealed: boolean) => void;
  dispose: () => void;
}

export function buildHouseScene(anisotropy: number, isSoftwareGl: boolean): BuiltHouse {
  const group = new THREE.Group();
  const collidersByFloor = buildWallAABBsByFloor();
  const wallCollidersByFloor = {
    floor1: collidersByFloor.floor1.filter((c) => c.label === 'wall'),
    floor2: collidersByFloor.floor2.filter((c) => c.label === 'wall'),
    floor3: collidersByFloor.floor3.filter((c) => c.label === 'wall'),
  };

  const interactables: InteractableItem[] = [];
  const flickerLights: { light: THREE.PointLight; baseIntensity: number; phase: number }[] = [];
  const powerLights: { light: THREE.PointLight; baseIntensity: number }[] = [];
  const powerGlowObjects: THREE.Object3D[] = [];
  const powerBulbMats: { mat: THREE.MeshBasicMaterial; onColor: number }[] = [];
  const powerEmissiveMats: { mat: THREE.MeshStandardMaterial; onIntensity: number }[] = [];
  const clueDimLights: { light: THREE.PointLight; baseIntensity: number }[] = [];
  const registeredBulbMats = new Set<THREE.MeshBasicMaterial>();
  const trackBulbMat = (mat: THREE.MeshBasicMaterial) => {
    if (!registeredBulbMats.has(mat)) {
      registeredBulbMats.add(mat);
      powerBulbMats.push({ mat, onColor: mat.color.getHex() });
    }
    return mat;
  };
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // High-resolution procedural textures & PBR materials
  const woodFloorTex = track(createWoodFloorTexture(anisotropy));
  const woodBumpTex = track(createWoodBumpTexture(anisotropy));
  const wallTex = track(createWallpaperTexture(anisotropy));
  const wallBumpTex = track(createWallpaperBumpTexture(anisotropy));
  const kitchenTileTex = track(createTileTexture('#2b2926', '#191816', 7, anisotropy));
  const bathTileTex = track(createTileTexture('#273538', '#182224', 7, anisotropy));
  const rugTex = track(createRugTexture(anisotropy));
  const moonWinTex = track(createWindowMoonTexture(anisotropy));
  const portraitTex = track(createWeddingPortraitTexture(anisotropy, false));
  const portraitSecretTex = track(createWeddingPortraitTexture(anisotropy, false, TRUE_SAFE_CODE));
  const newPortraitTex = track(createWeddingPortraitTexture(anisotropy, true));
  const calendarTex = track(createCalendarTexture(anisotropy));
  const clockTex = track(createClockFaceTexture(anisotropy));
  const mirrorFogTex = track(createMirrorTexture(false, anisotropy));
  const mirrorClearTex = track(createMirrorTexture(true, anisotropy));
  const concreteTex = track(createConcreteTexture(anisotropy));
  const tornPhotoTex = track(createTornPhotoTexture(anisotropy));
  const hospitalPaperTex = track(createHospitalNoticeTexture(anisotropy));
  const grassTex = track(createGrassTexture(anisotropy));
  const gravelTex = track(createGravelTexture(anisotropy));
  const shedPhotoTex = track(createShedTimelinePhotoTexture(anisotropy));
  const roadTex = track(createRoadAsphaltTexture(anisotropy));
  const roadBumpTex = track(createRoadRoughnessBumpTexture(anisotropy));
  const sidingTex = track(createSidingFacadeTexture(anisotropy));
  const carDashTex = track(createCarDashTexture(anisotropy));
  const carPhoneTex = track(createCarPhoneScreenTexture(anisotropy));

  const tileBumpTex = track(createTileBumpTexture(7, anisotropy));
  const concreteBumpTex = track(createConcreteBumpTexture(anisotropy));
  const marbleTex = track(createMarbleTexture(anisotropy));
  const furnWoodTex = track(createFurnitureWoodTexture(anisotropy, false));
  const darkFurnWoodTex = track(createFurnitureWoodTexture(anisotropy, true));
  const velvetRedTex = track(createVelvetFabricTexture('#58161f', '#360b11', anisotropy));
  const velvetNavyTex = track(createVelvetFabricTexture('#1e2f44', '#101a26', anisotropy));
  const fabricBumpTex = track(createFabricBumpTexture(anisotropy));
  const brickTex = track(createBrickHearthTexture(anisotropy));
  const oilPaintTex0 = track(createOilPaintingTexture(0, anisotropy));
  const oilPaintTex1 = track(createOilPaintingTexture(1, anisotropy));
  const oilPaintTex2 = track(createOilPaintingTexture(2, anisotropy));
  const oilPaintTex3 = track(createOilPaintingTexture(3, anisotropy));
  const oilPaintTex4 = track(createOilPaintingTexture(4, anisotropy));
  const ultrasoundTex = track(createUltrasoundTexture(anisotropy));
  const glowSpriteTex = track(createGlowSpriteTexture());
  const glowSpriteMat = track(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0xffc882,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const candleFlameMat = track(new THREE.MeshBasicMaterial({ color: 0xffdd94 }));

  const floorMat = track(
    new THREE.MeshPhysicalMaterial({
      map: woodFloorTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.032,
      roughness: 0.44,
      metalness: 0.06,
      clearcoat: 0.28,
      clearcoatRoughness: 0.36,
    })
  );
  const kitchenFloorMat = track(
    new THREE.MeshPhysicalMaterial({
      map: kitchenTileTex,
      bumpMap: tileBumpTex,
      bumpScale: 0.022,
      roughness: 0.3,
      metalness: 0.1,
      clearcoat: 0.35,
      clearcoatRoughness: 0.24,
    })
  );
  const bathFloorMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bathTileTex,
      bumpMap: tileBumpTex,
      bumpScale: 0.024,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 0.62,
      clearcoatRoughness: 0.14,
    })
  );
  const ceilingMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1716, roughness: 0.92 }));
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: wallTex,
      bumpMap: wallBumpTex,
      bumpScale: 0.024,
      roughness: 0.78,
      metalness: 0.03,
    })
  );
  const trimWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: darkFurnWoodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.014,
      color: 0xc2b0a4,
      roughness: 0.5,
      metalness: 0.06,
    })
  );
  const darkWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: darkFurnWoodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.018,
      roughness: 0.44,
      metalness: 0.08,
    })
  );
  const mahoganyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: furnWoodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.015,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    })
  );
  const velvetRedMat = track(
    new THREE.MeshPhysicalMaterial({
      map: velvetRedTex,
      bumpMap: fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.86,
      metalness: 0.02,
      sheen: 0.72,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0x9b303c),
    })
  );
  const velvetNavyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: velvetNavyTex,
      bumpMap: fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.84,
      metalness: 0.02,
      sheen: 0.65,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0x476a94),
    })
  );
  const pastelBlueMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3d556b,
      bumpMap: fabricBumpTex,
      bumpScale: 0.01,
      roughness: 0.82,
    })
  );
  const marbleMat = track(
    new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
    })
  );
  const brassMat = track(new THREE.MeshPhysicalMaterial({ color: 0xc29848, roughness: 0.2, metalness: 0.92, clearcoat: 0.2 }));
  const goldMat = track(new THREE.MeshPhysicalMaterial({ color: 0xefc762, roughness: 0.14, metalness: 0.96, clearcoat: 0.25 }));
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xd1dce8, roughness: 0.14, metalness: 0.94 }));
  const ceramicMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xdcd5c8, roughness: 0.2, metalness: 0.05, clearcoat: 0.55, clearcoatRoughness: 0.16 })
  );
  const porcelainMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xe6e3dc, roughness: 0.18, metalness: 0.06, clearcoat: 0.65, clearcoatRoughness: 0.12 })
  );
  const paperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe7d9ba,
      roughness: 0.85,
      emissive: 0x2a1f0f,
      emissiveIntensity: 0.32,
    })
  );
  const metalDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.34, metalness: 0.84 }));
  const fabricLinenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x80776e,
      bumpMap: fabricBumpTex,
      bumpScale: 0.012,
      roughness: 0.88,
    })
  );
  const mirrorMat = track(new THREE.MeshStandardMaterial({ map: mirrorFogTex, roughness: 0.22, metalness: 0.25 }));
  const pianoBlackMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x0f0e10, roughness: 0.12, metalness: 0.24, clearcoat: 0.88, clearcoatRoughness: 0.08 })
  );
  const moonGlassMat = track(
    new THREE.MeshStandardMaterial({
      map: moonWinTex,
      emissive: 0x1b2d47,
      emissiveMap: moonWinTex,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    })
  );
  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      map: concreteTex,
      bumpMap: concreteBumpTex,
      bumpScale: 0.018,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  const brickMat = track(
    new THREE.MeshStandardMaterial({
      map: brickTex,
      bumpMap: concreteBumpTex,
      bumpScale: 0.022,
      roughness: 0.92,
    })
  );
  const glassClearMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.45,
      clearcoat: 0.9,
    })
  );
  const leatherMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2318, roughness: 0.52, metalness: 0.12 }));
  const foliageMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3f27, roughness: 0.72, side: THREE.DoubleSide }));
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x241710, roughness: 0.96 }));
  const bookMats: THREE.Material[] = [
    track(new THREE.MeshStandardMaterial({ color: 0x5f1820, roughness: 0.65 })),
    track(new THREE.MeshStandardMaterial({ color: 0x1d3448, roughness: 0.65 })),
    track(new THREE.MeshStandardMaterial({ color: 0x23422b, roughness: 0.65 })),
    track(new THREE.MeshStandardMaterial({ color: 0x523920, roughness: 0.65 })),
    track(new THREE.MeshStandardMaterial({ color: 0x423b32, roughness: 0.7 })),
  ];

  const furnPalette: FurniturePalette = {
    track,
    mahoganyMat,
    darkWoodMat,
    trimWoodMat,
    velvetRedMat,
    velvetNavyMat,
    pastelBlueMat,
    fabricLinenMat,
    marbleMat,
    ceramicMat,
    porcelainMat,
    brassMat,
    goldMat,
    chromeMat,
    metalDarkMat,
    pianoBlackMat,
    paperMat,
    leatherMat,
    brickMat,
    glassClearMat,
    glowSpriteMat,
    candleFlameMat,
    bookMats,
    foliageMat,
    soilMat,
  };
  const sharedGeos = createSharedFurnitureGeos(track);

  const addBoxCollider = (floor: 1 | 2 | 3, cx: number, cz: number, w: number, d: number, label: string) => {
    const box: AABB = { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, label };
    if (floor === 1) collidersByFloor.floor1.push(box);
    else if (floor === 2) collidersByFloor.floor2.push(box);
    else collidersByFloor.floor3.push(box);
  };

  // ==================== 1. FLOORS, CEILINGS & BASEBOARDS ====================
  const f1 = new THREE.Mesh(track(new THREE.PlaneGeometry(36.2, 27.2)), floorMat);
  f1.rotation.x = -Math.PI / 2;
  f1.position.set(0, 0, 0);
  f1.receiveShadow = true;
  group.add(f1);

  const kitchenTile = new THREE.Mesh(track(new THREE.PlaneGeometry(13.8, 9.4)), kitchenFloorMat);
  kitchenTile.rotation.x = -Math.PI / 2;
  kitchenTile.position.set(-11.1, 0.02, 1.5);
  kitchenTile.receiveShadow = true;
  group.add(kitchenTile);

  const bathTile = new THREE.Mesh(track(new THREE.PlaneGeometry(7.0, 9.4)), bathFloorMat);
  bathTile.rotation.x = -Math.PI / 2;
  bathTile.position.set(7.7, 0.02, 1.5);
  bathTile.receiveShadow = true;
  group.add(bathTile);

  // Master Bath Tile (Floor 2, X: -11.2..-4.2, Z: -3.0..3.0) + Covered Back Veranda Patio (X: -22.2..-18.0, Z: -1.8..5.8)
  const masterBathTile = new THREE.Mesh(track(new THREE.PlaneGeometry(6.9, 5.9)), bathFloorMat);
  masterBathTile.rotation.x = -Math.PI / 2;
  masterBathTile.position.set(-7.7, FLOOR_2_Y + 0.015, 0.0);
  masterBathTile.receiveShadow = true;
  const verandaSlab = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 7.6)), concreteMat);
  verandaSlab.rotation.x = -Math.PI / 2;
  verandaSlab.position.set(-20.2, 0.02, 2.0);
  verandaSlab.receiveShadow = true;
  const verandaRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.2, 7.8)), darkWoodMat);
  verandaRoof.position.set(-20.3, 3.35, 2.0);
  const verandaStep = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.12, 3.2)), concreteMat);
  verandaStep.position.set(-22.5, 0.04, 2.0);
  group.add(masterBathTile, verandaSlab, verandaRoof, verandaStep);

  const diningRug = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.4, 5.6)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88 }))
  );
  diningRug.rotation.x = -Math.PI / 2;
  diningRug.position.set(-8.6, 0.02, -8.4);
  group.add(diningRug);

  const livingRug = new THREE.Mesh(
    track(new THREE.PlaneGeometry(9.2, 5.2)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88 }))
  );
  livingRug.rotation.x = -Math.PI / 2;
  livingRug.position.set(-9.5, 0.02, 10.2);
  group.add(livingRug);

  const parlorRug = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.0, 4.8)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88 }))
  );
  parlorRug.rotation.x = -Math.PI / 2;
  parlorRug.position.set(7.4, 0.02, 9.8);
  group.add(parlorRug);

  const hallRunner = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.0, 14.5)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 }))
  );
  hallRunner.rotation.x = -Math.PI / 2;
  hallRunner.position.set(0, 0.02, 2.2);
  group.add(hallRunner);

  // Floor 2 Deck (Y = 4.0) with Stairwell 1->2 cutout (X: -1.2..1.2, Z: -9.5..-2.5)
  const addDeckSlab = (y: number, minX: number, maxX: number, minZ: number, maxZ: number) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const floorTop = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.2, d)), floorMat);
    floorTop.position.set(cx, y - 0.1, cz);
    floorTop.receiveShadow = true;
    const ceilBot = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), ceilingMat);
    ceilBot.rotation.x = Math.PI / 2;
    ceilBot.position.set(cx, y - 0.21, cz);
    group.add(floorTop, ceilBot);
  };
  addDeckSlab(FLOOR_2_Y, -18.1, -1.2, -13.6, 13.6);
  addDeckSlab(FLOOR_2_Y, 1.2, 18.1, -13.6, 13.6);
  addDeckSlab(FLOOR_2_Y, -1.2, 1.2, -2.5, 13.6);
  addDeckSlab(FLOOR_2_Y, -1.2, 1.2, -13.6, -9.5);

  // Attic Deck (Y = 8.0) with Stairwell 2->3 cutout (X: -1.05..1.05, Z: 3.5..9.5)
  addDeckSlab(ATTIC_Y, -18.1, -1.05, -13.6, 13.6);
  addDeckSlab(ATTIC_Y, 1.05, 18.1, -13.6, 13.6);
  addDeckSlab(ATTIC_Y, -1.05, 1.05, -13.6, 3.5);
  addDeckSlab(ATTIC_Y, -1.05, 1.05, 9.5, 13.6);

  // Attic Roof + Exposed Timber Rafters (28.4m x 19.4m)
  const atticRoof = new THREE.Mesh(track(new THREE.PlaneGeometry(28.4, 19.4)), ceilingMat);
  atticRoof.rotation.x = Math.PI / 2;
  atticRoof.position.set(0, ATTIC_Y + STORY_HEIGHT, 3.0);
  group.add(atticRoof);

  for (let bz = -4.5; bz <= 10.5; bz += 3.0) {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(28.0, 0.24, 0.26)), trimWoodMat);
    beam.position.set(0, ATTIC_Y + STORY_HEIGHT - 0.12, bz);
    group.add(beam);
  }

  // ==================== 2. WALLS, ARCHITECTURAL TRIM & MOONLIT WINDOWS ====================
  const wallGeo = track(new THREE.BoxGeometry(1, STORY_HEIGHT, 1));
  const trimGeo = track(new THREE.BoxGeometry(1, 0.18, 1));
  for (const seg of WALL_SEGMENTS) {
    const baseY = seg.floor === 1 ? 0 : seg.floor === 2 ? FLOOR_2_Y : ATTIC_Y;
    const dx = Math.abs(seg.x2 - seg.x1);
    const dz = Math.abs(seg.z2 - seg.z1);
    const len = Math.max(dx, dz) + WALL_THICKNESS;
    const horizontal = dx >= dz;

    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set((seg.x1 + seg.x2) / 2, baseY + STORY_HEIGHT / 2, (seg.z1 + seg.z2) / 2);
    wall.scale.set(horizontal ? len : WALL_THICKNESS, 1, horizontal ? WALL_THICKNESS : len);
    wall.castShadow = !isSoftwareGl;
    wall.receiveShadow = true;

    const baseboard = new THREE.Mesh(trimGeo, trimWoodMat);
    baseboard.position.set(wall.position.x, baseY + 0.09, wall.position.z);
    baseboard.scale.set(
      horizontal ? len : WALL_THICKNESS + 0.05,
      1,
      horizontal ? WALL_THICKNESS + 0.05 : len
    );

    const crown = new THREE.Mesh(trimGeo, trimWoodMat);
    crown.position.set(wall.position.x, baseY + STORY_HEIGHT - 0.09, wall.position.z);
    crown.scale.set(
      horizontal ? len : WALL_THICKNESS + 0.05,
      1,
      horizontal ? WALL_THICKNESS + 0.05 : len
    );

    group.add(wall, baseboard, crown);
  }

  // Living Room -> Hallway grand archway pilasters
  for (const px of [-1.85, 1.85]) {
    const pilaster = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, STORY_HEIGHT, 0.44)), trimWoodMat);
    pilaster.position.set(px, STORY_HEIGHT / 2, 6.2);
    group.add(pilaster);
  }
  const archHeader = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 0.65, 0.36)), trimWoodMat);
  archHeader.position.set(0, STORY_HEIGHT - 0.325, 6.2);
  group.add(archHeader);

  // Moonlit Windows on outer walls with velvet curtains & brass rod
  const addWindow = (x: number, baseY: number, z: number, rotY: number, width = 2.0, height = 1.9) => {
    const wg = new THREE.Group();
    wg.position.set(x, baseY + 1.95, z);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.12)), trimWoodMat);
    const pane = new THREE.Mesh(track(new THREE.PlaneGeometry(width, height)), moonGlassMat);
    pane.position.z = 0.065;
    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.36, 0.08, 0.26)), darkWoodMat);
    sill.position.set(0, -height / 2 - 0.1, 0.08);
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, width + 0.72, 8)), brassMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, height / 2 + 0.2, 0.12);
    const drapeGeo = track(new THREE.CylinderGeometry(0.11, 0.16, height + 0.38, 10));
    const drapeL = new THREE.Mesh(drapeGeo, velvetRedMat);
    drapeL.position.set(-width / 2 - 0.14, 0.02, 0.12);
    const drapeR = new THREE.Mesh(drapeGeo, velvetRedMat);
    drapeR.position.set(width / 2 + 0.14, 0.02, 0.12);
    wg.add(frame, pane, sill, rod, drapeL, drapeR);
    group.add(wg);
  };
  addWindow(-9.5, 0, 13.32, Math.PI, 2.4, 2.0);
  addWindow(9.7, 0, 13.32, Math.PI, 1.85, 1.9);
  addWindow(14.6, 0, 13.32, Math.PI, 2.1, 1.9);
  addWindow(-17.82, 0, -11.4, Math.PI / 2, 1.8, 1.7);
  addWindow(-17.82, 0, 9.5, Math.PI / 2, 2.1, 1.8);
  addWindow(17.82, 0, 7.2, -Math.PI / 2, 2.1, 1.8);
  addWindow(17.82, 0, -8.4, -Math.PI / 2, 2.0, 1.8);
  addWindow(-17.82, FLOOR_2_Y, 11.1, Math.PI / 2, 2.0, 1.8);
  addWindow(-17.82, FLOOR_2_Y, -5.6, Math.PI / 2, 1.9, 1.7);
  addWindow(17.82, FLOOR_2_Y, 7.2, -Math.PI / 2, 2.2, 1.9);
  addWindow(17.82, FLOOR_2_Y, -7.8, -Math.PI / 2, 2.0, 1.7);

  // ==================== 3. GRAND STAIRCASES WITH HANDRAILS & BALUSTRADES ====================
  const buildStaircase = (
    startY: number,
    endY: number,
    startZ: number,
    endZ: number,
    width: number,
    steps: number,
    withCarpet: boolean
  ) => {
    const totalZ = endZ - startZ;
    const totalY = endY - startY;
    const stepDepth = Math.abs(totalZ) / steps;
    const stepRise = totalY / steps;

    for (let i = 0; i < steps; i++) {
      const sy = startY + (i + 0.5) * stepRise;
      const sz = startZ + (i + 0.5) * (totalZ / steps);
      const step = new THREE.Mesh(
        track(new THREE.BoxGeometry(width, stepRise + 0.04, stepDepth + 0.04)),
        darkWoodMat
      );
      step.position.set(0, sy, sz);
      step.receiveShadow = true;
      group.add(step);

      if (withCarpet) {
        const runner = new THREE.Mesh(
          track(new THREE.BoxGeometry(width * 0.58, 0.025, stepDepth + 0.03)),
          velvetRedMat
        );
        runner.position.set(0, sy + stepRise * 0.5 + 0.01, sz);
        group.add(runner);
      }
    }

    const railLen = Math.hypot(totalZ, totalY);
    const slopeAng = Math.atan2(totalY, Math.abs(totalZ));
    const zSign = totalZ < 0 ? 1 : -1;
    for (const side of [-1, 1]) {
      const rx = side * (width / 2 + 0.06);
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.09, railLen)), mahoganyMat);
      rail.position.set(rx, (startY + endY) / 2 + 0.92, (startZ + endZ) / 2);
      rail.rotation.x = zSign * slopeAng;
      group.add(rail);

      for (const [py, pz] of [
        [startY, startZ],
        [endY, endZ],
      ]) {
        const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 1.05, 0.13)), mahoganyMat);
        post.position.set(rx, py + 0.525, pz);
        const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 10, 10)), brassMat);
        finial.position.set(rx, py + 1.08, pz);
        group.add(post, finial);
      }
    }
  };
  buildStaircase(0, FLOOR_2_Y, -2.5, -9.5, 2.28, 20, true);
  buildStaircase(FLOOR_2_Y, ATTIC_Y, 3.5, 9.5, 1.98, 16, false);

  // Stairwell gallery guardrails on Floor 2 and Attic matching colliders
  const addGalleryRail = (y: number, x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const horiz = Math.abs(dx) >= Math.abs(dz);
    const topBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(horiz ? len : 0.1, 0.09, horiz ? 0.1 : len)),
      mahoganyMat
    );
    topBar.position.set((x1 + x2) / 2, y + 0.96, (z1 + z2) / 2);
    group.add(topBar);
    const count = Math.max(2, Math.round(len / 0.55));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.032, 0.94, 8)), trimWoodMat);
      post.position.set(x1 + dx * t, y + 0.47, z1 + dz * t);
      group.add(post);
    }
  };
  // Floor 2 stairwell 1->2 surround (open at North Z = -9.5)
  addGalleryRail(FLOOR_2_Y, -1.24, -9.5, -1.24, -2.42);
  addGalleryRail(FLOOR_2_Y, 1.24, -9.5, 1.24, -2.42);
  addGalleryRail(FLOOR_2_Y, -1.24, -2.42, 1.24, -2.42);
  // Floor 2 stair 2->3 side rails
  addGalleryRail(FLOOR_2_Y, -1.1, 3.5, -1.1, 9.55);
  addGalleryRail(FLOOR_2_Y, 1.1, 3.5, 1.1, 9.55);
  addGalleryRail(FLOOR_2_Y, -1.1, 9.55, 1.1, 9.55);
  // Attic stairwell 2->3 surround (open at North Z = 9.5)
  addGalleryRail(ATTIC_Y, -1.1, 3.42, -1.1, 9.5);
  addGalleryRail(ATTIC_Y, 1.1, 3.42, 1.1, 9.5);
  addGalleryRail(ATTIC_Y, -1.1, 3.42, 1.1, 3.42);

  // ==================== 4. WARM LIGHTING & CHANDELIER ====================
  const addRoomLight = (
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    dist: number,
    phase: number,
    castShadow = false
  ) => {
    const l = new THREE.PointLight(color, intensity, dist, 1.65);
    l.position.set(x, y, z);
    if (castShadow && !isSoftwareGl) {
      l.castShadow = true;
      l.shadow.mapSize.set(512, 512);
      l.shadow.bias = -0.0006;
    }
    group.add(l);
    flickerLights.push({ light: l, baseIntensity: intensity, phase });

    const sconceMat = trackBulbMat(track(new THREE.MeshBasicMaterial({ color: 0xffd29a })));
    const sconce = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.09, 10, 10)),
      sconceMat
    );
    sconce.position.set(x, y + 0.14, z);
    const cap = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.12, 12)), brassMat);
    cap.position.set(x, y + 0.24, z);
    const halo = new THREE.Sprite(glowSpriteMat);
    halo.position.set(x, y + 0.14, z);
    halo.scale.set(0.68, 0.68, 1);
    powerGlowObjects.push(halo);
    group.add(sconce, cap, halo);
  };

  // Floor 1 (Cohesive 36m x 27m manor lighting)
  addRoomLight(0, 3.25, 9.8, 0xffc688, 0.98, 13.5, 0.2, true); // Living Chandelier
  addRoomLight(-9.5, 3.15, 9.8, 0xffc88c, 0.65, 12.5, 0.6); // West Living Sofa
  addRoomLight(7.4, 3.15, 9.8, 0xffbe7e, 0.65, 12.0, 0.9); // East Living Parlor
  addRoomLight(14.6, 3.15, 6.5, 0xffbf7a, 0.68, 12.0, 3.9); // Family Library
  addRoomLight(0, 3.2, 0.5, 0xffd09c, 0.68, 12.5, 1.1); // Central Hallway
  addRoomLight(-11.1, 3.2, 1.5, 0xffd7a8, 0.76, 12.5, 2.2); // Kitchen
  addRoomLight(-15.4, 3.15, -8.4, 0xd9b384, 0.6, 10.5, 2.5); // Kitchen Pantry
  addRoomLight(-8.5, 3.1, -8.4, 0xe8a878, 0.62, 11.5, 3.3); // Dining
  addRoomLight(7.7, 3.2, 1.5, 0x8fb8b6, 0.74, 11.5, 4.4); // Bathroom
  addRoomLight(11.1, 3.1, -8.4, 0x8fa1ad, 0.62, 12.5, 5.1); // Laundry
  addRoomLight(-20.2, 3.05, 2.0, 0xffca8a, 0.78, 11.5, 3.1); // Covered Back Veranda
  // Floor 2
  addRoomLight(0, FLOOR_2_Y + 3.2, -1.0, 0xffc88c, 0.72, 13.0, 0.8); // Landing North-Mid
  addRoomLight(0, FLOOR_2_Y + 3.2, 10.5, 0xffc486, 0.64, 12.0, 1.3); // Landing South Gallery
  addRoomLight(-11.0, FLOOR_2_Y + 3.2, 8.4, 0xffc288, 0.88, 13.5, 1.7, false); // Master Bedroom
  addRoomLight(-14.6, FLOOR_2_Y + 3.15, 0.0, 0xebc294, 0.66, 10.5, 3.2); // Dressing Room
  addRoomLight(-7.7, FLOOR_2_Y + 3.15, 0.0, 0x97bfbd, 0.68, 10.5, 2.1); // Master Bath
  addRoomLight(-11.0, FLOOR_2_Y + 3.1, -8.2, 0x7c97b5, 0.48, 12.5, 2.9); // Kids Room
  addRoomLight(11.0, FLOOR_2_Y + 3.2, 7.2, 0xffc082, 0.84, 13.5, 3.6); // Study
  addRoomLight(11.0, FLOOR_2_Y + 3.1, -6.8, 0xc79e6c, 0.62, 12.5, 4.9); // Music Room
  // Attic
  addRoomLight(0, ATTIC_Y + 3.15, 2.0, 0x9aa6b8, 0.72, 17.5, 6.2);
  addRoomLight(-8.5, ATTIC_Y + 3.05, 1.5, 0x8d97a8, 0.56, 14.5, 6.8);
  addRoomLight(8.5, ATTIC_Y + 3.05, 1.5, 0x8d97a8, 0.56, 14.5, 7.3);
  addRoomLight(0, ATTIC_Y + 3.05, 9.8, 0xa89b8a, 0.54, 12.0, 7.9);

  // Decorative Chandelier frame in Living Room
  const chandelier = new THREE.Group();
  chandelier.position.set(0, 3.4, 9.8);
  const chChain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8)), brassMat);
  chChain.position.y = 0.25;
  const chRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.45, 0.03, 8, 20)), brassMat);
  chRing.rotation.x = Math.PI / 2;
  chandelier.add(chChain, chRing);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8)), brassMat);
    arm.position.set(Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45);
    const bulbMat = trackBulbMat(track(new THREE.MeshBasicMaterial({ color: 0xffe4b5 })));
    const bulb = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.045, 8, 8)),
      bulbMat
    );
    bulb.position.set(Math.cos(a) * 0.45, 0.2, Math.sin(a) * 0.45);
    const bulbHalo = new THREE.Sprite(glowSpriteMat);
    bulbHalo.position.copy(bulb.position);
    bulbHalo.scale.set(0.32, 0.32, 1);
    powerGlowObjects.push(bulbHalo);
    chandelier.add(arm, bulb, bulbHalo);
  }
  group.add(chandelier);

  // Warm True Ending Bedroom Lamp
  const bedroomTrueLight = new THREE.PointLight(0xffe1b0, 0, 15, 1.4);
  bedroomTrueLight.position.set(-13.6, FLOOR_2_Y + 2.6, 10.2);
  group.add(bedroomTrueLight);

  // ==================== 5. DOORS & LOCKED FRONT EXIT ====================
  const doorLeafMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2116, roughness: 0.48, metalness: 0.08 }));
  const addDoor = (
    id: string,
    label: string,
    room: RoomId,
    floor: 1 | 2,
    pivotX: number,
    pivotZ: number,
    width: number,
    axis: 'x' | 'z',
    openSign: 1 | -1
  ): InteractableItem => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const pivot = new THREE.Group();
    pivot.position.set(pivotX, baseY, pivotZ);

    const doorH = 2.65;
    const cx = axis === 'x' ? pivotX + width / 2 : pivotX;
    const cz = axis === 'x' ? pivotZ : pivotZ + width / 2;

    // Overhead solid wall lintel + crown trim + wooden door casing sealing the 2.65m..3.80m gap
    const lintelH = STORY_HEIGHT - doorH;
    const lintel = new THREE.Mesh(
      track(
        new THREE.BoxGeometry(
          axis === 'x' ? width + 0.14 : WALL_THICKNESS,
          lintelH,
          axis === 'x' ? WALL_THICKNESS : width + 0.14
        )
      ),
      wallMat
    );
    lintel.position.set(cx, baseY + doorH + lintelH / 2, cz);

    const lintelCrown = new THREE.Mesh(
      track(
        new THREE.BoxGeometry(
          axis === 'x' ? width + 0.14 : WALL_THICKNESS + 0.05,
          0.18,
          axis === 'x' ? WALL_THICKNESS + 0.05 : width + 0.14
        )
      ),
      trimWoodMat
    );
    lintelCrown.position.set(cx, baseY + STORY_HEIGHT - 0.09, cz);

    const jambHeader = new THREE.Mesh(
      track(
        new THREE.BoxGeometry(
          axis === 'x' ? width + 0.18 : WALL_THICKNESS + 0.05,
          0.1,
          axis === 'x' ? WALL_THICKNESS + 0.05 : width + 0.18
        )
      ),
      trimWoodMat
    );
    jambHeader.position.set(cx, baseY + doorH + 0.04, cz);

    const jambGeo = track(
      new THREE.BoxGeometry(
        axis === 'x' ? 0.09 : WALL_THICKNESS + 0.04,
        doorH + 0.04,
        axis === 'x' ? WALL_THICKNESS + 0.04 : 0.09
      )
    );
    const jambA = new THREE.Mesh(jambGeo, trimWoodMat);
    jambA.position.set(
      axis === 'x' ? pivotX - 0.03 : pivotX,
      baseY + (doorH + 0.04) / 2,
      axis === 'x' ? pivotZ : pivotZ - 0.03
    );
    const jambB = new THREE.Mesh(jambGeo, trimWoodMat);
    jambB.position.set(
      axis === 'x' ? pivotX + width + 0.03 : pivotX,
      baseY + (doorH + 0.04) / 2,
      axis === 'x' ? pivotZ : pivotZ + width + 0.03
    );
    group.add(lintel, lintelCrown, jambHeader, jambA, jambB);

    const leaf = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'x' ? width : 0.1, doorH, axis === 'x' ? 0.1 : width)),
      doorLeafMat
    );
    leaf.position.set(axis === 'x' ? width / 2 : 0, doorH / 2, axis === 'x' ? 0 : width / 2);

    const inset = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'x' ? width * 0.68 : 0.125, 1.85, axis === 'x' ? 0.125 : width * 0.68)),
      mahoganyMat
    );
    inset.position.copy(leaf.position);

    const handle = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), brassMat);
    handle.position.set(axis === 'x' ? width * 0.85 : 0.09, 1.05, axis === 'x' ? 0.09 : width * 0.85);
    const handleB = handle.clone();
    if (axis === 'x') handleB.position.z = -0.09;
    else handleB.position.x = -0.09;

    pivot.add(leaf, inset, handle, handleB);
    group.add(pivot);
    const list = floor === 1 ? collidersByFloor.floor1 : collidersByFloor.floor2;
    const colliderIdx = list.length;
    list.push({
      minX: cx - (axis === 'x' ? width / 2 : 0.14),
      maxX: cx + (axis === 'x' ? width / 2 : 0.14),
      minZ: cz - (axis === 'x' ? 0.14 : width / 2),
      maxZ: cz + (axis === 'x' ? 0.14 : width / 2),
      label: `door_${id}`,
    });

    const item: InteractableItem = {
      id,
      kind: 'door',
      label,
      subLabel: 'Nhấn [E] để mở / đóng cửa',
      room,
      floor,
      position: new THREE.Vector3(cx, baseY + 1.25, cz),
      radius: 2.5,
      mesh: leaf,
      isOpen: false,
      pivot,
      doorClosedAngle: 0,
      doorOpenAngle: openSign * 1.48,
      doorColliderIndex: colliderIdx,
    };
    interactables.push(item);
    return item;
  };

  addDoor('door_living_kitchen', 'Cửa Nhà Bếp', 'living', 1, -12.15, 6.2, 2.1, 'x', -1);
  addDoor('door_living_library', 'Cửa Thư Viện Gia Đình', 'living', 1, 11.2, 8.65, 1.75, 'z', 1);
  addDoor('door_hall_dining', 'Cửa Phòng Ăn', 'hallway', 1, -4.2, -9.25, 1.7, 'z', 1);
  addDoor('door_hall_kitchen', 'Cửa Nhà Bếp', 'hallway', 1, -4.2, 0.65, 1.7, 'z', 1);
  addDoor('door_hall_laundry', 'Cửa Phòng Giặt', 'hallway', 1, 4.2, -9.25, 1.7, 'z', -1);
  addDoor('door_hall_bath', 'Cửa Phòng Tắm', 'hallway', 1, 4.2, 0.65, 1.7, 'z', -1);
  addDoor('door_kitchen_pantry', 'Cửa Kho Bếp', 'kitchen', 1, -16.15, -3.2, 1.7, 'x', 1);
  addDoor('door_kitchen_dining', 'Cửa Thông Phòng Ăn', 'kitchen', 1, -10.15, -3.2, 1.7, 'x', 1);
  addDoor('door_pantry_dining', 'Cửa Thông Phòng Ăn', 'pantry', 1, -12.8, -9.35, 1.7, 'z', 1);
  addDoor('door_bath_laundry', 'Cửa Thông Phòng Giặt', 'bathroom', 1, 7.05, -3.2, 1.7, 'x', -1);
  addDoor('door_kitchen_garden', 'Cửa Ra Hiên Sau & Sân Vườn', 'kitchen', 1, -18.0, 1.15, 1.75, 'z', -1);

  addDoor('door_f2_kids', 'Cửa Phòng Trẻ Em', 'landing', 2, -4.2, -7.85, 1.7, 'z', 1);
  const bedroomDoorItem = addDoor('door_f2_bedroom', 'Cửa Phòng Ngủ', 'landing', 2, -4.2, 5.55, 1.7, 'z', 1);
  const musicDoorItem = addDoor('door_f2_music', 'Cửa Phòng Âm Nhạc', 'landing', 2, 4.2, -7.85, 1.7, 'z', -1);
  addDoor('door_f2_study', 'Cửa Phòng Làm Việc', 'landing', 2, 4.2, 5.55, 1.7, 'z', -1);
  addDoor('door_kids_dressing', 'Cửa Phòng Thay Đồ', 'kids', 2, -15.35, -3.0, 1.7, 'x', 1);
  addDoor('door_dressing_bedroom', 'Cửa Thông Phòng Ngủ', 'dressing', 2, -15.35, 3.0, 1.7, 'x', 1);
  addDoor('door_bedroom_mbath', 'Cửa Phòng Tắm Riêng', 'bedroom', 2, -8.55, 3.0, 1.7, 'x', -1);
  addDoor('door_dressing_mbath', 'Cửa Thông Phòng Tắm', 'dressing', 2, -11.2, -0.85, 1.7, 'z', 1);
  addDoor('door_music_study', 'Cửa Thông Phòng Làm Việc', 'music', 2, 10.25, 0.5, 1.7, 'x', -1);

  // Swinging Double-Wide Grand Front Exit Door at South Wall (-1.15..1.15, Z = 13.5)
  const frontDoorFrameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.9, 0.34)), trimWoodMat);
  frontDoorFrameL.position.set(-1.22, 1.45, 13.5);
  const frontDoorFrameR = frontDoorFrameL.clone();
  frontDoorFrameR.position.x = 1.22;
  const frontDoorFrameTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.62, 0.18, 0.36)), trimWoodMat);
  frontDoorFrameTop.position.set(0, 2.86, 13.5);
  const frontDoorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(2.56, 0.9, WALL_THICKNESS)), wallMat);
  frontDoorLintel.position.set(0, 3.35, 13.5);
  const frontDoorCrown = new THREE.Mesh(track(new THREE.BoxGeometry(2.56, 0.18, WALL_THICKNESS + 0.05)), trimWoodMat);
  frontDoorCrown.position.set(0, STORY_HEIGHT - 0.09, 13.5);
  group.add(frontDoorFrameL, frontDoorFrameR, frontDoorFrameTop, frontDoorLintel, frontDoorCrown);

  const frontDoorPivot = new THREE.Group();
  frontDoorPivot.position.set(-1.15, 0, 13.5);
  const frontDoor = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 2.75, 0.14)), mahoganyMat);
  frontDoor.position.set(1.15, 1.375, 0);
  const frontDoorInset = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 2.25, 0.17)), trimWoodMat);
  frontDoorInset.position.set(1.15, 1.38, 0);
  const frontLock = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.34, 0.2)), brassMat);
  frontLock.position.set(2.02, 1.15, 0);
  const frontHandleOut = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 8, 8)), goldMat);
  frontHandleOut.position.set(2.02, 1.15, 0.14);
  const frontHandleIn = frontHandleOut.clone();
  frontHandleIn.position.z = -0.14;
  frontDoorPivot.add(frontDoor, frontDoorInset, frontLock, frontHandleOut, frontHandleIn);
  group.add(frontDoorPivot);

  const frontDoorColliderIdx = collidersByFloor.floor1.length;
  collidersByFloor.floor1.push({
    minX: -1.15,
    maxX: 1.15,
    minZ: 13.34,
    maxZ: 13.66,
    label: 'door_front_exit_door',
  });

  const frontDoorItem: InteractableItem = {
    id: 'front_exit_door',
    kind: 'front_door',
    label: 'Cửa Chính Thoát Ra Ngoài',
    subLabel: 'Bị khóa chặt bằng ổ khóa đồng nặng trịch',
    room: 'living',
    floor: 1,
    position: new THREE.Vector3(0, 1.3, 13.35),
    radius: 2.9,
    mesh: frontDoor,
    isOpen: false,
    isLocked: true,
    pivot: frontDoorPivot,
    doorClosedAngle: 0,
    doorOpenAngle: -1.48,
    doorColliderIndex: frontDoorColliderIdx,
  };
  interactables.push(frontDoorItem);

  // ==================== 6. FURNISHINGS & INTERACTABLES ====================

  // --- FLOOR 1: LIVING ROOM & PARLOR (Digit 2 + Couple Portrait + Fireplace) ---
  // Sculpted Chesterfield Sofa + Tufted Cushions
  const sofa = buildChesterfieldSofa(furnPalette, sharedGeos);
  sofa.position.set(-9.5, 0, 12.1);
  group.add(sofa);
  addBoxCollider(1, -9.5, 12.1, 3.45, 1.15, 'sofa');

  // Helper for sculpted Wingback Armchairs
  const addArmchair = (floor: 1 | 2, x: number, z: number, rotY: number, label: string, navy = false) => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const ch = buildWingbackArmchair(furnPalette, sharedGeos, navy ? velvetNavyMat : velvetRedMat);
    ch.position.set(x, baseY, z);
    ch.rotation.y = rotY;
    group.add(ch);
    addBoxCollider(floor, x, z, 0.98, 0.96, label);
  };

  addArmchair(1, -12.6, 10.0, Math.PI / 2, 'living_armchair_w');
  addArmchair(1, -6.4, 10.0, -Math.PI / 2, 'living_armchair_e');

  // Living Room Side Table, Vintage Table Lamp & Botanical Fern
  const sideTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.34, 0.62, 16)), mahoganyMat);
  sideTable.position.set(-12.2, 0.31, 12.1);
  const sLampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 12)), brassMat);
  sLampBase.position.set(-12.2, 0.75, 12.1);
  const sLampShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.22, 16)), paperMat);
  sLampShade.position.set(-12.2, 0.98, 12.1);
  const sLampGlow = new THREE.Sprite(glowSpriteMat);
  sLampGlow.position.set(-12.2, 0.98, 12.1);
  sLampGlow.scale.set(0.62, 0.62, 1);
  powerGlowObjects.push(sLampGlow);
  const livingPlant = buildBotanicalPlant(furnPalette);
  livingPlant.position.set(-15.2, 0, 12.6);
  group.add(sideTable, sLampBase, sLampShade, sLampGlow, livingPlant);
  addBoxCollider(1, -12.2, 12.1, 0.8, 0.8, 'living_sidetable');
  addBoxCollider(1, -15.2, 12.6, 0.7, 0.7, 'living_plant');

  // Framed Oil Paintings & Brass Wall Sconces in Living Room & Hallway
  const lvPaint1 = buildFramedPainting(furnPalette, oilPaintTex0, 1.45, 1.05);
  lvPaint1.position.set(-5.8, 2.25, 13.32);
  lvPaint1.rotation.y = Math.PI;
  const lvPaint2 = buildFramedPainting(furnPalette, oilPaintTex1, 1.1, 1.4);
  lvPaint2.position.set(-17.82, 2.15, 7.3);
  lvPaint2.rotation.y = Math.PI / 2;
  const sconceL1 = buildWallSconce(furnPalette, sharedGeos);
  sconceL1.position.set(-11.4, 2.25, 13.32);
  sconceL1.rotation.y = Math.PI;
  const sconceL2 = buildWallSconce(furnPalette, sharedGeos);
  sconceL2.position.set(-7.6, 2.25, 13.32);
  sconceL2.rotation.y = Math.PI;
  const sconceH1 = buildWallSconce(furnPalette, sharedGeos);
  sconceH1.position.set(-3.98, 2.25, 1.8);
  sconceH1.rotation.y = Math.PI / 2;
  const sconceH2 = buildWallSconce(furnPalette, sharedGeos);
  sconceH2.position.set(3.98, 2.25, 1.8);
  sconceH2.rotation.y = -Math.PI / 2;
  group.add(lvPaint1, lvPaint2, sconceL1, sconceL2, sconceH1, sconceH2);
  for (const sc of [sconceL1, sconceL2, sconceH1, sconceH2]) {
    sc.traverse((child) => {
      if ((child as THREE.Sprite).isSprite) {
        powerGlowObjects.push(child);
      } else if ((child as THREE.Mesh).isMesh) {
        const m = (child as THREE.Mesh).material;
        if (m instanceof THREE.MeshBasicMaterial) trackBulbMat(m);
      }
    });
  }

  // Foyer Coat Stand & Console Table flanking Front Door
  const coatStand = new THREE.Group();
  coatStand.position.set(-2.5, 0, 12.6);
  const csPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.06, 1.85, 10)), darkWoodMat);
  csPole.position.y = 0.925;
  const csBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.08, 12)), darkWoodMat);
  csBase.position.y = 0.04;
  for (let hi = 0; hi < 4; hi++) {
    const a = (hi / 4) * Math.PI * 2 + Math.PI / 4;
    const hook = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6)), brassMat);
    hook.position.set(Math.cos(a) * 0.08, 1.7, Math.sin(a) * 0.08);
    hook.rotation.z = -Math.cos(a) * 0.7;
    hook.rotation.x = Math.sin(a) * 0.7;
    coatStand.add(hook);
  }
  const introHungCoat = new THREE.Group();
  introHungCoat.position.set(0.11, 1.66, 0.04);
  introHungCoat.visible = false;
  const coatMat = track(new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.86 }));
  const coatBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.24, 1.04, 12)), coatMat);
  coatBody.position.y = -0.52;
  const coatCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.035, 8, 14)), coatMat);
  coatCollar.rotation.x = Math.PI / 2;
  coatCollar.position.y = -0.02;
  const coatSleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.055, 0.62, 8)), coatMat);
  coatSleeve.position.set(0.15, -0.34, 0.04);
  coatSleeve.rotation.z = -0.18;
  introHungCoat.add(coatBody, coatCollar, coatSleeve);
  coatStand.add(csPole, csBase, introHungCoat);
  group.add(coatStand);
  addBoxCollider(1, -2.5, 12.6, 0.65, 0.65, 'coat_stand');

  // Business Briefcase placed beside living room sofa during Intro Scene 3
  const briefcaseLeatherMat = track(new THREE.MeshStandardMaterial({ color: 0x241712, roughness: 0.46, metalness: 0.16 }));
  const introLivingBriefcase = new THREE.Group();
  introLivingBriefcase.position.set(-7.25, 0.22, 11.9);
  introLivingBriefcase.rotation.y = 0.28;
  introLivingBriefcase.visible = false;
  const ibBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.34, 0.15)), briefcaseLeatherMat);
  const ibHandle = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.015, 6, 12, Math.PI)), darkWoodMat);
  ibHandle.position.y = 0.18;
  const ibClaspL = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.04, 0.165)), brassMat);
  ibClaspL.position.set(-0.12, 0.1, 0);
  const ibClaspR = ibClaspL.clone();
  ibClaspR.position.x = 0.12;
  introLivingBriefcase.add(ibBody, ibHandle, ibClaspL, ibClaspR);
  group.add(introLivingBriefcase);

  const foyerConsole = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.86, 0.55)), mahoganyMat);
  foyerConsole.position.set(2.6, 0.43, 12.8);
  const foyerBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.1, 0.1, 14)), brassMat);
  foyerBowl.position.set(2.6, 0.91, 12.8);
  group.add(foyerConsole, foyerBowl);
  addBoxCollider(1, 2.6, 12.8, 1.55, 0.6, 'foyer_console');

  // Sculpted Brick & Mahogany Fireplace + Mantle (East Living Parlor inside X: 4.2..11.2)
  const fireplace = new THREE.Group();
  fireplace.position.set(7.2, 0, 13.02);
  const fpSurround = new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 1.66, 0.58)), brickMat);
  fpSurround.position.y = 0.83;
  const fpMantelShelf = new THREE.Mesh(track(new THREE.BoxGeometry(3.05, 0.14, 0.74)), mahoganyMat);
  fpMantelShelf.position.y = 1.7;
  const fpPilasterL = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.64, 0.64)), darkWoodMat);
  fpPilasterL.position.set(-1.32, 0.82, -0.02);
  const fpPilasterR = fpPilasterL.clone();
  fpPilasterR.position.x = 1.32;
  const fpHearth = new THREE.Mesh(track(new THREE.BoxGeometry(3.15, 0.1, 0.92)), marbleMat);
  fpHearth.position.set(0, 0.05, -0.14);
  const emberMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.35, 0.62, 0.32)),
    track(new THREE.MeshStandardMaterial({ color: 0x1a0806, emissive: 0x852009, emissiveIntensity: 1.2 }))
  );
  emberMesh.position.set(0, 0.36, -0.22);
  const log1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 1.0, 8)), darkWoodMat);
  log1.rotation.z = Math.PI / 2;
  log1.rotation.y = 0.14;
  log1.position.set(0, 0.22, -0.14);
  const log2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.08, 0.84, 8)), darkWoodMat);
  log2.rotation.z = Math.PI / 2;
  log2.rotation.y = -0.22;
  log2.position.set(0.06, 0.32, -0.18);
  const flameGlow = new THREE.Sprite(glowSpriteMat);
  flameGlow.position.set(0, 0.44, -0.14);
  flameGlow.scale.set(1.25, 0.9, 1);
  fireplace.add(fpSurround, fpMantelShelf, fpPilasterL, fpPilasterR, fpHearth, emberMesh, log1, log2, flameGlow);
  group.add(fireplace);
  addBoxCollider(1, 7.2, 13.02, 3.1, 0.82, 'fireplace');

  // Parlor Reading Corner: Sculpted Bookcase with 3D Books, Armchair & Floor Lamp
  const addBookcase = (floor: 1 | 2, x: number, z: number, rotY: number, label: string) => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const bc = buildBookcaseWithBooks(furnPalette, sharedGeos);
    bc.position.set(x, baseY, z);
    bc.rotation.y = rotY;
    group.add(bc);
    const w = Math.abs(Math.sin(rotY)) > 0.5 ? 0.56 : 1.9;
    const d = Math.abs(Math.sin(rotY)) > 0.5 ? 1.9 : 0.56;
    addBoxCollider(floor, x, z, w, d, label);
  };
  addBookcase(1, 10.9, 11.8, -Math.PI / 2, 'parlor_bookcase');
  addArmchair(1, 5.2, 9.6, Math.PI * 0.28, 'parlor_armchair', true);

  const floorLamp = new THREE.Group();
  floorLamp.position.set(4.5, 0, 9.2);
  const flBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 14)), brassMat);
  flBase.position.y = 0.03;
  const flPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.035, 1.65, 10)), brassMat);
  flPole.position.y = 0.86;
  const flShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.28, 14)), paperMat);
  flShade.position.y = 1.72;
  const flGlow = new THREE.Sprite(glowSpriteMat);
  flGlow.position.y = 1.72;
  flGlow.scale.set(0.74, 0.74, 1);
  powerGlowObjects.push(flGlow);
  floorLamp.add(flBase, flPole, flShade, flGlow);
  group.add(floorLamp);
  addBoxCollider(1, 4.5, 9.2, 0.56, 0.56, 'parlor_floor_lamp');

  // Coffee Table with Wedding Photo & Cracked Vase
  const cTable = new THREE.Group();
  cTable.position.set(-9.5, 0, 9.6);
  const ctTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.08, 1.25)), mahoganyMat);
  ctTop.position.y = 0.52;
  const ctInlay = new THREE.Mesh(track(new THREE.BoxGeometry(2.05, 0.015, 1.02)), marbleMat);
  ctInlay.position.y = 0.562;
  cTable.add(ctTop, ctInlay);
  for (const [lx, lz] of [
    [-1.0, -0.48],
    [1.0, -0.48],
    [-1.0, 0.48],
    [1.0, 0.48],
  ]) {
    const leg = new THREE.Mesh(sharedGeos.turnedLegGeo, darkWoodMat);
    leg.scale.set(1.0, 2.05, 1.0);
    leg.position.set(lx, 0, lz);
    cTable.add(leg);
  }
  group.add(cTable);
  addBoxCollider(1, -9.5, 9.6, 2.35, 1.3, 'coffee_table');

  // Framed Wedding Photo on Table
  const photoGroup = new THREE.Group();
  photoGroup.position.set(-9.9, 0.57, 9.6);
  photoGroup.rotation.y = 0.3;
  const pFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.44, 0.04)), brassMat);
  pFrame.position.y = 0.22;
  pFrame.rotation.x = -0.18;
  const pFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.3, 0.38)),
    track(new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.45 }))
  );
  pFace.position.set(0, 0.22, 0.025);
  pFace.rotation.x = -0.18;
  photoGroup.add(pFrame, pFace);
  group.add(photoGroup);
  interactables.push({
    id: 'living_photo',
    kind: 'photo',
    label: 'Bức Ảnh Cưới Trên Bàn',
    subLabel: 'Kiểm tra mặt sau bức ảnh',
    room: 'living',
    floor: 1,
    position: new THREE.Vector3(-9.9, 0.78, 9.6),
    radius: 2.5,
    mesh: pFrame,
  });

  // Large Couple Portrait above Fireplace (02012010 -> 11072008 + Letter)
  const wallPortraitFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.85, 0.09)), brassMat);
  wallPortraitFrame.position.set(7.2, 2.75, 13.305);
  const wpMat = track(new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.45 }));
  const wallPortraitFace = new THREE.Mesh(track(new THREE.PlaneGeometry(1.3, 1.65)), wpMat);
  wallPortraitFace.position.set(7.2, 2.75, 13.255);
  wallPortraitFace.rotation.y = Math.PI;
  group.add(wallPortraitFrame, wallPortraitFace);
  interactables.push({
    id: 'couple_painting',
    kind: 'painting',
    label: 'Bức Tranh Vợ Chồng',
    subLabel: 'Kiểm tra ổ khóa ẩn phía sau khung tranh',
    room: 'living',
    floor: 1,
    position: new THREE.Vector3(7.2, 2.15, 12.45),
    radius: 3.1,
    mesh: wallPortraitFrame,
  });

  // Cracked Ceramic Vase (Digit 2) + Torn Paper Scrap #1 visibly resting beneath it on Coffee Table
  const vaseUnderScrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.012, 0.16)), paperMat);
  vaseUnderScrap.position.set(-9.05, 0.57, 9.6);
  vaseUnderScrap.rotation.y = 0.28;
  group.add(vaseUnderScrap);

  const vaseGroup = new THREE.Group();
  vaseGroup.position.set(-9.05, 0.57, 9.6);
  const vasePts = [
    new THREE.Vector2(0.08, 0),
    new THREE.Vector2(0.14, 0.09),
    new THREE.Vector2(0.18, 0.24),
    new THREE.Vector2(0.1, 0.36),
    new THREE.Vector2(0.12, 0.44),
  ];
  const vaseGeo = track(new THREE.LatheGeometry(vasePts, 18));
  const vaseMesh = new THREE.Mesh(vaseGeo, ceramicMat);
  const crackLine = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.014, 0.28, 0.02)),
    track(new THREE.MeshBasicMaterial({ color: 0x1a1414 }))
  );
  crackLine.position.set(0.14, 0.22, 0.05);
  crackLine.rotation.z = 0.25;
  vaseGroup.add(vaseMesh, crackLine);
  group.add(vaseGroup);
  interactables.push({
    id: 'vase_living',
    kind: 'vase',
    label: 'Bình Gốm Bị Nứt',
    subLabel: 'Nhẹ nhàng nhấc lên xem dưới đáy (Đừng chạy tông vào!)',
    room: 'living',
    floor: 1,
    position: new THREE.Vector3(-9.05, 0.85, 9.6),
    radius: 2.5,
    mesh: vaseGroup,
    broken: false,
    lifted: false,
  });

  // --- HALLWAY (Sculpted Grandfather Clock, Digit 0 + Console & Bench) ---
  const clockBuild = buildGrandfatherClock(furnPalette, clockTex);
  const clockGroup = clockBuild.group;
  clockGroup.position.set(-3.78, 0, -2.2);
  clockGroup.rotation.y = Math.PI / 2;
  const clkCase = clockBuild.caseMesh;
  const hourPivot = clockBuild.hourPivot;
  const minPivot = clockBuild.minPivot;
  const pendulum = clockBuild.pendulum;
  const clockDrawer = clockBuild.drawer;
  group.add(clockGroup);
  addBoxCollider(1, -3.78, -2.2, 0.56, 0.95, 'hallway_clock');
  interactables.push({
    id: 'hallway_clock',
    kind: 'clock',
    label: 'Đồng Hồ Quả Lắc Treo Tường',
    subLabel: 'Kiểm tra mảnh giấy phía sau & chỉnh kim đồng hồ',
    room: 'hallway',
    floor: 1,
    position: new THREE.Vector3(-3.35, 1.65, -2.2),
    radius: 2.5,
    mesh: clkCase,
  });

  // Hallway Console Table, Botanical Urn, Painting & Tufted Velvet Bench
  const makeConsoleTable = (width: number, depth: number, height: number): THREE.Group => {
    const g = new THREE.Group();
    const top = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.055, depth)), mahoganyMat);
    top.position.y = height - 0.028;
    const trim = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.04, 0.022, depth + 0.04)), darkWoodMat);
    trim.position.y = height - 0.062;
    const apron = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.1, 0.14, depth - 0.08)), mahoganyMat);
    apron.position.y = height - 0.14;
    const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.14, 0.035, depth - 0.12)), darkWoodMat);
    shelf.position.y = 0.22;
    g.add(top, trim, apron, shelf);
    const legH = height - 0.08;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.018, legH, 8)), darkWoodMat);
        leg.position.set(sx * (width / 2 - 0.08), legH / 2, sz * (depth / 2 - 0.07));
        g.add(leg);
      }
      const drawerFace = new THREE.Mesh(track(new THREE.BoxGeometry((width - 0.24) / 2, 0.1, 0.02)), trimWoodMat);
      drawerFace.position.set(sx * ((width - 0.2) / 4), height - 0.14, depth / 2 - 0.035);
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 8, 8)), brassMat);
      knob.position.set(sx * ((width - 0.2) / 4), height - 0.14, depth / 2 - 0.015);
      g.add(drawerFace, knob);
    }
    return g;
  };
  const makeTuftedBench = (width: number, depth: number, height: number): THREE.Group => {
    const g = new THREE.Group();
    const cushion = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.04, 0.13, depth - 0.04)), velvetRedMat);
    cushion.position.y = height - 0.065;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.09, depth)), mahoganyMat);
    frame.position.y = height - 0.165;
    const brassStrip = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.01, 0.016, depth + 0.01)), brassMat);
    brassStrip.position.y = height - 0.125;
    g.add(cushion, frame, brassStrip);
    const legH = height - 0.2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.02, legH, 8)), darkWoodMat);
        leg.position.set(sx * (width / 2 - 0.09), legH / 2, sz * (depth / 2 - 0.08));
        g.add(leg);
      }
    }
    const studs = Math.max(3, Math.floor(width / 0.35));
    for (let i = 0; i < studs; i++) {
      const tx = -width / 2 + 0.2 + (i / (studs - 1)) * (width - 0.4);
      const tuft = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 6, 6)), brassMat);
      tuft.position.set(tx, height - 0.002, 0);
      g.add(tuft);
    }
    return g;
  };
  const makeTallCabinet = (width: number, height: number, depth: number, bodyMat: THREE.Material, doorMat: THREE.Material): THREE.Group => {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.04, 0.1, depth - 0.04)), darkWoodMat);
    plinth.position.y = 0.05;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(width, height - 0.2, depth)), bodyMat);
    body.position.y = 0.1 + (height - 0.2) / 2;
    const crown = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.08, 0.09, depth + 0.07)), darkWoodMat);
    crown.position.y = height - 0.045;
    const crownLip = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.04, 0.035, depth + 0.04)), trimWoodMat);
    crownLip.position.y = height - 0.105;
    g.add(plinth, body, crown, crownLip);
    const doorW = (width - 0.16) / 2;
    const doorH = height - 0.34;
    for (const sx of [-1, 1]) {
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(doorW, doorH, 0.03)), doorMat);
      door.position.set(sx * (doorW / 2 + 0.025), 0.14 + doorH / 2, depth / 2 + 0.012);
      const insetTop = new THREE.Mesh(track(new THREE.BoxGeometry(doorW - 0.12, doorH * 0.4, 0.018)), trimWoodMat);
      insetTop.position.set(sx * (doorW / 2 + 0.025), 0.14 + doorH * 0.72, depth / 2 + 0.024);
      const insetBot = new THREE.Mesh(track(new THREE.BoxGeometry(doorW - 0.12, doorH * 0.38, 0.018)), trimWoodMat);
      insetBot.position.set(sx * (doorW / 2 + 0.025), 0.14 + doorH * 0.24, depth / 2 + 0.024);
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 8, 8)), brassMat);
      knob.position.set(sx * 0.065, height * 0.49, depth / 2 + 0.044);
      g.add(door, insetTop, insetBot, knob);
    }
    return g;
  };

  const hallConsole = makeConsoleTable(1.7, 0.52, 0.85);
  hallConsole.position.set(3.75, 0, -3.4);
  hallConsole.rotation.y = -Math.PI / 2;
  const hallUrn = buildBotanicalPlant(furnPalette);
  hallUrn.scale.setScalar(0.75);
  hallUrn.position.set(3.75, 0.85, -3.4);
  const hallPainting = buildFramedPainting(furnPalette, oilPaintTex2, 0.95, 1.25);
  hallPainting.position.set(4.02, 2.05, -3.4);
  hallPainting.rotation.y = -Math.PI / 2;
  const hallBench = makeTuftedBench(1.6, 0.58, 0.48);
  hallBench.position.set(-3.7, 0, 4.0);
  hallBench.rotation.y = Math.PI / 2;
  group.add(hallConsole, hallUrn, hallPainting, hallBench);
  addBoxCollider(1, 3.75, -3.4, 0.6, 1.75, 'hall_console');
  addBoxCollider(1, -3.7, 4.0, 0.64, 1.65, 'hall_bench');

  // --- KITCHEN (Calendar, Digit 1 + Prep Island & Pantry) ---
  const fridge = new THREE.Group();
  fridge.position.set(-16.9, 0, 4.7);
  const fBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 2.2, 1.05)), porcelainMat);
  fBody.position.y = 1.1;
  const fSeam = new THREE.Mesh(track(new THREE.BoxGeometry(1.17, 0.025, 1.07)), metalDarkMat);
  fSeam.position.y = 0.78;
  const fDispenser = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.34, 0.26)), metalDarkMat);
  fDispenser.position.set(0.57, 1.32, -0.25);
  const fHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8)), chromeMat);
  fHandle.position.set(0.6, 1.25, 0.35);
  const calPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, 0.52)),
    track(new THREE.MeshStandardMaterial({ map: calendarTex, roughness: 0.55 }))
  );
  calPlane.position.set(0.59, 1.48, -0.05);
  calPlane.rotation.y = Math.PI / 2;
  fridge.add(fBody, fSeam, fDispenser, fHandle, calPlane);
  group.add(fridge);
  addBoxCollider(1, -16.9, 4.7, 1.2, 1.1, 'fridge');
  interactables.push({
    id: 'kitchen_fridge',
    kind: 'fridge',
    label: 'Tủ Lạnh & Tờ Lịch Đánh Dấu',
    subLabel: 'Xem tờ lịch ngày cưới trên tủ lạnh',
    room: 'kitchen',
    floor: 1,
    position: new THREE.Vector3(-16.1, 1.45, 4.7),
    radius: 2.5,
    mesh: fBody,
  });

  // Kitchen Counter, Sink & Stove placed along South-East Kitchen wall (X: -9.1..-4.4, Z = 5.42)
  // Leaves Pantry Door (X: -16.15..-14.45, Z = -3.2) and Living Door (X: -12.15..-10.05, Z = 6.2) 100% clear!
  const kCounterGroup = new THREE.Group();
  kCounterGroup.position.set(-6.75, 0, 5.42);
  kCounterGroup.rotation.y = Math.PI;
  const kCounter = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 1.0, 1.15)), darkWoodMat);
  kCounter.position.set(0, 0.5, 0);
  const kTop = new THREE.Mesh(track(new THREE.BoxGeometry(4.66, 0.08, 1.22)), marbleMat);
  kTop.position.set(0, 1.02, 0);
  const kDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.24, 0.12)), trimWoodMat);
  kDrawer.position.set(0, 0.72, 0.63);
  const kUpperCab = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.95, 0.6)), mahoganyMat);
  kUpperCab.position.set(0, 2.35, -0.33);
  // Kitchen Sink Basin & Arched Chrome Faucet + 4-Burner Stove Top
  const kSinkBasin = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.05, 0.68)), chromeMat);
  kSinkBasin.position.set(1.4, 1.055, 0);
  const kFaucetStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.022, 0.28, 8)), chromeMat);
  kFaucetStem.position.set(1.4, 1.18, -0.3);
  const kFaucetNeck = new THREE.Mesh(track(new THREE.TorusGeometry(0.09, 0.018, 6, 12, Math.PI)), chromeMat);
  kFaucetNeck.position.set(1.4, 1.32, -0.21);
  const kStoveDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.04, 0.86)), metalDarkMat);
  kStoveDeck.position.set(-1.4, 1.06, 0);
  kCounterGroup.add(kCounter, kTop, kDrawer, kUpperCab, kSinkBasin, kFaucetStem, kFaucetNeck, kStoveDeck);
  for (const [bx, bz] of [
    [-1.62, -0.17],
    [-1.18, -0.17],
    [-1.62, 0.17],
    [-1.18, 0.17],
  ]) {
    const burner = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.018, 6, 12)), metalDarkMat);
    burner.rotation.x = Math.PI / 2;
    burner.position.set(bx, 1.09, bz);
    kCounterGroup.add(burner);
  }
  group.add(kCounterGroup);
  addBoxCollider(1, -6.75, 5.42, 4.7, 1.24, 'kitchen_counter');
  interactables.push({
    id: 'kitchen_drawer',
    kind: 'kitchen_drawer',
    label: 'Ngăn Kéo Tủ Bếp',
    subLabel: 'Bị khóa — cần chìa khóa đồng nhỏ mở ngăn kéo',
    room: 'kitchen',
    floor: 1,
    position: new THREE.Vector3(-6.75, 0.85, 4.66),
    radius: 2.5,
    mesh: kDrawer,
    solved: false,
  });

  // Center Kitchen Prep Island + Pantry Shelf
  const kIsland = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.94, 1.3)), mahoganyMat);
  kIsland.position.set(-10.5, 0.47, 1.4);
  const kIslandTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.07, 1.4)), marbleMat);
  kIslandTop.position.set(-10.5, 0.975, 1.4);
  const kBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.04, 0.38)), darkWoodMat);
  kBoard.position.set(-10.8, 1.03, 1.4);
  const kKettle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.15, 0.22, 12)), brassMat);
  kKettle.position.set(-10.0, 1.12, 1.35);
  const kPantry = makeTallCabinet(1.5, 2.2, 0.55, darkWoodMat, mahoganyMat);
  kPantry.position.set(-5.2, 0, -2.55);
  group.add(kIsland, kIslandTop, kBoard, kKettle, kPantry);
  addBoxCollider(1, -10.5, 1.4, 2.2, 1.45, 'kitchen_island');
  addBoxCollider(1, -5.2, -2.55, 1.55, 0.65, 'kitchen_pantry');

  // --- DINING ROOM (X: -12.8..-4.2, Z: -13.5..-3.2) ---
  const diningBuild = buildDiningTableSet(furnPalette, sharedGeos);
  const dTable = diningBuild.tableGroup;
  dTable.position.set(-8.5, 0, -8.4);
  const diningExtraBowls = diningBuild.extraBowls;
  group.add(dTable);
  addBoxCollider(1, -8.5, -8.4, 2.18, 4.12, 'dining_table');

  // Classic paneled dining credenza/sideboard with tapered feet, 3 doors, 2 drawers & brass pulls
  const diningSideboard = new THREE.Group();
  diningSideboard.position.set(-8.5, 0, -12.8);
  const dsBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.16, 0.84, 0.72)), mahoganyMat);
  dsBody.position.y = 0.54;
  const dsTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.26, 0.06, 0.78)), marbleMat);
  dsTop.position.y = 0.99;
  const dsLip = new THREE.Mesh(track(new THREE.BoxGeometry(3.22, 0.04, 0.75)), darkWoodMat);
  dsLip.position.y = 1.03;
  diningSideboard.add(dsBody, dsTop, dsLip);
  for (const fx of [-1.45, -0.5, 0.5, 1.45]) {
    for (const fz of [-0.28, 0.28]) {
      const foot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.022, 0.14, 8)), darkWoodMat);
      foot.position.set(fx, 0.07, fz);
      diningSideboard.add(foot);
    }
  }
  for (const dx of [-1.0, 0, 1.0]) {
    const dDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.52, 0.03)), darkWoodMat);
    dDoor.position.set(dx, 0.44, 0.365);
    const dDraw = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.16, 0.03)), trimWoodMat);
    dDraw.position.set(dx, 0.82, 0.365);
    const dKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), brassMat);
    dKnob.position.set(dx, 0.82, 0.395);
    const dPull = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 8, 8)), brassMat);
    dPull.position.set(dx + (dx < 0 ? 0.28 : -0.28), 0.52, 0.395);
    diningSideboard.add(dDoor, dDraw, dKnob, dPull);
  }
  const diningPainting = buildFramedPainting(furnPalette, oilPaintTex3, 1.5, 1.0);
  diningPainting.position.set(-8.5, 2.15, -13.32);
  group.add(diningSideboard, diningPainting);
  addBoxCollider(1, -8.5, -12.8, 3.25, 0.82, 'dining_sideboard');

  const makeChair = () => buildSpindleDiningChair(furnPalette, sharedGeos);
  const diningChairStatic = makeChair();
  diningChairStatic.position.set(-7.1, 0, -7.4);
  diningChairStatic.rotation.y = Math.PI;
  const diningChairStatic2 = makeChair();
  diningChairStatic2.position.set(-7.1, 0, -9.4);
  diningChairStatic2.rotation.y = Math.PI;
  const diningChairSlide = makeChair();
  diningChairSlide.position.set(-9.9, 0, -9.4);
  group.add(diningChairStatic, diningChairStatic2, diningChairSlide);
  interactables.push({
    id: 'dining_chair_ghost',
    kind: 'dining_chair',
    label: 'Ghế Bàn Ăn Bị Kéo Ra',
    subLabel: 'Quan sát chiếc ghế & những bộ chén đũa trên bàn',
    room: 'dining',
    floor: 1,
    position: new THREE.Vector3(-9.75, 0.9, -9.4),
    radius: 2.35,
    mesh: dTable,
  });

  // --- BATHROOM (X: 4.2..11.2, Z: -3.2..6.2) ---
  const bathSuite = buildBathroomSuite(furnPalette, mirrorMat);
  bathSuite.tub.position.set(10.05, 0, -0.75);
  const bathMat = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.025, 1.45)), velvetRedMat);
  bathMat.position.set(8.95, 0.03, -0.75);
  group.add(bathSuite.tub, bathMat);
  addBoxCollider(1, 10.05, -0.75, 1.35, 2.35, 'bathtub');

  bathSuite.toilet.position.set(10.45, 0, 5.15);
  bathSuite.toilet.rotation.y = -Math.PI / 2;
  const linenCabinet = makeTallCabinet(1.3, 1.95, 0.65, darkWoodMat, trimWoodMat);
  linenCabinet.position.set(5.8, 0, 5.55);
  linenCabinet.rotation.y = Math.PI;
  group.add(bathSuite.toilet, linenCabinet);
  addBoxCollider(1, 10.45, 5.15, 0.88, 0.68, 'toilet');
  addBoxCollider(1, 5.8, 5.55, 1.35, 0.72, 'bath_linen_cabinet');

  // Helper to construct a worn plush teddy bear mesh
  const createPlushTeddy = (): THREE.Group => {
    const bear = new THREE.Group();
    const furMat = track(new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.94 }));
    const muzzleMat = track(new THREE.MeshStandardMaterial({ color: 0xc9a382, roughness: 0.92 }));
    const btnMat = track(new THREE.MeshBasicMaterial({ color: 0x111111 }));
    const ribbonMat = track(new THREE.MeshStandardMaterial({ color: 0x99242d, roughness: 0.65 }));

    const torso = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 12, 10)), furMat);
    torso.scale.set(1.0, 1.15, 0.88);
    torso.position.y = 0.16;
    const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 10, 8)), muzzleMat);
    belly.position.set(0, 0.15, 0.085);
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 12, 10)), furMat);
    head.position.y = 0.36;
    const muzzle = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), muzzleMat);
    muzzle.position.set(0, 0.33, 0.095);
    const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 6, 6)), btnMat);
    nose.position.set(0, 0.34, 0.135);
    const eyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.015, 6, 6)), btnMat);
    eyeL.position.set(-0.042, 0.385, 0.098);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.042;
    const earL = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 8, 8)), furMat);
    earL.position.set(-0.085, 0.455, -0.01);
    const earR = earL.clone();
    earR.position.x = 0.085;
    const armL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.036, 0.11, 4, 8)), furMat);
    armL.position.set(-0.14, 0.21, 0.03);
    armL.rotation.z = 0.55;
    const armR = armL.clone();
    armR.position.x = 0.14;
    armR.rotation.z = -0.55;
    const legL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.04, 0.11, 4, 8)), furMat);
    legL.position.set(-0.07, 0.055, 0.1);
    legL.rotation.x = Math.PI / 2;
    const legR = legL.clone();
    legR.position.x = 0.07;
    const bow = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.03, 0.04)), ribbonMat);
    bow.position.set(0, 0.275, 0.095);

    bear.add(torso, belly, head, muzzle, nose, eyeL, eyeR, earL, earR, armL, armR, legL, legR, bow);
    return bear;
  };

  interactables.push({
    id: 'bathroom_toilet',
    kind: 'bathroom_toilet',
    label: 'Bồn Cầu Phòng Tắm',
    subLabel: 'Xả nước bồn cầu',
    room: 'bathroom',
    floor: 1,
    position: new THREE.Vector3(10.0, 0.85, 5.15),
    radius: 2.35,
    mesh: bathSuite.toilet,
    solved: false,
  });

  // Teddy bear dropped beside the toilet when flushed (initially hidden)
  const bathroomTeddyMesh = createPlushTeddy();
  bathroomTeddyMesh.position.set(9.45, 0.01, 5.15);
  bathroomTeddyMesh.rotation.y = -Math.PI / 2 + 0.35;
  bathroomTeddyMesh.visible = false;
  const bathTeddyGlow = new THREE.PointLight(0xffdca0, 0.65, 2.8, 1.8);
  bathTeddyGlow.position.set(0, 0.45, 0.2);
  clueDimLights.push({ light: bathTeddyGlow, baseIntensity: 0.65 });
  bathroomTeddyMesh.add(bathTeddyGlow);
  group.add(bathroomTeddyMesh);
  interactables.push({
    id: 'bathroom_teddy_pickup',
    kind: 'teddy_bear',
    label: 'Con Gấu Bông Cũ',
    subLabel: 'Nhặt gấu bông vừa rớt ra từ bồn cầu',
    room: 'bathroom',
    floor: 1,
    position: new THREE.Vector3(9.45, 0.35, 5.15),
    radius: 2.4,
    mesh: bathroomTeddyMesh,
    solved: false,
  });

  bathSuite.vanity.position.set(10.6, 0, 2.6);
  group.add(bathSuite.vanity);
  addBoxCollider(1, 10.6, 2.6, 1.0, 2.04, 'bath_vanity');
  interactables.push({
    id: 'bathroom_faucet',
    kind: 'faucet',
    label: 'Vòi Nước Nóng Bồn Rửa',
    subLabel: 'Bật vòi nước nóng làm tan hơi sương trên gương',
    room: 'bathroom',
    floor: 1,
    position: new THREE.Vector3(10.1, 1.05, 2.6),
    radius: 2.3,
    mesh: bathSuite.faucetMesh,
  });

  // Brass wall-mounted towel bar + rosettes + folded cream towel with subtle dark stripe
  const towelRack = new THREE.Group();
  towelRack.position.set(11.02, 1.24, 4.1);
  const trBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 10)), brassMat);
  trBar.rotation.x = Math.PI / 2;
  trBar.position.set(-0.08, 0.14, 0);
  for (const sz of [-0.28, 0.28]) {
    const rosette = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 10)), brassMat);
    rosette.rotation.z = Math.PI / 2;
    rosette.position.set(0.0, 0.14, sz);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.02, 0.02)), brassMat);
    arm.position.set(-0.04, 0.14, sz);
    towelRack.add(rosette, arm);
  }
  const towelFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.56, 0.44)), fabricLinenMat);
  towelFront.position.set(-0.1, -0.14, 0);
  const towelBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.46, 0.42)), fabricLinenMat);
  towelBack.position.set(-0.055, -0.09, 0);
  const towelFold = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.44, 10)), fabricLinenMat);
  towelFold.rotation.x = Math.PI / 2;
  towelFold.position.set(-0.078, 0.14, 0);
  const towelStripe = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.04, 0.045, 0.445)),
    track(new THREE.MeshStandardMaterial({ color: 0x6b2c2c, roughness: 0.9 }))
  );
  towelStripe.position.set(-0.102, -0.34, 0);
  towelRack.add(trBar, towelFront, towelBack, towelFold, towelStripe);
  group.add(towelRack);
  interactables.push({
    id: 'bathroom_towel',
    kind: 'towel',
    label: 'Khăn Lau Sạch',
    subLabel: 'Dùng khăn lau lớp hơi nước mờ trên gương',
    room: 'bathroom',
    floor: 1,
    position: new THREE.Vector3(10.45, 1.05, 4.1),
    radius: 2.3,
    mesh: towelFront,
  });

  interactables.push({
    id: 'bathroom_mirror',
    kind: 'mirror',
    label: 'Gương Phòng Tắm Phủ Hơi Nước',
    subLabel: 'Quan sát mặt gương',
    room: 'bathroom',
    floor: 1,
    position: new THREE.Vector3(10.1, 1.7, 2.6),
    radius: 2.3,
    mesh: bathSuite.mirrorPlane,
  });

  // --- LAUNDRY (Empty Horror Event #2 + Folding Table & Drying Rack) ---
  const washerGroup = new THREE.Group();
  washerGroup.position.set(16.4, 0, -9.8);
  const wBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.15, 1.0)), porcelainMat);
  wBody.position.y = 0.575;
  const washerDoorPivot = new THREE.Group();
  washerDoorPivot.position.set(-0.5, 0.62, 0.34);
  const wRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.04, 10, 20)), metalDarkMat);
  wRing.rotation.y = Math.PI / 2;
  wRing.position.set(0, 0, -0.34);
  washerDoorPivot.add(wRing);
  const washerDrum = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.25, 0.25, 0.35, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.8, roughness: 0.3 }))
  );
  washerDrum.rotation.z = Math.PI / 2;
  washerDrum.position.set(-0.32, 0.62, 0);
  washerGroup.add(wBody, washerDoorPivot, washerDrum);
  group.add(washerGroup);
  addBoxCollider(1, 16.4, -9.8, 1.1, 1.1, 'washer');
  interactables.push({
    id: 'laundry_washer',
    kind: 'washer',
    label: 'Máy Giặt Cũ',
    subLabel: 'Mở nắp máy giặt kiểm tra bên trong',
    room: 'laundry',
    floor: 1,
    position: new THREE.Vector3(15.8, 0.7, -9.8),
    radius: 2.4,
    mesh: wBody,
    isOpen: false,
  });

  // Woven Wicker Laundry Hamper with open rim, rope handles & folded clothes peeking out
  const laundryBasket = new THREE.Group();
  laundryBasket.position.set(16.2, 0, -7.2);
  const lbMat = track(new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.92 }));
  const lbBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.35, 0.27, 0.56, 16)), lbMat);
  lbBody.position.y = 0.28;
  const lbRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.35, 0.028, 8, 18)), darkWoodMat);
  lbRim.rotation.x = Math.PI / 2;
  lbRim.position.y = 0.56;
  const lbCloth1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 10, 8)), fabricLinenMat);
  lbCloth1.scale.set(1.1, 0.45, 0.95);
  lbCloth1.position.set(-0.04, 0.57, 0.02);
  const lbCloth2 = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.18, 10, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0x6b7f96, roughness: 0.88 }))
  );
  lbCloth2.scale.set(1.0, 0.4, 0.85);
  lbCloth2.position.set(0.1, 0.59, -0.06);
  laundryBasket.add(lbBody, lbRim, lbCloth1, lbCloth2);

  // Galvanized Steel Wash Tub with rolled rim, side grip handles & reflective water disk
  const waterTub = new THREE.Group();
  waterTub.position.set(13.8, 0, -10.8);
  const wtBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.34, 0.34, 18)), metalDarkMat);
  wtBody.position.y = 0.17;
  const wtRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.45, 0.022, 8, 18)), chromeMat);
  wtRim.rotation.x = Math.PI / 2;
  wtRim.position.y = 0.34;
  const wtWater = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.41, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x263845, roughness: 0.08, metalness: 0.55 }))
  );
  wtWater.rotation.x = -Math.PI / 2;
  wtWater.position.y = 0.29;
  for (const sx of [-1, 1]) {
    const handle = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.014, 6, 10, Math.PI)), chromeMat);
    handle.rotation.z = sx * (Math.PI / 2);
    handle.position.set(sx * 0.44, 0.24, 0);
    waterTub.add(handle);
  }
  waterTub.add(wtBody, wtRim, wtWater);

  // 4-Legged Laundry Folding Table with lower shelf, folded stack & vintage flat iron
  const foldingTable = new THREE.Group();
  foldingTable.position.set(6.4, 0, -12.3);
  const ftTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.06, 0.8)), mahoganyMat);
  ftTop.position.y = 0.83;
  const ftApron = new THREE.Mesh(track(new THREE.BoxGeometry(2.04, 0.1, 0.66)), darkWoodMat);
  ftApron.position.y = 0.76;
  const ftShelf = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.035, 0.62)), darkWoodMat);
  ftShelf.position.y = 0.22;
  foldingTable.add(ftTop, ftApron, ftShelf);
  for (const sx of [-0.98, 0.98]) {
    for (const sz of [-0.31, 0.31]) {
      const fLeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.82, 0.065)), darkWoodMat);
      fLeg.position.set(sx, 0.41, sz);
      foldingTable.add(fLeg);
    }
  }
  for (let i = 0; i < 3; i++) {
    const folded = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42 - i * 0.03, 0.055, 0.34 - i * 0.02)),
      i === 1 ? velvetRedMat : fabricLinenMat
    );
    folded.position.set(-0.55, 0.89 + i * 0.056, 0.04);
    folded.rotation.y = (i - 1) * 0.08;
    foldingTable.add(folded);
  }
  const ironBase = new THREE.Mesh(track(new THREE.ConeGeometry(0.09, 0.18, 4)), metalDarkMat);
  ironBase.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  ironBase.scale.set(1.0, 1.0, 0.35);
  ironBase.position.set(0.62, 0.89, 0.04);
  foldingTable.add(ironBase);

  // Wooden A-frame Folding Drying Rack with horizontal rungs & draped linens
  const dryingRack = new THREE.Group();
  dryingRack.position.set(9.8, 0, -11.8);
  for (const sx of [-0.68, 0.68]) {
    const legF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.022, 1.5, 8)), darkWoodMat);
    legF.position.set(sx, 0.72, 0.14);
    legF.rotation.x = 0.2;
    const legB = legF.clone();
    legB.position.z = -0.14;
    legB.rotation.x = -0.2;
    dryingRack.add(legF, legB);
  }
  for (const ry of [0.55, 0.92, 1.28, 1.42]) {
    const rung = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 1.42, 8)), darkWoodMat);
    rung.rotation.z = Math.PI / 2;
    const rz = ry === 1.42 ? 0 : (1.42 - ry) * 0.18;
    rung.position.set(0, ry, rz);
    dryingRack.add(rung);
    if (ry < 1.4 && ry > 0.6) {
      const rungB = rung.clone();
      rungB.position.z = -rz;
      dryingRack.add(rungB);
    }
  }
  const drape1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.62, 0.04)), fabricLinenMat);
  drape1.position.set(-0.28, 1.12, 0.02);
  const drape2 = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.5, 0.036)),
    track(new THREE.MeshStandardMaterial({ color: 0x7c8b99, roughness: 0.9 }))
  );
  drape2.position.set(0.3, 0.96, 0.11);
  dryingRack.add(drape1, drape2);

  group.add(laundryBasket, waterTub, foldingTable, dryingRack);
  addBoxCollider(1, 16.2, -7.2, 0.78, 0.78, 'laundry_basket');
  addBoxCollider(1, 13.8, -10.8, 0.95, 0.95, 'water_tub');
  addBoxCollider(1, 6.4, -12.3, 2.25, 0.85, 'laundry_table');
  addBoxCollider(1, 9.8, -11.8, 1.55, 0.55, 'laundry_rack');

  // --- FLOOR 2: LANDING GALLERY CONSOLES, ULTRASOUND STORY CLUE & BENCH ---
  const landingConsole = makeConsoleTable(2.1, 0.52, 0.84);
  landingConsole.position.set(0, FLOOR_2_Y, -13.1);
  const landingVase = buildBotanicalPlant(furnPalette);
  landingVase.scale.setScalar(0.65);
  landingVase.position.set(-0.62, FLOOR_2_Y + 0.84, -13.1);
  const usFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.34, 0.04)), brassMat);
  usFrame.position.set(0.35, FLOOR_2_Y + 1.0, -13.1);
  usFrame.rotation.x = -0.18;
  const usFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.35, 0.28)),
    track(new THREE.MeshStandardMaterial({ map: ultrasoundTex, roughness: 0.4 }))
  );
  usFace.position.set(0.35, FLOOR_2_Y + 1.0, -13.07);
  usFace.rotation.x = -0.18;
  const landingBench = makeTuftedBench(2.0, 0.56, 0.48);
  landingBench.position.set(0, FLOOR_2_Y, 12.85);
  const landingPaintS = buildFramedPainting(furnPalette, oilPaintTex4, 1.4, 1.1);
  landingPaintS.position.set(0, FLOOR_2_Y + 2.1, 13.32);
  landingPaintS.rotation.y = Math.PI;
  group.add(landingConsole, landingVase, usFrame, usFace, landingBench, landingPaintS);
  addBoxCollider(2, 0, -13.1, 2.15, 0.58, 'landing_console_n');
  addBoxCollider(2, 0, 12.85, 2.05, 0.62, 'landing_bench_s');
  interactables.push({
    id: 'landing_ultrasound',
    kind: 'note',
    label: 'Khung Ảnh Siêu Âm Trên Bàn Sảnh',
    subLabel: 'Kiểm tra tấm phim siêu âm đóng khung trên bàn sảnh tầng 2',
    room: 'landing',
    floor: 2,
    position: new THREE.Vector3(0.35, FLOOR_2_Y + 1.0, -12.7),
    radius: 2.4,
    mesh: usFrame,
    noteContent: {
      id: 'landing_ultrasound',
      title: 'Tấm Phim Siêu Âm Kỷ Niệm',
      roomLabel: 'Sảnh Tầng 2',
      category: 'anh',
      dateTag: 'Tháng 06 / 2010',
      body: [
        'Tấm ảnh siêu âm đen trắng nằm trong khung đồng mạ vàng đặt ngay giữa lối lên lầu. Mặt sau khung có dòng chữ viết tay của vợ:',
        '“Tuần thứ 18 — Nhịp tim nhỏ xíu đập 148 nhịp/phút. Anh đã khóc ngay tại phòng khám khi bác sĩ bật loa lên cho hai vợ chồng nghe.”',
        'Một vết nước mắt khô vẫn còn loang trên mép giấy ảnh.',
      ],
    },
  });

  // --- FLOOR 2: MASTER BEDROOM (X: -18.0..-4.2, Z: 3.0..13.5) ---
  const bedGroup = buildDetailedBed(furnPalette, sharedGeos, true);
  bedGroup.position.set(-11.2, FLOOR_2_Y, 10.1);
  group.add(bedGroup);
  addBoxCollider(2, -11.2, 10.1, 2.85, 3.25, 'master_bed');
  interactables.push({
    id: 'hide_under_master_bed',
    kind: 'wardrobe',
    label: 'Gầm Giường Ngủ Lớn (Ẩn Nấp)',
    subLabel: 'Chui xuống dưới gầm giường tránh mặt cô ấy',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-11.2, FLOOR_2_Y + 0.55, 8.5),
    radius: 2.55,
    mesh: bedGroup,
    hideInsidePos: new THREE.Vector3(-11.2, FLOOR_2_Y + 0.24, 9.25),
    hideExitPos: new THREE.Vector3(-11.2, FLOOR_2_Y + 1.65, 7.75),
    hideLookYaw: -0.32,
    hideEyeY: 0.24,
    hideActiveLabel: 'Đang trốn dưới gầm giường ngủ',
    hideSound: 'curtain',
  });

  // Master Bedroom 4-Legged Vanity Dressing Table + Mirror + Tufted Round Stool
  const vanityTable = makeConsoleTable(1.5, 0.64, 0.78);
  vanityTable.position.set(-14.6, FLOOR_2_Y, 12.65);
  vanityTable.rotation.y = Math.PI;
  const vanityMirrorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.15, 0.07)), brassMat);
  vanityMirrorFrame.position.set(-14.6, FLOOR_2_Y + 1.42, 12.82);
  const vanityMirrorGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.8, 1.0)),
    track(new THREE.MeshStandardMaterial({ color: 0x70838a, roughness: 0.12, metalness: 0.78 }))
  );
  vanityMirrorGlass.position.set(-14.6, FLOOR_2_Y + 1.42, 12.77);
  vanityMirrorGlass.rotation.y = Math.PI;
  const vanityStool = new THREE.Group();
  vanityStool.position.set(-14.6, FLOOR_2_Y, 11.55);
  const vsSeat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.27, 0.1, 18)), velvetRedMat);
  vsSeat.position.y = 0.41;
  const vsTrim = new THREE.Mesh(track(new THREE.TorusGeometry(0.275, 0.015, 6, 18)), brassMat);
  vsTrim.rotation.x = Math.PI / 2;
  vsTrim.position.y = 0.365;
  vanityStool.add(vsSeat, vsTrim);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const vsLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.016, 0.38, 8)), darkWoodMat);
    vsLeg.position.set(Math.cos(a) * 0.18, 0.18, Math.sin(a) * 0.18);
    vsLeg.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1);
    vanityStool.add(vsLeg);
  }
  const perfumeBottle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.055, 0.12, 10)), porcelainMat);
  perfumeBottle.position.set(-14.2, FLOOR_2_Y + 0.84, 12.55);
  const jewelryBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.08, 0.16)), brassMat);
  jewelryBox.position.set(-15.02, FLOOR_2_Y + 0.82, 12.56);
  group.add(vanityTable, vanityMirrorFrame, vanityMirrorGlass, vanityStool, perfumeBottle, jewelryBox);
  addBoxCollider(2, -14.6, 12.65, 1.55, 0.7, 'bedroom_vanity');

  // Nightstand with plinth feet, molding top, recessed drawer & brass knob + Music Box
  const nightstand = new THREE.Group();
  nightstand.position.set(-8.4, FLOOR_2_Y, 10.9);
  const nsBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.68, 0.8)), darkWoodMat);
  nsBody.position.y = 0.44;
  const nsTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.94, 0.06, 0.88)), mahoganyMat);
  nsTop.position.y = 0.81;
  const nsLowDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.24, 0.03)), trimWoodMat);
  nsLowDrawer.position.set(0, 0.26, -0.405);
  const nsLowKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 8, 8)), brassMat);
  nsLowKnob.position.set(0, 0.26, -0.435);
  nightstand.add(nsBody, nsTop, nsLowDrawer, nsLowKnob);
  for (const sx of [-0.36, 0.36]) {
    for (const sz of [-0.33, 0.33]) {
      const foot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.024, 0.12, 8)), darkWoodMat);
      foot.position.set(sx, 0.06, sz);
      nightstand.add(foot);
    }
  }
  const nsDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.24, 0.1)), trimWoodMat);
  nsDrawer.position.set(-8.4, FLOOR_2_Y + 0.56, 10.47);
  const nsKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), brassMat);
  nsKnob.position.set(-8.4, FLOOR_2_Y + 0.56, 10.4);
  group.add(nightstand, nsDrawer, nsKnob);
  addBoxCollider(2, -8.4, 10.9, 0.96, 0.9, 'nightstand');
  interactables.push({
    id: 'bedroom_drawer',
    kind: 'bedroom_drawer',
    label: 'Ngăn Kéo Tủ Đầu Giường',
    subLabel: 'Kiểm tra bên trong ngăn kéo',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-8.4, FLOOR_2_Y + 0.58, 10.4),
    radius: 2.3,
    mesh: nsDrawer,
  });

  const musicBox = new THREE.Group();
  musicBox.position.set(-8.4, FLOOR_2_Y + 0.85, 10.9);
  const mbBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.16, 0.3)), brassMat);
  mbBase.position.y = 0.08;
  const musicBoxLid = new THREE.Group();
  musicBoxLid.position.set(0, 0.16, -0.15);
  const mbLidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.04, 0.3)), mahoganyMat);
  mbLidMesh.position.z = 0.15;
  musicBoxLid.add(mbLidMesh);
  musicBox.add(mbBase, musicBoxLid);
  group.add(musicBox);
  interactables.push({
    id: 'music_box',
    kind: 'musicbox',
    label: 'Hộp Nhạc Đám Cưới',
    subLabel: 'Cần chìa khóa đồng nhỏ để mở hộp nhạc',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-8.4, FLOOR_2_Y + 0.95, 10.9),
    radius: 2.3,
    mesh: mbBase,
    solved: false,
  });

  // Old Wooden Cabinet (Bad Ending Secret Keepsakes) & Reading Corner
  const oldCabinet = new THREE.Group();
  oldCabinet.position.set(-4.85, FLOOR_2_Y, 11.6);
  oldCabinet.rotation.y = -Math.PI / 2;

  const cabBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 1.46, 0.08)), darkWoodMat);
  cabBack.position.set(0, 0.73, -0.34);
  const cabSideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.46, 0.74)), darkWoodMat);
  cabSideL.position.set(-0.72, 0.73, 0);
  const cabSideR = cabSideL.clone();
  cabSideR.position.x = 0.72;
  const cabTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.58, 0.08, 0.8)), mahoganyMat);
  cabTop.position.set(0, 1.44, 0.01);
  const cabBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.54, 0.14, 0.76)), darkWoodMat);
  cabBase.position.set(0, 0.07, 0);
  const cabShelf = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.05, 0.68)), mahoganyMat);
  cabShelf.position.set(0, 0.72, -0.02);

  // Keepsake props inside the Old Wooden Cabinet
  const cabPhotos = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.05, 0.24)), paperMat);
  cabPhotos.position.set(-0.36, 0.77, 0.04);
  cabPhotos.rotation.y = 0.18;
  const cabHospital = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.3, 0.36)),
    track(new THREE.MeshStandardMaterial({ map: hospitalPaperTex, roughness: 0.7 }))
  );
  cabHospital.rotation.x = -Math.PI / 2;
  cabHospital.rotation.z = -0.14;
  cabHospital.position.set(0.24, 0.752, 0.06);
  const cabEnvelope = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.025, 0.2)), fabricLinenMat);
  cabEnvelope.position.set(-0.28, 0.16, 0.08);
  cabEnvelope.rotation.y = -0.22;
  const cabNewspaper = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.03, 0.28)),
    track(new THREE.MeshStandardMaterial({ color: 0x9b9588, roughness: 0.85 }))
  );
  cabNewspaper.position.set(0.28, 0.16, 0.04);
  cabNewspaper.rotation.y = 0.12;

  const bedroomCabinetDoorL = new THREE.Group();
  bedroomCabinetDoorL.position.set(-0.68, 0.75, 0.36);
  const cDoorLeafL = new THREE.Mesh(track(new THREE.BoxGeometry(0.67, 1.28, 0.05)), mahoganyMat);
  cDoorLeafL.position.set(0.335, 0, 0);
  const cKnobL = new THREE.Mesh(track(new THREE.SphereGeometry(0.035, 8, 8)), brassMat);
  cKnobL.position.set(0.58, 0.04, 0.045);
  bedroomCabinetDoorL.add(cDoorLeafL, cKnobL);

  const bedroomCabinetDoorR = new THREE.Group();
  bedroomCabinetDoorR.position.set(0.68, 0.75, 0.36);
  const cDoorLeafR = new THREE.Mesh(track(new THREE.BoxGeometry(0.67, 1.28, 0.05)), mahoganyMat);
  cDoorLeafR.position.set(-0.335, 0, 0);
  const cKnobR = new THREE.Mesh(track(new THREE.SphereGeometry(0.035, 8, 8)), brassMat);
  cKnobR.position.set(-0.58, 0.04, 0.045);
  bedroomCabinetDoorR.add(cDoorLeafR, cKnobR);

  const cabLampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10)), brassMat);
  cabLampBase.position.set(0.36, 1.57, 0);
  const bedroomLamp = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.22, 12)), paperMat);
  bedroomLamp.position.set(0.36, 1.72, 0);
  const bedroomLampGlow = new THREE.Sprite(glowSpriteMat);
  bedroomLampGlow.position.set(0.36, 1.72, 0);
  bedroomLampGlow.scale.set(0.58, 0.58, 1);
  powerGlowObjects.push(bedroomLampGlow);

  oldCabinet.add(
    cabBack,
    cabSideL,
    cabSideR,
    cabTop,
    cabBase,
    cabShelf,
    cabPhotos,
    cabHospital,
    cabEnvelope,
    cabNewspaper,
    bedroomCabinetDoorL,
    bedroomCabinetDoorR,
    cabLampBase,
    bedroomLamp,
    bedroomLampGlow
  );
  group.add(oldCabinet);
  addBoxCollider(2, -4.85, 11.6, 0.88, 1.62, 'bedroom_chest');
  interactables.push({
    id: 'bedroom_old_cabinet',
    kind: 'bedroom_cabinet',
    label: 'Chiếc Tủ Gỗ Cũ',
    subLabel: 'Kiểm tra cánh tủ khóa kín',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-5.35, FLOOR_2_Y + 0.9, 11.6),
    radius: 2.7,
    mesh: cDoorLeafL,
    isOpen: false,
  });

  addArmchair(2, -5.6, 8.6, -Math.PI * 0.72, 'bedroom_armchair_e');
  const bedroomTeaTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.38, 0.6, 14)), mahoganyMat);
  bedroomTeaTable.position.set(-6.5, FLOOR_2_Y + 0.3, 9.4);
  const bedroomPlant = buildBotanicalPlant(furnPalette);
  bedroomPlant.position.set(-16.6, FLOOR_2_Y, 12.65);
  const bedroomPaint = buildFramedPainting(furnPalette, oilPaintTex0, 1.35, 1.0);
  bedroomPaint.position.set(-11.2, FLOOR_2_Y + 2.35, 13.32);
  bedroomPaint.rotation.y = Math.PI;
  group.add(bedroomTeaTable, bedroomPlant, bedroomPaint);
  addBoxCollider(2, -6.5, 9.4, 0.88, 0.88, 'bedroom_tea_table');
  addBoxCollider(2, -16.6, 12.65, 0.7, 0.7, 'bedroom_plant');

  // Master Bedroom Keepsake Cabinet (Shotgun Piece #3) placed neatly against North wall (Z = 3.55)
  const memCab = new THREE.Group();
  memCab.position.set(-11.1, FLOOR_2_Y, 3.55);
  const mcBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 1.12, 0.56)), mahoganyMat);
  mcBody.position.y = 0.56;
  const mcLock = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.26, 0.08)), brassMat);
  mcLock.position.set(0, 0.62, 0.29);
  const mcNote = new THREE.Mesh(track(new THREE.PlaneGeometry(0.3, 0.22)), paperMat);
  mcNote.rotation.x = -Math.PI / 2;
  mcNote.position.set(-0.22, 1.13, 0);
  memCab.add(mcBody, mcLock, mcNote);
  group.add(memCab);
  addBoxCollider(2, -11.1, 3.55, 1.32, 0.64, 'bedroom_memory_cab_col');
  interactables.push({
    id: 'bedroom_memory_cab',
    kind: 'bedroom_memory_cab',
    label: 'Tủ Kỷ Vật Khóa Chặt',
    subLabel: 'Có mẩu giấy ghi: "Anh còn nhớ ngày trao lời hứa?"',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-11.1, FLOOR_2_Y + 0.8, 3.9),
    radius: 2.5,
    mesh: mcBody,
    solved: false,
  });

  const wedTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.82, 1.05)), darkWoodMat);
  wedTable.position.set(-17.35, FLOOR_2_Y + 0.41, 9.1);
  const wedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.46, 0.38)), goldMat);
  wedFrame.position.set(-17.3, FLOOR_2_Y + 1.04, 9.1);
  wedFrame.rotation.z = -0.15;
  const wedPhotoMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.32, 0.4)),
    track(new THREE.MeshStandardMaterial({ map: newPortraitTex, roughness: 0.42 }))
  );
  wedPhotoMesh.rotation.y = Math.PI / 2;
  wedPhotoMesh.position.set(-17.26, FLOOR_2_Y + 1.04, 9.1);
  group.add(wedTable, wedFrame, wedPhotoMesh);
  addBoxCollider(2, -17.35, 9.1, 0.6, 1.1, 'bedroom_wed_table');
  interactables.push({
    id: 'bedroom_wedding_photo',
    kind: 'bedroom_wedding_photo',
    label: 'Ảnh Cưới Trong Phòng Ngủ',
    subLabel: 'Xem mặt sau khung ảnh cưới hai vợ chồng',
    room: 'bedroom',
    floor: 2,
    position: new THREE.Vector3(-17.1, FLOOR_2_Y + 0.95, 9.1),
    radius: 2.4,
    mesh: wedFrame,
  });

  // --- FLOOR 2: KIDS ROOM (Empty Horror Event #1 + Shadow Child + Play Area + Toy Chest) ---
  const kidsBedGroup = buildDetailedBed(furnPalette, sharedGeos, false);
  kidsBedGroup.position.set(-16.7, FLOOR_2_Y, -9.2);
  const teddyBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 12)), darkWoodMat);
  teddyBody.position.set(-17.05, FLOOR_2_Y + 1.02, -9.85);
  const teddyHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 12, 12)), darkWoodMat);
  teddyHead.position.set(-17.05, FLOOR_2_Y + 1.3, -9.85);
  group.add(kidsBedGroup, teddyBody, teddyHead);
  addBoxCollider(2, -16.7, -9.2, 1.62, 2.4, 'kids_bed');
  interactables.push({
    id: 'hide_under_kids_bed',
    kind: 'wardrobe',
    label: 'Gầm Giường Phòng Trẻ Em (Ẩn Nấp)',
    subLabel: 'Chui xuống dưới gầm giường nhỏ để ẩn nấp',
    room: 'kids',
    floor: 2,
    position: new THREE.Vector3(-15.85, FLOOR_2_Y + 0.5, -9.2),
    radius: 2.5,
    mesh: kidsBedGroup,
    hideInsidePos: new THREE.Vector3(-16.55, FLOOR_2_Y + 0.24, -9.2),
    hideExitPos: new THREE.Vector3(-15.0, FLOOR_2_Y + 1.65, -9.2),
    hideLookYaw: -Math.PI / 2,
    hideEyeY: 0.24,
    hideActiveLabel: 'Đang trốn dưới gầm giường nhỏ',
    hideSound: 'curtain',
  });

  const dollStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.3, 0.95, 12)), darkWoodMat);
  dollStand.position.set(-9.4, FLOOR_2_Y + 0.475, -7.8);
  const dollBody = new THREE.Mesh(track(new THREE.ConeGeometry(0.19, 0.48, 12)), velvetRedMat);
  dollBody.position.set(-9.4, FLOOR_2_Y + 1.19, -7.8);
  const dollHeadGroup = new THREE.Group();
  dollHeadGroup.position.set(-9.4, FLOOR_2_Y + 1.5, -7.8);
  const dHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 14, 14)), porcelainMat);
  const dEyeL = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.02, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x050505 }))
  );
  dEyeL.position.set(-0.045, 0.02, 0.115);
  const dEyeR = dEyeL.clone();
  dEyeR.position.x = 0.045;
  dollHeadGroup.add(dHead, dEyeL, dEyeR);
  group.add(dollStand, dollBody, dollHeadGroup);
  addBoxCollider(2, -9.4, -7.8, 0.7, 0.7, 'kids_doll_stand');
  interactables.push({
    id: 'kids_doll',
    kind: 'doll',
    label: 'Con Búp Bê Sứ',
    subLabel: 'Quan sát con búp bê kỳ quái',
    room: 'kids',
    floor: 2,
    position: new THREE.Vector3(-9.4, FLOOR_2_Y + 1.25, -7.8),
    radius: 2.4,
    mesh: dollBody,
  });

  // Kids Play Table, Rocking Horse, Toy Blocks, Toy Chest, Bookshelf & Crayon Clue
  const playTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.56, 1.3)), darkWoodMat);
  playTable.position.set(-12.5, FLOOR_2_Y + 0.28, -7.5);
  const blockA = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 0.14)), velvetRedMat);
  blockA.position.set(-12.65, FLOOR_2_Y + 0.63, -7.4);
  const blockB = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 0.14)), pastelBlueMat);
  blockB.position.set(-12.35, FLOOR_2_Y + 0.63, -7.6);
  const crayonDrawing = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.015, 0.24)), paperMat);
  crayonDrawing.position.set(-12.5, FLOOR_2_Y + 0.57, -7.2);
  crayonDrawing.rotation.y = 0.24;
  const toyChest = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.65, 0.7)), mahoganyMat);
  toyChest.position.set(-6.0, FLOOR_2_Y + 0.325, -12.4);
  const kidsShelf = buildBookcaseWithBooks(furnPalette, sharedGeos);
  kidsShelf.position.set(-4.85, FLOOR_2_Y, -10.8);
  kidsShelf.rotation.y = -Math.PI / 2;
  const rockingHorse = buildRockingHorse(furnPalette);
  rockingHorse.position.set(-10.5, FLOOR_2_Y, -11.4);
  rockingHorse.rotation.y = 0.35;
  const kidsPainting = buildFramedPainting(furnPalette, oilPaintTex1, 1.15, 0.9);
  kidsPainting.position.set(-11.2, FLOOR_2_Y + 2.15, -13.32);
  group.add(playTable, blockA, blockB, crayonDrawing, toyChest, kidsShelf, rockingHorse, kidsPainting);
  addBoxCollider(2, -12.5, -7.5, 1.4, 1.4, 'kids_play_table');
  addBoxCollider(2, -6.0, -12.4, 1.45, 0.75, 'kids_toy_chest');
  addBoxCollider(2, -4.85, -10.8, 0.58, 1.88, 'kids_bookshelf');
  addBoxCollider(2, -10.5, -11.4, 1.0, 0.55, 'kids_rocking_horse');

  // Baby Crib in Kids Room (North wall, clear of bed, horse, table, and corner shadow)
  const kidsCribGroup = new THREE.Group();
  kidsCribGroup.position.set(-13.85, FLOOR_2_Y, -12.25);
  const kCribBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.07, 0.9)), darkWoodMat);
  kCribBase.position.y = 0.34;
  const kCribMattress = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.14, 0.84)), fabricLinenMat);
  kCribMattress.position.y = 0.42;
  const kCribPillow = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.08, 0.28)), porcelainMat);
  kCribPillow.position.set(-0.42, 0.51, 0);
  kCribPillow.rotation.y = 0.18;
  const kCribBlanket = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.05, 0.8)), pastelBlueMat);
  kCribBlanket.position.set(0.24, 0.51, 0);
  kidsCribGroup.add(kCribBase, kCribMattress, kCribPillow, kCribBlanket);
  for (const px of [-0.71, 0.71]) {
    for (const pz of [-0.44, 0.44]) {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.05, 0.08)), darkWoodMat);
      post.position.set(px, 0.525, pz);
      kidsCribGroup.add(post);
    }
  }
  for (const pz of [-0.44, 0.44]) {
    const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.06, 0.06)), darkWoodMat);
    topRail.position.set(0, 1.02, pz);
    kidsCribGroup.add(topRail);
    for (let sx = -0.58; sx <= 0.59; sx += 0.19) {
      const slat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.66, 6)), darkWoodMat);
      slat.position.set(sx, 0.68, pz);
      kidsCribGroup.add(slat);
    }
  }
  for (const px of [-0.71, 0.71]) {
    const sideRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 0.9)), darkWoodMat);
    sideRail.position.set(px, 1.02, 0);
    kidsCribGroup.add(sideRail);
    for (let sz = -0.32; sz <= 0.33; sz += 0.16) {
      const slat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.66, 6)), darkWoodMat);
      slat.position.set(px, 0.68, sz);
      kidsCribGroup.add(slat);
    }
  }

  // Teddy bear seated in crib (revealed after player places it)
  const cribTeddyMesh = createPlushTeddy();
  cribTeddyMesh.position.set(-0.34, 0.5, -0.02);
  cribTeddyMesh.rotation.y = Math.PI * 0.42;
  cribTeddyMesh.visible = false;
  // Letter revealed beside teddy bear inside crib
  const cribLetterMesh = new THREE.Group();
  cribLetterMesh.position.set(0.22, 0.555, 0.05);
  cribLetterMesh.rotation.y = -0.25;
  cribLetterMesh.visible = false;
  const cribLetterPaper = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.015, 0.2)), paperMat);
  const cribLetterSeal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 }))
  );
  cribLetterSeal.position.set(0, 0.006, 0.03);
  const cribLetterGlow = new THREE.PointLight(0xffdfa0, 0.9, 3.0, 1.8);
  cribLetterGlow.position.set(0, 0.38, 0);
  clueDimLights.push({ light: cribLetterGlow, baseIntensity: 0.9 });
  cribLetterMesh.add(cribLetterPaper, cribLetterSeal, cribLetterGlow);

  kidsCribGroup.add(cribTeddyMesh, cribLetterMesh);
  group.add(kidsCribGroup);
  addBoxCollider(2, -13.85, -12.25, 1.5, 0.96, 'kids_baby_crib');
  interactables.push({
    id: 'kids_baby_crib',
    kind: 'baby_crib',
    label: 'Chiếc Nôi Em Bé',
    subLabel: 'Chiếc nôi gỗ cũ trống trải — dường như đang thiếu một món đồ chơi thân thuộc...',
    room: 'kids',
    floor: 2,
    position: new THREE.Vector3(-13.85, FLOOR_2_Y + 0.85, -12.25),
    radius: 2.6,
    mesh: kidsCribGroup,
    solved: false,
  });

  interactables.push({
    id: 'kids_crayon_drawing',
    kind: 'note',
    label: 'Bức Tranh Màu Nước Trong Phòng Trẻ Em',
    subLabel: 'Bức vẽ dang dở đặt bên cạnh những khối gỗ đồ chơi',
    room: 'kids',
    floor: 2,
    position: new THREE.Vector3(-12.5, FLOOR_2_Y + 0.75, -7.2),
    radius: 2.3,
    mesh: crayonDrawing,
    noteContent: {
      id: 'kids_crayon_drawing',
      title: 'Căn Phòng Chưa Bao Giờ Có Chủ',
      roomLabel: 'Phòng Trẻ Em (Tầng 2)',
      category: 'nhat_ky',
      dateTag: 'Mùa Thu 2010',
      body: [
        'Đằng sau bức tranh vẽ gia đình ba người bằng bút chì màu xanh có nét chữ nguệch ngoạc của người vợ:',
        '“Anh đã sơn tường màu xanh dương, mua sẵn giường nhỏ và ngựa gỗ bập bênh từ khi con mới sang tuần thứ 18.”',
        '“Nhưng từ cái đêm trời mưa năm ấy, không một tiếng cười trẻ thơ nào từng vang lên trong căn phòng này. Chỉ còn mình em ngồi ru chiếc gối trống suốt nhiều năm.”',
      ],
    },
  });

  // Pitch-black 1-year-old toddler shadow standing flush against the far dark wall (-17.55, FLOOR_2_Y, -12.85)
  const kidsShadow = new THREE.Group();
  kidsShadow.position.set(-17.55, FLOOR_2_Y, -12.85);
  kidsShadow.rotation.y = Math.PI * 0.25;
  const shadowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x010102,
      roughness: 0.98,
      metalness: 0.0,
      emissive: 0x000000,
      emissiveIntensity: 0,
    })
  );
  const ksLegL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.048, 0.22, 10)), shadowMat);
  ksLegL.position.set(-0.065, 0.11, 0);
  const ksLegR = ksLegL.clone();
  ksLegR.position.x = 0.065;
  const ksFootL = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), shadowMat);
  ksFootL.scale.set(0.95, 0.55, 1.35);
  ksFootL.position.set(-0.065, 0.025, 0.025);
  const ksFootR = ksFootL.clone();
  ksFootR.position.x = 0.065;

  const ksHips = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 14, 14)), shadowMat);
  ksHips.scale.set(1.08, 0.85, 0.95);
  ksHips.position.y = 0.27;
  const ksTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.135, 0.24, 12)), shadowMat);
  ksTorso.position.y = 0.41;

  const ksArmL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.032, 0.21, 8)), shadowMat);
  ksArmL.position.set(-0.15, 0.42, 0.04);
  ksArmL.rotation.set(-0.32, 0, 0.28);
  const ksHandL = new THREE.Mesh(track(new THREE.SphereGeometry(0.034, 8, 8)), shadowMat);
  ksHandL.position.set(-0.18, 0.32, 0.08);
  const ksArmR = ksArmL.clone();
  ksArmR.position.x = 0.15;
  ksArmR.rotation.z = -0.28;
  const ksHandR = ksHandL.clone();
  ksHandR.position.x = 0.18;

  const ksHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.135, 16, 16)), shadowMat);
  ksHead.scale.set(1.0, 1.05, 0.96);
  ksHead.position.y = 0.62;
  const ksEarL = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 8, 8)), shadowMat);
  ksEarL.position.set(-0.13, 0.61, 0);
  const ksEarR = ksEarL.clone();
  ksEarR.position.x = 0.13;
  const ksTuft1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.035, 0.08, 7)), shadowMat);
  ksTuft1.position.set(-0.02, 0.76, 0.01);
  ksTuft1.rotation.z = 0.25;
  const ksTuft2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.03, 0.07, 7)), shadowMat);
  ksTuft2.position.set(0.03, 0.75, -0.02);
  ksTuft2.rotation.z = -0.28;

  const ksEyeMat = track(new THREE.MeshBasicMaterial({ color: 0xff1414 }));
  const ksEyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.015, 8, 8)), ksEyeMat);
  ksEyeL.position.set(-0.045, 0.63, 0.122);
  const ksEyeR = ksEyeL.clone();
  ksEyeR.position.x = 0.045;

  const kidsShadowLight = new THREE.PointLight(0xff1414, 0.65, 2.2, 2.0);
  kidsShadowLight.position.set(0, 0.63, 0.24);
  kidsShadow.add(
    ksLegL,
    ksLegR,
    ksFootL,
    ksFootR,
    ksHips,
    ksTorso,
    ksArmL,
    ksHandL,
    ksArmR,
    ksHandR,
    ksHead,
    ksEarL,
    ksEarR,
    ksTuft1,
    ksTuft2,
    ksEyeL,
    ksEyeR,
    kidsShadowLight
  );
  group.add(kidsShadow);

  // --- FLOOR 2: STUDY (Rug Key + Desk Diary + Secret Box + Safe + Antidote + Bookcases & Globe) ---
  const studyRug = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.2, 0.025, 3.8)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 }))
  );
  studyRug.position.set(10.6, FLOOR_2_Y + 0.015, 6.5);
  // Curled rug flap facing the Study door so the hidden desk key glint is visibly discoverable
  const rugFlap = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.03, 0.68)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.85 }))
  );
  rugFlap.position.set(8.22, FLOOR_2_Y + 0.075, 6.5);
  rugFlap.rotation.y = Math.PI / 4;
  rugFlap.rotation.z = -0.26;
  const rugKeyGlint = new THREE.Mesh(track(new THREE.TorusGeometry(0.035, 0.008, 6, 12)), goldMat);
  rugKeyGlint.rotation.x = Math.PI / 2;
  rugKeyGlint.position.set(8.18, FLOOR_2_Y + 0.032, 6.5);
  group.add(studyRug, rugFlap, rugKeyGlint);
  interactables.push({
    id: 'study_rug',
    kind: 'rug',
    label: 'Góc Thảm Phồng Phòng Làm Việc',
    subLabel: 'Lật góc thảm bị cộm lên kiểm tra bên dưới',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(8.28, FLOOR_2_Y + 0.18, 6.5),
    radius: 3.1,
    mesh: rugFlap,
  });

  const desk = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.88, 1.25)), mahoganyMat);
  desk.position.set(12.6, FLOOR_2_Y + 0.44, 11.2);
  const deskDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.32, 0.1)), trimWoodMat);
  deskDrawer.position.set(12.0, FLOOR_2_Y + 0.54, 10.56);
  const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 0.08, 12)), brassMat);
  lampBase.position.set(13.85, FLOOR_2_Y + 0.92, 11.42);
  const deskLampMat = track(
    new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x0f5132, emissiveIntensity: 0.72 })
  );
  powerEmissiveMats.push({ mat: deskLampMat, onIntensity: 0.72 });
  const lampShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.18, 12)), deskLampMat);
  lampShade.position.set(13.85, FLOOR_2_Y + 1.24, 11.42);
  const deskLampGlow = new THREE.Sprite(glowSpriteMat);
  deskLampGlow.position.set(13.85, FLOOR_2_Y + 1.22, 11.42);
  deskLampGlow.scale.set(0.55, 0.55, 1);
  powerGlowObjects.push(deskLampGlow);
  group.add(desk, deskDrawer, lampBase, lampShade, deskLampGlow);
  addBoxCollider(2, 12.6, 11.2, 3.1, 1.35, 'study_desk');
  interactables.push({
    id: 'study_drawer',
    kind: 'study_drawer',
    label: 'Ngăn Bàn Làm Việc Bị Khóa',
    subLabel: 'Chứa hồ sơ điều tra & cuốn nhật ký',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(12.0, FLOOR_2_Y + 0.62, 10.45),
    radius: 2.35,
    mesh: deskDrawer,
  });

  const secretBox = new THREE.Group();
  secretBox.position.set(13.15, FLOOR_2_Y + 0.89, 11.08);
  const sbBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.2, 0.34)), metalDarkMat);
  sbBase.position.y = 0.1;
  const secretBoxLid = new THREE.Group();
  secretBoxLid.position.set(0, 0.2, -0.17);
  const sbLidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.045, 0.34)), brassMat);
  sbLidMesh.position.z = 0.17;
  secretBoxLid.add(sbLidMesh);
  secretBox.add(sbBase, secretBoxLid);
  group.add(secretBox);
  interactables.push({
    id: 'study_secret_box',
    kind: 'secret_box',
    label: 'Chiếc Hộp Khóa Bí Mật',
    subLabel: 'Nhập đáp án từ cuốn nhật ký để mở khóa',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(13.15, FLOOR_2_Y + 1.05, 11.08),
    radius: 2.5,
    mesh: sbBase,
    solved: false,
  });

  // Study Mahogany Bookcases, Armchair & Antique Globe
  addBookcase(2, 6.6, 12.8, Math.PI, 'study_bookcase_s');
  addBookcase(2, 16.9, 9.6, -Math.PI / 2, 'study_bookcase_e');
  addBookcase(2, 8.2, 1.3, 0, 'study_bookcase_n');
  addArmchair(2, 6.6, 10.4, Math.PI * 0.2, 'study_armchair');
  const globeStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 0.85, 12)), darkWoodMat);
  globeStand.position.set(7.8, FLOOR_2_Y + 0.425, 10.6);
  const globeSphere = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 14, 14)), brassMat);
  globeSphere.position.set(7.8, FLOOR_2_Y + 1.06, 10.6);
  group.add(globeStand, globeSphere);
  addBoxCollider(2, 7.8, 10.6, 0.6, 0.6, 'study_globe');

  // Steel Safe + Antidote
  const safeGroup = new THREE.Group();
  safeGroup.position.set(16.2, FLOOR_2_Y, 12.2);
  const safeBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 1.25, 0.88)), metalDarkMat);
  safeBack.position.y = 0.625;
  const safeDoorPivot = new THREE.Group();
  safeDoorPivot.position.set(-0.5, 0.625, -0.45);
  const safeDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 1.15, 0.08)), metalDarkMat);
  safeDoor.position.set(0.49, 0, 0);
  const safeDial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16)), brassMat);
  safeDial.rotation.x = Math.PI / 2;
  safeDial.position.set(0.7, 0.05, -0.06);
  safeDoorPivot.add(safeDoor, safeDial);
  safeGroup.add(safeBack, safeDoorPivot);
  group.add(safeGroup);
  addBoxCollider(2, 16.2, 12.2, 1.15, 0.98, 'study_safe');
  interactables.push({
    id: 'study_safe',
    kind: 'safe',
    label: 'Két Sắt Thép 8 Số',
    subLabel: 'Nhập mật mã 8 chữ số để lấy Thuốc Giải',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(16.2, FLOOR_2_Y + 0.8, 11.55),
    radius: 2.5,
    mesh: safeDoor,
    solved: false,
  });

  const antidoteMesh = new THREE.Group();
  antidoteMesh.position.set(16.2, FLOOR_2_Y + 0.72, 11.95);
  const vialBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 1.0, roughness: 0.15 }))
  );
  const vialCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10)), brassMat);
  vialCap.position.y = 0.15;
  antidoteMesh.add(vialBody, vialCap);
  group.add(antidoteMesh);
  interactables.push({
    id: 'antidote_vial',
    kind: 'antidote',
    label: 'Lọ Thuốc Giải',
    subLabel: 'Nhấn [E] để lấy Thuốc Giải cho người vợ',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(16.2, FLOOR_2_Y + 0.72, 11.55),
    radius: 2.5,
    mesh: antidoteMesh,
  });

  // Study Shotgun Piece #4 Puzzle: Hospital File, 3 Paper Slips & Locked Chronology Drawer
  const studyHospMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.04, 0.48)), paperMat);
  studyHospMesh.position.set(11.45, FLOOR_2_Y + 0.91, 11.18);
  studyHospMesh.rotation.y = 0.22;
  const studyHospClip = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.045, 0.08)),
    track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 }))
  );
  studyHospClip.position.set(11.47, FLOOR_2_Y + 0.92, 10.97);
  group.add(studyHospMesh, studyHospClip);
  interactables.push({
    id: 'study_hospital_file',
    kind: 'study_hospital_file',
    label: 'Tập Hồ Sơ Bệnh Viện Cũ',
    subLabel: 'Đọc hồ sơ mốc thời gian quan trọng',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(11.45, FLOOR_2_Y + 0.92, 11.05),
    radius: 2.3,
    mesh: studyHospMesh,
  });

  const studyShotgunCab = new THREE.Group();
  studyShotgunCab.position.set(16.9, FLOOR_2_Y, 2.5);
  const sscBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 1.24, 1.05)), metalDarkMat);
  sscBody.position.y = 0.62;
  const sscHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.22, 0.34)), brassMat);
  sscHandle.position.set(-0.44, 0.86, 0);
  studyShotgunCab.add(sscBody, sscHandle);
  group.add(studyShotgunCab);
  addBoxCollider(2, 16.9, 2.5, 0.92, 1.12, 'study_shotgun_cab_col');
  interactables.push({
    id: 'study_shotgun_drawer',
    kind: 'study_shotgun_drawer',
    label: 'Ngăn Tủ Khóa "Sự Thật Bị Che Giấu"',
    subLabel: 'Cần ghép đúng thứ tự 3 mẩu giấy & hồ sơ bệnh viện',
    room: 'study',
    floor: 2,
    position: new THREE.Vector3(16.3, FLOOR_2_Y + 0.85, 2.5),
    radius: 2.5,
    mesh: sscBody,
    solved: false,
  });

  // Wooden side stands holding Study Slips #2 & #3 so no clue paper floats in mid-air
  for (const [tx, tz, tName] of [
    [16.15, 9.6, 'study_stand_e'],
    [8.2, 1.95, 'study_stand_n'],
  ] as [number, number, string][]) {
    const standTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.06, 0.54)), mahoganyMat);
    standTop.position.set(tx, FLOOR_2_Y + 0.71, tz);
    const standCol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.16, 0.68, 12)), darkWoodMat);
    standCol.position.set(tx, FLOOR_2_Y + 0.34, tz);
    group.add(standTop, standCol);
    addBoxCollider(2, tx, tz, 0.58, 0.58, tName);
  }

  const slipCoords: [number, number, number, string][] = [
    [6.6, FLOOR_2_Y + 0.505, 10.38, 'Mẩu Giấy #1 Trên Ghế Bành'],
    [16.15, FLOOR_2_Y + 0.75, 9.6, 'Mẩu Giấy #2 Trên Đôn Gỗ Đông'],
    [8.2, FLOOR_2_Y + 0.75, 1.95, 'Mẩu Giấy #3 Trên Đôn Gỗ Bắc'],
  ];
  slipCoords.forEach(([sx, sy, sz, sLabel], idx) => {
    const slipMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.018, 0.2)), paperMat);
    slipMesh.position.set(sx, sy, sz);
    slipMesh.rotation.y = (idx - 1) * 0.35;
    group.add(slipMesh);
    interactables.push({
      id: `study_slip_${idx}`,
      kind: 'study_slip',
      label: sLabel,
      subLabel: 'Nhặt mẩu giấy ký ức',
      room: 'study',
      floor: 2,
      position: new THREE.Vector3(sx, sy + 0.22, sz),
      radius: 2.4,
      mesh: slipMesh,
      metaIndex: idx,
    });
  });

  // --- FLOOR 2: MUSIC ROOM (Empty Horror Event #5 + Sculpted Piano, Cello & Gramophone) ---
  const pianoBuild = buildGrandPiano(furnPalette, paperMat);
  const piano = pianoBuild.group;
  piano.position.set(12.2, FLOOR_2_Y, -8.8);
  const pBody = pianoBuild.bodyMesh;
  group.add(piano);
  addBoxCollider(2, 12.2, -8.8, 2.3, 1.98, 'piano');
  interactables.push({
    id: 'music_piano',
    kind: 'piano',
    label: 'Đàn Piano Cũ',
    subLabel: 'Kiểm tra cây đàn tự phát nhạc',
    room: 'music',
    floor: 2,
    position: new THREE.Vector3(11.8, FLOOR_2_Y + 0.85, -8.8),
    radius: 2.5,
    mesh: pBody,
  });

  const musicStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.2, 1.25, 10)), brassMat);
  musicStand.position.set(15.3, FLOOR_2_Y + 0.625, -6.2);
  const sheetPage = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.34, 0.02)), paperMat);
  sheetPage.position.set(15.3, FLOOR_2_Y + 1.25, -6.2);
  sheetPage.rotation.x = -0.35;
  const { gramophone, cello } = buildGramophoneAndCello(furnPalette);
  cello.position.set(16.05, FLOOR_2_Y, -6.35);
  const gramTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.85, 0.85)), mahoganyMat);
  gramTable.position.set(6.2, FLOOR_2_Y + 0.425, -12.2);
  gramophone.position.set(6.2, FLOOR_2_Y + 0.85, -12.2);
  gramophone.rotation.y = 0.42;
  const sheetCab = buildBookcaseWithBooks(furnPalette, sharedGeos);
  sheetCab.position.set(17.1, FLOOR_2_Y, -11.5);
  sheetCab.rotation.y = -Math.PI / 2;
  const musicPainting = buildFramedPainting(furnPalette, oilPaintTex2, 1.35, 1.0);
  musicPainting.position.set(9.2, FLOOR_2_Y + 2.15, -13.32);
  group.add(musicStand, sheetPage, cello, gramTable, gramophone, sheetCab, musicPainting);
  addBoxCollider(2, 15.6, -6.3, 1.15, 0.9, 'music_stand_cello');
  addBoxCollider(2, 6.2, -12.2, 1.0, 0.9, 'gramophone_table');
  addBoxCollider(2, 17.1, -11.5, 0.58, 1.88, 'music_sheet_cabinet');
  addArmchair(2, 7.4, -3.2, Math.PI * 0.25, 'music_armchair_w');
  addArmchair(2, 15.2, -2.8, -Math.PI * 0.35, 'music_armchair_e');
  interactables.push({
    id: 'music_lullaby_note',
    kind: 'note',
    label: 'Bản Nhạc Ru Còn Dang Dở',
    subLabel: 'Xem trang bản nhạc chép tay trên giá đỡ cạnh đàn Cello',
    room: 'music',
    floor: 2,
    position: new THREE.Vector3(15.3, FLOOR_2_Y + 1.25, -6.0),
    radius: 2.35,
    mesh: sheetPage,
    noteContent: {
      id: 'music_lullaby_note',
      title: 'Khúc Hát Ru Cho Đứa Con Chưa Kịp Chào Đời',
      roomLabel: 'Phòng Âm Nhạc (Tầng 2)',
      category: 'nhat_ky',
      dateTag: 'Bản chép tay bị nhòe mực',
      body: [
        'Trên dòng khuông nhạc chỉ mới viết hết nửa khuông, phần cuối bị vết mực đỏ loang lổ.',
        'Lời đề tặng ở góc trang: “Tặng thiên thần nhỏ sắp đến — Mẹ sẽ đàn bản này mỗi tối khi con ngủ.”',
        'Dòng chữ thêm vào bằng nét run rẩy về sau: “Sau đêm anh gọi điện xin lỗi ngoài khúc cua mưa bão, phím đàn chỉ còn ngân lên một nốt lặp đi lặp lại trong vô vọng.”',
      ],
    },
  });

  // Hiding Wardrobes (Living, Bedroom, Study)
  const addWardrobe = (
    id: string,
    room: RoomId,
    floor: 1 | 2,
    x: number,
    z: number,
    rotY: number,
    exitOffset: THREE.Vector3
  ) => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const { group: wb, doorMesh } = buildWardrobeCabinets(furnPalette, false);
    wb.position.set(x, baseY, z);
    wb.rotation.y = rotY;
    group.add(wb);

    const w = Math.abs(Math.sin(rotY)) > 0.5 ? 0.95 : 1.5;
    const d = Math.abs(Math.sin(rotY)) > 0.5 ? 1.5 : 0.95;
    addBoxCollider(floor, x, z, w, d, id);

    interactables.push({
      id,
      kind: 'wardrobe',
      label: 'Tủ Quần Áo (Ẩn Nấp)',
      subLabel: 'Trốn vào bên trong khi cô ấy đến gần',
      room,
      floor,
      position: new THREE.Vector3(x + exitOffset.x * 0.6, baseY + 1.2, z + exitOffset.z * 0.6),
      radius: 2.5,
      mesh: doorMesh,
      hideInsidePos: new THREE.Vector3(x, baseY + 1.4, z),
      hideExitPos: new THREE.Vector3(x + exitOffset.x, baseY + 1.65, z + exitOffset.z),
      hideLookYaw: rotY,
      hideEyeY: 1.42,
      hideActiveLabel: 'Đang trốn trong tủ quần áo',
      hideSound: 'door',
    });
  };
  addWardrobe('wardrobe_living', 'living', 1, -16.9, 11.8, Math.PI / 2, new THREE.Vector3(1.25, 0, 0));
  addWardrobe('wardrobe_bedroom', 'bedroom', 2, -16.9, 6.6, Math.PI / 2, new THREE.Vector3(1.25, 0, 0));
  addWardrobe('wardrobe_study', 'study', 2, 16.9, 4.4, -Math.PI / 2, new THREE.Vector3(-1.25, 0, 0));

  // Heavy Velvet Curtain Hideouts (Floor 1 & Floor 2)
  const addCurtainHideout = (
    id: string,
    label: string,
    room: RoomId,
    floor: 1 | 2,
    x: number,
    z: number,
    rotY: number,
    exitOffset: THREE.Vector3
  ) => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const cg = new THREE.Group();
    cg.position.set(x, baseY, z);
    cg.rotation.y = rotY;
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 1.8, 10)), brassMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, 2.72, 0.16);
    const finialL = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), brassMat);
    finialL.position.set(-0.92, 2.72, 0.16);
    const finialR = finialL.clone();
    finialR.position.x = 0.92;
    const valance = new THREE.Mesh(track(new THREE.BoxGeometry(1.76, 0.24, 0.42)), velvetRedMat);
    valance.position.set(0, 2.62, 0.16);
    const panelGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 2.65, 10));
    const panelL = new THREE.Mesh(panelGeo, velvetRedMat);
    panelL.scale.set(1.35, 1, 0.72);
    panelL.position.set(-0.48, 1.325, 0.34);
    const panelR = panelL.clone();
    panelR.position.x = 0.48;
    const sideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 2.65, 0.56)), velvetRedMat);
    sideL.position.set(-0.82, 1.325, 0.06);
    const sideR = sideL.clone();
    sideR.position.x = 0.82;
    cg.add(rod, finialL, finialR, valance, panelL, panelR, sideL, sideR);
    group.add(cg);

    const lookYaw = Math.atan2(-exitOffset.x, -exitOffset.z);
    interactables.push({
      id,
      kind: 'wardrobe',
      label,
      subLabel: 'Lách vào sau tấm rèm nhung dày để ẩn nấp',
      room,
      floor,
      position: new THREE.Vector3(x + exitOffset.x * 0.5, baseY + 1.3, z + exitOffset.z * 0.5),
      radius: 2.5,
      mesh: panelL,
      hideInsidePos: new THREE.Vector3(x, baseY + 1.48, z),
      hideExitPos: new THREE.Vector3(x + exitOffset.x, baseY + 1.65, z + exitOffset.z),
      hideLookYaw: lookYaw,
      hideEyeY: 1.5,
      hideActiveLabel: 'Đang trốn sau rèm cửa nhung',
      hideSound: 'curtain',
    });
  };

  addCurtainHideout('hide_curtain_parlor', 'Rèm Cửa Nhung Phòng Khách (Ẩn Nấp)', 'living', 1, 4.6, 12.9, Math.PI, new THREE.Vector3(0, 0, -1.25));
  addCurtainHideout('hide_curtain_dining', 'Rèm Cửa Nhung Phòng Ăn (Ẩn Nấp)', 'dining', 1, -11.2, -12.9, 0, new THREE.Vector3(0, 0, 1.25));
  addCurtainHideout('hide_curtain_library', 'Rèm Cửa Thư Viện (Ẩn Nấp)', 'library', 1, 17.3, 10.6, -Math.PI / 2, new THREE.Vector3(-1.25, 0, 0));
  addCurtainHideout('hide_curtain_music', 'Rèm Cửa Phòng Âm Nhạc (Ẩn Nấp)', 'music', 2, 11.8, -12.9, 0, new THREE.Vector3(0, 0, 1.25));

  // Tall Storage / Pantry / Laundry / Dressing Cabinets (Sculpted Hideouts)
  const addLockerHideout = (
    id: string,
    label: string,
    activeLabel: string,
    room: RoomId,
    floor: 1 | 2,
    x: number,
    z: number,
    rotY: number,
    exitOffset: THREE.Vector3
  ) => {
    const baseY = floor === 1 ? 0 : FLOOR_2_Y;
    const { group: lk, doorMesh } = buildWardrobeCabinets(furnPalette, true);
    lk.position.set(x, baseY, z);
    lk.rotation.y = rotY;
    group.add(lk);

    const w = Math.abs(Math.sin(rotY)) > 0.5 ? 0.92 : 1.48;
    const d = Math.abs(Math.sin(rotY)) > 0.5 ? 1.48 : 0.92;
    addBoxCollider(floor, x, z, w, d, id);

    const lookYaw = Math.atan2(-exitOffset.x, -exitOffset.z);
    interactables.push({
      id,
      kind: 'wardrobe',
      label,
      subLabel: 'Mở cánh tủ khép hờ và trốn vào bên trong',
      room,
      floor,
      position: new THREE.Vector3(x + exitOffset.x * 0.58, baseY + 1.2, z + exitOffset.z * 0.58),
      radius: 2.5,
      mesh: doorMesh,
      hideInsidePos: new THREE.Vector3(x, baseY + 1.4, z),
      hideExitPos: new THREE.Vector3(x + exitOffset.x, baseY + 1.65, z + exitOffset.z),
      hideLookYaw: lookYaw,
      hideEyeY: 1.42,
      hideActiveLabel: activeLabel,
      hideSound: 'door',
    });
  };

  addLockerHideout(
    'hide_pantry_cabinet',
    'Tủ Kho Thực Phẩm (Ẩn Nấp)',
    'Đang trốn trong tủ kho bếp',
    'pantry',
    1,
    -17.35,
    -8.5,
    Math.PI / 2,
    new THREE.Vector3(1.25, 0, 0)
  );
  addLockerHideout(
    'hide_laundry_locker',
    'Tủ Đựng Đồ Giặt (Ẩn Nấp)',
    'Đang trốn trong tủ đồ giặt',
    'laundry',
    1,
    14.2,
    -3.85,
    Math.PI,
    new THREE.Vector3(0, 0, -1.25)
  );
  addLockerHideout(
    'hide_dressing_cabinet',
    'Tủ Phòng Thay Đồ (Ẩn Nấp)',
    'Đang trốn trong tủ phòng thay đồ',
    'dressing',
    2,
    -17.35,
    0.0,
    Math.PI / 2,
    new THREE.Vector3(1.25, 0, 0)
  );

  // ==================== 6B. COHESIVE 36M MANOR SUITE FURNISHINGS & STORY DETAILS ====================
  // 1) Floor 1 Kitchen Pantry (X: -18.0..-12.8, Z: -13.5..-3.2) & Covered Back Veranda Pillars
  const pantryRackW = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 2.2, 2.4)), darkWoodMat);
  pantryRackW.position.set(-17.45, 1.1, -5.2);
  const pantryRackN = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.2, 0.65)), mahoganyMat);
  pantryRackN.position.set(-15.7, 1.1, -12.95);
  const pantryFreezer = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 0.95, 0.78)), porcelainMat);
  pantryFreezer.position.set(-13.6, 0.475, -12.7);
  const pantryCrate = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.62, 0.85)), darkWoodMat);
  pantryCrate.position.set(-17.0, 0.31, -11.4);
  const pantryReceipt = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.015, 0.32)), paperMat);
  pantryReceipt.position.set(-13.6, 0.96, -12.5);
  pantryReceipt.rotation.y = -0.18;
  group.add(pantryRackW, pantryRackN, pantryFreezer, pantryCrate, pantryReceipt);
  addBoxCollider(1, -17.45, -5.2, 0.74, 2.45, 'pantry_rack_w');
  addBoxCollider(1, -15.7, -12.95, 2.65, 0.72, 'pantry_rack_n');
  addBoxCollider(1, -13.6, -12.7, 1.3, 0.84, 'pantry_freezer');
  addBoxCollider(1, -17.0, -11.4, 0.9, 0.9, 'pantry_crate');
  interactables.push({
    id: 'pantry_receipt_note',
    kind: 'note',
    label: 'Hóa Đơn Siêu Thị Cũ Trên Tủ Đông',
    subLabel: 'Tờ hóa đơn mua sắm chuẩn bị cho gia đình',
    room: 'pantry',
    floor: 1,
    position: new THREE.Vector3(-13.6, 1.0, -12.45),
    radius: 2.35,
    mesh: pantryReceipt,
    noteContent: {
      id: 'pantry_receipt_note',
      title: 'Hóa Đơn Mua Sắm Chưa Từng Mở Hết',
      roomLabel: 'Phòng Kho Bếp (Tầng 1)',
      category: 'manh_moi',
      dateTag: 'Một ngày trước tai nạn',
      body: [
        'Tờ hóa đơn đã ố vàng trên nóc tủ đông lạnh vẫn còn ghi rõ danh sách sữa bầu, trà gừng và một chiếc bình giữ nhiệt nhỏ.',
        'Ở mặt sau có nét chữ vội của anh: “Anh xin lỗi vì tăng ca trễ hôm nay, khuya anh ghé mua phần cháo nóng mang về.” — Nhưng đêm hôm ấy cơn mưa bão đã giữ anh ở lại khúc cua vĩnh viễn.',
      ],
    },
  });

  // Back Veranda Timber Columns supporting Roof Canopy (X = -21.95, Z = -1.45 & 5.45)
  for (const vz of [-1.45, 5.45]) {
    const vCol = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 0.32)), trimWoodMat);
    vCol.position.set(-21.95, 1.9, vz);
    const vBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.24, 0.46)), concreteMat);
    vBase.position.set(-21.95, 0.12, vz);
    group.add(vCol, vBase);
    addBoxCollider(1, -21.95, vz, 0.46, 0.46, `veranda_col_${vz}`);
  }

  // 2) Floor 1 Family Library (X: 11.2..18.0, Z: -3.2..13.5)
  const libRug = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.4, 4.8)),
    track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.9 }))
  );
  libRug.rotation.x = -Math.PI / 2;
  libRug.position.set(14.8, 0.02, 5.2);
  const libTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.82, 2.0)), mahoganyMat);
  libTable.position.set(15.2, 0.41, 5.2);
  const libBooks = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.2, 0.42)), velvetRedMat);
  libBooks.position.set(15.5, 0.92, 4.5);
  const libLampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.12, 0.1, 10)), brassMat);
  libLampBase.position.set(15.55, 0.87, 5.9);
  const libLampMat = track(
    new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x0f5132, emissiveIntensity: 0.65 })
  );
  powerEmissiveMats.push({ mat: libLampMat, onIntensity: 0.65 });
  const libLampShade = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.18, 0.18, 12)),
    libLampMat
  );
  libLampShade.position.set(15.55, 1.12, 5.9);
  const libTeleStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.28, 1.15, 10)), darkWoodMat);
  libTeleStand.position.set(12.3, 0.575, 12.2);
  const libTeleTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.085, 0.95, 12)), brassMat);
  libTeleTube.position.set(12.3, 1.24, 12.2);
  libTeleTube.rotation.z = -1.1;
  const libPainting = buildFramedPainting(furnPalette, oilPaintTex4, 1.25, 0.95);
  libPainting.position.set(17.82, 2.25, 5.2);
  libPainting.rotation.y = -Math.PI / 2;
  group.add(libRug, libTable, libBooks, libLampBase, libLampShade, libTeleStand, libTeleTube, libPainting);
  addBoxCollider(1, 15.2, 5.2, 1.48, 2.08, 'library_table');
  addBoxCollider(1, 12.3, 12.2, 0.65, 0.65, 'library_telescope');
  addBookcase(1, 14.6, -2.75, 0, 'library_case_n');
  addBookcase(1, 11.68, 2.2, Math.PI / 2, 'library_case_s');
  addBookcase(1, 17.45, 2.2, -Math.PI / 2, 'library_case_e');
  addArmchair(1, 12.5, 5.4, Math.PI * 0.35, 'library_chair');

  // 3) Floor 2 Master Private Bathroom (X: -11.2..-4.2, Z: -3.0..3.0)
  const mbSuite = buildBathroomSuite(furnPalette, mirrorMat);
  mbSuite.tub.position.set(-5.25, FLOOR_2_Y, 0.35);
  mbSuite.vanity.position.set(-7.7, FLOOR_2_Y, -2.4);
  mbSuite.vanity.rotation.y = Math.PI / 2;
  mbSuite.toilet.position.set(-4.95, FLOOR_2_Y, 2.15);
  mbSuite.toilet.rotation.y = -Math.PI / 2;
  const mbLinen = makeTallCabinet(0.85, 2.0, 0.78, darkWoodMat, trimWoodMat);
  mbLinen.position.set(-10.55, FLOOR_2_Y, -2.45);
  const mbMedBottle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10)), velvetRedMat);
  mbMedBottle.position.set(-7.05, FLOOR_2_Y + 0.99, -2.28);
  const mbMedNote = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.015, 0.18)), paperMat);
  mbMedNote.position.set(-7.1, FLOOR_2_Y + 0.93, -2.14);
  mbMedNote.rotation.y = 0.25;
  group.add(mbSuite.tub, mbSuite.vanity, mbSuite.toilet, mbLinen, mbMedBottle, mbMedNote);
  addBoxCollider(2, -5.25, 0.35, 1.32, 2.35, 'mbath_tub');
  addBoxCollider(2, -7.7, -2.4, 2.04, 1.0, 'mbath_vanity');
  addBoxCollider(2, -4.95, 2.15, 0.75, 0.65, 'mbath_toilet');
  addBoxCollider(2, -10.55, -2.45, 0.9, 0.84, 'mbath_linen');
  interactables.push({
    id: 'mbath_medicine_note',
    kind: 'note',
    label: 'Đơn Thuốc An Thần Của Vợ',
    subLabel: 'Kiểm tra lọ thuốc rỗng & đơn thuốc trên bồn rửa mặt',
    room: 'master_bath',
    floor: 2,
    position: new THREE.Vector3(-7.2, FLOOR_2_Y + 0.98, -2.1),
    radius: 2.35,
    mesh: mbMedNote,
    noteContent: {
      id: 'mbath_medicine_note',
      title: 'Đơn Thuốc Điều Trị Mất Ngủ & Sang Chấn',
      roomLabel: 'Phòng Tắm Riêng (Tầng 2)',
      category: 'manh_moi',
      dateTag: 'Hồ sơ kê toa cũ',
      body: [
        'Lọ thuốc an thần liều cao nằm lăn lóc bên cạnh chiếc cốc cạn nước, nhãn ghi rõ: “Dùng trước khi ngủ — Tuyệt đối không bỏ liều.”',
        'Trong đơn bác sĩ có khoanh tròn dòng chẩn đoán: “Rối loạn ám ảnh sau mất mát nghiêm trọng. Bệnh nhân thường xuyên nghe thấy tiếng khóc trẻ sơ sinh vào lúc nửa đêm và tin rằng người chồng vẫn còn sống trong ngôi nhà.”',
      ],
    },
  });

  // 4) Floor 2 Dressing Room (X: -18.0..-11.2, Z: -3.0..3.0) — doorways X: -15.35..-13.65 (N & S) kept 100% clear
  const dressRackN = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 2.15, 0.75)), mahoganyMat);
  dressRackN.position.set(-12.35, FLOOR_2_Y + 1.075, -2.45);
  const dressWeddingGown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.34, 1.4, 12)), porcelainMat);
  dressWeddingGown.position.set(-12.35, FLOOR_2_Y + 1.02, -2.45);
  const dressBench = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.48, 0.75)), velvetRedMat);
  dressBench.position.set(-12.2, FLOOR_2_Y + 0.24, 2.35);
  const dressMirrorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.85, 0.85)), brassMat);
  dressMirrorFrame.position.set(-17.2, FLOOR_2_Y + 0.95, 2.2);
  dressMirrorFrame.rotation.y = 0.45;
  group.add(dressRackN, dressWeddingGown, dressBench, dressMirrorFrame);
  addBoxCollider(2, -12.35, -2.45, 1.9, 0.82, 'dressing_rack_n');
  addBoxCollider(2, -12.2, 2.35, 1.25, 0.8, 'dressing_bench');
  addBoxCollider(2, -17.2, 2.2, 0.8, 0.8, 'dressing_mirror');

  // ==================== 6C. BATTERIES, CHAIN PUZZLE ITEMS & HALLUCINATION RIGS ====================
  const batteryBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.35, metalness: 0.72 })
  );
  const batteryCopperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd98a2b,
      roughness: 0.24,
      metalness: 0.85,
      emissive: 0x4b2806,
      emissiveIntensity: 0.35,
    })
  );
  const batteryRimMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 })
  );
  const buildBatteryMesh = (x: number, y: number, z: number, rotY = 0.4) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const cellA = new THREE.Group();
    cellA.position.set(-0.028, 0.022, 0);
    cellA.rotation.z = Math.PI / 2;
    const bodyA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10)), batteryBodyMat);
    const capA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0205, 0.0205, 0.032, 10)), batteryCopperMat);
    capA.position.y = 0.035;
    const nubA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8)), goldMat);
    nubA.position.y = 0.054;
    cellA.add(bodyA, capA, nubA);

    const cellB = cellA.clone();
    cellB.position.set(0.028, 0.022, 0.02);
    cellB.rotation.y = 0.35;

    const ring = new THREE.Mesh(track(new THREE.RingGeometry(0.065, 0.085, 16)), batteryRimMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.004;

    g.add(cellA, cellB, ring);
    group.add(g);
    return g;
  };

  const batteryPlacements: { id: string; room: RoomId; floor: 1 | 2 | 3; label: string; x: number; y: number; z: number }[] = [
    { id: 'battery_living', room: 'living', floor: 1, label: 'Pin Đèn Pin (Sảnh Khách)', x: 2.6, y: 0.865, z: 12.8 },
    { id: 'battery_pantry', room: 'pantry', floor: 1, label: 'Pin Đèn Pin (Kho Bếp)', x: -13.6, y: 0.955, z: -12.7 },
    { id: 'battery_library', room: 'library', floor: 1, label: 'Pin Đèn Pin (Thư Viện)', x: 14.8, y: 0.825, z: 4.45 },
    { id: 'battery_laundry', room: 'laundry', floor: 1, label: 'Pin Đèn Pin (Phòng Giặt)', x: 6.4, y: 0.865, z: -12.3 },
    { id: 'battery_dressing', room: 'dressing', floor: 2, label: 'Pin Đèn Pin (Phòng Thay Đồ)', x: -12.55, y: FLOOR_2_Y + 0.485, z: 2.35 },
    { id: 'battery_kids', room: 'kids', floor: 2, label: 'Pin Đèn Pin (Phòng Trẻ Em)', x: -6.0, y: FLOOR_2_Y + 0.655, z: -12.4 },
    { id: 'battery_attic', room: 'attic', floor: 3, label: 'Pin Đèn Pin (Gác Mái)', x: -11.4, y: ATTIC_Y + 0.755, z: -2.4 },
  ];
  for (const bp of batteryPlacements) {
    const bMesh = buildBatteryMesh(bp.x, bp.y, bp.z);
    interactables.push({
      id: bp.id,
      kind: 'battery',
      label: bp.label,
      subLabel: 'Nhặt cặp pin AA (+50% pin đèn pin)',
      room: bp.room,
      floor: bp.floor,
      position: new THREE.Vector3(bp.x, bp.y + 0.08, bp.z),
      radius: 2.3,
      mesh: bMesh,
      solved: false,
    });
  }

  // Torn Paper Scraps #2 (Dining Table) & #3 (Family Library) — Scrap #1 is under Living Vase
  const inkMarkMat = track(new THREE.MeshBasicMaterial({ color: 0x6b1218 }));
  const buildTornPaper = (x: number, y: number, z: number, rotY: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const sheet = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.012, 0.18)), paperMat);
    const tearStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.014, 0.14)), paperMat);
    tearStrip.position.set(0.11, 0.002, 0.01);
    tearStrip.rotation.y = 0.25;
    const ink = new THREE.Mesh(track(new THREE.PlaneGeometry(0.12, 0.05)), inkMarkMat);
    ink.rotation.x = -Math.PI / 2;
    ink.position.set(-0.02, 0.009, 0);
    g.add(sheet, tearStrip, ink);
    group.add(g);
    return g;
  };

  const tornPaperTea = buildTornPaper(-8.5, 0.845, -7.2, 0.35);
  interactables.push({
    id: 'torn_paper_tea',
    kind: 'torn_paper',
    label: 'Mảnh Giấy Xé Rách (#2)',
    subLabel: 'Mảnh giấy bị xé kẹp cạnh chân nến trên bàn ăn',
    room: 'dining',
    floor: 1,
    position: new THREE.Vector3(-8.5, 0.9, -7.2),
    radius: 2.6,
    mesh: tornPaperTea,
    metaIndex: 1,
    solved: false,
  });

  const tornPaperLibrary = buildTornPaper(14.8, 0.825, 5.85, -0.42);
  interactables.push({
    id: 'torn_paper_library',
    kind: 'torn_paper',
    label: 'Mảnh Giấy Xé Rách (#3)',
    subLabel: 'Mảnh giấy kẹp trên bàn thư viện gia đình',
    room: 'library',
    floor: 1,
    position: new THREE.Vector3(14.8, 0.88, 5.85),
    radius: 2.5,
    mesh: tornPaperLibrary,
    metaIndex: 2,
    solved: false,
  });

  // Kitchen Drawer Key inside Pantry (on wooden crate with visible white note card underneath)
  const kitchenKeyMesh = new THREE.Group();
  kitchenKeyMesh.position.set(-16.9, 0.625, -11.3);
  kitchenKeyMesh.rotation.y = 0.65;
  const kkPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.008, 0.18)), paperMat);
  kkPad.position.set(-0.02, 0.004, 0.01);
  const kkTag = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.014, 0.09)), paperMat);
  kkTag.position.set(-0.07, 0.012, 0.02);
  const kkBow = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.009, 6, 12)), goldMat);
  kkBow.rotation.x = Math.PI / 2;
  kkBow.position.set(0.02, 0.02, 0);
  const kkShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8)), goldMat);
  kkShaft.rotation.z = Math.PI / 2;
  kkShaft.position.set(0.095, 0.02, 0);
  const kkTooth = new THREE.Mesh(track(new THREE.BoxGeometry(0.026, 0.009, 0.026)), goldMat);
  kkTooth.position.set(0.135, 0.02, 0.014);
  kitchenKeyMesh.add(kkPad, kkTag, kkBow, kkShaft, kkTooth);
  group.add(kitchenKeyMesh);
  interactables.push({
    id: 'pantry_kitchen_key',
    kind: 'kitchen_key',
    label: 'Chìa Khóa Ngăn Bếp',
    subLabel: 'Chìa khóa đồng nhỏ đánh dấu “Tủ Bếp” nằm trên thùng gỗ',
    room: 'pantry',
    floor: 1,
    position: new THREE.Vector3(-16.9, 0.68, -11.3),
    radius: 2.5,
    mesh: kitchenKeyMesh,
    solved: false,
  });

  // Clock Story Newspaper / Blackout Record on Dining Room Sideboard
  const clockStoryGroup = new THREE.Group();
  clockStoryGroup.position.set(-8.5, 1.055, -12.8);
  const csPaper = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.018, 0.3)), paperMat);
  const csFold = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.022, 0.28)), paperMat);
  csFold.position.set(0.08, 0.01, 0.01);
  csFold.rotation.y = 0.15;
  const csWeight = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.045, 0.035, 10)), brassMat);
  csWeight.position.set(-0.12, 0.025, -0.06);
  clockStoryGroup.add(csPaper, csFold, csWeight);
  group.add(clockStoryGroup);
  interactables.push({
    id: 'dining_clock_story',
    kind: 'clock_story_note',
    label: 'Bản Tin Đêm Mất Điện',
    subLabel: 'Tờ báo cũ & giấy ghi chép về thời khắc chiếc đồng hồ ngừng chạy',
    room: 'dining',
    floor: 1,
    position: new THREE.Vector3(-8.5, 1.12, -12.8),
    radius: 2.5,
    mesh: csPaper,
    noteContent: {
      id: 'dining_clock_story',
      title: 'Bản Tin & Giấy Nhớ Đêm Mưa Bão',
      roomLabel: 'Phòng Ăn (Tầng 1)',
      category: 'manh_moi',
      dateTag: 'Đêm bão — 00:00',
      body: [
        'Báo địa phương cắt rời: “Trận bão lớn khiến toàn bộ khu phố mất điện đúng thời khắc nửa đêm (12 giờ 00 phút). Cũng ngay giờ khắc đó, một vụ va chạm kinh hoàng xảy ra ở khúc cua cuối đường.”',
        'Chữ viết tay của vợ ở mép giấy: “Chiếc đồng hồ quả lắc ngoài hành lang cũng dừng kim ngay đúng lúc anh gọi điện về lần cuối — 12 giờ đúng. Từ đêm ấy, thời gian trong ngôi nhà này không bao giờ nhúc nhích nữa.”',
      ],
    },
  });

  // Music Box Key in Floor 2 Dressing Room (on velvet bench)
  const musicBoxKeyMesh = new THREE.Group();
  musicBoxKeyMesh.position.set(-11.88, FLOOR_2_Y + 0.485, 2.35);
  const mbCushion = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.028, 0.18)), paperMat);
  const mbKeyBow = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.008, 6, 12)), goldMat);
  mbKeyBow.rotation.x = Math.PI / 2;
  mbKeyBow.position.set(-0.04, 0.024, 0);
  const mbKeyStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 8)), goldMat);
  mbKeyStem.rotation.z = Math.PI / 2;
  mbKeyStem.position.set(0.02, 0.024, 0);
  const mbKeyTeeth = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.008, 0.022)), goldMat);
  mbKeyTeeth.position.set(0.065, 0.024, 0.012);
  musicBoxKeyMesh.add(mbCushion, mbKeyBow, mbKeyStem, mbKeyTeeth);
  group.add(musicBoxKeyMesh);
  interactables.push({
    id: 'dressing_musicbox_key',
    kind: 'musicbox_key_pickup',
    label: 'Chìa Khóa Hộp Nhạc',
    subLabel: 'Chiếc chìa khóa nhỏ đặt trên ghế băng trong phòng thay đồ',
    room: 'dressing',
    floor: 2,
    position: new THREE.Vector3(-11.88, FLOOR_2_Y + 0.56, 2.35),
    radius: 2.4,
    mesh: musicBoxKeyMesh,
    solved: false,
  });

  // Family Move-In Ledger Note (Floor 1 Family Library — links 11/07/2008 true code)
  const archLedgerGroup = new THREE.Group();
  archLedgerGroup.position.set(15.2, 0.825, 5.1);
  const alCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.032, 0.46)), mahoganyMat);
  const alPage = new THREE.Mesh(track(new THREE.BoxGeometry(0.33, 0.036, 0.42)), paperMat);
  const alRibbon = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.038, 0.48)), velvetRedMat);
  alRibbon.position.x = 0.08;
  archLedgerGroup.add(alCover, alPage, alRibbon);
  group.add(archLedgerGroup);
  interactables.push({
    id: 'gallery_movein_ledger',
    kind: 'note',
    label: 'Sổ Lưu Niệm Ngày Chuyển Nhà',
    subLabel: 'Cuốn sổ bìa da mở sẵn trên bàn thư viện gia đình',
    room: 'library',
    floor: 1,
    position: new THREE.Vector3(15.2, 0.9, 5.1),
    radius: 2.4,
    mesh: alCover,
    noteContent: {
      id: 'gallery_movein_ledger',
      title: 'Sổ Lưu Niệm Gia Đình',
      roomLabel: 'Thư Viện Gia Đình (Tầng 1)',
      category: 'nhat_ky',
      dateTag: '11/07/2008',
      body: [
        'Trang đầu tiên được viết bằng nét mực nắn nót: “Ngày 11 tháng 07 năm 2008 (11 - 07 - 2008) — Ngày đầu tiên hai vợ chồng cầm chìa khóa bước qua cánh cửa ngôi nhà này.”',
        'Dưới bức vẽ chì ngôi nhà có dòng ghi chú nhỏ: “Nếu một ngày anh lỡ quên mất con đường quay về sự thật sau bức chân dung ở sảnh, hãy nhớ lại cột mốc đầu tiên của chúng ta: 11 - 07 - 2008.”',
      ],
    },
  });

  // Dynamic Dropped Items Container
  const dynamicDropsGroup = new THREE.Group();
  group.add(dynamicDropsGroup);

  // Dynamic Hallucination #1: Pitch-black shadow child with crimson eyes (moves to corridors/doorways)
  const childApparitionGroup = new THREE.Group();
  childApparitionGroup.visible = false;
  const caLegL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.048, 0.22, 10)), shadowMat);
  caLegL.position.set(-0.065, 0.11, 0);
  const caLegR = caLegL.clone();
  caLegR.position.x = 0.065;
  const caHips = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 14, 14)), shadowMat);
  caHips.scale.set(1.08, 0.85, 0.95);
  caHips.position.y = 0.27;
  const caTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.135, 0.24, 12)), shadowMat);
  caTorso.position.y = 0.41;
  const caArmL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.03, 0.22, 8)), shadowMat);
  caArmL.position.set(-0.15, 0.42, 0.04);
  caArmL.rotation.set(-0.35, 0, 0.28);
  const caArmR = caArmL.clone();
  caArmR.position.x = 0.15;
  caArmR.rotation.z = -0.28;
  const caHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.138, 16, 16)), shadowMat);
  caHead.position.y = 0.62;
  const caEyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.017, 8, 8)), ksEyeMat);
  caEyeL.position.set(-0.045, 0.635, 0.125);
  const caEyeR = caEyeL.clone();
  caEyeR.position.x = 0.045;
  const childApparitionLight = new THREE.PointLight(0xff1414, 0.8, 2.8, 2.0);
  childApparitionLight.position.set(0, 0.64, 0.26);
  childApparitionGroup.add(caLegL, caLegR, caHips, caTorso, caArmL, caArmR, caHead, caEyeL, caEyeR, childApparitionLight);
  group.add(childApparitionGroup);

  // Dynamic Hallucination #2: Ghostly Phantom Wife Mirage (translucent silhouette)
  const phantomWifeGroup = new THREE.Group();
  phantomWifeGroup.visible = false;
  const phantomMat = track(
    new THREE.MeshBasicMaterial({ color: 0x18151a, transparent: true, opacity: 0.72 })
  );
  const pwDressMat = track(
    new THREE.MeshBasicMaterial({ color: 0x9b9398, transparent: true, opacity: 0.38 })
  );
  const pwSkirt = new THREE.Mesh(track(new THREE.ConeGeometry(0.36, 1.08, 12)), pwDressMat);
  pwSkirt.position.y = 0.54;
  const pwTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.12, 0.48, 10)), phantomMat);
  pwTorso.position.y = 1.24;
  const pwHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 12, 12)), phantomMat);
  pwHead.position.y = 1.62;
  const pwHair = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.44, 0.22)), phantomMat);
  pwHair.position.set(0, 1.48, -0.05);
  const pwEyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.015, 6, 6)), ksEyeMat);
  pwEyeL.position.set(-0.04, 1.63, 0.11);
  const pwEyeR = pwEyeL.clone();
  pwEyeR.position.x = 0.04;
  phantomWifeGroup.add(pwSkirt, pwTorso, pwHead, pwHair, pwEyeL, pwEyeR);
  group.add(phantomWifeGroup);

  // ==================== 7. ATTIC (Y = 8.0, 28m x 19m) — Empty Horror Event #3 ====================
  const suitcase1 = buildLeatherSuitcase(furnPalette, false);
  suitcase1.position.set(-6.2, ATTIC_Y, -2.6);
  const suitcase2 = buildLeatherSuitcase(furnPalette, true);
  suitcase2.position.set(-6.15, ATTIC_Y + 0.38, -2.55);
  suitcase2.rotation.y = 0.25;
  // Slatted Wooden Shipping Crate with corner battens & draped dusty sheet (top exact at ATTIC_Y + 0.95)
  const dustyCrate = new THREE.Group();
  dustyCrate.position.set(5.8, ATTIC_Y, -2.2);
  const dcCore = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.88, 1.12)), darkWoodMat);
  dcCore.position.y = 0.44;
  const dcClothTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.32, 0.07, 1.22)), fabricLinenMat);
  dcClothTop.position.y = 0.915;
  dustyCrate.add(dcCore, dcClothTop);
  for (const sx of [-0.6, 0.6]) {
    for (const sz of [-0.55, 0.55]) {
      const batten = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.92, 0.08)), mahoganyMat);
      batten.position.set(sx, 0.46, sz);
      dustyCrate.add(batten);
    }
  }
  const dcDrape = new THREE.Mesh(track(new THREE.BoxGeometry(1.32, 0.48, 0.04)), fabricLinenMat);
  dcDrape.position.set(0, 0.68, 0.6);
  dustyCrate.add(dcDrape);

  const sheetChair = buildDrapedAtticChair(furnPalette);
  sheetChair.position.set(6.2, ATTIC_Y, 2.2);
  const atticShelfW = buildBookcaseWithBooks(furnPalette, sharedGeos);
  atticShelfW.position.set(-12.9, ATTIC_Y, 2.5);
  atticShelfW.rotation.y = Math.PI / 2;
  const atticShelfE = buildBookcaseWithBooks(furnPalette, sharedGeos);
  atticShelfE.position.set(12.9, ATTIC_Y, 2.5);
  atticShelfE.rotation.y = -Math.PI / 2;

  // Helper: Vintage Arched-Lid Steamer Trunk with brass brackets, straps & clasp
  const makeSteamerTrunk = (w: number, h: number, d: number, mainMat: THREE.Material): THREE.Group => {
    const tg = new THREE.Group();
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(w, h * 0.72, d)), mainMat);
    base.position.y = h * 0.36;
    const lid = new THREE.Mesh(track(new THREE.CylinderGeometry(d / 2, d / 2, w, 12, 1, false, 0, Math.PI)), mainMat);
    lid.rotation.z = Math.PI / 2;
    lid.scale.set(0.46, 1, 1);
    lid.position.y = h * 0.72;
    const clasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.16, 0.04)), brassMat);
    clasp.position.set(0, h * 0.66, d / 2 + 0.015);
    tg.add(base, lid, clasp);
    for (const sx of [-w * 0.32, w * 0.32]) {
      const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, h * 0.76, d + 0.04)), darkWoodMat);
      strap.position.set(sx, h * 0.38, 0);
      tg.add(strap);
    }
    for (const sx of [-1, 1]) {
      const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.06, 0.24)), brassMat);
      handle.position.set(sx * (w / 2 + 0.02), h * 0.46, 0);
      tg.add(handle);
    }
    return tg;
  };
  const atticTrunkW = makeSteamerTrunk(1.4, 0.75, 0.95, mahoganyMat);
  atticTrunkW.position.set(-11.4, ATTIC_Y, -2.4);
  const atticTrunkE = makeSteamerTrunk(1.3, 0.85, 0.9, darkWoodMat);
  atticTrunkE.position.set(11.4, ATTIC_Y, -2.6);

  // Vintage Tailor's Dress Form Mannequin (tripod base + brass pole + sculpted hourglass torso)
  const mannequinBase = new THREE.Group();
  mannequinBase.position.set(5.4, ATTIC_Y, 5.6);
  const mpCenter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.045, 0.72, 10)), darkWoodMat);
  mpCenter.position.y = 0.44;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.016, 0.42, 8)), darkWoodMat);
    leg.position.set(Math.cos(a) * 0.16, 0.15, Math.sin(a) * 0.16);
    leg.rotation.set(Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65);
    mannequinBase.add(leg);
  }
  const mpPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.018, 0.95, 8)), brassMat);
  mpPole.position.y = 1.05;
  mannequinBase.add(mpCenter, mpPole);
  const torsoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.15, 0.02),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.12, 0.28),
    new THREE.Vector2(0.17, 0.44),
    new THREE.Vector2(0.19, 0.56),
    new THREE.Vector2(0.08, 0.68),
    new THREE.Vector2(0.055, 0.74),
    new THREE.Vector2(0.0, 0.74),
  ];
  const mannequinTorso = new THREE.Mesh(track(new THREE.LatheGeometry(torsoPts, 16)), fabricLinenMat);
  mannequinTorso.position.set(5.4, ATTIC_Y + 0.86, 5.6);
  const mpFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 10, 10)), mahoganyMat);
  mpFinial.position.set(5.4, ATTIC_Y + 1.64, 5.6);
  group.add(suitcase1, suitcase2, dustyCrate, sheetChair, atticShelfW, atticShelfE, atticTrunkW, atticTrunkE, mannequinBase, mannequinTorso, mpFinial);
  addBoxCollider(3, -6.2, -2.6, 0.96, 0.64, 'attic_suitcases');
  addBoxCollider(3, 5.8, -2.2, 1.35, 1.25, 'attic_crate');
  addBoxCollider(3, 6.2, 2.2, 0.98, 0.98, 'attic_sheet_chair');
  addBoxCollider(3, -12.9, 2.5, 0.62, 1.92, 'attic_shelf_w');
  addBoxCollider(3, 12.9, 2.5, 0.62, 1.92, 'attic_shelf_e');
  addBoxCollider(3, -11.4, -2.4, 1.46, 1.0, 'attic_trunk_w');
  addBoxCollider(3, 11.4, -2.6, 1.36, 0.95, 'attic_trunk_e');
  addBoxCollider(3, 5.4, 5.6, 0.6, 0.6, 'attic_mannequin');
  interactables.push({
    id: 'attic_suitcase_item',
    kind: 'attic_suitcase',
    label: 'Những Chiếc Vali Cũ Phủ Bụi',
    subLabel: 'Kiểm tra đồ đạc bỏ hoang trên gác mái',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(-6.2, ATTIC_Y + 0.45, -2.6),
    radius: 2.5,
    mesh: suitcase1,
  });

  // Attic Hiding Spot #1: Behind stacked wooden crates (South-West Attic corner)
  const atticHideCrateGroup = new THREE.Group();
  atticHideCrateGroup.position.set(-12.2, ATTIC_Y, 10.6);
  const ahCrateN = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 1.35, 0.65)), darkWoodMat);
  ahCrateN.position.set(0, 0.675, -0.95);
  const ahCrateTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.78, 0.65)), mahoganyMat);
  ahCrateTop.position.set(-0.2, 1.74, -0.95);
  const ahCrateE = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 1.28, 1.45)), darkWoodMat);
  ahCrateE.position.set(0.68, 0.64, -0.15);
  atticHideCrateGroup.add(ahCrateN, ahCrateTop, ahCrateE);
  group.add(atticHideCrateGroup);
  addBoxCollider(3, -12.2, 9.65, 1.75, 0.7, 'attic_hide_crate_n');
  addBoxCollider(3, -11.52, 10.66, 0.65, 1.26, 'attic_hide_crate_e');
  interactables.push({
    id: 'hide_attic_crates',
    kind: 'wardrobe',
    label: 'Sau Đống Thùng Gỗ Gác Mái (Ẩn Nấp)',
    subLabel: 'Ngồi thụp xuống sau đống thùng gỗ lớn',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(-11.0, ATTIC_Y + 0.85, 11.1),
    radius: 2.6,
    mesh: ahCrateE,
    hideInsidePos: new THREE.Vector3(-12.45, ATTIC_Y + 0.96, 10.65),
    hideExitPos: new THREE.Vector3(-10.45, ATTIC_Y + 1.65, 10.65),
    hideLookYaw: -Math.PI / 2,
    hideEyeY: 0.96,
    hideActiveLabel: 'Đang nấp sau đống thùng gỗ',
    hideSound: 'curtain',
  });

  // Attic Hiding Spot #2: Behind heavy dust dropcloth alcove (South-East Attic corner)
  const atticDropclothGroup = new THREE.Group();
  atticDropclothGroup.position.set(12.2, ATTIC_Y, 10.6);
  const adFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.25, 0.14)), darkWoodMat);
  adFrame.position.set(0, 1.125, -0.82);
  const adClothN = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 2.2, 0.16)), fabricLinenMat);
  adClothN.position.set(0, 1.1, -0.74);
  const adClothSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.2, 1.65)), fabricLinenMat);
  adClothSide.position.set(-0.68, 1.1, 0);
  const adClothTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 1.75)), fabricLinenMat);
  adClothTop.position.set(0, 2.22, 0);
  atticDropclothGroup.add(adFrame, adClothN, adClothSide, adClothTop);
  group.add(atticDropclothGroup);
  addBoxCollider(3, 12.2, 9.8, 1.55, 0.25, 'attic_dropcloth_n');
  interactables.push({
    id: 'hide_attic_dropcloth',
    kind: 'wardrobe',
    label: 'Sau Tấm Vải Phủ Bụi (Ẩn Nấp)',
    subLabel: 'Chui vào sau tấm vải phủ đồ nội thất cũ',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(11.0, ATTIC_Y + 1.15, 10.9),
    radius: 2.6,
    mesh: adClothSide,
    hideInsidePos: new THREE.Vector3(12.45, ATTIC_Y + 1.42, 10.65),
    hideExitPos: new THREE.Vector3(10.45, ATTIC_Y + 1.65, 10.65),
    hideLookYaw: Math.PI / 2,
    hideEyeY: 1.42,
    hideActiveLabel: 'Đang trốn sau tấm vải phủ bụi',
    hideSound: 'curtain',
  });

  const atticWin = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.8, 1.75)),
    track(new THREE.MeshBasicMaterial({ color: 0x3b4d63 }))
  );
  atticWin.position.set(0, ATTIC_Y + 1.85, -6.32);
  group.add(atticWin);

  // Attic Shotgun Piece #2 Puzzle: 5 Cardboard Cartons, Old Diary & Shotgun Assembly Workbench
  const cardboardMat = track(new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.88, metalness: 0.02 }));
  const tapeMat = track(new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.65 }));
  const cartonLayout: [number, number, number, number, number][] = [
    [-3.9, 1.4, 0.82, 0.68, 0.82],
    [2.9, 1.6, 0.9, 0.72, 0.85],
    [-3.6, -3.1, 0.88, 0.74, 0.88], // Index 2: The Locked Real Carton!
    [3.6, -3.5, 0.78, 0.62, 0.78],
    [2.4, 5.1, 0.86, 0.68, 0.8],
  ];
  cartonLayout.forEach(([cx, cz, cw, ch, cd], idx) => {
    const cGroup = new THREE.Group();
    cGroup.position.set(cx, ATTIC_Y + ch / 2, cz);
    cGroup.rotation.y = (idx - 2) * 0.16;
    const cBox = new THREE.Mesh(track(new THREE.BoxGeometry(cw, ch, cd)), cardboardMat);
    const cTape = new THREE.Mesh(track(new THREE.BoxGeometry(cw + 0.01, 0.03, 0.12)), tapeMat);
    cTape.position.y = ch / 2 + 0.005;
    cGroup.add(cBox, cTape);
    if (idx === 2) {
      const cLock = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.16, 0.06)), brassMat);
      cLock.position.set(0, 0.05, cd / 2 + 0.02);
      cGroup.add(cLock);
    }
    group.add(cGroup);
    addBoxCollider(3, cx, cz, cw + 0.08, cd + 0.08, `attic_carton_col_${idx}`);
    interactables.push({
      id: `attic_carton_${idx}`,
      kind: 'attic_carton',
      label: idx === 2 ? 'Thùng Carton Có Ổ Khóa Số' : `Thùng Carton Cũ #${idx + 1}`,
      subLabel: 'Kiểm tra bên trong thùng carton',
      room: 'attic',
      floor: 3,
      position: new THREE.Vector3(cx, ATTIC_Y + ch * 0.7, cz),
      radius: 2.35,
      mesh: cBox,
      metaIndex: idx,
      solved: false,
    });
  });

  // Old Attic Diary on top of dustyCrate (5.8, ATTIC_Y + 0.95, -2.2)
  const atticDiaryGroup = new THREE.Group();
  atticDiaryGroup.position.set(5.8, ATTIC_Y + 0.975, -2.2);
  atticDiaryGroup.rotation.y = -0.24;
  const adCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.045, 0.42)), velvetRedMat);
  const adPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.29, 0.035, 0.39)), paperMat);
  adPages.position.x = 0.01;
  atticDiaryGroup.add(adCover, adPages);
  group.add(atticDiaryGroup);
  interactables.push({
    id: 'attic_diary',
    kind: 'attic_diary',
    label: 'Cuốn Nhật Ký Cũ Trên Gác Mái',
    subLabel: 'Đọc trang nhật ký ghi lại ngày hạnh phúc nhất',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(5.8, ATTIC_Y + 1.0, -2.2),
    radius: 2.4,
    mesh: adCover,
  });

  // Attic Shotgun Assembly Workbench (0, ATTIC_Y, -4.7)
  const wbGroup = new THREE.Group();
  wbGroup.position.set(0, ATTIC_Y, -4.7);
  const wbTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.1, 1.05)), darkWoodMat);
  wbTop.position.y = 0.88;
  wbGroup.add(wbTop);
  for (const [lx, lz] of [
    [-1.08, -0.44],
    [1.08, -0.44],
    [-1.08, 0.44],
    [1.08, 0.44],
  ]) {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.88, 0.1)), darkWoodMat);
    leg.position.set(lx, 0.44, lz);
    wbGroup.add(leg);
  }
  const wbLampPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.035, 0.56, 8)), metalDarkMat);
  wbLampPost.position.set(-0.98, 1.18, -0.32);
  const wbLampMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3f2e1d, emissive: 0xd97706, emissiveIntensity: 0.45 })
  );
  powerEmissiveMats.push({ mat: wbLampMat, onIntensity: 0.45 });
  const wbLampShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.15, 0.16, 12)), wbLampMat);
  wbLampShade.position.set(-0.9, 1.44, -0.25);
  const wbLight = new THREE.PointLight(0xffcb80, 1.35, 6.5, 1.6);
  wbLight.position.set(-0.7, 1.32, -0.1);
  powerLights.push({ light: wbLight, baseIntensity: 1.35 });
  wbGroup.add(wbLampPost, wbLampShade, wbLight);

  // 4 separate visible piece meshes placed onto workbench during assembly
  const slotBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.028, 0.68, 10)), metalDarkMat);
  slotBarrel.rotation.z = Math.PI / 2;
  slotBarrel.position.set(-0.35, 0.96, -0.15);
  slotBarrel.visible = false;

  const slotReceiver = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.09, 0.09)), metalDarkMat);
  slotReceiver.position.set(0.18, 0.96, -0.15);
  slotReceiver.visible = false;

  const slotStock = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.11, 0.075)), mahoganyMat);
  slotStock.position.set(0.62, 0.96, -0.15);
  slotStock.visible = false;

  const slotPump = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.28, 10)), mahoganyMat);
  slotPump.rotation.z = Math.PI / 2;
  slotPump.position.set(-0.22, 0.96, 0.12);
  slotPump.visible = false;

  const workbenchSlotMeshes: THREE.Object3D[] = [slotBarrel, slotReceiver, slotStock, slotPump];

  const workbenchAssembledShotgun = new THREE.Group();
  workbenchAssembledShotgun.position.set(0, 0.97, 0.05);
  workbenchAssembledShotgun.visible = false;
  const wbGunBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.028, 0.72, 10)), metalDarkMat);
  wbGunBarrel.rotation.z = Math.PI / 2;
  wbGunBarrel.position.set(-0.28, 0.03, 0);
  const wbGunTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8)), metalDarkMat);
  wbGunTube.rotation.z = Math.PI / 2;
  wbGunTube.position.set(-0.2, -0.02, 0);
  const wbGunPump = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10)), mahoganyMat);
  wbGunPump.rotation.z = Math.PI / 2;
  wbGunPump.position.set(-0.22, -0.02, 0);
  const wbGunRecv = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.095, 0.075)), metalDarkMat);
  wbGunRecv.position.set(0.18, 0.01, 0);
  const wbGunStock = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.115, 0.07)), mahoganyMat);
  wbGunStock.position.set(0.52, -0.02, 0);
  wbGunStock.rotation.z = 0.09;
  workbenchAssembledShotgun.add(wbGunBarrel, wbGunTube, wbGunPump, wbGunRecv, wbGunStock);

  const workbenchShellMesh = new THREE.Group();
  workbenchShellMesh.position.set(0.86, 0.96, 0.22);
  workbenchShellMesh.visible = false;
  const shellRed = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.022, 0.08, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }))
  );
  shellRed.rotation.z = Math.PI / 2;
  const shellBrass = new THREE.Mesh(track(new THREE.CylinderGeometry(0.023, 0.023, 0.024, 10)), brassMat);
  shellBrass.rotation.z = Math.PI / 2;
  shellBrass.position.x = 0.04;
  workbenchShellMesh.add(shellRed, shellBrass);

  wbGroup.add(
    slotBarrel,
    slotReceiver,
    slotStock,
    slotPump,
    workbenchAssembledShotgun,
    workbenchShellMesh
  );
  group.add(wbGroup);
  addBoxCollider(3, 0, -4.7, 2.5, 1.15, 'attic_workbench_col');
  interactables.push({
    id: 'attic_workbench',
    kind: 'attic_workbench',
    label: 'Bàn Lắp Ráp Trên Gác Mái',
    subLabel: 'Lắp ráp 4 mảnh shotgun để tự vệ',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(0, ATTIC_Y + 0.95, -4.2),
    radius: 2.6,
    mesh: wbTop,
    solved: false,
  });

  // Locked Chained Iron Cabinet on Attic North Wall (X = 4.8, Z = -6.18, facing South +Z)
  const atticCabGroup = new THREE.Group();
  atticCabGroup.position.set(4.8, ATTIC_Y, -6.18);
  const cabIronMat = track(new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.56, metalness: 0.76 }));
  const cabTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.45, metalness: 0.85 }));
  const chainMat = track(new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.42, metalness: 0.88 }));

  const aCabBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 2.18, 0.08)), cabIronMat);
  aCabBack.position.set(0, 1.09, -0.32);
  const aCabSideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.18, 0.68)), cabIronMat);
  aCabSideL.position.set(-0.74, 1.09, 0);
  const aCabSideR = aCabSideL.clone();
  aCabSideR.position.x = 0.74;
  const aCabTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.1, 0.76)), cabTrimMat);
  aCabTop.position.set(0, 2.19, 0.02);
  const aCabBot = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.12, 0.72)), cabTrimMat);
  aCabBot.position.set(0, 0.06, 0);
  const aCabShelfMid = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.06, 0.58)), darkWoodMat);
  aCabShelfMid.position.set(0, 1.06, -0.02);
  const aCabShelfTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.06, 0.58)), darkWoodMat);
  aCabShelfTop.position.set(0, 1.62, -0.02);
  atticCabGroup.add(aCabBack, aCabSideL, aCabSideR, aCabTop, aCabBot, aCabShelfMid, aCabShelfTop);

  // Double hinged doors
  const atticCabDoorL = new THREE.Group();
  atticCabDoorL.position.set(-0.71, 1.09, 0.32);
  const cDoorMeshL = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 2.04, 0.06)), cabIronMat);
  cDoorMeshL.position.set(0.35, 0, 0);
  const cDoorPanelL = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 1.62, 0.025)), cabTrimMat);
  cDoorPanelL.position.set(0.35, 0, 0.032);
  const cHandleL = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.18, 0.055)), brassMat);
  cHandleL.position.set(0.62, 0.02, 0.055);
  atticCabDoorL.add(cDoorMeshL, cDoorPanelL, cHandleL);

  const atticCabDoorR = new THREE.Group();
  atticCabDoorR.position.set(0.71, 1.09, 0.32);
  const cDoorMeshR = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 2.04, 0.06)), cabIronMat);
  cDoorMeshR.position.set(-0.35, 0, 0);
  const cDoorPanelR = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 1.62, 0.025)), cabTrimMat);
  cDoorPanelR.position.set(-0.35, 0, 0.032);
  const cHandleR = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.18, 0.055)), brassMat);
  cHandleR.position.set(-0.62, 0.02, 0.055);
  atticCabDoorR.add(cDoorMeshR, cDoorPanelR, cHandleR);

  // Heavy crossed steel chain & padlock sealing both doors
  const atticCabChainGroup = new THREE.Group();
  atticCabChainGroup.position.set(0, 1.1, 0.39);
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    const link1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.011, 6, 10)), chainMat);
    link1.position.set(t * 0.92, t * 0.55, 0.01);
    link1.rotation.y = (i % 2) * (Math.PI / 2);
    const link2 = link1.clone();
    link2.position.y = -t * 0.55;
    atticCabChainGroup.add(link1, link2);
  }
  const lockBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.17, 0.065)), brassMat);
  lockBody.position.set(0, -0.02, 0.045);
  const lockShackle = new THREE.Mesh(track(new THREE.TorusGeometry(0.048, 0.014, 6, 12, Math.PI)), chainMat);
  lockShackle.position.set(0, 0.065, 0.045);
  atticCabChainGroup.add(lockBody, lockShackle);

  // Inside Cabinet: Stun Gun (2 uses) on left of middle shelf
  const atticStunGunMesh = new THREE.Group();
  atticStunGunMesh.position.set(-0.34, 1.14, -0.02);
  const sgBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.09, 0.065)), cabTrimMat);
  const sgGrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.13, 0.058)), track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55 })));
  sgGrip.position.set(-0.08, -0.06, 0);
  sgGrip.rotation.z = 0.22;
  const sgProngMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const sgProngL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.075, 6)), sgProngMat);
  sgProngL.rotation.z = Math.PI / 2;
  sgProngL.position.set(0.15, 0.022, 0.018);
  const sgProngR = sgProngL.clone();
  sgProngR.position.z = -0.018;
  const sgCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.028, 0.072)), sgProngMat);
  sgCore.position.set(0.03, 0.015, 0);
  const sgGlow = new THREE.PointLight(0x38bdf8, 0.72, 2.2, 1.8);
  sgGlow.position.set(0.1, 0.14, 0.18);
  clueDimLights.push({ light: sgGlow, baseIntensity: 0.72 });
  atticStunGunMesh.add(sgBody, sgGrip, sgProngL, sgProngR, sgCore, sgGlow);

  // Inside Cabinet: 2 Tranquilizer Darts (1 use each) on right of middle shelf
  const makeDartMesh = (xPos: number) => {
    const dg = new THREE.Group();
    dg.position.set(xPos, 1.13, 0.04);
    dg.rotation.y = 0.25;
    const dVial = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 }))
    );
    dVial.rotation.z = Math.PI / 2;
    const dTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.012, 0.09, 8)), chainMat);
    dTip.rotation.z = -Math.PI / 2;
    dTip.position.x = 0.14;
    const dFin = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.034, 0.075, 6)),
      track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }))
    );
    dFin.rotation.z = Math.PI / 2;
    dFin.position.x = -0.125;
    dg.add(dVial, dTip, dFin);
    return dg;
  };
  const atticTranqDart0 = makeDartMesh(0.22);
  const atticTranqDart1 = makeDartMesh(0.46);
  const atticTranqDartMeshes: [THREE.Group, THREE.Group] = [atticTranqDart0, atticTranqDart1];

  // Subtle warm top glow above the locked attic cabinet so player spots it clearly
  const atticCabGlow = new THREE.PointLight(0x93c5fd, 0.55, 3.8, 1.8);
  atticCabGlow.position.set(0, 1.4, 0.72);
  clueDimLights.push({ light: atticCabGlow, baseIntensity: 0.55 });
  atticCabGroup.add(
    atticCabDoorL,
    atticCabDoorR,
    atticCabChainGroup,
    atticStunGunMesh,
    atticTranqDart0,
    atticTranqDart1,
    atticCabGlow
  );
  group.add(atticCabGroup);
  addBoxCollider(3, 4.8, -6.18, 1.66, 0.76, 'attic_locked_cab_col');
  interactables.push({
    id: 'attic_locked_cab',
    kind: 'attic_locked_cab',
    label: 'Tủ Sắt Khóa Xích Kín',
    subLabel: 'Bị khóa chặt bằng xích sắt dày — cần Kềm Cắt Sắt để mở',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(4.8, ATTIC_Y + 1.12, -5.72),
    radius: 2.55,
    mesh: lockBody,
    isLocked: true,
    isOpen: false,
  });
  interactables.push({
    id: 'attic_stun_gun',
    kind: 'stun_gun_pickup',
    label: 'Súng Bắn Điện (2 lần dùng)',
    subLabel: 'Vũ khí tự vệ cao áp — làm người vợ tê liệt tạm thời',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(4.46, ATTIC_Y + 1.18, -6.18),
    radius: 2.35,
    mesh: atticStunGunMesh,
    solved: false,
  });
  interactables.push({
    id: 'attic_tranq_dart_0',
    kind: 'tranq_dart_pickup',
    label: 'Phi Tiêu Thuốc Mê #1',
    subLabel: 'Dùng 1 lần — khiến người vợ ngã bất động tạm thời',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(5.02, ATTIC_Y + 1.18, -6.12),
    radius: 2.35,
    mesh: atticTranqDart0,
    metaIndex: 0,
    solved: false,
  });
  interactables.push({
    id: 'attic_tranq_dart_1',
    kind: 'tranq_dart_pickup',
    label: 'Phi Tiêu Thuốc Mê #2',
    subLabel: 'Dùng 1 lần — khiến người vợ ngã bất động tạm thời',
    room: 'attic',
    floor: 3,
    position: new THREE.Vector3(5.26, ATTIC_Y + 1.18, -6.12),
    radius: 2.35,
    mesh: atticTranqDart1,
    metaIndex: 1,
    solved: false,
  });

  const atticShadow = new THREE.Group();
  atticShadow.position.set(-2.0, ATTIC_Y + 1.65, -6.18);
  atticShadow.visible = false;
  const shMat = track(new THREE.MeshBasicMaterial({ color: 0x050507, transparent: true, opacity: 0.9 }));
  const shHead = new THREE.Mesh(track(new THREE.CircleGeometry(0.18, 12)), shMat);
  shHead.position.y = 0.52;
  const shBody = new THREE.Mesh(track(new THREE.PlaneGeometry(0.46, 0.9)), shMat);
  atticShadow.add(shHead, shBody);
  group.add(atticShadow);

  // ==================== 8. BAD ENDING 3D EPILOGUE RIG ====================
  const epilogueGroup = new THREE.Group();
  epilogueGroup.visible = false;
  epilogueGroup.position.set(0, 0, -34);

  const epiFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(7.2, 6.2)), floorMat);
  epiFloor.rotation.x = -Math.PI / 2;
  epiFloor.receiveShadow = true;
  const epiBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 3.4, 0.2)), wallMat);
  epiBackWall.position.set(0, 1.7, -1.2);
  const epiLeftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 3.4, 6.2)), wallMat);
  epiLeftWall.position.set(-3.5, 1.7, 1.8);
  const epiRightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 3.4, 6.2)), wallMat);
  epiRightWall.position.set(3.5, 1.7, 1.8);
  epilogueGroup.add(epiFloor, epiBackWall, epiLeftWall, epiRightWall);

  const epiSpot = new THREE.SpotLight(0xffe0c4, 6.2, 10, Math.PI / 3.1, 0.58, 1.15);
  epiSpot.position.set(0.2, 2.95, 1.65);
  epiSpot.target.position.set(0.15, 0.85, -0.45);
  epilogueGroup.add(epiSpot, epiSpot.target);

  const epiAmbientFill = new THREE.PointLight(0xffcda3, 0.9, 8, 1.5);
  epiAmbientFill.position.set(-0.3, 2.1, 1.4);
  epilogueGroup.add(epiAmbientFill);

  const epiTableTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.06, 0.68)), darkWoodMat);
  epiTableTop.position.set(-0.45, 0.72, -0.35);
  epilogueGroup.add(epiTableTop);
  for (const [lx, lz] of [
    [-0.95, -0.62],
    [0.05, -0.62],
    [-0.95, -0.08],
    [0.05, -0.08],
  ]) {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.72, 0.06)), darkWoodMat);
    leg.position.set(lx, 0.36, lz);
    epilogueGroup.add(leg);
  }

  const ring1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.048, 0.014, 10, 22)), goldMat);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.set(-0.5, 0.764, -0.3);
  const ring2 = ring1.clone();
  ring2.position.set(-0.37, 0.764, -0.32);
  epilogueGroup.add(ring1, ring2);

  const puddle = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.32, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, roughness: 0.1 }))
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(-0.55, 0.012, 0.42);
  epilogueGroup.add(puddle);

  const brokenBottleBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.062, 0.09, 10, 1, true)),
    track(new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.12, side: THREE.DoubleSide }))
  );
  brokenBottleBase.rotation.set(0.35, 0.4, Math.PI / 2.2);
  brokenBottleBase.position.set(-0.66, 0.045, 0.46);
  epilogueGroup.add(brokenBottleBase);

  for (let i = 0; i < 6; i++) {
    const shard = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.03, 0.075, 4)),
      track(new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.15 }))
    );
    shard.rotation.set(Math.PI / 2, i * 1.15, i * 0.65);
    shard.position.set(-0.52 + (i - 2.5) * 0.075, 0.025, 0.4 + ((i % 2) - 0.5) * 0.14);
    epilogueGroup.add(shard);
  }

  const epiWardrobe = new THREE.Group();
  epiWardrobe.position.set(1.15, 0, -0.58);
  epiWardrobe.rotation.y = -0.25;
  const ewBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 2.18, 0.08)), darkWoodMat);
  ewBack.position.set(0, 1.09, -0.34);
  const ewSideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.18, 0.72)), darkWoodMat);
  ewSideL.position.set(-0.55, 1.09, 0);
  const ewSideR = ewSideL.clone();
  ewSideR.position.x = 0.55;
  const ewTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.08, 0.72)), darkWoodMat);
  ewTop.position.set(0, 2.14, 0);
  const ewDoorL = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 2.02, 0.05)), trimWoodMat);
  ewDoorL.position.set(-0.74, 1.06, 0.56);
  ewDoorL.rotation.y = -1.15;
  const ewDoorR = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 2.02, 0.05)), trimWoodMat);
  ewDoorR.position.set(0.74, 1.06, 0.56);
  ewDoorR.rotation.y = 1.15;
  const ewRod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 1.0, 8)), brassMat);
  ewRod.rotation.z = Math.PI / 2;
  ewRod.position.set(0, 1.88, -0.02);

  const redDressMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9b0d16,
      emissive: 0x260204,
      emissiveIntensity: 0.35,
      roughness: 0.68,
    })
  );
  const hangerHook = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.025, 0.025)), goldMat);
  hangerHook.position.set(0, 1.8, -0.02);
  const hangBodice = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.12, 0.36, 12)), redDressMat);
  hangBodice.position.set(0, 1.58, -0.02);
  const hangSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.42, 0.98, 16)), redDressMat);
  hangSkirt.position.set(0, 0.92, -0.02);
  epiWardrobe.add(ewBack, ewSideL, ewSideR, ewTop, ewDoorL, ewDoorR, ewRod, hangerHook, hangBodice, hangSkirt);
  epilogueGroup.add(epiWardrobe);

  const epiFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 1.38, 0.08)), brassMat);
  epiFrame.position.set(-0.45, 1.72, -1.06);
  const epiCanvas = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.96, 1.2)),
    track(new THREE.MeshStandardMaterial({ map: newPortraitTex, roughness: 0.42 }))
  );
  epiCanvas.position.set(-0.45, 1.72, -1.01);
  epilogueGroup.add(epiFrame, epiCanvas);
  group.add(epilogueGroup);

  // ==================== 9. BASEMENT (Y = -3.8), LOCKED DOOR, STAIRS & 4 TRAGIC SECRETS ====================
  // Locked Heavy Cellar Door at Hallway North Wall (X: 1.5..3.1, Z = -13.5)
  const bDoorJambL = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 2.75, WALL_THICKNESS + 0.04)), trimWoodMat);
  bDoorJambL.position.set(1.48, 1.375, -13.5);
  const bDoorJambR = bDoorJambL.clone();
  bDoorJambR.position.x = 3.12;
  const bDoorHeader = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.12, WALL_THICKNESS + 0.05)), trimWoodMat);
  bDoorHeader.position.set(2.3, 2.71, -13.5);
  const bDoorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 1.09, WALL_THICKNESS)), wallMat);
  bDoorLintel.position.set(2.3, 3.255, -13.5);
  const bDoorCrown = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.18, WALL_THICKNESS + 0.05)), trimWoodMat);
  bDoorCrown.position.set(2.3, STORY_HEIGHT - 0.09, -13.5);
  group.add(bDoorJambL, bDoorJambR, bDoorHeader, bDoorLintel, bDoorCrown);

  const basementDoorPivot = new THREE.Group();
  basementDoorPivot.position.set(1.5, 0, -13.5);
  const bDoorLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 2.65, 0.14)), darkWoodMat);
  bDoorLeaf.position.set(0.8, 1.325, 0);
  const bDoorBand1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 0.17)), metalDarkMat);
  bDoorBand1.position.set(0.8, 0.55, 0);
  const bDoorBand2 = bDoorBand1.clone();
  bDoorBand2.position.y = 2.05;
  const bDoorHandle = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 8, 8)), brassMat);
  bDoorHandle.position.set(1.36, 1.05, 0.11);
  basementDoorPivot.add(bDoorLeaf, bDoorBand1, bDoorBand2, bDoorHandle);
  group.add(basementDoorPivot);
  addBoxCollider(1, 2.3, -13.5, 1.66, 0.36, 'basement_door_block');
  interactables.push({
    id: 'basement_door',
    kind: 'basement_door',
    label: 'Cửa Xuống Tầng Hầm',
    subLabel: 'Bị khóa chặt bằng ổ khóa sắt từ bên ngoài',
    room: 'hallway',
    floor: 1,
    position: new THREE.Vector3(2.3, 1.25, -13.35),
    radius: 2.5,
    mesh: bDoorLeaf,
  });

  // Basement Staircase (X: 1.4..3.2, Z: -13.5 at Y=0 -> Z: -19.5 at Y=-3.8)
  const bSteps = 16;
  const bStepRise = Math.abs(BASEMENT_Y) / bSteps;
  const bStepDepth = 6.0 / bSteps;
  for (let i = 0; i < bSteps; i++) {
    const step = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.76, bStepRise + 0.05, bStepDepth + 0.04)),
      concreteMat
    );
    step.position.set(2.3, -(i + 0.5) * bStepRise, -13.5 - (i + 0.5) * bStepDepth);
    group.add(step);
  }
  const bsWallL = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 7.6, 6.4)), concreteMat);
  bsWallL.position.set(1.38, -0.1, -16.6);
  const bsWallR = bsWallL.clone();
  bsWallR.position.x = 3.22;
  const bsRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.24, 7.4)), concreteMat);
  bsRoof.position.set(2.3, 1.2, -16.5);
  bsRoof.rotation.x = 0.54;
  group.add(bsWallL, bsWallR, bsRoof);

  // Main Basement Chamber (X: -6.0..6.0, Z: -28.0..-19.5, Y = BASEMENT_Y)
  const bFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(12.4, 8.8)), concreteMat);
  bFloor.rotation.x = -Math.PI / 2;
  bFloor.position.set(0, BASEMENT_Y, -23.75);
  bFloor.receiveShadow = true;
  const bCeil = new THREE.Mesh(track(new THREE.PlaneGeometry(12.4, 8.8)), concreteMat);
  bCeil.rotation.x = Math.PI / 2;
  bCeil.position.set(0, BASEMENT_Y + 3.7, -23.75);
  const bWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(12.4, 3.8, 0.3)), concreteMat);
  bWallBack.position.set(0, BASEMENT_Y + 1.9, -28.0);
  const bWallLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 3.8, 8.8)), concreteMat);
  bWallLeft.position.set(-6.0, BASEMENT_Y + 1.9, -23.75);
  const bWallRight = bWallLeft.clone();
  bWallRight.position.x = 6.0;
  const bWallFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 3.8, 0.3)), concreteMat);
  bWallFrontW.position.set(-2.3, BASEMENT_Y + 1.9, -19.5);
  const bWallFrontE = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 3.8, 0.3)), concreteMat);
  bWallFrontE.position.set(4.6, BASEMENT_Y + 1.9, -19.5);
  group.add(bFloor, bCeil, bWallBack, bWallLeft, bWallRight, bWallFrontW, bWallFrontE);

  // Swinging Dim Basement Light illuminating the 4 tragic secrets
  const basementLight = new THREE.PointLight(0xd9c298, 1.55, 14, 1.5);
  basementLight.position.set(-0.3, BASEMENT_Y + 3.05, -23.2);
  const bCord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.65, 6)), metalDarkMat);
  bCord.position.set(-0.3, BASEMENT_Y + 3.38, -23.2);
  const bBulbMat = trackBulbMat(track(new THREE.MeshBasicMaterial({ color: 0xf4dca8 })));
  const bBulb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.075, 10, 10)),
    bBulbMat
  );
  bBulb.position.set(-0.3, BASEMENT_Y + 3.04, -23.2);
  const bStairRimLight = new THREE.PointLight(0x883a3a, 1.15, 9, 1.6);
  bStairRimLight.position.set(2.3, 1.95, -12.85);
  powerLights.push({ light: bStairRimLight, baseIntensity: 1.15 });
  group.add(basementLight, bCord, bBulb, bStairRimLight);

  // Secret #1: Old Wooden Baby Crib (-1.95, BASEMENT_Y, -24.4)
  const cribGroup = new THREE.Group();
  cribGroup.position.set(-1.95, BASEMENT_Y, -24.4);
  cribGroup.rotation.y = 0.16;
  const cribMattress = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.14, 0.84)), fabricLinenMat);
  cribMattress.position.y = 0.42;
  const cribPillow = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.08, 0.28)), porcelainMat);
  cribPillow.position.set(-0.42, 0.51, 0);
  cribPillow.rotation.y = 0.2;
  const cribBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.07, 0.9)), darkWoodMat);
  cribBase.position.y = 0.34;
  cribGroup.add(cribMattress, cribPillow, cribBase);
  for (const [px, pz] of [
    [-0.7, -0.43],
    [0.7, -0.43],
    [-0.7, 0.43],
    [0.7, 0.43],
  ]) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.98, 0.07)), darkWoodMat);
    post.position.set(px, 0.49, pz);
    cribGroup.add(post);
  }
  for (const rz of [-0.43, 0.43]) {
    const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.06, 0.06)), darkWoodMat);
    topRail.position.set(0, 0.94, rz);
    cribGroup.add(topRail);
    for (let sx = -0.56; sx <= 0.58; sx += 0.16) {
      const slat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 6)), darkWoodMat);
      slat.position.set(sx, 0.64, rz);
      cribGroup.add(slat);
    }
  }
  for (const rx of [-0.7, 0.7]) {
    const sideRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 0.88)), darkWoodMat);
    sideRail.position.set(rx, 0.94, 0);
    cribGroup.add(sideRail);
    for (let sz = -0.3; sz <= 0.32; sz += 0.15) {
      const slat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 6)), darkWoodMat);
      slat.position.set(rx, 0.64, sz);
      cribGroup.add(slat);
    }
  }
  group.add(cribGroup);

  // Secret #2: Wooden Chair with Small Child's Dress Laid On It (0.65, BASEMENT_Y, -24.2)
  const bChair = makeChair();
  bChair.position.set(0.65, BASEMENT_Y, -24.2);
  bChair.rotation.y = -0.55;
  const childDressMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeadfd8, roughness: 0.85, metalness: 0.02 })
  );
  const childDressSkirt = new THREE.Mesh(track(new THREE.ConeGeometry(0.22, 0.42, 12)), childDressMat);
  childDressSkirt.position.set(0.02, 0.63, 0.04);
  childDressSkirt.rotation.x = 0.45;
  const childDressBodice = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.16, 0.08)), childDressMat);
  childDressBodice.position.set(-0.08, 0.82, 0);
  childDressBodice.rotation.set(0.2, 0, -0.3);
  const childSleeveL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.03, 0.14, 8)), childDressMat);
  childSleeveL.position.set(-0.08, 0.82, 0.15);
  childSleeveL.rotation.x = 0.6;
  const childSleeveR = childSleeveL.clone();
  childSleeveR.position.z = -0.15;
  childSleeveR.rotation.x = -0.6;
  bChair.add(childDressSkirt, childDressBodice, childSleeveL, childSleeveR);
  group.add(bChair);

  // Secret #3: Torn Wedding Photo on the Damp Floor (-0.45, BASEMENT_Y + 0.015, -22.55)
  const tornPhotoMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.64, 0.48)),
    track(new THREE.MeshStandardMaterial({ map: tornPhotoTex, roughness: 0.68 }))
  );
  tornPhotoMesh.rotation.x = -Math.PI / 2;
  tornPhotoMesh.rotation.z = 0.18;
  tornPhotoMesh.position.set(-0.45, BASEMENT_Y + 0.015, -22.55);
  group.add(tornPhotoMesh);

  // Secret #4: Old Crate + Hospital Miscarriage Notice Paper (0.6, BASEMENT_Y, -22.55)
  const bCrate = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.56, 0.72)), darkWoodMat);
  bCrate.position.set(0.6, BASEMENT_Y + 0.28, -22.55);
  bCrate.rotation.y = -0.18;
  const hospitalPaper = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, 0.52)),
    track(
      new THREE.MeshStandardMaterial({
        map: hospitalPaperTex,
        roughness: 0.72,
        emissive: 0x261d12,
        emissiveIntensity: 0.28,
      })
    )
  );
  hospitalPaper.rotation.x = -Math.PI / 2;
  hospitalPaper.rotation.z = -0.25;
  hospitalPaper.position.set(0.6, BASEMENT_Y + 0.566, -22.55);
  group.add(bCrate, hospitalPaper);

  // Final Frame Blood Pool on Basement Concrete Floor (revealed only after darkness scene)
  const basementBloodPool = new THREE.Group();
  basementBloodPool.visible = false;
  basementBloodPool.position.set(0.28, BASEMENT_Y + 0.013, -21.65);
  const bloodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4c0509,
      emissive: 0x1a0103,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.18,
    })
  );
  const bloodMain = new THREE.Mesh(track(new THREE.CircleGeometry(0.72, 22)), bloodMat);
  bloodMain.rotation.x = -Math.PI / 2;
  bloodMain.scale.set(1.28, 0.88, 1);
  const bloodLobeA = new THREE.Mesh(track(new THREE.CircleGeometry(0.36, 16)), bloodMat);
  bloodLobeA.rotation.x = -Math.PI / 2;
  bloodLobeA.position.set(-0.62, 0.001, -0.22);
  const bloodLobeB = new THREE.Mesh(track(new THREE.CircleGeometry(0.28, 14)), bloodMat);
  bloodLobeB.rotation.x = -Math.PI / 2;
  bloodLobeB.position.set(0.58, 0.001, 0.26);
  const bloodDrop = new THREE.Mesh(track(new THREE.CircleGeometry(0.11, 10)), bloodMat);
  bloodDrop.rotation.x = -Math.PI / 2;
  bloodDrop.position.set(0.95, 0.001, -0.18);
  basementBloodPool.add(bloodMain, bloodLobeA, bloodLobeB, bloodDrop);
  group.add(basementBloodPool);

  // ==================== 10. SIDE GARDEN, SHED, FRONT DRIVEWAY & ESCAPE CAR ====================
  const grassMat = track(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.96, metalness: 0.01 }));
  const gravelMat = track(new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.92, metalness: 0.04 }));
  const shedWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.85 }));

  // Side Garden Ground (X: -30.5..-18, Z: -13.5..13.5)
  const gardenGround = new THREE.Mesh(track(new THREE.PlaneGeometry(12.6, 27.6)), grassMat);
  gardenGround.rotation.x = -Math.PI / 2;
  gardenGround.position.set(-24.1, -0.01, 0);
  gardenGround.receiveShadow = true;
  group.add(gardenGround);

  // Front Yard Grass Flanks + Gravel Driveway (X: -20.5..20.5, Z: 13.5..34.0)
  const frontYardGrass = new THREE.Mesh(track(new THREE.PlaneGeometry(42.0, 21.0)), grassMat);
  frontYardGrass.rotation.x = -Math.PI / 2;
  frontYardGrass.position.set(0, -0.015, 24.0);
  frontYardGrass.receiveShadow = true;
  const driveway = new THREE.Mesh(track(new THREE.PlaneGeometry(7.6, 20.6)), gravelMat);
  driveway.rotation.x = -Math.PI / 2;
  driveway.position.set(-0.5, 0.005, 23.8);
  driveway.receiveShadow = true;
  const porchStep = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.16, 1.3)), concreteMat);
  porchStep.position.set(0, 0.06, 14.2);
  group.add(frontYardGrass, driveway, porchStep);

  // Exterior House Facade Trim, Siding, Pitched Roof, Porch & Lit 2nd-Floor Window
  const sidingMat = track(
    new THREE.MeshStandardMaterial({ map: sidingTex, roughness: 0.78, metalness: 0.06 })
  );
  const roofSlateMat = track(new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.85, metalness: 0.12 }));

  // Exterior South Facade sheathing (Z = 13.66, X: -18.18..18.18 leaving front doorway X: -1.15..1.15 open)
  const facadeSouthL = new THREE.Mesh(track(new THREE.BoxGeometry(17.05, 8.0, 0.08)), sidingMat);
  facadeSouthL.position.set(-9.655, 4.0, 13.66);
  facadeSouthL.receiveShadow = true;
  const facadeSouthR = new THREE.Mesh(track(new THREE.BoxGeometry(17.05, 8.0, 0.08)), sidingMat);
  facadeSouthR.position.set(9.655, 4.0, 13.66);
  facadeSouthR.receiveShadow = true;
  const facadeSouthTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 5.2, 0.08)), sidingMat);
  facadeSouthTop.position.set(0, 5.4, 13.66);
  // Side exterior sheathing (West X = -18.18 leaves open Veranda Doorway Z: 1.1..2.9 on Floor 1)
  const facadeWestS = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 8.0, 10.76)), sidingMat);
  facadeWestS.position.set(-18.18, 4.0, 8.28);
  const facadeWestN = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 8.0, 14.76)), sidingMat);
  facadeWestN.position.set(-18.18, 4.0, -6.28);
  const facadeWestVerandaTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 4.0, 2.0)), sidingMat);
  facadeWestVerandaTop.position.set(-18.18, 6.0, 2.0);
  const facadeEast = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 8.0, 27.2)), sidingMat);
  facadeEast.position.set(18.18, 4.0, 0);
  // Horizontal cornice band between Floor 1 and Floor 2
  const corniceBand = new THREE.Mesh(track(new THREE.BoxGeometry(36.6, 0.24, 0.24)), trimWoodMat);
  corniceBand.position.set(0, 3.95, 13.72);
  group.add(
    facadeSouthL,
    facadeSouthR,
    facadeSouthTop,
    facadeWestS,
    facadeWestN,
    facadeWestVerandaTop,
    facadeEast,
    corniceBand
  );

  // Watertight 3-Tier Gothic Manor Roofs & Attic Dormer Shell (strictly above Y = 11.8 inside Attic)
  const addRoofSlopeZ = (
    cx: number,
    widthX: number,
    z1: number,
    y1: number,
    z2: number,
    y2: number,
    thickness: number
  ) => {
    const dz = z2 - z1;
    const dy = y2 - y1;
    const len = Math.hypot(dz, dy);
    const rx = Math.atan2(-dy, dz);
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, thickness, len)), roofSlateMat);
    mesh.position.set(cx, (y1 + y2) / 2 + thickness * 0.45, (z1 + z2) / 2);
    mesh.rotation.x = rx;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const addGableWallX = (
    xCenter: number,
    zCenter: number,
    halfSpanZ: number,
    baseY: number,
    peakY: number,
    thickness = 0.24
  ) => {
    const shape = new THREE.Shape();
    shape.moveTo(-halfSpanZ, baseY);
    shape.lineTo(halfSpanZ, baseY);
    shape.lineTo(0, peakY);
    shape.closePath();
    const geo = track(new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }));
    const mesh = new THREE.Mesh(geo, sidingMat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(xCenter - thickness / 2, 0, zCenter);
    group.add(mesh);
    return mesh;
  };

  const addWingRoof = (cx: number, widthX: number, wallX: number) => {
    // Flanking roof bays span Z: -13.66..13.66 up to Y = 8.00; eaves overhang cleanly to Z: ±14.30
    addRoofSlopeZ(cx, widthX, -14.3, 7.85, 0, 11.2, 0.26);
    addRoofSlopeZ(cx, widthX, 0, 11.2, 14.3, 7.85, 0.26);
    const ridge = new THREE.Mesh(track(new THREE.BoxGeometry(widthX + 0.14, 0.3, 0.42)), darkWoodMat);
    ridge.position.set(cx, 11.34, 0);
    const fasciaS = new THREE.Mesh(track(new THREE.BoxGeometry(widthX + 0.1, 0.22, 0.16)), trimWoodMat);
    fasciaS.position.set(cx, 7.88, 14.26);
    const fasciaN = fasciaS.clone();
    fasciaN.position.z = -14.26;
    group.add(ridge, fasciaS, fasciaN);
    addGableWallX(wallX, 0, 13.66, 8.0, 11.2);
  };
  addWingRoof(-16.1, 4.8, -18.12);
  addWingRoof(16.1, 4.8, 18.12);

  // Corner vertical trim pilasters framing the exterior siding walls
  for (const [cx, cz] of [
    [-18.18, 13.66],
    [18.18, 13.66],
    [-18.18, -13.66],
    [18.18, -13.66],
  ]) {
    const cornerTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 8.02, 0.28)), trimWoodMat);
    cornerTrim.position.set(cx, 4.01, cz);
    group.add(cornerTrim);
  }

  // Central Lower Sloped Roof Skirts flanking Attic outside Z = -6.6..12.6
  addRoofSlopeZ(0, 28.4, 12.55, 8.78, 14.12, 7.98, 0.22);
  const centralFasciaS = new THREE.Mesh(track(new THREE.BoxGeometry(28.5, 0.22, 0.16)), trimWoodMat);
  centralFasciaS.position.set(0, 7.98, 14.08);
  addRoofSlopeZ(0, 28.4, -14.15, 7.98, -6.55, 10.12, 0.22);
  const centralFasciaN = centralFasciaS.clone();
  centralFasciaN.position.z = -14.12;
  group.add(centralFasciaS, centralFasciaN);

  // Solid triangular spandrels closing the East/West ends of the North Lower Roof Skirt (Z: -13.66..-6.55)
  for (const sx of [-14.12, 14.12]) {
    const spandrelShape = new THREE.Shape();
    spandrelShape.moveTo(6.55, 8.0);
    spandrelShape.lineTo(13.66, 8.0);
    spandrelShape.lineTo(6.55, 10.12);
    spandrelShape.closePath();
    const spGeo = track(new THREE.ExtrudeGeometry(spandrelShape, { depth: 0.22, bevelEnabled: false }));
    const spMesh = new THREE.Mesh(spGeo, sidingMat);
    spMesh.rotation.y = Math.PI / 2;
    spMesh.position.set(sx - 0.11, 0, 0);
    group.add(spMesh);
  }

  // Exterior Attic Dormer Walls (Y = 8.0..11.8, X: -14.12..14.12, Z: -6.62..12.62)
  const atticWallS = new THREE.Mesh(track(new THREE.BoxGeometry(28.4, STORY_HEIGHT, 0.1)), sidingMat);
  atticWallS.position.set(0, ATTIC_Y + STORY_HEIGHT / 2, 12.64);
  const atticWallN = new THREE.Mesh(track(new THREE.BoxGeometry(28.4, STORY_HEIGHT, 0.1)), sidingMat);
  atticWallN.position.set(0, ATTIC_Y + STORY_HEIGHT / 2, -6.64);
  const atticWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, STORY_HEIGHT, 19.3)), sidingMat);
  atticWallW.position.set(-14.14, ATTIC_Y + STORY_HEIGHT / 2, 3.0);
  const atticWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, STORY_HEIGHT, 19.3)), sidingMat);
  atticWallE.position.set(14.14, ATTIC_Y + STORY_HEIGHT / 2, 3.0);
  const atticTrimS = new THREE.Mesh(track(new THREE.BoxGeometry(28.6, 0.22, 0.22)), trimWoodMat);
  atticTrimS.position.set(0, ATTIC_Y + STORY_HEIGHT, 12.7);
  group.add(atticWallS, atticWallN, atticWallW, atticWallE, atticTrimS);

  // Raised Central Attic Pitched Roof (walls top Y = 11.85 -> ridge Y = 14.88 at Z = 3.0, zero interior overlap!)
  addRoofSlopeZ(0, 29.5, -7.35, 11.63, 3.0, 14.88, 0.28);
  addRoofSlopeZ(0, 29.5, 3.0, 14.88, 13.35, 11.63, 0.28);
  const roofRidge = new THREE.Mesh(track(new THREE.BoxGeometry(29.7, 0.34, 0.44)), darkWoodMat);
  roofRidge.position.set(0, 15.0, 3.0);
  const atticEaveS = new THREE.Mesh(track(new THREE.BoxGeometry(29.5, 0.22, 0.16)), trimWoodMat);
  atticEaveS.position.set(0, 11.66, 13.32);
  const atticEaveN = atticEaveS.clone();
  atticEaveN.position.z = -7.32;
  group.add(roofRidge, atticEaveS, atticEaveN);

  // Solid East & West Triangular Gable Walls sealing the Attic roof ends cleanly
  addGableWallX(-14.14, 3.0, 9.64, 11.8, 14.88);
  addGableWallX(14.14, 3.0, 9.64, 11.8, 14.88);

  // Front Center Cross-Gable Dormer Pediment above the Attic Window (Z: 10.6..13.55, X: -3.6..3.6)
  const crossGableShape = new THREE.Shape();
  crossGableShape.moveTo(-3.6, 11.82);
  crossGableShape.lineTo(3.6, 11.82);
  crossGableShape.lineTo(0, 14.48);
  crossGableShape.closePath();
  const crossGableGeo = track(new THREE.ExtrudeGeometry(crossGableShape, { depth: 2.3, bevelEnabled: false }));
  const crossGableWall = new THREE.Mesh(crossGableGeo, sidingMat);
  crossGableWall.position.set(0, 0, 10.55);
  const dormSlopeLen = Math.hypot(3.85, 2.65);
  const dormAngle = Math.atan2(2.65, 3.85);
  const dormSlopeW = new THREE.Mesh(track(new THREE.BoxGeometry(dormSlopeLen, 0.22, 3.35)), roofSlateMat);
  dormSlopeW.position.set(-1.925, (11.88 + 14.53) / 2 + 0.1, 11.95);
  dormSlopeW.rotation.z = dormAngle;
  const dormSlopeE = new THREE.Mesh(track(new THREE.BoxGeometry(dormSlopeLen, 0.22, 3.35)), roofSlateMat);
  dormSlopeE.position.set(1.925, (11.88 + 14.53) / 2 + 0.1, 11.95);
  dormSlopeE.rotation.z = -dormAngle;
  const dormRidge = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.26, 3.45)), darkWoodMat);
  dormRidge.position.set(0, 14.62, 11.95);
  const dormTrimW = new THREE.Mesh(track(new THREE.BoxGeometry(dormSlopeLen + 0.08, 0.18, 0.14)), trimWoodMat);
  dormTrimW.position.set(-1.925, (11.88 + 14.53) / 2 + 0.06, 13.62);
  dormTrimW.rotation.z = dormAngle;
  const dormTrimE = new THREE.Mesh(track(new THREE.BoxGeometry(dormSlopeLen + 0.08, 0.18, 0.14)), trimWoodMat);
  dormTrimE.position.set(1.925, (11.88 + 14.53) / 2 + 0.06, 13.62);
  dormTrimE.rotation.z = -dormAngle;
  group.add(crossGableWall, dormSlopeW, dormSlopeE, dormRidge, dormTrimW, dormTrimE);
  addWindow(0, ATTIC_Y, 12.68, Math.PI, 2.2, 1.55);

  // Front Porch Canopy, Columns & Warm Lanterns
  const porchRoof = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.22, 2.2)), darkWoodMat);
  porchRoof.position.set(0, 3.18, 14.65);
  porchRoof.castShadow = !isSoftwareGl;
  for (const px of [-2.1, 2.1]) {
    const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 3.05, 0.22)), trimWoodMat);
    col.position.set(px, 1.56, 15.45);
    const colBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.22, 0.32)), concreteMat);
    colBase.position.set(px, 0.11, 15.45);
    group.add(col, colBase);
  }
  for (const lx of [-1.75, 1.75]) {
    const lanternHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.28, 0.18)), brassMat);
    lanternHousing.position.set(lx, 2.28, 13.8);
    const lanternBulbMat = trackBulbMat(track(new THREE.MeshBasicMaterial({ color: 0xffc67d })));
    const lanternBulb = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.065, 8, 8)),
      lanternBulbMat
    );
    lanternBulb.position.set(lx, 2.24, 13.8);
    const lanternGlow = new THREE.Sprite(glowSpriteMat);
    lanternGlow.position.set(lx, 2.24, 13.82);
    lanternGlow.scale.set(0.75, 0.75, 1);
    powerGlowObjects.push(lanternGlow);
    group.add(lanternHousing, lanternBulb, lanternGlow);
  }
  group.add(porchRoof);

  // Exterior Windows on South Facade (Z = 13.72)
  const addExteriorWindow = (wx: number, wy: number, w = 1.9, h = 1.85, lit = false) => {
    const ew = new THREE.Group();
    ew.position.set(wx, wy, 13.72);
    const outerFrame = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.12)), trimWoodMat);
    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.34, 0.09, 0.22)), darkWoodMat);
    sill.position.set(0, -h / 2 - 0.12, 0.06);
    const vBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, h, 0.14)), trimWoodMat);
    const hBar = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.07, 0.14)), trimWoodMat);
    ew.add(outerFrame, sill, vBar, hBar);
    if (!lit) {
      const darkPane = new THREE.Mesh(
        track(new THREE.PlaneGeometry(w, h)),
        track(new THREE.MeshStandardMaterial({ color: 0x0b121c, roughness: 0.18, metalness: 0.45 }))
      );
      darkPane.position.z = 0.065;
      ew.add(darkPane);
    }
    group.add(ew);
  };
  addExteriorWindow(-14.2, 1.95, 2.1, 1.85, false);
  addExteriorWindow(-9.5, 1.95, 2.4, 2.0, false);
  addExteriorWindow(9.7, 1.95, 1.85, 1.9, false);
  addExteriorWindow(14.6, 1.95, 2.1, 1.9, false);
  addExteriorWindow(-14.2, 5.95, 2.0, 1.85, false);
  addExteriorWindow(3.8, 5.95, 2.0, 1.85, false);
  addExteriorWindow(14.2, 5.95, 2.0, 1.85, false);

  // Lit 2nd-Floor Left Window (X = -3.8, Y = 5.95) with Backlit Woman-in-White-Dress Silhouette
  // Placed cleanly in front of exterior siding (Z = 13.715..13.80) so she is clearly visible from the driveway car!
  addExteriorWindow(-3.8, 5.95, 2.1, 1.95, true);
  const introWindowGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffd79b,
      emissive: 0xffc268,
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.42,
      roughness: 0.22,
      depthWrite: false,
    })
  );
  const introWindowBackGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.04, 1.88)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xffd288,
        emissive: 0xffb852,
        emissiveIntensity: 1.55,
        roughness: 0.8,
      })
    )
  );
  introWindowBackGlow.position.set(-3.8, 5.95, 13.715);
  const introWindowPane = new THREE.Mesh(track(new THREE.PlaneGeometry(2.1, 1.95)), introWindowGlassMat);
  introWindowPane.position.set(-3.8, 5.95, 13.805);
  const introWindowLight = new THREE.PointLight(0xffcf88, 3.1, 13, 1.4);
  introWindowLight.position.set(-3.8, 6.05, 14.35);

  const introWindowSilhouette = new THREE.Group();
  introWindowSilhouette.position.set(-3.8, 5.05, 13.755);
  const silMat = track(new THREE.MeshStandardMaterial({ color: 0x0e0a0d, roughness: 0.95 }));
  const silDressMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc8c0b4, emissive: 0x1a130b, emissiveIntensity: 0.22, roughness: 0.88 })
  );
  const silHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 12, 12)), silMat);
  silHead.position.y = 1.24;
  const silHair = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.21, 0.42, 10)), silMat);
  silHair.position.set(0, 1.15, -0.02);
  const silTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.22, 0.52, 10)), silDressMat);
  silTorso.position.y = 0.86;
  const silSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.4, 0.72, 12)), silDressMat);
  silSkirt.position.y = 0.3;
  introWindowSilhouette.add(silHead, silHair, silTorso, silSkirt);
  group.add(introWindowBackGlow, introWindowSilhouette, introWindowPane, introWindowLight);

  // Exterior Cool Moonlight DirectionalLight (Shadow caster #2 of max 3)
  const moonDirLight = new THREE.DirectionalLight(0x5d84c4, 0.56);
  moonDirLight.position.set(-16, 26, 36);
  moonDirLight.target.position.set(0, 0, 14);
  if (!isSoftwareGl) {
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.set(2048, 2048);
    moonDirLight.shadow.camera.near = 4;
    moonDirLight.shadow.camera.far = 84;
    moonDirLight.shadow.camera.left = -36;
    moonDirLight.shadow.camera.right = 34;
    moonDirLight.shadow.camera.top = 28;
    moonDirLight.shadow.camera.bottom = -28;
    moonDirLight.shadow.bias = -0.00035;
    moonDirLight.shadow.normalBias = 0.024;
  }
  group.add(moonDirLight, moonDirLight.target);

  // Wet Exterior Rain Puddles reflecting moon, streetlights & headlights
  const puddleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b131d,
      roughness: 0.06,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  for (const [px, pz, sx, sz, rot] of [
    [0.2, 18.2, 2.3, 1.5, 0.3],
    [-3.1, 21.8, 1.8, 1.2, -0.4],
    [2.6, 24.4, 2.6, 1.4, 0.15],
    [-21.2, -6.2, 1.7, 1.1, 0.5],
    [-24.2, -5.8, 1.3, 0.9, -0.35],
    [-21.8, 5.2, 1.6, 1.1, 0.2],
  ] as [number, number, number, number, number][]) {
    const puddle = new THREE.Mesh(track(new THREE.CircleGeometry(1.0, 20)), puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.rotation.z = rot;
    puddle.scale.set(sx, sz, 1);
    puddle.position.set(px, 0.022, pz);
    group.add(puddle);
  }

  // Subtle Volumetric Moonlight Shafts inside Living Room & Upstairs Landing windows
  const shaftCanvas = document.createElement('canvas');
  shaftCanvas.width = 128;
  shaftCanvas.height = 256;
  const sCtx = shaftCanvas.getContext('2d')!;
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0, 'rgba(130, 172, 226, 0.28)');
  sGrad.addColorStop(0.55, 'rgba(110, 148, 204, 0.10)');
  sGrad.addColorStop(1, 'rgba(80, 120, 180, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 256);
  const shaftTex = track(new THREE.CanvasTexture(shaftCanvas));
  shaftTex.colorSpace = THREE.SRGBColorSpace;
  const moonShaftMat = track(
    new THREE.MeshBasicMaterial({
      map: shaftTex,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  for (const [sx, sy, sz, rx, ry] of [
    [-8.0, 1.85, 11.4, -0.58, 0.12],
    [8.0, 1.85, 11.4, -0.58, -0.12],
    [-3.8, FLOOR_2_Y + 1.85, 11.6, -0.58, 0.05],
  ] as [number, number, number, number, number][]) {
    const shaft = new THREE.Mesh(track(new THREE.PlaneGeometry(2.1, 4.4)), moonShaftMat);
    shaft.position.set(sx, sy, sz);
    shaft.rotation.set(rx, ry, 0);
    group.add(shaft);
  }

  // Exterior Porch & Ambient Yard Lights
  const porchLight = new THREE.PointLight(0xffbe7a, 1.35, 16, 1.4);
  porchLight.position.set(0, 2.9, 14.6);
  powerLights.push({ light: porchLight, baseIntensity: 1.35 });
  const gardenMoonLight = new THREE.PointLight(0x708fb5, 1.35, 22, 1.35);
  gardenMoonLight.position.set(-25.5, 4.5, -1.5);
  const drivewayMoonLight = new THREE.PointLight(0x6d8bb0, 1.15, 26, 1.3);
  drivewayMoonLight.position.set(-1.0, 5.2, 24.5);
  group.add(porchLight, gardenMoonLight, drivewayMoonLight);

  // Midnight Rainy Road Leading to Manor (Z = 34..128) & Sparse Streetlamps
  const roadMat = track(
    new THREE.MeshPhysicalMaterial({
      map: roadTex,
      bumpMap: roadBumpTex,
      bumpScale: 0.015,
      roughnessMap: roadBumpTex,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.58,
      clearcoatRoughness: 0.18,
    })
  );
  const roadMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(9.2, 96.0)), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.008, 82.0);
  roadMesh.receiveShadow = true;
  const roadShoulderL = new THREE.Mesh(track(new THREE.PlaneGeometry(26, 98)), grassMat);
  roadShoulderL.rotation.x = -Math.PI / 2;
  roadShoulderL.position.set(-17.6, -0.02, 83.0);
  const roadShoulderR = roadShoulderL.clone();
  roadShoulderR.position.x = 17.6;
  group.add(roadMesh, roadShoulderL, roadShoulderR);

  const streetLights: THREE.PointLight[] = [];
  const streetLampBulbMat = track(new THREE.MeshBasicMaterial({ color: 0xffc16e }));
  for (const [idx, lz] of [104, 78, 54, 34.5].entries()) {
    const sx = idx % 2 === 0 ? -5.1 : 5.1;
    const lxHead = sx + (sx < 0 ? 1.35 : -1.35);
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 5.6, 8)), metalDarkMat);
    pole.position.set(sx, 2.8, lz);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.09, 0.09)), metalDarkMat);
    arm.position.set(sx + (sx < 0 ? 0.7 : -0.7), 5.5, lz);
    const lampHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.14, 0.24)), streetLampBulbMat);
    lampHead.position.set(lxHead, 5.42, lz);
    const slGlow = new THREE.Sprite(glowSpriteMat);
    slGlow.position.set(lxHead, 5.34, lz);
    slGlow.scale.set(1.55, 1.55, 1);
    const sl = new THREE.PointLight(0xffb558, 1.9, 24, 1.35);
    sl.position.set(lxHead, 5.1, lz);
    group.add(pole, arm, lampHead, slGlow, sl);
    streetLights.push(sl);
  }

  // Pale Full Moon high in the night sky + atmospheric halo
  const moonDisc = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.1, 18, 18)),
    track(new THREE.MeshBasicMaterial({ color: 0xd9e6fa, fog: false }))
  );
  moonDisc.position.set(-28, 32, -46);
  const moonHaloMat = track(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0x9fc2f5,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.position.copy(moonDisc.position);
  moonHalo.scale.set(16, 16, 1);
  group.add(moonDisc, moonHalo);

  // Multi-tiered evergreen pine trees flanking the road & yard
  const pineMatDark = track(new THREE.MeshStandardMaterial({ color: 0x0c1811, roughness: 0.94 }));
  const pineMatMid = track(new THREE.MeshStandardMaterial({ color: 0x112117, roughness: 0.93 }));
  const addYardTree = (tx: number, tz: number, s = 1) => {
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 3.2 * s, 8)), darkWoodMat);
    trunk.position.set(tx, 1.6 * s, tz);
    const cone1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.7 * s, 3.1 * s, 9)), pineMatDark);
    cone1.position.set(tx, 3.5 * s, tz);
    const cone2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.32 * s, 2.7 * s, 9)), pineMatMid);
    cone2.position.set(tx, 5.15 * s, tz);
    const cone3 = new THREE.Mesh(track(new THREE.ConeGeometry(0.85 * s, 2.1 * s, 9)), pineMatDark);
    cone3.position.set(tx, 6.55 * s, tz);
    group.add(trunk, cone1, cone2, cone3);
  };
  for (const tz of [112, 95, 82, 68, 50, 39]) {
    addYardTree(-9.5 - ((tz * 3) % 5), tz, 1.25);
    addYardTree(9.5 + ((tz * 7) % 5), tz, 1.2);
  }

  // Perimeter Iron Fences + Colliders around Garden & Front Yard (open iron gateway at X: -4.2..4.2 on Z = 34)
  const addFence = (x1: number, z1: number, x2: number, z2: number, label: string, skipCollider = false) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isX = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    const railTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(isX ? len : 0.1, 0.08, isX ? 0.1 : len)),
      metalDarkMat
    );
    railTop.position.set(cx, 1.75, cz);
    const railMid = railTop.clone();
    railMid.position.y = 0.85;
    group.add(railTop, railMid);
    const posts = Math.max(2, Math.floor(len / 1.4));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 1.9, 0.09)), metalDarkMat);
      post.position.set(x1 + (x2 - x1) * t, 0.95, z1 + (z2 - z1) * t);
      group.add(post);
    }
    if (!skipCollider) {
      addBoxCollider(1, cx, cz, isX ? len : 0.34, isX ? 0.34 : len, label);
    }
  };
  addFence(-30.0, -13.5, -18.0, -13.5, 'fence_garden_n');
  addFence(-30.0, -13.5, -30.0, 13.5, 'fence_garden_w');
  addFence(-30.0, 13.5, -20.5, 13.5, 'fence_garden_s');
  addFence(18.0, 13.5, 20.5, 13.5, 'fence_front_ne_link');
  addFence(-20.5, 13.5, -20.5, 34.0, 'fence_front_w');
  addFence(20.5, 13.5, 20.5, 34.0, 'fence_front_e');
  addFence(-20.5, 34.0, -4.3, 34.0, 'fence_front_sw', true);
  addFence(4.3, 34.0, 20.5, 34.0, 'fence_front_se', true);
  addBoxCollider(1, 0, 34.0, 41.0, 0.34, 'fence_front_s');
  for (const gx of [-4.3, 4.3]) {
    const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 2.5, 0.55)), concreteMat);
    pillar.position.set(gx, 1.25, 34.0);
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.16, 0.68)), darkWoodMat);
    cap.position.set(gx, 2.56, 34.0);
    const gateLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.75, 2.85)), metalDarkMat);
    gateLeaf.position.set(gx + (gx < 0 ? 0.3 : -0.3), 1.0, 32.5);
    gateLeaf.rotation.y = gx < 0 ? 0.18 : -0.18;
    group.add(pillar, cap, gateLeaf);
  }

  addYardTree(-28.4, -11.5, 1.05);
  addYardTree(-28.6, 11.2, 0.95);
  addYardTree(18.6, 22.5, 1.08);
  addYardTree(-18.6, 24.5, 1.12);

  // Puzzle #1: Freshly Dug Dirt Mound in Side Garden (-25.8, 0, -8.5)
  const dirtMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2718, roughness: 0.98 }));
  const dirtMoundRaised = new THREE.Group();
  dirtMoundRaised.position.set(-25.8, 0, -8.5);
  const moundMain = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 14, 10)), dirtMat);
  moundMain.scale.set(1.25, 0.42, 0.92);
  moundMain.position.y = 0.1;
  const moundClod = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.24, 0)), dirtMat);
  moundClod.position.set(0.55, 0.14, 0.35);
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x4b4a46, roughness: 0.72, metalness: 0.05 }));
  const moundPebble1 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.11, 0)), stoneMat);
  moundPebble1.position.set(-0.62, 0.07, 0.48);
  const moundPebble2 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.08, 0)), stoneMat);
  moundPebble2.position.set(0.22, 0.06, -0.58);
  const burlapScrap = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.04, 0.24)),
    track(new THREE.MeshStandardMaterial({ color: 0x6f593f, roughness: 0.96 }))
  );
  burlapScrap.position.set(-0.18, 0.34, 0.12);
  burlapScrap.rotation.set(0.18, 0.55, -0.22);
  dirtMoundRaised.add(moundMain, moundClod, moundPebble1, moundPebble2, burlapScrap);

  const dirtMoundDug = new THREE.Group();
  dirtMoundDug.position.set(-25.8, 0, -8.5);
  dirtMoundDug.visible = false;
  const dugRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.76, 0.18, 8, 16)), dirtMat);
  dugRim.rotation.x = Math.PI / 2;
  dugRim.position.y = 0.08;
  const dugPit = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.68, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x160e08, roughness: 1.0 }))
  );
  dugPit.rotation.x = -Math.PI / 2;
  dugPit.position.y = 0.015;
  dirtMoundDug.add(dugRim, dugPit);
  group.add(dirtMoundRaised, dirtMoundDug);
  interactables.push({
    id: 'garden_dirt_mound',
    kind: 'dirt_mound',
    label: 'Ụ Đất Mới Bị Xới Lên',
    subLabel: 'Có thứ gì đó được chôn bên dưới...',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-25.8, 0.35, -8.5),
    radius: 2.6,
    mesh: moundMain,
    solved: false,
  });

  // Baby Grave Mound right next to the shotgun dirt mound (-23.0, 0, -8.5)
  const graveMoundRaised = new THREE.Group();
  graveMoundRaised.position.set(-23.0, 0, -8.5);
  const gMoundBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.86, 14, 10)), dirtMat);
  gMoundBody.scale.set(1.05, 0.34, 0.68);
  gMoundBody.position.y = 0.08;
  const gCrossVert = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.78, 0.05)), darkWoodMat);
  gCrossVert.position.set(-0.78, 0.39, 0);
  gCrossVert.rotation.z = 0.08;
  const gCrossHorz = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.07, 0.42)), darkWoodMat);
  gCrossHorz.position.set(-0.77, 0.56, 0);
  gCrossHorz.rotation.z = 0.08;
  const gStonePlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.38, 0.28)),
    track(new THREE.MeshStandardMaterial({ color: 0x5c5b57, roughness: 0.92 }))
  );
  gStonePlate.position.set(-0.62, 0.19, 0.26);
  gStonePlate.rotation.y = 0.24;
  // Small wilted white-flower wreath & warm flickering brass memorial lantern
  const wreathRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.16, 0.036, 6, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0x2f3b2a, roughness: 0.92 }))
  );
  wreathRing.rotation.x = -Math.PI / 2;
  wreathRing.position.set(0.15, 0.34, 0.0);
  const flowerMat = track(new THREE.MeshStandardMaterial({ color: 0xcabfaf, roughness: 0.88 }));
  for (let fi = 0; fi < 5; fi++) {
    const a = (fi / 5) * Math.PI * 2;
    const fl = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 6, 6)), flowerMat);
    fl.position.set(0.15 + Math.cos(a) * 0.15, 0.37, Math.sin(a) * 0.15);
    graveMoundRaised.add(fl);
  }
  const lanternBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.095, 0.06, 8)), brassMat);
  lanternBase.position.set(0.68, 0.04, 0.48);
  const lanternGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.062, 0.062, 0.18, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xffd084, transparent: true, opacity: 0.78 }))
  );
  lanternGlass.position.set(0.68, 0.16, 0.48);
  const lanternCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.095, 0.08, 8)), brassMat);
  lanternCap.position.set(0.68, 0.29, 0.48);
  const lanternHalo = new THREE.Sprite(glowSpriteMat);
  lanternHalo.position.set(0.68, 0.17, 0.48);
  lanternHalo.scale.set(0.55, 0.55, 1);
  const graveLanternLight = new THREE.PointLight(0xffb562, 0.92, 5.2, 1.7);
  graveLanternLight.position.set(0.68, 0.28, 0.48);
  graveMoundRaised.add(gMoundBody, gCrossVert, gCrossHorz, gStonePlate, wreathRing, lanternBase, lanternGlass, lanternCap, lanternHalo, graveLanternLight);

  const graveMoundDug = new THREE.Group();
  graveMoundDug.position.set(-23.0, 0, -8.5);
  graveMoundDug.visible = false;
  const gDugRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.88, 0.16, 8, 16)), dirtMat);
  gDugRim.rotation.x = Math.PI / 2;
  gDugRim.scale.set(1.08, 0.72, 1.0);
  gDugRim.position.y = 0.07;
  const gDugPit = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.75, 1.05)),
    track(new THREE.MeshStandardMaterial({ color: 0x120c07, roughness: 1.0 }))
  );
  gDugPit.rotation.x = -Math.PI / 2;
  gDugPit.position.y = 0.015;
  // Small wooden coffin inside the excavated baby grave
  const coffinMat = track(new THREE.MeshStandardMaterial({ color: 0x2f1e14, roughness: 0.88 }));
  const coffinBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.28, 0.54)), coffinMat);
  coffinBase.position.set(0.05, 0.12, 0);
  const coffinLid = new THREE.Mesh(track(new THREE.BoxGeometry(1.28, 0.06, 0.58)), darkWoodMat);
  coffinLid.position.set(0.05, 0.29, 0);
  const coffinCrossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.016, 0.045)), brassMat);
  coffinCrossV.position.set(-0.22, 0.325, 0);
  const coffinCrossH = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.016, 0.22)), brassMat);
  coffinCrossH.position.set(-0.27, 0.325, 0);
  // Weathered letter resting right on top of the coffin
  const graveLetterPaper = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.016, 0.21)), paperMat);
  graveLetterPaper.position.set(0.3, 0.33, 0.03);
  graveLetterPaper.rotation.y = 0.22;
  const graveLetterSeal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.025, 0.018, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x8b1c1c, roughness: 0.45 }))
  );
  graveLetterSeal.position.set(0.3, 0.338, 0.06);
  const graveLetterGlow = new THREE.PointLight(0xffdca0, 1.05, 3.2, 1.6);
  graveLetterGlow.position.set(0.28, 0.72, 0.04);
  const dugCrossVert = gCrossVert.clone();
  const dugCrossHorz = gCrossHorz.clone();
  graveMoundDug.add(
    gDugRim,
    gDugPit,
    coffinBase,
    coffinLid,
    coffinCrossV,
    coffinCrossH,
    graveLetterPaper,
    graveLetterSeal,
    graveLetterGlow,
    dugCrossVert,
    dugCrossHorz
  );
  group.add(graveMoundRaised, graveMoundDug);
  interactables.push({
    id: 'garden_baby_grave',
    kind: 'baby_grave',
    label: 'Nấm Mồ Nhỏ Ngoài Sân Vườn',
    subLabel: 'Kế bên nấm đất bị xới — cần Xẻng Sắt để đào',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-23.0, 0.42, -8.5),
    radius: 2.8,
    mesh: gMoundBody,
    solved: false,
  });

  // Outdoor Garden Shed (X: -28.8..-24.4, Z: 3.0..9.2), Locked Door on East Wall (X = -24.4, Z: 5.2..6.8)
  const shedBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.75, 6.4)), shedWoodMat);
  shedBack.position.set(-28.8, 1.375, 6.1);
  const shedNorth = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 2.75, 0.24)), shedWoodMat);
  shedNorth.position.set(-26.6, 1.375, 3.0);
  const shedSouth = shedNorth.clone();
  shedSouth.position.z = 9.2;
  const shedEastN = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.75, 2.2)), shedWoodMat);
  shedEastN.position.set(-24.4, 1.375, 4.0);
  const shedEastS = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.75, 2.5)), shedWoodMat);
  shedEastS.position.set(-24.4, 1.375, 8.05);
  const shedRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.9, 0.2, 6.7)), darkWoodMat);
  shedRoof.position.set(-26.6, 2.82, 6.1);
  const shedFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 6.2)), concreteMat);
  shedFloor.rotation.x = -Math.PI / 2;
  shedFloor.position.set(-26.6, 0.01, 6.1);
  const shedLight = new THREE.PointLight(0xd4a56a, 0.9, 7, 1.6);
  shedLight.position.set(-26.6, 2.4, 6.1);
  powerLights.push({ light: shedLight, baseIntensity: 0.9 });
  group.add(shedBack, shedNorth, shedSouth, shedEastN, shedEastS, shedRoof, shedFloor, shedLight);

  addBoxCollider(1, -28.8, 6.1, 0.3, 6.4, 'shed_w');
  addBoxCollider(1, -26.6, 3.0, 4.6, 0.3, 'shed_n');
  addBoxCollider(1, -26.6, 9.2, 4.6, 0.3, 'shed_s');
  addBoxCollider(1, -24.4, 4.0, 0.3, 2.2, 'shed_e_n');
  addBoxCollider(1, -24.4, 8.05, 0.3, 2.5, 'shed_e_s');

  // Bolt Cutters hidden behind the West back wall of the Garden Shed (-29.35, 0.08, 6.2)
  const boltCuttersMesh = new THREE.Group();
  boltCuttersMesh.position.set(-29.35, 0.08, 6.2);
  boltCuttersMesh.rotation.set(0, Math.PI * 0.42, 0.14);
  const bcHandleMat = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62, metalness: 0.15 }));
  const bcSteelMat = track(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.34, metalness: 0.88 }));
  const bcH1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.022, 0.56, 8)), bcHandleMat);
  bcH1.rotation.z = Math.PI / 2 - 0.16;
  bcH1.position.set(-0.22, 0.02, 0.06);
  const bcH2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.022, 0.56, 8)), bcHandleMat);
  bcH2.rotation.z = Math.PI / 2 + 0.16;
  bcH2.position.set(-0.22, 0.02, -0.06);
  const bcArm1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.032, 0.05)), bcSteelMat);
  bcArm1.position.set(0.08, 0.02, 0.035);
  bcArm1.rotation.y = 0.25;
  const bcArm2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.032, 0.05)), bcSteelMat);
  bcArm2.position.set(0.08, 0.02, -0.035);
  bcArm2.rotation.y = -0.25;
  const bcJaw1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.035, 0.045)), bcSteelMat);
  bcJaw1.position.set(0.22, 0.02, 0.02);
  bcJaw1.rotation.y = -0.18;
  const bcJaw2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.035, 0.045)), bcSteelMat);
  bcJaw2.position.set(0.22, 0.02, -0.02);
  bcJaw2.rotation.y = 0.18;
  const bcGlint = new THREE.PointLight(0xffcb8a, 0.78, 3.2, 1.7);
  bcGlint.position.set(0, 0.34, 0);
  boltCuttersMesh.add(bcH1, bcH2, bcArm1, bcArm2, bcJaw1, bcJaw2, bcGlint);
  group.add(boltCuttersMesh);
  interactables.push({
    id: 'garden_bolt_cutters',
    kind: 'bolt_cutters',
    label: 'Kềm Cắt Sắt Cũ',
    subLabel: 'Bị giấu đằng sau nhà kho — dùng cắt xích tủ khóa trên gác mái',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-29.35, 0.28, 6.2),
    radius: 2.45,
    mesh: boltCuttersMesh,
    solved: false,
  });

  // Garden Backup Generator right beside North wall of Shed (-26.4, 0, 1.85), facing East (+X)
  const generatorBasePos = new THREE.Vector3(-26.4, 0, 1.85);
  const generatorGroup = new THREE.Group();
  generatorGroup.position.copy(generatorBasePos);

  const genPad = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.14, 1.2)), concreteMat);
  genPad.position.y = 0.07;
  genPad.receiveShadow = true;

  const genBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3a3f38, roughness: 0.62, metalness: 0.58 })
  );
  const genRustMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4f3528, roughness: 0.82, metalness: 0.45 })
  );
  const genBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.86, 0.82)), genBodyMat);
  genBody.position.set(-0.08, 0.57, 0);
  genBody.castShadow = true;
  genBody.receiveShadow = true;

  const genTank = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.16, 0.66)), genRustMat);
  genTank.position.set(-0.12, 1.08, 0);

  // Protective steel roll-cage frame around generator body
  const barGeoX = track(new THREE.CylinderGeometry(0.024, 0.024, 1.32, 6));
  barGeoX.rotateZ(Math.PI / 2);
  const barGeoZ = track(new THREE.CylinderGeometry(0.024, 0.024, 0.96, 6));
  barGeoZ.rotateX(Math.PI / 2);
  const barGeoY = track(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 6));
  for (const sx of [-0.66, 0.66]) {
    for (const sz of [-0.48, 0.48]) {
      const post = new THREE.Mesh(barGeoY, metalDarkMat);
      post.position.set(sx, 0.72, sz);
      generatorGroup.add(post);
    }
    const cross = new THREE.Mesh(barGeoZ, metalDarkMat);
    cross.position.set(sx, 1.3, 0);
    generatorGroup.add(cross);
  }
  for (const sz of [-0.48, 0.48]) {
    const rail = new THREE.Mesh(barGeoX, metalDarkMat);
    rail.position.set(0, 1.3, sz);
    generatorGroup.add(rail);
  }

  // Exhaust muffler pipe rising on the West/back side
  const exhaustPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.82, 8)), metalDarkMat);
  exhaustPipe.position.set(-0.56, 1.32, -0.26);
  const exhaustCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 8)), genRustMat);
  exhaustCap.position.set(-0.56, 1.74, -0.26);

  // East-facing electrical control panel with 5 colored wire terminals
  const panelBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.64, 0.66)), metalDarkMat);
  panelBox.position.set(0.55, 0.72, 0);
  const panelPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.04, 0.56, 0.58)),
    track(new THREE.MeshStandardMaterial({ color: 0x1a1f24, roughness: 0.45, metalness: 0.65 }))
  );
  panelPlate.position.set(0.62, 0.72, 0);

  const wireColors = [0xef4444, 0x3b82f6, 0xeab308, 0x22c55e, 0xf1f5f9];
  wireColors.forEach((col, i) => {
    const tz = -0.2 + i * 0.1;
    const plug = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 8)),
      track(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.25,
          roughness: 0.35,
        })
      )
    );
    plug.rotation.z = Math.PI / 2;
    plug.position.set(0.66, 0.68, tz);
    generatorGroup.add(plug);

    const looseWire = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 6)),
      track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }))
    );
    looseWire.position.set(0.69, 0.54, tz + (i % 2 === 0 ? 0.02 : -0.02));
    looseWire.rotation.z = -0.28;
    generatorGroup.add(looseWire);
  });

  // Glowing Indicator Beacon (red blinking when out, green when running)
  const generatorIndicatorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    })
  );
  const indicatorSocket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.075, 0.08, 10)), metalDarkMat);
  indicatorSocket.position.set(0.55, 1.12, 0.18);
  const indicatorBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 12, 10)), generatorIndicatorMat);
  indicatorBulb.position.set(0.55, 1.2, 0.18);

  const generatorLight = new THREE.PointLight(0x22c55e, 1.2, 10, 1.45);
  generatorLight.position.set(0.85, 1.38, 0.18);

  // Physical Start Lever Pivot on control panel side
  const generatorLeverPivot = new THREE.Group();
  generatorLeverPivot.position.set(0.62, 0.88, -0.22);
  const leverArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6)), metalDarkMat);
  leverArm.position.set(0.06, 0.1, 0);
  leverArm.rotation.z = -0.45;
  const leverKnob = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.036, 8, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }))
  );
  leverKnob.position.set(0.11, 0.2, 0);
  generatorLeverPivot.add(leverArm, leverKnob);
  generatorLeverPivot.rotation.x = 0.45; // raised when running

  generatorGroup.add(
    genPad,
    genBody,
    genTank,
    exhaustPipe,
    exhaustCap,
    panelBox,
    panelPlate,
    indicatorSocket,
    indicatorBulb,
    generatorLight,
    generatorLeverPivot
  );
  group.add(generatorGroup);

  addBoxCollider(1, -26.4, 1.85, 1.56, 1.2, 'garden_generator');
  interactables.push({
    id: 'garden_generator',
    kind: 'generator',
    label: 'Máy Phát Điện Ngoài Sân Vườn',
    subLabel: 'Kiểm tra bảng nối 5 dây điện & gạt cần khởi động',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-25.55, 0.95, 1.85),
    radius: 2.85,
    mesh: panelBox,
  });

  // Shed Door (pivot at -24.4, 0, 5.12, width 1.66 along +Z) + overhead lintel & side jambs
  const shedDoorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.34, 1.85)), shedWoodMat);
  shedDoorLintel.position.set(-24.4, 2.58, 5.95);
  const shedDoorJambN = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 2.75, 0.1)), shedWoodMat);
  shedDoorJambN.position.set(-24.4, 1.375, 5.08);
  const shedDoorJambS = shedDoorJambN.clone();
  shedDoorJambS.position.z = 6.82;
  group.add(shedDoorLintel, shedDoorJambN, shedDoorJambS);

  const shedDoorPivot = new THREE.Group();
  shedDoorPivot.position.set(-24.4, 0, 5.12);
  const shedDoorLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.45, 1.66)), shedWoodMat);
  shedDoorLeaf.position.set(0, 1.225, 0.83);
  const shedLockPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.36, 0.32)), brassMat);
  shedLockPlate.position.set(0.06, 1.25, 1.38);
  shedDoorPivot.add(shedDoorLeaf, shedLockPlate);
  group.add(shedDoorPivot);

  const shedDoorColliderIdx = collidersByFloor.floor1.length;
  collidersByFloor.floor1.push({
    minX: -24.55,
    maxX: -24.25,
    minZ: 5.12,
    maxZ: 6.78,
    label: 'door_shed_door',
  });
  const shedDoorItem: InteractableItem = {
    id: 'shed_door',
    kind: 'shed_door',
    label: 'Cửa Nhà Kho Ngoài Sân',
    subLabel: 'Khóa bằng 4 biểu tượng: Hoa · Nhẫn · Trái Tim · Nôi Em Bé',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-24.3, 1.25, 5.95),
    radius: 2.6,
    mesh: shedDoorLeaf,
    isOpen: false,
    isLocked: true,
    pivot: shedDoorPivot,
    doorClosedAngle: 0,
    doorOpenAngle: 1.48,
    doorColliderIndex: shedDoorColliderIdx,
  };
  interactables.push(shedDoorItem);

  // Shed Timeline Photo Clue mounted on Shed exterior wall beside door (-24.24, 1.55, 7.65)
  const shedPhotoFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.86, 1.16)), darkWoodMat);
  shedPhotoFrame.position.set(-24.24, 1.55, 7.65);
  const shedPhotoPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.06, 0.76)),
    track(new THREE.MeshStandardMaterial({ map: shedPhotoTex, roughness: 0.45 }))
  );
  shedPhotoPlane.rotation.y = Math.PI / 2;
  shedPhotoPlane.position.set(-24.2, 1.55, 7.65);
  group.add(shedPhotoFrame, shedPhotoPlane);
  interactables.push({
    id: 'shed_photo_clue',
    kind: 'shed_photo',
    label: 'Bức Ảnh Kỷ Vật Gia Đình',
    subLabel: 'Ghi lại thứ tự các mốc hạnh phúc của hai vợ chồng',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-24.0, 1.45, 7.65),
    radius: 2.5,
    mesh: shedPhotoFrame,
  });

  // Shovel leaning inside the Shed (-27.9, 0, 6.2)
  const shovelMesh = new THREE.Group();
  shovelMesh.position.set(-27.9, 0, 6.2);
  shovelMesh.rotation.z = -0.18;
  const shShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 8)), darkWoodMat);
  shShaft.position.y = 0.85;
  const shGrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.045, 0.045)), darkWoodMat);
  shGrip.position.y = 1.54;
  const shBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.34, 0.03)), metalDarkMat);
  shBlade.position.y = 0.18;
  shovelMesh.add(shShaft, shGrip, shBlade);
  group.add(shovelMesh);
  interactables.push({
    id: 'garden_shovel',
    kind: 'shovel',
    label: 'Chiếc Xẻng Sắt Trong Nhà Kho',
    subLabel: 'Nhặt chiếc xẻng để đào ụ đất ngoài vườn',
    room: 'garden',
    floor: 1,
    position: new THREE.Vector3(-27.7, 0.9, 6.2),
    radius: 2.6,
    mesh: shBlade,
  });

  // Brass Front Door Key (initially hidden until Wife collapses during Escape Confrontation)
  const escapeKeyMesh = new THREE.Group();
  escapeKeyMesh.position.set(0, -10, 0);
  escapeKeyMesh.visible = false;
  const ekRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.016, 8, 16)), goldMat);
  ekRing.rotation.x = Math.PI / 2;
  const ekShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8)), goldMat);
  ekShaft.rotation.z = Math.PI / 2;
  ekShaft.position.x = 0.14;
  const ekTooth = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.012, 0.04)), goldMat);
  ekTooth.position.set(0.2, 0, 0.025);
  const ekLight = new THREE.PointLight(0xfbbf24, 1.6, 4.5, 1.5);
  ekLight.position.y = 0.25;
  clueDimLights.push({ light: ekLight, baseIntensity: 1.6 });
  escapeKeyMesh.add(ekRing, ekShaft, ekTooth, ekLight);
  group.add(escapeKeyMesh);

  const escapeKeyItem: InteractableItem = {
    id: 'escape_front_key',
    kind: 'escape_key',
    label: 'Chìa Khóa Cửa Chính',
    subLabel: 'Nhặt ngay chìa khóa và chạy ra cửa chính!',
    room: 'hallway',
    floor: 1,
    position: new THREE.Vector3(0, -10, 0),
    radius: 2.7,
    mesh: ekRing,
    solved: false,
  };
  interactables.push(escapeKeyItem);

  // Escape Car parked in Front Driveway (-1.4, 0, 26.2, facing +Z South toward road)
  const carGroup = new THREE.Group();
  carGroup.position.set(-1.4, 0, 26.2);
  const carPaintMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x1b2430, roughness: 0.22, metalness: 0.72, clearcoat: 0.85, clearcoatRoughness: 0.12 })
  );
  const carGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14202c, roughness: 0.1, metalness: 0.85, transparent: true, opacity: 0.36 })
  );
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.9 }));

  const carChassis = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.68, 4.65)), carPaintMat);
  carChassis.position.y = 0.62;
  const carRoof = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.1, 2.25)), carPaintMat);
  carRoof.position.set(0, 1.56, -0.15);
  const carHood = new THREE.Mesh(track(new THREE.BoxGeometry(2.08, 0.14, 1.38)), carPaintMat);
  carHood.position.set(0, 0.98, 1.55);
  const carWindshield = new THREE.Mesh(track(new THREE.PlaneGeometry(1.82, 0.78)), carGlassMat);
  carWindshield.position.set(0, 1.26, 0.98);
  carWindshield.rotation.x = -0.58;
  const carBackGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.82, 0.68)), carGlassMat);
  carBackGlass.position.set(0, 1.28, -1.32);
  carBackGlass.rotation.y = Math.PI;
  carBackGlass.rotation.x = -0.55;

  // Windshield A-Pillars & Animated Wipers
  for (const px of [-0.91, 0.91]) {
    const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.76, 0.08)), metalDarkMat);
    pillar.position.set(px, 1.27, 0.98);
    pillar.rotation.x = -0.58;
    carGroup.add(pillar);
  }
  const carWiperL = new THREE.Group();
  carWiperL.position.set(-0.55, 1.03, 1.15);
  const wiperBladeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.02, 0.025)), metalDarkMat);
  wiperBladeL.position.set(0.24, 0, 0);
  carWiperL.add(wiperBladeL);
  const carWiperR = new THREE.Group();
  carWiperR.position.set(0.15, 1.03, 1.15);
  const wiperBladeR = wiperBladeL.clone();
  carWiperR.add(wiperBladeR);

  // Seats (cushion + backrest)
  const carSeatL = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.24, 0.56)), velvetRedMat);
  carSeatL.position.set(-0.46, 0.84, 0.12);
  const carSeatLBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.62, 0.16)), velvetRedMat);
  carSeatLBack.position.set(-0.46, 1.18, -0.14);
  carSeatLBack.rotation.x = -0.14;
  const carSeatR = carSeatL.clone();
  carSeatR.position.x = 0.46;
  const carSeatRBack = carSeatLBack.clone();
  carSeatRBack.position.x = 0.46;

  // Steering Wheel with spokes & Center Console
  const carWheelRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.024, 8, 20)), metalDarkMat);
  carWheelRim.position.set(-0.46, 1.08, 0.72);
  carWheelRim.rotation.x = 0.35;
  const carWheelSpoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.03, 0.025)), metalDarkMat);
  carWheelSpoke.position.copy(carWheelRim.position);
  carWheelSpoke.rotation.x = 0.35;
  const carCenterConsole = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.22, 0.92)), metalDarkMat);
  carCenterConsole.position.set(0, 0.9, 0.24);
  const carShifter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.025, 0.18, 8)), chromeMat);
  carShifter.position.set(0, 1.08, 0.38);

  const carDash = new THREE.Mesh(track(new THREE.BoxGeometry(1.84, 0.24, 0.44)), metalDarkMat);
  carDash.position.set(0, 0.95, 0.88);
  const carDashGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.46, 0.16)),
    track(new THREE.MeshBasicMaterial({ map: carDashTex }))
  );
  carDashGlow.rotation.y = Math.PI;
  carDashGlow.position.set(-0.46, 1.0, 0.65);
  carDashGlow.visible = false;

  // Passenger Seat Props for Intro Scene 1: Business Briefcase & Glowing Smartphone
  const carBriefcase = new THREE.Group();
  carBriefcase.position.set(0.46, 1.04, 0.16);
  carBriefcase.rotation.y = -0.25;
  const cbBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.14, 0.32)), briefcaseLeatherMat);
  const cbClasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.03, 0.33)), brassMat);
  carBriefcase.add(cbBody, cbClasp);

  const carPhoneGroup = new THREE.Group();
  carPhoneGroup.position.set(0.32, 1.13, 0.28);
  carPhoneGroup.rotation.set(-0.95, -0.58, -0.18);
  const phoneFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.21, 0.014)), metalDarkMat);
  const carPhoneScreenMat = track(
    new THREE.MeshBasicMaterial({ map: carPhoneTex, color: 0x101318 })
  );
  const phoneScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.095, 0.185)), carPhoneScreenMat);
  phoneScreen.position.z = 0.008;
  carPhoneGroup.add(phoneFrame, phoneScreen);

  // Interior Rearview Mirror angled toward driver seat (-0.46, 1.32, 0.28)
  const carMirrorHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.16, 0.05)), metalDarkMat);
  carMirrorHousing.position.set(0, 1.44, 0.74);
  carMirrorHousing.rotation.y = Math.PI + 0.12;
  const carMirrorPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.4, 0.13)),
    track(new THREE.MeshBasicMaterial({ color: 0x0d131a }))
  );
  carMirrorPlane.position.set(0, 1.44, 0.71);
  carMirrorPlane.rotation.y = Math.PI + 0.12;

  // Swinging Driver Door (Pivot at -1.08, 0, 0.75)
  const carDoorPivot = new THREE.Group();
  carDoorPivot.position.set(-1.08, 0, 0.75);
  const carDoorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.7, 1.25)), carPaintMat);
  carDoorPanel.position.set(0, 0.66, -0.62);
  const carDoorHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 0.18)), chromeMat);
  carDoorHandle.position.set(-0.06, 0.88, -1.02);
  carDoorPivot.add(carDoorPanel, carDoorHandle);

  for (const [wx, wz] of [
    [-1.02, -1.45],
    [1.02, -1.45],
    [-1.02, 1.45],
    [1.02, 1.45],
  ]) {
    const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16)), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.36, wz);
    carGroup.add(tire);
  }

  // Car Headlights, Side Mirrors, Bumpers, Taillights & Chrome Grille
  const carBumperF = new THREE.Mesh(track(new THREE.BoxGeometry(2.16, 0.18, 0.2)), metalDarkMat);
  carBumperF.position.set(0, 0.38, 2.35);
  const carBumperR = carBumperF.clone();
  carBumperR.position.z = -2.35;
  const carGrille = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.2, 0.06)), chromeMat);
  carGrille.position.set(0, 0.68, 2.34);
  const tailMat = track(new THREE.MeshBasicMaterial({ color: 0xb91c1c }));
  const tlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.12, 0.06)), tailMat);
  tlL.position.set(-0.74, 0.72, -2.34);
  const tlR = tlL.clone();
  tlR.position.x = 0.74;
  const mirrorL = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.1, 0.12)), carPaintMat);
  mirrorL.position.set(-1.14, 1.06, 0.65);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 1.14;

  const carHeadlightGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x3f434a }));
  const hlMeshL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.14, 0.06)), carHeadlightGlowMat);
  hlMeshL.position.set(-0.72, 0.72, 2.34);
  const hlMeshR = hlMeshL.clone();
  hlMeshR.position.x = 0.72;

  const carHeadlightL = new THREE.SpotLight(0xfff5d6, 0, 38, Math.PI / 3.8, 0.55, 1.1);
  carHeadlightL.position.set(-0.72, 0.74, 2.4);
  carHeadlightL.target.position.set(-0.9, 1.1, 16.0);
  const carHeadlightR = new THREE.SpotLight(0xfff5d6, 0, 38, Math.PI / 3.8, 0.55, 1.1);
  carHeadlightR.position.set(0.72, 0.74, 2.4);
  carHeadlightR.target.position.set(0.9, 1.1, 16.0);

  // Volumetric additive headlight beam cones for rainy midnight atmosphere
  const carHeadlightBeams = new THREE.Group();
  carHeadlightBeams.visible = false;
  const beamGeo = track(new THREE.ConeGeometry(2.85, 14.0, 20, 1, true));
  beamGeo.translate(0, -7.0, 0);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfff0c4,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  const beamL = new THREE.Mesh(beamGeo, beamMat);
  beamL.position.set(-0.72, 0.74, 2.42);
  beamL.rotation.x = 0.03;
  const beamR = new THREE.Mesh(beamGeo, beamMat);
  beamR.position.set(0.72, 0.74, 2.42);
  beamR.rotation.x = 0.03;
  carHeadlightBeams.add(beamL, beamR);

  carGroup.add(
    carChassis,
    carRoof,
    carHood,
    carWindshield,
    carBackGlass,
    carWiperL,
    carWiperR,
    carSeatL,
    carSeatLBack,
    carSeatR,
    carSeatRBack,
    carWheelRim,
    carWheelSpoke,
    carCenterConsole,
    carShifter,
    carDash,
    carDashGlow,
    carBriefcase,
    carPhoneGroup,
    carMirrorHousing,
    carMirrorPlane,
    carDoorPivot,
    carBumperF,
    carBumperR,
    carGrille,
    tlL,
    tlR,
    mirrorL,
    mirrorR,
    hlMeshL,
    hlMeshR,
    carHeadlightL,
    carHeadlightL.target,
    carHeadlightR,
    carHeadlightR.target,
    carHeadlightBeams
  );
  group.add(carGroup);
  addBoxCollider(1, -1.4, 26.2, 2.25, 4.7, 'escape_car_col');
  interactables.push({
    id: 'escape_car',
    kind: 'escape_car',
    label: 'Chiếc Xe Ô Tô Ngoài Sân',
    subLabel: 'Leo lên xe để trốn thoát khỏi căn nhà',
    room: 'front_yard',
    floor: 1,
    position: new THREE.Vector3(-2.6, 1.0, 26.2),
    radius: 3.3,
    mesh: carChassis,
  });

  // Pooled 3D Midnight Rain Streaks (zero allocation in render loop)
  const RAIN_COUNT = 420;
  const rainPositions = new Float32Array(RAIN_COUNT * 6);
  const rainOffsets = new Float32Array(RAIN_COUNT * 4); // x, y, z, speed
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainOffsets[i * 4 + 0] = (Math.random() - 0.5) * 24;
    rainOffsets[i * 4 + 1] = Math.random() * 12;
    rainOffsets[i * 4 + 2] = (Math.random() - 0.5) * 24;
    rainOffsets[i * 4 + 3] = 16 + Math.random() * 8;
  }
  const rainGeo = track(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = track(
    new THREE.LineBasicMaterial({
      color: 0x9ab4d4,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const rainStreaks = new THREE.LineSegments(rainGeo, rainMat);
  rainStreaks.frustumCulled = false;
  rainStreaks.visible = false;
  group.add(rainStreaks);

  const updateRain = (dt: number, camPos: THREE.Vector3, active: boolean) => {
    rainStreaks.visible = active;
    if (!active) return;
    const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < RAIN_COUNT; i++) {
      const idx4 = i * 4;
      rainOffsets[idx4 + 1] -= rainOffsets[idx4 + 3] * dt;
      if (rainOffsets[idx4 + 1] < -1.8) {
        rainOffsets[idx4 + 1] += 12.0;
        rainOffsets[idx4 + 0] = (Math.random() - 0.5) * 26;
        rainOffsets[idx4 + 2] = (Math.random() - 0.5) * 26;
      }
      const rx = camPos.x + rainOffsets[idx4 + 0];
      const ry = Math.max(0.05, camPos.y - 1.4 + rainOffsets[idx4 + 1]);
      const rz = camPos.z + rainOffsets[idx4 + 2];
      // Prevent any raindrop streak from rendering inside the roofed 36m x 27m manor footprint
      const insideHouse = rx > -18.15 && rx < 18.15 && rz > -13.55 && rz < 13.55;
      const idx6 = i * 6;
      if (insideHouse) {
        arr[idx6 + 0] = 0;
        arr[idx6 + 1] = -50;
        arr[idx6 + 2] = 0;
        arr[idx6 + 3] = 0;
        arr[idx6 + 4] = -50;
        arr[idx6 + 5] = 0;
      } else {
        arr[idx6 + 0] = rx;
        arr[idx6 + 1] = ry;
        arr[idx6 + 2] = rz;
        arr[idx6 + 3] = rx - 0.06;
        arr[idx6 + 4] = ry + 0.62;
        arr[idx6 + 5] = rz - 0.04;
      }
    }
    posAttr.needsUpdate = true;
  };

  // Pooled Interior Dust Motes (zero allocation in render loop)
  const DUST_COUNT = 120;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustOffsets = new Float32Array(DUST_COUNT * 4); // ox, oy, oz, phase
  for (let i = 0; i < DUST_COUNT; i++) {
    let ox = (Math.random() - 0.5) * 14;
    let oz = (Math.random() - 0.5) * 14;
    if (Math.hypot(ox, oz) < 1.35) {
      ox += ox >= 0 ? 1.5 : -1.5;
    }
    dustOffsets[i * 4 + 0] = ox;
    dustOffsets[i * 4 + 1] = (Math.random() - 0.5) * 2.8;
    dustOffsets[i * 4 + 2] = oz;
    dustOffsets[i * 4 + 3] = Math.random() * Math.PI * 2;
  }
  const dustGeo = track(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = track(
    new THREE.PointsMaterial({
      color: 0xe6dac8,
      size: 0.018,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      fog: false,
    })
  );
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;
  dustPoints.visible = false;
  group.add(dustPoints);

  let dustTime = 0;
  const updateDust = (dt: number, camPos: THREE.Vector3, active: boolean) => {
    dustPoints.visible = active;
    if (!active) return;
    dustTime += dt;
    const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < DUST_COUNT; i++) {
      const i4 = i * 4;
      const ph = dustOffsets[i4 + 3];
      dustOffsets[i4 + 1] += Math.sin(dustTime * 0.7 + ph) * dt * 0.06;
      const i3 = i * 3;
      arr[i3 + 0] = camPos.x + dustOffsets[i4 + 0] + Math.cos(dustTime * 0.35 + ph) * 0.14;
      arr[i3 + 1] = camPos.y + dustOffsets[i4 + 1];
      arr[i3 + 2] = camPos.z + dustOffsets[i4 + 2] + Math.sin(dustTime * 0.3 + ph) * 0.14;
    }
    posAttr.needsUpdate = true;
  };

  return {
    group,
    collidersByFloor,
    wallCollidersByFloor,
    interactables,
    flickerLights,
    pendulum,
    antidoteMesh,
    safeDoorPivot,
    musicBoxLid,
    clockHourHand: hourPivot,
    clockMinuteHand: minPivot,
    clockDrawer,
    secretBoxLid,
    epilogueGroup,
    dollHeadGroup,
    kidsShadow,
    kidsShadowLight,
    washerGroup,
    washerDrum,
    washerDoorPivot,
    diningChairSlide,
    diningExtraBowls,
    atticShadow,
    musicDoorItem,
    bedroomDoorItem,
    bedroomCabinetDoorL,
    bedroomCabinetDoorR,
    basementDoorPivot,
    basementLight,
    basementBloodPool,
    bedroomTrueLight,
    childApparitionGroup,
    childApparitionLight,
    phantomWifeGroup,
    dynamicDropsGroup,
    frontDoorItem,
    shedDoorItem,
    dirtMoundRaised,
    dirtMoundDug,
    shovelMesh,
    workbenchSlotMeshes,
    workbenchAssembledShotgun,
    workbenchShellMesh,
    escapeKeyItem,
    escapeKeyMesh,
    carGroup,
    carDoorPivot,
    carHeadlightL,
    carHeadlightR,
    carHeadlightBeams,
    carHeadlightGlowMat,
    carMirrorPlane,
    carDashGlow,
    moonDirLight,
    introWindowLight,
    introWindowGlassMat,
    introWindowSilhouette,
    introLivingBriefcase,
    introHungCoat,
    carBriefcase,
    carPhoneGroup,
    carPhoneScreenMat,
    carWiperL,
    carWiperR,
    streetLights,
    rainStreaks,
    generatorGroup,
    generatorBasePos,
    generatorLight,
    generatorIndicatorMat,
    generatorLeverPivot,
    bathroomTeddyMesh,
    cribTeddyMesh,
    cribLetterMesh,
    graveMoundRaised,
    graveMoundDug,
    boltCuttersMesh,
    atticCabDoorL,
    atticCabDoorR,
    atticCabChainGroup,
    atticStunGunMesh,
    atticTranqDartMeshes,
    powerLights,
    powerGlowObjects,
    powerBulbMats,
    powerEmissiveMats,
    clueDimLights,
    moonGlassMat,
    moonShaftMat,
    gardenMoonLight,
    drivewayMoonLight,
    updateRain,
    updateDust,
    setMirrorCleared: (cleared: boolean) => {
      mirrorMat.map = cleared ? mirrorClearTex : mirrorFogTex;
      mirrorMat.roughness = cleared ? 0.12 : 0.22;
      mirrorMat.needsUpdate = true;
    },
    setPortraitRevealed: (revealed: boolean) => {
      wpMat.map = revealed ? portraitSecretTex : portraitTex;
      wpMat.needsUpdate = true;
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
