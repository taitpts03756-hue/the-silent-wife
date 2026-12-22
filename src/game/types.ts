import * as THREE from 'three';

export type RoomId =
  | 'basement'
  | 'living'
  | 'hallway'
  | 'kitchen'
  | 'pantry'
  | 'dining'
  | 'bathroom'
  | 'laundry'
  | 'library'
  | 'landing'
  | 'bedroom'
  | 'kids'
  | 'dressing'
  | 'master_bath'
  | 'study'
  | 'music'
  | 'attic'
  | 'garden'
  | 'front_yard';

export type WifeState = 'calm' | 'suspicious' | 'hunting' | 'soothed';

export type GamePhase =
  | 'title'
  | 'playing'
  | 'note_modal'
  | 'journal_modal'
  | 'clock_modal'
  | 'wordbox_modal'
  | 'portrait_modal'
  | 'safe_modal'
  | 'cabinet_secrets_modal'
  | 'shed_puzzle_modal'
  | 'attic_carton_modal'
  | 'bedroom_promise_modal'
  | 'study_timeline_modal'
  | 'shotgun_bench_modal'
  | 'torn_paper_modal'
  | 'photo_order_modal'
  | 'date_riddle_modal'
  | 'generator_modal'
  | 'caught'
  | 'game_over'
  | 'epilogue'
  | 'true_ending'
  | 'escape_ending'
  | 'escape_game_over';

export type EndingStage =
  | 'none'
  | 'intro_drive'
  | 'intro_car_parked'
  | 'intro_yard'
  | 'intro_enter_house'
  | 'intro_wife_downstairs'
  | 'wake_up'
  | 'hide_detect_peek'
  | 'hide_jumpscare'
  | 'hide_drag_out'
  | 'hide_look_down'
  | 'hide_blackout'
  | 'caught_pounce'
  | 'caught_fall'
  | 'third_fall'
  | 'third_approach'
  | 'third_drag'
  | 'third_throw'
  | 'third_knife_darkness'
  | 'third_final_frame'
  | 'third_basement'
  | 'third_blackout'
  | 'go_bedroom'
  | 'bad_offer_antidote'
  | 'bad_open_cabinet'
  | 'bad_wife_approach'
  | 'bad_ending_retreat'
  | 'epilogue'
  | 'true_go_bedroom'
  | 'true_cutscene'
  | 'true_ending'
  | 'escape_confront'
  | 'escape_chase'
  | 'escape_car_cutscene'
  | 'escape_gameover_rush'
  | 'escape_ending'
  | 'escape_game_over';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
  label?: string;
}

export interface RoomDef {
  id: RoomId;
  label: string;
  floor: 0 | 1 | 2 | 3; // 0 = Tầng hầm, 1 = Tầng 1 & Sân, 2 = Tầng 2, 3 = Gác mái
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  ambientHint: string;
}

export interface ClueEntry {
  id: string;
  index: number;
  title: string;
  room: RoomId;
  roomLabel: string;
  digitIndex: number;
  digitValue: string;
  summary: string;
  found: boolean;
}

export type DocumentCategory =
  | 'letter'
  | 'note'
  | 'photo'
  | 'record'
  | 'thu'
  | 'ghi_chu'
  | 'anh'
  | 'manh_moi'
  | 'nhat_ky';

export interface ReadableNote {
  id?: string;
  category?: DocumentCategory;
  roomLabel?: string;
  dateTag?: string;
  title: string;
  subtitle: string;
  body: string;
  highlightDigit?: string;
  extraTag?: string;
}

export type InventoryItemCategory =
  | 'flashlight'
  | 'battery'
  | 'key'
  | 'note'
  | 'puzzle'
  | 'weapon'
  | 'shotgun_part'
  | 'shotgun'
  | 'tool'
  | 'antidote';

export interface InventoryItem {
  id: string;
  label: string;
  category: InventoryItemCategory;
  description: string;
  droppable?: boolean;
  usable?: boolean;
  noteData?: ReadableNote;
  shotgunPieceIndex?: number;
  charges?: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  subtitle?: string;
  roomLabel: string;
  category: DocumentCategory;
  dateTag?: string;
  body: string[];
  highlightDigit?: string;
  collectedAtSec: number;
}

export type InteractableKind =
  | 'door'
  | 'front_door'
  | 'basement_door'
  | 'wardrobe'
  | 'note'
  | 'photo'
  | 'painting'
  | 'vase'
  | 'torn_paper'
  | 'clock_story_note'
  | 'kitchen_key'
  | 'musicbox_key_pickup'
  | 'battery'
  | 'dropped_item'
  | 'fridge'
  | 'kitchen_drawer'
  | 'faucet'
  | 'towel'
  | 'mirror'
  | 'clock'
  | 'bedroom_drawer'
  | 'musicbox'
  | 'rug'
  | 'study_drawer'
  | 'secret_box'
  | 'safe'
  | 'antidote'
  | 'washer'
  | 'doll'
  | 'piano'
  | 'attic_suitcase'
  | 'dining_chair'
  | 'bedroom_cabinet'
  | 'dirt_mound'
  | 'shed_door'
  | 'shed_photo'
  | 'shovel'
  | 'attic_carton'
  | 'attic_diary'
  | 'bedroom_memory_cab'
  | 'bedroom_wedding_photo'
  | 'study_shotgun_drawer'
  | 'study_hospital_file'
  | 'study_slip'
  | 'attic_workbench'
  | 'escape_key'
  | 'escape_car'
  | 'generator'
  | 'bathroom_toilet'
  | 'teddy_bear'
  | 'baby_crib'
  | 'baby_grave'
  | 'bolt_cutters'
  | 'attic_locked_cab'
  | 'stun_gun_pickup'
  | 'tranq_dart_pickup';

export interface InteractableNoteContent {
  id: string;
  title: string;
  roomLabel: string;
  category: DocumentCategory;
  dateTag?: string;
  body: string[];
}

export interface InteractableItem {
  id: string;
  kind: InteractableKind;
  label: string;
  subLabel?: string;
  room: RoomId;
  floor: 1 | 2 | 3;
  position: THREE.Vector3;
  radius: number;
  mesh: THREE.Object3D;
  isOpen?: boolean;
  isLocked?: boolean;
  pivot?: THREE.Object3D;
  doorClosedAngle?: number;
  doorOpenAngle?: number;
  doorColliderIndex?: number;
  broken?: boolean;
  lifted?: boolean;
  hideInsidePos?: THREE.Vector3;
  hideExitPos?: THREE.Vector3;
  hideLookYaw?: number;
  hideEyeY?: number;
  hideActiveLabel?: string;
  hideSound?: 'door' | 'curtain';
  solved?: boolean;
  metaIndex?: number;
  droppedItem?: InventoryItem;
  noteContent?: InteractableNoteContent;
}

export interface PhoneNotification {
  sender: string;
  time: string;
  lines: string[];
  isUnknown?: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  endingStage: EndingStage;
  lives: number;
  maxLives: number;
  wifeState: WifeState;
  wifeDistance: number;
  noiseLevel: number;
  stamina: number;
  flashlightOn: boolean;
  hasFlashlight: boolean;
  flashlightBattery: number;
  flashlightFlickering: boolean;
  isCrouching: boolean;
  isHiding: boolean;
  hidingSpotThreat: boolean;
  currentRoom: RoomId;
  currentRoomLabel: string;
  currentFloor: 0 | 1 | 2 | 3;
  clues: ClueEntry[];
  knownDigits: (string | null)[];
  inventorySlots: (InventoryItem | null)[];
  selectedSlot: number;
  journalEntries: JournalEntry[];
  pastTimelineSolved: boolean;
  inventory: {
    hasMusicBoxKey: boolean;
    hasKitchenKey: boolean;
    hasDeskKey: boolean;
    hasCalendar: boolean;
    hasDiary: boolean;
    hasAntidote: boolean;
    mirrorCleared: boolean;
    bathroomSolved: boolean;
    clockSolved: boolean;
    secretBoxSolved: boolean;
    portraitUnlocked: boolean;
    tornPapersFound: [boolean, boolean, boolean];
    tornPaperSolved: boolean;
    hasShovel: boolean;
    shotgunPieces: [boolean, boolean, boolean, boolean];
    hasShotgun: boolean;
    shotgunAmmo: number;
    hasFrontDoorKey: boolean;
    atticDiaryRead: boolean;
    bedroomPhotoRead: boolean;
    studyHospitalRead: boolean;
    studySlipsFound: [boolean, boolean, boolean];
    toiletFlushed: boolean;
    hasTeddyBear: boolean;
    cribTeddyPlaced: boolean;
    babyGraveDug: boolean;
    hasBoltCutters: boolean;
    atticCabUnlocked: boolean;
    stunGunCharges: number;
    tranqDartCount: number;
  };
  activeWeapon: 'none' | 'shotgun' | 'stun_gun' | 'tranq_dart';
  safeUnlocked: boolean;
  escapeTimer: number | null;
  shotgunReadyBanner: boolean;
  promptText: string | null;
  promptSub: string | null;
  wifeDialogue: string | null;
  protagonistDialogue: string | null;
  phoneNotification: PhoneNotification | null;
  introWarningBanner: string | null;
  systemAlert: string | null;
  objectiveText: string;
  elapsedSeconds: number;
  jumpScareActive: boolean;
  jumpScareCaption: string | null;
  blackoutOpacity: number;
  blackoutWhisper: string | null;
  vignetteOpacity: number;
  staticNoiseOpacity: number;
  screenBlurPx: number;
  pointerLocked: boolean;
  soundMuted: boolean;
  powerOutageActive: boolean;
  powerBanner: { type: 'out' | 'restored'; title: string; subtitle: string } | null;
}

