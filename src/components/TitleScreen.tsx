import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { SettingsModal } from './SettingsModal';

interface TitleScreenProps {
  onStart: () => void;
  soundMuted: boolean;
  onToggleMute: () => void;
  sfxVolume: number;
  onChangeSfxVolume: (volume: number) => void;
  onTestSfx: () => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
  onTestMusic: () => void;
}

const LOBBY_BGM_SRC =
  '/assets/aistudio/1797499171354_113768919064799142_1314836871382654733_89163b4c.mp3';
const CUTOUT_LOGO_SRC =
  '/assets/aistudio/a905c10f-5300-4290-ac08-0990ebee5e98__1__a4e93ccb.png';

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  soundMuted,
  onToggleMute,
  sfxVolume,
  onChangeSfxVolume,
  onTestSfx,
  musicVolume,
  onChangeMusicVolume,
  onTestMusic,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exitedScreen, setExitedScreen] = useState(false);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [bgmBlocked, setBgmBlocked] = useState(false);
  const lobbyAudioRef = useRef<HTMLAudioElement | null>(null);

  const tryPlayLobbyBgm = useCallback(() => {
    const audio = lobbyAudioRef.current;
    if (!audio || exitedScreen) return;
    audio.muted = soundMuted;
    audio.volume = soundMuted ? 0 : Math.max(0, Math.min(1, musicVolume));
    if (soundMuted || musicVolume <= 0) {
      return;
    }
    if (!audio.paused) {
      setBgmPlaying(true);
      setBgmBlocked(false);
      return;
    }
    try {
      const playResult = audio.play();
      if (playResult && typeof playResult.then === 'function') {
        playResult
          .then(() => {
            setBgmPlaying(true);
            setBgmBlocked(false);
          })
          .catch(() => {
            setBgmPlaying(false);
            setBgmBlocked(true);
          });
      }
    } catch {
      setBgmPlaying(false);
      setBgmBlocked(true);
    }
  }, [exitedScreen, musicVolume, soundMuted]);

  useEffect(() => {
    const audio = lobbyAudioRef.current;
    if (!audio) return;

    const handlePlay = () => {
      setBgmPlaying(true);
      setBgmBlocked(false);
    };
    const handlePause = () => {
      setBgmPlaying(false);
    };
    const handleAudioError = () => {
      setBgmPlaying(false);
      setBgmBlocked(true);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('playing', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleAudioError);

    tryPlayLobbyBgm();

    const unlockEvents: (keyof WindowEventMap)[] = [
      'pointerdown',
      'mousedown',
      'touchstart',
      'click',
      'keydown',
    ];
    const onUnlock = () => {
      tryPlayLobbyBgm();
    };
    for (const evt of unlockEvents) {
      window.addEventListener(evt, onUnlock, { capture: true, passive: true });
    }

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('playing', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleAudioError);
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, onUnlock, { capture: true });
      }
    };
  }, [tryPlayLobbyBgm]);

  useEffect(() => {
    const audio = lobbyAudioRef.current;
    if (!audio) return;
    if (exitedScreen) {
      audio.pause();
      return;
    }
    audio.muted = soundMuted;
    audio.volume = soundMuted ? 0 : Math.max(0, Math.min(1, musicVolume));
    if (!soundMuted && musicVolume > 0 && audio.paused) {
      tryPlayLobbyBgm();
    }
  }, [musicVolume, soundMuted, exitedScreen, tryPlayLobbyBgm]);

  useEffect(() => {
    const audio = lobbyAudioRef.current;
    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, []);

  const handleTestMusic = () => {
    if (soundMuted) {
      onToggleMute();
    }
    const targetVol = musicVolume <= 0.05 ? 0.75 : musicVolume;
    if (musicVolume <= 0.05) {
      onChangeMusicVolume(targetVol);
    }
    const audio = lobbyAudioRef.current;
    if (audio && !exitedScreen) {
      audio.muted = false;
      audio.volume = Math.max(0, Math.min(1, targetVol));
      if (audio.paused) {
        void audio
          .play()
          .then(() => {
            setBgmPlaying(true);
            setBgmBlocked(false);
          })
          .catch(() => onTestMusic());
        return;
      }
      setBgmPlaying(true);
      setBgmBlocked(false);
      return;
    }
    onTestMusic();
  };

  const handleSpeakerClick = () => {
    if (!soundMuted && !bgmPlaying && musicVolume > 0) {
      tryPlayLobbyBgm();
      return;
    }
    onToggleMute();
  };

  const handleExitGame = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    if (!soundMuted) {
      onToggleMute();
    }
    setExitedScreen(true);
  };

  const audioElement = (
    <audio
      ref={lobbyAudioRef}
      src={LOBBY_BGM_SRC}
      loop
      preload="auto"
      playsInline
    />
  );

  if (exitedScreen) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#020405] text-[#ede8e2] px-6 text-center">
        {audioElement}
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[0.1em] text-[#cf2328] uppercase">
          THE SILENT WIFE
        </h1>
        <p className="mt-3 text-sm text-[#9e958d] max-w-md leading-relaxed">
          Bạn đã rời khỏi ngôi nhà trong màn đêm tĩnh mịch. Hãy quay lại bất cứ lúc nào bạn sẵn sàng đối mặt với sự thật.
        </p>
        <button
          type="button"
          onClick={() => setExitedScreen(false)}
          className="mt-7 min-h-[44px] px-6 py-2.5 text-sm font-medium text-[#f6efe8] bg-[#19090b] hover:bg-[#2a0f13] border border-red-800/50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Quay lại sảnh chờ
        </button>
        <div className="fixed bottom-3 right-5 text-xs font-medium tracking-[0.06em] text-[#9b2c2c]/80 select-none pointer-events-none">
          Tác giả: Trần Tài
        </div>
      </div>
    );
  }

  return (
    <div
      onPointerDown={tryPlayLobbyBgm}
      className="fixed inset-0 z-30 flex flex-col justify-between bg-transparent text-[#ede8e2] overflow-hidden select-none"
    >
      {audioElement}
      {/* Subtle atmospheric scrims over the pulled-back live 3D haunted mansion canvas */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Cold emerald-obsidian nocturnal mood tint — lighter on mobile so house details remain clear */}
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              'radial-gradient(ellipse 88% 82% at 66% 44%, rgba(12, 36, 36, 0.08) 0%, rgba(4, 14, 16, 0.34) 68%, rgba(2, 6, 8, 0.62) 100%)',
          }}
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              'radial-gradient(ellipse 95% 80% at 50% 42%, rgba(20, 48, 52, 0.02) 0%, rgba(6, 18, 22, 0.14) 68%, rgba(3, 8, 12, 0.38) 100%)',
          }}
        />

        {/* Desktop left-column shadow gradient keeping cutout logo & crimson menu sharp */}
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,6,8,0.68) 0%, rgba(3,9,11,0.42) 26%, rgba(2,6,6,0.06) 54%, rgba(2,6,8,0.18) 100%)',
          }}
        />

        {/* Top & bottom gentle horizon framing for crisp logo/buttons without darkening the mansion */}
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,6,8,0.34) 0%, rgba(2,5,5,0) 22%, rgba(2,5,5,0) 76%, rgba(1,4,6,0.58) 100%)',
          }}
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,8,12,0.28) 0%, rgba(2,6,10,0) 22%, rgba(2,6,10,0) 68%, rgba(2,5,8,0.52) 100%)',
          }}
        />
      </div>

      {/* Top row: Transparent cutout logo (top-left) + subtle audio quick toggle (top-right) */}
      <header className="relative z-10 flex items-start justify-between px-[clamp(1.25rem,3vw,2.75rem)] pt-[clamp(1rem,2.4vh,1.75rem)]">
        <div className="shrink-0">
          {!logoFailed ? (
            <img
              src={CUTOUT_LOGO_SRC}
              alt="THE SILENT WIFE"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="w-[clamp(185px,22vw,345px)] h-auto object-contain pointer-events-none drop-shadow-[0_8px_28px_rgba(0,0,0,0.96)]"
            />
          ) : (
            <div className="flex flex-col justify-center">
              <span className="font-display text-4xl sm:text-5xl font-bold tracking-[0.08em] text-[#cf2328] drop-shadow-[0_4px_18px_rgba(185,28,28,0.65)] uppercase leading-none">
                THE SILENT
              </span>
              <span className="font-display text-4xl sm:text-5xl font-bold tracking-[0.12em] text-[#cf2328] drop-shadow-[0_4px_18px_rgba(185,28,28,0.65)] uppercase leading-none mt-1">
                WIFE
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!soundMuted && musicVolume > 0 && bgmBlocked && !bgmPlaying && (
            <button
              type="button"
              onClick={tryPlayLobbyBgm}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-2 text-xs font-medium text-[#f2dede] hover:text-white bg-[#230c10]/90 hover:bg-[#381218] border border-red-500/40 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Music className="w-3.5 h-3.5 text-[#ef4444]" />
              <span>Bật nhạc nền</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSpeakerClick}
            aria-label={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="min-w-[42px] min-h-[42px] p-2.5 flex items-center justify-center text-[#9d948d]/85 hover:text-[#e5484d] bg-[#060a0a]/75 hover:bg-[#120b0d]/90 border border-white/10 rounded-lg transition-colors duration-150 cursor-pointer shrink-0"
          >
            {soundMuted || (!bgmPlaying && bgmBlocked) ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Left-aligned Gothic Crimson Vertical Menu */}
      <main className="relative z-10 flex-1 flex items-center px-[clamp(1.75rem,4.6vw,4.5rem)] pb-[clamp(1.5rem,5vh,3.5rem)]">
        <nav aria-label="Menu sảnh chính" className="flex flex-col items-start gap-[clamp(0.75rem,2.4vh,1.75rem)]">
          <button
            type="button"
            onClick={onStart}
            className="group relative min-h-[44px] py-1 text-left font-display text-[clamp(1.55rem,2.6vw,2.55rem)] font-bold tracking-[0.09em] uppercase text-[#c41e24] hover:text-[#ef4444] focus-visible:outline-none focus-visible:text-[#f87171] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 drop-shadow-[0_4px_16px_rgba(0,0,0,0.98)]"
          >
            <span className="inline-block transition-transform duration-150 group-hover:translate-x-2">
              BẮT ĐẦU
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="group relative min-h-[44px] py-1 text-left font-display text-[clamp(1.55rem,2.6vw,2.55rem)] font-bold tracking-[0.09em] uppercase text-[#c41e24] hover:text-[#ef4444] focus-visible:outline-none focus-visible:text-[#f87171] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 drop-shadow-[0_4px_16px_rgba(0,0,0,0.98)]"
          >
            <span className="inline-block transition-transform duration-150 group-hover:translate-x-2">
              CÀI ĐẶT
            </span>
          </button>

          <button
            type="button"
            onClick={handleExitGame}
            className="group relative min-h-[44px] py-1 text-left font-display text-[clamp(1.55rem,2.6vw,2.55rem)] font-bold tracking-[0.09em] uppercase text-[#c41e24] hover:text-[#ef4444] focus-visible:outline-none focus-visible:text-[#f87171] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 drop-shadow-[0_4px_16px_rgba(0,0,0,0.98)]"
          >
            <span className="inline-block transition-transform duration-150 group-hover:translate-x-2">
              THOÁT GAME
            </span>
          </button>
        </nav>
      </main>

      {/* Bottom-Right Attribution */}
      <footer className="relative z-10 flex items-center justify-end px-5 pb-3 sm:px-8 sm:pb-3.5 pointer-events-none select-none">
        <span className="text-xs font-medium tracking-[0.08em] text-[#b91c1c]/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
          Tác giả: Trần Tài
        </span>
      </footer>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        soundMuted={soundMuted}
        onToggleMute={onToggleMute}
        sfxVolume={sfxVolume}
        onChangeSfxVolume={onChangeSfxVolume}
        onTestSfx={onTestSfx}
        musicVolume={musicVolume}
        onChangeMusicVolume={onChangeMusicVolume}
        onTestMusic={handleTestMusic}
      />
    </div>
  );
};
