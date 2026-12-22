import React, { useEffect, useState } from 'react';
import { ChevronRight, Info, Keyboard, Music, Volume2, VolumeX, X } from 'lucide-react';

type SettingsSection = 'sfx' | 'music' | 'controls' | 'about';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  soundMuted: boolean;
  onToggleMute: () => void;
  sfxVolume: number;
  onChangeSfxVolume: (volume: number) => void;
  onTestSfx: () => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
  onTestMusic: () => void;
}

const CONTROLS = [
  { keys: 'WASD / Cần trái', action: 'Di chuyển' },
  { keys: 'Chuột / Vuốt', action: 'Xoay góc nhìn' },
  { keys: 'Shift / Chạy', action: 'Chạy nhanh (gây tiếng ồn)' },
  { keys: 'C / Cúi', action: 'Cúi người đi khẽ' },
  { keys: 'F / Đèn', action: 'Bật / tắt đèn pin' },
  { keys: 'R', action: 'Thay pin đèn pin dự phòng' },
  { keys: '1 / 2 / 3', action: 'Chọn / dùng ô túi đồ (3 ô)' },
  { keys: 'Q', action: 'Đặt vật phẩm đang chọn xuống sàn' },
  { keys: 'J', action: 'Mở Nhật Ký & Ghép Nối Ký Ức' },
  { keys: 'E / Chạm', action: 'Tương tác / Ẩn nấp (tủ, gầm giường, rèm...)' },
  { keys: 'Chuột Trái / Space', action: 'Bắn Shotgun (khi lắp đủ mảnh)' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  soundMuted,
  onToggleMute,
  sfxVolume,
  onChangeSfxVolume,
  onTestSfx,
  musicVolume,
  onChangeMusicVolume,
  onTestMusic,
}) => {
  const [expanded, setExpanded] = useState<SettingsSection | null>(null);

  useEffect(() => {
    if (!open) {
      setExpanded(null);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleSection = (section: SettingsSection) => {
    setExpanded((prev) => (prev === section ? null : section));
  };

  const sfxPercent = Math.round(sfxVolume * 100);
  const musicPercent = Math.round(musicVolume * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 px-4 py-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[660px] rounded-2xl border border-white/15 bg-[#09080a] text-[#ede8e2] shadow-[0_28px_90px_rgba(0,0,0,0.95)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header matching reference card */}
        <div className="relative px-6 pt-6 pb-5 border-b border-white/10 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="absolute right-4 top-4 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#9e958d] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <h2
            id="settings-modal-title"
            className="text-xl sm:text-2xl font-bold tracking-[0.14em] text-[#cf2328]"
          >
            SETTINGS
          </h2>
          <p className="mt-1 text-xs tracking-[0.22em] text-[#8d857e]">
            THE SILENT WIFE
          </p>
        </div>

        {/* 4 Structured Rows */}
        <div className="divide-y divide-white/10">
          {/* 1. Sound Effects */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection('sfx')}
              aria-expanded={expanded === 'sfx'}
              className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Volume2 className="w-5 h-5 text-[#cf2328] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#f3eee8]">
                    Âm thanh (Sound Effects)
                  </div>
                  <div className="text-xs text-[#8d857e] mt-0.5">
                    Âm lượng hiệu ứng âm thanh trong game.
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-[#8d857e] shrink-0 transition-transform duration-150 ${
                  expanded === 'sfx' ? 'rotate-90 text-[#cf2328]' : ''
                }`}
              />
            </button>

            {expanded === 'sfx' && (
              <div className="px-6 pb-5 pt-2 bg-white/[0.02] space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="sfx-volume-slider" className="text-xs text-[#cfc7bf]">
                    Âm lượng hiệu ứng
                  </label>
                  <span className="font-mono-num text-xs font-semibold text-[#f2e8df]">
                    {soundMuted ? 'Tắt' : `${sfxPercent}%`}
                  </span>
                </div>
                <input
                  id="sfx-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={sfxPercent}
                  onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                  className="w-full accent-[#b91c1c] cursor-pointer"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-white/15 bg-[#141115] hover:bg-[#1e1920] text-[#ede8e2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {soundMuted ? <VolumeX className="w-4 h-4 text-[#cf2328]" /> : <Volume2 className="w-4 h-4 text-[#cf2328]" />}
                    <span>{soundMuted ? 'Bật lại toàn bộ âm thanh' : 'Tắt tiếng toàn bộ'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onTestSfx}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-red-500/35 bg-[#200d10] hover:bg-[#2d1216] text-[#f5d8d8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Nghe thử hiệu ứng
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 2. Background Music */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection('music')}
              aria-expanded={expanded === 'music'}
              className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Music className="w-5 h-5 text-[#cf2328] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#f3eee8]">
                    Nhạc nền (Background Music)
                  </div>
                  <div className="text-xs text-[#8d857e] mt-0.5">
                    Âm lượng nhạc nền và nhạc không khí kinh dị.
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-[#8d857e] shrink-0 transition-transform duration-150 ${
                  expanded === 'music' ? 'rotate-90 text-[#cf2328]' : ''
                }`}
              />
            </button>

            {expanded === 'music' && (
              <div className="px-6 pb-5 pt-2 bg-white/[0.02] space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="music-volume-slider" className="text-xs text-[#cfc7bf]">
                    Âm lượng nhạc nền &amp; không khí
                  </label>
                  <span className="font-mono-num text-xs font-semibold text-[#f2e8df]">
                    {soundMuted ? 'Tắt' : `${musicPercent}%`}
                  </span>
                </div>
                <input
                  id="music-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={musicPercent}
                  onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                  className="w-full accent-[#b91c1c] cursor-pointer"
                />
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onTestMusic}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-red-500/35 bg-[#200d10] hover:bg-[#2d1216] text-[#f5d8d8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Nghe thử nhạc nền
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3. Controls */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection('controls')}
              aria-expanded={expanded === 'controls'}
              className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Keyboard className="w-5 h-5 text-[#cf2328] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#f3eee8]">
                    Phím điều khiển (Controls)
                  </div>
                  <div className="text-xs text-[#8d857e] mt-0.5">
                    Hiển thị các phím và chức năng điều khiển.
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-[#8d857e] shrink-0 transition-transform duration-150 ${
                  expanded === 'controls' ? 'rotate-90 text-[#cf2328]' : ''
                }`}
              />
            </button>

            {expanded === 'controls' && (
              <div className="px-6 pb-5 pt-3 bg-white/[0.02]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {CONTROLS.map((ctrl) => (
                    <div key={ctrl.keys} className="flex items-center gap-3 min-w-0">
                      <kbd className="font-mono-num text-[11px] font-medium px-2.5 py-1 rounded bg-[#181419] border border-white/15 border-b-2 border-b-black/80 text-[#f3ede6] whitespace-nowrap shrink-0">
                        {ctrl.keys}
                      </kbd>
                      <span className="text-xs text-[#c7beb6] truncate">{ctrl.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. About / Game Information */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection('about')}
              aria-expanded={expanded === 'about'}
              className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Info className="w-5 h-5 text-[#cf2328] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-semibold text-[#f3eee8]">
                    Thông tin trò chơi (About)
                  </div>
                  <div className="text-xs text-[#8d857e] mt-0.5">
                    Tên game, phiên bản, giới thiệu và nhà phát triển.
                  </div>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-[#8d857e] shrink-0 transition-transform duration-150 ${
                  expanded === 'about' ? 'rotate-90 text-[#cf2328]' : ''
                }`}
              />
            </button>

            {expanded === 'about' && (
              <div className="px-6 pb-5 pt-3 bg-white/[0.02] space-y-3 text-xs sm:text-[13px] leading-relaxed text-[#d2cac2]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#a59c94]">
                  <span className="font-semibold text-[#f3eee8]">THE SILENT WIFE</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">Phiên bản 1.0</span>
                  <span aria-hidden="true">·</span>
                  <span>Tác giả: Trần Tài</span>
                </div>
                <p>
                  Khi màn đêm buông xuống, người vợ trong chiếc váy cưới trắng tinh đang bước chậm rãi từ cầu thang tầng trên xuống.
                  Hãy khám phá ngôi nhà để giải mã mật khẩu két sắt lấy{' '}
                  <span className="text-[#a7e3c5] font-medium">Thuốc Giải</span>, nhưng bạn sẽ không bao giờ đoán trước được lúc nào chiếc váy ấy nhuốm{' '}
                  <span className="text-[#ef6464] font-medium">màu đỏ máu</span>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-end bg-[#070608]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 text-xs font-medium text-[#ede8e2] bg-[#161318] hover:bg-[#221c25] border border-white/15 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
