import * as THREE from 'three';
import { InventoryItem } from './types';

export interface HeldItemUpdateParams {
  visible: boolean;
  item: InventoryItem | null;
  fallbackWeapon: 'none' | 'shotgun' | 'stun_gun' | 'tranq_dart';
  flashlightOn: boolean;
  hasFlashlight: boolean;
  isMoving: boolean;
  isRunning: boolean;
  isCrouching: boolean;
  recoil: number;
  shotgunRecoil: number;
  flyingDartActive: boolean;
  shotgunFlashIntensity: number;
  stunFlashIntensity: number;
  stunGunCharges: number;
}

export interface HeldItemRig {
  root: THREE.Group;
  update: (dt: number, nowSec: number, params: HeldItemUpdateParams) => void;
  dispose: () => void;
}

type HeldVisualKey =
  | 'none'
  | 'flashlight'
  | 'battery'
  | 'key'
  | 'note'
  | 'shovel'
  | 'bolt_cutters'
  | 'teddy_bear'
  | 'antidote'
  | 'shotgun_part'
  | 'shotgun'
  | 'stun_gun'
  | 'tranq_dart'
  | 'puzzle_box';

function makePaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 320);
  grad.addColorStop(0, '#efe2c6');
  grad.addColorStop(0.65, '#e2cfab');
  grad.addColorStop(1, '#cbb388');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 320);

  // Subtle stain spots
  ctx.fillStyle = 'rgba(110, 74, 38, 0.14)';
  ctx.beginPath();
  ctx.arc(205, 58, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(48, 258, 42, 0, Math.PI * 2);
  ctx.fill();

  // Handwritten header & lines
  ctx.fillStyle = '#3b281c';
  ctx.fillRect(36, 36, 128, 7);
  ctx.strokeStyle = 'rgba(54, 36, 26, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 72 + i * 24;
    ctx.beginPath();
    ctx.moveTo(32, y);
    const len = i === 8 ? 110 : 184 + ((i * 31) % 24) - 12;
    ctx.bezierCurveTo(75, y - 3, 125, y + 4, 32 + len, y - 1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBatteryLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 128, 40);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 40, 128, 6);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+', 64, 30);
  ctx.fillStyle = '#e4e4e7';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('AA', 64, 84);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('1.5V', 64, 108);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAntidoteLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e7dac0';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 56);
  ctx.fillStyle = '#0f5132';
  ctx.fillRect(58, 14, 12, 36);
  ctx.fillRect(46, 26, 36, 12);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeldItemRig(): HeldItemRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const root = new THREE.Group();
  root.position.set(0, 0, 0);

  // Shared PBR materials
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc99c7c, roughness: 0.72, metalness: 0.02 })
  );
  const sleeveMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d2533, roughness: 0.88, metalness: 0.04 })
  );
  const cuffMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.8, metalness: 0.02 })
  );
  const metalDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.3, metalness: 0.86 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.24, metalness: 0.9 })
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5c301c, roughness: 0.56, metalness: 0.06 })
  );
  const woodLightMat = track(
    new THREE.MeshStandardMaterial({ color: 0x8d5e3a, roughness: 0.62, metalness: 0.04 })
  );
  const rubberRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.62, metalness: 0.08 })
  );
  const sgGripMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5, metalness: 0.14 })
  );
  const sgGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const sgBar1Mat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const sgBar2Mat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const keyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a441, roughness: 0.26, metalness: 0.92 })
  );
  const tdVialMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.48,
      roughness: 0.26,
    })
  );
  const tdFinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48, metalness: 0.06 })
  );
  const plushMat = track(
    new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.94, metalness: 0.0 })
  );
  const plushSnoutMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc9a37c, roughness: 0.9, metalness: 0.0 })
  );
  const buttonEyeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.25, metalness: 0.2 })
  );
  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcffafe,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.45,
    })
  );
  const antidoteLiquidMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.52,
      roughness: 0.18,
    })
  );
  const paperTex = track(makePaperTexture());
  const paperMat = track(
    new THREE.MeshStandardMaterial({
      map: paperTex,
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );
  const batteryLabelTex = track(makeBatteryLabelTexture());
  const batteryMat = track(
    new THREE.MeshStandardMaterial({
      map: batteryLabelTex,
      roughness: 0.38,
      metalness: 0.35,
    })
  );
  const antidoteLabelTex = track(makeAntidoteLabelTexture());
  const antidoteLabelMat = track(
    new THREE.MeshStandardMaterial({ map: antidoteLabelTex, roughness: 0.82 })
  );
  const lensOnMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfff7e0 })
  );
  const lensOffMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.16, metalness: 0.3 })
  );
  const flashLedOnMat = track(new THREE.MeshBasicMaterial({ color: 0xffe4a3 }));
  const flashLedOffMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4b1d1d, roughness: 0.5 })
  );

  // Tiny close-range bounce light so the player can clearly read their held item
  // without illuminating walls/floors/furniture outside immediate arm's reach!
  const handBounceLight = new THREE.PointLight(0xffe8c6, 0.0, 0.82, 2.2);
  handBounceLight.position.set(0.08, -0.05, -0.2);
  root.add(handBounceLight);

  // Right-hand pivot (moves with bob, equip transition, and weapon recoil)
  const rightPivot = new THREE.Group();
  root.add(rightPivot);

  // Reusable sculpted first-person hand + sleeve forearm
  const buildHand = (side: 1 | -1 = 1) => {
    const h = new THREE.Group();
    const forearm = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.044, 0.058, 0.38, 12)),
      sleeveMat
    );
    forearm.rotation.x = Math.PI * 0.44;
    forearm.rotation.z = side * 0.14;
    forearm.position.set(side * 0.05, -0.1, 0.24);

    const cuff = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.041, 0.044, 0.042, 12)),
      cuffMat
    );
    cuff.rotation.x = Math.PI * 0.44;
    cuff.rotation.z = side * 0.14;
    cuff.position.set(side * 0.025, -0.045, 0.075);

    const wrist = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.036, 0.065, 10)),
      skinMat
    );
    wrist.rotation.x = Math.PI * 0.45;
    wrist.position.set(side * 0.012, -0.028, 0.035);

    const palm = new THREE.Mesh(track(new THREE.BoxGeometry(0.074, 0.068, 0.076)), skinMat);
    palm.position.set(0, -0.008, -0.015);

    const thumb = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.012, 0.036, 4, 8)),
      skinMat
    );
    thumb.position.set(-side * 0.038, 0.022, -0.028);
    thumb.rotation.set(0.3, 0, side * 0.55);

    h.add(forearm, cuff, wrist, palm, thumb);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.0095, 0.036, 4, 6)),
        skinMat
      );
      f.position.set(side * 0.036, 0.022 - i * 0.014, -0.046 + i * 0.008);
      f.rotation.z = side * 1.15;
      h.add(f);
    }
    return h;
  };

  const rightHand = buildHand(1);
  rightPivot.add(rightHand);

  // Build visual model container for each item type
  const visuals: Record<HeldVisualKey, THREE.Group> = {
    none: new THREE.Group(),
    flashlight: new THREE.Group(),
    battery: new THREE.Group(),
    key: new THREE.Group(),
    note: new THREE.Group(),
    shovel: new THREE.Group(),
    bolt_cutters: new THREE.Group(),
    teddy_bear: new THREE.Group(),
    antidote: new THREE.Group(),
    shotgun_part: new THREE.Group(),
    shotgun: new THREE.Group(),
    stun_gun: new THREE.Group(),
    tranq_dart: new THREE.Group(),
    puzzle_box: new THREE.Group(),
  };

  // 1. Flashlight
  const buildFlashlightMesh = (withLensRef = false) => {
    const g = new THREE.Group();
    const barrel = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.022, 0.21, 14)),
      metalDarkMat
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.015, -0.03);

    const gripBand = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.0255, 0.0255, 0.09, 14)),
      track(new THREE.MeshStandardMaterial({ color: 0x121315, roughness: 0.9, metalness: 0.1 }))
    );
    gripBand.rotation.x = Math.PI / 2;
    gripBand.position.set(0, 0.015, 0.01);

    const head = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.044, 0.026, 0.068, 16)),
      metalDarkMat
    );
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 0.015, -0.155);

    const bezelRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.041, 0.006, 8, 18)),
      steelMat
    );
    bezelRing.position.set(0, 0.015, -0.188);

    const lens = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.039, 16)),
      lensOnMat
    );
    lens.position.set(0, 0.015, -0.189);
    lens.rotation.y = Math.PI;

    const btn = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.016, 0.012, 0.028)),
      rubberRedMat
    );
    btn.position.set(0, 0.042, -0.065);

    const statusLed = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.0055, 8, 8)),
      flashLedOnMat
    );
    statusLed.position.set(0, 0.046, -0.032);

    const tailCap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.021, 0.03, 12)),
      steelMat
    );
    tailCap.rotation.x = Math.PI / 2;
    tailCap.position.set(0, 0.015, 0.088);

    g.add(barrel, gripBand, head, bezelRing, lens, btn, statusLed, tailCap);
    if (withLensRef) {
      g.userData.lens = lens;
      g.userData.statusLed = statusLed;
    }
    return g;
  };
  const mainFlashMesh = buildFlashlightMesh(true);
  mainFlashMesh.position.set(0, 0.01, -0.02);
  visuals.flashlight.add(mainFlashMesh);

  // Left-hand secondary flashlight (visible when holding another item while flashlight is ON)
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-0.27, -0.27, -0.34);
  leftPivot.rotation.set(0.08, -0.16, 0.08);
  const leftHand = buildHand(-1);
  const leftFlashMesh = buildFlashlightMesh(true);
  leftFlashMesh.position.set(0, 0.01, -0.02);
  leftPivot.add(leftHand, leftFlashMesh);
  leftPivot.visible = false;
  root.add(leftPivot);

  // 2. AA Batteries (twin pack)
  for (const bx of [-0.018, 0.018]) {
    const bat = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.017, 0.017, 0.115, 14)),
      batteryMat
    );
    bat.position.set(bx, 0.045, -0.04);
    bat.rotation.set(0.28, bx > 0 ? 0.18 : -0.12, bx > 0 ? -0.14 : 0.1);
    const cap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10)),
      steelMat
    );
    cap.position.y = 0.062;
    bat.add(cap);
    visuals.battery.add(bat);
  }

  // 3. Vintage Ornate Skeleton Key
  const keyGroup = new THREE.Group();
  keyGroup.position.set(-0.015, 0.045, -0.08);
  keyGroup.rotation.set(0.25, 0.4, -0.15);
  const keyBow = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.009, 10, 18)), keyMat);
  keyBow.position.set(0, 0, 0.06);
  const keyCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 10)),
    keyMat
  );
  keyCollar.rotation.x = Math.PI / 2;
  keyCollar.position.set(0, 0, 0.02);
  const keyShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.0075, 0.0075, 0.16, 10)),
    keyMat
  );
  keyShaft.rotation.x = Math.PI / 2;
  keyShaft.position.set(0, 0, -0.06);
  const keyTooth1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.009, 0.036, 0.018)), keyMat);
  keyTooth1.position.set(0, -0.02, -0.11);
  const keyTooth2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.009, 0.024, 0.014)), keyMat);
  keyTooth2.position.set(0, -0.014, -0.132);
  keyGroup.add(keyBow, keyCollar, keyShaft, keyTooth1, keyTooth2);
  visuals.key.add(keyGroup);

  // 4. Clue Note / Parchment Paper / Diary Page
  const noteSheetGeo = track(new THREE.PlaneGeometry(0.21, 0.27, 4, 6));
  const posAttr = noteSheetGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    posAttr.setZ(i, Math.sin(x * 11) * 0.008 + Math.cos(y * 7) * 0.006);
  }
  noteSheetGeo.computeVertexNormals();
  const noteSheet = new THREE.Mesh(noteSheetGeo, paperMat);
  noteSheet.position.set(-0.04, 0.11, -0.09);
  noteSheet.rotation.set(-0.34, -0.22, 0.08);
  visuals.note.add(noteSheet);

  // 5. Iron Shovel
  const shovelG = new THREE.Group();
  shovelG.position.set(-0.01, 0.02, -0.06);
  shovelG.rotation.set(-0.28, 0.14, 0.18);
  const shShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 10)),
    woodLightMat
  );
  shShaft.position.set(0, 0.1, -0.06);
  shShaft.rotation.x = -0.35;
  const shGripBar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.014, 0.095, 10)),
    metalDarkMat
  );
  shGripBar.rotation.z = Math.PI / 2;
  shGripBar.position.set(0, -0.18, 0.05);
  const shCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.02, 0.075, 10)),
    metalDarkMat
  );
  shCollar.position.set(0, 0.36, -0.16);
  shCollar.rotation.x = -0.35;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.085, 0);
  bladeShape.lineTo(0.085, 0);
  bladeShape.quadraticCurveTo(0.075, 0.14, 0, 0.21);
  bladeShape.quadraticCurveTo(-0.075, 0.14, -0.085, 0);
  const shBladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 })
  );
  const shBlade = new THREE.Mesh(shBladeGeo, steelMat);
  shBlade.position.set(0, 0.38, -0.17);
  shBlade.rotation.x = -0.35;
  shovelG.add(shShaft, shGripBar, shCollar, shBlade);
  visuals.shovel.add(shovelG);

  // 6. Bolt Cutters (Kìm Cắt Sắt)
  const bcG = new THREE.Group();
  bcG.position.set(-0.01, 0.03, -0.08);
  bcG.rotation.set(0.32, -0.15, 0.12);
  for (const s of [-1, 1]) {
    const handle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.013, 0.015, 0.28, 10)),
      rubberRedMat
    );
    handle.rotation.x = Math.PI / 2;
    handle.rotation.z = s * 0.14;
    handle.position.set(s * 0.042, 0, 0.06);
    const arm = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.011, 0.012, 0.14, 8)),
      metalDarkMat
    );
    arm.rotation.x = Math.PI / 2;
    arm.rotation.z = -s * 0.22;
    arm.position.set(s * 0.025, 0, -0.09);
    const jaw = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.018, 0.085)), steelMat);
    jaw.position.set(s * 0.014, 0, -0.19);
    jaw.rotation.y = s * 0.25;
    bcG.add(handle, arm, jaw);
  }
  const pivotPlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.068, 0.024, 0.05)),
    metalDarkMat
  );
  pivotPlate.position.set(0, 0, -0.14);
  bcG.add(pivotPlate);
  visuals.bolt_cutters.add(bcG);

  // 7. Old Plush Teddy Bear (Gấu Bông Cũ)
  const bearG = new THREE.Group();
  bearG.position.set(-0.02, 0.04, -0.09);
  bearG.rotation.set(0.18, -0.45, 0.06);
  const bearBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 14, 12)), plushMat);
  bearBody.scale.set(0.95, 1.15, 0.88);
  bearBody.position.set(0, 0.03, 0);
  const bearHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 14, 12)), plushMat);
  bearHead.position.set(0, 0.125, 0.008);
  const bearSnout = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 10)), plushSnoutMat);
  bearSnout.scale.set(1.1, 0.82, 0.85);
  bearSnout.position.set(0, 0.114, 0.052);
  const bearNose = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 8, 8)), buttonEyeMat);
  bearNose.position.set(0, 0.122, 0.068);
  const bearRibbon = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.036, 0.007, 6, 14)),
    rubberRedMat
  );
  bearRibbon.rotation.x = Math.PI / 2;
  bearRibbon.position.set(0, 0.088, 0.005);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 10, 10)), plushMat);
    ear.position.set(s * 0.042, 0.168, 0.002);
    const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.0075, 8, 8)), buttonEyeMat);
    eye.position.set(s * 0.02, 0.136, 0.052);
    const arm = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.019, 0.05, 4, 8)),
      plushMat
    );
    arm.position.set(s * 0.066, 0.046, 0.015);
    arm.rotation.z = s * 0.65;
    const leg = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.021, 0.045, 4, 8)),
      plushMat
    );
    leg.position.set(s * 0.036, -0.04, 0.035);
    leg.rotation.x = Math.PI * 0.42;
    bearG.add(ear, eye, arm, leg);
  }
  bearG.add(bearBody, bearHead, bearSnout, bearNose, bearRibbon);
  visuals.teddy_bear.add(bearG);

  // 8. Antidote Glass Bottle (Thuốc Giải)
  const bottleG = new THREE.Group();
  bottleG.position.set(0, 0.02, -0.04);
  bottleG.rotation.set(0.14, 0.2, 0.05);
  const bLiquid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.029, 0.029, 0.095, 14)),
    antidoteLiquidMat
  );
  bLiquid.position.y = 0.035;
  const bOuter = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 14)),
    glassMat
  );
  bOuter.position.y = 0.05;
  const bNeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.028, 0.045, 12)),
    glassMat
  );
  bNeck.position.y = 0.13;
  const bCork = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.017, 0.014, 0.03, 10)),
    woodLightMat
  );
  bCork.position.y = 0.16;
  const bLabel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.037, 0.037, 0.058, 14, 1, true, -0.9, 1.8)),
    antidoteLabelMat
  );
  bLabel.position.y = 0.048;
  bLabel.rotation.y = Math.PI * 0.72;
  bottleG.add(bLiquid, bOuter, bNeck, bCork, bLabel);
  visuals.antidote.add(bottleG);

  // 9. Shotgun Part (Mảnh súng)
  const partG = new THREE.Group();
  partG.position.set(-0.01, 0.04, -0.07);
  partG.rotation.set(0.24, -0.2, 0.1);
  const partBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.046, 0.19)), metalDarkMat);
  const partBarrel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.015, 0.24, 10)),
    steelMat
  );
  partBarrel.rotation.x = Math.PI / 2;
  partBarrel.position.set(0, 0.028, -0.04);
  const partWood = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.036, 0.11)), woodMat);
  partWood.position.set(0, -0.015, 0.075);
  partG.add(partBody, partBarrel, partWood);
  visuals.shotgun_part.add(partG);

  // 10. Full Pump-Action Shotgun
  const sgG = new THREE.Group();
  const vmBarrel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.02, 0.62, 12)),
    metalDarkMat
  );
  vmBarrel.rotation.x = Math.PI / 2;
  vmBarrel.position.set(0, 0.035, -0.26);
  const vmTube = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 10)),
    metalDarkMat
  );
  vmTube.rotation.x = Math.PI / 2;
  vmTube.position.set(0, 0.002, -0.2);
  const vmPump = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 12)),
    woodMat
  );
  vmPump.rotation.x = Math.PI / 2;
  vmPump.position.set(0, 0.002, -0.22);
  const vmRecv = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.075, 0.24)), metalDarkMat);
  vmRecv.position.set(0, 0.02, 0.07);
  const vmStock = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.082, 0.21)), woodMat);
  vmStock.position.set(0, -0.018, 0.225);
  vmStock.rotation.x = 0.14;
  const vmSight = new THREE.Mesh(track(new THREE.SphereGeometry(0.006, 8, 8)), keyMat);
  vmSight.position.set(0, 0.058, -0.54);
  const shotgunFlashLight = new THREE.PointLight(0xffb454, 0, 12, 1.5);
  shotgunFlashLight.position.set(0, 0.04, -0.62);
  sgG.add(vmBarrel, vmTube, vmPump, vmRecv, vmStock, vmSight, shotgunFlashLight);
  visuals.shotgun.add(sgG);

  // 11. Stun Gun (Súng Bắn Điện)
  const stunG = new THREE.Group();
  const sgVmBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.086, 0.22)), metalDarkMat);
  sgVmBody.position.set(0, 0.048, -0.04);
  const sgVmGrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.135, 0.062)), sgGripMat);
  sgVmGrip.position.set(0, -0.025, 0.025);
  sgVmGrip.rotation.x = 0.22;
  const sgVmCore = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.018, 0.11)), sgGlowMat);
  sgVmCore.position.set(0, 0.065, -0.05);
  const sgBar1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.012, 0.028)), sgBar1Mat);
  sgBar1.position.set(-0.014, 0.095, 0.015);
  const sgBar2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.012, 0.028)), sgBar2Mat);
  sgBar2.position.set(0.014, 0.095, 0.015);
  const sgVmProngL = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.008, 0.008, 0.075, 8)),
    sgGlowMat
  );
  sgVmProngL.rotation.x = Math.PI / 2;
  sgVmProngL.position.set(-0.018, 0.062, -0.17);
  const sgVmProngR = sgVmProngL.clone();
  sgVmProngR.position.x = 0.018;
  const stunFlashLight = new THREE.PointLight(0x38bdf8, 0, 9, 1.5);
  stunFlashLight.position.set(0, 0.06, -0.25);
  stunG.add(sgVmBody, sgVmGrip, sgVmCore, sgBar1, sgBar2, sgVmProngL, sgVmProngR, stunFlashLight);
  visuals.stun_gun.add(stunG);

  // 12. Tranquilizer Dart (Phi Tiêu Thuốc Mê)
  const dartG = new THREE.Group();
  dartG.position.set(-0.01, 0.035, -0.06);
  dartG.rotation.set(0.16, 0.18, -0.28);
  const tdVmVial = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.015, 0.015, 0.175, 10)),
    tdVialMat
  );
  tdVmVial.rotation.x = Math.PI / 2;
  const tdCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 10)),
    keyMat
  );
  tdCollar.rotation.x = Math.PI / 2;
  tdCollar.position.z = -0.08;
  const tdVmTip = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.008, 0.075, 8)),
    steelMat
  );
  tdVmTip.rotation.x = -Math.PI / 2;
  tdVmTip.position.z = -0.125;
  const tdVmFin = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.03, 0.068, 6)),
    tdFinMat
  );
  tdVmFin.rotation.x = Math.PI / 2;
  tdVmFin.position.z = 0.11;
  dartG.add(tdVmVial, tdCollar, tdVmTip, tdVmFin);
  visuals.tranq_dart.add(dartG);

  // 13. Generic Mystery Puzzle Box
  const pBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.09, 0.12)), woodMat);
  pBox.position.set(0, 0.04, -0.05);
  const pTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.126, 0.014, 0.126)), keyMat);
  pTrim.position.set(0, 0.068, -0.05);
  visuals.puzzle_box.add(pBox, pTrim);

  (Object.keys(visuals) as HeldVisualKey[]).forEach((k) => {
    visuals[k].visible = false;
    rightPivot.add(visuals[k]);
  });

  const baseOffsets: Record<HeldVisualKey, [number, number, number, number, number, number]> = {
    none: [0.24, -0.35, -0.36, 0, 0, 0],
    flashlight: [0.24, -0.22, -0.38, 0.04, 0.08, 0.02],
    battery: [0.22, -0.22, -0.36, 0.1, -0.12, 0.02],
    key: [0.2, -0.21, -0.36, 0.05, 0.08, 0.05],
    note: [0.16, -0.22, -0.38, 0.0, 0.08, 0.0],
    shovel: [0.28, -0.28, -0.44, 0.06, -0.05, 0.0],
    bolt_cutters: [0.24, -0.24, -0.4, 0.04, 0.06, 0.0],
    teddy_bear: [0.22, -0.25, -0.42, 0.04, -0.12, 0.0],
    antidote: [0.21, -0.24, -0.37, 0.02, -0.08, 0.0],
    shotgun_part: [0.24, -0.23, -0.4, 0.04, -0.08, 0.0],
    shotgun: [0.24, -0.24, -0.42, 0.02, 0.02, 0.0],
    stun_gun: [0.24, -0.24, -0.39, 0.02, 0.02, 0.0],
    tranq_dart: [0.24, -0.23, -0.38, 0.02, 0.04, 0.0],
    puzzle_box: [0.22, -0.23, -0.38, 0.06, -0.12, 0.0],
  };

  let lastKey: HeldVisualKey = 'none';
  let equipAnim = 0;
  let bobPhase = 0;

  const resolveKey = (params: HeldItemUpdateParams): HeldVisualKey => {
    const item = params.item;
    if (item) {
      if (item.category === 'flashlight') return 'flashlight';
      if (item.category === 'battery') return 'battery';
      if (item.category === 'key') return 'key';
      if (item.category === 'note') return 'note';
      if (item.category === 'antidote') return 'antidote';
      if (item.category === 'shotgun_part') return 'shotgun_part';
      if (item.category === 'shotgun') return 'shotgun';
      if (item.id === 'stun_gun_item' && (item.charges ?? 0) > 0) return 'stun_gun';
      if (item.id === 'tranq_dart_0' || item.id === 'tranq_dart_1') {
        return params.flyingDartActive ? 'none' : 'tranq_dart';
      }
      if (item.id === 'shovel_item') return 'shovel';
      if (item.id === 'bolt_cutters_item') return 'bolt_cutters';
      if (item.id === 'teddy_bear_item') return 'teddy_bear';
      return 'puzzle_box';
    }
    if (params.fallbackWeapon === 'shotgun') return 'shotgun';
    if (params.fallbackWeapon === 'stun_gun') return 'stun_gun';
    if (params.fallbackWeapon === 'tranq_dart') {
      return params.flyingDartActive ? 'none' : 'tranq_dart';
    }
    return 'none';
  };

  const update = (dt: number, nowSec: number, params: HeldItemUpdateParams) => {
    root.visible = params.visible;
    if (!params.visible) {
      shotgunFlashLight.intensity = 0;
      stunFlashLight.intensity = 0;
      handBounceLight.intensity = 0;
      return;
    }

    const activeKey = resolveKey(params);
    if (activeKey !== lastKey) {
      lastKey = activeKey;
      equipAnim = 1.0;
    }
    equipAnim = THREE.MathUtils.damp(equipAnim, 0, 12, dt);

    // Update key metal tint to match which key the player holds
    if (activeKey === 'key' && params.item) {
      if (params.item.id === 'front_door_key_item') keyMat.color.setHex(0xfbbf24);
      else if (params.item.id === 'kitchen_key_item') keyMat.color.setHex(0xa8b0ba);
      else if (params.item.id === 'desk_key_item') keyMat.color.setHex(0xb87333);
      else keyMat.color.setHex(0xd4a441);
    }

    // Update stun gun charge LED bars (works for both direct slot and fallback weapon)
    if (activeKey === 'stun_gun') {
      const ch = params.item?.id === 'stun_gun_item' ? params.item.charges ?? 0 : params.stunGunCharges;
      sgBar1Mat.color.setHex(ch >= 1 ? 0x38bdf8 : 0x1f2937);
      sgBar2Mat.color.setHex(ch >= 2 ? 0x38bdf8 : 0x1f2937);
    }

    // Sync flashlight lens glow & visible rear status LED
    const mainLens = mainFlashMesh.userData.lens as THREE.Mesh | undefined;
    const leftLens = leftFlashMesh.userData.lens as THREE.Mesh | undefined;
    const mainLed = mainFlashMesh.userData.statusLed as THREE.Mesh | undefined;
    const leftLed = leftFlashMesh.userData.statusLed as THREE.Mesh | undefined;
    if (mainLens) mainLens.material = params.flashlightOn ? lensOnMat : lensOffMat;
    if (leftLens) leftLens.material = params.flashlightOn ? lensOnMat : lensOffMat;
    if (mainLed) mainLed.material = params.flashlightOn ? flashLedOnMat : flashLedOffMat;
    if (leftLed) leftLed.material = params.flashlightOn ? flashLedOnMat : flashLedOffMat;

    // Show active held item in right hand
    (Object.keys(visuals) as HeldVisualKey[]).forEach((k) => {
      visuals[k].visible = k === activeKey && k !== 'none';
    });
    rightHand.visible = activeKey !== 'none';

    // Show secondary flashlight in left hand when holding another item while light is ON
    const showLeftFlash =
      params.hasFlashlight && params.flashlightOn && activeKey !== 'flashlight';
    leftPivot.visible = showLeftFlash;

    // Walk/idle bobbing
    const bobSpeed = params.isMoving ? (params.isRunning ? 11.5 : 7.2) : 1.65;
    bobPhase += dt * bobSpeed;
    const bobAmpX = params.isMoving ? (params.isRunning ? 0.016 : 0.009) : 0.0025;
    const bobAmpY = params.isMoving ? (params.isRunning ? 0.019 : 0.011) : 0.004;
    const bobX = Math.cos(bobPhase * 0.5) * bobAmpX;
    const bobY = Math.sin(bobPhase) * bobAmpY + (params.isCrouching ? -0.018 : 0);

    const [bx, by, bz, rx, ry, rz] = baseOffsets[activeKey];
    const recoilZ =
      activeKey === 'shotgun'
        ? params.shotgunRecoil * 0.085
        : activeKey === 'stun_gun' || activeKey === 'tranq_dart'
          ? params.recoil * 0.08
          : 0;
    const recoilY =
      activeKey === 'shotgun'
        ? -params.shotgunRecoil * 0.03
        : activeKey === 'stun_gun' || activeKey === 'tranq_dart'
          ? -params.recoil * 0.02
          : 0;
    const recoilRotX =
      activeKey === 'shotgun'
        ? params.shotgunRecoil * 0.24
        : activeKey === 'stun_gun'
          ? params.recoil * 0.18
          : 0;

    rightPivot.position.set(
      bx + bobX,
      by + bobY + recoilY - equipAnim * 0.16,
      bz + recoilZ
    );
    rightPivot.rotation.set(
      rx + recoilRotX - equipAnim * 0.45,
      ry + Math.sin(nowSec * 1.1) * 0.012,
      rz
    );

    if (showLeftFlash) {
      leftPivot.position.set(-0.27 - bobX * 0.6, -0.27 - bobY * 0.6, -0.34);
      leftPivot.rotation.set(0.08 + bobY * 0.6, -0.16, 0.08);
    }

    // Muzzle / electric flash lights
    shotgunFlashLight.intensity = params.shotgunFlashIntensity;
    stunFlashLight.intensity = params.stunFlashIntensity;

    // Tiny close-range bounce light on held item when flashlight is ON so you can clearly
    // see what you hold even in a pitch-black room (distance 0.82m won't light up the room).
    const targetBounce = params.flashlightOn ? 0.58 : 0.04;
    handBounceLight.intensity = THREE.MathUtils.damp(handBounceLight.intensity, targetBounce, 12, dt);
  };

  const dispose = () => {
    for (const d of disposables) d.dispose();
  };

  return { root, update, dispose };
}
