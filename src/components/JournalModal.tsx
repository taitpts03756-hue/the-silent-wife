import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, FileText, GitCommitHorizontal, KeyRound, RotateCcw, Sparkles, X } from 'lucide-react';
import { ClueEntry, JournalEntry } from '../game/types';

interface JournalModalProps {
  entries: JournalEntry[];
  clues: ClueEntry[];
  knownDigits: (string | null)[];
  portraitUnlocked: boolean;
  pastTimelineSolved: boolean;
  onSolvePastTimeline: () => void;
  onClose: () => void;
}

type JournalTab = 'documents' | 'clues' | 'timeline';

interface MilestoneCard {
  id: string;
  dateLabel: string;
  title: string;
  detail: string;
}

const MILESTONES: MilestoneCard[] = [
  {
    id: 'm_crash',
    dateLabel: '00:00 Đêm mưa bão',
    title: 'Vụ va chạm & Chiếc nôi trống',
    detail: 'Ánh đèn pha lóa mắt lúc nửa đêm, chiếc đồng hồ đứng kim và bi kịch cướp đi đứa con nhỏ.',
  },
  {
    id: 'm_house',
    dateLabel: '11 / 07 / 2008',
    title: 'Ngày dọn về căn biệt thự',
    detail: 'Hai vợ chồng lần đầu mở khóa cửa ngôi nhà mới với bao dự định tương lai.',
  },
  {
    id: 'm_baby',
    dateLabel: '14 / 05 / 2011',
    title: 'Tin vui đón sinh linh bé nhỏ',
    detail: 'Trang nhật ký hạnh phúc nhất trên gác mái ghi lại ngày cả hai biết sắp làm cha mẹ.',
  },
  {
    id: 'm_wedding',
    dateLabel: '21 / 10 / 2010',
    title: 'Lễ cưới & Lời thề mãi mãi',
    detail: 'Chiếc váy cưới trắng và lời hứa “không bao giờ bỏ rơi nhau” trong phòng ngủ.',
  },
];

const CORRECT_MILESTONE_ORDER = ['m_house', 'm_wedding', 'm_baby', 'm_crash'];

export const JournalModal: React.FC<JournalModalProps> = ({
  entries,
  clues,
  knownDigits,
  portraitUnlocked,
  pastTimelineSolved,
  onSolvePastTimeline,
  onClose,
}) => {
  const [tab, setTab] = useState<JournalTab>('documents');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(entries[0]?.id ?? null);
  const [sequence, setSequence] = useState<string[]>(
    pastTimelineSolved ? [...CORRECT_MILESTONE_ORDER] : []
  );
  const [timelineError, setTimelineError] = useState(false);

  const entryIds = useMemo(() => new Set(entries.map((e) => e.id)), [entries]);
  const isMilestoneUnlocked = (id: string) => {
    if (pastTimelineSolved) return true;
    switch (id) {
      case 'm_house':
        return entryIds.has('gallery_movein_ledger');
      case 'm_wedding':
        return (
          entryIds.has('note_living_photo') ||
          entryIds.has('note_kitchen_fridge') ||
          entryIds.has('note_bedroom_wedding_photo')
        );
      case 'm_baby':
        return entryIds.has('note_attic_diary') || entryIds.has('landing_ultrasound');
      case 'm_crash':
        return entryIds.has('dining_clock_story') || entryIds.has('note_study_hospital_file');
      default:
        return false;
    }
  };

  const selectedEntry = useMemo(
    () => entries.find((e) => e.id === selectedDocId) ?? entries[0] ?? null,
    [entries, selectedDocId]
  );

  const codeDisplay = knownDigits.map((d) => d ?? '?').join(' ');
  const cluesFoundCount = clues.filter((c) => c.found).length;

  const toggleMilestone = (id: string) => {
    if (pastTimelineSolved) return;
    setTimelineError(false);
    if (sequence.includes(id)) {
      setSequence((prev) => prev.filter((item) => item !== id));
    } else if (sequence.length < 4) {
      setSequence((prev) => [...prev, id]);
    }
  };

  const handleConfirmTimeline = () => {
    if (sequence.length !== 4) return;
    const ok = CORRECT_MILESTONE_ORDER.every((id, idx) => sequence[idx] === id);
    if (ok) {
      setTimelineError(false);
      onSolvePastTimeline();
    } else {
      setTimelineError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3 sm:p-4">
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-xl border border-[#44352a] bg-[#120f11] text-[#ede5d8] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#171214]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#d4a36a]" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#f5efe6]">
                Nhật Ký & Ghép Nối Ký Ức
              </h2>
              <p className="text-[11px] text-[#a59b90]">
                Lưu trữ tài liệu đã đọc · Đọc lại bất cứ lúc nào kể cả khi đã bỏ đồ khỏi túi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#a3998d] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Đóng nhật ký"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-4 pt-3 border-b border-white/10 bg-[#141012] overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('documents')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'documents'
                ? 'border-[#d4a36a] text-[#f5dfb8]'
                : 'border-transparent text-[#9d9288] hover:text-[#dfd5ca]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Tài Liệu Đã Nhặt ({entries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('clues')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'clues'
                ? 'border-[#d4a36a] text-[#f5dfb8]'
                : 'border-transparent text-[#9d9288] hover:text-[#dfd5ca]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>8 Manh Mối Két ({cluesFoundCount}/8)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('timeline')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'timeline'
                ? 'border-[#d4a36a] text-[#f5dfb8]'
                : 'border-transparent text-[#9d9288] hover:text-[#dfd5ca]'
            }`}
          >
            <GitCommitHorizontal className="w-3.5 h-3.5" />
            <span>Ghép Nối Quá Khứ {pastTimelineSolved ? '✓' : ''}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'documents' && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* List */}
              <div className="md:col-span-2 space-y-2 max-h-[54dvh] overflow-y-auto pr-1">
                {entries.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/15 p-4 text-xs text-[#9b9086]">
                    Chưa có bức thư hay ghi chú nào được ghi lại. Hãy khám phá các căn phòng trong nhà để thu thập tài liệu.
                  </div>
                ) : (
                  entries.map((entry) => {
                    const active = selectedEntry?.id === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedDocId(entry.id)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#d4a36a]/70 bg-[#251c17] text-[#f7eee0]'
                            : 'border-white/10 bg-white/[0.03] text-[#c7bdb2] hover:bg-white/[0.07]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#c99b62]">
                          <span className="truncate">{entry.roomLabel}</span>
                          {entry.dateTag && (
                            <span className="font-mono-num shrink-0">{entry.dateTag}</span>
                          )}
                        </div>
                        <div className="mt-1 text-xs font-semibold truncate">{entry.title}</div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Reader */}
              <div className="md:col-span-3 rounded-xl border border-[#3a2f26] bg-[#1a1513] p-4 sm:p-5 min-h-[260px]">
                {selectedEntry ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/10">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#c99b62]">
                          {selectedEntry.roomLabel}
                        </p>
                        <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f5ece0]">
                          {selectedEntry.title}
                        </h3>
                      </div>
                      {selectedEntry.dateTag && (
                        <span className="font-mono-num rounded bg-black/40 border border-white/10 px-2.5 py-1 text-xs text-[#e8c68e]">
                          {selectedEntry.dateTag}
                        </span>
                      )}
                    </div>
                    <div className="space-y-3 text-sm leading-relaxed text-[#ddd3c6]">
                      {selectedEntry.body.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-[#8f857b]">
                    Chọn một tài liệu bên trái để đọc nội dung.
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'clues' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg bg-white/[0.04] border border-white/10 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#ada298]">Mã Két Sắt (8 chữ số)</span>
                  <span className="font-mono-num text-sm sm:text-base font-bold tracking-wider text-[#f2cb82]">
                    {codeDisplay}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#ada298]">Mã Chân Dung Sảnh</span>
                  <span className="font-mono-num text-sm font-semibold text-[#f6d992]">
                    {portraitUnlocked ? '11072008 (Đã mở)' : 'Chưa giải mã'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {clues.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-lg border p-3 text-xs ${
                      c.found
                        ? 'border-[#5c4832] bg-[#1e1814] text-[#eee5d8]'
                        : 'border-white/10 bg-white/[0.02] text-[#8f857b]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>
                        {c.index}. {c.found ? c.title : 'Manh mối chưa giải mã'}
                      </span>
                      <span className="font-mono-num text-sm text-[#e6c990] ml-2">
                        {c.found ? c.digitValue : '?'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed">
                      {c.found
                        ? c.summary
                        : 'Chưa tìm thấy — Hãy khám phá toàn bộ các căn phòng trong nhà để giải đố.'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'timeline' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-[#d4cabf] leading-relaxed">
                Hãy ghép nối 4 cột mốc sự kiện từ các ghi chú, lịch và nhật ký trong nhà theo đúng dòng thời gian để nhìn rõ toàn bộ bi kịch gia đình:
              </p>

              {/* Target Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-black/40 p-3">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const mId = sequence[slotIdx];
                  const card = MILESTONES.find((m) => m.id === mId);
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      disabled={pastTimelineSolved || !card}
                      onClick={() => {
                        if (mId) toggleMilestone(mId);
                      }}
                      className={`text-left rounded-lg border p-3 transition-colors ${
                        card
                          ? 'border-[#d4a36a]/65 bg-[#241b16] text-[#f6ece0]'
                          : 'border-dashed border-white/15 bg-white/[0.02] text-[#887e75]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#d4a36a]">
                        <span>Mốc #{slotIdx + 1}</span>
                        {card && <span className="font-mono-num">{card.dateLabel}</span>}
                      </div>
                      <div className="mt-1 text-xs font-semibold">
                        {card ? card.title : 'Chưa chọn sự kiện'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Candidate Cards */}
              {!pastTimelineSolved && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MILESTONES.map((card) => {
                    const unlocked = isMilestoneUnlocked(card.id);
                    const idx = sequence.indexOf(card.id);
                    const picked = idx !== -1;
                    if (!unlocked) {
                      return (
                        <div
                          key={card.id}
                          className="text-left rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-3 text-[#7f766d]"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#9c8468]">
                            <span className="font-mono-num">?? / ?? / ????</span>
                            <span>Chưa mở khóa</span>
                          </div>
                          <div className="mt-1 text-xs font-semibold text-[#9a9087]">
                            Mốc sự kiện chưa khám phá
                          </div>
                          <p className="mt-1 text-[11px] text-[#776e66] leading-relaxed">
                            Hãy khám phá các phòng và đọc thêm tài liệu, sổ sách để mở khóa mốc ký ức này.
                          </p>
                        </div>
                      );
                    }
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => toggleMilestone(card.id)}
                        className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                          picked
                            ? 'border-amber-400/75 bg-amber-950/35 text-amber-100'
                            : 'border-white/12 bg-white/[0.04] text-[#e0d7cb] hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#d4a36a]">
                          <span className="font-mono-num">{card.dateLabel}</span>
                          <span>{picked ? `Đã chọn #${idx + 1}` : 'Chạm để xếp'}</span>
                        </div>
                        <div className="mt-1 text-xs font-semibold">{card.title}</div>
                        <p className="mt-1 text-[11px] text-[#aba095] leading-relaxed">
                          {card.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              {timelineError && (
                <p className="rounded-lg border border-red-700/50 bg-red-950/40 px-3.5 py-2 text-xs text-red-200">
                  Trình tự chưa khớp với dấu mốc thời gian thực tế trong các tài liệu đã tìm thấy.
                </p>
              )}

              {pastTimelineSolved ? (
                <div className="rounded-xl border border-emerald-700/50 bg-emerald-950/25 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã Ghép Nối Hoàn Chỉnh Ký Ức Gia Đình
                  </div>
                  <p className="text-xs sm:text-sm text-[#e7e2da] leading-relaxed">
                    “11/07/2008” là ngày dọn về tổ ấm (mã ẩn bức chân dung: <span className="font-mono-num font-bold text-[#f4cf86]">11072008</span>). “02/01/2010” là ngày anh ngỏ lời cầu hôn và khóa chiếc két kỷ vật (mã két sắt 8 số: <span className="font-mono-num font-bold text-[#f4cf86]">02012010</span>), trước lễ cưới 21/10/2010 và tin vui 14/05/2011. Đêm bão lúc 00:00 định mệnh đã cướp đi đứa con nhỏ và nhấn chìm người vợ vào nỗi đau điên dại.
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSequence([]);
                      setTimelineError(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-[#cfc5ba] hover:bg-white/10 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Xếp lại</span>
                  </button>
                  <button
                    type="button"
                    disabled={sequence.length !== 4}
                    onClick={handleConfirmTimeline}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#8e141b] hover:bg-[#aa1b23] disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ghép Nối Sự Thật</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
