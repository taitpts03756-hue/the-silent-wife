import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, Crosshair, Flashlight, Footprints, Hand } from 'lucide-react';

interface MobileControlsProps {
  visible: boolean;
  hasPrompt: boolean;
  promptLabel: string | null;
  flashlightOn: boolean;
  isCrouching: boolean;
  hasShotgun?: boolean;
  shotgunAmmo?: number;
  activeWeapon?: 'none' | 'shotgun' | 'stun_gun' | 'tranq_dart';
  stunGunCharges?: number;
  tranqDartCount?: number;
  onMove: (forward: number, strafe: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onInteract: () => void;
  onFireShotgun?: () => void;
  onToggleFlashlight: () => void;
  onToggleCrouch: () => void;
  onSprintChange: (active: boolean) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  visible,
  hasPrompt,
  promptLabel,
  flashlightOn,
  isCrouching,
  hasShotgun = false,
  shotgunAmmo = 0,
  activeWeapon = 'none',
  stunGunCharges = 0,
  tranqDartCount = 0,
  onMove,
  onLookDelta,
  onInteract,
  onFireShotgun,
  onToggleFlashlight,
  onToggleCrouch,
  onSprintChange,
}) => {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintToggle, setSprintToggle] = useState(false);

  const stickRef = useRef<HTMLDivElement | null>(null);
  const stickTouchIdRef = useRef<number | null>(null);
  const lookTouchIdRef = useRef<number | null>(null);
  const lastLookPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const skipClickUntilRef = useRef<number>(0);

  useEffect(() => {
    if (!visible && sprintToggle) {
      setSprintToggle(false);
      onSprintChange(false);
    }
  }, [visible, sprintToggle, onSprintChange]);

  const makeTouchHandlers = (action: () => void) => ({
    onTouchStart: (e: React.TouchEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      skipClickUntilRef.current = performance.now() + 450;
      action();
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (performance.now() < skipClickUntilRef.current) return;
      action();
    },
  });

  if (!visible) return null;

  const MAX_RADIUS = 44;

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnobOffset({ x: dx, y: dy });
    onMove(-dy / MAX_RADIUS, dx / MAX_RADIUS);
  };

  const resetStick = () => {
    stickTouchIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleStickTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    stickTouchIdRef.current = t.identifier;
    updateStickFromClient(t.clientX, t.clientY);
  };

  const handleStickTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const id = stickTouchIdRef.current;
    if (id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === id) {
        updateStickFromClient(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleStickTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const id = stickTouchIdRef.current;
    if (id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === id) {
        resetStick();
        break;
      }
    }
  };

  const handleLookTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    lookTouchIdRef.current = t.identifier;
    lastLookPosRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleLookTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const id = lookTouchIdRef.current;
    if (id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === id) {
        const dx = t.clientX - lastLookPosRef.current.x;
        const dy = t.clientY - lastLookPosRef.current.y;
        lastLookPosRef.current = { x: t.clientX, y: t.clientY };
        onLookDelta(dx, dy);
        break;
      }
    }
  };

  const handleLookTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const id = lookTouchIdRef.current;
    if (id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === id) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  const toggleSprint = () => {
    const next = !sprintToggle;
    setSprintToggle(next);
    onSprintChange(next);
  };

  return (
    <>
      {/* Full-viewport touch-look drag zone */}
      <div
        className="fixed inset-0 z-10 touch-none select-none"
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
        aria-hidden="true"
      />

      {/* Left Virtual Thumbstick */}
      <div
        ref={stickRef}
        onTouchStart={handleStickTouchStart}
        onTouchMove={handleStickTouchMove}
        onTouchEnd={handleStickTouchEnd}
        onTouchCancel={handleStickTouchEnd}
        className="fixed bottom-6 left-5 z-20 w-28 h-28 rounded-full bg-[#0d0b0e]/75 border border-white/20 flex items-center justify-center touch-none select-none"
        aria-label="Cần điều khiển di chuyển"
      >
        <div className="absolute inset-2 rounded-full border border-white/10 pointer-events-none" />
        <div
          className="w-12 h-12 rounded-full bg-[#e6dcd0]/25 border border-white/45 pointer-events-none"
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
        />
      </div>

      {/* Right Thumb Action Buttons */}
      <div className="fixed bottom-6 right-5 z-20 flex flex-col items-end gap-3 touch-none select-none">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            {...makeTouchHandlers(onToggleFlashlight)}
            className={`min-w-[48px] min-h-[48px] px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              flashlightOn
                ? 'bg-[#2a2112]/90 border-[#e6c990]/55 text-[#f6d992]'
                : 'bg-[#0e0c0f]/82 border-white/15 text-[#9e958d]'
            }`}
            aria-label="Bật hoặc tắt đèn pin"
          >
            <Flashlight className="w-4 h-4" />
            <span>Đèn</span>
          </button>

          <button
            type="button"
            {...makeTouchHandlers(onToggleCrouch)}
            className={`min-w-[48px] min-h-[48px] px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              isCrouching
                ? 'bg-emerald-950/90 border-emerald-400/55 text-emerald-300'
                : 'bg-[#0e0c0f]/82 border-white/15 text-[#b5ada5]'
            }`}
            aria-label="Cúi người hoặc đứng"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>{isCrouching ? 'Đang cúi' : 'Cúi'}</span>
          </button>

          <button
            type="button"
            {...makeTouchHandlers(toggleSprint)}
            className={`min-w-[48px] min-h-[48px] px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
              sprintToggle
                ? 'bg-[#5a1418]/90 border-red-400/60 text-red-100'
                : 'bg-[#0e0c0f]/82 border-white/15 text-[#b5ada5]'
            }`}
            aria-label="Bật hoặc tắt chạy nhanh"
          >
            <Footprints className="w-4 h-4" />
            <span>Chạy</span>
          </button>
        </div>

        {onFireShotgun && activeWeapon !== 'none' && (
          <button
            type="button"
            {...makeTouchHandlers(onFireShotgun)}
            className={`min-h-[52px] min-w-[148px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-white shadow-xl cursor-pointer ${
              activeWeapon === 'stun_gun'
                ? 'border-sky-300/80 bg-sky-700/95'
                : activeWeapon === 'tranq_dart'
                  ? 'border-amber-300/80 bg-amber-700/95'
                  : 'border-amber-300/80 bg-red-800/95'
            }`}
            aria-label="Sử dụng vũ khí"
          >
            <Crosshair className="w-4 h-4 shrink-0" />
            <span>
              {activeWeapon === 'stun_gun'
                ? `Bắn Điện (${stunGunCharges}/2)`
                : activeWeapon === 'tranq_dart'
                  ? `Phi Tiêu (${tranqDartCount})`
                  : `Bắn Shotgun (${shotgunAmmo}/1)`}
            </span>
          </button>
        )}

        <button
          type="button"
          {...makeTouchHandlers(onInteract)}
          className={`min-h-[52px] min-w-[128px] max-w-[190px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
            hasPrompt
              ? 'bg-[#8e141b]/95 border-[#f2ca7e]/80 text-[#fff6e6] shadow-lg'
              : 'bg-[#0e0c0f]/82 border-white/20 text-[#b7afa7]'
          }`}
          aria-label="Tương tác vật phẩm"
        >
          <Hand className="w-4 h-4 shrink-0" />
          <span className="truncate">{promptLabel ?? 'Tương tác'}</span>
        </button>
      </div>
    </>
  );
};
