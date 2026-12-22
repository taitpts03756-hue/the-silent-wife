import * as THREE from 'three';
import {
  findNearestWaypoint,
  findWaypointPath,
  FLOOR_2_Y,
  getFloorIndexFromY,
  getRoomAt,
  getSurfaceYAt,
  hasLineOfSight,
  isOnStair1Zone,
  isOnStair2Zone,
  resolveCircleAABBs,
  WAYPOINTS,
  Waypoint,
} from './houseLayout';
import { AABB, EndingStage, RoomId, WifeState } from './types';

export interface WifeAIEvents {
  onStateChange?: (next: WifeState, prev: WifeState) => void;
  onDialogue?: (line: string) => void;
  onCatchPlayer?: () => void;
  onCatchInHiding?: () => void;
  onHidingThreat?: (threat: boolean) => void;
  onOpenDoorNear?: (x: number, y: number, z: number) => void;
}

const ALL_PATROL_ROOMS: RoomId[] = [
  'living',
  'library',
  'hallway',
  'kitchen',
  'pantry',
  'dining',
  'bathroom',
  'laundry',
  'landing',
  'bedroom',
  'dressing',
  'master_bath',
  'kids',
  'study',
  'music',
  'attic',
];

const ALERT_PATROL_ROOMS: RoomId[] = [
  'hallway',
  'living',
  'library',
  'kitchen',
  'dining',
  'bathroom',
  'laundry',
  'landing',
  'bedroom',
  'dressing',
  'master_bath',
  'kids',
  'study',
  'music',
];

const CALM_LINES = [
  'Anh dậy rồi à... Đừng chạy trong nhà nhé, em vừa dọn dẹp xong.',
  'Chiếc váy cưới này... anh vẫn thấy nó đẹp như ngày đầu chứ?',
  'Đừng làm vỡ chiếc bình gốm ở phòng khách, kỷ niệm của chúng ta đấy...',
  'Trời khuya rồi, đừng soi đèn vào mắt em như thế...',
];

const SUSPICIOUS_LINES = [
  'Có tiếng động gì vậy? Anh đang giấu em chuyện gì sao?',
  'Đừng có lén lút sau lưng em... Em nghe thấy hết đấy.',
  'Ai vừa ở trong phòng này vậy...?',
  'Anh lại đụng vào đồ đạc của em phải không?',
];

const HUNT_LINES = [
  'KHÔNG ĐƯỢC CHẠY! ĐỨNG LẠI CHO EM!',
  'ANH PHẢN BỘI LỜI THỀ RỒI! VÁY CƯỚI NHUỐM MÁU RỒI KÌA!',
  'TRỐN ĐÂU CHO THOÁT HẢ ANH?!',
  'EM ĐÃ BẢO ĐỪNG LÀM EM GIẬN MÀ!',
];

export class WifeAIController {
  // Starts at top of Floor 2 staircase landing and walks down to Floor 1!
  public position = new THREE.Vector3(0, FLOOR_2_Y, -11.5);
  public yaw = 0; // facing +Z down the stairs toward Floor 1
  public state: WifeState = 'calm';
  public anger = 0;
  public currentSpeed = 0;

  private path: Waypoint[] = [];
  private finalTarget: THREE.Vector3 | null = null;
  private waitTimer = 0.6;
  private chaseMemoryTimer = 0;
  private dialogueCooldown = 4.0;
  private warningCooldown = 0;
  private soundInvestigateCooldown = 0;
  private musicBoxTarget: THREE.Vector3 | null = null;
  private musicBoxTimer = 0;
  private lineIdx = 0;
  private antidoteAdvanceTimer = 0;

  // Hiding spot suspicion & inspection tracking
  private inspectedHidingSpot: { id: string; exitPos: THREE.Vector3 } | null = null;
  private compromiseMeter = 0;
  public hidingThreat = false;

  // Support weapon incapacitation (Stun Gun 60s / Tranquilizer Dart 30s)
  public incapacitatedTimer = 0;
  public incapacitatedMode: 'none' | 'electric' | 'tranq' = 'none';
  public incapacitatedElapsed = 0;
  public recoverTimer = 0;

  // Obstacle-avoidance steering state
  private lastProgressPos = new THREE.Vector3();
  private stuckTimer = 0;
  private consecutiveStuck = 0;
  private sidestepDir = 1;
  private sidestepTimer = 0;
  private avoidHeading: number | null = null;

  // Cached per-frame colliders for wall-aware pathing
  private cachedCollidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] } | null = null;
  private cachedWallCollidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] } | null = null;

  private _dir = new THREE.Vector3();
  private _toPlayer = new THREE.Vector3();

  public reset(): void {
    // After the Story Intro, the Wife begins inside the 2nd-floor Master Bedroom and walks out to patrol
    this.position.set(-7.2, FLOOR_2_Y, 6.4);
    this.yaw = Math.PI / 2;
    this.state = 'calm';
    this.anger = 0;
    this.currentSpeed = 0;
    this.waitTimer = 0.25;
    this.chaseMemoryTimer = 0;
    this.dialogueCooldown = 3.0;
    this.warningCooldown = 0;
    this.soundInvestigateCooldown = 0;
    this.musicBoxTarget = null;
    this.musicBoxTimer = 0;
    this.antidoteAdvanceTimer = 0;
    this.inspectedHidingSpot = null;
    this.compromiseMeter = 0;
    this.hidingThreat = false;
    this.incapacitatedTimer = 0;
    this.incapacitatedMode = 'none';
    this.incapacitatedElapsed = 0;
    this.recoverTimer = 0;
    this.stuckTimer = 0;
    this.consecutiveStuck = 0;
    this.sidestepTimer = 0;
    this.avoidHeading = null;
    this.lastProgressPos.copy(this.position);

    // Step out of the Bedroom doorway onto Floor 2 Landing and roam the house
    this.setTargetPoint(0, 0, 1.5);
  }

  public markHidingEntered(
    spotId: string,
    exitPos: THREE.Vector3,
    playerPos: THREE.Vector3,
    noiseLevel: number,
    wallColliders: AABB[],
    events: WifeAIEvents
  ): void {
    if (this.state === 'soothed' || this.incapacitatedTimer > 0 || this.recoverTimer > 0) return;
    const dist = this.position.distanceTo(playerPos);
    const sameFloor = Math.abs(this.position.y - Math.max(0, exitPos.y - 1.5)) < 2.0;
    const sawEnter =
      sameFloor &&
      dist < 11.5 &&
      hasLineOfSight(this.position.x, this.position.z, exitPos.x, exitPos.z, wallColliders);
    const heardEnter = sameFloor && dist < 8.5 && noiseLevel >= 28;
    const activelyChasingClose = this.state === 'hunting' && sameFloor && dist < 9.5 && this.chaseMemoryTimer > 6.5;

    if (sawEnter || heardEnter || activelyChasingClose) {
      this.inspectedHidingSpot = { id: spotId, exitPos: exitPos.clone() };
      this.compromiseMeter = 0.9;
      this.hidingThreat = true;
      events.onHidingThreat?.(true);
      this.setState('hunting', events);
      this.chaseMemoryTimer = 14.0;
      const footY = Math.max(0, exitPos.y - 1.5);
      this.setTargetPoint(exitPos.x, footY, exitPos.z);
      events.onDialogue?.(
        sawEnter
          ? 'Em thấy anh chui vào chỗ đó rồi! Đừng hòng trốn!'
          : 'Có tiếng động ngay chỗ tủ kia... Đừng hòng qua mặt em!'
      );
    } else {
      this.inspectedHidingSpot = null;
      this.compromiseMeter = 0;
      this.hidingThreat = false;
      events.onHidingThreat?.(false);
    }
  }

  public relocateCalmlyToFloor1(): void {
    this.position.set(0, 0, 1.5);
    this.yaw = 0;
    this.state = 'calm';
    this.anger = 12;
    this.currentSpeed = 0;
    this.path = [];
    this.finalTarget = null;
    this.waitTimer = 1.2;
    this.chaseMemoryTimer = 0;
    this.soundInvestigateCooldown = 0;
    this.inspectedHidingSpot = null;
    this.compromiseMeter = 0;
    this.hidingThreat = false;
    this.incapacitatedTimer = 0;
    this.incapacitatedMode = 'none';
    this.incapacitatedElapsed = 0;
    this.recoverTimer = 0;
    this.stuckTimer = 0;
    this.consecutiveStuck = 0;
    this.sidestepTimer = 0;
    this.avoidHeading = null;
    this.lastProgressPos.copy(this.position);
  }

  public applyElectricStun(duration = 60, events?: WifeAIEvents): void {
    this.incapacitatedMode = 'electric';
    this.incapacitatedTimer = duration;
    this.incapacitatedElapsed = 0;
    this.recoverTimer = 0;
    this.currentSpeed = 0;
    this.path = [];
    this.finalTarget = null;
    this.inspectedHidingSpot = null;
    this.compromiseMeter = 0;
    this.hidingThreat = false;
    this.anger = Math.max(this.anger, 88);
    events?.onHidingThreat?.(false);
    events?.onDialogue?.('Á... ÁAAAA!! ĐIỆN... KHÔNG... DỪNG LẠI...!');
  }

  public applyTranqDart(duration = 30, events?: WifeAIEvents): void {
    this.incapacitatedMode = 'tranq';
    this.incapacitatedTimer = duration;
    this.incapacitatedElapsed = 0;
    this.recoverTimer = 0;
    this.currentSpeed = 0;
    this.path = [];
    this.finalTarget = null;
    this.inspectedHidingSpot = null;
    this.compromiseMeter = 0;
    this.hidingThreat = false;
    this.anger = Math.max(this.anger, 80);
    events?.onHidingThreat?.(false);
    events?.onDialogue?.('Ư... anh bắn gì vào người em vậy... đầu em quay cuồng quá...');
  }

  private setState(next: WifeState, events: WifeAIEvents): void {
    if (this.state === next) return;
    const prev = this.state;
    this.state = next;
    events.onStateChange?.(next, prev);

    if (next === 'hunting') {
      const line = HUNT_LINES[this.lineIdx % HUNT_LINES.length];
      this.lineIdx++;
      events.onDialogue?.(line);
      this.dialogueCooldown = 5.5;
    } else if (next === 'suspicious') {
      const line = SUSPICIOUS_LINES[this.lineIdx % SUSPICIOUS_LINES.length];
      this.lineIdx++;
      events.onDialogue?.(line);
      this.dialogueCooldown = 6.0;
    }
  }

  public notifySound(
    sourcePos: THREE.Vector3,
    radius: number,
    angerBoost: number,
    reasonDialogue: string | null,
    wallColliders: AABB[],
    events: WifeAIEvents,
    alwaysInvestigate = true
  ): void {
    if (this.state === 'soothed' || this.incapacitatedTimer > 0 || this.recoverTimer > 0) return;
    const dist = this.position.distanceTo(sourcePos);
    const sameFloor = Math.abs(this.position.y - sourcePos.y) < 2.2;
    const clear =
      sameFloor &&
      hasLineOfSight(this.position.x, this.position.z, sourcePos.x, sourcePos.z, wallColliders);
    const effectiveRadius = clear ? radius : radius * 0.82;

    if (!alwaysInvestigate && dist > effectiveRadius) return;
    if (alwaysInvestigate && dist > Math.max(effectiveRadius, 36)) return;

    if (angerBoost > 0 && dist <= Math.max(effectiveRadius, 30)) {
      const scaledBoost = sameFloor ? angerBoost : angerBoost * 0.78;
      this.anger = Math.min(100, this.anger + scaledBoost);
    }

    // Find safe room center waypoint for the room where the sound happened
    const soundRoom = getRoomAt(sourcePos.x, sourcePos.z, sourcePos.y);
    const roomWaypoints = WAYPOINTS.filter((w) => w.room === soundRoom.id);
    const targetWp =
      roomWaypoints.length > 0
        ? findNearestWaypoint(sourcePos.x, sourcePos.y, sourcePos.z, this.getWallsForY(sourcePos.y))
        : findNearestWaypoint(sourcePos.x, sourcePos.y, sourcePos.z);

    const sameFloorTarget =
      this.finalTarget !== null &&
      Math.abs(this.finalTarget.y - targetWp.y) < 1.8 &&
      Math.hypot(this.finalTarget.x - targetWp.x, this.finalTarget.z - targetWp.z) < 2.8;
    const onStairs =
      isOnStair1Zone(this.position.x, this.position.y, this.position.z) ||
      isOnStair2Zone(this.position.x, this.position.y, this.position.z);

    if (this.anger >= 65) {
      const wasHunting = this.state === 'hunting';
      this.setState('hunting', events);
      this.chaseMemoryTimer = 14.0;
      const shouldRepath =
        !wasHunting ||
        (this.path.length === 0 && !onStairs && !sameFloorTarget) ||
        (!sameFloorTarget && this.soundInvestigateCooldown <= 0);
      if (shouldRepath) {
        this.soundInvestigateCooldown = 1.25;
        this.setTargetPoint(targetWp.x, targetWp.y, targetWp.z);
      } else if (this.finalTarget && sameFloorTarget) {
        this.finalTarget.set(targetWp.x, targetWp.y, targetWp.z);
      }
    } else if (this.state === 'calm' || this.state === 'suspicious') {
      const isDialogueEvent = reasonDialogue !== null;
      const enteringSuspicious = this.state === 'calm';
      if (enteringSuspicious) {
        this.setState('suspicious', events);
      }
      if (isDialogueEvent || enteringSuspicious || (this.soundInvestigateCooldown <= 0 && (!sameFloorTarget || this.path.length === 0))) {
        this.soundInvestigateCooldown = 1.25;
        if (sameFloorTarget && (this.path.length > 0 || onStairs)) {
          this.finalTarget?.set(targetWp.x, targetWp.y, targetWp.z);
        } else {
          this.setTargetPoint(targetWp.x, targetWp.y, targetWp.z);
        }
      }
      if (reasonDialogue && this.warningCooldown <= 0) {
        events.onDialogue?.(reasonDialogue);
        this.warningCooldown = 4.2;
      }
    }
  }

  public attractToMusicBox(boxPos: THREE.Vector3, events: WifeAIEvents): void {
    if (this.state === 'soothed') return;
    this.musicBoxTarget = boxPos.clone();
    this.musicBoxTimer = 11.0;
    if (this.state === 'calm') {
      this.setState('suspicious', events);
    }
    const wp = findNearestWaypoint(boxPos.x, boxPos.y, boxPos.z, this.getWallsForY(boxPos.y));
    this.setTargetPoint(wp.x, wp.y, wp.z);
    events.onDialogue?.('Tiếng hộp nhạc phát ra từ Phòng Ngủ tầng trên...?');
  }

  public rushToRoomToKill(targetPos: THREE.Vector3, events: WifeAIEvents): void {
    if (this.state === 'soothed') return;
    this.anger = 100;
    this.setState('hunting', events);
    this.chaseMemoryTimer = 20.0;
    events.onDialogue?.('CON ĐANG KHÓC SAO?! AI ĐANG Ở TRONG PHÒNG TRẺ EM?!');
    this.setTargetPoint(targetPos.x, targetPos.y, targetPos.z);
  }

  public stageSittingOnBed(): void {
    this.anger = 0;
    this.state = 'calm';
    // Sit calmly on the front-east edge of the Master Bed wearing white wedding dress
    this.position.set(-10.1, FLOOR_2_Y + 0.16, 8.28);
    this.yaw = Math.PI * 0.72;
    this.path = [];
    this.finalTarget = null;
    this.currentSpeed = 0;
    this.antidoteAdvanceTimer = 0;
  }

  public stageSittingInBedroom(events: WifeAIEvents): void {
    this.anger = 95;
    this.setState('hunting', events);
    // Sit on vanity stool in Master Bedroom facing the mirror (+Z)
    this.position.set(-14.6, FLOOR_2_Y, 11.55);
    this.yaw = 0;
    this.path = [];
    this.finalTarget = null;
    this.currentSpeed = 0;
  }

  private getWallsForY(y: number): AABB[] | undefined {
    if (!this.cachedWallCollidersByFloor) return undefined;
    const f = getFloorIndexFromY(y);
    return f === 1
      ? this.cachedWallCollidersByFloor.floor1
      : f === 2
        ? this.cachedWallCollidersByFloor.floor2
        : this.cachedWallCollidersByFloor.floor3;
  }

  private getNavCollidersForY(y: number): AABB[] | undefined {
    if (!this.cachedCollidersByFloor) return this.getWallsForY(y);
    return this.getFloorColliders(y, this.cachedCollidersByFloor);
  }

  private setTargetPoint(x: number, y: number, z: number): void {
    this.finalTarget = new THREE.Vector3(x, y, z);
    this.path = findWaypointPath(
      this.position.x,
      this.position.y,
      this.position.z,
      x,
      y,
      z,
      this.getNavCollidersForY(this.position.y),
      this.getNavCollidersForY(y)
    );
    this.waitTimer = 0;
  }

  private pickPatrolPoint(): void {
    const currentRoom = getRoomAt(this.position.x, this.position.z, this.position.y).id;
    const basePool = this.state === 'suspicious' ? ALERT_PATROL_ROOMS : ALL_PATROL_ROOMS;
    const filteredPool = basePool.filter((r) => r !== currentRoom);
    const pool = filteredPool.length > 0 ? filteredPool : basePool;

    const chosenRoom = pool[Math.floor(Math.random() * pool.length)];
    const candidates = WAYPOINTS.filter((w) => w.room === chosenRoom);
    const wp = candidates[Math.floor(Math.random() * candidates.length)] ?? WAYPOINTS[0];
    this.setTargetPoint(wp.x, wp.y, wp.z);
  }

  private getFloorColliders(
    y: number,
    collidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] },
    x = this.position.x,
    z = this.position.z
  ): AABB[] {
    const f = getFloorIndexFromY(y);
    const list = f === 1 ? collidersByFloor.floor1 : f === 2 ? collidersByFloor.floor2 : collidersByFloor.floor3;
    const inStairChannel =
      (Math.abs(x) <= 1.24 && z >= -9.7 && z <= -2.3) ||
      (Math.abs(x) <= 1.1 && z >= 3.3 && z <= 9.7);
    return list.filter(
      (c) =>
        (!c.label?.startsWith('door_') ||
          c.label === 'door_front_exit_door' ||
          c.label === 'door_shed_door') &&
        (!inStairChannel ||
          (c.label !== 'stair_back' &&
            c.label !== 'stair_opening_bar' &&
            c.label !== 'attic_back' &&
            c.label !== 'attic_opening_bar'))
    );
  }

  private hasWideClearPath(
    fromX: number,
    fromZ: number,
    toX: number,
    toZ: number,
    colliders: AABB[],
    halfWidth = 0.28
  ): boolean {
    if (!hasLineOfSight(fromX, fromZ, toX, toZ, colliders)) return false;
    const dx = toX - fromX;
    const dz = toZ - fromZ;
    const len = Math.hypot(dx, dz);
    if (len < 0.25) return true;
    const px = (-dz / len) * halfWidth;
    const pz = (dx / len) * halfWidth;
    return (
      hasLineOfSight(fromX + px, fromZ + pz, toX + px, toZ + pz, colliders) &&
      hasLineOfSight(fromX - px, fromZ - pz, toX - px, toZ - pz, colliders)
    );
  }

  private isPointBlocked(x: number, z: number, radius: number, colliders: AABB[]): boolean {
    for (const b of colliders) {
      if (
        x + radius > b.minX &&
        x - radius < b.maxX &&
        z + radius > b.minZ &&
        z - radius < b.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    playerForward: THREE.Vector3,
    isCrouching: boolean,
    isSprinting: boolean,
    isHiding: boolean,
    flashlightOn: boolean,
    endingStage: EndingStage,
    collidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] },
    wallCollidersByFloor: { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] },
    events: WifeAIEvents,
    noiseLevel = 0,
    activeHidingSpot: { id: string; exitPos: THREE.Vector3 } | null = null
  ): void {
    this.cachedCollidersByFloor = collidersByFloor;
    this.cachedWallCollidersByFloor = wallCollidersByFloor;

    const dxP = playerPos.x - this.position.x;
    const playerFootY = Math.max(0, playerPos.y - 1.45);
    const dyP = playerFootY - this.position.y;
    const dzP = playerPos.z - this.position.z;
    const distToPlayer = Math.hypot(dxP, dzP);
    const sameFloor = Math.abs(dyP) < 1.9;

    const curFloorIdx = getFloorIndexFromY(this.position.y);
    const activeColliders = this.getFloorColliders(this.position.y, collidersByFloor);
    const activeWalls =
      curFloorIdx === 1
        ? wallCollidersByFloor.floor1
        : curFloorIdx === 2
          ? wallCollidersByFloor.floor2
          : wallCollidersByFloor.floor3;

    // Bad Ending stage logic: sitting calmly in white wedding dress watching player
    if (endingStage === 'go_bedroom' || endingStage === 'bad_open_cabinet') {
      this.state = 'calm';
      this.anger = 0;
      this.currentSpeed = 0;
      if (sameFloor) {
        this.yaw = lerpAngle(this.yaw, Math.atan2(dxP, dzP), dt * 2.2);
      }
      return;
    }

    if (
      endingStage === 'intro_drive' ||
      endingStage === 'intro_car_parked' ||
      endingStage === 'intro_yard' ||
      endingStage === 'intro_enter_house' ||
      endingStage === 'intro_wife_downstairs' ||
      endingStage === 'hide_detect_peek' ||
      endingStage === 'hide_jumpscare' ||
      endingStage === 'hide_drag_out' ||
      endingStage === 'hide_look_down' ||
      endingStage === 'hide_blackout' ||
      endingStage === 'caught_pounce' ||
      endingStage === 'caught_fall' ||
      endingStage === 'wake_up' ||
      endingStage === 'third_fall' ||
      endingStage === 'third_approach' ||
      endingStage === 'third_drag' ||
      endingStage === 'third_throw' ||
      endingStage === 'third_knife_darkness' ||
      endingStage === 'third_final_frame' ||
      endingStage === 'third_basement' ||
      endingStage === 'third_blackout' ||
      endingStage === 'bad_offer_antidote' ||
      endingStage === 'bad_wife_approach' ||
      endingStage === 'bad_ending_retreat' ||
      endingStage === 'epilogue' ||
      endingStage === 'true_go_bedroom' ||
      endingStage === 'true_cutscene' ||
      endingStage === 'true_ending' ||
      endingStage === 'escape_confront' ||
      endingStage === 'escape_chase' ||
      endingStage === 'escape_car_cutscene' ||
      endingStage === 'escape_gameover_rush' ||
      endingStage === 'escape_ending' ||
      endingStage === 'escape_game_over'
    ) {
      this.currentSpeed = 0;
      return;
    }

    // Incapacitated by Stun Gun (60s) or Tranquilizer Dart (30s)
    if (this.incapacitatedTimer > 0) {
      this.currentSpeed = 0;
      this.incapacitatedElapsed += dt;
      this.incapacitatedTimer = Math.max(0, this.incapacitatedTimer - dt);
      if (this.incapacitatedTimer <= 0) {
        this.recoverTimer = 2.1;
        events.onDialogue?.(
          this.incapacitatedMode === 'electric'
            ? 'Ư... anh nghĩ chừng đó điện giữ được em sao...? Em tỉnh rồi...'
            : 'Ưm... thuốc mê hết tác dụng rồi... Anh chạy đi đâu được chứ?'
        );
      }
      return;
    }

    // Slowly standing back up before resuming chase
    if (this.recoverTimer > 0) {
      this.currentSpeed = 0;
      this.recoverTimer = Math.max(0, this.recoverTimer - dt);
      if (this.recoverTimer <= 0) {
        this.incapacitatedMode = 'none';
        this.incapacitatedElapsed = 0;
        this.anger = Math.max(this.anger, 90);
        this.chaseMemoryTimer = 16.0;
        this.setState('hunting', events);
        this.setTargetPoint(playerPos.x, Math.max(0, playerPos.y), playerPos.z);
      }
      return;
    }

    // Normal AI Loop
    this.dialogueCooldown = Math.max(0, this.dialogueCooldown - dt);
    this.warningCooldown = Math.max(0, this.warningCooldown - dt);
    this.soundInvestigateCooldown = Math.max(0, this.soundInvestigateCooldown - dt);

    const canSeePlayer =
      !isHiding &&
      sameFloor &&
      distToPlayer < 13.5 &&
      hasLineOfSight(this.position.x, this.position.z, playerPos.x, playerPos.z, activeWalls);

    const wifeFwdX = Math.sin(this.yaw);
    const wifeFwdZ = Math.cos(this.yaw);
    const dirToP_X = distToPlayer > 0.01 ? dxP / distToPlayer : 0;
    const dirToP_Z = distToPlayer > 0.01 ? dzP / distToPlayer : 1;
    const wifeDot = wifeFwdX * dirToP_X + wifeFwdZ * dirToP_Z;
    const spotted = canSeePlayer && (wifeDot > -0.25 || distToPlayer < 4.5);

    let shiningInEyes = false;
    if (flashlightOn && canSeePlayer && distToPlayer < 8.5) {
      this._toPlayer.set(this.position.x - playerPos.x, 0, this.position.z - playerPos.z).normalize();
      const playerDot = playerForward.x * this._toPlayer.x + playerForward.z * this._toPlayer.z;
      if (playerDot > 0.84) shiningInEyes = true;
    }

    if (this.musicBoxTimer > 0) {
      this.musicBoxTimer -= dt;
      if (this.musicBoxTarget && this.position.distanceTo(this.musicBoxTarget) < 2.2) {
        this.waitTimer = 3.0;
      }
    }

    if (shiningInEyes) {
      this.anger = Math.min(100, this.anger + dt * 28);
      if (this.warningCooldown <= 0 && this.state !== 'hunting') {
        events.onDialogue?.('Tắt đèn pin ngay! Anh làm mắt em đau đấy!');
        this.warningCooldown = 3.5;
      }
    }

    const onStairsNow =
      isOnStair1Zone(this.position.x, this.position.y, this.position.z) ||
      isOnStair2Zone(this.position.x, this.position.y, this.position.z);
    const flatSameHeight = Math.abs(dyP) < 0.85;

    // Lingering or circling openly right around the Wife rapidly agitates her
    if (spotted) {
      if (!isCrouching) {
        const proximityRate = distToPlayer < 3.5 ? 34 : distToPlayer < 7.5 ? 20 : 10;
        this.anger = Math.min(100, this.anger + dt * proximityRate);
        if (this.state === 'calm') {
          this.setState('suspicious', events);
          this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
        } else if (this.state === 'suspicious') {
          this.finalTarget = new THREE.Vector3(playerPos.x, playerFootY, playerPos.z);
          if (
            !onStairsNow &&
            flatSameHeight &&
            this.hasWideClearPath(this.position.x, this.position.z, playerPos.x, playerPos.z, activeColliders)
          ) {
            this.path = [];
          } else if (this.path.length === 0) {
            this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
          }
        }
        if (distToPlayer < 5.0 && this.warningCooldown <= 0 && this.state !== 'hunting') {
          events.onDialogue?.('Anh cứ lởn vởn quanh em làm gì thế...? Tránh ra!');
          this.warningCooldown = 4.0;
        }
      } else if (distToPlayer < 2.8) {
        this.anger = Math.min(100, this.anger + dt * 18);
        if (this.state === 'calm') {
          this.setState('suspicious', events);
          this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
        }
      }
    }

    const nearbyLoudNoise = !isHiding && sameFloor && distToPlayer < 12.0 && (isSprinting || noiseLevel >= 26);
    if (isSprinting && !isHiding && sameFloor && distToPlayer < 12.0) {
      this.anger = Math.min(100, this.anger + dt * 26);
      if (this.state === 'calm') {
        this.setState('suspicious', events);
        this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
      }
      if (this.warningCooldown <= 0 && this.state !== 'hunting') {
        events.onDialogue?.('Đừng chạy huỳnh huỵch như thế! Em đã dặn rồi mà!');
        this.warningCooldown = 4.0;
      }
    } else if (nearbyLoudNoise) {
      const noiseRate = noiseLevel >= 55 ? 24 : 15;
      this.anger = Math.min(100, this.anger + dt * noiseRate);
      if (this.state === 'calm') {
        this.setState('suspicious', events);
        this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
      }
    }

    const playerRoom = getRoomAt(playerPos.x, playerPos.z, playerFootY).id;
    if (spotted && playerRoom === 'study' && this.anger > 25) {
      this.anger = Math.min(100, this.anger + dt * 18);
    }

    if (!shiningInEyes && !spotted && !nearbyLoudNoise) {
      const decayRate = this.state === 'hunting' ? 2.0 : isCrouching ? 2.6 : 1.5;
      this.anger = Math.max(0, this.anger - dt * decayRate);
    }

    if (this.anger >= 65 && this.state !== 'hunting') {
      this.setState('hunting', events);
      this.chaseMemoryTimer = 14.0;
      this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
    }

    // Hiding spot detection & compromise checks (flashlight beam through slits or nearby noise)
    if (!isHiding || !activeHidingSpot) {
      this.inspectedHidingSpot = null;
      this.compromiseMeter = 0;
      if (this.hidingThreat) {
        this.hidingThreat = false;
        events.onHidingThreat?.(false);
      }
    } else {
      const exitY = Math.max(0, activeHidingSpot.exitPos.y - 1.5);
      const distToHideExit = Math.hypot(
        activeHidingSpot.exitPos.x - this.position.x,
        activeHidingSpot.exitPos.z - this.position.z
      );
      const lightSeenInHideout =
        flashlightOn &&
        sameFloor &&
        distToHideExit < 9.2 &&
        hasLineOfSight(
          this.position.x,
          this.position.z,
          activeHidingSpot.exitPos.x,
          activeHidingSpot.exitPos.z,
          activeWalls
        );
      const loudNearHideout = sameFloor && distToHideExit < 8.5 && noiseLevel >= 22;

      if (lightSeenInHideout) {
        this.compromiseMeter = Math.min(1.0, this.compromiseMeter + dt * 0.45);
        this.anger = Math.min(100, this.anger + dt * 20);
        if (this.warningCooldown <= 0) {
          events.onDialogue?.('Ánh đèn pin hắt ra từ khe chỗ trốn kia... Anh ở trong đó phải không?!');
          this.warningCooldown = 3.8;
        }
      } else if (loudNearHideout) {
        this.compromiseMeter = Math.min(1.0, this.compromiseMeter + dt * 0.36);
        this.anger = Math.min(100, this.anger + dt * 14);
      } else if (this.state === 'hunting' && sameFloor && distToHideExit < 5.5) {
        this.compromiseMeter = Math.min(1.0, this.compromiseMeter + dt * 0.28);
      } else if (!this.inspectedHidingSpot) {
        this.compromiseMeter = Math.max(0, this.compromiseMeter - dt * 0.28);
      }

      if (
        this.compromiseMeter >= 0.72 &&
        (!this.inspectedHidingSpot || this.inspectedHidingSpot.id !== activeHidingSpot.id)
      ) {
        this.inspectedHidingSpot = {
          id: activeHidingSpot.id,
          exitPos: activeHidingSpot.exitPos.clone(),
        };
        this.setState('suspicious', events);
        this.setTargetPoint(activeHidingSpot.exitPos.x, exitY, activeHidingSpot.exitPos.z);
      }

      if (this.inspectedHidingSpot && this.inspectedHidingSpot.id === activeHidingSpot.id) {
        if (this.soundInvestigateCooldown <= 0 && this.path.length === 0) {
          this.soundInvestigateCooldown = 0.9;
          this.setTargetPoint(activeHidingSpot.exitPos.x, exitY, activeHidingSpot.exitPos.z);
        }
        if (sameFloor && distToHideExit < 1.52) {
          this.inspectedHidingSpot = null;
          this.compromiseMeter = 0;
          this.hidingThreat = false;
          events.onHidingThreat?.(false);
          events.onCatchInHiding?.();
          return;
        }
      }

      const nextThreat = this.compromiseMeter >= 0.35 || (sameFloor && distToHideExit < 4.8);
      if (nextThreat !== this.hidingThreat) {
        this.hidingThreat = nextThreat;
        events.onHidingThreat?.(nextThreat);
      }
    }

    if (this.state === 'hunting') {
      if (spotted) {
        this.chaseMemoryTimer = 14.0;
        this.anger = Math.max(this.anger, 88);
        this.finalTarget = new THREE.Vector3(playerPos.x, playerFootY, playerPos.z);
        if (
          !onStairsNow &&
          flatSameHeight &&
          this.hasWideClearPath(this.position.x, this.position.z, playerPos.x, playerPos.z, activeColliders)
        ) {
          this.path = [];
        } else if (this.path.length === 0) {
          this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
        }
      } else {
        this.chaseMemoryTimer -= dt;
        if (!isHiding && sameFloor && noiseLevel >= 40 && distToPlayer < 15.0) {
          this.chaseMemoryTimer = Math.max(this.chaseMemoryTimer, 7.0);
          if (this.soundInvestigateCooldown <= 0) {
            this.soundInvestigateCooldown = 1.25;
            if (this.path.length === 0 && !onStairsNow) {
              this.setTargetPoint(playerPos.x, playerFootY, playerPos.z);
            }
          }
        }
        if (this.chaseMemoryTimer <= 0) {
          this.anger = Math.min(this.anger, 44);
          this.setState('suspicious', events);
          events.onDialogue?.('Anh trốn đâu rồi...? Đừng để em tìm thấy nhé...');
        }
      }

      if (!isHiding && sameFloor && distToPlayer < 1.32 && (canSeePlayer || distToPlayer < 1.05)) {
        events.onCatchPlayer?.();
        return;
      }
    } else if (this.state === 'suspicious') {
      if (this.anger < 16 && this.waitTimer > 0) {
        this.setState('calm', events);
      }
    }

    if (this.dialogueCooldown <= 0 && sameFloor && distToPlayer < 9.5) {
      this.dialogueCooldown = 11 + Math.random() * 6;
      const pool =
        this.state === 'hunting'
          ? HUNT_LINES
          : this.state === 'suspicious'
            ? SUSPICIOUS_LINES
            : CALM_LINES;
      events.onDialogue?.(pool[this.lineIdx % pool.length]);
      this.lineIdx++;
    }

    // Slower than player's walk (3.45) & sprint (5.75) so the player can always outpace her in a chase
    const targetSpeed =
      this.state === 'hunting'
        ? 2.45
        : this.state === 'suspicious'
          ? 1.75
          : 1.15;

    this.followPath(dt, targetSpeed, activeColliders, activeWalls, events);
  }

  private hasForwardClearance(ang: number, maxDist: number, radius: number, colliders: AABB[]): boolean {
    const cx = Math.sin(ang);
    const cz = Math.cos(ang);
    const steps = maxDist > 0.9 ? [0.36, 0.72, maxDist] : [0.36, maxDist];
    for (const d of steps) {
      if (this.isPointBlocked(this.position.x + cx * d, this.position.z + cz * d, radius, colliders)) {
        return false;
      }
    }
    return true;
  }

  private pickAvoidanceHeading(baseAng: number, colliders: AABB[]): number {
    const desX = Math.sin(baseAng);
    const desZ = Math.cos(baseAng);
    const candidateOffsets = [0.52, -0.52, 0.88, -0.88, 1.25, -1.25, 1.62, -1.62, 2.05, -2.05, 2.55, -2.55];
    let bestAng = baseAng + this.sidestepDir * 1.45;
    let bestScore = -Infinity;

    for (const off of candidateOffsets) {
      const ang = baseAng + off;
      const cx = Math.sin(ang);
      const cz = Math.cos(ang);
      if (this.isPointBlocked(this.position.x + cx * 0.42, this.position.z + cz * 0.42, 0.34, colliders)) {
        continue;
      }
      const midFree = !this.isPointBlocked(this.position.x + cx * 0.84, this.position.z + cz * 0.84, 0.32, colliders);
      const farFree =
        midFree &&
        !this.isPointBlocked(this.position.x + cx * 1.28, this.position.z + cz * 1.28, 0.3, colliders);

      if (!midFree && Math.abs(off) < 1.1) continue;

      const align = cx * desX + cz * desZ;
      const sameSideBonus = (off >= 0 ? 1 : -1) === this.sidestepDir ? 0.42 : 0;
      const clearanceBonus = (farFree ? 1.4 : midFree ? 0.65 : 0);
      const score = align * 1.35 + clearanceBonus + sameSideBonus;
      if (score > bestScore) {
        bestScore = score;
        bestAng = ang;
      }
    }

    let diff = bestAng - baseAng;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.sidestepDir = diff >= 0 ? 1 : -1;
    return bestAng;
  }

  private steerAndMove(
    dt: number,
    tx: number,
    tz: number,
    speed: number,
    colliders: AABB[],
    walls: AABB[],
    events: WifeAIEvents
  ): void {
    const dx = tx - this.position.x;
    const dz = tz - this.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) return;

    const baseAng = Math.atan2(dx, dz);
    let nx = dx / dist;
    let nz = dz / dist;

    // Check if currently climbing a staircase (don't laterally dodge into stair guardrails!)
    const onStair1 = isOnStair1Zone(this.position.x, this.position.y, this.position.z);
    const onStair2 = isOnStair2Zone(this.position.x, this.position.y, this.position.z);
    const onStairs = onStair1 || onStair2;

    if (onStairs && Math.abs(tz - this.position.z) > 0.35) {
      // Keep wife smoothly centered inside stair channel so she never clips handrails
      const maxX = onStair1 ? 0.52 : 0.44;
      const clampedTx = THREE.MathUtils.clamp(tx, -maxX, maxX);
      const sdx = clampedTx - this.position.x;
      const sLen = Math.hypot(sdx, dz);
      if (sLen > 0.05) {
        nx = sdx / sLen;
        nz = dz / sLen;
      }
    }

    if (!onStairs) {
      const centerClear =
        this.hasForwardClearance(baseAng, 1.15, 0.34, colliders) &&
        this.hasForwardClearance(baseAng + 0.34, 0.72, 0.28, colliders) &&
        this.hasForwardClearance(baseAng - 0.34, 0.72, 0.28, colliders);

      if (!centerClear) {
        const currentAvoidClear =
          this.avoidHeading !== null &&
          this.sidestepTimer > 0 &&
          this.hasForwardClearance(this.avoidHeading, 0.72, 0.32, colliders);

        if (!currentAvoidClear) {
          this.avoidHeading = this.pickAvoidanceHeading(baseAng, colliders);
          this.sidestepTimer = 0.45;
        }
        nx = Math.sin(this.avoidHeading!);
        nz = Math.cos(this.avoidHeading!);
      } else if (this.sidestepTimer > 0 && this.avoidHeading !== null) {
        // Hold committed sidestep briefly until well past obstacle edge, then blend back cleanly
        this.sidestepTimer -= dt;
        if (!this.hasForwardClearance(baseAng, 1.4, 0.36, colliders)) {
          nx = Math.sin(this.avoidHeading);
          nz = Math.cos(this.avoidHeading);
        } else {
          this.sidestepTimer = 0;
          this.avoidHeading = null;
        }
      } else {
        this.avoidHeading = null;
      }
    } else {
      this.sidestepTimer = 0;
      this.avoidHeading = null;
    }

    const desiredYaw = Math.atan2(nx, nz);
    this.yaw = lerpAngle(this.yaw, desiredYaw, dt * (this.state === 'hunting' ? 9 : 6.5));

    events.onOpenDoorNear?.(this.position.x, this.position.y, this.position.z);

    // Axis-separated movement + circle AABB resolution + tangent slide feedback
    const prevX = this.position.x;
    const prevZ = this.position.z;
    this.position.x += nx * speed * dt;
    resolveCircleAABBs(this.position, 0.34, colliders);
    this.position.z += nz * speed * dt;
    resolveCircleAABBs(this.position, 0.34, colliders);

    if (!onStairs) {
      const actualDx = this.position.x - prevX;
      const actualDz = this.position.z - prevZ;
      const stepDist = Math.hypot(actualDx, actualDz);
      const expectedStep = speed * dt;
      if (expectedStep > 0.004 && stepDist < expectedStep * 0.42) {
        // We brushed/hit an obstacle wall: compute perpendicular tangent slide along obstacle face
        const pushX = actualDx - nx * expectedStep;
        const pushZ = actualDz - nz * expectedStep;
        const pushLen = Math.hypot(pushX, pushZ);
        if (pushLen > 0.002) {
          const normX = pushX / pushLen;
          const normZ = pushZ / pushLen;
          // Two tangent candidates perpendicular to wall normal
          const t1x = -normZ;
          const t1z = normX;
          const t2x = normZ;
          const t2z = -normX;
          const dot1 = t1x * (dx / dist) + t1z * (dz / dist);
          const dot2 = t2x * (dx / dist) + t2z * (dz / dist);
          const cand1Clear = !this.isPointBlocked(this.position.x + t1x * 0.55, this.position.z + t1z * 0.55, 0.32, colliders);
          const cand2Clear = !this.isPointBlocked(this.position.x + t2x * 0.55, this.position.z + t2z * 0.55, 0.32, colliders);
          const useFirst =
            cand1Clear && (!cand2Clear || dot1 >= dot2);
          const sx = useFirst ? t1x : cand2Clear ? t2x : dot1 >= dot2 ? t1x : t2x;
          const sz = useFirst ? t1z : cand2Clear ? t2z : dot1 >= dot2 ? t1z : t2z;

          this.avoidHeading = Math.atan2(sx, sz);
          this.sidestepTimer = 0.5;
          let diff = this.avoidHeading - baseAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.sidestepDir = diff >= 0 ? 1 : -1;

          // Apply immediate tangent slide step so she glides smoothly along the obstacle edge
          this.position.x += sx * speed * dt * 0.72;
          this.position.z += sz * speed * dt * 0.72;
          resolveCircleAABBs(this.position, 0.34, colliders);
        }
      }
    }

    this.currentSpeed = speed;

    this.position.y = THREE.MathUtils.damp(
      this.position.y,
      getSurfaceYAt(this.position.x, this.position.z, this.position.y),
      14,
      dt
    );

    // Fast unstuck recovery: if blocked > 0.45s, slide out cleanly & recompute unobstructed route
    this.stuckTimer += dt;
    if (this.stuckTimer > 0.45) {
      const moved = Math.hypot(
        this.position.x - this.lastProgressPos.x,
        this.position.z - this.lastProgressPos.z
      );
      if (moved < 0.14) {
        this.consecutiveStuck++;
        this.sidestepDir *= -1;
        this.sidestepTimer = 0.68;

        // Find clearest nearby open spot around current position to un-wedge gently
        let bestEscapeX = 0;
        let bestEscapeZ = 0;
        for (let i = 0; i < 8; i++) {
          const ang = baseAng + this.sidestepDir * ((Math.PI / 4) * (i + 1));
          const ex = Math.sin(ang);
          const ez = Math.cos(ang);
          if (!this.isPointBlocked(this.position.x + ex * 0.55, this.position.z + ez * 0.55, 0.33, colliders)) {
            bestEscapeX = ex;
            bestEscapeZ = ez;
            this.avoidHeading = ang;
            break;
          }
        }
        if (bestEscapeX !== 0 || bestEscapeZ !== 0) {
          this.position.x += bestEscapeX * 0.24;
          this.position.z += bestEscapeZ * 0.24;
          resolveCircleAABBs(this.position, 0.34, colliders);
        }

        if (this.consecutiveStuck >= 2 && this.state !== 'hunting') {
          this.consecutiveStuck = 0;
          this.pickPatrolPoint();
        } else if (this.finalTarget) {
          const safeWp = findNearestWaypoint(this.position.x, this.position.y, this.position.z, colliders.length ? colliders : walls);
          this.position.x = THREE.MathUtils.lerp(this.position.x, safeWp.x, 0.12);
          this.position.z = THREE.MathUtils.lerp(this.position.z, safeWp.z, 0.12);
          resolveCircleAABBs(this.position, 0.34, colliders);
          this.setTargetPoint(this.finalTarget.x, this.finalTarget.y, this.finalTarget.z);
        }
      } else {
        this.consecutiveStuck = 0;
      }
      this.lastProgressPos.copy(this.position);
      this.stuckTimer = 0;
    }
  }

  private followPath(
    dt: number,
    speed: number,
    colliders: AABB[],
    walls: AABB[],
    events: WifeAIEvents
  ): void {
    let moveTarget: THREE.Vector3 | null = null;
    if (this.path.length > 0) {
      const wp = this.path[0];
      const d = Math.hypot(wp.x - this.position.x, wp.z - this.position.z);
      const dy = Math.abs(wp.y - this.position.y);
      const isStairMouth =
        wp.id === 'landing_stair_top' ||
        wp.id === 'hall_stair_bot' ||
        wp.id === 'attic_stair_bot' ||
        wp.id === 'attic_stair_top' ||
        wp.id === 'stair1_mid' ||
        wp.id === 'attic_stair_mid';
      const arriveRadius = isStairMouth ? 0.45 : 0.72;

      // Advance early if reached OR if close & already have wide clear path to next waypoint on same floor
      const canShortcut =
        !isStairMouth &&
        this.path.length >= 2 &&
        d < 1.35 &&
        Math.abs(this.path[1].y - this.position.y) < 0.6 &&
        this.hasWideClearPath(this.position.x, this.position.z, this.path[1].x, this.path[1].z, colliders);

      if ((d < arriveRadius && dy < 2.2) || canShortcut) {
        this.position.y = THREE.MathUtils.lerp(this.position.y, wp.y, 0.45);
        this.path.shift();
      }
      if (this.path.length > 0) {
        this._dir.set(this.path[0].x, this.path[0].y, this.path[0].z);
        moveTarget = this._dir;
      }
    }

    if (!moveTarget && this.finalTarget) {
      const d = Math.hypot(this.finalTarget.x - this.position.x, this.finalTarget.z - this.position.z);
      const sameFloorTarget = Math.abs(this.finalTarget.y - this.position.y) < 1.8;
      if (d > 0.65 && sameFloorTarget) {
        moveTarget = this.finalTarget;
      } else {
        this.finalTarget = null;
        this.waitTimer = this.state === 'suspicious' ? 3.2 : 2.2;
      }
    }

    if (!moveTarget) {
      this.currentSpeed = 0;
      if (this.waitTimer > 0) {
        this.waitTimer -= dt;
        if (this.state === 'suspicious') {
          this.yaw += Math.sin(performance.now() * 0.002) * dt * 1.1;
        }
      } else {
        this.pickPatrolPoint();
      }
      return;
    }

    this.steerAndMove(dt, moveTarget.x, moveTarget.z, speed, colliders, walls, events);
  }
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, t);
}
