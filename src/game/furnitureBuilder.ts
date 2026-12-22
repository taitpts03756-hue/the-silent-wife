import * as THREE from 'three';

export interface FurniturePalette {
  track: <T extends { dispose: () => void }>(item: T) => T;
  mahoganyMat: THREE.Material;
  darkWoodMat: THREE.Material;
  trimWoodMat: THREE.Material;
  velvetRedMat: THREE.Material;
  velvetNavyMat: THREE.Material;
  pastelBlueMat: THREE.Material;
  fabricLinenMat: THREE.Material;
  marbleMat: THREE.Material;
  ceramicMat: THREE.Material;
  porcelainMat: THREE.Material;
  brassMat: THREE.Material;
  goldMat: THREE.Material;
  chromeMat: THREE.Material;
  metalDarkMat: THREE.Material;
  pianoBlackMat: THREE.Material;
  paperMat: THREE.Material;
  leatherMat: THREE.Material;
  brickMat: THREE.Material;
  glassClearMat: THREE.Material;
  glowSpriteMat: THREE.SpriteMaterial;
  candleFlameMat: THREE.MeshBasicMaterial;
  bookMats: THREE.Material[];
  foliageMat: THREE.Material;
  soilMat: THREE.Material;
}

export interface SharedFurnitureGeos {
  turnedLegGeo: THREE.LatheGeometry;
  cushionGeo: THREE.ExtrudeGeometry;
  pillowGeo: THREE.ExtrudeGeometry;
  gobletGeo: THREE.LatheGeometry;
  bookGeo: THREE.BoxGeometry;
  sconceBracketGeo: THREE.CylinderGeometry;
  sconceShadeGeo: THREE.ConeGeometry;
}

export function createSharedFurnitureGeos(
  track: FurniturePalette['track']
): SharedFurnitureGeos {
  // Turned baluster furniture leg (height 0.24m)
  const legPts = [
    new THREE.Vector2(0.022, 0),
    new THREE.Vector2(0.032, 0.035),
    new THREE.Vector2(0.02, 0.08),
    new THREE.Vector2(0.038, 0.14),
    new THREE.Vector2(0.026, 0.2),
    new THREE.Vector2(0.034, 0.24),
  ];
  const turnedLegGeo = track(new THREE.LatheGeometry(legPts, 12));

  // Beveled seat cushion (unit 1x1x1 scaled per seat)
  const cShape = new THREE.Shape();
  cShape.moveTo(-0.45, -0.45);
  cShape.lineTo(0.45, -0.45);
  cShape.lineTo(0.45, 0.45);
  cShape.lineTo(-0.45, 0.45);
  cShape.closePath();
  const cushionGeo = track(
    new THREE.ExtrudeGeometry(cShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
  );
  cushionGeo.center();

  // Plump throw pillow
  const pShape = new THREE.Shape();
  pShape.moveTo(-0.2, -0.18);
  pShape.lineTo(0.2, -0.18);
  pShape.lineTo(0.2, 0.18);
  pShape.lineTo(-0.2, 0.18);
  pShape.closePath();
  const pillowGeo = track(
    new THREE.ExtrudeGeometry(pShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  pillowGeo.center();

  // Crystal/brass goblet
  const gobPts = [
    new THREE.Vector2(0.035, 0),
    new THREE.Vector2(0.01, 0.012),
    new THREE.Vector2(0.008, 0.08),
    new THREE.Vector2(0.042, 0.12),
    new THREE.Vector2(0.048, 0.18),
    new THREE.Vector2(0.042, 0.18),
    new THREE.Vector2(0.036, 0.125),
    new THREE.Vector2(0.001, 0.11),
  ];
  const gobletGeo = track(new THREE.LatheGeometry(gobPts, 14));

  const bookGeo = track(new THREE.BoxGeometry(0.055, 0.25, 0.19));
  const sconceBracketGeo = track(new THREE.CylinderGeometry(0.016, 0.02, 0.18, 8));
  const sconceShadeGeo = track(new THREE.ConeGeometry(0.09, 0.12, 12, 1, true));

  return {
    turnedLegGeo,
    cushionGeo,
    pillowGeo,
    gobletGeo,
    bookGeo,
    sconceBracketGeo,
    sconceShadeGeo,
  };
}

export function buildChesterfieldSofa(
  p: FurniturePalette,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  // Carved mahogany base rail & 6 turned feet
  const apron = new THREE.Mesh(p.track(new THREE.BoxGeometry(3.32, 0.14, 1.02)), p.mahoganyMat);
  apron.position.y = 0.24;
  g.add(apron);

  for (const lx of [-1.52, 0, 1.52]) {
    for (const lz of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(geos.turnedLegGeo, p.darkWoodMat);
      leg.position.set(lx, 0.0, lz);
      g.add(leg);
    }
  }

  // Tufted lower deck
  const deck = new THREE.Mesh(p.track(new THREE.BoxGeometry(3.26, 0.12, 0.96)), p.velvetRedMat);
  deck.position.y = 0.34;
  g.add(deck);

  // 3 beveled loose seat cushions
  for (const cx of [-0.94, 0, 0.94]) {
    const seatCush = new THREE.Mesh(geos.cushionGeo, p.velvetRedMat);
    seatCush.rotation.x = Math.PI / 2;
    seatCush.scale.set(0.88, 0.84, 0.21);
    seatCush.position.set(cx, 0.47, -0.05);
    g.add(seatCush);
  }

  // Curved backrest + 3 plush tufted back cushions
  const backFrame = new THREE.Mesh(p.track(new THREE.BoxGeometry(3.36, 0.72, 0.2)), p.velvetRedMat);
  backFrame.position.set(0, 0.72, 0.42);
  const backCap = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.11, 0.11, 3.38, 12)), p.velvetRedMat);
  backCap.rotation.z = Math.PI / 2;
  backCap.position.set(0, 1.08, 0.42);
  g.add(backFrame, backCap);

  for (const cx of [-0.92, 0, 0.92]) {
    const backCush = new THREE.Mesh(geos.cushionGeo, p.velvetRedMat);
    backCush.scale.set(0.88, 0.56, 0.22);
    backCush.position.set(cx, 0.77, 0.27);
    backCush.rotation.x = -0.1;
    g.add(backCush);
  }

  // Rolled curved arms with mahogany scroll trim
  for (const side of [-1, 1]) {
    const armBase = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.24, 0.44, 1.0)), p.velvetRedMat);
    armBase.position.set(side * 1.54, 0.52, 0);
    const armRoll = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.15, 0.15, 1.02, 14)), p.velvetRedMat);
    armRoll.rotation.x = Math.PI / 2;
    armRoll.position.set(side * 1.56, 0.75, 0);
    const armMedallion = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12)), p.mahoganyMat);
    armMedallion.rotation.x = Math.PI / 2;
    armMedallion.position.set(side * 1.56, 0.75, -0.52);
    g.add(armBase, armRoll, armMedallion);
  }

  // Angled linen throw pillows
  for (const [px, rz, ry] of [
    [-1.18, 0.16, 0.28],
    [1.18, -0.16, -0.28],
  ]) {
    const p1 = new THREE.Mesh(geos.pillowGeo, p.fabricLinenMat);
    p1.position.set(px, 0.72, 0.12);
    p1.rotation.set(-0.18, ry, rz);
    g.add(p1);
  }

  return g;
}

export function buildWingbackArmchair(
  p: FurniturePalette,
  geos: SharedFurnitureGeos,
  fabricMat: THREE.Material = p.velvetRedMat
): THREE.Group {
  const g = new THREE.Group();

  const apron = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.86, 0.12, 0.84)), p.mahoganyMat);
  apron.position.y = 0.24;
  g.add(apron);

  for (const lx of [-0.36, 0.36]) {
    for (const lz of [-0.35, 0.35]) {
      const leg = new THREE.Mesh(geos.turnedLegGeo, p.darkWoodMat);
      leg.position.set(lx, 0, lz);
      g.add(leg);
    }
  }

  const seat = new THREE.Mesh(geos.cushionGeo, fabricMat);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(0.76, 0.78, 0.22);
  seat.position.set(0, 0.4, 0.04);
  g.add(seat);

  // Contoured wingback silhouette via ExtrudeGeometry
  const backProfile = new THREE.Shape();
  backProfile.moveTo(-0.38, 0.28);
  backProfile.lineTo(0.38, 0.28);
  backProfile.lineTo(0.42, 0.78);
  backProfile.quadraticCurveTo(0.36, 1.14, 0, 1.16);
  backProfile.quadraticCurveTo(-0.36, 1.14, -0.42, 0.78);
  backProfile.closePath();
  const backGeo = p.track(
    new THREE.ExtrudeGeometry(backProfile, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  const back = new THREE.Mesh(backGeo, fabricMat);
  back.position.set(0, 0, -0.42);
  back.rotation.x = -0.08;
  g.add(back);

  // Side wings + rolled arms
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.11, 0.56, 0.32)), fabricMat);
    wing.position.set(side * 0.4, 0.84, -0.22);
    wing.rotation.y = side * 0.14;
    const arm = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.085, 0.085, 0.74, 12)), fabricMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(side * 0.4, 0.56, 0.02);
    const armUnder = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.14, 0.28, 0.72)), fabricMat);
    armUnder.position.set(side * 0.39, 0.42, 0.02);
    g.add(wing, arm, armUnder);
  }

  const cushion = new THREE.Mesh(geos.pillowGeo, p.fabricLinenMat);
  cushion.position.set(0, 0.62, -0.14);
  cushion.rotation.x = -0.22;
  g.add(cushion);

  return g;
}

export function buildDiningTableSet(
  p: FurniturePalette,
  geos: SharedFurnitureGeos
): { tableGroup: THREE.Group; extraBowls: THREE.Group } {
  const g = new THREE.Group();

  // Beveled mahogany slab tabletop
  const topShape = new THREE.Shape();
  topShape.moveTo(-1.02, -2.02);
  topShape.lineTo(1.02, -2.02);
  topShape.lineTo(1.02, 2.02);
  topShape.lineTo(-1.02, 2.02);
  topShape.closePath();
  const topGeo = p.track(
    new THREE.ExtrudeGeometry(topShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  topGeo.rotateX(Math.PI / 2);
  const dtTop = new THREE.Mesh(topGeo, p.mahoganyMat);
  dtTop.position.y = 0.82;

  const apron = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.88, 0.12, 3.84)), p.darkWoodMat);
  apron.position.y = 0.71;

  // Dual carved pedestal trestle columns
  const pedPts = [
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.2, 0.08),
    new THREE.Vector2(0.09, 0.22),
    new THREE.Vector2(0.14, 0.44),
    new THREE.Vector2(0.08, 0.62),
    new THREE.Vector2(0.16, 0.72),
  ];
  const pedGeo = p.track(new THREE.LatheGeometry(pedPts, 14));
  for (const pz of [-1.25, 1.25]) {
    const ped = new THREE.Mesh(pedGeo, p.darkWoodMat);
    ped.position.set(0, 0, pz);
    const footBar = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.25, 0.07, 0.16)), p.darkWoodMat);
    footBar.position.set(0, 0.035, pz);
    g.add(ped, footBar);
  }
  const stretcher = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 10)), p.mahoganyMat);
  stretcher.rotation.x = Math.PI / 2;
  stretcher.position.set(0, 0.18, 0);

  // Velvet runner + gold tassel trim
  const runner = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.56, 0.014, 3.82)), p.velvetRedMat);
  runner.position.y = 0.835;

  // 3-branch scrolled candelabra
  const candelabra = new THREE.Group();
  candelabra.position.set(0, 0.84, 0);
  const cStem = new THREE.Mesh(p.track(new THREE.LatheGeometry([
    new THREE.Vector2(0.12, 0),
    new THREE.Vector2(0.04, 0.08),
    new THREE.Vector2(0.024, 0.24),
    new THREE.Vector2(0.045, 0.34),
  ], 14)), p.brassMat);
  candelabra.add(cStem);
  const cArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -0.22),
    new THREE.Vector3(0, 0.2, -0.1),
    new THREE.Vector3(0, 0.24, 0),
    new THREE.Vector3(0, 0.2, 0.1),
    new THREE.Vector3(0, 0.28, 0.22),
  ]);
  const cArms = new THREE.Mesh(p.track(new THREE.TubeGeometry(cArmCurve, 18, 0.014, 8, false)), p.brassMat);
  candelabra.add(cArms);
  for (const cz of [-0.22, 0, 0.22]) {
    const baseY = cz === 0 ? 0.34 : 0.28;
    const cup = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.036, 0.02, 0.03, 10)), p.brassMat);
    cup.position.set(0, baseY + 0.015, cz);
    const wax = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.018, 0.02, 0.14, 8)), p.porcelainMat);
    wax.position.set(0, baseY + 0.095, cz);
    const flame = new THREE.Mesh(p.track(new THREE.ConeGeometry(0.013, 0.042, 6)), p.candleFlameMat);
    flame.position.set(0, baseY + 0.185, cz);
    const cGlow = new THREE.Sprite(p.glowSpriteMat);
    cGlow.position.set(0, baseY + 0.185, cz);
    cGlow.scale.set(0.24, 0.24, 1);
    candelabra.add(cup, wax, flame, cGlow);
  }

  g.add(dtTop, apron, stretcher, runner, candelabra);

  const addPlaceSetting = (px: number, pz: number) => {
    const sg = new THREE.Group();
    const charger = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.18, 0.16, 0.015, 18)), p.brassMat);
    const plate = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.145, 0.11, 0.022, 18)), p.porcelainMat);
    plate.position.y = 0.012;
    const bowl = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.075, 0.045, 0.055, 14)), p.porcelainMat);
    bowl.position.set(0.22, 0.028, 0.06);
    const gob = new THREE.Mesh(geos.gobletGeo, p.glassClearMat);
    gob.position.set(0.18, 0.008, -0.14);
    const chop1 = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.005, 0.004, 0.24, 6)), p.darkWoodMat);
    chop1.rotation.x = Math.PI / 2;
    chop1.position.set(0.22, 0.014, -0.02);
    const chop2 = chop1.clone();
    chop2.position.x = 0.25;
    sg.add(charger, plate, bowl, gob, chop1, chop2);
    sg.position.set(px, 0.84, pz);
    return sg;
  };
  g.add(addPlaceSetting(-0.62, -1.0));
  g.add(addPlaceSetting(0.62, 1.0));

  const extraBowls = new THREE.Group();
  extraBowls.add(addPlaceSetting(-0.62, 1.0));
  extraBowls.visible = false;
  g.add(extraBowls);

  return { tableGroup: g, extraBowls };
}

export function buildSpindleDiningChair(
  p: FurniturePalette,
  geos: SharedFurnitureGeos
): THREE.Group {
  const ch = new THREE.Group();
  for (const lx of [-0.21, 0.21]) {
    for (const lz of [-0.21, 0.21]) {
      const leg = new THREE.Mesh(geos.turnedLegGeo, p.darkWoodMat);
      leg.scale.set(0.85, 1.9, 0.85);
      leg.position.set(lx, 0, lz);
      ch.add(leg);
    }
  }
  const seatFrame = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.52, 0.055, 0.52)), p.mahoganyMat);
  seatFrame.position.y = 0.47;
  const cushion = new THREE.Mesh(geos.cushionGeo, p.velvetRedMat);
  cushion.rotation.x = Math.PI / 2;
  cushion.scale.set(0.46, 0.46, 0.075);
  cushion.position.set(0, 0.52, 0.01);

  // Backrest stiles + 5 vertical spindles + curved crest rail
  for (const sz of [-0.22, 0.22]) {
    const stile = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.022, 0.026, 0.66, 8)), p.mahoganyMat);
    stile.position.set(-0.23, 0.81, sz);
    stile.rotation.z = 0.06;
    ch.add(stile);
  }
  for (let sz = -0.14; sz <= 0.141; sz += 0.07) {
    const spindle = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.011, 0.011, 0.56, 6)), p.darkWoodMat);
    spindle.position.set(-0.23, 0.78, sz);
    spindle.rotation.z = 0.06;
    ch.add(spindle);
  }
  const crest = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.06, 0.11, 0.54)), p.mahoganyMat);
  crest.position.set(-0.25, 1.12, 0);
  crest.rotation.z = 0.06;

  ch.add(seatFrame, cushion, crest);
  return ch;
}

export function buildDetailedBed(
  p: FurniturePalette,
  geos: SharedFurnitureGeos,
  isMaster: boolean
): THREE.Group {
  const g = new THREE.Group();
  const w = isMaster ? 2.74 : 1.54;
  const d = isMaster ? 3.14 : 2.34;
  const coverMat = isMaster ? p.velvetRedMat : p.pastelBlueMat;

  // Molded wooden frame + 4 corner posts (raised clearance so under-bed sightline is clear)
  const rail = new THREE.Mesh(p.track(new THREE.BoxGeometry(w, 0.18, d)), p.mahoganyMat);
  rail.position.y = 0.56;
  g.add(rail);

  const postH = isMaster ? 2.55 : 1.02;
  for (const px of [-w / 2 + 0.08, w / 2 - 0.08]) {
    for (const pz of [-d / 2 + 0.08, d / 2 - 0.08]) {
      const foot = new THREE.Mesh(geos.turnedLegGeo, p.darkWoodMat);
      foot.scale.set(1.2, 2.0, 1.2);
      foot.position.set(px, 0, pz);
      const post = new THREE.Mesh(
        p.track(new THREE.CylinderGeometry(0.048, 0.056, postH, 10)),
        p.mahoganyMat
      );
      post.position.set(px, postH / 2 + 0.27, pz);
      const finial = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.07, 10, 10)), p.brassMat);
      finial.position.set(px, postH + 0.3, pz);
      g.add(foot, post, finial);
    }
  }

  // Carved arch headboard
  const hbShape = new THREE.Shape();
  hbShape.moveTo(-w / 2, 0.48);
  hbShape.lineTo(w / 2, 0.48);
  hbShape.lineTo(w / 2, 1.44);
  hbShape.quadraticCurveTo(0, 1.84, -w / 2, 1.44);
  hbShape.closePath();
  const hbGeo = p.track(
    new THREE.ExtrudeGeometry(hbShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );
  const headboard = new THREE.Mesh(hbGeo, p.mahoganyMat);
  if (isMaster) {
    headboard.position.set(0, 0, d / 2 - 0.12);
  } else {
    headboard.rotation.y = Math.PI / 2;
    headboard.scale.set(0.84, 0.85, 1);
    headboard.position.set(-w / 2, 0, 0);
  }
  g.add(headboard);

  // Plush beveled mattress + folded blanket throw
  const mattress = new THREE.Mesh(geos.cushionGeo, p.porcelainMat);
  mattress.rotation.x = Math.PI / 2;
  mattress.scale.set(w - 0.12, d - 0.16, 0.36);
  mattress.position.y = 0.74;

  const duvet = new THREE.Mesh(geos.cushionGeo, coverMat);
  duvet.rotation.x = Math.PI / 2;
  duvet.scale.set(w - 0.05, d * 0.64, 0.16);
  duvet.position.set(0, 0.88, isMaster ? -d * 0.16 : 0.28);

  const footThrow = new THREE.Mesh(geos.cushionGeo, p.fabricLinenMat);
  footThrow.rotation.x = Math.PI / 2;
  footThrow.scale.set(w - 0.02, d * 0.24, 0.09);
  footThrow.position.set(0, 0.95, isMaster ? -d * 0.33 : d * 0.26);

  g.add(mattress, duvet, footThrow);

  if (isMaster) {
    for (const px of [-0.58, 0.58]) {
      const pMain = new THREE.Mesh(geos.pillowGeo, p.porcelainMat);
      pMain.scale.set(1.9, 1.35, 1.4);
      pMain.position.set(px, 1.02, 1.06);
      pMain.rotation.x = -0.35;
      const pFront = new THREE.Mesh(geos.pillowGeo, p.velvetRedMat);
      pFront.scale.set(1.3, 1.1, 1.2);
      pFront.position.set(px, 1.01, 0.82);
      pFront.rotation.x = -0.45;
      g.add(pMain, pFront);
    }
  } else {
    const pKid = new THREE.Mesh(geos.pillowGeo, p.porcelainMat);
    pKid.scale.set(1.5, 1.3, 1.2);
    pKid.rotation.set(-0.3, Math.PI / 2, 0);
    pKid.position.set(-0.42, 0.98, -0.72);
    g.add(pKid);
  }

  return g;
}

export function buildBookcaseWithBooks(
  p: FurniturePalette,
  geos: SharedFurnitureGeos
): THREE.Group {
  const bc = new THREE.Group();

  // Back panel + side stiles + crown cornice + plinth
  const back = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.76, 2.48, 0.05)), p.darkWoodMat);
  back.position.set(0, 1.24, -0.2);
  const sideL = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.08, 2.48, 0.46)), p.mahoganyMat);
  sideL.position.set(-0.86, 1.24, 0);
  const sideR = sideL.clone();
  sideR.position.x = 0.86;
  const plinth = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.86, 0.14, 0.52)), p.darkWoodMat);
  plinth.position.set(0, 0.07, 0.01);
  const cornice = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.92, 0.14, 0.56)), p.mahoganyMat);
  cornice.position.set(0, 2.52, 0.02);
  bc.add(back, sideL, sideR, plinth, cornice);

  const shelfYs = [0.22, 0.76, 1.3, 1.84, 2.38];
  for (let si = 0; si < shelfYs.length; si++) {
    const sy = shelfYs[si];
    const shelf = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.66, 0.045, 0.44)), p.mahoganyMat);
    shelf.position.set(0, sy, 0.01);
    bc.add(shelf);

    if (si < 4) {
      let bx = -0.74;
      let bi = 0;
      while (bx < 0.68) {
        if ((si + bi) % 7 === 4) {
          bx += 0.16; // natural gap
          bi++;
          continue;
        }
        const hScale = 0.85 + ((si * 5 + bi * 3) % 5) * 0.08;
        const thick = 0.75 + ((bi * 2) % 3) * 0.2;
        const book = new THREE.Mesh(geos.bookGeo, p.bookMats[(si + bi) % p.bookMats.length]);
        book.scale.set(thick, hScale, 0.9 + ((bi % 2) * 0.1));
        book.position.set(bx, sy + 0.022 + 0.125 * hScale, 0.04);
        if ((si + bi) % 9 === 0 && bx < 0.55) {
          book.rotation.z = -0.14;
        }
        bc.add(book);
        bx += 0.068 * thick + 0.012;
        bi++;
      }
    }
  }
  return bc;
}

export function buildWardrobeCabinets(
  p: FurniturePalette,
  louverStyle = false
): { group: THREE.Group; doorMesh: THREE.Object3D } {
  const wb = new THREE.Group();
  const baseMat = louverStyle ? p.mahoganyMat : p.darkWoodMat;
  const trimMat = louverStyle ? p.darkWoodMat : p.trimWoodMat;

  const back = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.44, 2.28, 0.07)), baseMat);
  back.position.set(0, 1.24, -0.4);
  const sideL = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.08, 2.28, 0.88)), baseMat);
  sideL.position.set(-0.68, 1.24, 0);
  const sideR = sideL.clone();
  sideR.position.x = 0.68;
  const bottom = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.46, 0.12, 0.92)), trimMat);
  bottom.position.set(0, 0.12, 0);
  const cornice = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.58, 0.14, 0.98)), p.mahoganyMat);
  cornice.position.set(0, 2.4, 0.02);

  // Interior clothes rod + hanging garments
  const rod = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.015, 0.015, 1.26, 8)), p.brassMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 2.02, -0.05);
  const garmentL = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.12, 0.18, 0.96, 10)), p.velvetNavyMat);
  garmentL.position.set(-0.28, 1.5, -0.05);
  const garmentR = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.11, 0.16, 0.88, 10)), p.fabricLinenMat);
  garmentR.position.set(0.06, 1.54, -0.05);

  // Left closed Shaker door
  const doorL = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.62, 2.08, 0.05)), trimMat);
  doorL.position.set(-0.32, 1.22, 0.44);
  const panelL = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.44, 1.76, 0.07)), p.mahoganyMat);
  panelL.position.set(-0.32, 1.22, 0.44);
  const knobL = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.032, 8, 8)), p.brassMat);
  knobL.position.set(-0.08, 1.22, 0.49);

  // Right hinged ajar door (rotates cleanly around right frame edge)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.65, 1.22, 0.44);
  doorPivot.rotation.y = 0.32;
  const doorR = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.62, 2.08, 0.05)), trimMat);
  doorR.position.set(-0.31, 0, 0);
  const panelR = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.44, 1.76, 0.068)), p.mahoganyMat);
  panelR.position.set(-0.31, 0, 0);
  const knobR = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.032, 8, 8)), p.brassMat);
  knobR.position.set(-0.54, 0, 0.045);
  doorPivot.add(doorR, panelR, knobR);

  wb.add(back, sideL, sideR, bottom, cornice, rod, garmentL, garmentR, doorL, panelL, knobL, doorPivot);
  return { group: wb, doorMesh: doorPivot };
}

export function buildGrandfatherClock(
  p: FurniturePalette,
  clockTex: THREE.Texture
): {
  group: THREE.Group;
  caseMesh: THREE.Mesh;
  hourPivot: THREE.Group;
  minPivot: THREE.Group;
  pendulum: THREE.Group;
  drawer: THREE.Mesh;
} {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.92, 0.24, 0.5)), p.darkWoodMat);
  plinth.position.y = 0.12;
  const waist = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.76, 1.48, 0.42)), p.mahoganyMat);
  waist.position.y = 0.98;
  const hood = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.88, 0.68, 0.48)), p.mahoganyMat);
  hood.position.y = 2.04;
  const pediment = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.46, 0.46, 0.5, 16, 1, false, 0, Math.PI)), p.darkWoodMat);
  pediment.rotation.z = Math.PI / 2;
  pediment.rotation.y = Math.PI / 2;
  pediment.position.y = 2.38;
  const finial = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.06, 10, 10)), p.brassMat);
  finial.position.set(0, 2.7, 0);

  const glassFrame = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.5, 0.92, 0.04)), p.darkWoodMat);
  glassFrame.position.set(0, 1.12, 0.22);
  const bezel = new THREE.Mesh(p.track(new THREE.TorusGeometry(0.32, 0.025, 8, 24)), p.brassMat);
  bezel.position.set(0, 2.02, 0.25);
  const face = new THREE.Mesh(
    p.track(new THREE.CircleGeometry(0.31, 24)),
    p.track(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35 }))
  );
  face.position.set(0, 2.02, 0.252);

  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, 2.02, 0.268);
  const hourHand = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.03, 0.17, 0.012)), p.metalDarkMat);
  hourHand.position.y = 0.075;
  hourPivot.add(hourHand);
  hourPivot.rotation.z = -1.6;

  const minPivot = new THREE.Group();
  minPivot.position.set(0, 2.02, 0.278);
  const minHand = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.02, 0.24, 0.012)), p.metalDarkMat);
  minHand.position.y = 0.105;
  minPivot.add(minHand);
  minPivot.rotation.z = 1.1;

  const pendulum = new THREE.Group();
  pendulum.position.set(0, 1.54, 0.23);
  const pRod = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.01, 0.01, 0.68, 8)), p.goldMat);
  pRod.position.y = -0.34;
  const pBob = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16)), p.goldMat);
  pBob.rotation.x = Math.PI / 2;
  pBob.position.y = -0.68;
  pendulum.add(pRod, pBob);

  const clockDrawer = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.56, 0.14, 0.36)), p.darkWoodMat);
  clockDrawer.position.set(0, 0.48, 0.04);

  g.add(plinth, waist, hood, pediment, finial, glassFrame, bezel, face, hourPivot, minPivot, pendulum, clockDrawer);
  return { group: g, caseMesh: waist, hourPivot, minPivot, pendulum, drawer: clockDrawer };
}

export function buildGrandPiano(
  p: FurniturePalette,
  paperMat: THREE.Material
): { group: THREE.Group; bodyMesh: THREE.Mesh } {
  const g = new THREE.Group();

  // Upright/Parlor lacquered piano with curved cheeks, music rack, pedals & black+white keyboard!
  const lower = new THREE.Mesh(p.track(new THREE.BoxGeometry(2.24, 0.72, 0.72)), p.pianoBlackMat);
  lower.position.set(0, 0.36, -0.1);
  const upper = new THREE.Mesh(p.track(new THREE.BoxGeometry(2.24, 0.64, 0.56)), p.pianoBlackMat);
  upper.position.set(0, 1.04, -0.18);
  const lid = new THREE.Mesh(p.track(new THREE.BoxGeometry(2.28, 0.045, 0.6)), p.pianoBlackMat);
  lid.position.set(0, 1.4, -0.16);
  lid.rotation.x = -0.18;

  const keyBed = new THREE.Mesh(p.track(new THREE.BoxGeometry(2.22, 0.08, 0.42)), p.pianoBlackMat);
  keyBed.position.set(0, 0.74, 0.24);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.045, 0.032, 0.7, 10)), p.pianoBlackMat);
    leg.position.set(side * 0.96, 0.35, 0.38);
    const cheek = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.09, 0.22, 0.38)), p.pianoBlackMat);
    cheek.position.set(side * 1.06, 0.82, 0.22);
    g.add(leg, cheek);
  }

  // White keys + individual black sharp keys
  const whiteBed = new THREE.Mesh(p.track(new THREE.BoxGeometry(1.94, 0.035, 0.28)), p.porcelainMat);
  whiteBed.position.set(0, 0.79, 0.27);
  g.add(whiteBed);
  const blackKeyGeo = p.track(new THREE.BoxGeometry(0.022, 0.026, 0.16));
  const pattern = [0, 1, 3, 4, 5];
  for (let oct = 0; oct < 5; oct++) {
    for (const k of pattern) {
      const x = -0.88 + (oct * 7 + k) * 0.052;
      if (x > 0.88) continue;
      const bk = new THREE.Mesh(blackKeyGeo, p.metalDarkMat);
      bk.position.set(x, 0.815, 0.21);
      g.add(bk);
    }
  }

  // Brass pedal assembly (3 pedals)
  for (const px of [-0.12, 0, 0.12]) {
    const ped = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.045, 0.025, 0.14)), p.brassMat);
    ped.position.set(px, 0.04, 0.26);
    g.add(ped);
  }

  // Open music sheet on rack
  const musicDesk = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.9, 0.28, 0.02)), p.mahoganyMat);
  musicDesk.position.set(0, 1.08, 0.1);
  musicDesk.rotation.x = -0.18;
  const sheet = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.46, 0.26, 0.012)), paperMat);
  sheet.position.set(0, 1.1, 0.12);
  sheet.rotation.x = -0.18;

  // Tufted velvet piano bench
  const benchTop = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.92, 0.08, 0.44)), p.velvetRedMat);
  benchTop.position.set(0, 0.5, 0.98);
  const benchFrame = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.9, 0.06, 0.42)), p.pianoBlackMat);
  benchFrame.position.set(0, 0.44, 0.98);
  for (const [bx, bz] of [[-0.4, 0.8], [0.4, 0.8], [-0.4, 1.16], [0.4, 1.16]]) {
    const bLeg = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 8)), p.pianoBlackMat);
    bLeg.position.set(bx, 0.22, bz);
    g.add(bLeg);
  }

  g.add(lower, upper, lid, keyBed, musicDesk, sheet, benchTop, benchFrame);
  return { group: g, bodyMesh: lower };
}

export function buildGramophoneAndCello(p: FurniturePalette): { gramophone: THREE.Group; cello: THREE.Group } {
  // Gramophone on carved wooden box
  const gramophone = new THREE.Group();
  const baseBox = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.46, 0.22, 0.46)), p.mahoganyMat);
  baseBox.position.y = 0.11;
  const platter = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 20)), p.pianoBlackMat);
  platter.position.y = 0.23;
  const spindle = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8)), p.brassMat);
  spindle.position.y = 0.25;
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.24, -0.14),
    new THREE.Vector3(-0.16, 0.36, -0.16),
    new THREE.Vector3(-0.08, 0.42, -0.08),
  ]);
  const bracket = new THREE.Mesh(p.track(new THREE.TubeGeometry(armCurve, 12, 0.018, 8, false)), p.brassMat);
  const hornPts = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.035, 0.14),
    new THREE.Vector2(0.08, 0.26),
    new THREE.Vector2(0.24, 0.4),
  ];
  const horn = new THREE.Mesh(p.track(new THREE.LatheGeometry(hornPts, 18)), p.goldMat);
  horn.position.set(-0.08, 0.42, -0.08);
  horn.rotation.set(0.85, 0.5, 0);
  gramophone.add(baseBox, platter, spindle, bracket, horn);

  // Sculpted Cello on Stand
  const cello = new THREE.Group();
  const cShape = new THREE.Shape();
  cShape.moveTo(0, -0.45);
  cShape.bezierCurveTo(0.28, -0.45, 0.32, -0.18, 0.14, -0.04);
  cShape.bezierCurveTo(0.24, 0.12, 0.22, 0.38, 0, 0.38);
  cShape.bezierCurveTo(-0.22, 0.38, -0.24, 0.12, -0.14, -0.04);
  cShape.bezierCurveTo(-0.32, -0.18, -0.28, -0.45, 0, -0.45);
  const cGeo = p.track(
    new THREE.ExtrudeGeometry(cShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 })
  );
  cGeo.center();
  const cBody = new THREE.Mesh(cGeo, p.mahoganyMat);
  cBody.position.y = 0.72;
  const cNeck = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.045, 0.52, 0.035)), p.darkWoodMat);
  cNeck.position.set(0, 1.32, 0.03);
  const cPeg = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.01, 0.014, 0.34, 8)), p.chromeMat);
  cPeg.position.set(0, 0.17, 0);
  const standBase = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.04, 0.24, 0.08, 12)), p.metalDarkMat);
  standBase.position.y = 0.04;
  cello.add(cBody, cNeck, cPeg, standBase);
  cello.rotation.z = 0.12;

  return { gramophone, cello };
}

export function buildBathroomSuite(
  p: FurniturePalette,
  mirrorMat: THREE.Material
): {
  tub: THREE.Group;
  toilet: THREE.Group;
  vanity: THREE.Group;
  faucetMesh: THREE.Mesh;
  mirrorPlane: THREE.Mesh;
} {
  // Oval sculpted freestanding bathtub via scaled LatheGeometry
  const tub = new THREE.Group();
  const tubPts = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.42, 0.08),
    new THREE.Vector2(0.52, 0.28),
    new THREE.Vector2(0.56, 0.62),
    new THREE.Vector2(0.62, 0.66),
    new THREE.Vector2(0.52, 0.66),
    new THREE.Vector2(0.44, 0.24),
    new THREE.Vector2(0.0, 0.18),
  ];
  const tubBowl = new THREE.Mesh(p.track(new THREE.LatheGeometry(tubPts, 24)), p.porcelainMat);
  tubBowl.scale.set(1.0, 1.0, 1.88);
  tub.add(tubBowl);
  for (const [fx, fz] of [[-0.4, -0.78], [0.4, -0.78], [-0.4, 0.78], [0.4, 0.78]]) {
    const claw = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.075, 10, 10)), p.brassMat);
    claw.position.set(fx, 0.07, fz);
    tub.add(claw);
  }
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.64, -1.04),
    new THREE.Vector3(0, 0.88, -1.04),
    new THREE.Vector3(0, 0.92, -0.84),
    new THREE.Vector3(0, 0.82, -0.8),
  ]);
  const spout = new THREE.Mesh(p.track(new THREE.TubeGeometry(neckCurve, 14, 0.022, 8, false)), p.chromeMat);
  tub.add(spout);

  // Two-piece sculpted porcelain toilet
  const toilet = new THREE.Group();
  const bowlPts = [
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.12, 0.18),
    new THREE.Vector2(0.24, 0.36),
    new THREE.Vector2(0.25, 0.43),
    new THREE.Vector2(0.18, 0.43),
    new THREE.Vector2(0.12, 0.26),
    new THREE.Vector2(0.0, 0.22),
  ];
  const tBowl = new THREE.Mesh(p.track(new THREE.LatheGeometry(bowlPts, 18)), p.porcelainMat);
  tBowl.scale.set(0.95, 1, 1.18);
  const tSeat = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.22, 0.23, 0.035, 16)), p.porcelainMat);
  tSeat.scale.set(0.94, 1, 1.14);
  tSeat.position.set(0, 0.44, 0.02);
  const tTank = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.46, 0.48, 0.22)), p.porcelainMat);
  tTank.position.set(0, 0.66, -0.22);
  const tLever = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.07, 0.025, 0.03)), p.chromeMat);
  tLever.position.set(-0.2, 0.82, -0.1);
  toilet.add(tBowl, tSeat, tTank, tLever);

  // Marble Vanity with recessed basin, gooseneck chrome faucet & framed mirror
  const vanity = new THREE.Group();
  const cabBody = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.92, 0.86, 1.96)), p.darkWoodMat);
  cabBody.position.y = 0.43;
  const marbleTop = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.98, 0.06, 2.04)), p.marbleMat);
  marbleTop.position.y = 0.89;
  // Solid marble backsplash closing the gap between countertop and mirror frame
  const backsplash = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.07, 0.34, 2.04)), p.marbleMat);
  backsplash.position.set(0.455, 1.09, 0);
  const backTrim = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.05, 0.04, 2.06)), p.brassMat);
  backTrim.position.set(0.465, 1.26, 0);
  for (const dz of [-0.52, 0.52]) {
    const doorPanel = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.04, 0.68, 0.78)), p.mahoganyMat);
    doorPanel.position.set(-0.46, 0.43, dz);
    const knob = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.024, 8, 8)), p.brassMat);
    knob.position.set(-0.49, 0.64, dz + (dz < 0 ? 0.28 : -0.28));
    vanity.add(doorPanel, knob);
  }
  const basin = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.28, 0.22, 0.14, 18)), p.porcelainMat);
  basin.scale.set(0.85, 1, 1.15);
  basin.position.set(-0.08, 0.94, 0);
  const basinInner = new THREE.Mesh(
    p.track(new THREE.CylinderGeometry(0.22, 0.18, 0.025, 16)),
    p.track(new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.32, metalness: 0.15 }))
  );
  basinInner.scale.set(0.85, 1, 1.15);
  basinInner.position.set(-0.08, 1.005, 0);
  const drainRing = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.032, 0.032, 0.015, 10)), p.chromeMat);
  drainRing.position.set(-0.08, 1.015, 0);
  const fCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.25, 0.92, 0),
    new THREE.Vector3(0.25, 1.15, 0),
    new THREE.Vector3(0.1, 1.24, 0),
    new THREE.Vector3(-0.02, 1.13, 0),
  ]);
  const faucetMesh = new THREE.Mesh(p.track(new THREE.TubeGeometry(fCurve, 14, 0.018, 8, false)), p.chromeMat);

  // Flush wall-mounted mirror resting directly above the marble backsplash
  const mirrorBack = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.03, 1.38, 1.6)), p.darkWoodMat);
  mirrorBack.position.set(0.475, 1.91, 0);
  const mirrorFrame = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.08, 1.32, 1.54)), p.brassMat);
  mirrorFrame.position.set(0.44, 1.91, 0);
  const mirrorPlane = new THREE.Mesh(p.track(new THREE.PlaneGeometry(1.36, 1.14)), mirrorMat);
  mirrorPlane.position.set(0.395, 1.91, 0);
  mirrorPlane.rotation.y = -Math.PI / 2;

  // Flanking warm brass vanity wall sconces
  const sconceGlowMat = p.track(new THREE.MeshBasicMaterial({ color: 0xffe4b3 }));
  for (const sz of [-0.9, 0.9]) {
    const sPlate = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10)), p.brassMat);
    sPlate.rotation.z = Math.PI / 2;
    sPlate.position.set(0.46, 1.88, sz);
    const sArm = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.12, 0.028, 0.028)), p.brassMat);
    sArm.position.set(0.4, 1.88, sz);
    const sGlobe = new THREE.Mesh(p.track(new THREE.SphereGeometry(0.068, 10, 8)), sconceGlowMat);
    sGlobe.position.set(0.35, 1.95, sz);
    vanity.add(sPlate, sArm, sGlobe);
  }

  vanity.add(
    cabBody,
    marbleTop,
    backsplash,
    backTrim,
    basin,
    basinInner,
    drainRing,
    faucetMesh,
    mirrorBack,
    mirrorFrame,
    mirrorPlane
  );
  return { tub, toilet, vanity, faucetMesh, mirrorPlane };
}

export function buildBotanicalPlant(p: FurniturePalette): THREE.Group {
  const g = new THREE.Group();
  const potPts = [
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.24, 0.22),
    new THREE.Vector2(0.28, 0.42),
    new THREE.Vector2(0.3, 0.46),
    new THREE.Vector2(0.25, 0.46),
    new THREE.Vector2(0.22, 0.36),
  ];
  const pot = new THREE.Mesh(p.track(new THREE.LatheGeometry(potPts, 16)), p.ceramicMat);
  const soil = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 12)), p.soilMat);
  soil.position.y = 0.38;
  g.add(pot, soil);

  // 10 gracefully arching botanical leaves via ExtrudeGeometry
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.12, 0.22, 0.04, 0.56);
  leafShape.lineTo(0, 0.64);
  leafShape.lineTo(-0.04, 0.56);
  leafShape.quadraticCurveTo(-0.12, 0.22, 0, 0);
  const leafGeo = p.track(
    new THREE.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: false })
  );
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const leaf = new THREE.Mesh(leafGeo, p.foliageMat);
    leaf.position.set(Math.cos(a) * 0.06, 0.4, Math.sin(a) * 0.06);
    leaf.rotation.y = -a + Math.PI / 2;
    leaf.rotation.x = 0.35 + (i % 3) * 0.24;
    leaf.scale.setScalar(0.82 + (i % 2) * 0.26);
    g.add(leaf);
  }
  return g;
}

export function buildRockingHorse(p: FurniturePalette): THREE.Group {
  const g = new THREE.Group();
  const hShape = new THREE.Shape();
  hShape.moveTo(-0.34, 0.22);
  hShape.lineTo(-0.24, 0.48);
  hShape.lineTo(0.16, 0.5);
  hShape.lineTo(0.32, 0.78);
  hShape.lineTo(0.46, 0.68);
  hShape.lineTo(0.3, 0.54);
  hShape.lineTo(0.28, 0.22);
  hShape.lineTo(0.18, 0.22);
  hShape.lineTo(0.18, 0.42);
  hShape.lineTo(-0.18, 0.42);
  hShape.lineTo(-0.22, 0.22);
  hShape.closePath();

  const body = new THREE.Mesh(
    p.track(
      new THREE.ExtrudeGeometry(hShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 })
    ),
    p.mahoganyMat
  );
  body.position.z = -0.07;
  g.add(body);

  for (const rz of [-0.14, 0.14]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.48, 0.14, rz),
      new THREE.Vector3(-0.2, 0.04, rz),
      new THREE.Vector3(0, 0.02, rz),
      new THREE.Vector3(0.2, 0.04, rz),
      new THREE.Vector3(0.48, 0.14, rz),
    ]);
    const rail = new THREE.Mesh(p.track(new THREE.TubeGeometry(curve, 16, 0.024, 8, false)), p.darkWoodMat);
    g.add(rail);
  }
  const saddle = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.22, 0.05, 0.18)), p.velvetRedMat);
  saddle.position.set(-0.02, 0.52, 0);
  g.add(saddle);
  return g;
}

export function buildFramedPainting(
  p: FurniturePalette,
  tex: THREE.Texture,
  w = 1.1,
  h = 1.4
): THREE.Group {
  const g = new THREE.Group();
  const frameOuter = new THREE.Mesh(p.track(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06)), p.brassMat);
  const canvas = new THREE.Mesh(
    p.track(new THREE.PlaneGeometry(w, h)),
    p.track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48, metalness: 0.05 }))
  );
  canvas.position.z = 0.036;
  g.add(frameOuter, canvas);
  return g;
}

export function buildWallSconce(
  p: FurniturePalette,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(p.track(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 12)), p.brassMat);
  plate.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(geos.sconceBracketGeo, p.brassMat);
  arm.position.set(0, -0.02, 0.1);
  arm.rotation.x = Math.PI / 3;
  const shade = new THREE.Mesh(geos.sconceShadeGeo, p.paperMat);
  shade.position.set(0, 0.09, 0.16);
  const bulb = new THREE.Sprite(p.glowSpriteMat);
  bulb.position.set(0, 0.09, 0.16);
  bulb.scale.set(0.32, 0.32, 1);
  g.add(plate, arm, shade, bulb);
  return g;
}

export function buildLeatherSuitcase(p: FurniturePalette, isRed = false): THREE.Group {
  const g = new THREE.Group();
  const mat = isRed ? p.velvetRedMat : p.leatherMat;
  const w = isRed ? 0.68 : 0.9;
  const h = isRed ? 0.3 : 0.38;
  const d = isRed ? 0.48 : 0.56;
  const body = new THREE.Mesh(p.track(new THREE.BoxGeometry(w, h, d)), mat);
  body.position.y = h / 2;
  g.add(body);
  for (const sx of [-w * 0.28, w * 0.28]) {
    const strap = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.055, h + 0.02, d + 0.02)), p.darkWoodMat);
    strap.position.set(sx, h / 2, 0);
    const buckle = new THREE.Mesh(p.track(new THREE.BoxGeometry(0.07, 0.04, 0.03)), p.brassMat);
    buckle.position.set(sx, h * 0.72, d / 2 + 0.015);
    g.add(strap, buckle);
  }
  const handle = new THREE.Mesh(p.track(new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI)), p.darkWoodMat);
  handle.position.set(0, h * 0.6, d / 2 + 0.01);
  handle.rotation.x = Math.PI / 2;
  g.add(handle);
  return g;
}

export function buildDrapedAtticChair(p: FurniturePalette): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.46, 0),
    new THREE.Vector2(0.44, 0.44),
    new THREE.Vector2(0.38, 0.52),
    new THREE.Vector2(0.34, 1.08),
    new THREE.Vector2(0.18, 1.15),
    new THREE.Vector2(0.0, 1.16),
  ];
  const cloth = new THREE.Mesh(p.track(new THREE.LatheGeometry(pts, 14)), p.fabricLinenMat);
  cloth.scale.set(1.0, 1.0, 0.92);
  g.add(cloth);
  return g;
}
