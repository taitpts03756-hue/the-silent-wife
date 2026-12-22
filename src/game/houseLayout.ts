import * as THREE from 'three';
import { AABB, ClueEntry, RoomDef, RoomId } from './types';

export const BASEMENT_Y = -3.8;
export const FLOOR_1_Y = 0;
export const FLOOR_2_Y = 4.0;
export const ATTIC_Y = 8.0;
export const STORY_HEIGHT = 3.8;
export const WALL_THICKNESS = 0.3;
export const SAFE_CODE = '02012010';
export const TRUE_SAFE_CODE = '11072008';

// Cohesive 36m x 27m gothic manor footprint + Covered Back Veranda + Side Garden + Front Yard + Basement + Attic
export const ROOMS: RoomDef[] = [
  // --- TẦNG HẦM (Y = -3.8) ---
  { id: 'basement', label: 'Tầng Hầm', floor: 0, minX: -6.0, maxX: 6.0, minZ: -28.0, maxZ: -13.5, ambientHint: '' },

  // --- TẦNG 1 (Y = 0) ---
  { id: 'living', label: 'Phòng Khách & Sảnh Đón (Tầng 1)', floor: 1, minX: -18.0, maxX: 11.2, minZ: 6.2, maxZ: 13.5, ambientHint: '' },
  { id: 'library', label: 'Thư Viện Gia Đình (Tầng 1)', floor: 1, minX: 11.2, maxX: 18.0, minZ: -3.2, maxZ: 13.5, ambientHint: '' },
  { id: 'hallway', label: 'Hành Lang Trung Tâm (Tầng 1)', floor: 1, minX: -4.2, maxX: 4.2, minZ: -13.5, maxZ: 6.2, ambientHint: '' },
  { id: 'kitchen', label: 'Nhà Bếp (Tầng 1)', floor: 1, minX: -18.0, maxX: -4.2, minZ: -3.2, maxZ: 6.2, ambientHint: '' },
  { id: 'pantry', label: 'Phòng Kho Bếp (Tầng 1)', floor: 1, minX: -18.0, maxX: -12.8, minZ: -13.5, maxZ: -3.2, ambientHint: '' },
  { id: 'dining', label: 'Phòng Ăn (Tầng 1)', floor: 1, minX: -12.8, maxX: -4.2, minZ: -13.5, maxZ: -3.2, ambientHint: '' },
  { id: 'bathroom', label: 'Phòng Tắm (Tầng 1)', floor: 1, minX: 4.2, maxX: 11.2, minZ: -3.2, maxZ: 6.2, ambientHint: '' },
  { id: 'laundry', label: 'Phòng Giặt (Tầng 1)', floor: 1, minX: 4.2, maxX: 18.0, minZ: -13.5, maxZ: -3.2, ambientHint: '' },

  // --- SÂN VƯỜN & SÂN TRƯỚC (Y = 0) ---
  { id: 'garden', label: 'Hiên Sau & Sân Vườn', floor: 1, minX: -32.0, maxX: -18.0, minZ: -13.5, maxZ: 13.5, ambientHint: '' },
  { id: 'front_yard', label: 'Sân Trước & Lối Thoát', floor: 1, minX: -20.5, maxX: 20.5, minZ: 13.5, maxZ: 34.0, ambientHint: '' },

  // --- TẦNG 2 (Y = 4.0) ---
  { id: 'landing', label: 'Sảnh Tầng 2', floor: 2, minX: -4.2, maxX: 4.2, minZ: -13.5, maxZ: 13.5, ambientHint: '' },
  { id: 'bedroom', label: 'Phòng Ngủ Chính (Tầng 2)', floor: 2, minX: -18.0, maxX: -4.2, minZ: 3.0, maxZ: 13.5, ambientHint: '' },
  { id: 'dressing', label: 'Phòng Thay Đồ (Tầng 2)', floor: 2, minX: -18.0, maxX: -11.2, minZ: -3.0, maxZ: 3.0, ambientHint: '' },
  { id: 'master_bath', label: 'Phòng Tắm Riêng (Tầng 2)', floor: 2, minX: -11.2, maxX: -4.2, minZ: -3.0, maxZ: 3.0, ambientHint: '' },
  { id: 'kids', label: 'Phòng Trẻ Em (Tầng 2)', floor: 2, minX: -18.0, maxX: -4.2, minZ: -13.5, maxZ: -3.0, ambientHint: '' },
  { id: 'study', label: 'Phòng Làm Việc (Tầng 2)', floor: 2, minX: 4.2, maxX: 18.0, minZ: 0.5, maxZ: 13.5, ambientHint: '' },
  { id: 'music', label: 'Phòng Âm Nhạc (Tầng 2)', floor: 2, minX: 4.2, maxX: 18.0, minZ: -13.5, maxZ: 0.5, ambientHint: '' },

  // --- GÁC MÁI (Y = 8.0) ---
  { id: 'attic', label: 'Gác Mái', floor: 3, minX: -14.0, maxX: 14.0, minZ: -6.5, maxZ: 12.5, ambientHint: '' },
];

export interface WallSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  floor: 1 | 2 | 3;
}

export const WALL_SEGMENTS: WallSegment[] = [
  // ==================== TẦNG 1 (Y = 0) ====================
  // North wall split at X: 1.5..3.1 for Basement Doorway
  { x1: -18.1, z1: -13.5, x2: 1.5, z2: -13.5, floor: 1 },
  { x1: 3.1, z1: -13.5, x2: 18.1, z2: -13.5, floor: 1 },
  // South wall split at X: -1.15..1.15 for Front Exit Door
  { x1: -18.1, z1: 13.5, x2: -1.15, z2: 13.5, floor: 1 },
  { x1: 1.15, z1: 13.5, x2: 18.1, z2: 13.5, floor: 1 },
  // West wall (X = -18.0), open at Back Veranda / Garden Doorway (Z: 1.1..2.9)
  { x1: -18.0, z1: -13.6, x2: -18.0, z2: 1.1, floor: 1 },
  { x1: -18.0, z1: 2.9, x2: -18.0, z2: 13.6, floor: 1 },
  // East wall (X = 18.0)
  { x1: 18.0, z1: -13.6, x2: 18.0, z2: 13.6, floor: 1 },

  // Living divider (Z = 6.2, X: -18.0..11.2): Kitchen (-12.2..-10.0), Hallway archway (-1.8..1.8)
  { x1: -18.0, z1: 6.2, x2: -12.2, z2: 6.2, floor: 1 },
  { x1: -10.0, z1: 6.2, x2: -1.8, z2: 6.2, floor: 1 },
  { x1: 1.8, z1: 6.2, x2: 11.2, z2: 6.2, floor: 1 },

  // Library West wall (X = 11.2, Z: -3.2..13.5): door from Living (Z: 8.6..10.4)
  { x1: 11.2, z1: -3.2, x2: 11.2, z2: 8.6, floor: 1 },
  { x1: 11.2, z1: 10.4, x2: 11.2, z2: 13.5, floor: 1 },

  // West Hallway wall (X = -4.2): Dining (-9.3..-7.5), Kitchen (0.6..2.4)
  { x1: -4.2, z1: -13.5, x2: -4.2, z2: -9.3, floor: 1 },
  { x1: -4.2, z1: -7.5, x2: -4.2, z2: 0.6, floor: 1 },
  { x1: -4.2, z1: 2.4, x2: -4.2, z2: 6.2, floor: 1 },

  // East Hallway wall (X = 4.2): Laundry (-9.3..-7.5), Bathroom (0.6..2.4)
  { x1: 4.2, z1: -13.5, x2: 4.2, z2: -9.3, floor: 1 },
  { x1: 4.2, z1: -7.5, x2: 4.2, z2: 0.6, floor: 1 },
  { x1: 4.2, z1: 2.4, x2: 4.2, z2: 6.2, floor: 1 },

  // Kitchen / (Pantry & Dining) divider (Z = -3.2, X: -18..-4.2): Pantry (-16.2..-14.4), Dining (-10.2..-8.4)
  { x1: -18.0, z1: -3.2, x2: -16.2, z2: -3.2, floor: 1 },
  { x1: -14.4, z1: -3.2, x2: -10.2, z2: -3.2, floor: 1 },
  { x1: -8.4, z1: -3.2, x2: -4.2, z2: -3.2, floor: 1 },

  // Pantry / Dining divider (X = -12.8, Z: -13.5..-3.2): opening (-9.4..-7.6)
  { x1: -12.8, z1: -13.5, x2: -12.8, z2: -9.4, floor: 1 },
  { x1: -12.8, z1: -7.6, x2: -12.8, z2: -3.2, floor: 1 },

  // Bathroom+Library / Laundry divider (Z = -3.2, X: 4.2..18.0): Bathroom->Laundry opening (7.0..8.8)
  { x1: 4.2, z1: -3.2, x2: 7.0, z2: -3.2, floor: 1 },
  { x1: 8.8, z1: -3.2, x2: 18.0, z2: -3.2, floor: 1 },

  // ==================== TẦNG 2 (Y = 4.0) ====================
  { x1: -18.1, z1: -13.5, x2: 18.1, z2: -13.5, floor: 2 },
  { x1: -18.1, z1: 13.5, x2: 18.1, z2: 13.5, floor: 2 },
  { x1: -18.0, z1: -13.6, x2: -18.0, z2: 13.6, floor: 2 },
  { x1: 18.0, z1: -13.6, x2: 18.0, z2: 13.6, floor: 2 },

  // West Landing wall (X = -4.2): Kids (-7.9..-6.1), Bedroom (5.5..7.3)
  { x1: -4.2, z1: -13.5, x2: -4.2, z2: -7.9, floor: 2 },
  { x1: -4.2, z1: -6.1, x2: -4.2, z2: 5.5, floor: 2 },
  { x1: -4.2, z1: 7.3, x2: -4.2, z2: 13.5, floor: 2 },

  // East Landing wall (X = 4.2): Music (-7.9..-6.1), Study (5.5..7.3)
  { x1: 4.2, z1: -13.5, x2: 4.2, z2: -7.9, floor: 2 },
  { x1: 4.2, z1: -6.1, x2: 4.2, z2: 5.5, floor: 2 },
  { x1: 4.2, z1: 7.3, x2: 4.2, z2: 13.5, floor: 2 },

  // Kids / (Dressing & Master Bath) divider (Z = -3.0, X: -18..-4.2): Kids->Dressing (-15.4..-13.6)
  { x1: -18.0, z1: -3.0, x2: -15.4, z2: -3.0, floor: 2 },
  { x1: -13.6, z1: -3.0, x2: -4.2, z2: -3.0, floor: 2 },

  // (Dressing & Master Bath) / Bedroom divider (Z = 3.0, X: -18..-4.2): Dressing (-15.4..-13.6), Master Bath (-8.6..-6.8)
  { x1: -18.0, z1: 3.0, x2: -15.4, z2: 3.0, floor: 2 },
  { x1: -13.6, z1: 3.0, x2: -8.6, z2: 3.0, floor: 2 },
  { x1: -6.8, z1: 3.0, x2: -4.2, z2: 3.0, floor: 2 },

  // Dressing / Master Bath divider (X = -11.2, Z: -3.0..3.0): opening (-0.9..0.9)
  { x1: -11.2, z1: -3.0, x2: -11.2, z2: -0.9, floor: 2 },
  { x1: -11.2, z1: 0.9, x2: -11.2, z2: 3.0, floor: 2 },

  // Music / Study divider (Z = 0.5, X: 4.2..18): opening (10.2..12.0)
  { x1: 4.2, z1: 0.5, x2: 10.2, z2: 0.5, floor: 2 },
  { x1: 12.0, z1: 0.5, x2: 18.0, z2: 0.5, floor: 2 },

  // ==================== GÁC MÁI (Y = 8.0) ====================
  { x1: -14.1, z1: -6.5, x2: 14.1, z2: -6.5, floor: 3 },
  { x1: -14.1, z1: 12.5, x2: 14.1, z2: 12.5, floor: 3 },
  { x1: -14.0, z1: -6.6, x2: -14.0, z2: 12.6, floor: 3 },
  { x1: 14.0, z1: -6.6, x2: 14.0, z2: 12.6, floor: 3 },
];

export function buildWallAABBsByFloor(): { floor1: AABB[]; floor2: AABB[]; floor3: AABB[] } {
  const half = WALL_THICKNESS / 2;
  const floor1: AABB[] = [];
  const floor2: AABB[] = [];
  const floor3: AABB[] = [];

  for (const seg of WALL_SEGMENTS) {
    const minX = Math.min(seg.x1, seg.x2) - half;
    const maxX = Math.max(seg.x1, seg.x2) + half;
    const minZ = Math.min(seg.z1, seg.z2) - half;
    const maxZ = Math.max(seg.z1, seg.z2) + half;
    const box: AABB = { minX, maxX, minZ, maxZ, label: 'wall' };
    if (seg.floor === 1) floor1.push(box);
    else if (seg.floor === 2) floor2.push(box);
    else floor3.push(box);
  }

  // Stairwell 1->2 side guardrails (X: -1.2..1.2, Z: -9.5..-2.5)
  floor1.push(
    { minX: -1.36, maxX: -1.14, minZ: -9.6, maxZ: -2.5, label: 'stair_rail' },
    { minX: 1.14, maxX: 1.36, minZ: -9.6, maxZ: -2.5, label: 'stair_rail' },
    { minX: -1.36, maxX: 1.36, minZ: -9.7, maxZ: -9.45, label: 'stair_back' }
  );
  floor2.push(
    { minX: -1.36, maxX: -1.14, minZ: -9.5, maxZ: -2.4, label: 'stair_rail' },
    { minX: 1.14, maxX: 1.36, minZ: -9.5, maxZ: -2.4, label: 'stair_rail' },
    { minX: -1.36, maxX: 1.36, minZ: -2.55, maxZ: -2.32, label: 'stair_opening_bar' }
  );

  // Stairwell 2->Attic side guardrails (X: -1.05..1.05, Z: 3.5..9.5)
  floor2.push(
    { minX: -1.22, maxX: -0.99, minZ: 3.5, maxZ: 9.6, label: 'attic_rail' },
    { minX: 0.99, maxX: 1.22, minZ: 3.5, maxZ: 9.6, label: 'attic_rail' },
    { minX: -1.22, maxX: 1.22, minZ: 9.45, maxZ: 9.65, label: 'attic_back' }
  );
  floor3.push(
    { minX: -1.22, maxX: -0.99, minZ: 3.4, maxZ: 9.5, label: 'attic_rail' },
    { minX: 0.99, maxX: 1.22, minZ: 3.4, maxZ: 9.5, label: 'attic_rail' },
    { minX: -1.22, maxX: 1.22, minZ: 3.35, maxZ: 3.55, label: 'attic_opening_bar' }
  );

  return { floor1, floor2, floor3 };
}

export function getFloorIndexFromY(y: number): 1 | 2 | 3 {
  if (y < 2.5) return 1;
  if (y < 6.5) return 2;
  return 3;
}

export function getSurfaceYAt(x: number, z: number, currentFloorY: number): number {
  // Stair 1 -> 2 (X in [-1.14, 1.14], Z from -2.5 at Y=0 to -9.5 at Y=4.0)
  if (currentFloorY < 5.2 && x >= -1.14 && x <= 1.14 && z <= -2.5 && z >= -9.5) {
    const t = (-2.5 - z) / 7.0;
    return THREE.MathUtils.clamp(t, 0, 1) * FLOOR_2_Y;
  }
  // Stair 2 -> Attic (X in [-0.99, 0.99], Z from 3.5 at Y=4.0 to 9.5 at Y=8.0)
  if (currentFloorY >= 2.5 && x >= -0.99 && x <= 0.99 && z >= 3.5 && z <= 9.5) {
    const t = (z - 3.5) / 6.0;
    return FLOOR_2_Y + THREE.MathUtils.clamp(t, 0, 1) * (ATTIC_Y - FLOOR_2_Y);
  }
  if (currentFloorY < 2.5) return FLOOR_1_Y;
  if (currentFloorY < 6.5) return FLOOR_2_Y;
  return ATTIC_Y;
}

export function getRoomAt(x: number, z: number, y: number): RoomDef {
  if (y < -1.1) {
    return ROOMS.find((r) => r.id === 'basement') ?? ROOMS[0];
  }
  const floor = getFloorIndexFromY(y);
  for (const r of ROOMS) {
    if (r.floor === floor && x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return r;
    }
  }
  return ROOMS.find((r) => r.floor === floor) ?? ROOMS[1];
}

export interface Waypoint {
  id: string;
  x: number;
  y: number;
  z: number;
  room: RoomId;
  floor: 1 | 2 | 3;
  neighbors: string[];
}

export const WAYPOINTS: Waypoint[] = [
  // Floor 1 (Y = 0)
  { id: 'living_center', x: 0.0, y: 0, z: 9.2, room: 'living', floor: 1, neighbors: ['living_west', 'living_east_n', 'hall_south'] },
  { id: 'living_west', x: -11.1, y: 0, z: 7.7, room: 'living', floor: 1, neighbors: ['living_center', 'kitchen_south'] },
  { id: 'living_east_n', x: 3.5, y: 0, z: 7.4, room: 'living', floor: 1, neighbors: ['living_center', 'living_east'] },
  { id: 'living_east', x: 8.6, y: 0, z: 9.5, room: 'living', floor: 1, neighbors: ['living_east_n', 'library_entry'] },

  { id: 'library_entry', x: 13.0, y: 0, z: 9.5, room: 'library', floor: 1, neighbors: ['living_east', 'library_center'] },
  { id: 'library_center', x: 14.2, y: 0, z: 3.5, room: 'library', floor: 1, neighbors: ['library_entry', 'library_north'] },
  { id: 'library_north', x: 14.2, y: 0, z: -0.8, room: 'library', floor: 1, neighbors: ['library_center'] },

  { id: 'hall_south', x: 0.0, y: 0, z: 4.5, room: 'hallway', floor: 1, neighbors: ['living_center', 'hall_mid'] },
  { id: 'hall_mid', x: 0.0, y: 0, z: 1.5, room: 'hallway', floor: 1, neighbors: ['hall_south', 'hall_stair_bot', 'hall_w_entry', 'hall_e_entry'] },
  { id: 'hall_w_entry', x: -2.8, y: 0, z: 1.5, room: 'hallway', floor: 1, neighbors: ['hall_mid', 'hall_west_corridor', 'kitchen_east'] },
  { id: 'hall_e_entry', x: 2.8, y: 0, z: 1.5, room: 'hallway', floor: 1, neighbors: ['hall_mid', 'hall_east_corridor', 'bathroom_west'] },
  { id: 'hall_west_corridor', x: -2.8, y: 0, z: -3.2, room: 'hallway', floor: 1, neighbors: ['hall_w_entry', 'hall_north_west'] },
  { id: 'hall_east_corridor', x: 2.8, y: 0, z: -3.2, room: 'hallway', floor: 1, neighbors: ['hall_e_entry', 'hall_north_east'] },
  { id: 'hall_north_west', x: -2.8, y: 0, z: -8.4, room: 'hallway', floor: 1, neighbors: ['hall_west_corridor', 'dining_east', 'hall_north_gallery'] },
  { id: 'hall_north_east', x: 2.8, y: 0, z: -8.4, room: 'hallway', floor: 1, neighbors: ['hall_east_corridor', 'laundry_west', 'hall_north_gallery'] },
  { id: 'hall_north_gallery', x: 0.0, y: 0, z: -11.6, room: 'hallway', floor: 1, neighbors: ['hall_north_west', 'hall_north_east'] },

  // Kitchen, Pantry, Dining & Garden (Floor 1 West)
  { id: 'kitchen_south', x: -11.1, y: 0, z: 4.4, room: 'kitchen', floor: 1, neighbors: ['living_west', 'kitchen_mid', 'kitchen_ne'] },
  { id: 'kitchen_east', x: -5.6, y: 0, z: 1.5, room: 'kitchen', floor: 1, neighbors: ['hall_w_entry', 'kitchen_ne'] },
  { id: 'kitchen_ne', x: -6.8, y: 0, z: 3.4, room: 'kitchen', floor: 1, neighbors: ['kitchen_south', 'kitchen_east', 'kitchen_mid'] },
  { id: 'kitchen_mid', x: -14.8, y: 0, z: 2.0, room: 'kitchen', floor: 1, neighbors: ['kitchen_south', 'kitchen_ne', 'kitchen_north', 'kitchen_nw', 'veranda_center'] },
  { id: 'kitchen_nw', x: -15.3, y: 0, z: -1.4, room: 'kitchen', floor: 1, neighbors: ['kitchen_mid', 'pantry_south'] },
  { id: 'kitchen_north', x: -9.3, y: 0, z: -1.4, room: 'kitchen', floor: 1, neighbors: ['kitchen_mid', 'dining_south'] },

  { id: 'pantry_south', x: -15.3, y: 0, z: -5.0, room: 'pantry', floor: 1, neighbors: ['kitchen_nw', 'pantry_center'] },
  { id: 'pantry_center', x: -15.3, y: 0, z: -8.5, room: 'pantry', floor: 1, neighbors: ['pantry_south', 'dining_west'] },

  { id: 'dining_south', x: -9.3, y: 0, z: -4.5, room: 'dining', floor: 1, neighbors: ['kitchen_north', 'dining_ne', 'dining_west'] },
  { id: 'dining_ne', x: -6.2, y: 0, z: -5.2, room: 'dining', floor: 1, neighbors: ['dining_south', 'dining_east'] },
  { id: 'dining_east', x: -5.6, y: 0, z: -8.4, room: 'dining', floor: 1, neighbors: ['dining_ne', 'hall_north_west'] },
  { id: 'dining_west', x: -11.4, y: 0, z: -8.5, room: 'dining', floor: 1, neighbors: ['dining_south', 'pantry_center'] },

  { id: 'veranda_center', x: -20.0, y: 0, z: 2.0, room: 'garden', floor: 1, neighbors: ['kitchen_mid', 'garden_path'] },
  { id: 'garden_path', x: -24.5, y: 0, z: 2.0, room: 'garden', floor: 1, neighbors: ['veranda_center'] },

  // Bathroom & Laundry (Floor 1 East)
  { id: 'bathroom_west', x: 5.6, y: 0, z: 1.5, room: 'bathroom', floor: 1, neighbors: ['hall_e_entry', 'bathroom_mid'] },
  { id: 'bathroom_mid', x: 7.9, y: 0, z: 1.5, room: 'bathroom', floor: 1, neighbors: ['bathroom_west', 'bathroom_north'] },
  { id: 'bathroom_north', x: 7.9, y: 0, z: -1.4, room: 'bathroom', floor: 1, neighbors: ['bathroom_mid', 'laundry_south'] },
  { id: 'laundry_south', x: 7.9, y: 0, z: -4.8, room: 'laundry', floor: 1, neighbors: ['bathroom_north', 'laundry_center', 'laundry_west'] },
  { id: 'laundry_center', x: 11.4, y: 0, z: -8.4, room: 'laundry', floor: 1, neighbors: ['laundry_south', 'laundry_west'] },
  { id: 'laundry_west', x: 5.6, y: 0, z: -8.4, room: 'laundry', floor: 1, neighbors: ['laundry_center', 'laundry_south', 'hall_north_east'] },

  // Staircase 1 <-> 2
  { id: 'hall_stair_bot', x: 0.0, y: 0, z: -1.5, room: 'hallway', floor: 1, neighbors: ['hall_mid', 'stair1_mid'] },
  { id: 'stair1_mid', x: 0.0, y: 2.0, z: -6.0, room: 'hallway', floor: 1, neighbors: ['hall_stair_bot', 'landing_stair_top'] },
  { id: 'landing_stair_top', x: 0.0, y: 4.0, z: -11.2, room: 'landing', floor: 2, neighbors: ['stair1_mid', 'landing_nw_top', 'landing_ne_top'] },

  // Floor 2 Landing (Y = 4.0)
  { id: 'landing_nw_top', x: -2.7, y: 4.0, z: -11.2, room: 'landing', floor: 2, neighbors: ['landing_stair_top', 'landing_nw'] },
  { id: 'landing_ne_top', x: 2.7, y: 4.0, z: -11.2, room: 'landing', floor: 2, neighbors: ['landing_stair_top', 'landing_ne'] },
  { id: 'landing_nw', x: -2.7, y: 4.0, z: -7.0, room: 'landing', floor: 2, neighbors: ['landing_nw_top', 'kids_east', 'landing_mid_w'] },
  { id: 'landing_ne', x: 2.7, y: 4.0, z: -7.0, room: 'landing', floor: 2, neighbors: ['landing_ne_top', 'music_west', 'landing_mid_e'] },
  { id: 'landing_mid_w', x: -2.7, y: 4.0, z: 0.5, room: 'landing', floor: 2, neighbors: ['landing_nw', 'landing_sw', 'landing_center_s'] },
  { id: 'landing_mid_e', x: 2.7, y: 4.0, z: 0.5, room: 'landing', floor: 2, neighbors: ['landing_ne', 'landing_se', 'landing_center_s'] },
  { id: 'landing_sw', x: -2.7, y: 4.0, z: 6.4, room: 'landing', floor: 2, neighbors: ['landing_mid_w', 'bedroom_east', 'landing_sw_south'] },
  { id: 'landing_se', x: 2.7, y: 4.0, z: 6.4, room: 'landing', floor: 2, neighbors: ['landing_mid_e', 'study_west', 'landing_se_south'] },
  { id: 'landing_sw_south', x: -2.7, y: 4.0, z: 11.2, room: 'landing', floor: 2, neighbors: ['landing_sw', 'landing_se_south'] },
  { id: 'landing_se_south', x: 2.7, y: 4.0, z: 11.2, room: 'landing', floor: 2, neighbors: ['landing_se', 'landing_sw_south'] },
  { id: 'landing_center_s', x: 0.0, y: 4.0, z: 1.5, room: 'landing', floor: 2, neighbors: ['landing_mid_w', 'landing_mid_e', 'attic_stair_bot'] },

  // Floor 2 West Suite (Kids, Dressing, Master Bath, Master Bedroom)
  { id: 'kids_east', x: -5.6, y: 4.0, z: -7.0, room: 'kids', floor: 2, neighbors: ['landing_nw', 'kids_center'] },
  { id: 'kids_center', x: -11.5, y: 4.0, z: -5.2, room: 'kids', floor: 2, neighbors: ['kids_east', 'kids_south'] },
  { id: 'kids_south', x: -14.5, y: 4.0, z: -4.2, room: 'kids', floor: 2, neighbors: ['kids_center', 'dressing_north'] },

  { id: 'dressing_north', x: -14.5, y: 4.0, z: -1.6, room: 'dressing', floor: 2, neighbors: ['kids_south', 'dressing_center'] },
  { id: 'dressing_center', x: -14.5, y: 4.0, z: 0.0, room: 'dressing', floor: 2, neighbors: ['dressing_north', 'dressing_south', 'master_bath_center'] },
  { id: 'dressing_south', x: -14.5, y: 4.0, z: 1.6, room: 'dressing', floor: 2, neighbors: ['dressing_center', 'bedroom_nw'] },

  { id: 'master_bath_center', x: -7.7, y: 4.0, z: 0.0, room: 'master_bath', floor: 2, neighbors: ['dressing_center', 'master_bath_south'] },
  { id: 'master_bath_south', x: -7.7, y: 4.0, z: 1.8, room: 'master_bath', floor: 2, neighbors: ['master_bath_center', 'bedroom_ne'] },

  { id: 'bedroom_nw', x: -14.5, y: 4.0, z: 4.8, room: 'bedroom', floor: 2, neighbors: ['dressing_south', 'bedroom_center'] },
  { id: 'bedroom_ne', x: -7.7, y: 4.0, z: 4.8, room: 'bedroom', floor: 2, neighbors: ['master_bath_south', 'bedroom_center', 'bedroom_east'] },
  { id: 'bedroom_center', x: -10.5, y: 4.0, z: 6.4, room: 'bedroom', floor: 2, neighbors: ['bedroom_nw', 'bedroom_ne', 'bedroom_east'] },
  { id: 'bedroom_east', x: -5.6, y: 4.0, z: 6.4, room: 'bedroom', floor: 2, neighbors: ['bedroom_center', 'bedroom_ne', 'landing_sw'] },

  // Floor 2 East Suite (Music, Study)
  { id: 'music_west', x: 5.6, y: 4.0, z: -7.0, room: 'music', floor: 2, neighbors: ['landing_ne', 'music_center'] },
  { id: 'music_center', x: 9.2, y: 4.0, z: -6.2, room: 'music', floor: 2, neighbors: ['music_west', 'music_south'] },
  { id: 'music_south', x: 11.1, y: 4.0, z: -1.4, room: 'music', floor: 2, neighbors: ['music_center', 'study_north'] },

  { id: 'study_north', x: 11.1, y: 4.0, z: 2.6, room: 'study', floor: 2, neighbors: ['music_south', 'study_center'] },
  { id: 'study_center', x: 10.2, y: 4.0, z: 6.4, room: 'study', floor: 2, neighbors: ['study_north', 'study_west'] },
  { id: 'study_west', x: 5.6, y: 4.0, z: 6.4, room: 'study', floor: 2, neighbors: ['study_center', 'landing_se'] },

  // Staircase 2 <-> Attic (Y = 8.0)
  { id: 'attic_stair_bot', x: 0.0, y: 4.0, z: 3.1, room: 'landing', floor: 2, neighbors: ['landing_center_s', 'attic_stair_mid'] },
  { id: 'attic_stair_mid', x: 0.0, y: 6.0, z: 6.5, room: 'landing', floor: 2, neighbors: ['attic_stair_bot', 'attic_stair_top'] },
  { id: 'attic_stair_top', x: 0.0, y: 8.0, z: 10.6, room: 'attic', floor: 3, neighbors: ['attic_stair_mid', 'attic_w_top', 'attic_e_top'] },
  { id: 'attic_w_top', x: -3.2, y: 8.0, z: 10.6, room: 'attic', floor: 3, neighbors: ['attic_stair_top', 'attic_w_mid'] },
  { id: 'attic_e_top', x: 3.2, y: 8.0, z: 10.6, room: 'attic', floor: 3, neighbors: ['attic_stair_top', 'attic_e_mid'] },
  { id: 'attic_w_mid', x: -2.3, y: 8.0, z: 1.5, room: 'attic', floor: 3, neighbors: ['attic_w_top', 'attic_center'] },
  { id: 'attic_e_mid', x: 4.3, y: 8.0, z: 1.5, room: 'attic', floor: 3, neighbors: ['attic_e_top', 'attic_center'] },
  { id: 'attic_center', x: 0.0, y: 8.0, z: -0.5, room: 'attic', floor: 3, neighbors: ['attic_w_mid', 'attic_e_mid'] },
];

export const WAYPOINT_MAP = new Map<string, Waypoint>(WAYPOINTS.map((w) => [w.id, w]));

export function isOnStair1Zone(x: number, y: number, z: number): boolean {
  return Math.abs(x) <= 1.24 && z >= -9.65 && z <= -2.35 && y >= 0.08 && y <= 4.15;
}

export function isOnStair2Zone(x: number, y: number, z: number): boolean {
  return Math.abs(x) <= 1.1 && z >= 3.35 && z <= 9.65 && y >= 4.08 && y <= 8.15;
}

export function findNearestWaypoint(
  x: number,
  y: number,
  z: number,
  colliders?: AABB[]
): Waypoint {
  if (isOnStair1Zone(x, y, z)) {
    return WAYPOINT_MAP.get(z < -8.4 ? 'landing_stair_top' : z > -3.6 ? 'hall_stair_bot' : 'stair1_mid') ?? WAYPOINTS[0];
  }
  if (isOnStair2Zone(x, y, z)) {
    return WAYPOINT_MAP.get(z > 8.4 ? 'attic_stair_top' : z < 4.6 ? 'attic_stair_bot' : 'attic_stair_mid') ?? WAYPOINTS[0];
  }

  const floor = getFloorIndexFromY(y);
  const roomId = getRoomAt(x, z, y).id;
  let best = WAYPOINTS[0];
  let bestScore = Infinity;

  for (const w of WAYPOINTS) {
    const dy = (w.y - y) * 3.0;
    let score = (w.x - x) ** 2 + dy * dy + (w.z - z) ** 2;

    if (w.floor !== floor) score += 2500;
    if (w.room !== roomId) score += 120;
    if (colliders && w.floor === floor && !hasLineOfSight(x, z, w.x, w.z, colliders)) {
      score += 10000;
    }

    if (score < bestScore) {
      bestScore = score;
      best = w;
    }
  }
  return best;
}

export function findWaypointPath(
  sx: number,
  sy: number,
  sz: number,
  tx: number,
  ty: number,
  tz: number,
  startColliders?: AABB[],
  goalColliders?: AABB[]
): Waypoint[] {
  let start: Waypoint;
  if (isOnStair1Zone(sx, sy, sz)) {
    if (ty < 2.2) {
      start = WAYPOINT_MAP.get(sz < -6.0 ? 'stair1_mid' : 'hall_stair_bot')!;
    } else {
      start = WAYPOINT_MAP.get(sz > -6.0 ? 'stair1_mid' : 'landing_stair_top')!;
    }
  } else if (isOnStair2Zone(sx, sy, sz)) {
    if (ty < 6.0) {
      start = WAYPOINT_MAP.get(sz > 6.5 ? 'attic_stair_mid' : 'attic_stair_bot')!;
    } else {
      start = WAYPOINT_MAP.get(sz < 6.5 ? 'attic_stair_mid' : 'attic_stair_top')!;
    }
  } else {
    start = findNearestWaypoint(sx, sy, sz, startColliders);
  }

  const goal = findNearestWaypoint(tx, ty, tz, goalColliders);
  if (start.id === goal.id) return [goal];

  const queue: string[] = [start.id];
  const visited = new Set<string>([start.id]);
  const parent = new Map<string, string>();

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === goal.id) break;
    const node = WAYPOINT_MAP.get(curr);
    if (!node) continue;
    for (const nextId of node.neighbors) {
      if (!visited.has(nextId)) {
        visited.add(nextId);
        parent.set(nextId, curr);
        queue.push(nextId);
      }
    }
  }

  if (!visited.has(goal.id)) return [goal];
  const path: Waypoint[] = [];
  let cur: string | undefined = goal.id;
  while (cur) {
    const wp = WAYPOINT_MAP.get(cur);
    if (wp) path.unshift(wp);
    cur = parent.get(cur);
  }

  // Prune redundant backtracking waypoint on the same flat floor if next waypoint is directly clear
  const startStair = isOnStair1Zone(sx, sy, sz) || isOnStair2Zone(sx, sy, sz);
  if (
    !startStair &&
    startColliders &&
    path.length >= 2 &&
    Math.abs(path[0].y - sy) < 0.7 &&
    Math.abs(path[1].y - sy) < 0.7 &&
    hasLineOfSight(sx, sz, path[1].x, path[1].z, startColliders)
  ) {
    path.shift();
  }

  return path;
}

export function resolveCircleAABBs(
  pos: THREE.Vector3,
  radius: number,
  colliders: AABB[]
): void {
  for (const box of colliders) {
    const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      } else {
        const penLeft = pos.x - box.minX;
        const penRight = box.maxX - pos.x;
        const penTop = pos.z - box.minZ;
        const penBot = box.maxZ - pos.z;
        const minPen = Math.min(penLeft, penRight, penTop, penBot);
        if (minPen === penLeft) pos.x = box.minX - radius;
        else if (minPen === penRight) pos.x = box.maxX + radius;
        else if (minPen === penTop) pos.z = box.minZ - radius;
        else pos.z = box.maxZ + radius;
      }
    }
  }
}

export function hasLineOfSight(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  colliders: AABB[]
): boolean {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.4) return true;
  const steps = Math.ceil(dist / 0.25);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = fromX + dx * t;
    const pz = fromZ + dz * t;
    for (const b of colliders) {
      if (px >= b.minX && px <= b.maxX && pz >= b.minZ && pz <= b.maxZ) {
        return false;
      }
    }
  }
  return true;
}

export function createEightClues(): ClueEntry[] {
  return [
    {
      id: 'clue_kids_crib',
      index: 1,
      title: 'Gấu Bông & Nôi Em Bé',
      room: 'kids',
      roomLabel: 'Phòng tắm (Tầng 1) → Phòng trẻ em (Tầng 2)',
      digitIndex: 0,
      digitValue: '0',
      summary: 'Xả nước bồn cầu ở Phòng tắm để lấy gấu bông, đặt vào nôi em bé trong Phòng trẻ em lộ bức thư ghi: Số 0',
      found: false,
    },
    {
      id: 'clue_living',
      index: 2,
      title: '3 Mảnh Giấy Xé Rách',
      room: 'living',
      roomLabel: 'Phòng khách → Phòng ăn & Thư viện',
      digitIndex: 1,
      digitValue: '2',
      summary: 'Ghép đủ 3 mảnh giấy rách quanh tầng 1 để lộ chữ số thứ hai: 2',
      found: false,
    },
    {
      id: 'clue_garden_grave',
      index: 3,
      title: 'Nấm Mồ Em Bé Ngoài Sân Vườn',
      room: 'garden',
      roomLabel: 'Sân vườn (kế bên nấm đất chứa mảnh súng)',
      digitIndex: 2,
      digitValue: '0',
      summary: 'Dùng xẻng trong nhà kho đào nấm mồ em bé để lộ hòm xác và bức thư phía trên ghi: Số 0',
      found: false,
    },
    {
      id: 'clue_kitchen',
      index: 4,
      title: 'Ngăn Kéo Khóa & Câu Đố Lịch',
      room: 'kitchen',
      roomLabel: 'Kho bếp → Nhà bếp (Tầng 1)',
      digitIndex: 3,
      digitValue: '1',
      summary: 'Chìa khóa kho bếp mở ngăn tủ lạnh/bếp — Đáp án câu đố lịch: Số 1',
      found: false,
    },
    {
      id: 'clue_bathroom',
      index: 5,
      title: 'Gương Mờ & Trình Tự Ký Ức',
      room: 'bathroom',
      roomLabel: 'Phòng tắm (Tầng 1)',
      digitIndex: 4,
      digitValue: '2',
      summary: 'Xếp đúng 4 bức ảnh kỷ niệm sau lớp hơi nước trên gương: Số 2',
      found: false,
    },
    {
      id: 'clue_hallway',
      index: 6,
      title: 'Bản Tin Đêm Bão & Đồng Hồ',
      room: 'hallway',
      roomLabel: 'Phòng ăn → Hành lang (Tầng 1)',
      digitIndex: 5,
      digitValue: '0',
      summary: 'Lần theo giờ mất điện ghi trong phòng ăn để chỉnh kim đồng hồ: Số 0',
      found: false,
    },
    {
      id: 'clue_bedroom',
      index: 7,
      title: 'Hộp Nhạc & Phòng Thay Đồ',
      room: 'bedroom',
      roomLabel: 'Phòng thay đồ → Phòng ngủ (Tầng 2)',
      digitIndex: 6,
      digitValue: '1',
      summary: 'Chìa khóa đồng trong phòng thay đồ mở hộp nhạc đầu giường: Số 1',
      found: false,
    },
    {
      id: 'clue_study',
      index: 8,
      title: 'Hồ Sơ & Chiếc Hộp Bí Mật',
      room: 'study',
      roomLabel: 'Phòng làm việc (Tầng 2)',
      digitIndex: 7,
      digitValue: '0',
      summary: 'Giải mã mật khẩu chữ từ nhật ký bị đốt (EMPTY): Số 0',
      found: false,
    },
  ];
}
