import * as THREE from 'three';
import { createDressLaceTexture } from './textures';
import { WifeState } from './types';

export type WifePose =
  | 'normal'
  | 'sitting'
  | 'embrace'
  | 'bowed'
  | 'staring'
  | 'crouched_whisper'
  | 'knife_walk'
  | 'knife_raise'
  | 'sitting_sob'
  | 'sitting_point'
  | 'hand_on_chest'
  | 'sorrow_crimson'
  | 'sitting_hug_dress'
  | 'collapsed'
  | 'corrupt_rush'
  | 'peek_wardrobe'
  | 'peek_under_bed'
  | 'rip_wardrobe'
  | 'pounce_under_bed'
  | 'grab_collar'
  | 'look_down'
  | 'electrocuted'
  | 'electrocuted_down'
  | 'tranq_hit'
  | 'tranq_down'
  | 'recover_stand';

export interface WifeCharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  veilGroup: THREE.Group;
  eyeLight: THREE.PointLight;
  setHoldingKnife: (holding: boolean) => void;
  setHoldingChildDress: (holding: boolean) => void;
  setElectricArcs: (active: boolean, intensity: number, elapsed: number) => void;
  setEmbeddedDart: (visible: boolean) => void;
  updateVisuals: (
    dt: number,
    elapsed: number,
    state: WifeState,
    speed: number,
    anger: number,
    pose?: WifePose
  ) => void;
  dispose: () => void;
}

export function createWifeModel(anisotropy: number): WifeCharacterRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T): T => {
    disposables.push(x);
    return x;
  };

  // Pre-generate 3 dress textures (calm ivory, suspicious rose-stained, hunting crimson-blood)
  const texWhite = track(createDressLaceTexture(0.0, anisotropy));
  const texStained = track(createDressLaceTexture(0.45, anisotropy));
  const texCrimson = track(createDressLaceTexture(1.0, anisotropy));

  const dressMat = track(
    new THREE.MeshPhysicalMaterial({
      map: texWhite,
      color: new THREE.Color(0xf6f0e6),
      roughness: 0.72,
      metalness: 0.03,
      sheen: 0.68,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xfff1dc),
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    })
  );

  const veilMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xeae4da),
      roughness: 0.78,
      sheen: 0.55,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xf7efe3),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const skinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xdccbc1),
      roughness: 0.56,
      metalness: 0.01,
      sheen: 0.22,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color(0xf2cfc2),
    })
  );

  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x141112),
      roughness: 0.82,
    })
  );

  const eyeMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x1a0909),
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      roughness: 0.15,
    })
  );

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // 1. Flowing Bell-Shaped Wedding Skirt (LatheGeometry grounded at y = 0)
  const skirtPoints = [
    new THREE.Vector2(0.49, 0.0),
    new THREE.Vector2(0.47, 0.18),
    new THREE.Vector2(0.39, 0.45),
    new THREE.Vector2(0.28, 0.76),
    new THREE.Vector2(0.16, 1.02),
  ];
  const skirtGeo = track(new THREE.LatheGeometry(skirtPoints, 24));
  const skirtMesh = new THREE.Mesh(skirtGeo, dressMat);
  skirtMesh.castShadow = true;
  skirtMesh.receiveShadow = true;
  bodyGroup.add(skirtMesh);

  // Subtle ruffled lace hem ring & waist sash ribbon
  const hemRuffle = new THREE.Mesh(track(new THREE.TorusGeometry(0.485, 0.022, 8, 28)), veilMat);
  hemRuffle.rotation.x = Math.PI / 2;
  hemRuffle.position.y = 0.03;
  bodyGroup.add(hemRuffle);

  const sash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.166, 0.176, 0.095, 18)), dressMat);
  sash.position.y = 1.04;
  bodyGroup.add(sash);

  // Bodice / Torso + lace collar ruffle
  const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.182, 0.152, 0.39, 16)), dressMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  const collarTrim = new THREE.Mesh(track(new THREE.TorusGeometry(0.155, 0.018, 8, 20)), veilMat);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.y = 1.42;
  bodyGroup.add(torso, collarTrim);

  // Neck
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12)), skinMat);
  neck.position.y = 1.48;
  bodyGroup.add(neck);

  // Articulated Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.54, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 20, 20)), skinMat);
  head.scale.set(0.9, 1.08, 0.95);
  head.position.y = 0.12;
  head.castShadow = true;
  headGroup.add(head);

  // Delicate facial nose bridge & lip tint
  const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.014, 0.052, 6)), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.11, 0.136);
  const lipMat = track(new THREE.MeshStandardMaterial({ color: 0xa45b5c, roughness: 0.45 }));
  const lips = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.012, 0.018)), lipMat);
  lips.position.set(0, 0.065, 0.128);
  headGroup.add(nose, lips);

  // Hair Crown, Framing Side Strands & Back Drape
  const hairTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.152, 16, 16)), hairMat);
  hairTop.scale.set(0.96, 1.05, 1.02);
  hairTop.position.set(0, 0.15, -0.02);
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.19, 0.45, 14)), hairMat);
  hairBack.position.set(0, -0.05, -0.07);
  headGroup.add(hairBack);

  const hairLockGeo = track(new THREE.CylinderGeometry(0.024, 0.014, 0.34, 8));
  const lockL = new THREE.Mesh(hairLockGeo, hairMat);
  lockL.position.set(-0.118, 0.04, 0.045);
  lockL.rotation.z = 0.14;
  const lockR = new THREE.Mesh(hairLockGeo, hairMat);
  lockR.position.set(0.118, 0.04, 0.045);
  lockR.rotation.z = -0.14;
  headGroup.add(lockL, lockR);

  // Pearl bridal comb / tiara accent
  const pearlMat = track(new THREE.MeshStandardMaterial({ color: 0xf6f0e4, roughness: 0.25, metalness: 0.2 }));
  const comb = new THREE.Mesh(track(new THREE.TorusGeometry(0.088, 0.008, 6, 16, Math.PI)), pearlMat);
  comb.position.set(0, 0.245, -0.03);
  comb.rotation.x = -0.35;
  headGroup.add(comb);

  // Sclera + Iris Eyes (glow crimson during Hunt!)
  const scleraMat = track(new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 0.2 }));
  const scleraGeo = track(new THREE.SphereGeometry(0.021, 10, 10));
  const eyeGeo = track(new THREE.SphereGeometry(0.014, 10, 10));
  const sclL = new THREE.Mesh(scleraGeo, scleraMat);
  sclL.scale.set(1.05, 0.78, 0.75);
  sclL.position.set(-0.048, 0.132, 0.119);
  const sclR = sclL.clone();
  sclR.position.x = 0.048;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.048, 0.132, 0.128);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.048;
  headGroup.add(sclL, sclR, eyeL, eyeR);

  // Bridal Veil trailing from top of head
  const veilGroup = new THREE.Group();
  veilGroup.position.set(0, 0.25, -0.05);
  const veilMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.37, 0.96, 14, 1, true, Math.PI * 0.45, Math.PI * 1.1)), veilMat);
  veilMesh.position.set(0, -0.45, -0.08);
  veilGroup.add(veilMesh);
  headGroup.add(veilGroup);

  // Subtle Eerie Eye PointLight (only visible when hunting)
  const eyeLight = new THREE.PointLight(0xff1a1a, 0, 4.2, 2);
  eyeLight.position.set(0, 0.14, 0.28);
  headGroup.add(eyeLight);

  const ringGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf6cf74),
      emissive: new THREE.Color(0x4a3309),
      emissiveIntensity: 0.45,
      metalness: 0.92,
      roughness: 0.16,
    })
  );

  // Articulated Arms
  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.22, 1.39, 0);
    const sleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.045, 0.22, 10)), dressMat);
    sleeve.position.y = -0.11;
    const forearm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.03, 0.32, 10)), skinMat);
    forearm.position.y = -0.34;
    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 10, 10)), skinMat);
    hand.scale.set(0.85, 1.15, 0.65);
    hand.position.y = -0.51;
    armPivot.add(sleeve, forearm, hand);

    // Delicate finger + golden wedding ring on left hand (clearly visible during close-up)
    if (side === -1) {
      const fingers = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.068, 0.022)), skinMat);
      fingers.position.set(0, -0.555, 0.004);
      const ringFinger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0075, 0.007, 0.065, 8)), skinMat);
      ringFinger.position.set(-0.011, -0.56, 0.012);
      const weddingRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.011, 0.0042, 8, 18)), ringGoldMat);
      weddingRing.rotation.x = Math.PI / 2;
      weddingRing.position.set(-0.011, -0.545, 0.012);
      armPivot.add(fingers, ringFinger, weddingRing);
    }

    bodyGroup.add(armPivot);
    return armPivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Small Child's Dress cradled in her arms during Bad Ending retreat
  const childDressGroup = new THREE.Group();
  childDressGroup.visible = false;
  childDressGroup.position.set(0, 0.72, 0.24);
  childDressGroup.rotation.set(0.45, 0.15, 0.12);
  const cdMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf0e6db),
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const cdBodice = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.14, 0.07)), cdMat);
  cdBodice.position.y = 0.12;
  const cdSkirt = new THREE.Mesh(track(new THREE.ConeGeometry(0.19, 0.34, 12)), cdMat);
  cdSkirt.position.y = -0.08;
  const cdSleeveL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.024, 0.12, 8)), cdMat);
  cdSleeveL.position.set(-0.12, 0.13, 0.02);
  cdSleeveL.rotation.z = 0.65;
  const cdSleeveR = cdSleeveL.clone();
  cdSleeveR.position.x = 0.12;
  cdSleeveR.rotation.z = -0.65;
  const cdRibbon = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.19, 0.032, 0.085)),
    track(new THREE.MeshStandardMaterial({ color: 0xa86f78, roughness: 0.7 }))
  );
  cdRibbon.position.y = 0.06;
  childDressGroup.add(cdBodice, cdSkirt, cdSleeveL, cdSleeveR, cdRibbon);
  bodyGroup.add(childDressGroup);

  // Embedded tranquilizer dart stuck in shoulder/torso when hit
  const embeddedDart = new THREE.Group();
  embeddedDart.visible = false;
  embeddedDart.position.set(0.14, 1.24, 0.14);
  embeddedDart.rotation.set(0.4, 0.35, -0.5);
  const edBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 }))
  );
  edBody.rotation.x = Math.PI / 2;
  const edTail = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.024, 0.055, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }))
  );
  edTail.rotation.x = Math.PI / 2;
  edTail.position.z = 0.095;
  embeddedDart.add(edBody, edTail);
  bodyGroup.add(embeddedDart);

  // Crackling blue electric arcs surrounding her body when struck by Stun Gun
  const electricArcsGroup = new THREE.Group();
  electricArcsGroup.visible = false;
  const arcLineMats: THREE.LineBasicMaterial[] = [];
  const arcLines: { line: THREE.Line; basePts: THREE.Vector3[]; phase: number }[] = [];
  const arcColors = [0x38bdf8, 0x93c5fd, 0x60a5fa, 0xe0f2fe, 0x0ea5e9, 0x7dd3fc, 0xbae6fd, 0x2563eb];
  const makeArcPts = (y0: number, y1: number, r0: number, r1: number, angOffset: number): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    const segs = 7;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ang = angOffset + t * Math.PI * 1.1;
      const r = THREE.MathUtils.lerp(r0, r1, t);
      const y = THREE.MathUtils.lerp(y0, y1, t);
      pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
    }
    return pts;
  };
  const arcSpecs: [number, number, number, number, number][] = [
    [1.62, 0.92, 0.24, 0.3, 0.0],
    [1.56, 0.85, 0.25, 0.32, Math.PI * 0.5],
    [1.48, 0.65, 0.28, 0.36, Math.PI * 1.0],
    [1.38, 0.45, 0.26, 0.42, Math.PI * 1.5],
    [1.72, 1.32, 0.2, 0.26, Math.PI * 0.25],
    [1.15, 0.28, 0.3, 0.48, Math.PI * 0.75],
    [1.4, 1.1, 0.32, 0.34, Math.PI * 1.25],
    [0.85, 0.16, 0.36, 0.52, Math.PI * 1.75],
  ];
  arcSpecs.forEach(([y0, y1, r0, r1, ang], idx) => {
    const basePts = makeArcPts(y0, y1, r0, r1, ang);
    const geo = track(new THREE.BufferGeometry().setFromPoints(basePts));
    const mat = track(
      new THREE.LineBasicMaterial({
        color: arcColors[idx % arcColors.length],
        transparent: true,
        opacity: 0.95,
      })
    );
    const line = new THREE.Line(geo, mat);
    electricArcsGroup.add(line);
    arcLineMats.push(mat);
    arcLines.push({ line, basePts, phase: idx * 1.7 });
  });
  const electricGlowLight = new THREE.PointLight(0x38bdf8, 0, 7.5, 1.6);
  electricGlowLight.position.set(0, 1.15, 0.15);
  electricArcsGroup.add(electricGlowLight);
  bodyGroup.add(electricArcsGroup);

  // Kitchen / Horror Knife in Right Hand (visible during Basement Game Over sequence)
  const knifeGroup = new THREE.Group();
  knifeGroup.visible = false;
  knifeGroup.position.set(0, -0.52, 0.04);
  knifeGroup.rotation.set(Math.PI * 0.48, 0, 0);
  const knifeHandle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.032, 0.13, 0.036)),
    track(new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.72 }))
  );
  const knifeGuard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.045, 0.015, 0.05)),
    track(new THREE.MeshStandardMaterial({ color: 0x6f7378, metalness: 0.7, roughness: 0.35 }))
  );
  knifeGuard.position.y = 0.07;
  const knifeBlade = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.008, 0.24, 0.046)),
    track(new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.85, roughness: 0.22 }))
  );
  knifeBlade.position.set(0, 0.195, 0.004);
  const knifeTip = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.023, 0.065, 4)),
    track(new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.85, roughness: 0.22 }))
  );
  knifeTip.scale.set(0.28, 1, 1);
  knifeTip.position.set(0, 0.34, 0.004);
  knifeGroup.add(knifeHandle, knifeGuard, knifeBlade, knifeTip);
  rightArm.add(knifeGroup);

  // Smooth state interpolation variables
  const targetDressColor = new THREE.Color(0xf6f0e6);
  const targetVeilColor = new THREE.Color(0xeae4da);
  const targetSkinColor = new THREE.Color(0xdccbc1);
  const targetEmissive = new THREE.Color(0x000000);
  let activeTexMode: 'white' | 'stained' | 'crimson' = 'white';

  const updateVisuals = (
    dt: number,
    elapsed: number,
    state: WifeState,
    speed: number,
    anger: number,
    pose: WifePose = 'normal'
  ) => {
    // Dress texture & color transition
    const desiredMode =
      state === 'hunting'
        ? 'crimson'
        : state === 'suspicious' || anger >= 35
          ? 'stained'
          : 'white';

    if (desiredMode !== activeTexMode) {
      activeTexMode = desiredMode;
      dressMat.map =
        desiredMode === 'crimson'
          ? texCrimson
          : desiredMode === 'stained'
            ? texStained
            : texWhite;
      dressMat.needsUpdate = true;
    }

    const isSorrowEnding = pose === 'sorrow_crimson' || pose === 'sitting_hug_dress';
    const isCorruptRush = pose === 'corrupt_rush';

    if (isCorruptRush) {
      targetDressColor.setHex(0x3a0409);
      targetVeilColor.setHex(0x1b0305);
      targetSkinColor.setHex(0x785c5d);
      targetEmissive.setHex(0x2e0004);
      dressMat.emissiveIntensity = THREE.MathUtils.damp(dressMat.emissiveIntensity, 0.72, 6, dt);
      eyeMat.emissive.setHex(0xff1414);
      eyeMat.emissiveIntensity = THREE.MathUtils.damp(eyeMat.emissiveIntensity, 3.2, 8, dt);
      eyeLight.intensity = THREE.MathUtils.damp(eyeLight.intensity, 1.45, 8, dt);
    } else if (state === 'hunting') {
      targetDressColor.setHex(0xb9101a);
      targetVeilColor.setHex(0x7a1218);
      targetSkinColor.setHex(0xcab0aa);
      targetEmissive.setHex(0x3a0205);
      dressMat.emissiveIntensity = THREE.MathUtils.damp(dressMat.emissiveIntensity, isSorrowEnding ? 0.32 : 0.55, 2.2, dt);
      eyeMat.emissive.setHex(isSorrowEnding ? 0x5c090c : 0xff1e1e);
      eyeMat.emissiveIntensity = THREE.MathUtils.damp(eyeMat.emissiveIntensity, isSorrowEnding ? 0.65 : 2.4, 4, dt);
      eyeLight.intensity = THREE.MathUtils.damp(eyeLight.intensity, isSorrowEnding ? 0.18 : 1.15, 4, dt);
    } else if (state === 'suspicious') {
      targetDressColor.setHex(0xd6b0b0);
      targetVeilColor.setHex(0xc7b2b2);
      targetSkinColor.setHex(0xd4c0b8);
      targetEmissive.setHex(0x140202);
      dressMat.emissiveIntensity = THREE.MathUtils.damp(dressMat.emissiveIntensity, 0.15, 3, dt);
      eyeMat.emissive.setHex(0x660a0a);
      eyeMat.emissiveIntensity = THREE.MathUtils.damp(eyeMat.emissiveIntensity, 0.5, 4, dt);
      eyeLight.intensity = THREE.MathUtils.damp(eyeLight.intensity, 0.15, 4, dt);
    } else if (state === 'soothed') {
      targetDressColor.setHex(0xfffaf0);
      targetVeilColor.setHex(0xf7f2e8);
      targetSkinColor.setHex(0xe6d5cb);
      targetEmissive.setHex(0x181510);
      dressMat.emissiveIntensity = THREE.MathUtils.damp(dressMat.emissiveIntensity, 0.18, 2.5, dt);
      eyeMat.emissive.setHex(0x000000);
      eyeMat.emissiveIntensity = THREE.MathUtils.damp(eyeMat.emissiveIntensity, 0, 5, dt);
      eyeLight.intensity = THREE.MathUtils.damp(eyeLight.intensity, 0, 5, dt);
    } else {
      targetDressColor.setHex(0xf6f0e6);
      targetVeilColor.setHex(0xeae4da);
      targetSkinColor.setHex(0xdccbc1);
      targetEmissive.setHex(0x000000);
      dressMat.emissiveIntensity = THREE.MathUtils.damp(dressMat.emissiveIntensity, 0, 3, dt);
      eyeMat.emissive.setHex(0x000000);
      eyeMat.emissiveIntensity = THREE.MathUtils.damp(eyeMat.emissiveIntensity, 0, 4, dt);
      eyeLight.intensity = THREE.MathUtils.damp(eyeLight.intensity, 0, 4, dt);
    }

    const colorSpeed = Math.min(1, dt * (pose === 'sorrow_crimson' ? 1.05 : state === 'soothed' ? 2.4 : 4.0));
    dressMat.color.lerp(targetDressColor, colorSpeed);
    dressMat.emissive.lerp(targetEmissive, colorSpeed);
    veilMat.color.lerp(targetVeilColor, colorSpeed);
    skinMat.color.lerp(targetSkinColor, colorSpeed);

    // Procedural Walk & Horror Kinematics
    const walkFreq = state === 'hunting' ? 10.5 : 4.2;
    const walkAmp = Math.min(1, speed / 1.4);

    if (pose === 'bowed') {
      // Motionless in middle of Bedroom, head bowed downward
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 6, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 6, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.04, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.58, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0.05, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, 0.05, 5, dt);
      leftArm.rotation.z = 0.06;
      rightArm.rotation.z = -0.06;
    } else if (pose === 'staring') {
      // Slowly lifts head up to stare directly at player while advancing
      bodyGroup.position.y = Math.abs(Math.sin(elapsed * 4.2)) * 0.025 * walkAmp;
      bodyGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.02 * walkAmp;
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.16, 2.2, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.08, 1.35, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.35 + Math.sin(elapsed * 4) * 0.1 * walkAmp, 4, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.35 - Math.sin(elapsed * 4) * 0.1 * walkAmp, 4, dt);
      leftArm.rotation.z = 0.08;
      rightArm.rotation.z = -0.08;
    } else if (pose === 'sitting') {
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.34, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 6, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 6, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.04, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.08, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.42, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.42, 5, dt);
      leftArm.rotation.z = 0.06;
      rightArm.rotation.z = -0.06;
    } else if (pose === 'sitting_sob') {
      const sob = Math.sin(elapsed * 9.5) * 0.028;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.34 + sob * 0.25, 8, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.08, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, sob * 0.4, 6, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.08 + sob, 6, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.28, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.95, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.42, 5, dt);
      leftArm.rotation.z = -0.22;
      rightArm.rotation.z = -0.06;
    } else if (pose === 'sitting_point') {
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.34, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.03, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 6, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.05, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.04, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.38, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.42, 5, dt);
      leftArm.rotation.z = 0.08;
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.18, 5, dt);
    } else if (pose === 'hand_on_chest') {
      const breath = Math.sin(elapsed * 4.5) * 0.015;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.04, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, breath, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.09, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.14, 4, dt);
      // Left hand extends gently toward player's chest showing the gold wedding ring
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.32, 4.5, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.22, 4.5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.22, 5, dt);
      rightArm.rotation.z = -0.06;
    } else if (pose === 'sorrow_crimson') {
      const sob = Math.sin(elapsed * 7.2) * 0.025;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.05, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, sob * 0.35, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.12 + sob * 0.6, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.24, 3.5, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.22, 4, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.22, 4, dt);
      leftArm.rotation.z = 0.06;
      rightArm.rotation.z = -0.06;
    } else if (pose === 'sitting_hug_dress') {
      const rock = Math.sin(elapsed * 2.1) * 0.03;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.34, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.16, 4, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, rock, 4, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.06 + rock, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.42, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.05, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.05, 5, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.36, 5, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.36, 5, dt);
    } else if (pose === 'crouched_whisper') {
      // Crouching down beside fallen player on the floor, leaning closely
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.58, 5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.44, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.04, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.16, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.24, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.05, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.05, 5, dt);
      leftArm.rotation.z = -0.12;
      rightArm.rotation.z = 0.12;
    } else if (pose === 'knife_walk') {
      bodyGroup.position.y = Math.abs(Math.sin(elapsed * 4.5)) * 0.026 * walkAmp;
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.06, 5, dt);
      bodyGroup.rotation.z = Math.sin(elapsed * 2.25) * 0.025 * walkAmp;
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.18, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.16, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.15 + Math.sin(elapsed * 4) * 0.12 * walkAmp, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.62, 6, dt);
      leftArm.rotation.z = 0.08;
      rightArm.rotation.z = -0.12;
    } else if (pose === 'knife_raise') {
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -0.06, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.24, 6, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.18, 6, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.55, 6, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -2.55, 6, dt);
      leftArm.rotation.z = 0.1;
      rightArm.rotation.z = -0.18;
    } else if (pose === 'collapsed') {
      // Staggered back and lying motionless face-up/sideways on floor (no blood)
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.18, 6.5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -Math.PI * 0.48, 6.5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.22, 5.5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.25, 5, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.15, 5, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.45, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.25, 5, dt);
      leftArm.rotation.z = 0.55;
      rightArm.rotation.z = -0.45;
    } else if (pose === 'peek_wardrobe') {
      // Leaning slightly toward wardrobe slit/curtain, head slowly tilting sideways to peer inside
      const breath = Math.sin(elapsed * 2.1) * 0.014;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.04 + breath * 0.3, 4.5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.14, 3.2, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.03, 4, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.44 + Math.sin(elapsed * 1.9) * 0.035, 1.8, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.08, 2.4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.58, 3.2, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.74, 3.2, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.12, 3.2, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.14, 3.2, dt);
    } else if (pose === 'peek_under_bed') {
      // Crouching low outside the bed edge so her face and eyes stay completely below the 0.47m bed rail
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -1.2, 4.2, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.42, 4.0, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.02, 4, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.42 + Math.sin(elapsed * 2.2) * 0.03, 2.2, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.34, 3.0, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.65, 4, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.65, 4, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.36, 4, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.36, 4, dt);
    } else if (pose === 'rip_wardrobe') {
      // Lunging forward while violently flinging wardrobe door / curtain wide open
      const twitch = Math.sin(elapsed * 32) * 0.07;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.02, 10, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.22, 10, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 10, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, -0.18 + twitch, 14, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.12, 12, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.62, 14, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.62, 14, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.85, 14, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.85, 14, dt);
    } else if (pose === 'pounce_under_bed') {
      // Lunging straight beneath the bed frame with face aligned to camera and arms wide to grab player
      const twitch = Math.sin(elapsed * 30) * 0.06;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -1.2, 12, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.5, 12, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 10, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, -0.18 + twitch, 14, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.45, 12, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.65, 14, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.65, 14, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.28, 12, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.28, 12, dt);
    } else if (pose === 'grab_collar') {
      // Pulling backward forcefully with both arms outstretched gripping player's arm/collar
      const yank = Math.sin(elapsed * 14) * 0.06;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, Math.abs(Math.sin(elapsed * 9)) * 0.025, 8, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -0.12 + yank, 8, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, Math.sin(elapsed * 7) * 0.04, 8, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.24, 8, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.22, 8, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.52 + yank, 12, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.52 - yank, 12, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.24, 10, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.24, 10, dt);
    } else if (pose === 'look_down') {
      // Towering motionless over the fallen player, staring straight down at the floor camera
      const breath = Math.sin(elapsed * 2.6) * 0.015;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 6, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.15, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, breath, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.18, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.54, 4.5, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.42, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.42, 5, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.12, 5, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.12, 5, dt);
    } else if (pose === 'embrace') {
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 5, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 5, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.06, 4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.06, 4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.25, 4, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.25, 4, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.28, 4, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.28, 4, dt);
    } else if (pose === 'electrocuted') {
      // Violent high-voltage convulsion: stiffened arms, head jerking back, rapid micro-shakes
      const jx = Math.sin(elapsed * 64) * 0.045;
      const jz = Math.cos(elapsed * 58) * 0.045;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.04 + Math.abs(Math.sin(elapsed * 42)) * 0.05, 14, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -0.22 + jx * 2.2, 16, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, jz * 2.8, 16, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.45 + Math.sin(elapsed * 72) * 0.18, 18, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, Math.cos(elapsed * 66) * 0.28, 18, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.05 + Math.sin(elapsed * 60) * 0.22, 18, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.18 + Math.cos(elapsed * 56) * 0.22, 18, dt);
      leftArm.rotation.z = -0.68 + Math.sin(elapsed * 48) * 0.16;
      rightArm.rotation.z = 0.68 - Math.sin(elapsed * 52) * 0.16;
    } else if (pose === 'electrocuted_down') {
      // Collapsed flat on the floor, twitching lightly when blue arcs surge
      const twitch = Math.sin(elapsed * 46) * (electricArcsGroup.visible ? 0.032 : 0.004);
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.18 + Math.abs(twitch) * 0.35, 5.5, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -Math.PI * 0.48 + twitch * 1.4, 5.2, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.28 + twitch * 1.2, 5.0, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.34 + twitch * 2.2, 6, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.18, 5, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.52 + twitch * 2.5, 5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.3 + twitch * 2.5, 5, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.62, 5, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.54, 5, dt);
    } else if (pose === 'tranq_hit') {
      // Staggering, dizzy sway, hand drifting toward neck before losing balance sideways
      const sway = Math.sin(elapsed * 5.2) * 0.16;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, -0.06, 3.2, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.06, 3.0, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0.26 + sway, 3.2, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.38 + sway * 0.8, 3.2, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.28, 3.0, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.32, 3.5, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.35, 3.5, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.18, 3.5, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.24, 3.5, dt);
    } else if (pose === 'tranq_down') {
      // Slowly tipped sideways onto the floor, completely asleep for 30s
      const breath = Math.sin(elapsed * 1.45) * 0.01;
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0.2 + breath, 2.2, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, -0.08, 2.2, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, Math.PI * 0.48, 2.2, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.22, 2.4, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.2, 2.4, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.35, 2.4, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.58, 2.4, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.28, 2.4, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.18, 2.4, dt);
    } else if (pose === 'recover_stand') {
      // Slowly rising back onto her feet after stun / sleep wears off
      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, 0, 2.4, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0.04, 2.4, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, 0, 2.4, dt);
      headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.14, 2.6, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.18, 2.6, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.55, 2.6, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.55, 2.6, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.12, 2.6, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.12, 2.6, dt);
    } else {
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, 0, 6, dt);
      bodyGroup.position.y = Math.abs(Math.sin(elapsed * walkFreq)) * 0.035 * walkAmp;
      bodyGroup.rotation.z = Math.sin(elapsed * walkFreq * 0.5) * 0.035 * walkAmp;

      if (state === 'hunting' || pose === 'corrupt_rush') {
        const twitch = Math.sin(elapsed * 29) * 0.09 + Math.cos(elapsed * 17) * 0.14;
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.34 + twitch, 14, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.12, 10, dt);

        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -1.25 + Math.sin(elapsed * 9) * 0.25, 10, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.25 - Math.sin(elapsed * 9) * 0.25, 10, dt);
        leftArm.rotation.z = 0.12;
        rightArm.rotation.z = -0.12;
      } else if (state === 'suspicious') {
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.32, 4, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.05, 4, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.25 + Math.sin(elapsed * 4) * 0.15 * walkAmp, 6, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.25 - Math.sin(elapsed * 4) * 0.15 * walkAmp, 6, dt);
        leftArm.rotation.z = 0.08;
        rightArm.rotation.z = -0.08;
      } else if (state === 'soothed') {
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0.0, 4, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, -0.02, 4, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.18, 4, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.18, 4, dt);
        leftArm.rotation.z = 0.05;
        rightArm.rotation.z = -0.05;
      } else {
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, Math.sin(elapsed * 1.1) * 0.05, 4, dt);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, Math.sin(elapsed * 0.8) * 0.04, 4, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, Math.sin(elapsed * 4) * 0.18 * walkAmp, 6, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -Math.sin(elapsed * 4) * 0.18 * walkAmp, 6, dt);
        leftArm.rotation.z = 0.06;
        rightArm.rotation.z = -0.06;
      }
    }

    veilGroup.rotation.x = 0.08 + walkAmp * 0.18 + Math.sin(elapsed * 3) * 0.04;
  };

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    veilGroup,
    eyeLight,
    setHoldingKnife: (holding: boolean) => {
      knifeGroup.visible = holding;
    },
    setHoldingChildDress: (holding: boolean) => {
      childDressGroup.visible = holding;
    },
    setElectricArcs: (active: boolean, intensity: number, elapsed: number) => {
      electricArcsGroup.visible = active;
      if (!active) {
        electricGlowLight.intensity = 0;
        return;
      }
      electricGlowLight.intensity = (1.6 + Math.abs(Math.sin(elapsed * 42)) * 2.4) * intensity;
      electricArcsGroup.rotation.y = Math.sin(elapsed * 22) * 0.45;
      arcLines.forEach((item, idx) => {
        const posAttr = item.line.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < item.basePts.length; i++) {
          const bp = item.basePts[i];
          const midFade = i === 0 || i === item.basePts.length - 1 ? 0.02 : 0.11;
          const jx = Math.sin(elapsed * 58 + i * 3.1 + item.phase) * midFade;
          const jy = Math.cos(elapsed * 52 + i * 2.4 + item.phase) * (midFade * 0.5);
          const jz = Math.sin(elapsed * 64 + i * 4.3 + item.phase) * midFade;
          posAttr.setXYZ(i, bp.x + jx, bp.y + jy, bp.z + jz);
        }
        posAttr.needsUpdate = true;
        const blink = Math.sin(elapsed * (32 + idx * 7) + item.phase) > -0.35 ? 1 : 0.2;
        arcLineMats[idx].opacity = Math.min(1, intensity * blink);
      });
    },
    setEmbeddedDart: (visible: boolean) => {
      embeddedDart.visible = visible;
    },
    updateVisuals,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
