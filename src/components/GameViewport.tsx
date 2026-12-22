import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { HorrorAudioEngine } from '../game/audio';
import { createHeldItemRig } from '../game/heldItemViewModel';
import { buildHouseScene, BuiltHouse } from '../game/houseBuilder';
import {
  ATTIC_Y,
  BASEMENT_Y,
  createEightClues,
  FLOOR_2_Y,
  getFloorIndexFromY,
  getRoomAt,
  getSurfaceYAt,
  hasLineOfSight,
  resolveCircleAABBs,
  SAFE_CODE,
  TRUE_SAFE_CODE,
} from '../game/houseLayout';
import {
  AABB,
  ClueEntry,
  EndingStage,
  GamePhase,
  HudSnapshot,
  InteractableItem,
  InventoryItem,
  JournalEntry,
  PhoneNotification,
  ReadableNote,
} from '../game/types';
import { WifeAIController, WifeAIEvents } from '../game/wifeAI';
import { createWifeModel, WifeCharacterRig, WifePose } from '../game/wifeModel';

export interface GameViewportHandle {
  startGame: () => void;
  restartGame: () => void;
  skipIntro: () => void;
  exitToTitle: () => void;
  resumePlay: () => void;
  openJournal: () => void;
  solvePastTimeline: () => void;
  solveTornPaper: () => void;
  solvePhotoOrder: () => void;
  solveCalendarRiddle: () => void;
  selectInventorySlot: (idx: number) => void;
  useInventorySlot: (idx: number) => void;
  dropSelectedItem: () => void;
  finishCabinetSecrets: () => void;
  submitSafeCode: (code: string) => boolean;
  submitPortraitCode: (code: string) => boolean;
  solveClockPuzzle: () => void;
  solveWordBoxPuzzle: () => void;
  solveShedPuzzle: () => void;
  solveAtticCarton: () => void;
  solveBedroomCabinet: () => void;
  solveStudyDrawer: () => void;
  placeShotgunPiece: (slotIndex: number) => [boolean, boolean, boolean, boolean];
  claimShotgun: () => void;
  fireShotgun: () => void;
  generatorConnectWire: () => void;
  generatorWrongWire: () => void;
  generatorStartRestore: () => void;
  toggleMute: () => void;
  setSfxVolume: (volume: number) => void;
  setMusicVolume: (volume: number) => void;
  previewSfx: () => void;
  previewMusic: () => void;
  setVirtualMove: (forward: number, strafe: number) => void;
  addLookDelta: (dx: number, dy: number) => void;
  triggerInteract: () => void;
  toggleFlashlight: () => void;
  toggleCrouch: () => void;
  setVirtualSprint: (active: boolean) => void;
}

interface GameViewportProps {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenNote: (note: ReadableNote) => void;
  onOpenJournal: () => void;
  onOpenTornPaper: () => void;
  onOpenPhotoOrder: () => void;
  onOpenDateRiddle: () => void;
  onOpenClock: () => void;
  onOpenWordBox: (hasDiary: boolean) => void;
  onOpenSafe: () => void;
  onOpenPortrait: (unlocked: boolean) => void;
  onOpenCabinetSecrets: () => void;
  onOpenShedPuzzle: () => void;
  onOpenAtticCarton: () => void;
  onOpenBedroomPromise: () => void;
  onOpenStudyTimeline: () => void;
  onOpenShotgunBench: (placed: [boolean, boolean, boolean, boolean]) => void;
  onOpenGenerator: () => void;
}

const EYE_STAND = 1.64;
const EYE_CROUCH = 1.05;
const BATTERY_DURATION_SECONDS = 600; // 10 minutes continuous flashlight life

export const GameViewport = React.forwardRef<GameViewportHandle, GameViewportProps>(
  (
    {
      onHudUpdate,
      onOpenNote,
      onOpenJournal,
      onOpenTornPaper,
      onOpenPhotoOrder,
      onOpenDateRiddle,
      onOpenClock,
      onOpenWordBox,
      onOpenSafe,
      onOpenPortrait,
      onOpenCabinetSecrets,
      onOpenShedPuzzle,
      onOpenAtticCarton,
      onOpenBedroomPromise,
      onOpenStudyTimeline,
      onOpenShotgunBench,
      onOpenGenerator,
    },
    ref
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const callbacksRef = useRef({
      onHudUpdate,
      onOpenNote,
      onOpenJournal,
      onOpenTornPaper,
      onOpenPhotoOrder,
      onOpenDateRiddle,
      onOpenClock,
      onOpenWordBox,
      onOpenSafe,
      onOpenPortrait,
      onOpenCabinetSecrets,
      onOpenShedPuzzle,
      onOpenAtticCarton,
      onOpenBedroomPromise,
      onOpenStudyTimeline,
      onOpenShotgunBench,
      onOpenGenerator,
    });
    callbacksRef.current = {
      onHudUpdate,
      onOpenNote,
      onOpenJournal,
      onOpenTornPaper,
      onOpenPhotoOrder,
      onOpenDateRiddle,
      onOpenClock,
      onOpenWordBox,
      onOpenSafe,
      onOpenPortrait,
      onOpenCabinetSecrets,
      onOpenShedPuzzle,
      onOpenAtticCarton,
      onOpenBedroomPromise,
      onOpenStudyTimeline,
      onOpenShotgunBench,
      onOpenGenerator,
    };

    const controlApiRef = useRef<GameViewportHandle | null>(null);

    useImperativeHandle(ref, () => ({
      startGame: () => controlApiRef.current?.startGame(),
      restartGame: () => controlApiRef.current?.restartGame(),
      skipIntro: () => controlApiRef.current?.skipIntro(),
      exitToTitle: () => controlApiRef.current?.exitToTitle(),
      resumePlay: () => controlApiRef.current?.resumePlay(),
      openJournal: () => controlApiRef.current?.openJournal(),
      solvePastTimeline: () => controlApiRef.current?.solvePastTimeline(),
      solveTornPaper: () => controlApiRef.current?.solveTornPaper(),
      solvePhotoOrder: () => controlApiRef.current?.solvePhotoOrder(),
      solveCalendarRiddle: () => controlApiRef.current?.solveCalendarRiddle(),
      selectInventorySlot: (idx: number) => controlApiRef.current?.selectInventorySlot(idx),
      useInventorySlot: (idx: number) => controlApiRef.current?.useInventorySlot(idx),
      dropSelectedItem: () => controlApiRef.current?.dropSelectedItem(),
      finishCabinetSecrets: () => controlApiRef.current?.finishCabinetSecrets(),
      submitSafeCode: (code: string) => controlApiRef.current?.submitSafeCode(code) ?? false,
      submitPortraitCode: (code: string) => controlApiRef.current?.submitPortraitCode(code) ?? false,
      solveClockPuzzle: () => controlApiRef.current?.solveClockPuzzle(),
      solveWordBoxPuzzle: () => controlApiRef.current?.solveWordBoxPuzzle(),
      solveShedPuzzle: () => controlApiRef.current?.solveShedPuzzle(),
      solveAtticCarton: () => controlApiRef.current?.solveAtticCarton(),
      solveBedroomCabinet: () => controlApiRef.current?.solveBedroomCabinet(),
      solveStudyDrawer: () => controlApiRef.current?.solveStudyDrawer(),
      placeShotgunPiece: (slotIndex: number) =>
        controlApiRef.current?.placeShotgunPiece(slotIndex) ?? [false, false, false, false],
      claimShotgun: () => controlApiRef.current?.claimShotgun(),
      fireShotgun: () => controlApiRef.current?.fireShotgun(),
      generatorConnectWire: () => controlApiRef.current?.generatorConnectWire(),
      generatorWrongWire: () => controlApiRef.current?.generatorWrongWire(),
      generatorStartRestore: () => controlApiRef.current?.generatorStartRestore(),
      toggleMute: () => controlApiRef.current?.toggleMute(),
      setSfxVolume: (volume: number) => controlApiRef.current?.setSfxVolume(volume),
      setMusicVolume: (volume: number) => controlApiRef.current?.setMusicVolume(volume),
      previewSfx: () => controlApiRef.current?.previewSfx(),
      previewMusic: () => controlApiRef.current?.previewMusic(),
      setVirtualMove: (forward: number, strafe: number) =>
        controlApiRef.current?.setVirtualMove(forward, strafe),
      addLookDelta: (dx: number, dy: number) => controlApiRef.current?.addLookDelta(dx, dy),
      triggerInteract: () => controlApiRef.current?.triggerInteract(),
      toggleFlashlight: () => controlApiRef.current?.toggleFlashlight(),
      toggleCrouch: () => controlApiRef.current?.toggleCrouch(),
      setVirtualSprint: (active: boolean) => controlApiRef.current?.setVirtualSprint(active),
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x040b0b);
      scene.fog = new THREE.FogExp2(0x040b0b, 0.019);

      const camera = new THREE.PerspectiveCamera(
        70,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        120
      );
      camera.rotation.order = 'YXZ';

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
      scene.environmentIntensity = 0.24;
      roomEnv.dispose();
      pmrem.dispose();

      const hemiLight = new THREE.HemisphereLight(0x2e374a, 0x120b09, 0.26);
      scene.add(hemiLight);

      const flashlight = new THREE.SpotLight(0xfff1dc, 5.4, 18, Math.PI / 5.2, 0.55, 1.45);
      flashlight.position.set(0.12, -0.08, 0.05);
      flashlight.target.position.set(0, -0.1, -6);
      if (!isSoftwareGl) {
        flashlight.castShadow = true;
        flashlight.shadow.mapSize.set(1024, 1024);
        flashlight.shadow.bias = -0.0004;
        flashlight.shadow.normalBias = 0.02;
      }
      camera.add(flashlight);
      camera.add(flashlight.target);

      // Subtle Volumetric Flashlight Beam Cone (cheap additive gradient, zero extra shadow cost)
      const beamCanvas = document.createElement('canvas');
      beamCanvas.width = 64;
      beamCanvas.height = 128;
      const bCtx = beamCanvas.getContext('2d')!;
      const bGrad = bCtx.createLinearGradient(0, 0, 0, 128);
      bGrad.addColorStop(0, 'rgba(255, 240, 210, 0.24)');
      bGrad.addColorStop(0.45, 'rgba(255, 232, 196, 0.08)');
      bGrad.addColorStop(1, 'rgba(255, 224, 180, 0.0)');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(0, 0, 64, 128);
      const beamTex = new THREE.CanvasTexture(beamCanvas);
      beamTex.colorSpace = THREE.SRGBColorSpace;
      const beamGeo = new THREE.CylinderGeometry(0.055, 1.45, 5.8, 16, 1, true);
      beamGeo.rotateX(Math.PI / 2);
      beamGeo.translate(0, 0, -2.95);
      const beamMat = new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const flashlightBeamMesh = new THREE.Mesh(beamGeo, beamMat);
      flashlightBeamMesh.position.set(0.12, -0.08, -0.06);
      camera.add(flashlightBeamMesh);

      // GPU-only subtle UnrealBloomPass for candle flames, sconces, headlights & red eyes
      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      if (!isSoftwareGl) {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        composer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight)),
          0.2,
          0.42,
          0.9
        );
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
      }

      // 1st-Person Held Item & Hand Viewmodel Rig (displays every equipped item + weapons)
      const heldItemRig = createHeldItemRig();
      camera.add(heldItemRig.root);

      // World-space Electric Arc Beam Tracer (Stun Gun -> Wife)
      const beamBoltPts = Array.from({ length: 10 }, () => new THREE.Vector3());
      const beamBoltGeo = new THREE.BufferGeometry().setFromPoints(beamBoltPts);
      const beamBoltMat = new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.96,
      });
      const electricBeamLine = new THREE.Line(beamBoltGeo, beamBoltMat);
      electricBeamLine.visible = false;
      scene.add(electricBeamLine);

      // World-space Flying Tranquilizer Dart Projectile
      const flyingDartMesh = new THREE.Group();
      const fdVialMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      });
      const fdTipMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.25, metalness: 0.9 });
      const fdFinMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
      const fdVial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8), fdVialMat);
      fdVial.rotation.x = Math.PI / 2;
      const fdTip = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.075, 8), fdTipMat);
      fdTip.rotation.x = -Math.PI / 2;
      fdTip.position.z = -0.12;
      const fdFin = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.068, 6), fdFinMat);
      fdFin.rotation.x = Math.PI / 2;
      fdFin.position.z = 0.115;
      flyingDartMesh.add(fdVial, fdTip, fdFin);
      flyingDartMesh.visible = false;
      flyingDartMesh.scale.setScalar(1.35);
      scene.add(flyingDartMesh);

      scene.add(camera);

      // Rearview Mirror Live Reflection RenderTarget + Rear Camera
      const mirrorRenderTarget = new THREE.WebGLRenderTarget(256, 128);
      mirrorRenderTarget.texture.repeat.set(-1, 1);
      mirrorRenderTarget.texture.offset.set(1, 0);
      const mirrorCam = new THREE.PerspectiveCamera(42, 2.0, 0.2, 70);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const house: BuiltHouse = buildHouseScene(maxAniso, isSoftwareGl);
      scene.add(house.group);

      const wifeModel: WifeCharacterRig = createWifeModel(maxAniso);
      scene.add(wifeModel.root);

      const audio = new HorrorAudioEngine();
      try {
        const savedSfx = Number(window.localStorage.getItem('tsw_sfx_volume'));
        if (Number.isFinite(savedSfx) && savedSfx >= 0 && savedSfx <= 1 && window.localStorage.getItem('tsw_sfx_volume') !== null) {
          audio.setSfxVolume(savedSfx);
        }
        const savedMusic = Number(window.localStorage.getItem('tsw_music_volume'));
        if (Number.isFinite(savedMusic) && savedMusic >= 0 && savedMusic <= 1 && window.localStorage.getItem('tsw_music_volume') !== null) {
          audio.setMusicVolume(savedMusic);
        }
      } catch {
        // ignore storage access issues
      }
      const wifeAI = new WifeAIController();

      const MAX_LIVES = 5;
      let lives = MAX_LIVES;
      let clues: ClueEntry[] = createEightClues();
      let phase: GamePhase = 'title';
      let endingStage: EndingStage = 'none';
      let endingBranch: 'bad' | 'true' = 'bad';
      let endingTimer = 0;
      let blackoutOpacity = 0;
      let blackoutWhisper: string | null = null;
      let vignetteOpacity = 0;
      let staticNoiseOpacity = 0;
      let screenBlurPx = 0;
      let cameraRoll = 0;
      let wifePose: WifePose = 'normal';
      let trueCutsceneLineShown = false;
      let cabinetDoorsOpen = false;
      let badOfferSobPlayed = false;
      let badOfferPointed = false;
      let badApproachStep = 0;
      let badRetreatStep = 0;
      let whisperPlayed = false;
      let basementDoorClosedInCutscene = false;
      let basementLockPlayed = false;
      let throwThrustPlayed = false;
      let throwThudStep = 0;
      let promiseLineStep = 0;
      let knifeDarknessBlacked = false;
      let knifeStrikeStep = 0;
      let knifeChairDragged = false;
      let knifeMusicBoxPlayed = false;
      let houseLightsBlackout = false;
      let houseLightsWildFlicker = false;
      type PowerOutageState = 'normal' | 'flickering' | 'out';
      let powerOutageState: PowerOutageState = 'normal';
      let powerOutageCountdown = 55 + Math.random() * 40;
      let powerFlickerTimer = 0;
      let powerFlickerPulsesPlayed = 0;
      let powerBanner: { type: 'out' | 'restored'; title: string; subtitle: string } | null = null;
      let powerBannerTimer = 0;
      let generatorVibeTimer = 0;
      let titleLightingApplied = false;

      const playerPos = new THREE.Vector3(0, EYE_STAND, 11.6);
      let playerGroundY = 0;
      let yaw = 0;
      let pitch = 0;
      let currentEyeY = EYE_STAND;
      let stamina = 100;
      let noiseLevel = 0;
      let flashlightOn = true;
      let hasFlashlight = true;
      let flashlightBattery = 100;
      let flashlightFlickering = false;
      let lowBatteryShutoffCooldown = 14;
      let isCrouching = false;
      let isHiding = false;
      let hidingWardrobe: InteractableItem | null = null;
      let hidingSpotThreat = false;
      const dragStartPos = new THREE.Vector3();
      const dragEndPos = new THREE.Vector3();
      let hideCaughtSpot: InteractableItem | null = null;
      let hideCaughtStep = 0;
      let hideIsUnderBed = false;
      const hideStandPos = new THREE.Vector3();
      const hideInsideCamPos = new THREE.Vector3();
      let hideDirX = 0;
      let hideDirZ = 1;
      let hideOrigDoorRotY = 0.32;
      let hideOrigCurtainX = -0.48;
      let hideOrigCurtainRotZ = 0;

      // 3-Slot Inventory + Permanent Journal Archive
      const FLASHLIGHT_ITEM: InventoryItem = {
        id: 'flashlight_main',
        category: 'flashlight',
        label: 'Đèn Pin',
        description: 'Pin tối đa 10 phút · [F] Bật/tắt · [R] Nạp pin',
        droppable: true,
        usable: false,
      };
      let inventorySlots: (InventoryItem | null)[] = [{ ...FLASHLIGHT_ITEM }, null, null];
      let selectedSlot = 0;
      let journalEntries: JournalEntry[] = [];
      let pastTimelineSolved = false;

      // Puzzle inventory & state
      let hasMusicBoxKey = false;
      let hasKitchenKey = false;
      let hasDeskKey = false;
      let hasCalendar = false;
      let hasDiary = false;
      let hasAntidote = false;
      let mirrorCleared = false;
      let bathroomSolved = false;
      let tornPapersFound: [boolean, boolean, boolean] = [false, false, false];
      let tornPaperSolved = false;
      let clockSolved = false;
      let secretBoxSolved = false;
      let portraitUnlocked = false;
      let toiletFlushed = false;
      let hasTeddyBear = false;
      let cribTeddyPlaced = false;
      let babyGraveDug = false;
      let safeUnlocked = false;
      let musicBoxActiveUntil = 0;
      let elapsedSeconds = 0;

      // Escape Ending inventory & sequence state
      let hasShovel = false;
      let shotgunPieces: [boolean, boolean, boolean, boolean] = [false, false, false, false];
      let workbenchPlaced: [boolean, boolean, boolean, boolean] = [false, false, false, false];
      let hasShotgun = false;
      let shotgunAmmo = 0;
      let hasFrontDoorKey = false;
      let hasBoltCutters = false;
      let atticCabUnlocked = false;
      let atticCabDoorOpenT = 0;
      let stunGunCharges = 0;
      let tranqDartCount = 0;
      let weaponRecoil = 0;
      let electricBeamTimer = 0;
      const electricBeamStart = new THREE.Vector3();
      const electricBeamEnd = new THREE.Vector3();
      let electricBurstCooldown = 0;
      let flyingDartActive = false;
      const flyingDartPos = new THREE.Vector3();
      const flyingDartTarget = new THREE.Vector3();
      let flyingDartWillHit = false;
      let atticDiaryRead = false;
      let bedroomPhotoRead = false;
      let studyHospitalRead = false;
      let studySlipsFound: [boolean, boolean, boolean] = [false, false, false];
      let escapeTimer: number | null = null;
      let shotgunReadyBannerTimer = 0;

      // Shared geometries & materials for dropped 3D inventory items
      const dropPouchGeo = new THREE.BoxGeometry(0.24, 0.11, 0.18);
      const dropStrapGeo = new THREE.BoxGeometry(0.25, 0.03, 0.05);
      const dropRingGeo = new THREE.RingGeometry(0.16, 0.2, 16);
      const dropPouchMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.78 });
      const dropStrapMat = new THREE.MeshStandardMaterial({ color: 0xd4a36a, roughness: 0.3, metalness: 0.75 });
      const dropRingMat = new THREE.MeshBasicMaterial({ color: 0xf2ca7e, transparent: true, opacity: 0.65 });

      // Dynamic Hallucination Director state
      let hallucinationCooldown = 18;
      let activeHallucination: 'none' | 'child' | 'phantom_wife' = 'none';
      let activeHallucinationTimer = 0;
      const hallucinationPos = new THREE.Vector3();
      let confrontLineStep = 0;
      let shotgunRecoil = 0;
      let shotgunFlashTimer = 0;
      let lastTickMoving = false;
      let lastTickSprinting = false;
      let chaseGroanCooldown = 0;
      let chaseShriekPlayed = false;
      let carDoorDone = false;
      let carEngineDone = false;
      let carMirrorLooked = false;
      let carWhispered = false;
      let carEndingBgmStarted = false;
      let gameoverRushShrieked = false;
      let gameoverRushCaught = false;
      let mirrorRenderCounter = 0;

      // 5 Empty Horror Room dynamic event states
      let kidsShadowTriggered = false;
      let kidsFlickerTimer = 0;
      let washerTriggered = false;
      let washerSpinning = false;
      let washerOpened = false;
      let diningChairSlid = false;
      let diningLeftOrLookedAway = false;
      let diningExtraRevealed = false;
      let inMusicRoom = false;
      let pianoPlaying = false;
      let musicSlamTriggered = false;
      let atticShadowActive = false;
      let atticShadowT = 0;
      let atticEventCooldown = 0;
      let atticCeilingStepCooldown = 14;

      let wifeDialogue: string | null = null;
      let wifeDialogueTimer = 0;
      let protagonistDialogue: string | null = null;
      let protagonistDialogueTimer = 0;
      let phoneNotification: PhoneNotification | null = null;
      let introWarningBanner: string | null = null;
      let introStepFlag = 0;
      let introFootstepAccum = 0;
      let systemAlert: string | null = null;
      let systemAlertTimer = 0;

      let jumpScareActive = false;
      let jumpScareTimer = 0;
      let jumpScareCooldown = 14;
      let jumpScareCaption: string | null = null;

      const keys: Record<string, boolean> = {};
      let virtualForward = 0;
      let virtualStrafe = 0;
      let virtualSprint = false;
      let pointerLocked = false;
      let draggingLook = false;
      let lastMouseX = 0;
      let lastMouseY = 0;
      let currentTarget: InteractableItem | null = null;
      let headBobPhase = 0;
      let footNoisePulseTimer = 0;

      const _forward = new THREE.Vector3();
      const _right = new THREE.Vector3();
      const _move = new THREE.Vector3();
      const _camDir = new THREE.Vector3();
      const _toItem = new THREE.Vector3();
      const _soundPos = new THREE.Vector3();
      const _introCamPos = new THREE.Vector3();
      const _introLookTarget = new THREE.Vector3();
      const _clock = new THREE.Clock();

      const getFloorColliders = (floor: 1 | 2 | 3): AABB[] =>
        floor === 1
          ? house.collidersByFloor.floor1
          : floor === 2
            ? house.collidersByFloor.floor2
            : house.collidersByFloor.floor3;

      const getFloorWalls = (floor: 1 | 2 | 3): AABB[] =>
        floor === 1
          ? house.wallCollidersByFloor.floor1
          : floor === 2
            ? house.wallCollidersByFloor.floor2
            : house.wallCollidersByFloor.floor3;

      const initialDoorBounds: Record<string, AABB> = {};
      for (const item of house.interactables) {
        if (
          (item.kind === 'door' || item.kind === 'front_door' || item.kind === 'shed_door') &&
          item.doorColliderIndex !== undefined
        ) {
          const list = getFloorColliders(item.floor);
          initialDoorBounds[item.id] = { ...list[item.doorColliderIndex] };
        }
      }

      const setDoorOpenState = (item: InteractableItem, open: boolean) => {
        item.isOpen = open;
        if (item.doorColliderIndex !== undefined) {
          const list = getFloorColliders(item.floor);
          if (open) {
            list[item.doorColliderIndex] = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 };
          } else if (initialDoorBounds[item.id]) {
            list[item.doorColliderIndex] = { ...initialDoorBounds[item.id] };
          }
        }
      };

      const setAlert = (msg: string, dur = 4.2) => {
        systemAlert = msg;
        systemAlertTimer = dur;
      };

      const setWifeLine = (msg: string, dur = 4.8) => {
        wifeDialogue = msg;
        wifeDialogueTimer = dur;
      };

      const setProtagonistLine = (msg: string, dur = 3.8) => {
        protagonistDialogue = msg;
        protagonistDialogueTimer = dur;
      };

      const markClueFound = (clueId: string) => {
        const c = clues.find((x) => x.id === clueId);
        if (c) c.found = true;
      };

      const archiveJournalEntry = (entry: JournalEntry) => {
        if (!journalEntries.some((j) => j.id === entry.id)) {
          journalEntries.push(entry);
        }
      };

      const syncBagCapabilities = () => {
        const ids = new Set(inventorySlots.filter(Boolean).map((s) => s!.id));
        hasFlashlight = ids.has('flashlight_main');
        if (!hasFlashlight) {
          flashlightOn = false;
          flashlight.intensity = 0;
        }
        hasKitchenKey = ids.has('kitchen_key_item');
        hasMusicBoxKey = ids.has('musicbox_key_item');
        hasDeskKey = ids.has('desk_key_item');
        hasShovel = ids.has('shovel_item');
        hasTeddyBear = ids.has('teddy_bear_item');
        hasAntidote = ids.has('antidote_item');
        hasBoltCutters = ids.has('bolt_cutters_item');
        const stunItem = inventorySlots.find((s) => s?.id === 'stun_gun_item');
        stunGunCharges = stunItem ? (stunItem.charges ?? 0) : 0;
        tranqDartCount = inventorySlots.filter((s) => s?.id === 'tranq_dart_0' || s?.id === 'tranq_dart_1').length;
        for (let i = 0; i < 4; i++) {
          shotgunPieces[i] = workbenchPlaced[i] || ids.has(`shotgun_part_${i}`);
        }
        if (ids.has('front_door_key_item')) hasFrontDoorKey = true;
      };

      const addToInventory = (item: InventoryItem): boolean => {
        const existingIdx = inventorySlots.findIndex((s) => s?.id === item.id);
        if (existingIdx !== -1) {
          selectedSlot = existingIdx;
          syncBagCapabilities();
          return true;
        }
        const emptyIdx = inventorySlots.findIndex((s) => s === null);
        if (emptyIdx === -1) {
          audio.playDoorLock();
          setAlert('Túi đồ đã đầy (3/3 ô)! Nhấn [Q] để bỏ bớt món đang chọn trước khi nhặt.', 4.4);
          return false;
        }
        inventorySlots[emptyIdx] = item;
        selectedSlot = emptyIdx;
        syncBagCapabilities();
        emitHud();
        return true;
      };

      const removeFromInventoryById = (id: string) => {
        for (let i = 0; i < inventorySlots.length; i++) {
          if (inventorySlots[i]?.id === id) {
            inventorySlots[i] = null;
          }
        }
        syncBagCapabilities();
      };

      const buildDroppedMesh = (x: number, groundY: number, z: number) => {
        const g = new THREE.Group();
        g.position.set(x, groundY + 0.055, z);
        const box = new THREE.Mesh(dropPouchGeo, dropPouchMat);
        const strap = new THREE.Mesh(dropStrapGeo, dropStrapMat);
        strap.position.y = 0.052;
        const ring = new THREE.Mesh(dropRingGeo, dropRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = -0.048;
        const dropBeacon = new THREE.PointLight(0xffd088, 0.72, 2.8, 1.8);
        dropBeacon.position.y = 0.35;
        g.add(box, strap, ring, dropBeacon);
        house.dynamicDropsGroup.add(g);
        return g;
      };

      const dropSelectedItem = () => {
        if (phase !== 'playing' || isCutsceneLocked() || isHiding) return;
        const item = inventorySlots[selectedSlot];
        if (!item) {
          setAlert('Ô túi đồ đang chọn trống.', 2.2);
          return;
        }
        if (!item.droppable) {
          setAlert('Không thể vứt bỏ vật phẩm quan trọng này.', 2.6);
          return;
        }
        inventorySlots[selectedSlot] = null;
        const floorIdx = getFloorIndexFromY(playerGroundY);
        const dropPos = new THREE.Vector3(playerPos.x, playerGroundY + 0.14, playerPos.z);
        const mesh = buildDroppedMesh(dropPos.x, playerGroundY, dropPos.z);
        const dropId = `dropped_${item.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        house.interactables.push({
          id: dropId,
          kind: 'dropped_item',
          label: `Nhặt lại: ${item.label}`,
          subLabel: item.description ?? 'Vật phẩm bạn đã đặt xuống sàn',
          room: getRoomAt(dropPos.x, dropPos.z, playerGroundY).id,
          floor: floorIdx,
          position: dropPos,
          radius: 2.3,
          mesh,
          droppedItem: item,
        });
        audio.playCardboardRustle();
        syncBagCapabilities();
        setAlert(`Đã đặt "${item.label}" xuống sàn.`, 2.8);
        emitHud();
      };

      const useBatteryItem = (preferredSlot?: number): boolean => {
        if (!hasFlashlight) {
          setAlert('Bạn chưa cầm đèn pin trong túi để lắp pin!', 3.2);
          return false;
        }
        let batSlot = -1;
        if (preferredSlot !== undefined && inventorySlots[preferredSlot]?.category === 'battery') {
          batSlot = preferredSlot;
        } else {
          batSlot = inventorySlots.findIndex((s) => s?.category === 'battery');
        }
        if (batSlot === -1) {
          setAlert('Bạn không có pin AA nào trong túi! Hãy tìm quanh nhà.', 3.0);
          return false;
        }
        if (flashlightBattery >= 99) {
          setAlert('Pin đèn pin đã đầy 100%.', 2.4);
          return false;
        }
        inventorySlots[batSlot] = null;
        flashlightBattery = Math.min(100, flashlightBattery + 50);
        flashlightFlickering = flashlightBattery <= 25;
        lowBatteryShutoffCooldown = 16;
        audio.playBatteryInsert();
        setAlert(`Đã thay pin AA! Pin đèn pin hiện tại: ${Math.round(flashlightBattery)}%`, 3.6);
        emitHud();
        return true;
      };

      const triggerJumpscare = (caption: string, duration = 0.72) => {
        if (jumpScareActive || phase !== 'playing') return;
        jumpScareActive = true;
        jumpScareTimer = duration;
        jumpScareCooldown = 18 + Math.random() * 14;
        jumpScareCaption = caption;
        audio.playJumpscareSting();
      };

      const openNoteModal = (note: ReadableNote) => {
        archiveJournalEntry({
          id: note.id ?? `note_${note.title}`,
          title: note.title,
          roomLabel: note.roomLabel ?? note.subtitle ?? 'Ngôi nhà',
          category: note.category ?? 'ghi_chu',
          dateTag: note.dateTag,
          body: note.body.split('\n\n').filter(Boolean),
          collectedAtSec: Math.round(elapsedSeconds),
        });
        phase = 'note_modal';
        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock();
        }
        callbacksRef.current.onOpenNote(note);
        emitHud();
      };

      const aiEvents: WifeAIEvents = {
        onStateChange: (next, prev) => {
          if (endingStage !== 'none') return;
          if (next === 'hunting' && prev !== 'hunting' && jumpScareCooldown <= 4) {
            triggerJumpscare('ĐỪNG HÒNG CHẠY THOÁT!', 0.65);
          }
        },
        onDialogue: (line) => setWifeLine(line, 4.6),
        onHidingThreat: (threat) => {
          if (hidingSpotThreat !== threat) {
            hidingSpotThreat = threat;
            emitHud();
          }
        },
        onCatchInHiding: () => {
          if (phase !== 'playing' || endingStage !== 'none' || !isHiding) return;
          const spot = hidingWardrobe;
          hideCaughtSpot = spot;
          hideIsUnderBed = Boolean(spot?.id.startsWith('hide_under_'));
          isHiding = false;
          hidingWardrobe = null;
          hidingSpotThreat = false;
          endingTimer = 0;
          hideCaughtStep = 0;
          whisperPlayed = false;
          basementDoorClosedInCutscene = false;
          basementLockPlayed = false;
          cameraRoll = 0;
          wifeDialogue = null;
          protagonistDialogue = null;
          jumpScareActive = false;
          jumpScareCaption = null;

          if (spot) {
            hideOrigDoorRotY = spot.mesh.rotation.y;
            hideOrigCurtainX = spot.mesh.position.x;
            hideOrigCurtainRotZ = spot.mesh.rotation.z;
          }

          const inside = spot?.hideInsidePos ?? playerPos;
          const exit = spot?.hideExitPos ?? playerPos;
          let dx = exit.x - inside.x;
          let dz = exit.z - inside.z;
          const len = Math.hypot(dx, dz);
          if (len > 0.05) {
            dx /= len;
            dz /= len;
          } else {
            dx = -Math.sin(yaw);
            dz = -Math.cos(yaw);
          }
          hideDirX = dx;
          hideDirZ = dz;

          const eyeH = spot?.hideEyeY ?? (hideIsUnderBed ? 0.24 : 1.42);
          hideInsideCamPos.set(inside.x, playerGroundY + eyeH, inside.z);
          const standDist = hideIsUnderBed ? 2.05 : 1.24;
          hideStandPos.set(inside.x + dx * standDist, playerGroundY, inside.z + dz * standDist);

          dragStartPos.copy(hideInsideCamPos);
          dragEndPos.set(exit.x + dx * 0.72, playerGroundY + 0.26, exit.z + dz * 0.72);

          wifeAI.yaw = Math.atan2(inside.x - wifeAI.position.x, inside.z - wifeAI.position.z);
          wifeAI.state = 'suspicious';
          wifeAI.anger = 55;
          wifeAI.currentSpeed = 0;
          wifePose = hideIsUnderBed ? 'peek_under_bed' : 'peek_wardrobe';
          wifeModel.root.position.copy(wifeAI.position);
          wifeModel.root.rotation.y = wifeAI.yaw;

          audio.playDoorCreak();
          endingStage = 'hide_detect_peek';
          vignetteOpacity = 0.56;
          emitHud();
        },
        onCatchPlayer: () => {
          if (phase !== 'playing' || endingStage !== 'none') return;
          isHiding = false;
          hidingWardrobe = null;
          hidingSpotThreat = false;
          endingTimer = 0;
          whisperPlayed = false;
          basementDoorClosedInCutscene = false;
          basementLockPlayed = false;
          cameraRoll = 0;

          if (lives > 1) {
            lives -= 1;
            endingStage = 'caught_pounce';
            vignetteOpacity = 0.25;
            staticNoiseOpacity = 0;
            screenBlurPx = 0;

            const fwdX = -Math.sin(yaw);
            const fwdZ = -Math.cos(yaw);
            wifeAI.position.set(playerPos.x + fwdX * 0.92, playerGroundY, playerPos.z + fwdZ * 0.92);
            wifeAI.yaw = Math.atan2(playerPos.x - wifeAI.position.x, playerPos.z - wifeAI.position.z);
            wifeAI.state = 'hunting';
            wifeAI.anger = 100;
            wifeAI.currentSpeed = 0;
            wifePose = 'staring';
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;

            audio.playJumpscareSting();
            audio.playGaspScream();
            emitHud();
          } else {
            lives = 0;
            endingStage = 'third_fall';
            vignetteOpacity = 0.35;
            staticNoiseOpacity = 0.85;
            screenBlurPx = 2;
            wifeAI.state = 'hunting';
            wifeAI.anger = 100;
            wifeAI.currentSpeed = 0;
            wifePose = 'staring';
            audio.playStaticNoise();
            audio.playGaspScream();
            emitHud();
          }
        },
        onOpenDoorNear: (wx, wy, wz) => {
          const wFloor = getFloorIndexFromY(wy);
          for (const item of house.interactables) {
            if (item.kind === 'door' && !item.isOpen && item.floor === wFloor) {
              const d = Math.hypot(item.position.x - wx, item.position.z - wz);
              if (d < 2.15) {
                setDoorOpenState(item, true);
                audio.playDoorCreak();
              }
            }
          }
        },
      };

      const resetWorldState = (nextPhase: GamePhase) => {
        lives = MAX_LIVES;
        clues = createEightClues();
        phase = nextPhase;
        endingStage = 'none';
        endingBranch = 'bad';
        endingTimer = 0;
        blackoutOpacity = 0;
        blackoutWhisper = null;
        vignetteOpacity = 0;
        staticNoiseOpacity = 0;
        screenBlurPx = 0;
        cameraRoll = 0;
        wifePose = 'normal';
        trueCutsceneLineShown = false;
        cabinetDoorsOpen = false;
        badOfferSobPlayed = false;
        badOfferPointed = false;
        badApproachStep = 0;
        badRetreatStep = 0;
        whisperPlayed = false;
        basementDoorClosedInCutscene = false;
        basementLockPlayed = false;
        throwThrustPlayed = false;
        throwThudStep = 0;
        promiseLineStep = 0;
        knifeDarknessBlacked = false;
        knifeStrikeStep = 0;
        knifeChairDragged = false;
        knifeMusicBoxPlayed = false;
        virtualForward = 0;
        virtualStrafe = 0;
        virtualSprint = false;
        houseLightsBlackout = false;
        houseLightsWildFlicker = false;
        powerOutageState = 'normal';
        powerOutageCountdown = 55 + Math.random() * 40;
        powerFlickerTimer = 0;
        powerFlickerPulsesPlayed = 0;
        powerBanner = null;
        powerBannerTimer = 0;
        generatorVibeTimer = 0;
        titleLightingApplied = false;
        renderer.toneMappingExposure = 1.12;
        scene.environmentIntensity = 0.28;
        house.moonDirLight.intensity = 0.52;
        house.gardenMoonLight.intensity = 1.35;
        house.drivewayMoonLight.intensity = 1.15;
        house.moonGlassMat.emissiveIntensity = 0.85;
        house.moonShaftMat.opacity = 0.42;
        for (const sl of house.streetLights) sl.intensity = 1.9;
        hemiLight.intensity = 0.22;
        audio.setMuffled(false);

        (scene.background as THREE.Color).setHex(0x030204);
        const expFog = scene.fog as THREE.FogExp2;
        expFog.color.setHex(0x030204);
        expFog.density = 0.068;

        playerGroundY = 0;
        playerPos.set(0, EYE_STAND, 11.6);
        yaw = 0;
        pitch = 0;
        camera.fov = 70;
        camera.updateProjectionMatrix();
        currentEyeY = EYE_STAND;
        stamina = 100;
        noiseLevel = 0;
        footNoisePulseTimer = 0;
        flashlightOn = true;
        hasFlashlight = true;
        flashlightBattery = 100;
        flashlightFlickering = false;
        lowBatteryShutoffCooldown = 14;
        flashlight.intensity = 5.4;
        flashlight.distance = 18;
        isCrouching = false;
        isHiding = false;
        hidingWardrobe = null;
        hidingSpotThreat = false;
        hideCaughtSpot = null;
        hideCaughtStep = 0;

        inventorySlots = [{ ...FLASHLIGHT_ITEM }, null, null];
        selectedSlot = 0;
        journalEntries = [];
        pastTimelineSolved = false;

        hasMusicBoxKey = false;
        hasKitchenKey = false;
        hasDeskKey = false;
        hasCalendar = false;
        hasDiary = false;
        hasAntidote = false;
        mirrorCleared = false;
        bathroomSolved = false;
        tornPapersFound = [false, false, false];
        tornPaperSolved = false;
        clockSolved = false;
        secretBoxSolved = false;
        portraitUnlocked = false;
        toiletFlushed = false;
        hasTeddyBear = false;
        cribTeddyPlaced = false;
        babyGraveDug = false;
        safeUnlocked = false;
        musicBoxActiveUntil = 0;
        elapsedSeconds = 0;

        hasShovel = false;
        shotgunPieces = [false, false, false, false];
        workbenchPlaced = [false, false, false, false];
        hasShotgun = false;
        shotgunAmmo = 0;
        hasFrontDoorKey = false;
        hasBoltCutters = false;
        atticCabUnlocked = false;
        atticCabDoorOpenT = 0;
        stunGunCharges = 0;
        tranqDartCount = 0;
        weaponRecoil = 0;
        electricBeamTimer = 0;
        electricBurstCooldown = 0;
        flyingDartActive = false;
        flyingDartMesh.visible = false;
        electricBeamLine.visible = false;
        wifeModel.setElectricArcs(false, 0, 0);
        wifeModel.setEmbeddedDart(false);
        atticDiaryRead = false;
        bedroomPhotoRead = false;
        studyHospitalRead = false;
        studySlipsFound = [false, false, false];
        escapeTimer = null;
        shotgunReadyBannerTimer = 0;
        hallucinationCooldown = 18;
        activeHallucination = 'none';
        activeHallucinationTimer = 0;
        house.childApparitionGroup.visible = false;
        house.phantomWifeGroup.visible = false;
        house.dynamicDropsGroup.clear();
        for (let i = house.interactables.length - 1; i >= 0; i--) {
          if (house.interactables[i].kind === 'dropped_item') {
            house.interactables.splice(i, 1);
          }
        }
        confrontLineStep = 0;
        shotgunRecoil = 0;
        shotgunFlashTimer = 0;
        chaseGroanCooldown = 0;
        chaseShriekPlayed = false;
        carDoorDone = false;
        carEngineDone = false;
        carMirrorLooked = false;
        carWhispered = false;
        carEndingBgmStarted = false;
        gameoverRushShrieked = false;
        gameoverRushCaught = false;
        heldItemRig.root.visible = false;
        lastTickMoving = false;
        lastTickSprinting = false;

        kidsShadowTriggered = false;
        kidsFlickerTimer = 0;
        washerTriggered = false;
        washerSpinning = false;
        washerOpened = false;
        diningChairSlid = false;
        diningLeftOrLookedAway = false;
        diningExtraRevealed = false;
        inMusicRoom = false;
        pianoPlaying = false;
        musicSlamTriggered = false;
        atticShadowActive = false;
        atticShadowT = 0;
        atticEventCooldown = 0;
        atticCeilingStepCooldown = 14;
        audio.setEscapeSilence(false);
        audio.stopEscapeChasePulse();
        audio.stopPianoWeddingLoop();
        audio.stopMusicBoxLoop();
        audio.stopCarRainLoop();
        audio.stopExteriorRainLoop();

        wifeDialogue = null;
        wifeDialogueTimer = 0;
        protagonistDialogue = null;
        protagonistDialogueTimer = 0;
        phoneNotification = null;
        introWarningBanner = null;
        introStepFlag = 0;
        introFootstepAccum = 0;
        systemAlert = null;
        systemAlertTimer = 0;
        jumpScareActive = false;
        jumpScareTimer = 0;
        jumpScareCooldown = 14;
        jumpScareCaption = null;

        wifeAI.reset();
        wifeModel.setHoldingKnife(false);
        wifeModel.setHoldingChildDress(false);
        wifeModel.updateVisuals(5.0, 0, 'calm', 0, 0, 'normal');
        wifeModel.root.visible = nextPhase !== 'playing';
        wifeModel.root.position.copy(wifeAI.position);
        wifeModel.root.rotation.y = wifeAI.yaw;

        house.epilogueGroup.visible = false;
        house.basementBloodPool.visible = false;
        house.basementDoorPivot.rotation.y = 0;
        house.bedroomTrueLight.intensity = 0;
        house.setMirrorCleared(false);
        house.setPortraitRevealed(false);
        house.safeDoorPivot.rotation.y = 0;
        house.clockHourHand.rotation.z = -1.6;
        house.clockMinuteHand.rotation.z = 1.1;
        house.clockDrawer.position.z = 0.02;
        house.secretBoxLid.rotation.x = 0;
        house.dollHeadGroup.rotation.y = 0;
        house.kidsShadow.visible = true;
        house.kidsShadow.rotation.y = Math.PI * 0.25;
        house.kidsShadowLight.intensity = 0.65;
        house.washerGroup.position.set(16.4, 0, -9.8);
        house.washerDoorPivot.rotation.y = 0;
        house.diningChairSlide.position.set(-9.9, 0, -9.4);
        house.diningExtraBowls.visible = false;
        house.atticShadow.visible = false;
        house.atticShadow.position.set(-2.0, ATTIC_Y + 1.65, -6.18);

        house.dirtMoundRaised.visible = true;
        house.dirtMoundDug.visible = false;
        house.shovelMesh.visible = true;
        house.workbenchSlotMeshes.forEach((m) => {
          m.visible = false;
        });
        house.workbenchAssembledShotgun.visible = false;
        house.workbenchShellMesh.visible = false;
        house.escapeKeyMesh.visible = false;
        house.escapeKeyItem.solved = false;
        house.escapeKeyItem.position.set(0, -10, 0);
        house.introLivingBriefcase.visible = false;
        house.introHungCoat.visible = false;
        house.carDoorPivot.rotation.y = 0;
        const mirrorMat = house.carMirrorPlane.material as THREE.MeshBasicMaterial;
        mirrorMat.map = null;
        mirrorMat.color.setHex(0x0d131a);
        mirrorMat.needsUpdate = true;

        for (const item of house.interactables) {
          if (item.kind === 'door') {
            setDoorOpenState(item, false);
            if (item.pivot) item.pivot.rotation.y = 0;
          } else if (item.kind === 'front_door' || item.kind === 'shed_door') {
            item.isLocked = true;
            setDoorOpenState(item, false);
            if (item.pivot) item.pivot.rotation.y = 0;
          } else if (item.kind === 'vase') {
            item.broken = false;
            item.lifted = false;
            item.mesh.visible = true;
            item.mesh.position.set(-9.05, 0.57, 9.6);
          } else if (item.kind === 'washer') {
            item.isOpen = false;
          } else if (item.kind === 'wardrobe') {
            if (item.hideSound === 'door') {
              item.mesh.rotation.y = 0.32;
            } else if (item.id.startsWith('hide_curtain_')) {
              item.mesh.position.x = -0.48;
              item.mesh.rotation.z = 0;
            } else if (item.id === 'hide_attic_dropcloth') {
              item.mesh.position.x = -0.68;
              item.mesh.rotation.z = 0;
            }
          } else if (
            item.kind === 'safe' ||
            item.kind === 'clock' ||
            item.kind === 'musicbox' ||
            item.kind === 'secret_box' ||
            item.kind === 'painting' ||
            item.kind === 'dirt_mound' ||
            item.kind === 'attic_carton' ||
            item.kind === 'bedroom_memory_cab' ||
            item.kind === 'study_shotgun_drawer' ||
            item.kind === 'attic_workbench' ||
            item.kind === 'kitchen_drawer' ||
            item.kind === 'torn_paper' ||
            item.kind === 'kitchen_key' ||
            item.kind === 'musicbox_key_pickup' ||
            item.kind === 'battery' ||
            item.kind === 'bathroom_toilet' ||
            item.kind === 'teddy_bear' ||
            item.kind === 'baby_crib' ||
            item.kind === 'baby_grave' ||
            item.kind === 'bolt_cutters' ||
            item.kind === 'stun_gun_pickup' ||
            item.kind === 'tranq_dart_pickup'
          ) {
            item.solved = false;
            if (
              item.kind === 'torn_paper' ||
              item.kind === 'kitchen_key' ||
              item.kind === 'musicbox_key_pickup' ||
              item.kind === 'battery' ||
              item.kind === 'bolt_cutters' ||
              item.kind === 'stun_gun_pickup' ||
              item.kind === 'tranq_dart_pickup'
            ) {
              item.mesh.visible = true;
            }
          } else if (item.kind === 'attic_locked_cab') {
            item.isLocked = true;
            item.isOpen = false;
            item.solved = false;
          } else if (item.kind === 'antidote' || item.kind === 'study_slip') {
            item.mesh.visible = true;
          }
        }
        house.bathroomTeddyMesh.visible = false;
        house.cribTeddyMesh.visible = false;
        house.cribLetterMesh.visible = false;
        house.graveMoundRaised.visible = true;
        house.graveMoundDug.visible = false;
        house.boltCuttersMesh.visible = true;
        house.atticCabChainGroup.visible = true;
        house.atticCabDoorL.rotation.y = 0;
        house.atticCabDoorR.rotation.y = 0;
        house.atticStunGunMesh.visible = true;
        house.atticTranqDartMeshes[0].visible = true;
        house.atticTranqDartMeshes[1].visible = true;

        house.carWiperL.rotation.z = -0.78;
        house.carWiperR.rotation.z = -0.78;

        if (nextPhase === 'playing') {
          // Begin Story Intro Scene 1: Midnight Rainy Drive Home
          endingStage = 'intro_drive';
          endingTimer = 0;
          blackoutOpacity = 1;
          flashlightOn = false;
          flashlight.intensity = 0;
          house.frontDoorItem.isLocked = false;
          house.carGroup.position.set(1.5, 0, 108);
          house.carGroup.rotation.y = Math.PI;
          house.carHeadlightL.intensity = 5.5;
          house.carHeadlightR.intensity = 5.5;
          house.carHeadlightBeams.visible = true;
          house.carHeadlightGlowMat.color.setHex(0xfff5d6);
          house.carDashGlow.visible = true;
          house.carBriefcase.visible = true;
          house.carPhoneGroup.visible = true;
          house.carPhoneScreenMat.color.setHex(0x101318);
          house.introWindowSilhouette.visible = true;
          house.introWindowLight.intensity = 2.8;
          house.introWindowGlassMat.emissiveIntensity = 1.15;
          (scene.background as THREE.Color).setHex(0x050811);
          expFog.color.setHex(0x050811);
          expFog.density = 0.032;
          audio.startCarRainLoop();
        } else {
          flashlightOn = false;
          flashlight.intensity = 0;
          house.carGroup.position.set(-1.4, 0, 26.2);
          house.carGroup.rotation.y = 0;
          house.carHeadlightL.intensity = 0;
          house.carHeadlightR.intensity = 0;
          house.carHeadlightBeams.visible = false;
          house.carHeadlightGlowMat.color.setHex(0x3f434a);
          house.carDashGlow.visible = false;
          house.carBriefcase.visible = false;
          house.carPhoneGroup.visible = false;
          house.introWindowSilhouette.visible = true;
          const isNarrowInit =
            container.clientWidth < 768 ||
            container.clientWidth / Math.max(1, container.clientHeight) < 0.9;
          house.introWindowLight.intensity = isNarrowInit ? 4.4 : 3.5;
          house.introWindowGlassMat.emissiveIntensity = isNarrowInit ? 1.9 : 1.5;
          const bgHex = isNarrowInit ? 0x0c1b22 : 0x081317;
          (scene.background as THREE.Color).setHex(bgHex);
          expFog.color.setHex(bgHex);
          expFog.density = isNarrowInit ? 0.0085 : 0.0125;
        }
      };

      const computeObjectiveText = (): string => {
        if (endingStage === 'intro_drive' || endingStage === 'intro_car_parked') {
          return 'Trở về nhà lúc nửa đêm...';
        }
        if (endingStage === 'intro_yard') {
          return 'Đi tới cửa chính và vào nhà';
        }
        if (endingStage === 'intro_enter_house' || endingStage === 'intro_wife_downstairs') {
          return 'Trở về nhà...';
        }
        if (endingStage === 'escape_confront') {
          return hasFrontDoorKey
            ? 'Nhặt Chìa Khóa Cửa Chính cạnh người vợ và chạy thoát!'
            : shotgunAmmo > 0
              ? 'Đối đầu người vợ — Ngắm bắn khẩu Shotgun (1/1) hoặc tự quyết định'
              : 'Nhặt Chìa Khóa Cửa Chính ngay cạnh cô ấy!';
        }
        if (endingStage === 'escape_chase') {
          return hasFrontDoorKey
            ? 'Mở khóa Cửa Chính, chạy thẳng ra Sân Trước và leo lên xe ô tô!'
            : 'Nhặt Chìa Khóa Cửa Chính và chạy ra xe ô tô!';
        }
        if (endingStage === 'escape_car_cutscene' || endingStage === 'escape_gameover_rush') {
          return 'Phát đạn cuối cùng...';
        }
        if (hasShotgun) {
          return 'Shotgun đã nạp 1 viên đạn — Đi xuống Tầng 1 tìm đường thoát';
        }
        const piecesFound = shotgunPieces.filter(Boolean).length;
        if (piecesFound >= 4) {
          return 'NHIỆM VỤ ẨN · 4/4 mảnh — Quay lại Bàn Lắp Ráp trên Gác Mái!';
        }
        if (endingStage === 'true_go_bedroom') {
          return 'Mang Thuốc Giải lên Phòng Ngủ (Tầng 2) gặp người vợ đang ngồi trước gương';
        }
        if (endingStage === 'true_cutscene') {
          return 'Đưa Thuốc Giải cho người vợ...';
        }
        if (endingStage === 'go_bedroom') {
          return 'Trở về Phòng Ngủ (Tầng 2) gặp người vợ đang ngồi trên giường';
        }
        if (endingStage === 'bad_offer_antidote') {
          return 'Đưa Thuốc Giải cho người vợ...';
        }
        if (endingStage === 'bad_open_cabinet') {
          return 'Mở chiếc tủ gỗ cũ trong Phòng Ngủ để kiểm tra sự thật';
        }
        if (endingStage === 'bad_wife_approach' || endingStage === 'bad_ending_retreat') {
          return 'Đối mặt với ký ức bị lãng quên...';
        }
        const foundCount = clues.filter((c) => c.found).length;
        if (safeUnlocked && !hasAntidote) {
          return 'Lấy Thuốc Giải bên trong két sắt Phòng Làm Việc (Tầng 2)';
        }
        if (foundCount >= 8) {
          return portraitUnlocked
            ? 'Đã có mật mã ẩn 11072008! Nhập vào két sắt Phòng Làm Việc (Tầng 2)'
            : 'Đã đủ 8 số! Nhập vào két sắt Phòng Làm Việc hoặc thử sau Bức Tranh Vợ Chồng';
        }
        if (powerOutageState === 'out' && endingStage === 'none') {
          return 'Nguồn điện đã ngắt! Tìm máy phát điện ngoài sân vườn (cạnh nhà kho) để nối lại 5 dây điện';
        }
        const hiddenHint = piecesFound > 0 ? ` · Mảnh ẩn: ${piecesFound}/4` : '';
        return `Tìm 8 chữ số mật mã két sắt ẩn giấu trong ngôi nhà (${foundCount}/8)${hiddenHint}`;
      };

      const emitHud = () => {
        const room = getRoomAt(playerPos.x, playerPos.z, playerGroundY);
        const knownDigits = clues.map((c) => (c.found ? c.digitValue : null));
        const distWife = wifeAI.position.distanceTo(
          _soundPos.set(playerPos.x, playerGroundY, playerPos.z)
        );

        let promptText = currentTarget ? currentTarget.label : null;
        let promptSub = currentTarget ? currentTarget.subLabel ?? null : null;

        if (
          endingStage === 'intro_drive' ||
          endingStage === 'intro_enter_house' ||
          endingStage === 'intro_wife_downstairs' ||
          endingStage === 'true_cutscene' ||
          endingStage === 'bad_offer_antidote' ||
          endingStage === 'bad_wife_approach' ||
          endingStage === 'bad_ending_retreat' ||
          endingStage === 'wake_up' ||
          endingStage === 'hide_detect_peek' ||
          endingStage === 'hide_jumpscare' ||
          endingStage === 'hide_drag_out' ||
          endingStage === 'hide_look_down' ||
          endingStage === 'hide_blackout' ||
          endingStage === 'caught_pounce' ||
          endingStage === 'caught_fall' ||
          endingStage === 'third_fall' ||
          endingStage === 'third_approach' ||
          endingStage === 'third_drag' ||
          endingStage === 'third_throw' ||
          endingStage === 'third_knife_darkness' ||
          endingStage === 'third_final_frame' ||
          endingStage === 'third_basement' ||
          endingStage === 'third_blackout' ||
          endingStage === 'escape_car_cutscene' ||
          endingStage === 'escape_gameover_rush'
        ) {
          promptText = null;
          promptSub = null;
        } else if (endingStage === 'intro_car_parked') {
          if (endingTimer >= 7.8) {
            promptText = 'Xuống Xe';
            promptSub = 'Nhấn [E] để xuống xe';
          } else {
            promptText = null;
            promptSub = null;
          }
        } else if (
          (endingStage === 'go_bedroom' || endingStage === 'true_go_bedroom') &&
          distWife < 3.4 &&
          !isHiding
        ) {
          promptText = 'Đưa Thuốc Giải Cho Người Vợ';
          promptSub = 'Nhấn [E] để đưa thuốc giải';
        } else if (endingStage === 'bad_open_cabinet' && currentTarget?.kind === 'bedroom_cabinet') {
          promptText = 'Mở Chiếc Tủ Gỗ Cũ';
          promptSub = 'Nhấn [E] để kiểm tra bí mật bên trong';
        } else if (isHiding) {
          promptText = hidingWardrobe?.hideActiveLabel ?? 'Đang trốn trong chỗ ẩn nấp';
          promptSub = 'Nhấn [E] để bước ra ngoài';
        } else if (currentTarget?.kind === 'front_door') {
          if (endingStage === 'intro_yard') {
            promptText = 'Cửa Chính Ngôi Nhà';
            promptSub = 'Nhấn [E] để mở cửa vào nhà';
          } else if (currentTarget.isLocked && hasFrontDoorKey) {
            promptText = 'Mở Khóa Cửa Chính';
            promptSub = 'Nhấn [E] để dùng chìa khóa mở cửa và chạy ra xe!';
          } else if (!currentTarget.isLocked && endingStage === 'escape_chase') {
            promptText = 'Cửa Chính Đã Mở';
            promptSub = 'Chạy thẳng ra Sân Trước và leo lên xe ô tô!';
          }
        }

        callbacksRef.current.onHudUpdate({
          phase,
          endingStage,
          lives,
          maxLives: MAX_LIVES,
          wifeState: wifeAI.state,
          wifeDistance: distWife,
          noiseLevel: Math.round(noiseLevel),
          stamina: Math.round(stamina),
          flashlightOn,
          hasFlashlight,
          flashlightBattery,
          flashlightFlickering,
          isCrouching,
          isHiding,
          hidingSpotThreat,
          inventorySlots: inventorySlots.map((s) => (s ? { ...s } : null)),
          selectedSlot,
          journalEntries: [...journalEntries],
          pastTimelineSolved,
          currentRoom: room.id,
          currentRoomLabel: room.label,
          currentFloor: room.floor,
          clues: clues.map((c) => ({ ...c })),
          knownDigits,
          inventory: {
            hasMusicBoxKey,
            hasKitchenKey,
            hasDeskKey,
            hasCalendar,
            hasDiary,
            hasAntidote,
            mirrorCleared,
            bathroomSolved,
            tornPapersFound: [...tornPapersFound] as [boolean, boolean, boolean],
            tornPaperSolved,
            clockSolved,
            secretBoxSolved,
            portraitUnlocked,
            hasShovel,
            toiletFlushed,
            hasTeddyBear,
            cribTeddyPlaced,
            babyGraveDug,
            hasBoltCutters,
            atticCabUnlocked,
            stunGunCharges,
            tranqDartCount,
            shotgunPieces: [...shotgunPieces] as [boolean, boolean, boolean, boolean],
            hasShotgun,
            shotgunAmmo,
            hasFrontDoorKey,
            atticDiaryRead,
            bedroomPhotoRead,
            studyHospitalRead,
            studySlipsFound: [...studySlipsFound] as [boolean, boolean, boolean],
          },
          activeWeapon: (() => {
            const sel = inventorySlots[selectedSlot];
            if (sel?.id === 'stun_gun_item' && (sel.charges ?? 0) > 0) return 'stun_gun' as const;
            if (sel?.id === 'tranq_dart_0' || sel?.id === 'tranq_dart_1') return 'tranq_dart' as const;
            if (hasShotgun && shotgunAmmo > 0) return 'shotgun' as const;
            if (stunGunCharges > 0 && endingStage !== 'escape_confront') return 'stun_gun' as const;
            if (tranqDartCount > 0 && endingStage !== 'escape_confront') return 'tranq_dart' as const;
            return 'none' as const;
          })(),
          safeUnlocked,
          escapeTimer,
          shotgunReadyBanner: shotgunReadyBannerTimer > 0,
          promptText,
          promptSub,
          wifeDialogue,
          protagonistDialogue,
          phoneNotification,
          introWarningBanner,
          systemAlert,
          objectiveText: computeObjectiveText(),
          elapsedSeconds,
          jumpScareActive,
          jumpScareCaption,
          blackoutOpacity,
          blackoutWhisper,
          vignetteOpacity,
          staticNoiseOpacity,
          screenBlurPx,
          pointerLocked,
          soundMuted: audio.isMuted(),
          powerOutageActive: powerOutageState === 'out',
          powerBanner,
        });
      };

      let pointerLockBlocked = false;
      const requestLock = () => {
        if (
          pointerLockBlocked ||
          phase !== 'playing' ||
          !renderer.domElement.isConnected ||
          !document.hasFocus() ||
          document.pointerLockElement === renderer.domElement ||
          typeof renderer.domElement.requestPointerLock !== 'function'
        ) {
          return;
        }
        try {
          const maybePromise = renderer.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch((err: unknown) => {
              const msg = err instanceof Error ? err.message : String(err ?? '');
              if (/root document|sandbox|not allowed|SecurityError/i.test(msg)) {
                pointerLockBlocked = true;
              }
              pointerLocked = false;
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err ?? '');
          if (/root document|sandbox|not allowed|SecurityError/i.test(msg)) {
            pointerLockBlocked = true;
          }
          // Fallback drag look supported
        }
      };

      const isCutsceneLocked = (): boolean =>
        endingStage === 'intro_drive' ||
        endingStage === 'intro_car_parked' ||
        endingStage === 'intro_enter_house' ||
        endingStage === 'intro_wife_downstairs' ||
        endingStage === 'wake_up' ||
        endingStage === 'hide_detect_peek' ||
        endingStage === 'hide_jumpscare' ||
        endingStage === 'hide_drag_out' ||
        endingStage === 'hide_look_down' ||
        endingStage === 'hide_blackout' ||
        endingStage === 'caught_pounce' ||
        endingStage === 'caught_fall' ||
        endingStage === 'third_fall' ||
        endingStage === 'third_approach' ||
        endingStage === 'third_drag' ||
        endingStage === 'third_throw' ||
        endingStage === 'third_knife_darkness' ||
        endingStage === 'third_final_frame' ||
        endingStage === 'third_basement' ||
        endingStage === 'third_blackout' ||
        endingStage === 'true_cutscene' ||
        endingStage === 'bad_offer_antidote' ||
        endingStage === 'bad_wife_approach' ||
        endingStage === 'bad_ending_retreat' ||
        endingStage === 'escape_car_cutscene' ||
        endingStage === 'escape_gameover_rush';

      const handleInteraction = () => {
        if (phase === 'playing' && endingStage === 'intro_car_parked' && endingTimer >= 7.8) {
          audio.playCarDoorExit();
          audio.startExteriorRainLoop();
          endingStage = 'intro_yard';
          endingTimer = 0;
          introStepFlag = 0;
          phoneNotification = null;
          protagonistDialogue = null;
          protagonistDialogueTimer = 0;
          // Park car neatly at regular driveway slot facing South after player steps out
          house.carGroup.position.set(-1.4, 0, 26.2);
          house.carGroup.rotation.y = 0;
          house.carBriefcase.visible = false;
          house.carPhoneGroup.visible = false;
          house.carDoorPivot.rotation.y = 0;
          playerGroundY = 0;
          playerPos.set(-3.2, EYE_STAND, 24.5);
          yaw = -0.15;
          pitch = 0.04;
          flashlightOn = true;
          flashlight.intensity = 5.4;
          setAlert('Đi tới cửa chính ngôi nhà và nhấn [E] để vào nhà.', 4.5);
          requestLock();
          emitHud();
          return;
        }
        if (phase !== 'playing' || isCutsceneLocked()) {
          return;
        }

        if (isHiding && hidingWardrobe) {
          const exitSound = hidingWardrobe.hideSound ?? 'door';
          isHiding = false;
          hidingSpotThreat = false;
          if (hidingWardrobe.hideExitPos) {
            playerPos.x = hidingWardrobe.hideExitPos.x;
            playerPos.z = hidingWardrobe.hideExitPos.z;
          }
          hidingWardrobe = null;
          if (exitSound === 'curtain') audio.playCardboardRustle();
          else audio.playDoorCreak();
          emitHud();
          return;
        }

        const distWife = Math.hypot(
          wifeAI.position.x - playerPos.x,
          wifeAI.position.z - playerPos.z
        );
        const sameFloorWife = Math.abs(wifeAI.position.y - playerGroundY) < 1.9;
        if (endingStage === 'true_go_bedroom' && sameFloorWife && distWife < 3.4) {
          removeFromInventoryById('antidote_item');
          hasAntidote = false;
          endingStage = 'true_cutscene';
          endingTimer = 0;
          trueCutsceneLineShown = false;
          wifePose = 'normal';
          wifeAI.state = 'soothed';
          wifeAI.anger = 0;
          wifeDialogue = null;
          systemAlert = null;
          audio.playPickupChime();
          audio.startEndingBgm(true);
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          emitHud();
          return;
        }
        if (endingStage === 'go_bedroom' && sameFloorWife && distWife < 3.4) {
          removeFromInventoryById('antidote_item');
          hasAntidote = false;
          endingStage = 'bad_offer_antidote';
          endingTimer = 0;
          badOfferSobPlayed = false;
          badOfferPointed = false;
          wifePose = 'sitting_sob';
          wifeAI.state = 'calm';
          wifeAI.anger = 0;
          wifeDialogue = null;
          systemAlert = null;
          audio.playWifeSobbing();
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          emitHud();
          return;
        }

        if (!currentTarget) return;
        const item = currentTarget;

        const collectShotgunPiece = (pieceIdx: number, title: string, subtitle: string, body: string): boolean => {
          const pieceLabels = ['Nòng Shotgun (#1)', 'Khóa Nòng (#2)', 'Báng Shotgun (#3)', 'Ống Bơm (#4)'];
          const added = addToInventory({
            id: `shotgun_part_${pieceIdx}`,
            category: 'shotgun_part',
            label: pieceLabels[pieceIdx] ?? `Mảnh Súng #${pieceIdx + 1}`,
            description: 'Mang lên Bàn Lắp Ráp trên Gác Mái (có thể đặt xuống bằng [Q])',
            droppable: true,
          });
          if (!added) return false;
          shotgunPieces[pieceIdx] = true;
          const total = shotgunPieces.filter(Boolean).length;
          audio.playPickupChime();
          openNoteModal({
            title,
            subtitle: `${subtitle} · Mảnh Shotgun ${total}/4`,
            body:
              body +
              (total >= 4
                ? '\n\n★ BẠN ĐÃ TÌM THẤY TOÀN BỘ 4/4 MẢNH SHOTGUN! Hãy quay lại Bàn Lắp Ráp trên Gác Mái.'
                : `\n\nTiến độ nhiệm vụ ẩn: ${total}/4 mảnh.`),
            extraTag:
              total >= 4
                ? 'Đủ 4/4 mảnh! Quay lại Gác Mái để lắp ráp'
                : `Đã thu thập Mảnh Shotgun #${pieceIdx + 1} (${total}/4)`,
          });
          return true;
        };

        if (item.kind === 'front_door') {
          if (endingStage === 'intro_yard') {
            audio.stopExteriorRainLoop();
            audio.playDoorCreak();
            item.isLocked = false;
            setDoorOpenState(item, true);
            endingStage = 'intro_enter_house';
            endingTimer = 0;
            introStepFlag = 0;
            introFootstepAccum = 0;
            playerGroundY = 0;
            playerPos.set(0, EYE_STAND, 6.8);
            systemAlert = null;
            flashlightOn = false;
            flashlight.intensity = 0;
            const expFog = scene.fog as THREE.FogExp2;
            (scene.background as THREE.Color).setHex(0x030204);
            expFog.color.setHex(0x030204);
            expFog.density = 0.068;
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            emitHud();
            return;
          }
          if (item.isLocked) {
            if (hasFrontDoorKey) {
              item.isLocked = false;
              setDoorOpenState(item, true);
              audio.playPickupChime();
              audio.playDoorCreak();
              setAlert('Đã mở khóa Cửa Chính! Chạy thẳng ra xe ô tô ngoài sân ngay!', 4.2);
              emitHud();
            } else {
              audio.playDoorLock();
              setAlert(
                'Cửa chính đã bị khóa trái và chiếc chìa khóa trên móc treo đã biến mất... Hãy tìm Thuốc Giải cho người vợ hoặc tìm lối thoát khác.',
                3.8
              );
            }
          } else {
            setDoorOpenState(item, !item.isOpen);
            audio.playDoorCreak();
          }
          return;
        }

        if (item.kind === 'shed_door') {
          if (item.isLocked) {
            phase = 'shed_puzzle_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenShedPuzzle();
            emitHud();
          } else {
            setDoorOpenState(item, !item.isOpen);
            audio.playDoorCreak();
          }
          return;
        }

        if (item.kind === 'generator') {
          phase = 'generator_modal';
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          callbacksRef.current.onOpenGenerator();
          emitHud();
          return;
        }

        if (item.kind === 'shed_photo') {
          openNoteModal({
            title: 'Bức Ảnh Gia Đình Ngoài Nhà Kho',
            subtitle: 'Sân vườn · Gợi ý Những Ngày Hạnh Phúc',
            body:
              'Trên tấm ảnh cũ ố vàng có ghi thứ tự 4 kỷ vật đánh dấu từng chặng đường hạnh phúc của hai vợ chồng:\n\n' +
              '1. Hoa — Buổi chiều đầu tiên anh tặng em bó hoa dại bên triền đồi.\n' +
              '2. Nhẫn — Ngày chiếc nhẫn cưới lồng vào ngón tay áp út.\n' +
              '3. Trái tim — Những tháng ngày ấm áp chung một mái nhà.\n' +
              '4. Nôi em bé — Khoảnh khắc chuẩn bị đón sinh linh bé nhỏ.',
            extraTag: 'Thứ tự: Hoa → Nhẫn → Trái tim → Nôi em bé',
          });
          return;
        }

        if (item.kind === 'shovel') {
          if (!hasShovel) {
            if (
              !addToInventory({
                id: 'shovel_item',
                category: 'tool',
                label: 'Xẻng Sắt',
                description: 'Dùng để đào ụ đất ngoài sân vườn',
                droppable: true,
              })
            ) {
              return;
            }
            house.shovelMesh.visible = false;
            audio.playPickupChime();
            openNoteModal({
              title: 'Chiếc Xẻng Sắt Trong Nhà Kho',
              subtitle: 'Sân vườn',
              body: 'Bạn lấy được chiếc xẻng sắt bám bụi đất dựng trong góc nhà kho. Hãy quay lại ụ đất mới xới ở góc sân vườn.',
              extraTag: 'Đã nhặt: Xẻng Sắt (chiếm 1 ô túi đồ)',
            });
          }
          return;
        }

        if (item.kind === 'dirt_mound') {
          if (item.solved) {
            setAlert('Hố đất đã được đào lên, bên dưới không còn gì nữa.', 2.6);
            return;
          }
          if (!hasShovel) {
            audio.playCardboardRustle();
            setAlert('Có thứ gì đó được chôn ở đây... Hãy mang theo chiếc xẻng sắt từ nhà kho ngoài sân.', 4.0);
            return;
          }
          // Prevent soft-lock on baby_grave: if bag is full, set shovel cleanly on ground between both mounds!
          const shovelItemRef = inventorySlots.find((s) => s?.id === 'shovel_item');
          let droppedShovelNotice = false;
          if (shovelItemRef && inventorySlots.filter((s) => s !== null).length >= 3) {
            removeFromInventoryById('shovel_item');
            const dropPos = new THREE.Vector3(-24.4, 0.14, -8.5);
            const dropMesh = buildDroppedMesh(dropPos.x, 0, dropPos.z);
            house.interactables.push({
              id: `dropped_shovel_${Date.now()}`,
              kind: 'dropped_item',
              label: `Nhặt lại: ${shovelItemRef.label}`,
              subLabel: 'Dùng để đào nấm mồ em bé kế bên!',
              room: 'garden',
              floor: 1,
              position: dropPos,
              radius: 2.6,
              mesh: dropMesh,
              droppedItem: shovelItemRef,
            });
            droppedShovelNotice = true;
          }
          item.solved = true;
          house.dirtMoundRaised.visible = false;
          house.dirtMoundDug.visible = true;
          audio.playDigDirt();
          collectShotgunPiece(
            0,
            'Mảnh Shotgun Số 1 (Nòng Súng)',
            'Sân vườn',
            'Bạn dùng xẻng đào lớp đất tơi xốp lên và chạm vào một bọc vải cũ kỹ.\n\nBên trong lớp khăn sờn rách là nòng súng thép lạnh toát của một khẩu shotgun.' +
              (droppedShovelNotice
                ? '\n\n(Vì túi đồ đã đầy, bạn đã đặt tạm Xẻng Sắt ngay cạnh hố đất — hãy nhặt lại nếu cần đào nấm mồ em bé kế bên!)'
                : '')
          );
          return;
        }

        if (item.kind === 'baby_grave') {
          if (babyGraveDug) {
            markClueFound('clue_garden_grave');
            openNoteModal({
              id: 'note_garden_grave_letter',
              title: 'Lá Thư Trên Hòm Xác Em Bé',
              subtitle: 'Sân vườn · Manh mối 3/8',
              roomLabel: 'Sân Vườn (Cạnh nấm đất mảnh súng)',
              category: 'thu',
              body:
                'Bên dưới lớp đất lạnh là chiếc hòm gỗ nhỏ nơi an táng sinh linh bé bỏng của hai vợ chồng.\n\n' +
                'Đặt ngay trên nắp hòm là lá thư nhòe nước mưa của người vợ:\n' +
                '“Con đi rồi... nhưng ngôi nhà vẫn giữ lại chiếc nôi trống. Anh đừng bao giờ quên vị trí thứ 3 của ký ức này.”\n\n' +
                'Con số ghi bằng mực đỏ ở cuối thư: 0.',
              highlightDigit: '0',
            });
            return;
          }
          if (!hasShovel) {
            audio.playCardboardRustle();
            setAlert('Nấm mồ nhỏ kế bên ụ đất mảnh súng... Hãy lấy chiếc xẻng sắt trong nhà kho để đào!', 4.2);
            return;
          }
          babyGraveDug = true;
          item.solved = true;
          house.graveMoundRaised.visible = false;
          house.graveMoundDug.visible = true;
          audio.playDigDirt();
          audio.playChildCrying();
          audio.playHallucinationSting();
          markClueFound('clue_garden_grave');
          openNoteModal({
            id: 'note_garden_grave_letter',
            title: 'Lá Thư Trên Hòm Xác Em Bé',
            subtitle: 'Sân vườn · Manh mối 3/8',
            roomLabel: 'Sân Vườn (Cạnh nấm đất mảnh súng)',
            category: 'thu',
            body:
              'Lưỡi xẻng chạm phải mặt gỗ cứng... Bên dưới nấm mồ nhỏ kế bên ụ đất chứa mảnh súng là một chiếc hòm xác bé xíu — nơi chôn cất đứa con xấu số.\n\n' +
              'Ngay phía trên nắp hòm là một phong thư ố vàng:\n' +
              '“Con ơi, mẹ xin lỗi... Đêm đó mưa lạnh quá. Anh có còn nhớ khoảng trống thứ 3 trong mật mã mà chúng ta từng giấu không?”\n\n' +
              'Cuối lá thư hiện rõ chữ số thứ ba của két sắt: 0.',
            highlightDigit: '0',
          });
          return;
        }

        if (item.kind === 'bathroom_toilet') {
          if (toiletFlushed) {
            setAlert('Bồn cầu đã được xả nước rồi.', 2.4);
            return;
          }
          toiletFlushed = true;
          item.solved = true;
          house.bathroomTeddyMesh.visible = true;
          audio.playToiletFlush();
          noiseLevel = Math.max(noiseLevel, 42);
          wifeAI.notifySound(
            new THREE.Vector3(10.0, 0.85, 5.15),
            24,
            10,
            'Ai vừa xả nước trong Phòng Tắm vậy...?',
            getFloorWalls(1),
            aiEvents,
            false
          );
          setAlert('Xoẹt...! Một con gấu bông cũ kỹ vừa rơi ra cạnh bồn cầu!', 4.6);
          emitHud();
          return;
        }

        if (item.kind === 'teddy_bear') {
          if (!item.solved && house.bathroomTeddyMesh.visible) {
            if (
              !addToInventory({
                id: 'teddy_bear_item',
                category: 'puzzle',
                label: 'Gấu Bông Cũ',
                description: 'Đặt vào nôi em bé trong Phòng Trẻ Em (Tầng 2)',
                droppable: false,
              })
            ) {
              return;
            }
            item.solved = true;
            house.bathroomTeddyMesh.visible = false;
            audio.playPickupChime();
            openNoteModal({
              id: 'note_teddy_pickup',
              title: 'Chú Gấu Bông Cũ Ướt Nước',
              subtitle: 'Phòng tắm (Tầng 1)',
              roomLabel: 'Phòng Tắm (Tầng 1)',
              category: 'manh_moi',
              body: 'Bạn nhặt chú gấu bông sờn cũ vừa rơi ra khi xả nước bồn cầu.\n\nNhãn vải may trên cổ áo gấu ghi dòng chữ nhỏ: “Trả con về chiếc nôi trên Phòng Trẻ Em (Tầng 2)...”',
              extraTag: 'Đã nhặt: Gấu Bông Cũ (1 ô túi đồ)',
            });
          }
          return;
        }

        if (item.kind === 'baby_crib') {
          if (!cribTeddyPlaced) {
            if (!hasTeddyBear) {
              audio.playCardboardRustle();
              setAlert('Chiếc nôi trống rỗng... Có lẽ chú gấu bông của con đã bị rơi đâu đó dưới Phòng Tắm (Tầng 1).', 4.5);
              return;
            }
            removeFromInventoryById('teddy_bear_item');
            cribTeddyPlaced = true;
            item.solved = true;
            house.cribTeddyMesh.visible = true;
            house.cribLetterMesh.visible = true;
            audio.playPickupChime();
            audio.playMusicBox();
            markClueFound('clue_kids_crib');
            openNoteModal({
              id: 'note_kids_crib_letter',
              title: 'Lá Thư Trong Nôi Em Bé',
              subtitle: 'Phòng trẻ em · Manh mối 1/8',
              roomLabel: 'Phòng Trẻ Em (Tầng 2)',
              category: 'thu',
              body:
                'Vừa đặt chú gấu bông cũ vào chiếc nôi, một phong thư dán sáp đỏ khẽ trượt ra từ lớp chăn mỏng.\n\n' +
                '“Cảm ơn anh đã trả lại người bạn nhỏ cho con. Khi mọi thứ bắt đầu từ con số không tròn trĩnh, hãy nhớ đó là chữ số ĐẦU TIÊN mở ra quá khứ.”\n\n' +
                'Chữ số đầu tiên của két sắt: 0.',
              highlightDigit: '0',
            });
            return;
          }
          markClueFound('clue_kids_crib');
          openNoteModal({
            id: 'note_kids_crib_letter',
            title: 'Lá Thư Trong Nôi Em Bé',
            subtitle: 'Phòng trẻ em · Manh mối 1/8',
            roomLabel: 'Phòng Trẻ Em (Tầng 2)',
            category: 'thu',
            body:
              'Chú gấu bông cũ nằm yên bên trong nôi cạnh lá thư:\n' +
              '“Khi mọi thứ bắt đầu từ con số không tròn trĩnh, hãy nhớ đó là chữ số ĐẦU TIÊN mở ra quá khứ.”\n\n' +
              'Chữ số đầu tiên của két sắt: 0.',
            highlightDigit: '0',
          });
          return;
        }

        // --- BOLT CUTTERS (Behind Garden Shed) & LOCKED ATTIC CABINET (Stun Gun + 2 Tranq Darts) ---
        if (item.kind === 'bolt_cutters') {
          if (item.solved) return;
          if (
            addToInventory({
              id: 'bolt_cutters_item',
              category: 'tool',
              label: 'Kềm Cắt Sắt',
              description: 'Dùng cắt xích sắt khóa tủ trên gác mái (Tầng 3).',
              droppable: true,
            })
          ) {
            item.solved = true;
            house.boltCuttersMesh.visible = false;
            audio.playPickupChime();
            setAlert('Đã nhặt KỀM CẮT SẮT sau nhà kho! Mang lên mở tủ sắt khóa xích trên Gác Mái.', 4.6);
            emitHud();
          }
          return;
        }

        if (item.kind === 'attic_locked_cab') {
          if (!item.isLocked) {
            setAlert('Cánh tủ đã mở — nhặt Súng Bắn Điện và 2 Phi Tiêu Thuốc Mê bên trong.', 3.2);
            return;
          }
          if (!hasBoltCutters) {
            audio.playDoorLock();
            setAlert(
              'Chiếc tủ bị khóa kín bằng xích sắt dày! Cần tìm Kềm Cắt Sắt được giấu đằng sau nhà kho ngoài sân vườn.',
              4.6
            );
            return;
          }
          item.isLocked = false;
          item.isOpen = true;
          atticCabUnlocked = true;
          house.atticCabChainGroup.visible = false;
          removeFromInventoryById('bolt_cutters_item');
          audio.playBoltCutterSnap();
          setAlert(
            'Đã cắt đứt xích sắt! Bên trong tủ có 1 Súng Bắn Điện (2 lần dùng) và 2 Phi Tiêu Thuốc Mê.',
            5.2
          );
          emitHud();
          return;
        }

        if (item.kind === 'stun_gun_pickup') {
          if (!atticCabUnlocked || item.solved) return;
          if (
            addToInventory({
              id: 'stun_gun_item',
              category: 'weapon',
              label: 'Súng Bắn Điện (2/2)',
              description: 'Bắn dòng điện cao áp làm người vợ tê liệt tạm thời — không rõ khi nào cô ấy sẽ tỉnh lại. Tối đa 2 lần dùng.',
              droppable: true,
              charges: 2,
            })
          ) {
            item.solved = true;
            house.atticStunGunMesh.visible = false;
            audio.playPickupChime();
            setAlert('Đã nhặt Súng Bắn Điện (2 lần dùng)! Chọn ô súng và nhấn [Chuột Trái / Space] để bắn.', 4.8);
            emitHud();
          }
          return;
        }

        if (item.kind === 'tranq_dart_pickup') {
          if (!atticCabUnlocked || item.solved) return;
          const dartIdx = item.metaIndex ?? 0;
          if (
            addToInventory({
              id: `tranq_dart_${dartIdx}`,
              category: 'weapon',
              label: 'Phi Tiêu Thuốc Mê',
              description: 'Dùng 1 lần — ném trúng khiến người vợ ngã bất động tạm thời. Hãy tự canh chừng khi cô ấy tỉnh lại.',
              droppable: true,
              charges: 1,
            })
          ) {
            item.solved = true;
            if (house.atticTranqDartMeshes[dartIdx]) {
              house.atticTranqDartMeshes[dartIdx].visible = false;
            }
            audio.playPickupChime();
            setAlert('Đã nhặt Phi Tiêu Thuốc Mê (1 lần dùng)! Chọn phi tiêu và nhấn [Chuột Trái / Space] để phi.', 4.6);
            emitHud();
          }
          return;
        }

        if (item.kind === 'escape_key') {
          if (!item.solved) {
            item.solved = true;
            hasFrontDoorKey = true;
            // Ensure Front Door Key fits cleanly during the 10s final sprint
            const freeSlot = inventorySlots.findIndex((s) => s === null);
            const keyEntry: InventoryItem = {
              id: 'front_door_key_item',
              category: 'key',
              label: 'Chìa Khóa Cửa Chính',
              description: 'Mở cửa chính thoát ra ô tô!',
              droppable: false,
            };
            if (freeSlot !== -1) {
              inventorySlots[freeSlot] = keyEntry;
              selectedSlot = freeSlot;
            } else {
              inventorySlots[selectedSlot] = keyEntry;
            }
            house.escapeKeyMesh.visible = false;
            audio.playPickupChime();
            endingStage = 'escape_chase';
            escapeTimer = 10.0;
            houseLightsWildFlicker = true;
            chaseGroanCooldown = 0.7;
            chaseShriekPlayed = false;
            audio.setEscapeSilence(false);
            audio.startEscapeChasePulse();
            setAlert('ĐÃ LẤY CHÌA KHÓA! CHẠY NGAY RA CỬA CHÍNH VÀ LEO LÊN XE!', 5.0);
            emitHud();
          }
          return;
        }

        if (item.kind === 'escape_car') {
          if (endingStage === 'escape_chase') {
            endingStage = 'escape_car_cutscene';
            endingTimer = 0;
            carDoorDone = false;
            carEngineDone = false;
            carMirrorLooked = false;
            carWhispered = false;
            carEndingBgmStarted = false;
            houseLightsWildFlicker = false;
            escapeTimer = null;
            wifeDialogue = null;
            systemAlert = null;
            audio.stopGameplayBgm();
            audio.stopEscapeChasePulse();
            audio.setEscapeSilence(true);
            audio.playCarDoorAndEngine();
            wifePose = 'normal';
            wifeAI.position.set(0, 0, 12.95);
            wifeAI.yaw = 0;
            wifeModel.root.visible = true;
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = 0;
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            emitHud();
          } else {
            audio.playDoorLock();
            setAlert('Xe vẫn còn xăng nhưng bạn cần mở cửa chính thoát ra đúng lúc!', 3.2);
          }
          return;
        }

        if (item.kind === 'bedroom_cabinet') {
          if (endingStage === 'bad_open_cabinet') {
            cabinetDoorsOpen = true;
            audio.playCabinetCreak();
            phase = 'cabinet_secrets_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenCabinetSecrets();
            emitHud();
          } else {
            audio.playDoorLock();
            setAlert('Chiếc tủ gỗ cũ bị khóa chặt — chỉ người vợ mới giữ chìa khóa chiếc tủ này.', 3.6);
          }
          return;
        }

        if (item.kind === 'basement_door') {
          audio.playDoorLock();
          setAlert('Cánh cửa tầng hầm bị khóa chặt từ bên ngoài. Chỉ có người vợ giữ chìa khóa.', 3.6);
          return;
        }

        if (item.kind === 'door') {
          setDoorOpenState(item, !item.isOpen);
          audio.playDoorCreak();
          noiseLevel = Math.max(noiseLevel, 45);
          if (endingStage === 'none') {
            wifeAI.notifySound(
              item.position,
              22,
              10,
              null,
              getFloorWalls(item.floor),
              aiEvents,
              true
            );
          }
          if (item.isOpen && wifeAI.anger >= 30 && jumpScareCooldown <= 0 && Math.random() < 0.35) {
            triggerJumpscare('KHOAN ĐÃ... CÓ AI ĐỨNG SAU CÁNH CỬA!', 0.62);
          }
          return;
        }

        if (item.kind === 'wardrobe') {
          if (item.hideInsidePos) {
            isHiding = true;
            hidingWardrobe = item;
            playerPos.x = item.hideInsidePos.x;
            playerPos.z = item.hideInsidePos.z;
            if (item.hideLookYaw !== undefined) {
              yaw = item.hideLookYaw;
              pitch = 0;
            }
            if (item.hideSound === 'curtain') audio.playCardboardRustle();
            else audio.playDoorCreak();

            if (endingStage === 'none') {
              wifeAI.markHidingEntered(
                item.id,
                item.hideExitPos ?? item.position,
                playerPos,
                noiseLevel,
                getFloorWalls(item.floor),
                aiEvents
              );
            }
            emitHud();
          }
          return;
        }

        if (item.kind === 'dropped_item' && item.droppedItem) {
          if (addToInventory(item.droppedItem)) {
            house.dynamicDropsGroup.remove(item.mesh);
            const idx = house.interactables.indexOf(item);
            if (idx !== -1) house.interactables.splice(idx, 1);
            audio.playPickupChime();
            setAlert(`Đã nhặt lại "${item.droppedItem.label}".`, 2.6);
            emitHud();
          }
          return;
        }

        if (item.kind === 'battery') {
          if (!item.solved) {
            const added = addToInventory({
              id: item.id,
              category: 'battery',
              label: 'Pin AA (+50%)',
              description: 'Nhấn [R] hoặc bấm vào ô túi để thay pin cho đèn pin',
              droppable: true,
              usable: true,
            });
            if (added) {
              item.solved = true;
              item.mesh.visible = false;
              audio.playPickupChime();
              setAlert('Đã nhặt Pin AA (+50%). Nhấn [R] để thay pin khi đèn yếu.', 3.6);
              emitHud();
            } else if (hasFlashlight && flashlightBattery < 95) {
              // Convenient fallback if 3/3 slots full and flashlight actually needs juice
              item.solved = true;
              item.mesh.visible = false;
              flashlightBattery = Math.min(100, flashlightBattery + 50);
              flashlightFlickering = flashlightBattery <= 25;
              audio.playBatteryInsert();
              setAlert(`Túi đầy (3/3) — Đã nạp thẳng pin AA vào đèn pin (${Math.round(flashlightBattery)}%)!`, 3.8);
              emitHud();
            }
          }
          return;
        }

        if (item.kind === 'note' && item.noteContent) {
          audio.playPickupChime();
          openNoteModal({
            id: item.noteContent.id,
            title: item.noteContent.title,
            subtitle: item.noteContent.roomLabel,
            roomLabel: item.noteContent.roomLabel,
            category: item.noteContent.category,
            dateTag: item.noteContent.dateTag,
            body: item.noteContent.body.join('\n\n'),
            extraTag: 'Đã lưu vào [J] Nhật Ký',
          });
          return;
        }

        if (item.kind === 'clock_story_note' && item.noteContent) {
          audio.playPickupChime();
          openNoteModal({
            id: item.noteContent.id,
            title: item.noteContent.title,
            subtitle: item.noteContent.roomLabel,
            roomLabel: item.noteContent.roomLabel,
            category: item.noteContent.category,
            dateTag: item.noteContent.dateTag,
            body: item.noteContent.body.join('\n\n'),
            highlightDigit: '12:00',
            extraTag: 'Đã lưu vào [J] Nhật Ký · Manh mối Đồng Hồ',
          });
          return;
        }

        // --- 5 EMPTY HORROR ROOM INTERACTIONS ---
        if (item.kind === 'washer') {
          item.isOpen = true;
          washerOpened = true;
          washerSpinning = false;
          audio.playDoorCreak();
          openNoteModal({
            id: 'note_washer',
            title: 'Bên Trong Máy Giặt',
            subtitle: 'Phòng giặt · Ghi chú hiện trường',
            roomLabel: 'Phòng Giặt (Tầng 1)',
            category: 'ghi_chu',
            body: 'Không hề có ổ cắm điện nào nối với máy giặt...\nKhi mở nắp lồng giặt ra, bên trong chỉ có một đống quần áo cũ ẩm mốc lạnh ngắt.',
          });
          return;
        }

        if (item.kind === 'doll') {
          openNoteModal({
            id: 'note_doll',
            title: 'Con Búp Bê Sứ',
            subtitle: 'Phòng trẻ em · Ký ức',
            roomLabel: 'Phòng Trẻ Em (Tầng 2)',
            category: 'ghi_chu',
            body: 'Đôi mắt thủy tinh đen kịt của con búp bê vừa xoay theo từng bước chân của bạn.\nCăn phòng trẻ em lưu giữ nỗi đau lớn nhất của người vợ sau đêm định mệnh.',
          });
          return;
        }

        if (item.kind === 'piano') {
          openNoteModal({
            id: 'note_piano',
            title: 'Đàn Piano Cũ',
            subtitle: 'Phòng âm nhạc',
            roomLabel: 'Phòng Âm Nhạc (Tầng 2)',
            category: 'ghi_chu',
            body: 'Những phím đàn phủ bụi vừa tự tấu lên khúc nhạc cưới rồi tắt lịm ngay khi bạn bước lại gần.',
          });
          return;
        }

        if (item.kind === 'attic_suitcase') {
          openNoteModal({
            id: 'note_attic_suitcase',
            title: 'Những Chiếc Vali Bỏ Hoang',
            subtitle: 'Gác mái',
            roomLabel: 'Gác Mái (Tầng 3)',
            category: 'ghi_chu',
            body: 'Trên căn gác mái đầy đồ nội thất hỏng, bên trong những chiếc vali chỉ là vải rách phủ bụi.',
          });
          return;
        }

        if (item.kind === 'dining_chair') {
          openNoteModal({
            id: 'note_dining_chair',
            title: 'Bàn Ăn Dài',
            subtitle: 'Phòng ăn',
            roomLabel: 'Phòng Ăn (Tầng 1)',
            category: 'ghi_chu',
            body: diningExtraRevealed
              ? 'Ban đầu bàn ăn chỉ có hai bộ chén đũa, vậy mà khi bạn quay lại đã có thêm một bộ thứ ba đặt sẵn như đang chờ ai đó...\nHãy kiểm tra kỹ các tờ báo hay ghi chép còn sót lại trong nhà!'
              : 'Một chiếc ghế gỗ vừa tự kéo lùi ra khi bạn tiến lại gần chiếc bàn ăn lạnh lẽo.',
          });
          return;
        }

        // --- CLUE ROOM 1: LIVING ROOM + TEA LOUNGE + LIBRARY (Digit 2 via 3 Torn Paper Scraps) ---
        if (item.kind === 'painting') {
          phase = 'portrait_modal';
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          callbacksRef.current.onOpenPortrait(portraitUnlocked);
          emitHud();
          return;
        }

        if (item.kind === 'photo') {
          openNoteModal({
            id: 'note_living_photo',
            title: 'Bức Ảnh Cưới Trên Bàn',
            subtitle: 'Phòng khách · Mặt sau bức ảnh',
            roomLabel: 'Phòng Khách (Tầng 1)',
            category: 'anh',
            dateTag: '21/10/2010',
            body: 'Bạn lật nhẹ mặt sau khung ảnh cưới của hai vợ chồng.\n\nTrên đó có dòng chữ viết tay: “Ngày chúng ta gặp nhau là ngày đẹp nhất. Mãi mãi bên nhau.”',
          });
          return;
        }

        if (item.kind === 'vase') {
          if (!item.lifted && !item.broken) {
            item.lifted = true;
            item.mesh.position.set(-9.35, 0.57, 9.8);
          }
          tornPapersFound[0] = true;
          audio.playPickupChime();
          const totalScraps = tornPapersFound.filter(Boolean).length;
          if (tornPaperSolved) {
            openNoteModal({
              id: 'note_vase_solved',
              title: 'Mảnh Giấy Dưới Đáy Bình Gốm',
              subtitle: 'Phòng khách · Manh mối 2/8',
              roomLabel: 'Phòng Khách (Tầng 1)',
              category: 'manh_moi',
              body: 'Bạn đã ghép đủ 3 mảnh giấy xé rách. Chữ số thứ hai của két sắt là: 2.',
              highlightDigit: '2',
            });
          } else if (totalScraps >= 3) {
            phase = 'torn_paper_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenTornPaper();
            emitHud();
          } else {
            openNoteModal({
              id: 'note_torn_paper_0',
              title: `Mảnh Giấy Xé Rách #1 (${totalScraps}/3)`,
              subtitle: 'Phòng khách · Ghép mảnh giấy',
              roomLabel: 'Phòng Khách (Tầng 1)',
              category: 'manh_moi',
              body:
                (item.broken
                  ? 'Giữa những mảnh gốm vỡ vụn có một mảnh giấy bị xé nham nhở:\n“Kỷ niệm vỡ đôi, nhưng mái ấm bắt đầu từ...”\n\n'
                  : 'Dưới đáy chiếc bình gốm bị nứt giấu một mảnh giấy bị xé rách:\n“Kỷ niệm vỡ đôi, nhưng mái ấm bắt đầu từ...”\n\n') +
                'Nét mực bị xé mất phần sau! Hãy tự khám phá các căn phòng tầng 1 để tìm nốt 2 mảnh giấy còn lại.',
              extraTag: `Đã tìm thấy ${totalScraps}/3 mảnh giấy xé rách`,
            });
          }
          return;
        }

        if (item.kind === 'torn_paper') {
          const idx = item.metaIndex ?? 1;
          tornPapersFound[idx] = true;
          item.solved = true;
          item.mesh.visible = false;
          audio.playPickupChime();
          const totalScraps = tornPapersFound.filter(Boolean).length;
          if (totalScraps >= 3 && !tornPaperSolved) {
            phase = 'torn_paper_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenTornPaper();
            emitHud();
          } else {
            openNoteModal({
              id: `note_torn_paper_${idx}`,
              title: `Mảnh Giấy Xé Rách #${idx + 1} (${totalScraps}/3)`,
              subtitle: `${item.label} · Ghép mảnh giấy`,
              roomLabel: idx === 1 ? 'Phòng Ăn (Tầng 1)' : 'Thư Viện Gia Đình (Tầng 1)',
              category: 'manh_moi',
              body:
                (idx === 1
                  ? 'Mảnh giấy đặt trên bàn ăn dài nguội lạnh ghi:\n“...bình gốm vỡ, còn lại nét mực viết vội:”'
                  : 'Mảnh giấy kẹp trong cuốn sách mở ghi:\n“...CHỮ SỐ THỨ HAI CỦA KÉT SẮT LÀ [ 2 ].”') +
                `\n\nBạn đã gom được ${totalScraps}/3 mảnh giấy. Khi đủ 3 mảnh sẽ ghép lại để mở khóa chữ số thứ 2!`,
              extraTag: `Tiến độ: ${totalScraps}/3 mảnh giấy`,
            });
          }
          return;
        }

        // --- CLUE ROOM 2: PANTRY KEY -> KITCHEN DRAWER -> CALENDAR RIDDLE (Digit 1) ---
        if (item.kind === 'kitchen_key') {
          if (!item.solved) {
            if (
              addToInventory({
                id: 'kitchen_key_item',
                category: 'key',
                label: 'Chìa Khóa Bếp',
                description: 'Dùng mở ngăn kéo tủ bếp đang khóa',
                droppable: true,
              })
            ) {
              item.solved = true;
              item.mesh.visible = false;
              audio.playPickupChime();
              openNoteModal({
                id: 'note_kitchen_key',
                title: 'Chìa Khóa Ngăn Tủ Bếp',
                subtitle: 'Kho bếp (Tầng 1)',
                roomLabel: 'Phòng Kho Bếp (Tầng 1)',
                category: 'manh_moi',
                body: 'Bạn tìm thấy chiếc chìa khóa đồng nhỏ có thẻ ghi “Ngăn Tủ Bếp” nằm trên thùng gỗ.\nHãy quay lại Nhà Bếp để mở ngăn kéo bị khóa!',
                extraTag: 'Đã nhặt: Chìa Khóa Bếp (1 ô túi đồ)',
              });
            }
          }
          return;
        }

        if (item.kind === 'fridge') {
          openNoteModal({
            id: 'note_kitchen_fridge',
            title: 'Tờ Lịch Trên Tủ Lạnh',
            subtitle: 'Nhà bếp · Cửa tủ lạnh',
            roomLabel: 'Nhà Bếp (Tầng 1)',
            category: 'manh_moi',
            dateTag: '21/10/2010',
            body: 'Tờ lịch treo trên tủ lạnh đánh dấu ngày cưới 21/10 bằng bút đỏ.\n\nGhi chú bên cạnh viết vội: “Cuốn lịch cũ cất trong ngăn kéo tủ bếp... nhưng chìa khóa lại làm rơi đâu đó trong nhà.”',
          });
          return;
        }

        if (item.kind === 'kitchen_drawer') {
          if (item.solved) {
            markClueFound('clue_kitchen');
            openNoteModal({
              id: 'note_kitchen_solved',
              title: 'Cuốn Lịch Cũ Trong Ngăn Kéo',
              subtitle: 'Nhà bếp · Manh mối 4/8',
              roomLabel: 'Nhà Bếp (Tầng 1)',
              category: 'manh_moi',
              body: '“Chỉ có một ngày duy nhất anh nhớ mãi.” — Bạn đã giải câu đố lịch: Số 1.',
              highlightDigit: '1',
            });
            return;
          }
          if (!hasKitchenKey) {
            audio.playDoorLock();
            setAlert('Ngăn kéo tủ bếp đang khóa! Hãy khám phá các phòng khác để tìm Chìa Khóa Bếp.', 4.0);
            return;
          }
          phase = 'date_riddle_modal';
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          callbacksRef.current.onOpenDateRiddle();
          emitHud();
          return;
        }

        // --- CLUE ROOM 3: BATHROOM STEAM CLEAR -> 4-PHOTO CHRONOLOGICAL PUZZLE (Digit 2) ---
        if (item.kind === 'faucet' || item.kind === 'towel') {
          if (!mirrorCleared) {
            mirrorCleared = true;
            house.setMirrorCleared(true);
            audio.playPickupChime();
            setAlert(
              item.kind === 'faucet'
                ? 'Hơi nước nóng làm tan lớp sương mờ — Hãy soi gương để ghép 4 bức ảnh kỷ niệm!'
                : 'Bạn lau sạch hơi nước — Hãy soi gương để xếp 4 bức ảnh kỷ niệm!',
              4.2
            );
            if (jumpScareCooldown <= 0 && Math.random() < 0.45) {
              triggerJumpscare('AI ĐANG ĐỨNG TRONG GƯƠNG?!', 0.62);
            }
          }
          if (!bathroomSolved) {
            phase = 'photo_order_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenPhotoOrder();
            emitHud();
          } else {
            markClueFound('clue_bathroom');
            openNoteModal({
              id: 'note_bathroom_solved',
              title: 'Gương Phòng Tắm',
              subtitle: 'Phòng tắm · Manh mối 5/8',
              roomLabel: 'Phòng Tắm (Tầng 1)',
              category: 'manh_moi',
              body: '“Anh còn nhớ chúng ta đã hạnh phúc bao nhiêu lần?” — Hai trái tim son đỏ sau lớp hơi nước: Số 2.',
              highlightDigit: '2',
            });
          }
          return;
        }

        if (item.kind === 'mirror') {
          if (!mirrorCleared) {
            setAlert('Gương bị phủ đầy hơi nước mờ đục. Hãy bật vòi nước nóng hoặc dùng khăn lau bên dưới!', 3.8);
          } else if (!bathroomSolved) {
            phase = 'photo_order_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenPhotoOrder();
            emitHud();
          } else {
            markClueFound('clue_bathroom');
            openNoteModal({
              id: 'note_bathroom_solved',
              title: 'Gương Phòng Tắm',
              subtitle: 'Phòng tắm · Manh mối 5/8',
              roomLabel: 'Phòng Tắm (Tầng 1)',
              category: 'manh_moi',
              body: '“Anh còn nhớ chúng ta đã hạnh phúc bao nhiêu lần?”\n\nBên dưới dòng chữ son đỏ là 2 hình trái tim.',
              highlightDigit: '2',
            });
          }
          return;
        }

        // --- CLUE ROOM 4: HALLWAY CLOCK ---
        if (item.kind === 'clock') {
          if (clockSolved) {
            markClueFound('clue_hallway');
            openNoteModal({
              id: 'note_clock_solved',
              title: 'Ngăn Bí Mật Đồng Hồ',
              subtitle: 'Hành lang · Manh mối 6/8',
              roomLabel: 'Hành Lang (Tầng 1)',
              category: 'manh_moi',
              body: 'Kim đồng hồ đã dừng đúng 12 giờ. Trong ngăn bí mật bật ra là mảnh giấy ghi số 0.',
              highlightDigit: '0',
            });
          } else {
            phase = 'clock_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenClock();
            emitHud();
          }
          return;
        }

        // --- CLUE ROOM 5: BEDROOM DRAWER HINT -> DRESSING ROOM KEY -> MUSIC BOX (Digit 1) ---
        if (item.kind === 'bedroom_drawer') {
          openNoteModal({
            id: 'note_bedroom_drawer_hint',
            title: 'Ghi Chú Trong Ngăn Kéo Đầu Giường',
            subtitle: 'Phòng ngủ (Tầng 2)',
            roomLabel: 'Phòng Ngủ (Tầng 2)',
            category: 'manh_moi',
            body:
              'Bên trong ngăn kéo không có chìa khóa — chỉ có một mẩu giấy nhắn gấp tư:\n\n' +
              '“Chìa khóa đồng của hộp nhạc được em đặt cạnh chiếc váy cưới của mình...”',
            extraTag: 'Hãy khám phá các phòng quanh tầng 2 để tìm chìa khóa hộp nhạc',
          });
          return;
        }

        if (item.kind === 'musicbox_key_pickup') {
          if (!item.solved) {
            if (
              addToInventory({
                id: 'musicbox_key_item',
                category: 'key',
                label: 'Khóa Hộp Nhạc',
                description: 'Chìa khóa đồng mở hộp nhạc đầu giường Phòng Ngủ',
                droppable: true,
              })
            ) {
              item.solved = true;
              item.mesh.visible = false;
              audio.playPickupChime();
              openNoteModal({
                id: 'note_musicbox_key',
                title: 'Chìa Khóa Hộp Nhạc Đám Cưới',
                subtitle: 'Phòng thay đồ (Tầng 2)',
                roomLabel: 'Phòng Thay Đồ (Tầng 2)',
                category: 'manh_moi',
                body: 'Bạn nhặt chiếc chìa khóa đồng nhỏ nằm trên ghế băng cạnh chiếc gương soi toàn thân.\nHãy mang về mở Hộp Nhạc Đám Cưới trên tủ đầu giường Phòng Ngủ!',
                extraTag: 'Đã nhặt: Khóa Hộp Nhạc (1 ô túi đồ)',
              });
            }
          }
          return;
        }

        if (item.kind === 'musicbox') {
          if (!hasMusicBoxKey) {
            audio.playDoorLock();
            setAlert('Hộp nhạc bị khóa! Hãy kiểm tra ngăn kéo đầu giường để biết chìa khóa đang cất ở đâu.', 4.0);
            return;
          }
          item.solved = true;
          removeFromInventoryById('musicbox_key_item');
          musicBoxActiveUntil = elapsedSeconds + 10.0;
          audio.playMusicBox();
          markClueFound('clue_bedroom');
          wifeAI.attractToMusicBox(item.position, aiEvents);

          openNoteModal({
            id: 'note_musicbox_letter',
            title: 'Lá Thư Trong Hộp Nhạc',
            subtitle: 'Phòng ngủ · Manh mối 7/8',
            roomLabel: 'Phòng Ngủ (Tầng 2)',
            category: 'thu',
            body: 'Giai điệu bài hát đám cưới vang lên khắp căn nhà — tiếng nhạc có thể thu hút người vợ đi lên Phòng Ngủ!\n\nBên trong hộp nhạc có một lá thư gấp gọn:\n“Em chỉ cần anh ở bên em. Một mình anh thôi.”\n\nDưới lá thư có ghi rõ con số: 1.',
            highlightDigit: '1',
            extraTag: 'Cảnh báo: Tiếng nhạc đang thu hút người vợ đến Phòng Ngủ!',
          });
          return;
        }

        // --- CLUE ROOM 6: STUDY ---
        if (item.kind === 'rug') {
          if (!hasDeskKey) {
            if (
              addToInventory({
                id: 'desk_key_item',
                category: 'key',
                label: 'Khóa Ngăn Bàn',
                description: 'Dùng mở ngăn kéo bàn Phòng Làm Việc',
                droppable: true,
              })
            ) {
              audio.playPickupChime();
              openNoteModal({
                id: 'note_desk_key',
                title: 'Chìa Khóa Dưới Tấm Thảm',
                subtitle: 'Phòng làm việc (Tầng 2)',
                roomLabel: 'Phòng Làm Việc (Tầng 2)',
                category: 'manh_moi',
                body: 'Bạn lật nhẹ góc tấm thảm lên và nghe tiếng kim loại chạm sàn gỗ.\n\nĐó là chiếc chìa khóa dùng để mở ngăn bàn làm việc đang bị khóa.',
                extraTag: 'Đã nhặt: Khóa Ngăn Bàn (1 ô túi đồ)',
              });
            }
          } else {
            setAlert('Dưới tấm thảm không còn gì nữa.', 2.4);
          }
          return;
        }

        if (item.kind === 'study_drawer') {
          if (!hasDeskKey) {
            audio.playDoorLock();
            setAlert('Ngăn bàn bị khóa chặt! Hãy lục tìm thật kỹ trong phòng để thấy chìa khóa.', 3.6);
            return;
          }
          hasDiary = true;
          removeFromInventoryById('desk_key_item');
          audio.playPickupChime();
          openNoteModal({
            id: 'note_study_diary',
            title: 'Hồ Sơ Điều Tra & Cuốn Nhật Ký',
            subtitle: 'Phòng làm việc · Câu đố tổng hợp',
            roomLabel: 'Phòng Làm Việc (Tầng 2)',
            category: 'nhat_ky',
            body:
              'Bạn mở khóa ngăn bàn và lấy ra hồ sơ điều tra cùng cuốn nhật ký:\n\n' +
              '• “Hai chúng ta từng có những ngày hạnh phúc.”\n' +
              '• “Một người đã ra đi.”\n' +
              '• “Hai trái tim từng chung một mái nhà.”\n' +
              '• “Không còn ai ở bên cạnh.”\n\n' +
              'LỜI NHẮN CUỐI CÙNG:\n“Khi tất cả đã biến mất, thứ còn lại là gì?”\n(Đáp án không phải một thứ có thể nhìn thấy... Hãy nhập đáp án vào Chiếc Hộp Khóa Bí Mật trên bàn)',
            extraTag: 'Đã lưu vào [J] Nhật Ký — Giải mã Chiếc Hộp Bí Mật!',
          });
          return;
        }

        if (item.kind === 'secret_box') {
          if (secretBoxSolved) {
            markClueFound('clue_study');
            openNoteModal({
              id: 'note_secret_box_solved',
              title: 'Chiếc Hộp Khóa Bí Mật',
              subtitle: 'Phòng làm việc · Manh mối 8/8',
              roomLabel: 'Phòng Làm Việc (Tầng 2)',
              category: 'manh_moi',
              body: 'Bên trong chiếc hộp đã mở là mảnh giấy ghi chữ số cuối cùng: 0.',
              highlightDigit: '0',
            });
          } else {
            phase = 'wordbox_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenWordBox(hasDiary);
            emitHud();
          }
          return;
        }

        // --- ESCAPE PUZZLE 2, 3, 4 & WORKBENCH ---
        if (item.kind === 'attic_carton') {
          const idx = item.metaIndex ?? 0;
          audio.playCardboardRustle();
          if (idx === 2) {
            if (item.solved) {
              setAlert('Thùng carton khóa số đã mở và không còn gì bên trong.', 2.5);
            } else {
              phase = 'attic_carton_modal';
              if (document.pointerLockElement === renderer.domElement) {
                document.exitPointerLock();
              }
              callbacksRef.current.onOpenAtticCarton();
              emitHud();
            }
          } else if (idx === 1 || idx === 3) {
            audio.playJumpscareSting();
            noiseLevel = 80;
            setAlert(
              idx === 1
                ? 'RẦM! Một con búp bê cũ đổ nhào từ đống quần áo trong thùng carton làm bạn giật bắn mình!'
                : 'SOẠT! Khung ảnh cưới vỡ rơi lách cách từ trong thùng carton!',
              3.8
            );
          } else {
            setAlert(
              idx === 0
                ? 'Thùng carton chứa đầy đồ chơi gỗ phủ bụi, không có thứ bạn cần.'
                : 'Thùng carton đựng những đôi giày trẻ em cũ kỹ.',
              3.2
            );
          }
          return;
        }

        if (item.kind === 'attic_diary') {
          atticDiaryRead = true;
          audio.playPickupChime();
          openNoteModal({
            id: 'note_attic_diary',
            title: 'Cuốn Nhật Ký Cũ Trên Gác Mái',
            subtitle: 'Gác mái · Ký ức ngày vui',
            roomLabel: 'Gác Mái',
            category: 'nhat_ky',
            dateTag: '14/05/2011',
            body:
              'Trang nhật ký viết bằng nét chữ nắn nót nhưng nhòe vài giọt nước mắt:\n\n' +
              '“Ngày 14/05/2011 — Bác sĩ vừa báo tin vui. Trong em đang có một sinh linh bé nhỏ lớn lên từng ngày.\n' +
              'Đó là ngày chúng ta biết con sắp đến... ngày hạnh phúc nhất cuộc đời em.”',
            highlightDigit: '14/05/2011',
            extraTag: 'Ghi nhớ: 14/05/2011',
          });
          return;
        }

        if (item.kind === 'bedroom_wedding_photo') {
          bedroomPhotoRead = true;
          audio.playPickupChime();
          openNoteModal({
            id: 'note_bedroom_wedding_photo',
            title: 'Mặt Sau Ảnh Cưới Phòng Ngủ',
            subtitle: 'Phòng ngủ · Kỷ vật ngày cưới',
            roomLabel: 'Phòng Ngủ (Tầng 2)',
            category: 'anh',
            dateTag: '21/10/2010',
            body:
              'Bạn lật mặt sau khung ảnh cưới hai vợ chồng đang mỉm cười rạng rỡ.\n\n' +
              'Dòng chữ khắc gọn gàng dưới lớp kính:\n“Ngày cưới: 21/10/2010”\n“Lời hứa: Mãi mãi bên nhau.”',
            highlightDigit: '21/10/2010',
            extraTag: 'Lời hứa: Mãi mãi bên nhau',
          });
          return;
        }

        if (item.kind === 'bedroom_memory_cab') {
          if (item.solved) {
            setAlert('Tủ kỷ vật đã mở.', 2.4);
          } else {
            phase = 'bedroom_promise_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenBedroomPromise();
            emitHud();
          }
          return;
        }

        if (item.kind === 'study_hospital_file') {
          studyHospitalRead = true;
          audio.playPickupChime();
          openNoteModal({
            id: 'note_study_hospital_file',
            title: 'Tập Hồ Sơ Bệnh Viện Cũ',
            subtitle: 'Phòng làm việc · Mốc thời gian bi kịch',
            roomLabel: 'Phòng Làm Việc (Tầng 2)',
            category: 'manh_moi',
            body:
              'Bìa hồ sơ ghi rõ trình tự câu chuyện gia đình:\n\n' +
              '1. Ngày 21/10/2010 — Lễ cưới: Lời hứa không bao giờ rời xa.\n' +
              '2. Tin vui đón con — Những ngày gia đình tràn ngập hy vọng.\n' +
              '3. Biến cố tai nạn & mất con — Ngày mọi thứ trong căn nhà này thay đổi mãi mãi.',
            extraTag: 'Đã đọc Hồ Sơ Bệnh Viện Cũ',
          });
          return;
        }

        if (item.kind === 'study_slip') {
          const idx = item.metaIndex ?? 0;
          studySlipsFound[idx] = true;
          item.mesh.visible = false;
          audio.playPickupChime();
          const slipBodies = [
            'Mẩu giấy viết tay nhàu nát:\n\n“Ngày gia đình chúng ta nhận được tin vui.”',
            'Mẩu giấy viết tay gấp đôi:\n\n“Ngày mọi thứ bắt đầu thay đổi.”',
            'Mẩu giấy mực đã nhạt màu:\n\n“Ngày anh hứa sẽ không bao giờ bỏ em.”',
          ];
          const foundTotal = studySlipsFound.filter(Boolean).length;
          openNoteModal({
            id: `note_study_slip_${idx}`,
            title: `Mẩu Giấy Ký Ức (${foundTotal}/3)`,
            subtitle: 'Phòng làm việc · Sự thật bị che giấu',
            roomLabel: 'Phòng Làm Việc (Tầng 2)',
            category: 'manh_moi',
            body: slipBodies[idx] ?? slipBodies[0],
            extraTag: `Đã thu thập ${foundTotal}/3 mẩu giấy trong phòng`,
          });
          return;
        }

        if (item.kind === 'study_shotgun_drawer') {
          if (item.solved) {
            setAlert('Ngăn tủ khóa đã mở.', 2.4);
          } else {
            phase = 'study_timeline_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenStudyTimeline();
            emitHud();
          }
          return;
        }

        if (item.kind === 'attic_workbench') {
          if (hasShotgun) {
            setAlert('Bạn đã lắp ráp và mang theo khẩu Shotgun.', 2.8);
          } else {
            phase = 'shotgun_bench_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenShotgunBench([...workbenchPlaced]);
            emitHud();
          }
          return;
        }

        // --- SAFE & ANTIDOTE ---
        if (item.kind === 'safe') {
          if (safeUnlocked) {
            setAlert('Két sắt đã mở. Hãy lấy Lọ Thuốc Giải bên trong!', 3.0);
          } else {
            phase = 'safe_modal';
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            callbacksRef.current.onOpenSafe();
            emitHud();
          }
          return;
        }

        if (item.kind === 'antidote') {
          if (!safeUnlocked) {
            setAlert('Bạn phải mở khóa Két Sắt trước!', 3.0);
          } else if (!hasAntidote) {
            if (
              !addToInventory({
                id: 'antidote_item',
                category: 'antidote',
                label: 'Thuốc Giải',
                description: 'Mang lên Phòng Ngủ Tầng 2 cho người vợ',
                droppable: true,
              })
            ) {
              return;
            }
            item.mesh.visible = false;
            audio.playPickupChime();
            if (endingBranch === 'true') {
              endingStage = 'true_go_bedroom';
              wifePose = 'sitting';
              wifeAI.stageSittingInBedroom(aiEvents);
              setAlert('Đã lấy Thuốc Giải thật! Hãy lên Phòng Ngủ gặp người vợ đang ngồi trước gương.', 5.2);
              setWifeLine('Em đang ngồi đợi anh trước gương Phòng Ngủ...', 4.8);
            } else {
              endingStage = 'go_bedroom';
              cabinetDoorsOpen = false;
              wifePose = 'sitting';
              wifeAI.stageSittingOnBed();
              setAlert('Đã lấy Thuốc Giải! Hãy trở về Phòng Ngủ (Tầng 2) gặp người vợ đang ngồi trên giường.', 4.8);
            }
            emitHud();
          }
        }
      };

      const getActiveWeaponKind = (): 'none' | 'shotgun' | 'stun_gun' | 'tranq_dart' => {
        const sel = inventorySlots[selectedSlot];
        if (sel?.id === 'stun_gun_item' && (sel.charges ?? 0) > 0) return 'stun_gun';
        if (sel?.id === 'tranq_dart_0' || sel?.id === 'tranq_dart_1') return 'tranq_dart';
        if (sel?.category === 'shotgun' && hasShotgun && shotgunAmmo > 0) return 'shotgun';
        if (endingStage === 'escape_confront' && hasShotgun && shotgunAmmo > 0) return 'shotgun';
        if (stunGunCharges > 0 && endingStage !== 'escape_confront') return 'stun_gun';
        if (tranqDartCount > 0 && endingStage !== 'escape_confront') return 'tranq_dart';
        return 'none';
      };

      const fireShotgun = () => {
        if (phase !== 'playing' || isCutsceneLocked()) return;
        const activeKind = getActiveWeaponKind();

        if (activeKind === 'stun_gun') {
          if (wifeAI.incapacitatedTimer > 0 || wifeAI.recoverTimer > 0) {
            setAlert('Người vợ đang bất động — đừng lãng phí năng lượng súng điện!', 2.8);
            return;
          }
          const stunIdx = inventorySlots.findIndex((s) => s?.id === 'stun_gun_item' && (s.charges ?? 0) > 0);
          if (stunIdx === -1) return;
          const stunItem = inventorySlots[stunIdx]!;
          const nextCharges = Math.max(0, (stunItem.charges ?? 1) - 1);
          if (nextCharges <= 0) {
            inventorySlots[stunIdx] = null;
          } else {
            stunItem.charges = nextCharges;
            stunItem.label = `Súng Bắn Điện (${nextCharges}/2)`;
          }
          syncBagCapabilities();

          audio.init();
          audio.playElectricZap(false);
          weaponRecoil = 1.0;
          pitch = THREE.MathUtils.clamp(pitch + 0.04, -1.35, 1.35);
          noiseLevel = Math.max(noiseLevel, 88);

          camera.getWorldDirection(_camDir);
          electricBeamStart.set(0.18, -0.12, -0.46).applyMatrix4(camera.matrixWorld);
          _toItem.set(wifeAI.position.x, wifeAI.position.y + 1.25, wifeAI.position.z).sub(camera.position);
          const dist = _toItem.length();
          _toItem.divideScalar(Math.max(0.001, dist));
          const aimDot = _camDir.dot(_toItem);
          const floorIdx = Math.max(1, getFloorIndexFromY(playerGroundY)) as 1 | 2 | 3;
          const sameFloor = Math.abs(wifeAI.position.y - playerGroundY) < 2.4;
          const clearShot =
            sameFloor &&
            hasLineOfSight(
              camera.position.x,
              camera.position.z,
              wifeAI.position.x,
              wifeAI.position.z,
              getFloorWalls(floorIdx)
            );

          if (
            clearShot &&
            dist < 13.5 &&
            aimDot > 0.78 &&
            endingStage === 'none' &&
            wifeAI.state !== 'soothed'
          ) {
            electricBeamEnd.set(wifeAI.position.x, wifeAI.position.y + 1.22, wifeAI.position.z);
            electricBeamTimer = 0.42;
            electricBeamLine.visible = true;
            electricBurstCooldown = 2.6;
            wifeAI.applyElectricStun(60, aiEvents);
            wifeModel.setElectricArcs(true, 1.0, elapsedSeconds);
            audio.playWifeScream();
            setAlert(
              nextCharges > 0
                ? `TRÚNG ĐÍCH! Người vợ bị giật điện ngã gục! Nhanh chóng hành động trước khi cô ấy tỉnh lại... (Còn ${nextCharges}/2 lần dùng)`
                : 'TRÚNG ĐÍCH! Người vợ bị giật điện ngã gục! Hãy cẩn thận — không ai biết khi nào cô ấy sẽ tỉnh dậy...',
              4.6
            );
          } else {
            electricBeamEnd.copy(electricBeamStart).addScaledVector(_camDir, 7.0);
            electricBeamTimer = 0.28;
            electricBeamLine.visible = true;
            setAlert(
              nextCharges > 0
                ? `Bắn trượt! Tia điện không trúng người vợ (Còn ${nextCharges}/2 lần dùng).`
                : 'Bắn trượt! Súng Bắn Điện đã hết năng lượng.',
              3.2
            );
          }
          emitHud();
          return;
        }

        if (activeKind === 'tranq_dart') {
          if (flyingDartActive) return;
          if (wifeAI.incapacitatedTimer > 0 || wifeAI.recoverTimer > 0) {
            setAlert('Người vợ đang bất động — giữ lại phi tiêu thuốc mê để phòng thân!', 2.8);
            return;
          }
          const dartIdx = inventorySlots.findIndex(
            (s) => s?.id === 'tranq_dart_0' || s?.id === 'tranq_dart_1'
          );
          if (dartIdx === -1) return;
          inventorySlots[dartIdx] = null;
          syncBagCapabilities();

          audio.init();
          audio.playDartFire();
          weaponRecoil = 0.85;
          noiseLevel = Math.max(noiseLevel, 32);

          camera.getWorldDirection(_camDir);
          flyingDartPos.set(0.18, -0.1, -0.45).applyMatrix4(camera.matrixWorld);
          _toItem.set(wifeAI.position.x, wifeAI.position.y + 1.25, wifeAI.position.z).sub(camera.position);
          const dist = _toItem.length();
          _toItem.divideScalar(Math.max(0.001, dist));
          const aimDot = _camDir.dot(_toItem);
          const floorIdx = Math.max(1, getFloorIndexFromY(playerGroundY)) as 1 | 2 | 3;
          const sameFloor = Math.abs(wifeAI.position.y - playerGroundY) < 2.4;
          const clearDart =
            sameFloor &&
            hasLineOfSight(
              camera.position.x,
              camera.position.z,
              wifeAI.position.x,
              wifeAI.position.z,
              getFloorWalls(floorIdx)
            );

          if (
            clearDart &&
            dist < 17.5 &&
            aimDot > 0.8 &&
            endingStage === 'none' &&
            wifeAI.state !== 'soothed'
          ) {
            flyingDartWillHit = true;
            flyingDartTarget.set(wifeAI.position.x, wifeAI.position.y + 1.24, wifeAI.position.z);
          } else {
            flyingDartWillHit = false;
            flyingDartTarget.copy(flyingDartPos).addScaledVector(_camDir, 12.0);
          }
          flyingDartMesh.position.copy(flyingDartPos);
          flyingDartMesh.lookAt(flyingDartTarget);
          flyingDartMesh.visible = true;
          flyingDartActive = true;
          emitHud();
          return;
        }

        if (!hasShotgun || shotgunAmmo <= 0) return;
        if (endingStage !== 'escape_confront') {
          setAlert('Hãy giữ viên đạn duy nhất! Chỉ bắn khi đối mặt trực diện với người vợ lúc thoát thân.', 3.4);
          return;
        }
        audio.init();
        shotgunAmmo = 0;
        shotgunRecoil = 1.0;
        shotgunFlashTimer = 0.09;
        pitch = THREE.MathUtils.clamp(pitch + 0.085, -1.35, 1.35);
        audio.playShotgunBlast();
        noiseLevel = 100;

        if (endingStage === 'escape_confront') {
          camera.getWorldDirection(_camDir);
          _toItem.set(wifeAI.position.x, wifeAI.position.y + 1.25, wifeAI.position.z).sub(camera.position);
          const dist = _toItem.length();
          _toItem.divideScalar(Math.max(0.001, dist));
          const aimDot = _camDir.dot(_toItem);
          if (aimDot > 0.85 && dist < 28) {
            wifePose = 'collapsed';
            wifeAI.currentSpeed = 0;
            wifeDialogue = null;
            audio.playKeyDrop();
            house.escapeKeyMesh.position.set(wifeAI.position.x + 0.25, 0.08, wifeAI.position.z + 0.72);
            house.escapeKeyMesh.visible = true;
            house.escapeKeyItem.position.set(wifeAI.position.x + 0.25, 0.25, wifeAI.position.z + 0.72);
            house.escapeKeyItem.solved = false;
            setAlert('CÔ ẤY ĐÃ GỤC XUỐNG! Nhặt CHÌA KHÓA CỬA CHÍNH đang phát sáng ngay cạnh cô ấy!', 5.2);
            emitHud();
            return;
          }
        }

        // Missed / wasted the single shell!
        endingStage = 'escape_gameover_rush';
        endingTimer = 0;
        gameoverRushShrieked = true;
        gameoverRushCaught = false;
        audio.stopGameplayBgm();
        audio.setEscapeSilence(false);
        audio.playWifeShriekCorrupt();
        setAlert('BẠN ĐÃ BẮN HỤT VIÊN ĐẠN DUY NHẤT!', 3.2);
        emitHud();
      };

      controlApiRef.current = {
        startGame: () => {
          audio.init();
          audio.startGameplayBgm(true);
          resetWorldState('playing');
          emitHud();
        },
        restartGame: () => {
          audio.init();
          audio.startGameplayBgm(true);
          resetWorldState('playing');
          requestLock();
          emitHud();
        },
        skipIntro: () => {
          if (phase !== 'playing' || !endingStage.startsWith('intro_')) return;
          audio.init();
          audio.stopCarRainLoop();
          audio.stopExteriorRainLoop();
          endingStage = 'none';
          endingTimer = 0;
          blackoutOpacity = 0;
          blackoutWhisper = null;
          cameraRoll = 0;
          currentEyeY = EYE_STAND;
          wifePose = 'normal';
          houseLightsBlackout = false;
          houseLightsWildFlicker = false;
          hemiLight.intensity = 0.22;
          phoneNotification = null;
          protagonistDialogue = null;
          protagonistDialogueTimer = 0;
          wifeDialogue = null;
          wifeDialogueTimer = 0;
          introWarningBanner = null;
          house.introLivingBriefcase.visible = true;
          house.introHungCoat.visible = true;
          house.carBriefcase.visible = false;
          house.carPhoneGroup.visible = false;
          house.introWindowSilhouette.visible = false;
          house.introWindowLight.intensity = 0;
          house.introWindowGlassMat.emissiveIntensity = 0;
          house.carGroup.position.set(-1.4, 0, 26.2);
          house.carGroup.rotation.y = 0;
          house.carHeadlightL.intensity = 0;
          house.carHeadlightR.intensity = 0;
          house.carHeadlightBeams.visible = false;
          house.carWiperL.rotation.z = -0.78;
          house.carWiperR.rotation.z = -0.78;
          house.carHeadlightGlowMat.color.setHex(0x3f434a);
          house.carDashGlow.visible = false;
          house.frontDoorItem.isLocked = true;
          setDoorOpenState(house.frontDoorItem, false);
          if (house.frontDoorItem.pivot) house.frontDoorItem.pivot.rotation.y = 0;
          const expFog = scene.fog as THREE.FogExp2;
          (scene.background as THREE.Color).setHex(0x030204);
          expFog.color.setHex(0x030204);
          expFog.density = 0.068;
          vignetteOpacity = 0;
          staticNoiseOpacity = 0;
          screenBlurPx = 0;
          camera.fov = 70;
          camera.updateProjectionMatrix();
          wifeAI.reset();
          wifeModel.setHoldingKnife(false);
          wifeModel.setHoldingChildDress(false);
          wifeModel.updateVisuals(5.0, 0, 'calm', 0, 0, 'normal');
          wifeModel.root.visible = true;
          wifeModel.root.position.copy(wifeAI.position);
          wifeModel.root.rotation.y = wifeAI.yaw;
          playerGroundY = 0;
          playerPos.set(0, EYE_STAND, 6.8);
          yaw = 0;
          pitch = 0;
          flashlightOn = true;
          flashlight.intensity = 5.4;
          setProtagonistLine(
            'Chìa khóa cửa chính biến mất rồi... Đầu mình đau quá, không sao nhớ nổi mật mã két sắt Phòng Làm Việc. Mình phải giữ im lặng, lần theo 8 manh mối quanh nhà để cứu cô ấy!',
            6.0
          );
          setAlert(
            'Tìm 8 manh mối mở Két Sắt ở Phòng Làm Việc (Tầng 2) · Bấm [Sổ Manh Mối] để theo dõi · Nhấn [C] đi khẽ, trốn vào Tủ Quần Áo nếu cô ấy đuổi.',
            6.5
          );
          requestLock();
          emitHud();
        },
        exitToTitle: () => {
          audio.stopAllBgm();
          audio.setMuffled(false);
          audio.setEscapeSilence(false);
          audio.stopEscapeChasePulse();
          audio.stopCarRainLoop();
          audio.stopExteriorRainLoop();
          resetWorldState('title');
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          emitHud();
        },
        resumePlay: () => {
          if (
            phase === 'note_modal' ||
            phase === 'journal_modal' ||
            phase === 'torn_paper_modal' ||
            phase === 'photo_order_modal' ||
            phase === 'date_riddle_modal' ||
            phase === 'clock_modal' ||
            phase === 'wordbox_modal' ||
            phase === 'safe_modal' ||
            phase === 'portrait_modal' ||
            phase === 'cabinet_secrets_modal' ||
            phase === 'shed_puzzle_modal' ||
            phase === 'attic_carton_modal' ||
            phase === 'bedroom_promise_modal' ||
            phase === 'study_timeline_modal' ||
            phase === 'shotgun_bench_modal' ||
            phase === 'generator_modal'
          ) {
            phase = 'playing';
            requestLock();
            emitHud();
          }
        },
        openJournal: () => {
          if (phase !== 'playing' || isCutsceneLocked()) return;
          phase = 'journal_modal';
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock();
          }
          callbacksRef.current.onOpenJournal();
          emitHud();
        },
        solvePastTimeline: () => {
          pastTimelineSolved = true;
          audio.playPickupChime();
          emitHud();
        },
        solveTornPaper: () => {
          tornPaperSolved = true;
          markClueFound('clue_living');
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_torn_paper_solved',
            title: 'Ghép Hoàn Chỉnh 3 Mảnh Giấy',
            subtitle: 'Tầng 1 · Manh mối 2/8',
            roomLabel: 'Phòng Khách · Trà · Thư Viện',
            category: 'manh_moi',
            body: 'Khi ghép đúng thứ tự 3 mảnh giấy rách, dòng chữ liền mạch hiện ra:\n\n“Kỷ niệm vỡ đôi, nhưng mái ấm bắt đầu từ bình gốm vỡ, còn lại nét mực viết vội: CHỮ SỐ THỨ HAI CỦA KÉT SẮT LÀ [ 2 ].”',
            highlightDigit: '2',
          });
          emitHud();
        },
        solveCalendarRiddle: () => {
          const drawerItem = house.interactables.find((i) => i.id === 'kitchen_drawer');
          if (drawerItem) drawerItem.solved = true;
          hasCalendar = true;
          removeFromInventoryById('kitchen_key_item');
          markClueFound('clue_kitchen');
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_kitchen_riddle_solved',
            title: 'Cuốn Lịch Ngày Cưới',
            subtitle: 'Nhà bếp · Manh mối 4/8',
            roomLabel: 'Nhà Bếp (Tầng 1)',
            category: 'manh_moi',
            dateTag: '21/10/2010',
            body: 'Bạn đã giải câu đố trên cuốn lịch ngày cưới.\n\n“Chỉ có MỘT ngày duy nhất anh nhớ mãi.” — Chữ số thứ tư của két sắt là: 1.',
            highlightDigit: '1',
          });
          emitHud();
        },
        solvePhotoOrder: () => {
          bathroomSolved = true;
          markClueFound('clue_bathroom');
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_bathroom_photo_solved',
            title: '2 Trái Tim Son Đỏ Sau Hơi Nước',
            subtitle: 'Phòng tắm · Manh mối 5/8',
            roomLabel: 'Phòng Tắm (Tầng 1)',
            category: 'manh_moi',
            body: 'Khi xếp đúng trình tự 4 bức ảnh kỷ niệm gia đình, hai dấu trái tim vẽ bằng son đỏ rực lên trên mặt gương.\n\nChữ số thứ năm của két sắt là: 2.',
            highlightDigit: '2',
          });
          emitHud();
        },
        selectInventorySlot: (idx: number) => {
          if (idx >= 0 && idx < 3) {
            selectedSlot = idx;
            emitHud();
          }
        },
        useInventorySlot: (idx: number) => {
          if (phase !== 'playing' || isCutsceneLocked()) return;
          selectedSlot = idx;
          const slotItem = inventorySlots[idx];
          if (!slotItem) {
            emitHud();
            return;
          }
          if (slotItem.category === 'battery') {
            useBatteryItem(idx);
          } else if (slotItem.category === 'flashlight') {
            controlApiRef.current?.toggleFlashlight();
          } else {
            setAlert(`${slotItem.label}${slotItem.description ? ` — ${slotItem.description}` : ''}`, 3.0);
            emitHud();
          }
        },
        dropSelectedItem: () => {
          dropSelectedItem();
        },
        finishCabinetSecrets: () => {
          if (endingStage === 'bad_open_cabinet') {
            phase = 'playing';
            endingStage = 'bad_wife_approach';
            endingTimer = 0;
            badApproachStep = 0;
            cabinetDoorsOpen = true;
            wifePose = 'normal';
            wifeDialogue = null;
            systemAlert = null;
            wifeAI.position.set(-9.75, FLOOR_2_Y, 8.25);
            wifeAI.yaw = Math.atan2(-6.35 - -9.75, 10.65 - 8.25);
            playerGroundY = FLOOR_2_Y;
            playerPos.set(-6.35, FLOOR_2_Y + EYE_STAND, 10.65);
            currentEyeY = EYE_STAND;
            yaw = Math.atan2(-(-9.75 - -6.35), -(8.25 - 10.65));
            pitch = 0;
            cameraRoll = 0;
            camera.fov = 70;
            camera.updateProjectionMatrix();
            if (document.pointerLockElement === renderer.domElement) {
              document.exitPointerLock();
            }
            emitHud();
          } else {
            phase = 'playing';
            requestLock();
            emitHud();
          }
        },
        solveClockPuzzle: () => {
          clockSolved = true;
          house.clockHourHand.rotation.z = 0;
          house.clockMinuteHand.rotation.z = 0;
          house.clockDrawer.position.z = 0.22;
          markClueFound('clue_hallway');
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_clock_solved',
            title: 'Ngăn Bí Mật Đồng Hồ Bật Mở',
            subtitle: 'Hành lang · Manh mối 6/8',
            roomLabel: 'Hành Lang (Tầng 1)',
            category: 'manh_moi',
            body: 'Khi cả hai kim chỉ đúng vị trí 12 giờ, một ngăn nhỏ phía dưới đồng hồ bật ra!\n\nBên trong có mảnh giấy ghi chữ số: 0.',
            highlightDigit: '0',
          });
          emitHud();
        },
        solveWordBoxPuzzle: () => {
          secretBoxSolved = true;
          house.secretBoxLid.rotation.x = -1.25;
          markClueFound('clue_study');
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_wordbox_solved',
            title: 'Chiếc Hộp Bí Mật Đã Mở',
            subtitle: 'Phòng làm việc · Manh mối 8/8',
            roomLabel: 'Phòng Làm Việc (Tầng 2)',
            category: 'manh_moi',
            body: 'Đáp án EMPTY (Trống rỗng) đã mở khóa chiếc hộp!\n\nBên trong có mảnh giấy ghi chữ số cuối cùng: 0.',
            highlightDigit: '0',
          });
          emitHud();
        },
        solveShedPuzzle: () => {
          house.shedDoorItem.isLocked = false;
          setDoorOpenState(house.shedDoorItem, true);
          audio.playPickupChime();
          audio.playDoorCreak();
          phase = 'playing';
          setAlert('Cửa nhà kho đã mở! Hãy vào bên trong lấy chiếc xẻng sắt.', 4.5);
          requestLock();
          emitHud();
        },
        solveAtticCarton: () => {
          const carton = house.interactables.find((i) => i.id === 'attic_carton_2');
          if (carton) carton.solved = true;
          if (
            !addToInventory({
              id: 'shotgun_part_1',
              category: 'shotgun_part',
              label: 'Khóa Nòng (#2)',
              description: 'Mang tới Bàn Lắp Ráp trên Gác Mái',
              droppable: true,
            })
          ) {
            phase = 'playing';
            requestLock();
            emitHud();
            return;
          }
          shotgunPieces[1] = true;
          const total = shotgunPieces.filter(Boolean).length;
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_shotgun_1',
            title: 'Mảnh Shotgun Số 2 (Thân Khóa Nòng)',
            subtitle: `Gác mái · Mảnh Shotgun ${total}/4`,
            roomLabel: 'Gác Mái (Tầng 3)',
            category: 'manh_moi',
            body:
              'Ổ khóa số bật mở với ngày 14/05/2011!\n\nBên trong thùng carton là phần thân khóa nòng thép của khẩu shotgun được bọc kỹ trong giấy báo cũ.' +
              (total >= 4
                ? '\n\n★ BẠN ĐÃ ĐỦ 4/4 MẢNH! Hãy đặt các mảnh lên Bàn Lắp Ráp ngay trên Gác Mái.'
                : ''),
            extraTag: total >= 4 ? 'Đủ 4/4 mảnh! Quay lại Bàn Lắp Ráp' : `Đã thu thập ${total}/4 mảnh`,
          });
          emitHud();
        },
        solveBedroomCabinet: () => {
          const cab = house.interactables.find((i) => i.id === 'bedroom_memory_cab');
          if (cab) cab.solved = true;
          if (
            !addToInventory({
              id: 'shotgun_part_2',
              category: 'shotgun_part',
              label: 'Báng Shotgun (#3)',
              description: 'Mang tới Bàn Lắp Ráp trên Gác Mái',
              droppable: true,
            })
          ) {
            phase = 'playing';
            requestLock();
            emitHud();
            return;
          }
          shotgunPieces[2] = true;
          const total = shotgunPieces.filter(Boolean).length;
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_shotgun_2',
            title: 'Mảnh Shotgun Số 3 (Báng Gỗ)',
            subtitle: `Phòng ngủ · Mảnh Shotgun ${total}/4`,
            roomLabel: 'Phòng Ngủ (Tầng 2)',
            category: 'thu',
            body:
              'Chiếc tủ kỷ vật bật mở. Bên cạnh báng gỗ chạm khắc của khẩu shotgun là một bức thư tay nhỏ:\n\n' +
              '“Em đã giữ tất cả những kỷ vật của chúng ta. Em chưa từng muốn quên bất cứ điều gì...”' +
              (total >= 4
                ? '\n\n★ BẠN ĐÃ ĐỦ 4/4 MẢNH! Hãy quay lại Bàn Lắp Ráp trên Gác Mái.'
                : ''),
            extraTag: total >= 4 ? 'Đủ 4/4 mảnh! Quay lại Bàn Lắp Ráp' : `Đã thu thập ${total}/4 mảnh`,
          });
          emitHud();
        },
        solveStudyDrawer: () => {
          const drawer = house.interactables.find((i) => i.id === 'study_shotgun_drawer');
          if (drawer) drawer.solved = true;
          if (
            !addToInventory({
              id: 'shotgun_part_3',
              category: 'shotgun_part',
              label: 'Ống Bơm (#4)',
              description: 'Mang tới Bàn Lắp Ráp trên Gác Mái',
              droppable: true,
            })
          ) {
            phase = 'playing';
            requestLock();
            emitHud();
            return;
          }
          shotgunPieces[3] = true;
          const total = shotgunPieces.filter(Boolean).length;
          audio.playPickupChime();
          phase = 'note_modal';
          callbacksRef.current.onOpenNote({
            id: 'note_shotgun_3',
            title: 'Mảnh Shotgun Số 4 (Ống Bơm & Khóa Nòng)',
            subtitle: `Phòng làm việc · Mảnh Shotgun ${total}/4`,
            roomLabel: 'Phòng Làm Việc (Tầng 2)',
            category: 'thu',
            body:
              'Ngăn tủ “Sự thật bị che giấu” mở ra. Bên dưới lớp hồ sơ là mảnh súng cuối cùng kèm lời nhắn của người vợ:\n\n' +
              '“Nếu một ngày anh không còn lựa chọn nào khác, hãy tự bảo vệ mình. Em không muốn mất anh thêm lần nữa.”' +
              (total >= 4
                ? '\n\n★ BẠN ĐÃ TÌM ĐỦ 4/4 MẢNH! Hãy quay lại Bàn Lắp Ráp trên Gác Mái.'
                : ''),
            extraTag: total >= 4 ? 'Đủ 4/4 mảnh! Quay lại Bàn Lắp Ráp' : `Đã thu thập ${total}/4 mảnh`,
          });
          emitHud();
        },
        placeShotgunPiece: (slotIndex: number) => {
          if (shotgunPieces[slotIndex] && !workbenchPlaced[slotIndex]) {
            workbenchPlaced[slotIndex] = true;
            removeFromInventoryById(`shotgun_part_${slotIndex}`);
            if (house.workbenchSlotMeshes[slotIndex]) {
              house.workbenchSlotMeshes[slotIndex].visible = true;
            }
            audio.playMetalSnap();
            if (workbenchPlaced.every(Boolean)) {
              house.workbenchSlotMeshes.forEach((m) => {
                m.visible = false;
              });
              house.workbenchAssembledShotgun.visible = true;
              house.workbenchShellMesh.visible = true;
              audio.playShotgunAssemble();
            }
            emitHud();
          }
          return [...workbenchPlaced] as [boolean, boolean, boolean, boolean];
        },
        claimShotgun: () => {
          const bench = house.interactables.find((i) => i.id === 'attic_workbench');
          if (bench) bench.solved = true;
          house.workbenchAssembledShotgun.visible = false;
          house.workbenchShellMesh.visible = false;
          for (let i = 0; i < 4; i++) removeFromInventoryById(`shotgun_part_${i}`);
          const sgEntry: InventoryItem = {
            id: 'shotgun_main',
            category: 'shotgun',
            label: 'Shotgun (1 Đạn)',
            description: 'Khẩu súng tự vệ với duy nhất 1 viên đạn',
            droppable: false,
          };
          const freeSlot = inventorySlots.findIndex((s) => s === null);
          if (freeSlot !== -1) {
            inventorySlots[freeSlot] = sgEntry;
            selectedSlot = freeSlot;
          } else {
            inventorySlots[selectedSlot] = sgEntry;
          }
          hasShotgun = true;
          shotgunAmmo = 1;
          shotgunReadyBannerTimer = 4.6;
          audio.playPickupChime();
          phase = 'playing';
          requestLock();
          emitHud();
        },
        fireShotgun: () => {
          fireShotgun();
        },
        generatorConnectWire: () => {
          audio.init();
          audio.playWireConnect();
        },
        generatorWrongWire: () => {
          audio.init();
          audio.playElectricShort();
        },
        generatorStartRestore: () => {
          audio.init();
          audio.playGeneratorStart();
          powerOutageState = 'normal';
          powerOutageCountdown = 120 + Math.random() * 60;
          powerFlickerTimer = 0;
          powerFlickerPulsesPlayed = 0;
          generatorVibeTimer = 4.2;
          powerBanner = {
            type: 'restored',
            title: 'ĐÃ KHÔI PHỤC ĐIỆN',
            subtitle: '-Nguồn điện trong căn nhà đã hoạt động trở lại-',
          };
          powerBannerTimer = 5.5;
          phase = 'playing';
          requestLock();
          emitHud();
        },
        submitPortraitCode: (code: string) => {
          if (code === SAFE_CODE) {
            portraitUnlocked = true;
            const paintingItem = house.interactables.find((i) => i.kind === 'painting');
            if (paintingItem) paintingItem.solved = true;
            house.setPortraitRevealed(true);
            audio.playPickupChime();
            archiveJournalEntry({
              id: 'portrait_secret_11072008',
              title: 'Mật Mã Ẩn Sau Bức Chân Dung',
              roomLabel: 'Phòng Khách (Tầng 1)',
              category: 'thu',
              dateTag: '11/07/2008',
              collectedAtSec: Math.round(elapsedSeconds),
              body: [
                'Ẩn sau lớp vải bức chân dung là mã két bí mật thứ hai: 11072008 (Ngày dọn về tổ ấm: 11/07/2008).',
                'Dùng mã 11072008 mở két sắt trên Phòng Làm Việc sẽ mở ra sự thật thực sự phía sau màn sương ký ức.',
              ],
            });
            setAlert('Mật mã sau Bức Tranh Vợ Chồng đã mở! Mã ẩn 11072008 cùng bức thư đã rơi ra.', 5.5);
            emitHud();
            return true;
          }
          return false;
        },
        submitSafeCode: (code: string) => {
          if (code === SAFE_CODE || code === TRUE_SAFE_CODE) {
            endingBranch = code === TRUE_SAFE_CODE ? 'true' : 'bad';
            safeUnlocked = true;
            const safeItem = house.interactables.find((i) => i.kind === 'safe');
            if (safeItem) safeItem.solved = true;
            audio.playPickupChime();
            phase = 'playing';
            setAlert(
              endingBranch === 'true'
                ? 'Mật mã bí mật 11072008 chính xác! Lấy Thuốc Giải thật ngay!'
                : 'Mật mã 02012010 chính xác! Két sắt đã mở — Lấy Thuốc Giải ngay!',
              4.8
            );
            requestLock();
            emitHud();
            return true;
          } else {
            noiseLevel = Math.max(noiseLevel, 55);
            wifeAI.notifySound(
              new THREE.Vector3(16.2, FLOOR_2_Y + 0.85, 12.2),
              32,
              18,
              'Tiếng bíp gì phát ra từ Phòng Làm Việc tầng trên vậy?!',
              getFloorWalls(2),
              aiEvents,
              true
            );
            return false;
          }
        },
        toggleMute: () => {
          audio.init();
          audio.setMuted(!audio.isMuted());
          emitHud();
        },
        setSfxVolume: (volume: number) => {
          audio.setSfxVolume(volume);
        },
        setMusicVolume: (volume: number) => {
          audio.setMusicVolume(volume);
        },
        previewSfx: () => {
          audio.init();
          audio.playPickupChime();
        },
        previewMusic: () => {
          audio.init();
          audio.playMusicPreview();
        },
        setVirtualMove: (forward: number, strafe: number) => {
          virtualForward = THREE.MathUtils.clamp(forward, -1, 1);
          virtualStrafe = THREE.MathUtils.clamp(strafe, -1, 1);
        },
        addLookDelta: (dx: number, dy: number) => {
          if (phase !== 'playing' || isCutsceneLocked()) return;
          audio.init();
          const sens = 0.0042;
          yaw -= dx * sens;
          pitch = THREE.MathUtils.clamp(pitch - dy * sens, -1.35, 1.35);
        },
        triggerInteract: () => {
          audio.init();
          if (phase !== 'title') audio.ensureActiveBgmPlaying();
          handleInteraction();
        },
        toggleFlashlight: () => {
          if (phase !== 'playing' || isCutsceneLocked()) return;
          if (!hasFlashlight) {
            setAlert('Bạn đã đặt đèn pin xuống sàn rồi!', 2.6);
            return;
          }
          if (flashlightBattery <= 0) {
            flashlightOn = false;
            flashlight.intensity = 0;
            audio.playFlashlightFlickerClick();
            setAlert('Đèn pin hết sạch pin (0%)! Hãy tìm pin AA và nhấn [R] để thay.', 3.4);
            emitHud();
            return;
          }
          audio.init();
          audio.ensureActiveBgmPlaying();
          flashlightOn = !flashlightOn;
          flashlight.intensity = flashlightOn ? 5.4 : 0;
          audio.playFlashlightClick();
          emitHud();
        },
        toggleCrouch: () => {
          if (phase !== 'playing' || isCutsceneLocked()) return;
          isCrouching = !isCrouching;
          emitHud();
        },
        setVirtualSprint: (active: boolean) => {
          virtualSprint = active;
        },
      };

      const onKeyDown = (e: KeyboardEvent) => {
        keys[e.code] = true;
        if (phase !== 'title') {
          audio.ensureActiveBgmPlaying();
        }
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        if (e.code === 'KeyM') {
          controlApiRef.current?.toggleMute();
          return;
        }
        if (e.code === 'KeyJ') {
          if (phase === 'playing' && !isCutsceneLocked() && !endingStage.startsWith('intro_')) {
            controlApiRef.current?.openJournal();
          }
          return;
        }
        if (phase !== 'playing') return;

        if (e.code === 'KeyF') {
          controlApiRef.current?.toggleFlashlight();
        } else if (e.code === 'KeyC') {
          if (isCutsceneLocked()) return;
          isCrouching = !isCrouching;
        } else if (e.code === 'KeyE') {
          handleInteraction();
        } else if (e.code === 'KeyQ') {
          dropSelectedItem();
        } else if (e.code === 'KeyR') {
          if (!isCutsceneLocked()) useBatteryItem();
        } else if (e.code === 'Digit1') {
          selectedSlot = 0;
          emitHud();
        } else if (e.code === 'Digit2') {
          selectedSlot = 1;
          emitHud();
        } else if (e.code === 'Digit3') {
          selectedSlot = 2;
          emitHud();
        } else if (e.code === 'Space') {
          if (getActiveWeaponKind() !== 'none') {
            e.preventDefault();
            fireShotgun();
          }
        }
      };

      const onKeyUp = (e: KeyboardEvent) => {
        keys[e.code] = false;
      };

      const onMouseMove = (e: MouseEvent) => {
        if (phase !== 'playing' || isCutsceneLocked()) return;
        const sens = 0.0022;
        if (document.pointerLockElement === renderer.domElement) {
          yaw -= e.movementX * sens;
          pitch = THREE.MathUtils.clamp(pitch - e.movementY * sens, -1.35, 1.35);
        } else if (draggingLook) {
          const dx = e.clientX - lastMouseX;
          const dy = e.clientY - lastMouseY;
          lastMouseX = e.clientX;
          lastMouseY = e.clientY;
          yaw -= dx * sens * 1.4;
          pitch = THREE.MathUtils.clamp(pitch - dy * sens * 1.4, -1.35, 1.35);
        }
      };

      let lastTouchAt = 0;
      const onTouchStartGuard = () => {
        lastTouchAt = performance.now();
        if (phase !== 'title') {
          audio.ensureActiveBgmPlaying();
        }
      };

      const onMouseDown = (e: MouseEvent) => {
        if (phase !== 'title') {
          audio.ensureActiveBgmPlaying();
        }
        if (phase !== 'playing') return;
        if (performance.now() - lastTouchAt < 700) return;
        audio.init();
        audio.ensureActiveBgmPlaying();
        if (
          e.button === 0 &&
          document.pointerLockElement === renderer.domElement &&
          getActiveWeaponKind() !== 'none'
        ) {
          fireShotgun();
          return;
        }
        if (document.pointerLockElement !== renderer.domElement) {
          requestLock();
          draggingLook = true;
          lastMouseX = e.clientX;
          lastMouseY = e.clientY;
        }
      };

      const onMouseUp = () => {
        draggingLook = false;
      };

      const onPointerLockChange = () => {
        pointerLocked = document.pointerLockElement === renderer.domElement;
        emitHud();
      };

      const onPointerLockError = () => {
        pointerLocked = false;
      };

      const onResize = () => {
        if (!container) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (composer) {
          composer.setSize(w, h);
        }
        if (bloomPass) {
          bloomPass.resolution.set(w, h);
        }
      };

      const onContextLost = (e: Event) => e.preventDefault();

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('touchstart', onTouchStartGuard, { passive: true });
      renderer.domElement.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mouseup', onMouseUp);
      document.addEventListener('pointerlockchange', onPointerLockChange);
      document.addEventListener('pointerlockerror', onPointerLockError);
      window.addEventListener('resize', onResize);
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      let frameId = 0;
      let disposed = false;
      let hudAccum = 0;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const tick = () => {
        if (disposed) return;
        const dt = Math.min(0.08, _clock.getDelta());
        const nowSec = performance.now() * 0.001;

        house.pendulum.rotation.z = Math.sin(nowSec * 2.1) * 0.16;

        // Random Power Outage Banner & Timer
        if (powerBannerTimer > 0) {
          powerBannerTimer = Math.max(0, powerBannerTimer - dt);
          if (powerBannerTimer === 0) {
            powerBanner = null;
          }
        }
        if (generatorVibeTimer > 0) {
          generatorVibeTimer = Math.max(0, generatorVibeTimer - dt);
        }

        if (phase === 'playing' && endingStage === 'none') {
          if (powerOutageState === 'normal') {
            powerOutageCountdown -= dt;
            if (powerOutageCountdown <= 0) {
              powerOutageState = 'flickering';
              powerFlickerTimer = 0;
              powerFlickerPulsesPlayed = 1;
              audio.playElectricShort();
            }
          } else if (powerOutageState === 'flickering') {
            powerFlickerTimer += dt;
            if (powerFlickerPulsesPlayed === 1 && powerFlickerTimer >= 0.72) {
              powerFlickerPulsesPlayed = 2;
              audio.playElectricShort();
            } else if (powerFlickerPulsesPlayed === 2 && powerFlickerTimer >= 1.48) {
              powerFlickerPulsesPlayed = 3;
              audio.playElectricShort();
            }
            if (powerFlickerTimer >= 2.25) {
              powerOutageState = 'out';
              audio.playPowerSwitchOff();
              powerBanner = {
                type: 'out',
                title: 'Nguồn điện trong nhà đã bị ngắt !!',
                subtitle: '-sửa chữa để tiếp tục khám phá-',
              };
              powerBannerTimer = 6.5;
              emitHud();
            }
          }
        }

        // Generator Indicator & Vibration Animation
        if (powerOutageState === 'out') {
          const blink = Math.sin(nowSec * 6.2) > -0.15 ? 2.4 : 0.25;
          house.generatorIndicatorMat.color.setHex(0xef4444);
          house.generatorIndicatorMat.emissive.setHex(0xef4444);
          house.generatorIndicatorMat.emissiveIntensity = blink;
          house.generatorLight.color.setHex(0xef4444);
          house.generatorLight.intensity = blink * 0.65;
          house.generatorLeverPivot.rotation.x = THREE.MathUtils.damp(
            house.generatorLeverPivot.rotation.x,
            -0.55,
            8,
            dt
          );
          house.generatorGroup.position.copy(house.generatorBasePos);
        } else {
          house.generatorIndicatorMat.color.setHex(0x22c55e);
          house.generatorIndicatorMat.emissive.setHex(0x22c55e);
          house.generatorIndicatorMat.emissiveIntensity = 1.45;
          house.generatorLight.color.setHex(0x22c55e);
          house.generatorLight.intensity = 1.15;
          house.generatorLeverPivot.rotation.x = THREE.MathUtils.damp(
            house.generatorLeverPivot.rotation.x,
            0.45,
            8,
            dt
          );
          if (generatorVibeTimer > 0) {
            const amp = Math.min(1, generatorVibeTimer / 1.5) * 0.024;
            house.generatorGroup.position.set(
              house.generatorBasePos.x + Math.sin(nowSec * 68) * amp,
              house.generatorBasePos.y + Math.abs(Math.cos(nowSec * 82)) * amp * 0.5,
              house.generatorBasePos.z + Math.cos(nowSec * 57) * amp
            );
          } else {
            house.generatorGroup.position.copy(house.generatorBasePos);
          }
        }

        // Restore gameplay lighting cleanly if coming out of bright title lobby
        if (phase !== 'title' && titleLightingApplied) {
          titleLightingApplied = false;
          renderer.toneMappingExposure = 1.12;
          scene.environmentIntensity = 0.28;
          house.moonDirLight.intensity = 0.52;
          for (const sl of house.streetLights) sl.intensity = 1.9;
        }

        const isOutdoorsForAmbient =
          playerGroundY < FLOOR_2_Y - 0.5 && (camera.position.x < -18.2 || camera.position.z > 13.8);
        const applyElectricFixtureState = (
          powerFactor: number,
          indoorsBlackout: boolean,
          windowDim = false
        ) => {
          const bulbsOn = powerFactor > 0.2;
          for (const pl of house.powerLights) {
            pl.light.intensity = pl.baseIntensity * powerFactor;
          }
          for (const go of house.powerGlowObjects) {
            go.visible = bulbsOn;
          }
          for (const bm of house.powerBulbMats) {
            bm.mat.color.setHex(bulbsOn ? bm.onColor : 0x161513);
          }
          for (const em of house.powerEmissiveMats) {
            em.mat.emissiveIntensity = em.onIntensity * powerFactor;
          }
          for (const cl of house.clueDimLights) {
            cl.light.intensity = indoorsBlackout ? 0.04 : cl.baseIntensity * Math.max(0.25, powerFactor);
          }
          house.moonGlassMat.emissiveIntensity = windowDim ? 0.03 : 0.85;
          house.moonShaftMat.opacity = windowDim ? 0.02 : 0.42;
          if (phase !== 'title') {
            house.gardenMoonLight.intensity = indoorsBlackout ? 0 : 1.35;
            house.drivewayMoonLight.intensity = indoorsBlackout ? 0 : 1.15;
            for (const sl of house.streetLights) {
              sl.intensity = indoorsBlackout ? 0.12 : 1.9;
            }
          }
        };

        if (houseLightsBlackout) {
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.008, 12, dt);
          scene.environmentIntensity = THREE.MathUtils.damp(scene.environmentIntensity, 0.01, 12, dt);
          renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, 0.88, 10, dt);
          house.moonDirLight.intensity = THREE.MathUtils.damp(house.moonDirLight.intensity, 0.03, 10, dt);
          for (const fl of house.flickerLights) {
            fl.light.intensity = THREE.MathUtils.damp(fl.light.intensity, 0, 14, dt);
          }
          applyElectricFixtureState(0, true, true);
        } else if (houseLightsWildFlicker) {
          const strobe = Math.sin(nowSec * 42) > -0.15 ? 1 : 0;
          hemiLight.intensity = strobe ? 0.2 : 0.01;
          scene.environmentIntensity = strobe ? 0.16 : 0.01;
          for (const fl of house.flickerLights) {
            const fStrobe = Math.sin(nowSec * 42 + fl.phase * 5) > -0.15 ? 1 : 0.02;
            fl.light.intensity = fl.baseIntensity * 1.45 * fStrobe;
          }
          applyElectricFixtureState(strobe ? 1 : 0, strobe === 0, strobe === 0);
        } else if (phase === 'title') {
          const isNarrowTitle =
            container.clientWidth < 768 ||
            container.clientWidth / Math.max(1, container.clientHeight) < 0.9;
          hemiLight.intensity = isNarrowTitle ? 0.95 : 0.72;
          for (const fl of house.flickerLights) {
            fl.light.intensity = fl.baseIntensity * (isNarrowTitle ? 1.5 : 1.25);
          }
          applyElectricFixtureState(1, false, false);
        } else if (powerOutageState === 'flickering') {
          // 2-3 dramatic flicker pulses before total blackout
          const pulseOn =
            (powerFlickerTimer > 0.18 && powerFlickerTimer < 0.45) ||
            (powerFlickerTimer > 0.85 && powerFlickerTimer < 1.15) ||
            (powerFlickerTimer > 1.62 && powerFlickerTimer < 1.85);
          hemiLight.intensity = pulseOn ? 0.28 : 0.008;
          scene.environmentIntensity = pulseOn ? 0.26 : 0.01;
          renderer.toneMappingExposure = pulseOn ? 1.12 : 0.86;
          house.moonDirLight.intensity = isOutdoorsForAmbient ? 0.46 : pulseOn ? 0.45 : 0.03;
          for (const fl of house.flickerLights) {
            fl.light.intensity = pulseOn ? fl.baseIntensity * 1.15 : 0;
          }
          applyElectricFixtureState(pulseOn ? 1 : 0, !pulseOn && !isOutdoorsForAmbient, !pulseOn && !isOutdoorsForAmbient);
        } else if (powerOutageState === 'out') {
          // Total darkness indoors: forces player to use the flashlight to see & find clues.
          // Outdoors keeps dim moonlight so the garden & blinking red generator remain navigable.
          const targetHemi = isOutdoorsForAmbient ? 0.22 : 0.006;
          const targetEnv = isOutdoorsForAmbient ? 0.16 : 0.008;
          const targetExp = isOutdoorsForAmbient ? 1.04 : 0.86;
          const targetMoon = isOutdoorsForAmbient ? 0.46 : 0.02;
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetHemi, 14, dt);
          scene.environmentIntensity = THREE.MathUtils.damp(scene.environmentIntensity, targetEnv, 14, dt);
          renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, targetExp, 10, dt);
          house.moonDirLight.intensity = THREE.MathUtils.damp(house.moonDirLight.intensity, targetMoon, 10, dt);
          for (const fl of house.flickerLights) {
            fl.light.intensity = THREE.MathUtils.damp(fl.light.intensity, 0, 18, dt);
          }
          applyElectricFixtureState(0, !isOutdoorsForAmbient, !isOutdoorsForAmbient);
        } else {
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.26, 4, dt);
          scene.environmentIntensity = THREE.MathUtils.damp(scene.environmentIntensity, 0.28, 4, dt);
          renderer.toneMappingExposure = THREE.MathUtils.damp(renderer.toneMappingExposure, 1.12, 4, dt);
          house.moonDirLight.intensity = THREE.MathUtils.damp(house.moonDirLight.intensity, 0.52, 4, dt);
          for (const fl of house.flickerLights) {
            const jitter =
              Math.sin(nowSec * 8 + fl.phase) * 0.06 +
              (Math.sin(nowSec * 29 + fl.phase) > 0.94 ? -0.24 : 0);
            fl.light.intensity = Math.max(0.14, fl.baseIntensity + jitter);
          }
          applyElectricFixtureState(1, false, false);
        }
        const forceBasementOn =
          endingStage === 'third_final_frame' || endingStage === 'third_basement';
        house.basementLight.intensity = forceBasementOn
          ? endingStage === 'third_final_frame'
            ? 2.15 + Math.sin(nowSec * 6) * 0.1
            : 1.4 + Math.sin(nowSec * 11) * 0.22
          : powerOutageState === 'out' || houseLightsBlackout
            ? 0
            : powerOutageState === 'flickering'
              ? hemiLight.intensity > 0.1 ? 1.4 : 0
              : 1.4 + Math.sin(nowSec * 11) * 0.22;

        house.safeDoorPivot.rotation.y = THREE.MathUtils.damp(
          house.safeDoorPivot.rotation.y,
          safeUnlocked ? -Math.PI * 0.62 : 0,
          6,
          dt
        );
        house.musicBoxLid.rotation.x = THREE.MathUtils.damp(
          house.musicBoxLid.rotation.x,
          elapsedSeconds < musicBoxActiveUntil ? -1.1 : 0,
          5,
          dt
        );
        house.bedroomCabinetDoorL.rotation.y = THREE.MathUtils.damp(
          house.bedroomCabinetDoorL.rotation.y,
          cabinetDoorsOpen ? -1.45 : 0,
          5,
          dt
        );
        house.bedroomCabinetDoorR.rotation.y = THREE.MathUtils.damp(
          house.bedroomCabinetDoorR.rotation.y,
          cabinetDoorsOpen ? 1.45 : 0,
          5,
          dt
        );
        if (house.antidoteMesh.visible) {
          house.antidoteMesh.rotation.y += dt * 1.3;
        }

        for (const item of house.interactables) {
          if (
            (item.kind === 'door' || item.kind === 'front_door' || item.kind === 'shed_door') &&
            item.pivot
          ) {
            const targetRot = item.isOpen ? item.doorOpenAngle ?? 1.4 : 0;
            item.pivot.rotation.y = THREE.MathUtils.damp(item.pivot.rotation.y, targetRot, 7, dt);
          }
        }
        if (house.escapeKeyMesh.visible) {
          house.escapeKeyMesh.rotation.y += dt * 2.2;
        }
        if (shotgunReadyBannerTimer > 0) {
          shotgunReadyBannerTimer = Math.max(0, shotgunReadyBannerTimer - dt);
        }
        if (shotgunRecoil > 0) {
          shotgunRecoil = Math.max(0, shotgunRecoil - dt * 5.2);
        }
        let activeShotgunFlash = 0;
        if (shotgunFlashTimer > 0) {
          shotgunFlashTimer = Math.max(0, shotgunFlashTimer - dt);
          activeShotgunFlash = shotgunFlashTimer > 0 ? 11 : 0;
        }
        if (weaponRecoil > 0) {
          weaponRecoil = Math.max(0, weaponRecoil - dt * 5.0);
        }

        // Electric beam tracer flicker
        let activeStunFlash = 0;
        if (electricBeamTimer > 0) {
          electricBeamTimer = Math.max(0, electricBeamTimer - dt);
          activeStunFlash = electricBeamTimer > 0 ? 12 : 0;
          const posAttr = electricBeamLine.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < 10; i++) {
            const t = i / 9;
            const jitter = i === 0 || i === 9 ? 0 : 0.11;
            posAttr.setXYZ(
              i,
              THREE.MathUtils.lerp(electricBeamStart.x, electricBeamEnd.x, t) + (Math.random() - 0.5) * jitter,
              THREE.MathUtils.lerp(electricBeamStart.y, electricBeamEnd.y, t) + (Math.random() - 0.5) * jitter,
              THREE.MathUtils.lerp(electricBeamStart.z, electricBeamEnd.z, t) + (Math.random() - 0.5) * jitter
            );
          }
          posAttr.needsUpdate = true;
          electricBeamLine.visible = electricBeamTimer > 0;
        } else {
          electricBeamLine.visible = false;
        }

        const activeVMKind = getActiveWeaponKind();
        const showVM =
          phase === 'playing' &&
          !isHiding &&
          endingStage !== 'escape_car_cutscene' &&
          endingStage !== 'escape_gameover_rush' &&
          !isCutsceneLocked();
        heldItemRig.update(dt, nowSec, {
          visible: showVM,
          item: inventorySlots[selectedSlot] ?? null,
          fallbackWeapon: activeVMKind,
          flashlightOn: flashlightOn && hasFlashlight && flashlight.intensity > 0.25,
          hasFlashlight,
          isMoving: lastTickMoving,
          isRunning: lastTickSprinting,
          isCrouching,
          recoil: weaponRecoil,
          shotgunRecoil,
          flyingDartActive,
          shotgunFlashIntensity: activeShotgunFlash,
          stunFlashIntensity: activeStunFlash,
          stunGunCharges,
        });

        // Smoothly open attic iron cabinet doors once unlocked with bolt cutters
        const targetCabT = atticCabUnlocked ? 1 : 0;
        atticCabDoorOpenT = THREE.MathUtils.damp(atticCabDoorOpenT, targetCabT, 5.2, dt);
        house.atticCabDoorL.rotation.y = -atticCabDoorOpenT * 2.05;
        house.atticCabDoorR.rotation.y = atticCabDoorOpenT * 2.05;

        // Flying Tranquilizer Dart projectile
        if (flyingDartActive) {
          const step = 22.0 * dt;
          const rem = flyingDartPos.distanceTo(flyingDartTarget);
          if (rem <= step) {
            flyingDartActive = false;
            flyingDartMesh.visible = false;
            if (flyingDartWillHit) {
              audio.playDartHit();
              wifeModel.setEmbeddedDart(true);
              wifeAI.applyTranqDart(30, aiEvents);
              setAlert(
                'TRÚNG ĐÍCH! Người vợ trúng phi tiêu thuốc mê và ngã xuống... Hãy cẩn thận canh chừng, không biết lúc nào cô ấy sẽ tỉnh lại!',
                4.6
              );
              emitHud();
            } else {
              setAlert('Phi tiêu thuốc mê đã cắm trượt vào tường!', 2.6);
              emitHud();
            }
          } else {
            _toItem.copy(flyingDartTarget).sub(flyingDartPos).normalize();
            flyingDartPos.addScaledVector(_toItem, step);
            flyingDartMesh.position.copy(flyingDartPos);
            flyingDartMesh.lookAt(flyingDartTarget);
          }
        }

        // Countdown jumpscare outside phase === 'playing' so 'caught' jumpscare completes cleanly
        if (jumpScareActive) {
          jumpScareTimer -= dt;
          if (jumpScareTimer <= 0) {
            jumpScareActive = false;
            jumpScareCaption = null;
            emitHud();
          }
        }

        if (phase === 'playing') {
          elapsedSeconds += dt;

          if (wifeDialogueTimer > 0) {
            wifeDialogueTimer -= dt;
            if (wifeDialogueTimer <= 0) wifeDialogue = null;
          }
          if (protagonistDialogueTimer > 0) {
            protagonistDialogueTimer -= dt;
            if (protagonistDialogueTimer <= 0) protagonistDialogue = null;
          }
          if (systemAlertTimer > 0) {
            systemAlertTimer -= dt;
            if (systemAlertTimer <= 0) systemAlert = null;
          }

          if (!jumpScareActive && endingStage === 'none') {
            jumpScareCooldown = Math.max(0, jumpScareCooldown - dt);
            if (jumpScareCooldown <= 0 && wifeAI.anger > 25 && Math.random() < dt * 0.038) {
              triggerJumpscare('EM ĐANG ĐỨNG NGAY SAU LƯNG ANH...', 0.56);
            }
          }

          // ==================== INTRO STORY SEQUENCE (TRỞ VỀ NHÀ) ====================
          if (endingStage === 'intro_drive') {
            endingTimer += dt;
            blackoutOpacity = Math.max(0, 1 - endingTimer / 1.8);
            const tDrive = THREE.MathUtils.clamp(endingTimer / 22.0, 0, 1);
            house.carGroup.position.set(1.5, 0, THREE.MathUtils.lerp(108, 38, tDrive));
            house.carGroup.rotation.y = Math.PI;
            // Windshield wipers sweeping through midnight rain
            const wipeAng = Math.sin(nowSec * 4.2) * 0.68 - 0.15;
            house.carWiperL.rotation.z = wipeAng;
            house.carWiperR.rotation.z = wipeAng;

            // Camera inside driver seat with slight subtle road micro-vibration
            _introCamPos.set(-0.46, 1.24 + Math.sin(nowSec * 14) * 0.004, 0.08);
            house.carGroup.localToWorld(_introCamPos);
            camera.position.copy(_introCamPos);

            // Glance toward passenger-seat smartphone when Wife's SMS arrives (4.2..8.2s)
            const glanceWeight =
              endingTimer >= 4.2 && endingTimer <= 8.2
                ? Math.sin(((endingTimer - 4.2) / 4.0) * Math.PI)
                : 0;
            _introLookTarget.set(
              THREE.MathUtils.lerp(-0.18, 0.34, glanceWeight),
              THREE.MathUtils.lerp(1.18, 1.08, glanceWeight),
              THREE.MathUtils.lerp(14.0, 0.28, glanceWeight)
            );
            house.carGroup.localToWorld(_introLookTarget);
            camera.lookAt(_introLookTarget);

            if (introStepFlag < 1 && endingTimer >= 4.2) {
              introStepFlag = 1;
              audio.playSmsChime();
              house.carPhoneScreenMat.color.setHex(0xffffff);
              phoneNotification = {
                sender: 'Vợ yêu',
                time: '11:32 PM',
                lines: [
                  'Anh sắp về chưa?',
                  'Em đợi anh cả ngày rồi.',
                  'Nhớ lái xe cẩn thận nhé. Em yêu anh ❤️',
                ],
              };
              emitHud();
            }
            if (introStepFlag < 2 && endingTimer >= 9.0) {
              introStepFlag = 2;
              setProtagonistLine('Cuối cùng cũng xong chuyến công tác dài ngày...', 3.8);
              emitHud();
            }
            if (introStepFlag < 3 && endingTimer >= 13.5) {
              introStepFlag = 3;
              phoneNotification = null;
              setProtagonistLine('Mấy hôm nay cô ấy cứ nhắn tin dồn dập, không biết đã ngủ chưa.', 4.0);
              emitHud();
            }
            if (introStepFlag < 4 && endingTimer >= 18.0) {
              introStepFlag = 4;
              setProtagonistLine('Mình muốn về nhà thật nhanh với cô ấy.', 3.8);
              emitHud();
            }
            if (endingTimer >= 22.0) {
              endingStage = 'intro_car_parked';
              endingTimer = 0;
              introStepFlag = 0;
              phoneNotification = null;
              emitHud();
            }
          } else if (endingStage === 'intro_car_parked') {
            endingTimer += dt;
            const pullT = THREE.MathUtils.clamp(endingTimer / 3.6, 0, 1);
            const easedPull = 1 - Math.pow(1 - pullT, 2);
            house.carGroup.position.set(1.5, 0, THREE.MathUtils.lerp(38, 24.5, easedPull));
            house.carGroup.rotation.y = Math.PI;
            const wipeAng =
              endingTimer < 7.2 ? Math.sin(nowSec * 3.6) * 0.64 - 0.15 : -0.78;
            house.carWiperL.rotation.z = wipeAng;
            house.carWiperR.rotation.z = wipeAng;

            _introCamPos.set(-0.46, 1.24, 0.08);
            house.carGroup.localToWorld(_introCamPos);
            camera.position.copy(_introCamPos);

            // Look from straight driveway ahead up to lit 2nd-floor window (-3.8, 5.95, 13.68)
            const lookUpT = THREE.MathUtils.clamp((endingTimer - 2.4) / 2.2, 0, 1);
            _introLookTarget.set(
              THREE.MathUtils.lerp(1.5, -3.8, lookUpT),
              THREE.MathUtils.lerp(2.2, 5.95, lookUpT),
              THREE.MathUtils.lerp(10.0, 13.68, lookUpT)
            );
            camera.lookAt(_introLookTarget);

            if (introStepFlag < 1 && endingTimer >= 7.2) {
              introStepFlag = 1;
              audio.playEngineStop();
              house.carHeadlightL.intensity = 0;
              house.carHeadlightR.intensity = 0;
              house.carHeadlightBeams.visible = false;
              house.carHeadlightGlowMat.color.setHex(0x3f434a);
              house.carDashGlow.visible = false;
              house.carPhoneScreenMat.color.setHex(0x101318);
              // Silhouette & 2nd-floor window light disappear the moment the engine cuts off
              house.introWindowSilhouette.visible = false;
              house.introWindowLight.intensity = 0;
              house.introWindowGlassMat.emissiveIntensity = 0;
            }
            if (introStepFlag < 2 && endingTimer >= 7.8) {
              introStepFlag = 2;
              setProtagonistLine('Cô ấy vẫn còn thức sao?', 4.2);
              emitHud();
            }
          } else if (endingStage === 'intro_enter_house') {
            endingTimer += dt;
            if (endingTimer < 2.4) {
              // Step through front door into living room
              const t = endingTimer / 2.4;
              _introCamPos.set(
                THREE.MathUtils.lerp(0, -4.6, t),
                EYE_STAND,
                THREE.MathUtils.lerp(14.3, 11.4, t)
              );
              _introLookTarget.set(-7.5, 0.9, 11.6);
            } else if (endingTimer < 3.8) {
              // Place business briefcase beside sofa
              const t = (endingTimer - 2.4) / 1.4;
              _introCamPos.set(-4.6, THREE.MathUtils.lerp(EYE_STAND, 1.32, Math.sin(t * Math.PI)), 11.4);
              _introLookTarget.set(-7.25, 0.35, 11.9);
              if (introStepFlag < 1 && endingTimer >= 2.8) {
                introStepFlag = 1;
                house.introLivingBriefcase.visible = true;
                audio.playCardboardRustle();
              }
            } else if (endingTimer < 5.6) {
              // Turn to close front door & hang coat on coat stand
              const t = (endingTimer - 3.8) / 1.8;
              _introCamPos.set(
                THREE.MathUtils.lerp(-4.6, -2.0, t),
                EYE_STAND,
                THREE.MathUtils.lerp(11.4, 11.9, t)
              );
              _introLookTarget.set(
                THREE.MathUtils.lerp(0, -2.5, Math.max(0, (t - 0.35) / 0.65)),
                1.45,
                12.9
              );
              if (introStepFlag < 2 && endingTimer >= 4.0) {
                introStepFlag = 2;
                setDoorOpenState(house.frontDoorItem, false);
                audio.playDoorCreak();
              }
              if (introStepFlag < 3 && endingTimer >= 4.9) {
                introStepFlag = 3;
                house.introHungCoat.visible = true;
                audio.playCardboardRustle();
              }
            } else if (endingTimer < 7.8) {
              // Pan to wedding photo on coffee table
              const t = (endingTimer - 5.6) / 2.2;
              _introCamPos.set(
                THREE.MathUtils.lerp(-2.0, -6.6, t),
                EYE_STAND,
                THREE.MathUtils.lerp(11.9, 9.9, t)
              );
              _introLookTarget.set(-9.9, 0.78, 9.6);
              if (introStepFlag < 4 && endingTimer >= 6.1) {
                introStepFlag = 4;
                setProtagonistLine('Anh về rồi đây...', 3.2);
                emitHud();
              }
            } else {
              // Hear footsteps upstairs & turn toward central hallway/staircase
              const t = Math.min(1, (endingTimer - 7.8) / 1.8);
              _introCamPos.set(
                THREE.MathUtils.lerp(-6.6, 0, t),
                EYE_STAND,
                THREE.MathUtils.lerp(9.9, 6.8, t)
              );
              _introLookTarget.set(0, THREE.MathUtils.lerp(1.4, 2.3, t), THREE.MathUtils.lerp(2.0, -4.5, t));
              introFootstepAccum += dt;
              if (introFootstepAccum >= 0.46) {
                introFootstepAccum = 0;
                audio.playWifeFootstep(4.5, 'calm');
              }
              if (endingTimer >= 9.7) {
                endingStage = 'intro_wife_downstairs';
                endingTimer = 0;
                introStepFlag = 0;
                introFootstepAccum = 0;
                wifeModel.root.visible = true;
                wifeAI.state = 'calm';
                wifeAI.anger = 0;
                wifeAI.position.set(0, 2.2, -6.2);
                wifeAI.yaw = 0;
                wifePose = 'normal';
                wifeModel.root.position.copy(wifeAI.position);
                wifeModel.root.rotation.y = wifeAI.yaw;
                emitHud();
              }
            }
            camera.position.copy(_introCamPos);
            camera.lookAt(_introLookTarget);
          } else if (endingStage === 'intro_wife_downstairs') {
            endingTimer += dt;
            let walkSpeed = 0;

            if (endingTimer < 4.2) {
              // Wife walks calmly down stairs & down hallway
              const t = endingTimer / 4.2;
              if (t < 0.45) {
                const st = t / 0.45;
                wifeAI.position.set(0, THREE.MathUtils.lerp(2.2, 0, st), THREE.MathUtils.lerp(-6.2, -2.5, st));
              } else {
                const ht = (t - 0.45) / 0.55;
                wifeAI.position.set(0, 0, THREE.MathUtils.lerp(-2.5, 2.6, ht));
              }
              wifeAI.yaw = 0;
              walkSpeed = 1.6;
              introFootstepAccum += dt;
              if (introFootstepAccum >= 0.46) {
                introFootstepAccum = 0;
                audio.playWifeFootstep(Math.max(2, 6.8 - wifeAI.position.z), 'calm');
              }
            } else if (endingTimer < 11.4) {
              wifeAI.position.set(0, 0, 2.6);
              wifeAI.yaw = 0;
            } else if (endingTimer < 14.4) {
              const t = (endingTimer - 11.4) / 3.0;
              wifeAI.position.set(0, 0, THREE.MathUtils.lerp(2.6, 5.95, t));
              wifeAI.yaw = 0;
              walkSpeed = 1.15;
              introFootstepAccum += dt;
              if (introFootstepAccum >= 0.52) {
                introFootstepAccum = 0;
                audio.playWifeFootstep(2.0, 'calm');
              }
            } else if (endingTimer < 18.6) {
              // Hugs player closely (embrace pose)
              const ht = Math.min(1, (endingTimer - 14.4) / 0.7);
              wifeAI.position.set(0, 0, THREE.MathUtils.lerp(5.95, 6.26, ht));
              wifeAI.yaw = 0;
              wifePose = 'embrace';
            } else if (endingTimer < 25.0) {
              // Steps back gently
              const bt = Math.min(1, (endingTimer - 18.6) / 0.9);
              wifeAI.position.set(0, 0, THREE.MathUtils.lerp(6.26, 5.2, bt));
              wifeAI.yaw = 0;
              wifePose = 'normal';
            } else if (endingTimer < 28.6) {
              // Turns away toward North hallway and disappears upstairs
              const wt = (endingTimer - 25.0) / 3.6;
              wifePose = 'normal';
              wifeAI.yaw = Math.PI;
              walkSpeed = 2.1;
              if (wt < 0.7) {
                wifeAI.position.set(0, 0, THREE.MathUtils.lerp(5.2, -2.5, wt / 0.7));
              } else {
                const st = (wt - 0.7) / 0.3;
                wifeAI.position.set(0, THREE.MathUtils.lerp(0, 2.4, st), THREE.MathUtils.lerp(-2.5, -6.8, st));
              }
            } else {
              wifeModel.root.visible = false;
            }

            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'calm', walkSpeed, 0, wifePose);

            // Camera choreography during embrace & aftermath
            const inEmbrace = endingTimer >= 14.5 && endingTimer <= 18.5;
            const camZ = inEmbrace ? 6.68 : 6.8;
            camera.position.set(0, EYE_STAND, camZ);
            if (endingTimer >= 29.4) {
              // Look back toward empty staircase
              _introLookTarget.set(0, 2.1, -5.8);
            } else if (inEmbrace) {
              // Gentle downward tilt while she hugs tightly
              _introLookTarget.set(0, 1.32, 6.22);
            } else {
              _introLookTarget.set(wifeAI.position.x, wifeAI.position.y + 1.46, wifeAI.position.z);
            }
            camera.lookAt(_introLookTarget);

            if (introStepFlag < 1 && endingTimer >= 4.2) {
              introStepFlag = 1;
              setWifeLine('Anh về rồi...', 3.2);
              emitHud();
            }
            if (introStepFlag < 2 && endingTimer >= 7.8) {
              introStepFlag = 2;
              setProtagonistLine('Ừ, anh vừa về. Em đợi lâu chưa?', 3.2);
              emitHud();
            }
            if (introStepFlag < 3 && endingTimer >= 11.4) {
              introStepFlag = 3;
              setWifeLine('Em nhớ anh lắm...', 2.8);
              emitHud();
            }
            if (introStepFlag < 4 && endingTimer >= 18.7) {
              introStepFlag = 4;
              setWifeLine('Anh ở nhà với em mãi nhé... Đừng đi đâu nữa.', 3.2);
              emitHud();
            }
            if (introStepFlag < 5 && endingTimer >= 22.0) {
              introStepFlag = 5;
              setProtagonistLine('Anh vừa đi công tác về mà. Anh sẽ ở nhà với em.', 3.0);
              emitHud();
            }
            if (introStepFlag < 6 && endingTimer >= 27.6) {
              introStepFlag = 6;
              houseLightsWildFlicker = true;
              house.frontDoorItem.isLocked = true;
              audio.playDoorLock();
            }
            if (introStepFlag < 7 && endingTimer >= 28.0) {
              introStepFlag = 7;
              audio.playSmsChime();
              phoneNotification = {
                sender: 'Số lạ',
                time: '11:48 PM',
                isUnknown: true,
                lines: [
                  'Bệnh tình của cô ấy tái phát nặng suốt mấy ngày anh đi vắng — đừng chọc giận cô ấy!',
                  'Lọ thuốc đặc trị đã khóa trong Két Sắt ở Phòng Làm Việc (Tầng 2). Hãy lần theo 8 manh mối trong nhà để mở khóa két.',
                ],
              };
              emitHud();
            }
            if (introStepFlag < 8 && endingTimer >= 29.8) {
              introStepFlag = 8;
              audio.playEerieLaugh();
            }
            if (introStepFlag < 9 && endingTimer >= 33.8) {
              introStepFlag = 9;
              phoneNotification = null;
              introWarningBanner = '-ĐỪNG ĐỂ CÔ ẤY TÌM THẤY BẠN-';
              emitHud();
            }
            if (endingTimer >= 37.2) {
              // Begin real survival gameplay — Wife spawns inside Floor 2 Bedroom walking out
              endingStage = 'none';
              endingTimer = 0;
              introWarningBanner = null;
              phoneNotification = null;
              protagonistDialogue = null;
              protagonistDialogueTimer = 0;
              wifeDialogue = null;
              wifeDialogueTimer = 0;
              houseLightsWildFlicker = false;
              wifeAI.reset();
              wifeModel.root.visible = true;
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              playerGroundY = 0;
              playerPos.set(0, EYE_STAND, 6.8);
              yaw = 0;
              pitch = 0;
              flashlightOn = true;
              flashlight.intensity = 5.4;
              setProtagonistLine(
                'Chìa khóa cửa chính biến mất rồi... Đầu mình đau quá, không sao nhớ nổi mật mã két sắt Phòng Làm Việc. Mình phải giữ im lặng, lần theo 8 manh mối quanh nhà để cứu cô ấy!',
                6.0
              );
              setAlert(
                'Tìm 8 manh mối mở Két Sắt ở Phòng Làm Việc (Tầng 2) · Bấm [Sổ Manh Mối] để theo dõi · Nhấn [C] đi khẽ, trốn vào Tủ Quần Áo nếu cô ấy đuổi.',
                6.5
              );
              requestLock();
              emitHud();
            }
          } else if (endingStage === 'hide_detect_peek') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'suspicious', 1.2);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.64, 2.5, dt);

            // Wife stops smoothly right in front of the hiding spot & slowly tilts her head to peer inside
            wifeAI.position.x = THREE.MathUtils.damp(wifeAI.position.x, hideStandPos.x, 6.5, dt);
            wifeAI.position.z = THREE.MathUtils.damp(wifeAI.position.z, hideStandPos.z, 6.5, dt);
            wifeAI.position.y = playerGroundY;
            wifeAI.yaw = Math.atan2(
              hideInsideCamPos.x - wifeAI.position.x,
              hideInsideCamPos.z - wifeAI.position.z
            );
            wifeAI.anger = Math.min(95, 55 + endingTimer * 4.0);
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(
              dt,
              elapsedSeconds,
              'suspicious',
              0,
              wifeAI.anger,
              hideIsUnderBed ? 'peek_under_bed' : 'peek_wardrobe'
            );

            // Subtle claustrophobic breath & tension zoom inside hiding spot
            const breathShake = Math.sin(nowSec * 3.6) * 0.004;
            camera.fov = THREE.MathUtils.damp(camera.fov, 60, 0.9, dt);
            camera.updateProjectionMatrix();
            camera.position.set(
              hideInsideCamPos.x + breathShake,
              hideInsideCamPos.y + Math.cos(nowSec * 2.9) * 0.003,
              hideInsideCamPos.z
            );
            const lookY = hideIsUnderBed ? playerGroundY + 0.27 : playerGroundY + 1.56;
            camera.lookAt(wifeAI.position.x, lookY, wifeAI.position.z);
            flashlight.intensity = THREE.MathUtils.damp(flashlight.intensity, hideIsUnderBed ? 3.2 : 2.8, 4, dt);

            if (hideCaughtStep === 0 && endingTimer >= 0.45) {
              hideCaughtStep = 1;
              audio.playWhisperEerie();
              setWifeLine('Anh đang ở đâu vậy...?', 3.0);
              emitHud();
            } else if (hideCaughtStep === 1 && endingTimer >= 3.6) {
              hideCaughtStep = 2;
              setWifeLine('Em biết anh đang ở đây mà...', 3.1);
              emitHud();
            } else if (hideCaughtStep === 2 && endingTimer >= 6.9) {
              hideCaughtStep = 3;
              audio.playHeavyBreathing();
              setWifeLine('Ra đây với em đi... Đừng bắt em phải tìm anh.', 3.1);
              emitHud();
            }

            if (endingTimer >= 10.0) {
              endingStage = 'hide_jumpscare';
              endingTimer = 0;
              hideCaughtStep = 0;
              wifeAI.state = 'hunting';
              wifeAI.anger = 100;
              audio.playWardrobeRipOpen();
              audio.playHideJumpscareBlast();
              audio.playGaspScream();
              setWifeLine('BẮT ĐƯỢC ANH RỒI!!!', 2.4);
              emitHud();
            }
          } else if (endingStage === 'hide_jumpscare') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 0.6);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.85, 8, dt);

            // Violently swing wardrobe door open / tear curtain aside
            if (hideCaughtSpot) {
              if (hideCaughtSpot.hideSound === 'door') {
                hideCaughtSpot.mesh.rotation.y = THREE.MathUtils.damp(hideCaughtSpot.mesh.rotation.y, 1.92, 22, dt);
              } else if (
                hideCaughtSpot.id.startsWith('hide_curtain_') ||
                hideCaughtSpot.id === 'hide_attic_dropcloth'
              ) {
                hideCaughtSpot.mesh.position.x = THREE.MathUtils.damp(
                  hideCaughtSpot.mesh.position.x,
                  hideOrigCurtainX - 0.52,
                  20,
                  dt
                );
                hideCaughtSpot.mesh.rotation.z = THREE.MathUtils.damp(
                  hideCaughtSpot.mesh.rotation.z,
                  0.24,
                  18,
                  dt
                );
              }
            }

            // Wife lunges into the opening
            const lungeT = THREE.MathUtils.clamp(endingTimer / 0.36, 0, 1);
            const lungeDist = hideIsUnderBed
              ? THREE.MathUtils.lerp(2.05, 1.48, lungeT)
              : THREE.MathUtils.lerp(1.24, 0.72, lungeT);
            const targetWx = hideInsideCamPos.x + hideDirX * lungeDist;
            const targetWz = hideInsideCamPos.z + hideDirZ * lungeDist;
            wifeAI.position.set(targetWx, playerGroundY, targetWz);
            wifeAI.yaw = Math.atan2(hideInsideCamPos.x - targetWx, hideInsideCamPos.z - targetWz);
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(
              dt,
              elapsedSeconds,
              'hunting',
              0,
              100,
              hideIsUnderBed ? 'pounce_under_bed' : 'rip_wardrobe'
            );

            flashlight.intensity = Math.sin(nowSec * 65) > -0.1 ? 5.8 : 0.7;
            const shakeAmp = Math.max(0.02, 0.085 * (1 - endingTimer * 0.45));
            const sx = Math.sin(nowSec * 72) * shakeAmp;
            const sy = Math.cos(nowSec * 64) * shakeAmp * (hideIsUnderBed ? 0.55 : 0.85);
            camera.position.set(hideInsideCamPos.x + sx, hideInsideCamPos.y + sy, hideInsideCamPos.z);
            const scareLookY = hideIsUnderBed ? playerGroundY + 0.22 : playerGroundY + 1.56;
            camera.lookAt(wifeAI.position.x, scareLookY, wifeAI.position.z);
            camera.rotation.z += Math.sin(nowSec * 58) * 0.14;

            if (hideCaughtStep === 0 && endingTimer >= 0.28) {
              hideCaughtStep = 1;
              jumpScareActive = true;
              jumpScareTimer = 0.78;
              jumpScareCaption = 'BẮT ĐƯỢC ANH RỒI!!!';
              emitHud();
            }

            if (endingTimer >= 1.52) {
              jumpScareActive = false;
              jumpScareCaption = null;
              endingStage = 'hide_drag_out';
              endingTimer = 0;
              hideCaughtStep = 0;
              camera.fov = 70;
              camera.updateProjectionMatrix();
              audio.playDragScrape();
              emitHud();
            }
          } else if (endingStage === 'hide_drag_out') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 0.8);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.84, 5, dt);
            flashlight.intensity = THREE.MathUtils.damp(flashlight.intensity, 3.6, 6, dt);

            if (endingTimer < 1.55) {
              // Phase 3a: Grabbing hand/collar & dragging player sliding out of the hiding spot
              const dragT = THREE.MathUtils.clamp(endingTimer / 1.55, 0, 1);
              const eased = dragT * dragT * (3 - 2 * dragT);
              const cx = THREE.MathUtils.lerp(dragStartPos.x, dragEndPos.x, eased);
              const cz = THREE.MathUtils.lerp(dragStartPos.z, dragEndPos.z, eased);
              const dragTargetY = hideIsUnderBed ? playerGroundY + 0.28 : playerGroundY + 0.48;
              const cy = THREE.MathUtils.lerp(dragStartPos.y, dragTargetY, eased);
              const bump = Math.abs(Math.sin(endingTimer * 11)) * (hideIsUnderBed ? 0.015 : 0.035);
              const shakeX = Math.sin(nowSec * 42) * 0.038;
              const shakeY = Math.cos(nowSec * 36) * (hideIsUnderBed ? 0.018 : 0.028);

              playerPos.set(cx, cy, cz);
              wifeAI.position.set(cx + hideDirX * 0.92, playerGroundY, cz + hideDirZ * 0.92);
              wifeAI.yaw = Math.atan2(cx - wifeAI.position.x, cz - wifeAI.position.z);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 1.8, 100, 'grab_collar');

              camera.position.set(cx + shakeX, cy + bump + shakeY, cz);
              const dragLookY = hideIsUnderBed
                ? playerGroundY + THREE.MathUtils.lerp(0.45, 1.38, eased)
                : playerGroundY + 1.38;
              camera.lookAt(wifeAI.position.x, dragLookY, wifeAI.position.z);
              cameraRoll = Math.sin(endingTimer * 8.5) * 0.22 + Math.sin(nowSec * 34) * 0.06;
              camera.rotation.z += cameraRoll;

              if (hideCaughtStep === 0 && endingTimer >= 0.72) {
                hideCaughtStep = 1;
                audio.playDragScrape();
              }
            } else {
              // Phase 3b: Player is flung down onto the floor with heavy impact
              if (hideCaughtStep < 2) {
                hideCaughtStep = 2;
                audio.playFloorThrowThud();
                audio.playStairTumbleThud();
              }
              const throwT = THREE.MathUtils.clamp((endingTimer - 1.55) / 0.8, 0, 1);
              const impactDecay = Math.exp(-(endingTimer - 1.55) * 6.5);
              const startDropY = hideIsUnderBed ? playerGroundY + 0.28 : playerGroundY + 0.48;
              const floorY = THREE.MathUtils.lerp(startDropY, playerGroundY + 0.25, Math.min(1, throwT * 1.8));
              const bounce = Math.abs(Math.sin(throwT * Math.PI * 2)) * 0.06 * impactDecay;
              const shakeX = Math.sin(nowSec * 58) * 0.05 * impactDecay;
              const shakeY = Math.cos(nowSec * 50) * 0.04 * impactDecay;

              playerPos.set(dragEndPos.x, floorY, dragEndPos.z);
              wifeAI.position.set(
                dragEndPos.x + hideDirX * 0.96,
                playerGroundY,
                dragEndPos.z + hideDirZ * 0.96
              );
              wifeAI.yaw = Math.atan2(dragEndPos.x - wifeAI.position.x, dragEndPos.z - wifeAI.position.z);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'look_down');

              cameraRoll = THREE.MathUtils.damp(cameraRoll, 0.44, 6.5, dt);
              camera.position.set(dragEndPos.x + shakeX, floorY + bounce + shakeY, dragEndPos.z);
              camera.lookAt(wifeAI.position.x, playerGroundY + 1.52, wifeAI.position.z);
              camera.rotation.z += cameraRoll;
            }

            if (endingTimer >= 2.35) {
              endingStage = 'hide_look_down';
              endingTimer = 0;
              hideCaughtStep = 0;
              emitHud();
            }
          } else if (endingStage === 'hide_look_down') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 1.1);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.8, 3, dt);
            flashlight.intensity = THREE.MathUtils.damp(flashlight.intensity, 2.6, 4, dt);

            wifeAI.position.set(
              dragEndPos.x + hideDirX * 0.92,
              playerGroundY,
              dragEndPos.z + hideDirZ * 0.92
            );
            wifeAI.yaw = Math.atan2(dragEndPos.x - wifeAI.position.x, dragEndPos.z - wifeAI.position.z);
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'look_down');

            cameraRoll = THREE.MathUtils.damp(cameraRoll, 0.42, 3.5, dt);
            const floorTrembleX = Math.sin(nowSec * 3.2) * 0.005;
            const floorTrembleY = Math.cos(nowSec * 2.7) * 0.004;
            camera.position.set(
              dragEndPos.x + floorTrembleX,
              playerGroundY + 0.25 + floorTrembleY,
              dragEndPos.z
            );
            camera.lookAt(wifeAI.position.x, playerGroundY + 1.56, wifeAI.position.z);
            camera.rotation.z += cameraRoll;

            if (hideCaughtStep === 0 && endingTimer >= 0.35) {
              hideCaughtStep = 1;
              audio.playWhisperEerie();
              setWifeLine('Em đã bảo anh đừng trốn rồi mà...', 2.5);
              emitHud();
            } else if (hideCaughtStep === 1 && endingTimer >= 2.85) {
              hideCaughtStep = 2;
              audio.playHeavyBreathing();
              setWifeLine('Bây giờ... anh không chạy được nữa đâu.', 2.6);
              emitHud();
            }

            if (endingTimer >= 5.4) {
              endingStage = 'hide_blackout';
              endingTimer = 0;
              hideCaughtStep = 0;
              audio.setMuffled(true);
              emitHud();
            }
          } else if (endingStage === 'hide_blackout') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 1.4);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 1.0, 3.5, dt);
            screenBlurPx = Math.min(8, endingTimer * 4.2);
            blackoutOpacity = Math.min(1, endingTimer / 1.85);
            cameraRoll = THREE.MathUtils.damp(cameraRoll, 0.72, 2.2, dt);

            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'look_down');
            const shakeX = Math.sin(nowSec * 30) * 0.014;
            const shakeY = Math.cos(nowSec * 25) * 0.011;
            camera.position.set(dragEndPos.x + shakeX, playerGroundY + 0.25 + shakeY, dragEndPos.z);
            camera.lookAt(wifeAI.position.x, playerGroundY + 1.56, wifeAI.position.z);
            camera.rotation.z += cameraRoll;

            if (endingTimer >= 2.2) {
              // Restore hiding prop transform before waking or dragging to basement
              if (hideCaughtSpot) {
                if (hideCaughtSpot.hideSound === 'door') {
                  hideCaughtSpot.mesh.rotation.y = hideOrigDoorRotY;
                } else if (
                  hideCaughtSpot.id.startsWith('hide_curtain_') ||
                  hideCaughtSpot.id === 'hide_attic_dropcloth'
                ) {
                  hideCaughtSpot.mesh.position.x = hideOrigCurtainX;
                  hideCaughtSpot.mesh.rotation.z = hideOrigCurtainRotZ;
                }
              }
              hideCaughtSpot = null;
              wifeDialogue = null;
              flashlight.intensity = flashlightOn && hasFlashlight ? 5.4 : 0;
              audio.setMuffled(false);

              if (lives > 1) {
                lives -= 1;
                endingStage = 'wake_up';
                endingTimer = 0;
                playerGroundY = FLOOR_2_Y;
                playerPos.set(-11.2, FLOOR_2_Y + 0.82, 9.6);
                currentEyeY = 0.82;
                yaw = 0.35;
                pitch = 0.72;
                cameraRoll = 0.24;
                isCrouching = false;

                wifeAI.relocateCalmlyToFloor1();
                wifePose = 'normal';
                wifeModel.root.position.copy(wifeAI.position);
                wifeModel.root.rotation.y = wifeAI.yaw;
                audio.playHeavyBreathing();
              } else {
                lives = 0;
                endingStage = 'third_drag';
                endingTimer = 0;
                whisperPlayed = false;
                screenBlurPx = 0;
                staticNoiseOpacity = 0;
                vignetteOpacity = 0.52;
                cameraRoll = 0;
              }
              emitHud();
            }
          } else if (endingStage === 'caught_pounce') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 0.9);
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.85, 3.5, dt);
            const shakeX = Math.sin(nowSec * 64) * 0.055;
            const shakeY = Math.cos(nowSec * 58) * 0.045;
            camera.position.set(playerPos.x + shakeX, playerGroundY + currentEyeY + shakeY, playerPos.z);
            camera.rotation.set(0.05 + Math.sin(nowSec * 45) * 0.04, yaw, Math.sin(nowSec * 52) * 0.05, 'YXZ');
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'staring');
            if (endingTimer >= 1.15) {
              endingStage = 'caught_fall';
              endingTimer = 0;
              audio.setMuffled(true);
              emitHud();
            }
          } else if (endingStage === 'caught_fall') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 1.2);
            cameraRoll = THREE.MathUtils.damp(cameraRoll, 1.18, 3.6, dt);
            currentEyeY = THREE.MathUtils.damp(currentEyeY, 0.25, 4.0, dt);
            pitch = THREE.MathUtils.damp(pitch, -0.22, 3.5, dt);
            screenBlurPx = Math.min(9, endingTimer * 4.5);
            vignetteOpacity = Math.min(1, 0.85 + endingTimer * 0.15);
            blackoutOpacity = Math.min(1, Math.max(0, (endingTimer - 1.05) / 1.55));
            camera.position.set(playerPos.x, playerGroundY + currentEyeY, playerPos.z);
            camera.rotation.set(pitch, yaw, cameraRoll, 'YXZ');
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'crouched_whisper');

            if (!whisperPlayed && endingTimer >= 0.72) {
              whisperPlayed = true;
              audio.playWhisperEerie();
              setWifeLine('Đừng bỏ em lại một mình...', 2.2);
              emitHud();
            }

            if (endingTimer >= 2.75) {
              endingStage = 'wake_up';
              endingTimer = 0;
              wifeDialogue = null;
              playerGroundY = FLOOR_2_Y;
              playerPos.set(-11.2, FLOOR_2_Y + 0.82, 9.6);
              currentEyeY = 0.82;
              yaw = 0.35;
              pitch = 0.72;
              cameraRoll = 0.24;
              isCrouching = false;

              wifeAI.relocateCalmlyToFloor1();
              wifePose = 'normal';
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;

              audio.setMuffled(false);
              audio.playHeavyBreathing();
              emitHud();
            }
          } else if (endingStage === 'wake_up') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'calm', 15);
            blackoutOpacity = Math.max(0, 1 - endingTimer / 1.85);
            vignetteOpacity = Math.max(0, 0.75 * (1 - endingTimer / 2.2));
            screenBlurPx = Math.max(0, 7 * (1 - endingTimer / 2.0));

            const standT = THREE.MathUtils.clamp((endingTimer - 0.55) / 2.35, 0, 1);
            const smoothT = standT * standT * (3 - 2 * standT);
            playerPos.x = THREE.MathUtils.lerp(-11.2, -9.2, smoothT);
            playerPos.z = THREE.MathUtils.lerp(9.6, 7.6, smoothT);
            currentEyeY = THREE.MathUtils.lerp(0.82, EYE_STAND, smoothT);
            playerPos.y = FLOOR_2_Y + currentEyeY;
            pitch = THREE.MathUtils.lerp(0.72, 0.0, smoothT);
            cameraRoll = THREE.MathUtils.lerp(0.24, 0.0, smoothT);
            yaw = THREE.MathUtils.lerp(0.35, 0.0, smoothT);
            camera.position.set(playerPos.x, playerPos.y, playerPos.z);
            camera.rotation.set(pitch, yaw, cameraRoll, 'YXZ');

            if (endingTimer >= 3.1) {
              endingStage = 'none';
              endingTimer = 0;
              blackoutOpacity = 0;
              vignetteOpacity = 0;
              screenBlurPx = 0;
              cameraRoll = 0;
              setAlert(
                lives === 1
                  ? 'Bạn vừa tỉnh lại trên giường Phòng Ngủ... Chỉ còn 1 mạng cuối cùng!'
                  : `Bạn vừa tỉnh lại trên giường Phòng Ngủ... (Còn ${lives} mạng)`,
                4.8
              );
              emitHud();
            }
          } else if (endingStage === 'third_fall') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 1.4);
            staticNoiseOpacity = Math.max(0.25, 0.85 - endingTimer * 0.25);
            screenBlurPx = Math.min(7, 2 + endingTimer * 2.2);
            vignetteOpacity = Math.min(0.72, 0.35 + endingTimer * 0.16);
            cameraRoll = THREE.MathUtils.damp(cameraRoll, 1.12, 3.2, dt);
            currentEyeY = THREE.MathUtils.damp(currentEyeY, 0.26, 3.6, dt);
            pitch = THREE.MathUtils.damp(pitch, -0.14, 3.2, dt);

            if (endingTimer < 0.2) {
              audio.setMuffled(true);
            }
            // Wife steps slowly toward fallen player
            const fwdX = -Math.sin(yaw);
            const fwdZ = -Math.cos(yaw);
            const targetWx = playerPos.x + fwdX * 0.98;
            const targetWz = playerPos.z + fwdZ * 0.98;
            const stepT = THREE.MathUtils.clamp(endingTimer / 2.2, 0, 1);
            if (stepT < 0.05) {
              wifeAI.position.set(playerPos.x + fwdX * 3.1, playerGroundY, playerPos.z + fwdZ * 3.1);
            }
            wifeAI.position.x = THREE.MathUtils.lerp(wifeAI.position.x, targetWx, dt * 1.9);
            wifeAI.position.z = THREE.MathUtils.lerp(wifeAI.position.z, targetWz, dt * 1.9);
            wifeAI.yaw = Math.atan2(playerPos.x - wifeAI.position.x, playerPos.z - wifeAI.position.z);
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 1.2, 100, 'staring');
            audio.playWifeFootstep(Math.max(0.5, 3.0 - endingTimer * 1.1), 'suspicious');

            camera.position.set(playerPos.x, playerGroundY + currentEyeY, playerPos.z);
            camera.rotation.set(pitch, yaw, cameraRoll, 'YXZ');

            if (endingTimer >= 2.4) {
              endingStage = 'third_approach';
              endingTimer = 0;
              audio.setMuffled(false);
              emitHud();
            }
          } else if (endingStage === 'third_approach') {
            endingTimer += dt;
            staticNoiseOpacity = Math.max(0, staticNoiseOpacity - dt * 0.25);
            screenBlurPx = THREE.MathUtils.damp(screenBlurPx, 1.5, 3.0, dt);
            cameraRoll = THREE.MathUtils.damp(cameraRoll, 0.72, 2.5, dt);
            pitch = THREE.MathUtils.damp(pitch, 0.34, 2.8, dt);

            wifePose = 'crouched_whisper';
            wifeAI.yaw = Math.atan2(playerPos.x - wifeAI.position.x, playerPos.z - wifeAI.position.z);
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'crouched_whisper');

            camera.position.set(playerPos.x, playerGroundY + 0.28, playerPos.z);
            camera.rotation.set(pitch, yaw, cameraRoll, 'YXZ');

            if (!whisperPlayed && endingTimer >= 0.7) {
              whisperPlayed = true;
              audio.playWhisperEerie();
              setWifeLine('Cuối cùng... anh cũng không thể rời xa em nữa.', 3.4);
              emitHud();
            }

            if (endingTimer >= 3.8) {
              endingStage = 'third_drag';
              endingTimer = 0;
              whisperPlayed = false;
              wifeDialogue = null;
              screenBlurPx = 0;
              staticNoiseOpacity = 0;
              vignetteOpacity = 0.52;
              emitHud();
            }
          } else if (endingStage === 'third_drag') {
            endingTimer += dt;
            blackoutOpacity = Math.max(0, blackoutOpacity - dt * 1.6);
            const dragT = THREE.MathUtils.clamp(endingTimer / 4.6, 0, 1);
            // Smoothly drag backward along North Hallway ceiling toward Basement Door (2.3, 0, -13.4)
            const camZ = THREE.MathUtils.lerp(-4.0, -13.4, dragT);
            const bump = Math.abs(Math.sin(endingTimer * 5.2)) * 0.045;
            const shakeRoll = Math.sin(endingTimer * 6.8) * 0.16;
            const swayX = Math.sin(endingTimer * 4.5) * 0.06;

            camera.position.set(2.3 + swayX, 0.28 + bump, camZ);
            camera.rotation.set(0.62 + Math.sin(endingTimer * 5.2) * 0.04, Math.PI, shakeRoll, 'YXZ');

            wifeAI.position.set(2.3, 0, camZ + 0.95);
            wifeAI.yaw = Math.PI;
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = Math.PI;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 1.8, 100, 'normal');

            audio.playDragScrape();
            audio.playWifeFootstep(1.0, 'hunting');

            if (endingTimer >= 2.8) {
              if (!whisperPlayed) {
                whisperPlayed = true;
                audio.playDoorCreak();
              }
              house.basementDoorPivot.rotation.y = THREE.MathUtils.damp(
                house.basementDoorPivot.rotation.y,
                1.48,
                5,
                dt
              );
            }

            if (endingTimer >= 4.4) {
              endingStage = 'third_throw';
              endingTimer = 0;
              whisperPlayed = false;
              throwThrustPlayed = false;
              throwThudStep = 0;
              promiseLineStep = 0;
              wifeDialogue = null;
              wifeModel.setHoldingKnife(true);
              emitHud();
            }
          } else if (endingStage === 'third_throw') {
            endingTimer += dt;
            if (endingTimer < 0.72) {
              const edgeT = endingTimer / 0.72;
              camera.position.set(2.3, THREE.MathUtils.lerp(0.28, 0.42, edgeT), THREE.MathUtils.lerp(-13.1, -13.35, edgeT));
              camera.rotation.set(0.55 - edgeT * 0.35, Math.PI, Math.sin(endingTimer * 8) * 0.12, 'YXZ');
              wifeAI.position.set(2.3, 0, -12.55);
              wifeAI.yaw = Math.PI;
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = Math.PI;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 1.2, 100, 'knife_walk');
              if (!throwThrustPlayed && endingTimer >= 0.48) {
                throwThrustPlayed = true;
                audio.playGaspScream();
                audio.playStairTumbleThud();
              }
            } else if (endingTimer < 2.95) {
              const stairT = THREE.MathUtils.clamp((endingTimer - 0.72) / 2.23, 0, 1);
              const cz = THREE.MathUtils.lerp(-13.35, -19.85, stairT);
              const cy =
                THREE.MathUtils.lerp(0.42, BASEMENT_Y + 0.28, stairT) +
                Math.abs(Math.sin(stairT * Math.PI * 4)) * 0.22;
              const roll = stairT * Math.PI * 2.15 + Math.sin(stairT * 18) * 0.38;
              const tumblePitch = -0.2 + Math.sin(stairT * 14) * 0.58;
              const tumbleYaw = Math.PI + Math.sin(stairT * 9) * 0.44;
              camera.position.set(2.25 + Math.sin(stairT * 11) * 0.14, cy, cz);
              camera.rotation.set(tumblePitch, tumbleYaw, roll, 'YXZ');

              screenBlurPx = 2.6 + Math.sin(stairT * Math.PI) * 7.2;
              staticNoiseOpacity = 0.28 * (1 - stairT);
              vignetteOpacity = 0.62;

              const thudTimes = [0.95, 1.46, 1.98, 2.52];
              if (throwThudStep < thudTimes.length && endingTimer >= thudTimes[throwThudStep]) {
                throwThudStep += 1;
                audio.playStairTumbleThud();
              }

              wifeAI.position.set(2.3, 0, -13.35);
              wifeAI.yaw = Math.PI;
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = Math.PI;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'knife_walk');
            } else {
              const descT = THREE.MathUtils.clamp((endingTimer - 3.6) / 8.2, 0, 1);
              const wx = 2.3;
              const wy = THREE.MathUtils.lerp(0, BASEMENT_Y, descT);
              const wz = THREE.MathUtils.lerp(-13.35, -18.7, descT);
              wifeAI.position.set(wx, wy, wz);
              wifeAI.yaw = Math.atan2(2.15 - wx, -19.9 - wz);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(
                dt,
                elapsedSeconds,
                'hunting',
                endingTimer >= 3.6 ? 0.95 : 0,
                100,
                'knife_walk'
              );
              if (endingTimer >= 3.6) {
                audio.playWifeFootstep(1.25, 'suspicious');
              }

              cameraRoll = THREE.MathUtils.damp(cameraRoll, 0.24, 4, dt);
              screenBlurPx = THREE.MathUtils.damp(
                screenBlurPx,
                endingTimer < 5.2 ? 3.2 : 1.4,
                2.2,
                dt
              );
              staticNoiseOpacity = 0;
              vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.48, 2.5, dt);

              camera.position.set(2.15, BASEMENT_Y + 0.28, -19.9);
              camera.lookAt(wx, wy + 1.28, wz);
              camera.rotation.z += cameraRoll;

              if (promiseLineStep === 0 && endingTimer >= 3.6) {
                promiseLineStep = 1;
                setWifeLine('Anh có nhớ lời hứa ngày cưới không?', 2.7);
                emitHud();
              } else if (promiseLineStep === 1 && endingTimer >= 6.45) {
                promiseLineStep = 2;
                setWifeLine('Mãi mãi không rời xa nhau...', 2.7);
                emitHud();
              } else if (promiseLineStep === 2 && endingTimer >= 9.3) {
                promiseLineStep = 3;
                setWifeLine('Bây giờ em sẽ giữ lời hứa đó.', 3.1);
                emitHud();
              }
            }

            if (endingTimer >= 12.4) {
              endingStage = 'third_knife_darkness';
              endingTimer = 0;
              knifeDarknessBlacked = false;
              knifeStrikeStep = 0;
              knifeChairDragged = false;
              knifeMusicBoxPlayed = false;
              emitHud();
            }
          } else if (endingStage === 'third_knife_darkness') {
            endingTimer += dt;
            if (endingTimer < 1.75) {
              wifeAI.position.x = THREE.MathUtils.damp(wifeAI.position.x, 2.2, 3.2, dt);
              wifeAI.position.y = BASEMENT_Y;
              wifeAI.position.z = THREE.MathUtils.damp(wifeAI.position.z, -19.15, 3.2, dt);
              wifeAI.yaw = Math.atan2(2.15 - wifeAI.position.x, -19.9 - wifeAI.position.z);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'knife_raise');

              screenBlurPx = THREE.MathUtils.damp(screenBlurPx, 0.5, 3, dt);
              vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.72, 2.5, dt);
              camera.position.set(2.15, BASEMENT_Y + 0.28, -19.9);
              camera.lookAt(wifeAI.position.x, BASEMENT_Y + 1.54, wifeAI.position.z);
              camera.rotation.z += 0.16;
            } else {
              if (!knifeDarknessBlacked) {
                knifeDarknessBlacked = true;
                blackoutOpacity = 1;
                vignetteOpacity = 0;
                screenBlurPx = 0;
                wifeDialogue = null;
                audio.stopGameplayBgm();
                emitHud();
              }
              blackoutOpacity = 1;
              audio.updateSpatialLoop(dt, 'soothed', 99);

              const strikeTimes = [1.95, 2.95, 3.9, 4.85];
              if (knifeStrikeStep < strikeTimes.length && endingTimer >= strikeTimes[knifeStrikeStep]) {
                knifeStrikeStep += 1;
                audio.playKnifeSlashClang();
              }
              if (!knifeChairDragged && endingTimer >= 6.05) {
                knifeChairDragged = true;
                audio.playChairDrag();
              }
              if (!knifeMusicBoxPlayed && endingTimer >= 7.25) {
                knifeMusicBoxPlayed = true;
                audio.playChildMusicBoxBrief();
              }
            }

            if (endingTimer >= 10.2) {
              endingStage = 'third_final_frame';
              endingTimer = 0;
              wifeModel.root.visible = false;
              wifeModel.setHoldingKnife(false);
              house.basementBloodPool.visible = true;
              house.basementDoorPivot.rotation.y = 0;
              basementLockPlayed = false;
              emitHud();
            }
          } else if (endingStage === 'third_final_frame') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);

            if (endingTimer < 1.9) {
              blackoutOpacity = Math.max(0, 1 - endingTimer / 1.9);
            } else if (endingTimer >= 5.4) {
              blackoutOpacity = Math.min(1, (endingTimer - 5.4) / 1.1);
            } else {
              blackoutOpacity = 0;
            }

            if (!basementLockPlayed && endingTimer >= 5.5) {
              basementLockPlayed = true;
              audio.playDoorLock();
              audio.playSoftLaugh();
            }

            camera.position.set(1.75, BASEMENT_Y + 1.38, -20.15);
            camera.lookAt(-0.35, BASEMENT_Y + 0.34, -23.35);

            if (endingTimer >= 6.7) {
              endingStage = 'third_blackout';
              endingTimer = 0;
              blackoutOpacity = 1;
              vignetteOpacity = 0;
              audio.startEndingBgm(true);
              emitHud();
            }
          } else if (endingStage === 'third_basement') {
            endingTimer += dt;
            if (endingTimer >= 0.1) {
              endingStage = 'third_throw';
              endingTimer = 0;
            }
          } else if (endingStage === 'third_blackout') {
            endingTimer += dt;
            blackoutOpacity = 1;
            audio.updateSpatialLoop(dt, 'soothed', 99);
            if (endingTimer >= 3.0) {
              phase = 'game_over';
              if (document.pointerLockElement === renderer.domElement) {
                document.exitPointerLock();
              }
              emitHud();
            }
          } else if (endingStage === 'bad_offer_antidote') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);
            wifeModel.root.position.copy(wifeAI.position);

            if (endingTimer < 2.9) {
              wifePose = 'sitting_sob';
              wifeAI.yaw = lerpAngleShort(wifeAI.yaw, Math.PI * 0.65, dt * 3.5);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'calm', 0, 0, 'sitting_sob');

              camera.position.x = THREE.MathUtils.damp(camera.position.x, -8.55, 3.2, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, FLOOR_2_Y + 1.48, 3.2, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.15, 3.2, dt);
              camera.lookAt(-10.1, FLOOR_2_Y + 1.05, 8.28);

              if (!badOfferSobPlayed && endingTimer >= 0.45) {
                badOfferSobPlayed = true;
                setWifeLine('Anh vẫn nghĩ rằng em mới là người cần được cứu sao?', 3.4);
                emitHud();
              }
            } else {
              wifePose = 'sitting_point';
              const cabinetYaw = Math.atan2(-4.85 - wifeAI.position.x, 11.6 - wifeAI.position.z);
              wifeAI.yaw = lerpAngleShort(wifeAI.yaw, cabinetYaw, dt * 3.8);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'calm', 0, 0, 'sitting_point');

              const panT = THREE.MathUtils.clamp((endingTimer - 2.9) / 1.8, 0, 1);
              const smoothPan = panT * panT * (3 - 2 * panT);
              camera.position.set(-8.55, FLOOR_2_Y + 1.48, 7.15);
              camera.lookAt(
                THREE.MathUtils.lerp(-10.1, -4.95, smoothPan),
                THREE.MathUtils.lerp(FLOOR_2_Y + 1.05, FLOOR_2_Y + 1.0, smoothPan),
                THREE.MathUtils.lerp(8.28, 11.6, smoothPan)
              );

              if (!badOfferPointed) {
                badOfferPointed = true;
                setAlert('Người vợ đang chỉ tay về phía chiếc tủ gỗ cũ trong phòng...', 3.6);
                emitHud();
              }
            }

            if (endingTimer >= 5.6) {
              endingStage = 'bad_open_cabinet';
              endingTimer = 0;
              wifePose = 'sitting';
              playerGroundY = FLOOR_2_Y;
              playerPos.set(-8.55, FLOOR_2_Y + EYE_STAND, 7.15);
              currentEyeY = EYE_STAND;
              yaw = Math.atan2(-(-4.95 - -8.55), -(11.6 - 7.15));
              pitch = -0.06;
              setAlert('Hãy tiến lại mở chiếc tủ gỗ cũ.', 4.6);
              emitHud();
            }
          } else if (endingStage === 'bad_wife_approach') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);

            if (endingTimer < 3.1) {
              const walkT = THREE.MathUtils.clamp(endingTimer / 2.9, 0, 1);
              wifeAI.position.set(
                THREE.MathUtils.lerp(-9.75, -7.18, walkT),
                FLOOR_2_Y,
                THREE.MathUtils.lerp(8.25, 10.05, walkT)
              );
              wifeAI.yaw = Math.atan2(-6.35 - wifeAI.position.x, 10.65 - wifeAI.position.z);
              wifePose = walkT < 0.95 ? 'normal' : 'hand_on_chest';
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'calm', walkT < 0.95 ? 1.15 : 0, 0, wifePose);
              if (walkT < 0.95) {
                audio.playWifeFootstep(2.0, 'calm');
              }

              camera.position.set(-6.35, FLOOR_2_Y + EYE_STAND, 10.65);
              camera.lookAt(wifeAI.position.x, FLOOR_2_Y + 1.38, wifeAI.position.z);
            } else if (endingTimer < 8.4) {
              wifePose = 'hand_on_chest';
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'calm', 0, 0, 'hand_on_chest');

              if (badApproachStep === 0 && endingTimer >= 3.25) {
                badApproachStep = 1;
                audio.playWifeSobbing();
                setWifeLine('Ngày hôm đó... anh đã hứa sẽ bảo vệ mẹ con em.', 3.2);
                emitHud();
              } else if (badApproachStep === 1 && endingTimer >= 6.1) {
                badApproachStep = 2;
                setWifeLine('Nhưng cuối cùng... chỉ còn mình em ở lại.', 3.4);
                emitHud();
              }

              const tiltT = THREE.MathUtils.clamp((endingTimer - 3.1) / 2.2, 0, 1);
              const smoothTilt = tiltT * tiltT * (3 - 2 * tiltT);
              camera.fov = THREE.MathUtils.damp(camera.fov, 50, 2.2, dt);
              camera.updateProjectionMatrix();
              camera.position.set(-6.35, FLOOR_2_Y + EYE_STAND, 10.65);
              camera.lookAt(
                THREE.MathUtils.lerp(-7.18, -6.88, smoothTilt),
                THREE.MathUtils.lerp(FLOOR_2_Y + 1.38, FLOOR_2_Y + 1.2, smoothTilt),
                THREE.MathUtils.lerp(10.05, 10.22, smoothTilt)
              );
            } else {
              if (badApproachStep < 3) {
                badApproachStep = 3;
                houseLightsWildFlicker = true;
                wifeAI.state = 'hunting';
                wifeAI.anger = 100;
                audio.playPowerOff();
                emitHud();
              }

              const stepBackT = THREE.MathUtils.clamp((endingTimer - 8.4) / 1.5, 0, 1);
              const smoothStep = stepBackT * stepBackT * (3 - 2 * stepBackT);
              camera.fov = THREE.MathUtils.damp(camera.fov, 70, 3.2, dt);
              camera.updateProjectionMatrix();
              camera.position.set(
                THREE.MathUtils.lerp(-6.35, -5.35, smoothStep),
                FLOOR_2_Y + EYE_STAND,
                THREE.MathUtils.lerp(10.65, 9.65, smoothStep)
              );
              camera.lookAt(wifeAI.position.x, FLOOR_2_Y + 1.28, wifeAI.position.z);

              wifePose = 'sorrow_crimson';
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'sorrow_crimson');
            }

            if (endingTimer >= 13.6) {
              endingStage = 'bad_ending_retreat';
              endingTimer = 0;
              badRetreatStep = 0;
              houseLightsWildFlicker = false;
              wifeDialogue = null;
              if (house.bedroomDoorItem && !house.bedroomDoorItem.isOpen) {
                setDoorOpenState(house.bedroomDoorItem, true);
              }
              wifeModel.setHoldingChildDress(true);
              audio.startEndingBgm(true);
              emitHud();
            }
          } else if (endingStage === 'bad_ending_retreat') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);

            const retT = THREE.MathUtils.clamp(endingTimer / 3.4, 0, 1);
            wifeAI.position.set(
              THREE.MathUtils.lerp(-7.18, -10.1, retT),
              THREE.MathUtils.lerp(FLOOR_2_Y, FLOOR_2_Y + 0.16, retT),
              THREE.MathUtils.lerp(10.05, 8.28, retT)
            );
            const targetYaw =
              retT < 0.95
                ? Math.atan2(-10.1 - -7.18, 8.28 - 10.05)
                : Math.atan2(-11.2 - -10.1, 9.6 - 8.28);
            wifeAI.yaw = lerpAngleShort(wifeAI.yaw, targetYaw, dt * 4.2);
            wifePose = retT < 0.95 ? 'sorrow_crimson' : 'sitting_hug_dress';
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', retT < 0.95 ? 0.9 : 0, 100, wifePose);
            if (retT < 0.95) {
              audio.playWifeFootstep(2.5, 'calm');
            }

            const backT = THREE.MathUtils.clamp((endingTimer - 1.2) / 5.4, 0, 1);
            let cx = -5.35;
            let cz = 9.65;
            if (backT < 0.45) {
              const u = backT / 0.45;
              const su = u * u * (3 - 2 * u);
              cx = THREE.MathUtils.lerp(-5.35, -4.7, su);
              cz = THREE.MathUtils.lerp(9.65, 6.4, su);
            } else {
              const u = (backT - 0.45) / 0.55;
              const su = u * u * (3 - 2 * u);
              cx = THREE.MathUtils.lerp(-4.7, -2.1, su);
              cz = 6.4;
            }
            camera.position.set(cx, FLOOR_2_Y + EYE_STAND, cz);
            camera.lookAt(-10.1, FLOOR_2_Y + 0.88, 8.28);

            if (badRetreatStep === 0 && endingTimer >= 6.6) {
              badRetreatStep = 1;
              if (house.bedroomDoorItem) {
                setDoorOpenState(house.bedroomDoorItem, false);
              }
              audio.playDoorCreak();
            }
            if (badRetreatStep === 1 && endingTimer >= 7.5) {
              badRetreatStep = 2;
              audio.playWhisperEerie();
              setWifeLine('Em đã chờ anh trở về... nhưng anh chẳng bao giờ nhớ em nữa.', 3.4);
              emitHud();
            }

            blackoutOpacity = Math.min(1, Math.max(0, (endingTimer - 7.8) / 2.6));

            if (endingTimer >= 10.8) {
              endingStage = 'epilogue';
              phase = 'epilogue';
              wifeDialogue = null;
              blackoutOpacity = 0;
              flashlightOn = false;
              flashlight.intensity = 0;
              emitHud();
            }
          } else if (endingStage === 'true_cutscene') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);
            house.bedroomTrueLight.intensity = THREE.MathUtils.damp(
              house.bedroomTrueLight.intensity,
              3.4,
              2.2,
              dt
            );
            const expFog = scene.fog as THREE.FogExp2;
            expFog.density = THREE.MathUtils.damp(expFog.density, 0.022, 1.8, dt);
            expFog.color.lerp(new THREE.Color(0x211914), Math.min(1, dt * 1.4));
            (scene.background as THREE.Color).lerp(new THREE.Color(0x1a1410), Math.min(1, dt * 1.4));

            if (endingTimer < 2.8) {
              wifePose = 'normal';
              wifeAI.yaw = lerpAngleShort(wifeAI.yaw, Math.PI, dt * 1.85);
              camera.position.x = THREE.MathUtils.damp(camera.position.x, -14.6, 2.8, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, FLOOR_2_Y + 1.56, 2.8, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, 9.9, 2.8, dt);
              camera.lookAt(-14.6, FLOOR_2_Y + 1.44, wifeAI.position.z);
              wifeModel.updateVisuals(dt, elapsedSeconds, 'soothed', 0, 0, 'normal');
            } else if (endingTimer < 5.4) {
              wifePose = 'normal';
              wifeAI.yaw = lerpAngleShort(wifeAI.yaw, Math.PI, dt * 4.0);
              if (!trueCutsceneLineShown) {
                trueCutsceneLineShown = true;
                setWifeLine('Anh về rồi... em đợi anh lâu lắm.', 4.6);
                emitHud();
              }
              camera.position.x = THREE.MathUtils.damp(camera.position.x, -14.6, 3.0, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, FLOOR_2_Y + 1.54, 3.0, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, 10.2, 2.2, dt);
              camera.lookAt(-14.6, FLOOR_2_Y + 1.46, wifeAI.position.z);
              wifeModel.updateVisuals(dt, elapsedSeconds, 'soothed', 0, 0, 'normal');
            } else {
              wifePose = 'embrace';
              wifeAI.yaw = lerpAngleShort(wifeAI.yaw, Math.PI, dt * 5.0);
              wifeAI.position.z = THREE.MathUtils.damp(wifeAI.position.z, 10.85, 2.4, dt);
              camera.position.x = THREE.MathUtils.damp(camera.position.x, -14.6, 4.0, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, FLOOR_2_Y + 1.5, 3.0, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, 10.45, 2.2, dt);
              camera.lookAt(-14.6, FLOOR_2_Y + 1.46, wifeAI.position.z);
              wifeModel.updateVisuals(dt, elapsedSeconds, 'soothed', 0.35, 0, 'embrace');
              blackoutOpacity = Math.min(1, Math.max(0, (endingTimer - 6.1) / 2.2));
              if (endingTimer >= 8.5) {
                endingStage = 'true_ending';
                phase = 'true_ending';
                blackoutOpacity = 1;
                emitHud();
              }
            }

            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
          } else if (endingStage === 'escape_confront') {
            endingTimer += dt;
            audio.setEscapeSilence(true);
            audio.updateSpatialLoop(dt, 'soothed', 99);
            if (wifePose !== 'collapsed') {
              wifePose = 'sorrow_crimson';
              wifeAI.yaw = Math.atan2(playerPos.x - wifeAI.position.x, playerPos.z - wifeAI.position.z);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'sorrow_crimson');

              if (confrontLineStep === 0 && endingTimer >= 0.35) {
                confrontLineStep = 1;
                setWifeLine('Anh tìm thấy nó rồi sao?', 2.7);
                emitHud();
              } else if (confrontLineStep === 1 && endingTimer >= 3.2) {
                confrontLineStep = 2;
                setWifeLine('Anh định dùng thứ đó để rời bỏ em à?', 2.7);
                emitHud();
              } else if (confrontLineStep === 2 && endingTimer >= 6.1) {
                confrontLineStep = 3;
                setWifeLine('Đừng bắt em phải làm điều này...', 3.2);
                emitHud();
              }
            } else {
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              wifeModel.updateVisuals(dt, elapsedSeconds, 'soothed', 0, 0, 'collapsed');
            }
          } else if (endingStage === 'escape_chase') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'soothed', 99);
            if (escapeTimer !== null) {
              escapeTimer = Math.max(0, escapeTimer - dt);
              vignetteOpacity = THREE.MathUtils.damp(
                vignetteOpacity,
                0.3 + (1 - escapeTimer / 10) * 0.38,
                6,
                dt
              );
              chaseGroanCooldown -= dt;
              if (chaseGroanCooldown <= 0) {
                chaseGroanCooldown = escapeTimer <= 3.5 ? 0.95 : 1.85;
                audio.playWifeGroan();
              }
              if (escapeTimer <= 2.8 && !chaseShriekPlayed) {
                chaseShriekPlayed = true;
                audio.playWifeShriekCorrupt();
              }
              if (escapeTimer <= 0) {
                escapeTimer = 0;
                endingStage = 'escape_gameover_rush';
                endingTimer = 0;
                gameoverRushShrieked = true;
                gameoverRushCaught = false;
                audio.stopGameplayBgm();
                audio.stopEscapeChasePulse();
                audio.setEscapeSilence(false);
                audio.playWifeShriekCorrupt();
                setWifeLine('ANH KHÔNG ĐƯỢC PHÉP RỜI BỎ EM!!!', 2.0);
                emitHud();
              }
            }
            wifePose = 'collapsed';
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'collapsed');
          } else if (endingStage === 'escape_car_cutscene') {
            endingTimer += dt;
            audio.setEscapeSilence(true);
            audio.updateSpatialLoop(dt, 'soothed', 99);
            heldItemRig.root.visible = false;
            vignetteOpacity = THREE.MathUtils.damp(vignetteOpacity, 0.25, 3, dt);

            if (!carDoorDone && endingTimer >= 0.45) {
              carDoorDone = true;
            }
            house.carDoorPivot.rotation.y = THREE.MathUtils.damp(
              house.carDoorPivot.rotation.y,
              carDoorDone ? 0 : 0.85,
              7,
              dt
            );
            if (!carEngineDone && endingTimer >= 1.1) {
              carEngineDone = true;
              house.carDashGlow.visible = true;
              house.carHeadlightL.intensity = 6.8;
              house.carHeadlightR.intensity = 6.8;
              house.carHeadlightBeams.visible = true;
              house.carHeadlightGlowMat.color.setHex(0xfff6d1);
              const mm = house.carMirrorPlane.material as THREE.MeshBasicMaterial;
              mm.map = mirrorRenderTarget.texture;
              mm.color.setHex(0xffffff);
              mm.needsUpdate = true;
            }

            if (endingTimer >= 6.2) {
              house.carGroup.position.z += dt * THREE.MathUtils.clamp((endingTimer - 6.2) * 2.2, 0, 5.2);
            }

            // Driver seat world coords
            const seatX = house.carGroup.position.x - 0.46;
            const seatY = 1.24;
            const seatZ = house.carGroup.position.z + 0.08;
            camera.position.set(seatX, seatY, seatZ);

            // Mirror world position
            const mirX = house.carGroup.position.x;
            const mirY = 1.44;
            const mirZ = house.carGroup.position.z + 0.71;

            if (endingTimer < 2.4) {
              // Looking out front windshield (+Z)
              camera.lookAt(seatX, 1.1, house.carGroup.position.z + 10);
            } else if (endingTimer < 6.4) {
              if (!carMirrorLooked) {
                carMirrorLooked = true;
              }
              const lookT = THREE.MathUtils.clamp((endingTimer - 2.4) / 1.4, 0, 1);
              const sLook = lookT * lookT * (3 - 2 * lookT);
              camera.lookAt(
                THREE.MathUtils.lerp(seatX, mirX, sLook),
                THREE.MathUtils.lerp(1.1, mirY, sLook),
                THREE.MathUtils.lerp(house.carGroup.position.z + 10, mirZ, sLook)
              );
              camera.fov = THREE.MathUtils.damp(camera.fov, 44, 3.5, dt);
              camera.updateProjectionMatrix();
              if (!carWhispered && endingTimer >= 3.8) {
                carWhispered = true;
                audio.playWhisperEerie();
                setWifeLine('Anh lại bỏ em một mình rồi...', 3.2);
                emitHud();
              }
            } else {
              if (!carEndingBgmStarted) {
                carEndingBgmStarted = true;
                audio.startEndingBgm(true);
              }
              const fwdT = THREE.MathUtils.clamp((endingTimer - 6.4) / 1.4, 0, 1);
              const sFwd = fwdT * fwdT * (3 - 2 * fwdT);
              camera.lookAt(
                THREE.MathUtils.lerp(mirX, seatX, sFwd),
                THREE.MathUtils.lerp(mirY, 1.05, sFwd),
                THREE.MathUtils.lerp(mirZ, house.carGroup.position.z + 12, sFwd)
              );
              camera.fov = THREE.MathUtils.damp(camera.fov, 70, 3.2, dt);
              camera.updateProjectionMatrix();
              blackoutOpacity = Math.min(1, Math.max(0, (endingTimer - 7.8) / 2.6));
            }

            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 0, 100, 'sorrow_crimson');

            if (endingTimer >= 10.8) {
              endingStage = 'escape_ending';
              phase = 'escape_ending';
              wifeDialogue = null;
              blackoutOpacity = 1;
              if (!carEndingBgmStarted) {
                carEndingBgmStarted = true;
                audio.startEndingBgm(true);
              }
              emitHud();
            }
          } else if (endingStage === 'escape_gameover_rush') {
            endingTimer += dt;
            audio.updateSpatialLoop(dt, 'hunting', 0.4);
            heldItemRig.root.visible = false;
            houseLightsWildFlicker = true;
            vignetteOpacity = 0.72;
            staticNoiseOpacity = 0.45;
            if (!gameoverRushShrieked) {
              gameoverRushShrieked = true;
              audio.playWifeShriekCorrupt();
            }
            const distToPlayer = Math.hypot(
              wifeAI.position.x - playerPos.x,
              wifeAI.position.z - playerPos.z
            );
            if (distToPlayer > 7.5 && endingTimer < 0.2) {
              const backX = Math.sin(yaw);
              const backZ = Math.cos(yaw);
              wifeAI.position.set(playerPos.x + backX * 5.2, playerGroundY, playerPos.z + backZ * 5.2);
            }
            const dx = playerPos.x - wifeAI.position.x;
            const dz = playerPos.z - wifeAI.position.z;
            const d = Math.max(0.01, Math.hypot(dx, dz));
            wifeAI.position.x += (dx / d) * dt * 8.6;
            wifeAI.position.y = playerGroundY;
            wifeAI.position.z += (dz / d) * dt * 8.6;
            wifeAI.yaw = Math.atan2(dx, dz);
            wifePose = 'corrupt_rush';
            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            wifeModel.updateVisuals(dt, elapsedSeconds, 'hunting', 8.6, 100, 'corrupt_rush');

            camera.position.set(
              playerPos.x + Math.sin(nowSec * 70) * 0.06,
              playerGroundY + EYE_STAND + Math.cos(nowSec * 65) * 0.05,
              playerPos.z
            );
            camera.lookAt(wifeAI.position.x, wifeAI.position.y + 1.48, wifeAI.position.z);

            if (endingTimer >= 1.1 && endingTimer < 1.3) {
              setWifeLine('QUAY LẠI ĐÂY!!!', 2.0);
            }
            if (!gameoverRushCaught && (d < 1.15 || endingTimer >= 2.2)) {
              gameoverRushCaught = true;
              triggerJumpscare('KHÔNG THỂ RỜI XA!', 0.95);
              blackoutOpacity = 1;
              endingStage = 'escape_game_over';
              phase = 'escape_game_over';
              staticNoiseOpacity = 0;
              vignetteOpacity = 0;
              audio.startEndingBgm(true);
              if (document.pointerLockElement === renderer.domElement) {
                document.exitPointerLock();
              }
              emitHud();
            }
          }

          if (!isCutsceneLocked()) {
            {
            // Trigger Escape Confrontation when entering Floor 1 Hallway/Living carrying Shotgun
            if (
              endingStage === 'none' &&
              hasShotgun &&
              shotgunAmmo > 0 &&
              playerGroundY < 0.7 &&
              Math.abs(playerPos.x) < 6.0 &&
              playerPos.z > -11.5 &&
              playerPos.z < 12.2
            ) {
              endingStage = 'escape_confront';
              endingTimer = 0;
              confrontLineStep = 0;
              audio.setEscapeSilence(true);
              audio.stopMusicBoxLoop();
              audio.stopPianoWeddingLoop();
              wifePose = 'sorrow_crimson';
              wifeAI.state = 'hunting';
              wifeAI.anger = 100;
              wifeAI.currentSpeed = 0;
              const standZ = playerPos.z < 2.2 ? 9.0 : -0.6;
              wifeAI.position.set(0, 0, standZ);
              wifeAI.yaw = Math.atan2(playerPos.x - 0, playerPos.z - standZ);
              wifeModel.root.position.copy(wifeAI.position);
              wifeModel.root.rotation.y = wifeAI.yaw;
              setAlert('Mọi âm thanh bỗng tắt lịm... Người vợ đang đứng chờ bạn ở cuối hành lang.', 4.6);
              emitHud();
            }

            const keyForward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
            const keyStrafe = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
            const wantForward = THREE.MathUtils.clamp(keyForward + virtualForward, -1, 1);
            const wantStrafe = THREE.MathUtils.clamp(keyStrafe + virtualStrafe, -1, 1);
            const isMoving = !isHiding && (Math.abs(wantForward) > 0.08 || Math.abs(wantStrafe) > 0.08);
            const wantSprint = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || virtualSprint) && !isCrouching && isMoving;

            let sprinting = false;
            if (wantSprint && stamina > 5) {
              sprinting = true;
              stamina = Math.max(0, stamina - dt * 26);
            } else {
              stamina = Math.min(100, stamina + dt * (isMoving ? 10 : 20));
            }
            lastTickMoving = isMoving;
            lastTickSprinting = sprinting;

            const activeFloor = getFloorIndexFromY(playerGroundY);
            const floorColliders = getFloorColliders(activeFloor);
            const floorWalls = getFloorWalls(activeFloor);

            const moveSpeed =
              endingStage === 'escape_confront'
                ? 2.2
                : endingStage === 'escape_chase'
                  ? 6.15
                  : sprinting
                    ? 5.75
                    : isCrouching
                      ? 1.85
                      : 3.45;
            if (isMoving) {
              _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
              _right.set(Math.cos(yaw), 0, -Math.sin(yaw));
              _move.set(0, 0, 0).addScaledVector(_forward, wantForward).addScaledVector(_right, wantStrafe).normalize();

              playerPos.x += _move.x * moveSpeed * dt;
              playerPos.z += _move.z * moveSpeed * dt;
              resolveCircleAABBs(playerPos, 0.34, floorColliders);
              playerGroundY = getSurfaceYAt(playerPos.x, playerPos.z, playerGroundY);

              headBobPhase += dt * (sprinting ? 13 : isCrouching ? 5.5 : 8.5);
              audio.playFootstep(sprinting, isCrouching);

              const stepNoise = sprinting ? 82 : isCrouching ? 10 : 34;
              noiseLevel = THREE.MathUtils.damp(noiseLevel, stepNoise, 8, dt);

              footNoisePulseTimer -= dt;
              if (!isCrouching && endingStage === 'none' && footNoisePulseTimer <= 0) {
                footNoisePulseTimer = sprinting ? 0.55 : 0.85;
                _soundPos.set(playerPos.x, playerGroundY + 0.5, playerPos.z);
                wifeAI.notifySound(
                  _soundPos,
                  sprinting ? 26 : 16,
                  sprinting ? 14 : 6,
                  null,
                  floorWalls,
                  aiEvents,
                  true
                );
              }
            } else {
              footNoisePulseTimer = 0;
              noiseLevel = THREE.MathUtils.damp(noiseLevel, 0, 6, dt);
            }

            // Cracked ceramic vase on Floor 1 shatters if sprinting into it
            if (sprinting && activeFloor === 1) {
              for (const item of house.interactables) {
                if (item.kind === 'vase' && !item.broken) {
                  const d = Math.hypot(item.position.x - playerPos.x, item.position.z - playerPos.z);
                  if (d < 0.95) {
                    item.broken = true;
                    item.mesh.visible = false;
                    audio.playGlassBreak();
                    noiseLevel = 100;
                    setAlert('XOẢNG! Bạn đã làm vỡ chiếc bình gốm ở Phòng Khách!', 4.0);
                    wifeAI.notifySound(
                      item.position,
                      32,
                      48,
                      'Tiếng vỡ bình gốm ở Phòng Khách?! Anh lại làm vỡ đồ của em sao?!',
                      floorWalls,
                      aiEvents,
                      true
                    );
                  }
                }
              }
            }

            const targetEye = isHiding
              ? hidingWardrobe?.hideEyeY ?? 1.42
              : isCrouching
                ? EYE_CROUCH
                : EYE_STAND;
            currentEyeY = THREE.MathUtils.damp(currentEyeY, targetEye, 10, dt);
            playerPos.y = playerGroundY + currentEyeY;

            const bobOffset = isMoving
              ? Math.sin(headBobPhase) * (sprinting ? 0.048 : 0.024)
              : Math.sin(nowSec * 1.4) * 0.005;
            const chaseShakeX =
              endingStage === 'escape_chase' ? Math.sin(nowSec * 36) * 0.018 : 0;
            const chaseShakeY =
              endingStage === 'escape_chase' ? Math.cos(nowSec * 32) * 0.015 : 0;

            camera.position.set(playerPos.x + chaseShakeX, playerPos.y + bobOffset + chaseShakeY, playerPos.z);
            camera.rotation.set(pitch, yaw, cameraRoll, 'YXZ');

            // ==================== FLASHLIGHT BATTERY (600s = 10 MINUTES) & FLICKER ====================
            if (endingStage === 'none' && hasFlashlight && flashlightOn) {
              flashlightBattery = Math.max(0, flashlightBattery - dt * (100 / BATTERY_DURATION_SECONDS));
              if (flashlightBattery <= 0) {
                flashlightBattery = 0;
                flashlightOn = false;
                flashlightFlickering = false;
                flashlight.intensity = 0;
                audio.playFlashlightFlickerClick();
                setAlert('Pin đèn pin đã cạn sạch (0%)! Hãy tìm cặp pin AA trong nhà và nhấn [R] để thay.', 4.6);
                emitHud();
              } else if (flashlightBattery <= 18) {
                flashlightFlickering = true;
                lowBatteryShutoffCooldown -= dt;
                if (lowBatteryShutoffCooldown <= 0) {
                  lowBatteryShutoffCooldown = 14 + Math.random() * 14;
                  flashlightOn = false;
                  flashlight.intensity = 0;
                  audio.playFlashlightFlickerClick();
                  setAlert('Pin yếu khiến đèn pin vừa tắt đột ngột! Nhấn [F] bật tạm hoặc [R] thay pin.', 3.8);
                  emitHud();
                }
              } else {
                flashlightFlickering = flashlightBattery <= 25;
              }
            } else {
              flashlightFlickering = hasFlashlight && flashlightBattery > 0 && flashlightBattery <= 25;
            }

            if (flashlightOn && hasFlashlight) {
              const baseFlash = powerOutageState === 'out' ? 6.8 : 5.4;
              flashlight.distance = powerOutageState === 'out' ? 21 : 18;
              let targetFlashIntensity = baseFlash;
              if (houseLightsWildFlicker) {
                targetFlashIntensity = Math.sin(nowSec * 52) > -0.2 ? baseFlash + 0.2 : 0.35;
              } else if (flashlightFlickering) {
                const stutter =
                  Math.sin(nowSec * 41) * Math.cos(nowSec * 19) > 0.42
                    ? 0.4
                    : Math.sin(nowSec * 67) > 0.88
                      ? 0.1
                      : 1.0;
                const weakFactor = flashlightBattery <= 10 ? 0.68 : 0.86;
                targetFlashIntensity = baseFlash * weakFactor * stutter;
              } else if (wifeAI.state === 'hunting' && Math.sin(nowSec * 47) > 0.85) {
                targetFlashIntensity = 1.2;
              }
              flashlight.intensity = THREE.MathUtils.damp(flashlight.intensity, targetFlashIntensity, 24, dt);
            } else {
              flashlight.intensity = 0;
            }

            // ==================== 5 EMPTY HORROR ROOM EVENTS ====================
            const currentRoom = getRoomAt(playerPos.x, playerPos.z, playerGroundY);

            // 1. Phòng Trẻ Em (Floor 2): Doll head tracking + 1-year-old Shadow Child flush against wall
            if (currentRoom.floor === 2) {
              const distDoll = Math.hypot(playerPos.x - -9.4, playerPos.z - -7.8);
              if (currentRoom.id === 'kids' && distDoll < 6.5) {
                const targetDollYaw = Math.atan2(playerPos.x - -9.4, playerPos.z - -7.8);
                house.dollHeadGroup.rotation.y = lerpAngleShort(
                  house.dollHeadGroup.rotation.y,
                  targetDollYaw,
                  dt * 4.5
                );
              }
              if (currentRoom.id === 'kids' && house.kidsShadow.visible) {
                const targetShadowYaw = Math.atan2(playerPos.x - -17.55, playerPos.z - -12.85);
                house.kidsShadow.rotation.y = lerpAngleShort(
                  house.kidsShadow.rotation.y,
                  targetShadowYaw,
                  dt * 5.0
                );
                house.kidsShadowLight.intensity = 0.55 + Math.sin(nowSec * 7.5) * 0.25;
              }
              if (currentRoom.id === 'kids' && !kidsShadowTriggered && endingStage === 'none') {
                const distShadow = Math.hypot(playerPos.x - -17.55, playerPos.z - -12.85);
                if (distShadow < 3.2) {
                  kidsShadowTriggered = true;
                  kidsFlickerTimer = 3.4;
                  houseLightsWildFlicker = true;
                  audio.playChildCrying();
                  setAlert('Tiếng khóc nhỏ vang lên trong góc phòng: “Bố ơi con đau lắm”', 5.0);
                  wifeAI.rushToRoomToKill(playerPos.clone(), aiEvents);
                }
              }
            }
            if (kidsFlickerTimer > 0) {
              kidsFlickerTimer -= dt;
              if (kidsFlickerTimer < 0.6) {
                house.kidsShadow.visible = false;
              }
              if (kidsFlickerTimer <= 0) {
                kidsFlickerTimer = 0;
                if (endingStage === 'none') {
                  houseLightsWildFlicker = false;
                }
              }
            }

            // 2. Phòng Giặt (Floor 1): Washer auto-starts without electricity
            if (currentRoom.id === 'laundry' && !washerTriggered) {
              washerTriggered = true;
              washerSpinning = true;
              audio.playWasherRumble();
              setAlert('Máy giặt bỗng tự động quay ầm ầm dù không hề cắm điện...', 4.0);
              if (endingStage === 'none') {
                wifeAI.notifySound(
                  new THREE.Vector3(11.1, 0.5, -8.4),
                  24,
                  0,
                  'Tiếng máy giặt phòng giặt lại tự chạy nữa sao...?',
                  getFloorWalls(1),
                  aiEvents,
                  true
                );
              }
            }
            if (washerSpinning && !washerOpened) {
              house.washerDrum.rotation.z += dt * 16;
              house.washerGroup.position.set(
                16.4 + Math.sin(nowSec * 65) * 0.015,
                0,
                -9.8 + Math.cos(nowSec * 58) * 0.015
              );
            } else {
              house.washerGroup.position.set(16.4, 0, -9.8);
              house.washerDoorPivot.rotation.y = THREE.MathUtils.damp(
                house.washerDoorPivot.rotation.y,
                washerOpened ? 1.45 : 0,
                7,
                dt
              );
            }

            // 3. Gác Mái (Floor 3) + Ceiling Footsteps from Floor 2
            atticEventCooldown = Math.max(0, atticEventCooldown - dt);
            atticCeilingStepCooldown = Math.max(0, atticCeilingStepCooldown - dt);
            if (currentRoom.floor === 2 && atticCeilingStepCooldown <= 0) {
              atticCeilingStepCooldown = 22 + Math.random() * 14;
              audio.playAtticCeilingSteps();
              setAlert('Có tiếng bước chân nặng nề đi lại trên trần gác mái...', 3.6);
            }
            if (currentRoom.id === 'attic' && atticEventCooldown <= 0 && !atticShadowActive) {
              atticEventCooldown = 26;
              atticShadowActive = true;
              atticShadowT = 0;
              house.atticShadow.visible = true;
              house.atticShadow.position.set(-2.0, ATTIC_Y + 1.65, -6.18);
              audio.playAtticCeilingSteps();
              setAlert('Một chiếc bóng đen vừa lướt qua khung cửa sổ gác mái!', 3.8);
            }
            if (atticShadowActive) {
              atticShadowT += dt / 1.35;
              if (atticShadowT >= 1) {
                atticShadowActive = false;
                house.atticShadow.visible = false;
              } else {
                house.atticShadow.position.x = THREE.MathUtils.lerp(-2.0, 2.0, atticShadowT);
              }
            }

            // 4. Phòng Ăn (Floor 1): Chair slides out on approach + 3rd extra bowl appears on return
            if (currentRoom.id === 'dining' && !diningChairSlid) {
              const dTable = Math.hypot(playerPos.x - -8.5, playerPos.z - -8.4);
              if (dTable < 4.5) {
                diningChairSlid = true;
                audio.playChairScrape();
                setAlert('Một chiếc ghế bên bàn ăn tự động kéo lùi ra...', 3.6);
                if (endingStage === 'none') {
                  wifeAI.notifySound(
                    new THREE.Vector3(-8.4, 0.5, -8.4),
                    20,
                    0,
                    'Có tiếng kéo ghế trong Phòng Ăn...',
                    getFloorWalls(1),
                    aiEvents,
                    true
                  );
                }
              }
            }
            house.diningChairSlide.position.x = THREE.MathUtils.damp(
              house.diningChairSlide.position.x,
              diningChairSlid ? -10.85 : -9.9,
              6,
              dt
            );
            if (diningChairSlid && !diningExtraRevealed) {
              if (currentRoom.id !== 'dining') {
                diningLeftOrLookedAway = true;
              } else {
                camera.getWorldDirection(_camDir);
                const toTableX = -8.5 - playerPos.x;
                const toTableZ = -8.4 - playerPos.z;
                const len = Math.max(0.01, Math.hypot(toTableX, toTableZ));
                const lookDot = (_camDir.x * toTableX + _camDir.z * toTableZ) / len;
                if (lookDot < -0.35) {
                  diningLeftOrLookedAway = true;
                } else if (diningLeftOrLookedAway && lookDot > 0.45) {
                  diningExtraRevealed = true;
                  house.diningExtraBowls.visible = true;
                  setAlert('Trên bàn ăn vừa xuất hiện thêm một bộ chén đũa nữa...', 3.8);
                }
              }
            }

            // 5. Phòng Âm Nhạc (Floor 2): Piano auto-plays wedding song, stops & door slams when close
            if (currentRoom.id === 'music') {
              if (!inMusicRoom) {
                inMusicRoom = true;
                if (!musicSlamTriggered) {
                  pianoPlaying = true;
                  audio.startPianoWeddingLoop();
                  setAlert('Đàn piano tự phát nhạc cưới dù không có ai ngồi...', 3.6);
                }
              }
              if (pianoPlaying && !musicSlamTriggered) {
                const dPiano = Math.hypot(playerPos.x - 11.8, playerPos.z - -8.8);
                if (dPiano < 3.6) {
                  musicSlamTriggered = true;
                  pianoPlaying = false;
                  audio.stopPianoWeddingLoop();
                  audio.playDoorSlam();
                  if (house.musicDoorItem) {
                    setDoorOpenState(house.musicDoorItem, false);
                  }
                  setAlert('Tiếng đàn đột ngột ngừng bặt — Cánh cửa đóng sầm lại!', 4.0);
                  if (endingStage === 'none') {
                    wifeAI.notifySound(
                      new THREE.Vector3(9.2, FLOOR_2_Y + 0.5, -6.2),
                      28,
                      6,
                      'Ai vừa đóng sầm cửa Phòng Âm Nhạc vậy?!',
                      getFloorWalls(2),
                      aiEvents,
                      true
                    );
                  }
                }
              }
            } else if (inMusicRoom) {
              inMusicRoom = false;
              if (pianoPlaying) {
                pianoPlaying = false;
                audio.stopPianoWeddingLoop();
              }
            }

            // ==================== HALLUCINATION SYSTEM (SHADOW CHILD & PHANTOM WIFE) ====================
            if (endingStage === 'none' && !isHiding) {
              if (activeHallucination !== 'none') {
                activeHallucinationTimer -= dt;
                camera.getWorldDirection(_camDir);
                _toItem.copy(hallucinationPos).sub(camera.position);
                const hDist = _toItem.length();
                _toItem.divideScalar(Math.max(0.001, hDist));
                const lookingAtHallucination = _camDir.dot(_toItem) > 0.88;
                if (
                  activeHallucinationTimer <= 0 ||
                  hDist < 2.25 ||
                  (flashlightOn && lookingAtHallucination && hDist < 7.5 && activeHallucinationTimer < 1.6)
                ) {
                  activeHallucination = 'none';
                  house.childApparitionGroup.visible = false;
                  house.phantomWifeGroup.visible = false;
                } else if (activeHallucination === 'child') {
                  house.childApparitionLight.intensity = 0.65 + Math.sin(nowSec * 13) * 0.25;
                  house.childApparitionGroup.rotation.y = Math.atan2(
                    playerPos.x - hallucinationPos.x,
                    playerPos.z - hallucinationPos.z
                  );
                }
              } else {
                hallucinationCooldown -= dt;
                const memoryRoom =
                  currentRoom.id === 'kids' ||
                  currentRoom.id === 'bedroom' ||
                  currentRoom.id === 'attic' ||
                  currentRoom.id === 'hallway' ||
                  currentRoom.id === 'landing' ||
                  currentRoom.id === 'dining' ||
                  currentRoom.id === 'library' ||
                  currentRoom.id === 'study';
                const wifeFar =
                  wifeAI.position.distanceTo(_soundPos.set(playerPos.x, playerGroundY, playerPos.z)) > 5.5;
                if (hallucinationCooldown <= 0 && memoryRoom && wifeFar) {
                  hallucinationCooldown = 22 + Math.random() * 18;
                  const roll = Math.random();
                  camera.getWorldDirection(_camDir);
                  const spawnDist = 6.2;
                  const candX = playerPos.x + _camDir.x * spawnDist;
                  const candZ = playerPos.z + _camDir.z * spawnDist;
                  const candRoom = getRoomAt(candX, candZ, playerGroundY);
                  const clearSight = candRoom.floor === currentRoom.floor;

                  if (roll < 0.42 && clearSight) {
                    hallucinationPos.set(candX, playerGroundY, candZ);
                    house.childApparitionGroup.position.copy(hallucinationPos);
                    house.childApparitionGroup.rotation.y = Math.atan2(-_camDir.x, -_camDir.z);
                    house.childApparitionGroup.visible = true;
                    activeHallucination = 'child';
                    activeHallucinationTimer = 2.45;
                    audio.playChildCrying();
                    audio.playHallucinationSting();
                    setAlert('Bóng đứa trẻ mắt đỏ rực vừa thoáng hiện trước mặt cùng tiếng khóc nức nở...', 3.8);
                  } else if (roll < 0.74 && clearSight) {
                    hallucinationPos.set(candX, playerGroundY, candZ);
                    house.phantomWifeGroup.position.copy(hallucinationPos);
                    house.phantomWifeGroup.rotation.y = Math.atan2(-_camDir.x, -_camDir.z);
                    house.phantomWifeGroup.visible = true;
                    activeHallucination = 'phantom_wife';
                    activeHallucinationTimer = 2.1;
                    audio.playWhisperEerie();
                    audio.playHallucinationSting();
                    setAlert('Ảo giác... Bóng hình cô ấy vừa đứng lặng lẽ rồi tan biến vào bóng tối.', 3.6);
                  } else {
                    audio.playPhantomKnock();
                    audio.playChildCrying();
                    vignetteOpacity = Math.max(vignetteOpacity, 0.28);
                    setAlert('Tiếng trẻ con khóc & tiếng gõ cửa dồn dập... Không phải mọi thứ bạn nghe thấy đều là thật.', 4.0);
                  }
                }
              }
            } else {
              house.childApparitionGroup.visible = false;
              house.phantomWifeGroup.visible = false;
              activeHallucination = 'none';
            }

            // ==================== AI WIFE & INTERACTABLES ====================
            _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
            wifeAI.update(
              dt,
              playerPos,
              _forward,
              isCrouching,
              sprinting,
              isHiding,
              flashlightOn,
              endingStage,
              house.collidersByFloor,
              house.wallCollidersByFloor,
              aiEvents,
              noiseLevel,
              isHiding && hidingWardrobe
                ? {
                    id: hidingWardrobe.id,
                    exitPos: hidingWardrobe.hideExitPos ?? hidingWardrobe.position,
                  }
                : null
            );

            wifeModel.root.position.copy(wifeAI.position);
            wifeModel.root.rotation.y = wifeAI.yaw;
            let liveWifePose: WifePose =
              endingStage === 'true_go_bedroom' ||
              endingStage === 'go_bedroom' ||
              endingStage === 'bad_open_cabinet'
                ? 'sitting'
                : wifePose;
            let showElectricArcs = false;
            let electricArcIntensity = 0;

            if (wifeAI.incapacitatedTimer > 0) {
              if (wifeAI.incapacitatedMode === 'electric') {
                liveWifePose = wifeAI.incapacitatedElapsed < 2.25 ? 'electrocuted' : 'electrocuted_down';
                if (wifeAI.incapacitatedElapsed < 2.8) {
                  showElectricArcs = true;
                  electricArcIntensity = 1.0;
                } else {
                  // Periodic crackling blue electric surges across her collapsed body
                  const wave = (wifeAI.incapacitatedElapsed * 0.55) % 1.0;
                  if (wave < 0.34) {
                    showElectricArcs = true;
                    electricArcIntensity = 0.85;
                  }
                  electricBurstCooldown -= dt;
                  if (electricBurstCooldown <= 0) {
                    electricBurstCooldown = 3.2;
                    audio.playElectricZap(true);
                  }
                }
              } else if (wifeAI.incapacitatedMode === 'tranq') {
                liveWifePose = wifeAI.incapacitatedElapsed < 2.75 ? 'tranq_hit' : 'tranq_down';
              }
            } else if (wifeAI.recoverTimer > 0) {
              liveWifePose = 'recover_stand';
              wifeModel.setEmbeddedDart(false);
            } else if (wifeAI.incapacitatedMode === 'none') {
              wifeModel.setEmbeddedDart(false);
            }

            wifeModel.setElectricArcs(showElectricArcs, electricArcIntensity, elapsedSeconds);
            wifeModel.updateVisuals(
              dt,
              elapsedSeconds,
              wifeAI.state,
              wifeAI.currentSpeed,
              wifeAI.anger,
              liveWifePose
            );

            const distWife = wifeAI.position.distanceTo(
              _soundPos.set(playerPos.x, playerGroundY, playerPos.z)
            );
            audio.updateSpatialLoop(
              dt,
              endingStage === 'go_bedroom' || endingStage === 'bad_open_cabinet'
                ? 'soothed'
                : wifeAI.state,
              distWife
            );
            if (
              wifeAI.currentSpeed > 0.25 &&
              wifeAI.state !== 'soothed' &&
              endingStage !== 'go_bedroom' &&
              endingStage !== 'bad_open_cabinet'
            ) {
              audio.playWifeFootstep(distWife, wifeAI.state);
            }

            camera.getWorldDirection(_camDir);
            let bestItem: InteractableItem | null = null;
            let bestScore = -Infinity;

            for (const item of house.interactables) {
              if (endingStage === 'intro_yard' && item.kind !== 'front_door') continue;
              if (item.kind === 'safe' && safeUnlocked && !hasAntidote) continue;
              if (item.kind === 'antidote' && (!safeUnlocked || hasAntidote || endingStage !== 'none')) continue;
              if (item.kind === 'escape_key' && (!house.escapeKeyMesh.visible || item.solved)) continue;
              if (item.kind === 'study_slip' && !item.mesh.visible) continue;
              if (
                (item.kind === 'battery' ||
                  item.kind === 'torn_paper' ||
                  item.kind === 'kitchen_key' ||
                  item.kind === 'musicbox_key_pickup') &&
                !item.mesh.visible
              ) {
                continue;
              }
              if (item.kind === 'shovel' && hasShovel) continue;
              if (item.kind === 'bolt_cutters' && (!item.mesh.visible || item.solved)) continue;
              if ((item.kind === 'stun_gun_pickup' || item.kind === 'tranq_dart_pickup') && (!atticCabUnlocked || item.solved)) continue;
              if (item.kind === 'teddy_bear' && (!item.mesh.visible || item.solved)) continue;
              if (item.kind === 'bathroom_toilet' && toiletFlushed) continue;

              _toItem.copy(item.position).sub(camera.position);
              const dist = _toItem.length();
              if (dist > item.radius) continue;
              _toItem.divideScalar(Math.max(0.001, dist));
              const dot = _camDir.dot(_toItem);
              const minDot = item.kind === 'rug' ? 0.34 : 0.52;
              if (dot < minDot) continue;

              let score = dot * 2.0 - dist * 0.35;
              if (item.kind === 'study_drawer' && hasDiary) score -= 0.45;
              if (item.kind === 'rug' && hasDeskKey) score -= 0.5;
              if (item.kind === 'bedroom_drawer' && hasMusicBoxKey) score -= 0.35;
              if ((item.kind === 'faucet' || item.kind === 'towel') && mirrorCleared && !bathroomSolved) score -= 0.25;
              if (item.kind === 'torn_paper') score += 0.15;
              if (item.kind === 'secret_box' && hasDiary && !secretBoxSolved) score += 0.18;

              if (score > bestScore) {
                bestScore = score;
                bestItem = item;
              }
            }
            currentTarget = bestItem;
            }
          }
        } else if (phase === 'epilogue') {
          audio.updateSpatialLoop(dt, 'soothed', 99);
          blackoutOpacity = 0;
        } else if (phase === 'true_ending' || phase === 'escape_ending' || phase === 'escape_game_over') {
          blackoutOpacity = 1;
        } else if (phase === 'title') {
          flashlight.intensity = 0;
          const isPortrait = camera.aspect < 0.9;
          const isNarrow = container.clientWidth < 768 || isPortrait;
          const targetFov = isPortrait ? 78 : 70;
          if (Math.abs(camera.fov - targetFov) > 0.5) {
            camera.fov = targetFov;
            camera.updateProjectionMatrix();
          }
          renderer.toneMappingExposure = isNarrow ? 1.62 : 1.38;
          scene.environmentIntensity = isNarrow ? 0.58 : 0.44;
          house.moonDirLight.intensity = isNarrow ? 1.42 : 1.02;
          house.introWindowLight.intensity = isNarrow ? 4.4 : 3.5;
          house.introWindowGlassMat.emissiveIntensity = isNarrow ? 1.9 : 1.5;
          for (const sl of house.streetLights) sl.intensity = isNarrow ? 3.2 : 2.55;
          const expFog = scene.fog as THREE.FogExp2;
          const titleBgHex = isNarrow ? 0x0c1b22 : 0x081317;
          (scene.background as THREE.Color).setHex(titleBgHex);
          expFog.color.setHex(titleBgHex);
          expFog.density = isNarrow ? 0.0085 : 0.0125;
          titleLightingApplied = true;

          const t = nowSec * 0.16;
          if (isPortrait) {
            camera.position.set(
              5.0 + Math.sin(t) * 1.1,
              4.8 + Math.cos(t * 0.7) * 0.2,
              47.0 + Math.cos(t) * 1.0
            );
            camera.lookAt(-0.5, 5.2, 11.5);
          } else {
            camera.position.set(
              14.5 + Math.sin(t) * 1.5,
              3.8 + Math.cos(t * 0.7) * 0.2,
              45.5 + Math.cos(t) * 1.0
            );
            camera.lookAt(-4.8, 5.2, 11.5);
          }
          wifeModel.root.visible = false;
        }

        // Update Rearview Mirror RenderTarget during escape_car_cutscene
        if (endingStage === 'escape_car_cutscene') {
          mirrorRenderCounter += 1;
          if (!isSoftwareGl || mirrorRenderCounter % 3 === 0) {
            mirrorCam.position.set(
              house.carGroup.position.x,
              1.46,
              house.carGroup.position.z - 0.85
            );
            mirrorCam.lookAt(0, 1.35, 13.0);
            const prevPlaneVis = house.carMirrorPlane.visible;
            house.carMirrorPlane.visible = false;
            renderer.setRenderTarget(mirrorRenderTarget);
            renderer.render(scene, mirrorCam);
            renderer.setRenderTarget(null);
            house.carMirrorPlane.visible = prevPlaneVis;
          }
        }

        const activeRoomForRain = getRoomAt(playerPos.x, playerPos.z, playerGroundY);
        const isExteriorCamera = camera.position.z >= 13.55 || camera.position.x <= -18.0;
        const outdoorRainActive =
          phase === 'title' ||
          (phase === 'playing' &&
            (endingStage === 'intro_drive' ||
              endingStage === 'intro_car_parked' ||
              endingStage === 'intro_yard' ||
              endingStage === 'escape_car_cutscene' ||
              (endingStage === 'none' &&
                isExteriorCamera &&
                (activeRoomForRain.id === 'garden' || activeRoomForRain.id === 'front_yard'))));
        house.updateRain(dt, camera.position, outdoorRainActive);
        house.updateDust(
          dt,
          camera.position,
          phase === 'playing' && !outdoorRainActive && endingStage !== 'third_knife_darkness'
        );

        // Sync subtle volumetric flashlight cone with current light intensity
        const beamActive = phase === 'playing' && flashlight.intensity > 0.25 && !isHiding;
        flashlightBeamMesh.visible = beamActive;
        if (beamActive) {
          beamMat.opacity = Math.min(0.24, (flashlight.intensity / 5.4) * 0.22);
        }

        if (composer) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }

        hudAccum += dt;
        if (hudAccum >= 0.1) {
          hudAccum = 0;
          emitHud();
        }

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };

      emitHud();
      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('touchstart', onTouchStartGuard);
        renderer.domElement.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('pointerlockchange', onPointerLockChange);
        document.removeEventListener('pointerlockerror', onPointerLockError);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        if (document.pointerLockElement === renderer.domElement) {
          document.exitPointerLock();
        }
        mirrorRenderTarget.dispose();
        (scene.environment as THREE.Texture | null)?.dispose();
        dropPouchGeo.dispose();
        dropStrapGeo.dispose();
        dropRingGeo.dispose();
        dropPouchMat.dispose();
        dropStrapMat.dispose();
        dropRingMat.dispose();
        heldItemRig.dispose();
        fdVialMat.dispose();
        fdTipMat.dispose();
        fdFinMat.dispose();
        fdVial.geometry.dispose();
        fdTip.geometry.dispose();
        fdFin.geometry.dispose();
        beamBoltGeo.dispose();
        beamBoltMat.dispose();
        audio.dispose();
        house.dispose();
        wifeModel.dispose();
        beamGeo.dispose();
        beamMat.dispose();
        beamTex.dispose();
        composer?.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return <div ref={mountRef} className="fixed inset-0 w-full h-full select-none touch-none" />;
  }
);

function lerpAngleShort(current: number, target: number, t: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, t);
}

GameViewport.displayName = 'GameViewport';
