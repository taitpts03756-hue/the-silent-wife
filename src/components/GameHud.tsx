import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  BookOpen,
  Crosshair,
  FastForward,
  FileText,
  Flashlight,
  FlaskConical,
  Heart,
  KeyRound,
  MessageSquare,
  Package,
  Shovel,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
  Zap,
  ZapOff,
} from 'lucide-react';
import { HudSnapshot, InventoryItem, InventoryItemCategory } from '../game/types';
import jumpscareBrideImg from '../assets/images/jumpscare_bride_1797263391703.jpg';

interface GameHudProps {
  hud: HudSnapshot;
  mobileMode: boolean;
  onToggleMobileMode: () => void;
  onToggleMute: () => void;
  onSkipIntro: () => void;
  onExitCar: () => void;
  onOpenJournal: () => void;
  onSelectSlot: (idx: number) => void;
  onUseSlot: (idx: number) => void;
  onDropSelected: () => void;
}

function formatBatteryTime(percent: number): string {
  const totalSec = Math.max(0, Math.round((percent / 100) * 600));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function renderItemIcon(category: InventoryItemCategory) {
  switch (category) {
    case 'flashlight':
      return <Flashlight className="w-3.5 h-3.5 text-[#f2d08a]" />;
    case 'battery':
      return <BatteryCharging className="w-3.5 h-3.5 text-amber-400" />;
    case 'key':
      return <KeyRound className="w-3.5 h-3.5 text-[#ecc977]" />;
    case 'note':
      return <FileText className="w-3.5 h-3.5 text-sky-300" />;
    case 'shotgun_part':
      return <Package className="w-3.5 h-3.5 text-amber-300" />;
    case 'shotgun':
    case 'weapon':
      return <Crosshair className="w-3.5 h-3.5 text-red-400" />;
    case 'tool':
      return <Shovel className="w-3.5 h-3.5 text-zinc-200" />;
    case 'antidote':
    case 'puzzle':
      return <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />;
    default:
      return <Package className="w-3.5 h-3.5 text-[#d4a36a]" />;
  }
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  mobileMode,
  onToggleMobileMode,
  onToggleMute,
  onSkipIntro,
  onExitCar,
  onOpenJournal,
  onSelectSlot,
  onUseSlot,
  onDropSelected,
}) => {
  const [scareImgFailed, setScareImgFailed] = useState(false);

  const cluesFoundCount = hud.clues.filter((c) => c.found).length;
  const isIntroScene = hud.endingStage.startsWith('intro_');
  const isCinematicLock =
    hud.endingStage === 'intro_drive' ||
    hud.endingStage === 'intro_car_parked' ||
    hud.endingStage === 'intro_enter_house' ||
    hud.endingStage === 'intro_wife_downstairs' ||
    hud.endingStage === 'wake_up' ||
    hud.endingStage === 'hide_detect_peek' ||
    hud.endingStage === 'hide_jumpscare' ||
    hud.endingStage === 'hide_drag_out' ||
    hud.endingStage === 'hide_look_down' ||
    hud.endingStage === 'hide_blackout' ||
    hud.endingStage === 'caught_pounce' ||
    hud.endingStage === 'caught_fall' ||
    hud.endingStage === 'third_fall' ||
    hud.endingStage === 'third_approach' ||
    hud.endingStage === 'third_drag' ||
    hud.endingStage === 'third_throw' ||
    hud.endingStage === 'third_knife_darkness' ||
    hud.endingStage === 'third_final_frame' ||
    hud.endingStage === 'third_basement' ||
    hud.endingStage === 'third_blackout' ||
    hud.endingStage === 'true_cutscene' ||
    hud.endingStage === 'bad_offer_antidote' ||
    hud.endingStage === 'bad_wife_approach' ||
    hud.endingStage === 'bad_ending_retreat' ||
    hud.endingStage === 'escape_car_cutscene' ||
    hud.endingStage === 'escape_gameover_rush';

  const selectedItem: InventoryItem | null = hud.inventorySlots[hud.selectedSlot] ?? null;
  const lowBattery = hud.flashlightBattery <= 25;
  const criticalBattery = hud.flashlightBattery <= 12;

  useEffect(() => {
    // Keep scareImgFailed clean across restarts
    if (!hud.jumpScareActive) setScareImgFailed(false);
  }, [hud.jumpScareActive]);

  return (
    <>
      {hud.isHiding && (
        <div
          className="fixed inset-0 z-10 pointer-events-none transition-colors duration-300"
          style={{
            background: hud.hidingSpotThreat
              ? 'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(45,4,6,0.14) 0%, rgba(45,4,6,0.52) 68%, rgba(16,2,3,0.94) 100%)'
              : 'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(6,5,5,0.08) 0%, rgba(6,5,5,0.45) 68%, rgba(4,3,4,0.92) 100%)',
          }}
        />
      )}

      {hud.isHiding && hud.hidingSpotThreat && !isCinematicLock && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none rounded-lg border border-red-500/60 bg-[#1a0709]/92 px-4 py-2 text-center shadow-xl">
          <div className="text-xs font-semibold text-red-200 tracking-wide">
            Cô ấy đang rình sát bên ngoài chỗ trốn... Tắt đèn [F] & giữ im lặng!
          </div>
        </div>
      )}

      {/* Dark corner vignette for capture & collapse */}
      {hud.vignetteOpacity > 0.01 && (
        <div
          className="fixed inset-0 z-30 pointer-events-none"
          style={{
            opacity: hud.vignetteOpacity,
            background:
              'radial-gradient(circle at center, transparent 24%, rgba(6, 2, 3, 0.72) 66%, rgba(0, 0, 0, 0.98) 95%)',
          }}
        />
      )}

      {/* VHS / Static glitch noise overlay */}
      {hud.staticNoiseOpacity > 0.01 && (
        <div
          className="fixed inset-0 z-30 pointer-events-none animate-vhs"
          style={{
            opacity: hud.staticNoiseOpacity,
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0px, rgba(0,0,0,0.42) 2px, rgba(190,25,25,0.18) 4px, transparent 6px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, transparent 3px, rgba(0,0,0,0.22) 5px)',
          }}
        />
      )}

      {/* Blackout fade layer */}
      {hud.blackoutOpacity > 0.01 && (
        <div
          className="fixed inset-0 z-40 pointer-events-none bg-black transition-opacity duration-300 flex items-center justify-center p-6"
          style={{ opacity: hud.blackoutOpacity }}
        >
          {hud.blackoutWhisper && hud.blackoutOpacity > 0.45 && (
            <p className="font-display text-2xl md:text-4xl italic text-[#ede4dc] text-center tracking-wide drop-shadow-lg">
              “{hud.blackoutWhisper}”
            </p>
          )}
        </div>
      )}

      {/* Top HUD Bar */}
      <div className="fixed top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-20 flex items-start justify-between gap-2 sm:gap-4 pointer-events-none">
        {!isIntroScene ? (
          <div className="bg-[#0e0c0f]/90 border border-white/10 rounded-lg px-3 py-2 sm:px-4 sm:py-2.5 text-[11px] sm:text-xs text-[#dfd8d0] max-w-[66vw] sm:max-w-sm">
            <div className="flex items-center gap-2 font-medium text-[#f5efe8] truncate">
              <span className="truncate">{hud.currentRoomLabel}</span>
            </div>

            <div className="flex items-center gap-1.5 mt-1 text-[#ada49b]">
              <span className="inline-flex items-center gap-1 whitespace-nowrap" aria-label={`Còn ${hud.lives}/${hud.maxLives} mạng`}>
                <span className="text-[#9e958d] mr-0.5">Mạng</span>
                {Array.from({ length: hud.maxLives }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${
                      idx < hud.lives ? 'fill-red-500 text-red-500' : 'text-white/20'
                    }`}
                  />
                ))}
              </span>
              {hud.powerOutageActive && (
                <span className="inline-flex items-center gap-1 rounded border border-red-500/45 bg-red-950/70 px-1.5 py-0.5 text-[10px] font-medium text-red-200 ml-1">
                  <ZapOff className="w-3 h-3 text-red-400" />
                  Mất điện
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#0e0c0f]/85 border border-white/10 rounded-lg px-3 py-1.5 text-[11px] sm:text-xs text-[#cfd6e0]">
            {hud.endingStage === 'intro_yard' ? hud.currentRoomLabel : 'Mở đầu · Trở về nhà'}
          </div>
        )}

        {!hud.pointerLocked && hud.phase === 'playing' && !isCinematicLock && !mobileMode && (
          <div className="hidden lg:block bg-[#0e0c0f]/90 border border-white/15 rounded-lg px-4 py-2 text-xs text-[#e5ddd4]">
            Nhấp chuột vào màn hình để khóa góc nhìn · ESC để mở con trỏ
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          {isIntroScene && (
            <button
              type="button"
              onClick={onSkipIntro}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium bg-[#0e0c0f]/90 hover:bg-[#1c181f] border border-white/15 rounded-lg text-[#e7e2dd] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Bỏ qua</span>
            </button>
          )}
          {!isIntroScene && (
            <button
              type="button"
              onClick={onOpenJournal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-2 text-xs font-medium bg-[#0e0c0f]/90 hover:bg-[#1a161b] border border-white/12 rounded-lg text-[#e7e2dd] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#d4a36a]" />
              <span>[J] Nhật Ký</span>
              <span className="font-mono-num text-[11px] text-[#e6c990] ml-0.5">
                ({cluesFoundCount}/8)
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMobileMode}
            className={`min-w-[40px] min-h-[40px] p-2 border rounded-lg transition-colors cursor-pointer flex items-center justify-center ${
              mobileMode
                ? 'bg-[#2a1d1f]/95 border-[#d4a36a]/55 text-[#f3dfb8]'
                : 'bg-[#0e0c0f]/90 hover:bg-[#1a161b] border-white/10 text-[#b5ada5]'
            }`}
            aria-label={mobileMode ? 'Tắt điều khiển cảm ứng' : 'Bật điều khiển cảm ứng'}
            title={mobileMode ? 'Chế độ cảm ứng: Bật' : 'Chế độ cảm ứng: Tắt'}
          >
            <Smartphone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="min-w-[40px] min-h-[40px] p-2 bg-[#0e0c0f]/90 hover:bg-[#1a161b] border border-white/10 rounded-lg text-[#e7e2dd] transition-colors cursor-pointer flex items-center justify-center"
            aria-label={hud.soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {hud.soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Smartphone SMS Notification Card during Story Intro */}
      {hud.phoneNotification && (
        <div
          className={`fixed top-16 sm:top-20 right-3 sm:right-6 z-30 pointer-events-none w-[min(320px,88vw)] rounded-2xl border px-4 py-3.5 shadow-2xl ${
            hud.phoneNotification.isUnknown
              ? 'bg-[#17090c]/96 border-red-500/65'
              : 'bg-[#0c111d]/96 border-slate-400/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MessageSquare
                className={`w-4 h-4 ${
                  hud.phoneNotification.isUnknown ? 'text-red-400' : 'text-rose-300'
                }`}
              />
              <span
                className={`text-xs font-semibold tracking-wide ${
                  hud.phoneNotification.isUnknown ? 'text-red-200' : 'text-[#f8e7ea]'
                }`}
              >
                {hud.phoneNotification.sender}
              </span>
            </div>
            <span className="font-mono-num text-[11px] text-slate-400">
              {hud.phoneNotification.time}
            </span>
          </div>
          <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-100">
            {hud.phoneNotification.lines.map((line, i) => (
              <p key={i} className={hud.phoneNotification?.isUnknown ? 'text-red-100 font-medium' : ''}>
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Center Warning Card at End of Story Intro */}
      {hud.introWarningBanner && (
        <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center bg-black/65 px-4">
          <div className="rounded-lg border border-red-600/60 bg-[#0d0507]/95 px-7 py-5 text-center shadow-2xl">
            <p className="font-display text-xl sm:text-3xl font-bold tracking-[0.2em] text-red-400">
              {hud.introWarningBanner}
            </p>
          </div>
        </div>
      )}

      {/* Clickable Exit Car Prompt */}
      {hud.endingStage === 'intro_car_parked' && hud.promptText && (
        <div className="fixed inset-0 z-20 pointer-events-none flex items-center justify-center">
          <button
            type="button"
            onClick={onExitCar}
            className="pointer-events-auto mt-20 bg-[#0e0c0f]/94 hover:bg-[#1e1820] border border-[#f2ca7e]/45 rounded-xl px-5 py-3 text-center transition-colors cursor-pointer shadow-xl"
          >
            <div className="text-sm font-semibold text-[#f7f1e8]">
              <span className="font-mono-num text-[#f2ca7e] mr-2">[E]</span>
              {hud.promptText}
            </div>
            {hud.promptSub && (
              <div className="text-xs text-[#c7bdb3] mt-0.5">{hud.promptSub}</div>
            )}
          </button>
        </div>
      )}

      {hud.shotgunReadyBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[min(440px,92vw)] rounded-lg border border-red-500/60 bg-[#120b0d]/95 px-5 py-3.5 text-center shadow-2xl">
          <div className="font-serif text-base sm:text-lg font-bold tracking-[0.18em] text-amber-200">
            SHOTGUN ĐÃ SẴN SÀNG
          </div>
          <div className="mt-1 font-mono-num text-xs font-semibold text-red-300">
            Đạn còn lại: {hud.inventory.shotgunAmmo} / 1
          </div>
          <div className="mt-1 text-xs text-zinc-300">
            Bạn chỉ có một cơ hội. Hãy lựa chọn thật cẩn thận.
          </div>
        </div>
      )}

      {hud.endingStage === 'escape_chase' && hud.escapeTimer !== null && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center text-center">
          <div className="rounded border border-red-600/80 bg-red-950/88 px-6 py-2.5 shadow-[0_0_32px_rgba(185,28,28,0.65)]">
            <div className="text-xs sm:text-sm font-black uppercase tracking-[0.28em] text-red-200">
              CHẠY NGAY ĐI!!!
            </div>
            <div className="mt-0.5 font-mono-num text-3xl sm:text-4xl font-bold tracking-wider text-white">
              00:{String(Math.max(0, Math.ceil(hud.escapeTimer))).padStart(2, '0')}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-300">
              CÔ ẤY SẮP TỈNH LẠI
            </div>
          </div>
        </div>
      )}

      {hud.powerBanner && (
        <div className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[min(460px,92vw)]">
          <div
            className={`rounded-xl border px-5 py-3.5 text-center shadow-2xl ${
              hud.powerBanner.type === 'out'
                ? 'border-red-500/75 bg-[#190609]/96 shadow-[0_0_32px_rgba(220,38,38,0.45)]'
                : 'border-emerald-400/75 bg-[#061812]/96 shadow-[0_0_32px_rgba(16,185,129,0.42)]'
            }`}
          >
            <div
              className={`inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold tracking-[0.08em] ${
                hud.powerBanner.type === 'out' ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {hud.powerBanner.type === 'out' ? (
                <ZapOff className="w-5 h-5 text-red-400 shrink-0" />
              ) : (
                <Zap className="w-5 h-5 text-emerald-400 shrink-0" />
              )}
              <span>{hud.powerBanner.title}</span>
            </div>
            <div
              className={`mt-1 text-xs sm:text-[13px] ${
                hud.powerBanner.type === 'out' ? 'text-red-100/90' : 'text-emerald-100/90'
              }`}
            >
              {hud.powerBanner.subtitle}
            </div>
          </div>
        </div>
      )}

      {hud.systemAlert && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#171113]/92 border border-red-400/25 rounded-lg px-4 py-2 text-xs font-medium text-[#f4e9e4] max-w-lg text-center">
          {hud.systemAlert}
        </div>
      )}

      {hud.phase === 'playing' && !hud.jumpScareActive && !isCinematicLock && (
        <div className="fixed inset-0 z-10 pointer-events-none flex flex-col items-center justify-center">
          {hud.activeWeapon === 'shotgun' ? (
            <div className="relative flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border border-red-400/80" />
              <div className="absolute w-1.5 h-1.5 rounded-full bg-red-400" />
            </div>
          ) : hud.activeWeapon === 'stun_gun' ? (
            <div className="relative flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border border-sky-400/85" />
              <div className="absolute w-1.5 h-1.5 rounded-full bg-sky-300" />
            </div>
          ) : hud.activeWeapon === 'tranq_dart' ? (
            <div className="relative flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border border-amber-400/85" />
              <div className="absolute w-1.5 h-1.5 rounded-full bg-amber-300" />
            </div>
          ) : (
            <div
              className={`w-1.5 h-1.5 rounded-full transition-transform duration-150 ${
                hud.promptText ? 'bg-[#f4d799] scale-150' : 'bg-white/65'
              }`}
            />
          )}
          {hud.endingStage === 'escape_confront' && hud.inventory.shotgunAmmo > 0 && (
            <div className="mt-4 rounded border border-red-500/45 bg-black/75 px-3.5 py-1.5 text-xs font-semibold text-red-200">
              Ngắm vào cô ấy và nhấn [Chuột Trái] hoặc [Space] để bắn (1 / 1)
            </div>
          )}
          {hud.activeWeapon === 'stun_gun' && hud.endingStage === 'none' && !mobileMode && (
            <div className="mt-3 rounded border border-sky-400/40 bg-black/70 px-3 py-1 text-[11px] font-medium text-sky-200">
              [Chuột Trái / Space] Bắn Điện ({hud.inventory.stunGunCharges}/2)
            </div>
          )}
          {hud.activeWeapon === 'tranq_dart' && hud.endingStage === 'none' && !mobileMode && (
            <div className="mt-3 rounded border border-amber-400/40 bg-black/70 px-3 py-1 text-[11px] font-medium text-amber-200">
              [Chuột Trái / Space] Phi Tiêu Thuốc Mê ({hud.inventory.tranqDartCount})
            </div>
          )}
          {hud.promptText && (
            <div className="mt-5 bg-[#0e0c0f]/92 border border-white/15 rounded-lg px-4 py-2 text-center">
              <div className="text-xs font-semibold text-[#f7f1e8]">
                <span className="font-mono-num text-[#f2ca7e] mr-1.5">[E]</span>
                {hud.promptText}
              </div>
              {hud.promptSub && (
                <div className="text-[11px] text-[#b4aba2] mt-0.5">{hud.promptSub}</div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom HUD */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-[35] flex flex-col items-center gap-2 pointer-events-none ${
          mobileMode
            ? 'bottom-36 sm:bottom-32 w-[min(480px,90vw)]'
            : 'bottom-3.5 w-[min(680px,calc(100vw-240px))] min-w-[320px]'
        }`}
      >
        {hud.wifeDialogue && (
          <div className="bg-[#120d0f]/92 border border-white/12 rounded-lg px-4 sm:px-5 py-2 text-center max-w-xl">
            <span className="text-xs font-semibold text-[#e69c9c] mr-2">Người vợ:</span>
            <span className="text-xs sm:text-sm italic text-[#f3ece4]">“{hud.wifeDialogue}”</span>
          </div>
        )}

        {hud.protagonistDialogue && (
          <div className="bg-[#0c1018]/92 border border-slate-400/20 rounded-lg px-4 sm:px-5 py-2 text-center max-w-xl">
            <span className="text-xs font-semibold text-[#9fc3e8] mr-2">Tôi:</span>
            <span className="text-xs sm:text-sm italic text-[#eef4fa]">“{hud.protagonistDialogue}”</span>
          </div>
        )}

        {/* 3-Slot Inventory Hotbar */}
        {!isIntroScene && !isCinematicLock && (
          <div className="pointer-events-auto flex items-center gap-1.5 w-full max-w-[380px] sm:w-auto sm:max-w-none bg-[#0e0c0f]/92 border border-white/12 rounded-lg p-1.5 shadow-lg">
            {hud.inventorySlots.map((slotItem, idx) => {
              const isSelected = hud.selectedSlot === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (isSelected && slotItem) {
                      onUseSlot(idx);
                    } else {
                      onSelectSlot(idx);
                    }
                  }}
                  title={
                    slotItem
                      ? `${slotItem.label}${slotItem.description ? ` — ${slotItem.description}` : ''}`
                      : `Ô túi đồ ${idx + 1} (Trống)`
                  }
                  className={`relative flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer min-w-0 flex-1 sm:flex-none sm:min-w-[132px] max-w-[170px] ${
                    isSelected
                      ? 'border-[#d4a36a]/85 bg-[#251d17] text-[#f7eee0]'
                      : 'border-white/10 bg-white/[0.03] text-[#c7bdb3] hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="font-mono-num text-[10px] text-[#a59b90] shrink-0">
                    [{idx + 1}]
                  </span>
                  {slotItem ? (
                    <>
                      <span className="shrink-0">{renderItemIcon(slotItem.category)}</span>
                      <span className="text-[11px] font-medium truncate">{slotItem.label}</span>
                    </>
                  ) : (
                    <span className="text-[11px] text-[#6d655e] italic">Trống</span>
                  )}
                </button>
              );
            })}
            {selectedItem && selectedItem.droppable !== false && (
              <button
                type="button"
                onClick={onDropSelected}
                title="Đặt vật phẩm đang chọn xuống sàn [Q]"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-white/12 bg-white/[0.04] hover:bg-red-950/50 hover:border-red-500/40 text-[11px] text-[#d5ccc2] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span className="hidden sm:inline">[Q] Bỏ</span>
              </button>
            )}
          </div>
        )}

        {/* Mobile Stamina / Noise / Battery Compact Strip */}
        {mobileMode && !isCinematicLock && (
          <div className="bg-[#0e0c0f]/90 border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-3 text-[10px]">
            <div className="flex items-center gap-1">
              <span className="text-[#9e958d]">Lực</span>
              <div className="w-12 h-1.5 bg-white/10 rounded-sm overflow-hidden">
                <div className="h-full bg-[#dcd4c8]" style={{ width: `${hud.stamina}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[#9e958d]">Ồn</span>
              <div className="w-10 h-1.5 bg-white/10 rounded-sm overflow-hidden">
                <div
                  className={`h-full ${hud.noiseLevel > 65 ? 'bg-red-500' : 'bg-amber-400/80'}`}
                  style={{ width: `${hud.noiseLevel}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1 font-mono-num">
              <Flashlight className="w-3 h-3 text-[#f2d08a]" />
              <span className={criticalBattery ? 'text-red-400' : lowBattery ? 'text-amber-300' : 'text-[#e5ddd4]'}>
                {Math.round(hud.flashlightBattery)}%
              </span>
            </div>
          </div>
        )}

        {/* Desktop Stamina, Noise, Battery & Quick Keys Bar */}
        {!mobileMode && !isCinematicLock && (
          <div className="w-full bg-[#0e0c0f]/90 border border-white/10 rounded-lg px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#cfc7bf]">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[#9e958d]">Thể lực</span>
                <div className="w-16 h-1.5 bg-white/10 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#dcd4c8] transition-all duration-150"
                    style={{ width: `${hud.stamina}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#9e958d]">Ồn</span>
                <div className="w-14 h-1.5 bg-white/10 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.noiseLevel > 65 ? 'bg-red-500' : 'bg-amber-400/80'
                    }`}
                    style={{ width: `${hud.noiseLevel}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={criticalBattery ? 'text-red-400 font-semibold' : lowBattery ? 'text-amber-300' : 'text-[#9e958d]'}>
                  Pin
                </span>
                <div className="w-16 h-1.5 bg-white/10 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      criticalBattery
                        ? 'bg-red-500'
                        : lowBattery
                          ? 'bg-amber-400'
                          : 'bg-emerald-400/85'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.flashlightBattery))}%` }}
                  />
                </div>
                <span className="font-mono-num text-[11px] text-[#ded6cc] tabular-nums">
                  {Math.round(hud.flashlightBattery)}% · {formatBatteryTime(hud.flashlightBattery)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-[11px] text-[#b5ada5] whitespace-nowrap">
              <span className="inline-flex items-center gap-1">
                <Flashlight className="w-3.5 h-3.5" />
                <span className={hud.flashlightOn ? 'text-[#f2d08a]' : 'text-[#7c756f]'}>
                  [F] {hud.flashlightOn ? 'Bật' : 'Tắt'}
                </span>
              </span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span className={hud.isCrouching ? 'text-emerald-300' : ''}>
                [C] {hud.isCrouching ? 'Cúi' : 'Đứng'}
              </span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span>[R] Thay pin</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Right Author Attribution */}
      <div
        className={`fixed right-4 z-20 pointer-events-none select-none font-medium tracking-[0.06em] text-[#cfc6be]/75 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
          mobileMode && !isCinematicLock
            ? 'bottom-1 text-[10px] leading-none'
            : 'bottom-2.5 text-[11px]'
        }`}
      >
        Tác giả: Trần Tài
      </div>

      {/* Sudden Full-Screen Jumpscare */}
      {hud.jumpScareActive && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black overflow-hidden">
          {!scareImgFailed ? (
            <img
              src={jumpscareBrideImg}
              alt="Khuôn mặt kinh dị của người vợ"
              onError={() => setScareImgFailed(true)}
              className="w-full h-full object-cover animate-jumpscare"
            />
          ) : (
            <div className="w-full h-full bg-radial from-red-950 via-black to-black animate-jumpscare" />
          )}
          <div className="absolute inset-0 bg-red-700/25 mix-blend-multiply animate-vhs" />
          {hud.jumpScareCaption && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 text-center px-6">
              <p className="font-display text-3xl md:text-5xl font-bold tracking-wider text-red-100 drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]">
                {hud.jumpScareCaption}
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
};
