import { useCallback, useEffect, useRef, useState } from 'react';
import { CabinetSecretsModal } from './components/CabinetSecretsModal';
import { ClockModal } from './components/ClockModal';
import { EndingModal } from './components/EndingModal';
import {
  AtticCartonModal,
  BedroomPromiseModal,
  ShedPuzzleModal,
  ShotgunWorkbenchModal,
  StudyTimelineModal,
} from './components/EscapePuzzleModals';
import { GameHud } from './components/GameHud';
import { GameViewport, GameViewportHandle } from './components/GameViewport';
import { GeneratorModal } from './components/GeneratorModal';
import { JournalModal } from './components/JournalModal';
import { MobileControls } from './components/MobileControls';
import {
  CalendarRiddleModal,
  PhotoOrderModal,
  TornPaperModal,
} from './components/NewPuzzleModals';
import { NoteModal } from './components/NoteModal';
import { PortraitModal } from './components/PortraitModal';
import { SafeModal } from './components/SafeModal';
import { TitleScreen } from './components/TitleScreen';
import { WordBoxModal } from './components/WordBoxModal';
import { HudSnapshot, ReadableNote } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  endingStage: 'none',
  lives: 5,
  maxLives: 5,
  wifeState: 'calm',
  wifeDistance: 9,
  noiseLevel: 0,
  stamina: 100,
  flashlightOn: true,
  hasFlashlight: true,
  flashlightBattery: 100,
  flashlightFlickering: false,
  isCrouching: false,
  isHiding: false,
  hidingSpotThreat: false,
  currentRoom: 'living',
  currentRoomLabel: 'Phòng Khách (Tầng 1)',
  currentFloor: 1,
  clues: [],
  knownDigits: [null, null, null, null, null, null, null, null],
  inventorySlots: [null, null, null],
  selectedSlot: 0,
  journalEntries: [],
  pastTimelineSolved: false,
  inventory: {
    hasMusicBoxKey: false,
    hasKitchenKey: false,
    hasDeskKey: false,
    hasCalendar: false,
    hasDiary: false,
    hasAntidote: false,
    mirrorCleared: false,
    bathroomSolved: false,
    clockSolved: false,
    secretBoxSolved: false,
    portraitUnlocked: false,
    tornPapersFound: [false, false, false],
    tornPaperSolved: false,
    hasShovel: false,
    shotgunPieces: [false, false, false, false],
    hasShotgun: false,
    shotgunAmmo: 0,
    hasFrontDoorKey: false,
    atticDiaryRead: false,
    bedroomPhotoRead: false,
    studyHospitalRead: false,
    studySlipsFound: [false, false, false],
    toiletFlushed: false,
    hasTeddyBear: false,
    cribTeddyPlaced: false,
    babyGraveDug: false,
    hasBoltCutters: false,
    atticCabUnlocked: false,
    stunGunCharges: 0,
    tranqDartCount: 0,
  },
  activeWeapon: 'none',
  safeUnlocked: false,
  escapeTimer: null,
  shotgunReadyBanner: false,
  promptText: null,
  promptSub: null,
  wifeDialogue: null,
  protagonistDialogue: null,
  phoneNotification: null,
  introWarningBanner: null,
  systemAlert: null,
  objectiveText: 'Tìm đủ 8 chữ số từ ngôi nhà và sân vườn để mở két sắt',
  elapsedSeconds: 0,
  jumpScareActive: false,
  jumpScareCaption: null,
  blackoutOpacity: 0,
  blackoutWhisper: null,
  vignetteOpacity: 0,
  staticNoiseOpacity: 0,
  screenBlurPx: 0,
  pointerLocked: false,
  soundMuted: false,
  powerOutageActive: false,
  powerBanner: null,
};

export default function App() {
  const gameRef = useRef<GameViewportHandle | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeNote, setActiveNote] = useState<ReadableNote | null>(null);
  const [clockOpen, setClockOpen] = useState(false);
  const [wordBoxOpen, setWordBoxOpen] = useState(false);
  const [wordBoxHasDiary, setWordBoxHasDiary] = useState(false);
  const [safeOpen, setSafeOpen] = useState(false);
  const [portraitOpen, setPortraitOpen] = useState(false);
  const [cabinetSecretsOpen, setCabinetSecretsOpen] = useState(false);
  const [shedPuzzleOpen, setShedPuzzleOpen] = useState(false);
  const [atticCartonOpen, setAtticCartonOpen] = useState(false);
  const [bedroomPromiseOpen, setBedroomPromiseOpen] = useState(false);
  const [studyTimelineOpen, setStudyTimelineOpen] = useState(false);
  const [shotgunBenchOpen, setShotgunBenchOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [tornPaperOpen, setTornPaperOpen] = useState(false);
  const [photoOrderOpen, setPhotoOrderOpen] = useState(false);
  const [dateRiddleOpen, setDateRiddleOpen] = useState(false);
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [workbenchPlacedMask, setWorkbenchPlacedMask] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);
  const [mobileMode, setMobileMode] = useState(false);
  const [sfxVolume, setSfxVolume] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem('tsw_sfx_volume');
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) return parsed;
      }
    } catch {
      // ignore
    }
    return 0.85;
  });
  const [musicVolume, setMusicVolume] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem('tsw_music_volume');
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) return parsed;
      }
    } catch {
      // ignore
    }
    return 0.75;
  });

  useEffect(() => {
    const isTouch =
      (typeof window !== 'undefined' &&
        (window.matchMedia?.('(pointer: coarse)').matches ||
          'ontouchstart' in window ||
          navigator.maxTouchPoints > 0)) ??
      false;
    if (isTouch) setMobileMode(true);
  }, []);

  useEffect(() => {
    gameRef.current?.setSfxVolume(sfxVolume);
    gameRef.current?.setMusicVolume(musicVolume);
  }, [sfxVolume, musicVolume]);

  const handleChangeSfxVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setSfxVolume(clamped);
    try {
      window.localStorage.setItem('tsw_sfx_volume', String(clamped));
    } catch {
      // ignore
    }
    gameRef.current?.setSfxVolume(clamped);
  }, []);

  const handleChangeMusicVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setMusicVolume(clamped);
    try {
      window.localStorage.setItem('tsw_music_volume', String(clamped));
    } catch {
      // ignore
    }
    gameRef.current?.setMusicVolume(clamped);
  }, []);

  const closeAllModals = () => {
    setActiveNote(null);
    setClockOpen(false);
    setWordBoxOpen(false);
    setSafeOpen(false);
    setPortraitOpen(false);
    setCabinetSecretsOpen(false);
    setShedPuzzleOpen(false);
    setAtticCartonOpen(false);
    setBedroomPromiseOpen(false);
    setStudyTimelineOpen(false);
    setShotgunBenchOpen(false);
    setJournalOpen(false);
    setTornPaperOpen(false);
    setPhotoOrderOpen(false);
    setDateRiddleOpen(false);
    setGeneratorOpen(false);
  };

  const handleHudUpdate = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
  }, []);

  const handleOpenNote = useCallback((note: ReadableNote) => {
    closeAllModals();
    setActiveNote(note);
  }, []);

  const handleOpenJournal = useCallback(() => {
    closeAllModals();
    setJournalOpen(true);
  }, []);
  const handleOpenTornPaper = useCallback(() => setTornPaperOpen(true), []);
  const handleOpenPhotoOrder = useCallback(() => setPhotoOrderOpen(true), []);
  const handleOpenDateRiddle = useCallback(() => setDateRiddleOpen(true), []);
  const handleOpenClock = useCallback(() => setClockOpen(true), []);

  const handleOpenWordBox = useCallback((hasDiary: boolean) => {
    setWordBoxHasDiary(hasDiary);
    setWordBoxOpen(true);
  }, []);

  const handleOpenSafe = useCallback(() => setSafeOpen(true), []);
  const handleOpenPortrait = useCallback(() => setPortraitOpen(true), []);
  const handleOpenCabinetSecrets = useCallback(() => setCabinetSecretsOpen(true), []);
  const handleOpenShedPuzzle = useCallback(() => setShedPuzzleOpen(true), []);
  const handleOpenAtticCarton = useCallback(() => setAtticCartonOpen(true), []);
  const handleOpenBedroomPromise = useCallback(() => setBedroomPromiseOpen(true), []);
  const handleOpenStudyTimeline = useCallback(() => setStudyTimelineOpen(true), []);
  const handleOpenShotgunBench = useCallback((placed: [boolean, boolean, boolean, boolean]) => {
    setWorkbenchPlacedMask(placed);
    setShotgunBenchOpen(true);
  }, []);
  const handleOpenGenerator = useCallback(() => setGeneratorOpen(true), []);

  const handleCloseNote = () => {
    setActiveNote(null);
    gameRef.current?.resumePlay();
  };

  const handleCloseModal = (setter: (v: boolean) => void) => {
    setter(false);
    gameRef.current?.resumePlay();
  };

  const handleCloseCabinetSecrets = () => {
    setCabinetSecretsOpen(false);
    gameRef.current?.finishCabinetSecrets();
  };

  const handleSubmitSafe = (code: string) => {
    const ok = gameRef.current?.submitSafeCode(code) ?? false;
    if (ok) {
      setSafeOpen(false);
    }
    return ok;
  };

  const handleSubmitPortrait = (code: string) => {
    return gameRef.current?.submitPortraitCode(code) ?? false;
  };

  const showHud =
    hud.phase === 'playing' ||
    hud.phase === 'note_modal' ||
    hud.phase === 'journal_modal' ||
    hud.phase === 'clock_modal' ||
    hud.phase === 'wordbox_modal' ||
    hud.phase === 'safe_modal' ||
    hud.phase === 'portrait_modal' ||
    hud.phase === 'cabinet_secrets_modal' ||
    hud.phase === 'shed_puzzle_modal' ||
    hud.phase === 'attic_carton_modal' ||
    hud.phase === 'bedroom_promise_modal' ||
    hud.phase === 'study_timeline_modal' ||
    hud.phase === 'shotgun_bench_modal' ||
    hud.phase === 'torn_paper_modal' ||
    hud.phase === 'photo_order_modal' ||
    hud.phase === 'date_riddle_modal' ||
    hud.phase === 'generator_modal' ||
    (hud.phase === 'caught' && hud.jumpScareActive);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#09080a]">
      <div
        className="fixed inset-0"
        style={
          hud.screenBlurPx > 0.1
            ? { filter: `blur(${hud.screenBlurPx.toFixed(1)}px)` }
            : undefined
        }
      >
        <GameViewport
          ref={gameRef}
          onHudUpdate={handleHudUpdate}
          onOpenNote={handleOpenNote}
          onOpenJournal={handleOpenJournal}
          onOpenTornPaper={handleOpenTornPaper}
          onOpenPhotoOrder={handleOpenPhotoOrder}
          onOpenDateRiddle={handleOpenDateRiddle}
          onOpenClock={handleOpenClock}
          onOpenWordBox={handleOpenWordBox}
          onOpenSafe={handleOpenSafe}
          onOpenPortrait={handleOpenPortrait}
          onOpenCabinetSecrets={handleOpenCabinetSecrets}
          onOpenShedPuzzle={handleOpenShedPuzzle}
          onOpenAtticCarton={handleOpenAtticCarton}
          onOpenBedroomPromise={handleOpenBedroomPromise}
          onOpenStudyTimeline={handleOpenStudyTimeline}
          onOpenShotgunBench={handleOpenShotgunBench}
          onOpenGenerator={handleOpenGenerator}
        />
      </div>

      {hud.phase === 'title' && (
        <TitleScreen
          onStart={() => gameRef.current?.startGame()}
          soundMuted={hud.soundMuted}
          onToggleMute={() => gameRef.current?.toggleMute()}
          sfxVolume={sfxVolume}
          onChangeSfxVolume={handleChangeSfxVolume}
          onTestSfx={() => gameRef.current?.previewSfx()}
          musicVolume={musicVolume}
          onChangeMusicVolume={handleChangeMusicVolume}
          onTestMusic={() => gameRef.current?.previewMusic()}
        />
      )}

      {showHud && (
        <GameHud
          hud={hud}
          mobileMode={mobileMode}
          onToggleMobileMode={() => setMobileMode((v) => !v)}
          onToggleMute={() => gameRef.current?.toggleMute()}
          onSkipIntro={() => gameRef.current?.skipIntro()}
          onExitCar={() => gameRef.current?.triggerInteract()}
          onOpenJournal={() => gameRef.current?.openJournal()}
          onSelectSlot={(idx) => gameRef.current?.selectInventorySlot(idx)}
          onUseSlot={(idx) => gameRef.current?.useInventorySlot(idx)}
          onDropSelected={() => gameRef.current?.dropSelectedItem()}
        />
      )}

      <MobileControls
        visible={
          mobileMode &&
          hud.phase === 'playing' &&
          !hud.jumpScareActive &&
          hud.endingStage !== 'intro_drive' &&
          hud.endingStage !== 'intro_car_parked' &&
          hud.endingStage !== 'intro_enter_house' &&
          hud.endingStage !== 'intro_wife_downstairs' &&
          hud.endingStage !== 'wake_up' &&
          hud.endingStage !== 'hide_detect_peek' &&
          hud.endingStage !== 'hide_jumpscare' &&
          hud.endingStage !== 'hide_drag_out' &&
          hud.endingStage !== 'hide_look_down' &&
          hud.endingStage !== 'hide_blackout' &&
          hud.endingStage !== 'caught_pounce' &&
          hud.endingStage !== 'caught_fall' &&
          hud.endingStage !== 'third_fall' &&
          hud.endingStage !== 'third_approach' &&
          hud.endingStage !== 'third_drag' &&
          hud.endingStage !== 'third_throw' &&
          hud.endingStage !== 'third_knife_darkness' &&
          hud.endingStage !== 'third_final_frame' &&
          hud.endingStage !== 'third_basement' &&
          hud.endingStage !== 'third_blackout' &&
          hud.endingStage !== 'true_cutscene' &&
          hud.endingStage !== 'bad_offer_antidote' &&
          hud.endingStage !== 'bad_wife_approach' &&
          hud.endingStage !== 'bad_ending_retreat' &&
          hud.endingStage !== 'escape_car_cutscene' &&
          hud.endingStage !== 'escape_gameover_rush'
        }
        hasPrompt={Boolean(hud.promptText)}
        promptLabel={hud.promptText}
        flashlightOn={hud.flashlightOn}
        isCrouching={hud.isCrouching}
        hasShotgun={hud.inventory.hasShotgun}
        shotgunAmmo={hud.inventory.shotgunAmmo}
        activeWeapon={hud.activeWeapon}
        stunGunCharges={hud.inventory.stunGunCharges}
        tranqDartCount={hud.inventory.tranqDartCount}
        onMove={(f, s) => gameRef.current?.setVirtualMove(f, s)}
        onLookDelta={(dx, dy) => gameRef.current?.addLookDelta(dx, dy)}
        onInteract={() => gameRef.current?.triggerInteract()}
        onFireShotgun={() => gameRef.current?.fireShotgun()}
        onToggleFlashlight={() => gameRef.current?.toggleFlashlight()}
        onToggleCrouch={() => gameRef.current?.toggleCrouch()}
        onSprintChange={(active) => gameRef.current?.setVirtualSprint(active)}
      />

      {hud.phase === 'note_modal' && activeNote && (
        <NoteModal note={activeNote} onClose={handleCloseNote} />
      )}

      {hud.phase === 'journal_modal' && journalOpen && (
        <JournalModal
          entries={hud.journalEntries}
          clues={hud.clues}
          knownDigits={hud.knownDigits}
          portraitUnlocked={hud.inventory.portraitUnlocked}
          pastTimelineSolved={hud.pastTimelineSolved}
          onSolvePastTimeline={() => gameRef.current?.solvePastTimeline()}
          onClose={() => handleCloseModal(setJournalOpen)}
        />
      )}

      {hud.phase === 'torn_paper_modal' && tornPaperOpen && (
        <TornPaperModal
          scrapsFound={hud.inventory.tornPapersFound}
          onSolve={() => {
            setTornPaperOpen(false);
            gameRef.current?.solveTornPaper();
          }}
          onClose={() => handleCloseModal(setTornPaperOpen)}
        />
      )}

      {hud.phase === 'photo_order_modal' && photoOrderOpen && (
        <PhotoOrderModal
          onSolve={() => {
            setPhotoOrderOpen(false);
            gameRef.current?.solvePhotoOrder();
          }}
          onClose={() => handleCloseModal(setPhotoOrderOpen)}
        />
      )}

      {hud.phase === 'date_riddle_modal' && dateRiddleOpen && (
        <CalendarRiddleModal
          onSolve={() => {
            setDateRiddleOpen(false);
            gameRef.current?.solveCalendarRiddle();
          }}
          onClose={() => handleCloseModal(setDateRiddleOpen)}
        />
      )}

      {hud.phase === 'clock_modal' && clockOpen && (
        <ClockModal
          onSolve={() => {
            setClockOpen(false);
            gameRef.current?.solveClockPuzzle();
          }}
          onClose={() => handleCloseModal(setClockOpen)}
        />
      )}

      {hud.phase === 'wordbox_modal' && wordBoxOpen && (
        <WordBoxModal
          hasDiary={wordBoxHasDiary}
          onSolve={() => {
            setWordBoxOpen(false);
            gameRef.current?.solveWordBoxPuzzle();
          }}
          onClose={() => handleCloseModal(setWordBoxOpen)}
        />
      )}

      {hud.phase === 'safe_modal' && safeOpen && (
        <SafeModal
          knownDigits={hud.knownDigits}
          portraitUnlocked={hud.inventory.portraitUnlocked}
          onSubmit={handleSubmitSafe}
          onClose={() => handleCloseModal(setSafeOpen)}
        />
      )}

      {hud.phase === 'portrait_modal' && portraitOpen && (
        <PortraitModal
          unlocked={hud.inventory.portraitUnlocked}
          knownDigits={hud.knownDigits}
          onSubmitCode={handleSubmitPortrait}
          onClose={() => handleCloseModal(setPortraitOpen)}
        />
      )}

      {hud.phase === 'cabinet_secrets_modal' && cabinetSecretsOpen && (
        <CabinetSecretsModal onClose={handleCloseCabinetSecrets} />
      )}

      {hud.phase === 'shed_puzzle_modal' && shedPuzzleOpen && (
        <ShedPuzzleModal
          onSolve={() => {
            setShedPuzzleOpen(false);
            gameRef.current?.solveShedPuzzle();
          }}
          onClose={() => handleCloseModal(setShedPuzzleOpen)}
        />
      )}

      {hud.phase === 'attic_carton_modal' && atticCartonOpen && (
        <AtticCartonModal
          diaryRead={hud.inventory.atticDiaryRead}
          onSolve={() => {
            setAtticCartonOpen(false);
            gameRef.current?.solveAtticCarton();
          }}
          onClose={() => handleCloseModal(setAtticCartonOpen)}
        />
      )}

      {hud.phase === 'bedroom_promise_modal' && bedroomPromiseOpen && (
        <BedroomPromiseModal
          photoRead={hud.inventory.bedroomPhotoRead}
          onSolve={() => {
            setBedroomPromiseOpen(false);
            gameRef.current?.solveBedroomCabinet();
          }}
          onClose={() => handleCloseModal(setBedroomPromiseOpen)}
        />
      )}

      {hud.phase === 'study_timeline_modal' && studyTimelineOpen && (
        <StudyTimelineModal
          hospitalRead={hud.inventory.studyHospitalRead}
          slipsFound={hud.inventory.studySlipsFound}
          onSolve={() => {
            setStudyTimelineOpen(false);
            gameRef.current?.solveStudyDrawer();
          }}
          onClose={() => handleCloseModal(setStudyTimelineOpen)}
        />
      )}

      {hud.phase === 'shotgun_bench_modal' && shotgunBenchOpen && (
        <ShotgunWorkbenchModal
          pieces={hud.inventory.shotgunPieces}
          placedMask={workbenchPlacedMask}
          onPlacePiece={(slotIdx) => {
            const next = gameRef.current?.placeShotgunPiece(slotIdx);
            if (next) setWorkbenchPlacedMask(next);
          }}
          onClaimShotgun={() => {
            setShotgunBenchOpen(false);
            gameRef.current?.claimShotgun();
          }}
          onClose={() => handleCloseModal(setShotgunBenchOpen)}
        />
      )}

      {hud.phase === 'generator_modal' && generatorOpen && (
        <GeneratorModal
          powerOutageActive={hud.powerOutageActive}
          onWireConnect={() => gameRef.current?.generatorConnectWire()}
          onWrongWire={() => gameRef.current?.generatorWrongWire()}
          onStartGenerator={() => {
            gameRef.current?.generatorStartRestore();
            setGeneratorOpen(false);
          }}
          onClose={() => handleCloseModal(setGeneratorOpen)}
        />
      )}

      {((hud.phase === 'caught' && !hud.jumpScareActive) ||
        hud.phase === 'epilogue' ||
        hud.phase === 'true_ending' ||
        hud.phase === 'game_over' ||
        hud.phase === 'escape_ending' ||
        hud.phase === 'escape_game_over') && (
        <EndingModal
          type={
            hud.phase === 'escape_ending'
              ? 'escape_ending'
              : hud.phase === 'escape_game_over'
                ? 'escape_game_over'
                : hud.phase === 'game_over'
                  ? 'game_over'
                  : hud.phase === 'true_ending'
                    ? 'true_ending'
                    : hud.phase === 'epilogue'
                      ? 'epilogue'
                      : 'caught'
          }
          elapsedSeconds={hud.elapsedSeconds}
          cluesFoundCount={hud.clues.filter((c) => c.found).length}
          soundMuted={hud.soundMuted}
          onToggleMute={() => gameRef.current?.toggleMute()}
          onRestart={() => {
            closeAllModals();
            gameRef.current?.restartGame();
          }}
          onExitToTitle={() => {
            closeAllModals();
            gameRef.current?.exitToTitle();
          }}
        />
      )}
    </div>
  );
}
