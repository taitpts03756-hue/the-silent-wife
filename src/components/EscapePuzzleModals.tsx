import React, { useEffect, useState } from 'react';
import { Baby, Check, Flower2, Gem, Heart, Lock, RotateCcw, ShieldAlert, X } from 'lucide-react';

interface ShedPuzzleModalProps {
  onSolve: () => void;
  onClose: () => void;
}

type ShedSymbol = 'flower' | 'ring' | 'heart' | 'crib';

const SHED_SYMBOLS: { id: ShedSymbol; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'flower', label: 'Hoa', Icon: Flower2 },
  { id: 'ring', label: 'Nhẫn', Icon: Gem },
  { id: 'heart', label: 'Trái Tim', Icon: Heart },
  { id: 'crib', label: 'Nôi Em Bé', Icon: Baby },
];

const CORRECT_SHED_ORDER: ShedSymbol[] = ['flower', 'ring', 'heart', 'crib'];

export const ShedPuzzleModal: React.FC<ShedPuzzleModalProps> = ({ onSolve, onClose }) => {
  const [order, setOrder] = useState<ShedSymbol[]>([]);
  const [error, setError] = useState(false);

  const toggleSymbol = (sym: ShedSymbol) => {
    setError(false);
    if (order.includes(sym)) {
      setOrder((prev) => prev.filter((s) => s !== sym));
    } else if (order.length < 4) {
      setOrder((prev) => [...prev, sym]);
    }
  };

  const handleSubmit = () => {
    if (order.length !== 4) return;
    const isMatch = CORRECT_SHED_ORDER.every((sym, idx) => order[idx] === sym);
    if (isMatch) {
      onSolve();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-lg border border-amber-900/50 bg-[#0d0c10] p-5 sm:p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-amber-400/80">
              Cửa Nhà Kho Ngoài Sân
            </p>
            <h2 className="mt-1 font-serif text-xl sm:text-2xl text-[#f3f0e8]">
              Những Ngày Hạnh Phúc
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-zinc-300">
          Hãy sắp xếp 4 biểu tượng kỷ vật theo đúng thứ tự xuất hiện trong bức ảnh gia đình gắn trên vách nhà kho.
        </p>

        {/* Sequence Slots */}
        <div className="mb-4 grid grid-cols-4 gap-2 rounded border border-white/10 bg-black/50 p-3">
          {[0, 1, 2, 3].map((slotIdx) => {
            const symId = order[slotIdx];
            const symDef = SHED_SYMBOLS.find((s) => s.id === symId);
            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => {
                  if (symId) setOrder((prev) => prev.filter((s) => s !== symId));
                }}
                className={`flex min-h-[70px] flex-col items-center justify-center rounded border p-2 text-center transition ${
                  symDef
                    ? 'border-amber-500/60 bg-amber-950/35 text-amber-200'
                    : 'border-dashed border-white/15 bg-white/[0.02] text-zinc-500'
                }`}
              >
                <span className="text-[10px] uppercase tracking-widest text-zinc-500">
                  Mốc {slotIdx + 1}
                </span>
                {symDef ? (
                  <>
                    <symDef.Icon className="mt-1 h-5 w-5 text-amber-300" />
                    <span className="mt-1 text-xs font-medium">{symDef.label}</span>
                  </>
                ) : (
                  <span className="mt-2 text-xs">Trống</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selectable Symbols */}
        <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SHED_SYMBOLS.map(({ id, label, Icon }) => {
            const selectedIdx = order.indexOf(id);
            const selected = selectedIdx !== -1;
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleSymbol(id)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded border px-3 py-3 text-xs font-medium transition ${
                  selected
                    ? 'border-amber-400/70 bg-amber-900/30 text-amber-100'
                    : 'border-white/15 bg-white/5 text-zinc-200 hover:border-amber-500/40 hover:bg-white/10'
                }`}
              >
                <Icon className="h-5 w-5 text-amber-300" />
                <span>{label}</span>
                <span className="text-[10px] text-zinc-400">
                  {selected ? `Thứ tự #${selectedIdx + 1}` : 'Chạm để chọn'}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
            Ổ khóa không nhúc nhích... Thứ tự những ngày hạnh phúc chưa chính xác. Hãy xem lại bức ảnh gia đình trên vách nhà kho.
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOrder([]);
              setError(false);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-2 text-xs text-zinc-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xếp lại
          </button>
          <button
            type="button"
            disabled={order.length !== 4}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check className="h-4 w-4" />
            Mở Khóa Nhà Kho
          </button>
        </div>
      </div>
    </div>
  );
};

interface AtticCartonModalProps {
  diaryRead: boolean;
  onSolve: () => void;
  onClose: () => void;
}

export const AtticCartonModal: React.FC<AtticCartonModalProps> = ({ diaryRead, onSolve, onClose }) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  const pushDigit = (d: string) => {
    setError(false);
    setDigits((prev) => (prev.length < 8 ? prev + d : prev));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        setDigits((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && digits.length === 8) {
        if (digits === '14052011') onSolve();
        else setError(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [digits, onSolve]);

  const formatted = [
    digits.slice(0, 2).padEnd(2, '_'),
    digits.slice(2, 4).padEnd(2, '_'),
    digits.slice(4, 8).padEnd(4, '_'),
  ].join(' / ');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-lg border border-amber-900/50 bg-[#0d0c10] p-5 sm:p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-amber-400/80">
              Thùng Carton Khóa Số · Gác Mái
            </p>
            <h2 className="mt-1 font-serif text-xl text-[#f3f0e8]">Ngày Con Sắp Đến</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <blockquote className="mb-3 rounded border-l-2 border-amber-500/70 bg-black/45 px-3.5 py-2.5 text-sm italic leading-relaxed text-amber-100/90">
          “Ngày chúng ta biết con sắp đến, là ngày hạnh phúc nhất. Hãy tìm ngày ấy trong cuốn nhật ký.”
        </blockquote>

        <p className="mb-3 text-xs text-zinc-400">
          {diaryRead
            ? 'Bạn đã đọc cuốn nhật ký cũ. Hãy mở lại [J] Nhật Ký để đối chiếu đúng ngày tháng (DD/MM/YYYY).'
            : 'Bạn chưa đọc cuốn nhật ký cũ. Hãy tìm nó trên gác mái để biết đúng ngày tháng (DD/MM/YYYY).'}
        </p>

        <div className="mb-4 rounded border border-white/15 bg-black/70 py-3 text-center font-mono text-2xl tracking-[0.2em] text-amber-200 tabular-nums">
          {formatted}
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Xóa', '0', 'Lùi'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === 'Xóa') {
                  setDigits('');
                  setError(false);
                } else if (key === 'Lùi') {
                  setDigits((prev) => prev.slice(0, -1));
                  setError(false);
                } else {
                  pushDigit(key);
                }
              }}
              className="rounded border border-white/15 bg-white/5 py-2.5 font-mono text-base font-semibold text-zinc-100 hover:bg-white/15"
            >
              {key}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-3 rounded border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
            Mật mã ngày tháng không khớp. Hãy đọc kỹ lại cuốn nhật ký cũ.
          </p>
        )}

        <button
          type="button"
          disabled={digits.length !== 8}
          onClick={() => {
            if (digits === '14052011') onSolve();
            else setError(true);
          }}
          className="w-full rounded bg-amber-700 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Mở Khóa Thùng Carton
        </button>
      </div>
    </div>
  );
};

interface BedroomPromiseModalProps {
  photoRead: boolean;
  onSolve: () => void;
  onClose: () => void;
}

const VOW_OPTIONS = [
  'Hẹn ước dưới ánh trăng thu',
  'Mãi mãi bên nhau',
  'Không bao giờ quên tên nhau',
];

export const BedroomPromiseModal: React.FC<BedroomPromiseModalProps> = ({ photoRead, onSolve, onClose }) => {
  const [dateDigits, setDateDigits] = useState('');
  const [vow, setVow] = useState<string>('');
  const [error, setError] = useState(false);

  const formattedDate = [
    dateDigits.slice(0, 2).padEnd(2, '_'),
    dateDigits.slice(2, 4).padEnd(2, '_'),
    dateDigits.slice(4, 8).padEnd(4, '_'),
  ].join(' / ');

  const handleConfirm = () => {
    if (dateDigits === '21102010' && vow === 'Mãi mãi bên nhau') {
      onSolve();
    } else {
      setError(true);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setError(false);
        setDateDigits((p) => (p.length < 8 ? p + e.key : p));
      } else if (e.key === 'Backspace') {
        setError(false);
        setDateDigits((p) => p.slice(0, -1));
      } else if (e.key === 'Enter' && dateDigits.length === 8 && vow) {
        if (dateDigits === '21102010' && vow === 'Mãi mãi bên nhau') onSolve();
        else setError(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dateDigits, vow, onSolve]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-lg border border-amber-900/50 bg-[#0d0c10] p-5 sm:p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-amber-400/80">
              Tủ Kỷ Vật Phòng Ngủ
            </p>
            <h2 className="mt-1 font-serif text-xl text-[#f3f0e8]">Lời Hứa Ngày Cưới</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <blockquote className="mb-3 rounded border-l-2 border-red-800/70 bg-black/45 px-3.5 py-2.5 text-sm italic text-zinc-200">
          “Anh còn nhớ ngày chúng ta trao nhau lời hứa không?”
        </blockquote>

        <p className="mb-3 text-xs text-zinc-400">
          {photoRead
            ? 'Bạn đã xem bức ảnh cưới. Hãy mở lại [J] Nhật Ký nếu cần đối chiếu ngày cưới và lời hứa.'
            : 'Hãy tìm kỷ vật ghi lại ngày cưới và lời hứa của hai vợ chồng trong phòng ngủ.'}
        </p>

        <div className="mb-4">
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-zinc-400">
            1. Nhập ngày cưới (DD/MM/YYYY)
          </label>
          <div className="mb-2 rounded border border-white/15 bg-black/70 py-2 text-center font-mono text-xl tracking-[0.2em] text-amber-200 tabular-nums">
            {formattedDate}
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Lùi', 'Xóa'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setError(false);
                  if (key === 'Xóa') setDateDigits('');
                  else if (key === 'Lùi') setDateDigits((p) => p.slice(0, -1));
                  else setDateDigits((p) => (p.length < 8 ? p + key : p));
                }}
                className="rounded border border-white/15 bg-white/5 py-1.5 font-mono text-xs font-semibold text-zinc-100 hover:bg-white/15"
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1.5 block text-xs uppercase tracking-widest text-zinc-400">
            2. Chọn đúng lời hứa trên bức ảnh
          </label>
          <div className="space-y-2">
            {VOW_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setVow(opt);
                  setError(false);
                }}
                className={`w-full rounded border px-3 py-2 text-left text-sm transition ${
                  vow === opt
                    ? 'border-amber-400/80 bg-amber-950/40 text-amber-100'
                    : 'border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                “{opt}”
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="mb-3 rounded border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
            Ngày cưới hoặc lời hứa chưa khớp. Hãy kiểm tra lại bức ảnh cưới trong phòng ngủ.
          </p>
        )}

        <button
          type="button"
          disabled={dateDigits.length !== 8 || !vow}
          onClick={handleConfirm}
          className="w-full rounded bg-amber-700 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Mở Tủ Kỷ Vật
        </button>
      </div>
    </div>
  );
};

interface StudyTimelineModalProps {
  hospitalRead: boolean;
  slipsFound: [boolean, boolean, boolean];
  onSolve: () => void;
  onClose: () => void;
}

const SLIP_DEFS = [
  { id: 2, text: '“Ngày anh hứa sẽ không bao giờ bỏ em.”' },
  { id: 0, text: '“Ngày gia đình chúng ta nhận được tin vui.”' },
  { id: 1, text: '“Ngày mọi thứ bắt đầu thay đổi.”' },
];
const CORRECT_TIMELINE_IDS = [2, 0, 1]; // Lời hứa -> Tin vui -> Bi kịch thay đổi

export const StudyTimelineModal: React.FC<StudyTimelineModalProps> = ({
  hospitalRead,
  slipsFound,
  onSolve,
  onClose,
}) => {
  const [timeline, setTimeline] = useState<number[]>([]);
  const [error, setError] = useState(false);

  const slipsCount = slipsFound.filter(Boolean).length;
  const ready = hospitalRead && slipsCount === 3;

  const toggleSlip = (id: number) => {
    setError(false);
    if (timeline.includes(id)) {
      setTimeline((p) => p.filter((x) => x !== id));
    } else if (timeline.length < 3) {
      setTimeline((p) => [...p, id]);
    }
  };

  const handleConfirm = () => {
    if (timeline.length !== 3) return;
    if (CORRECT_TIMELINE_IDS.every((id, i) => timeline[i] === id)) {
      onSolve();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-lg border border-amber-900/50 bg-[#0d0c10] p-5 sm:p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-amber-400/80">
              Ngăn Tủ Khóa · Phòng Làm Việc
            </p>
            <h2 className="mt-1 font-serif text-xl text-[#f3f0e8]">Sự Thật Bị Che Giấu</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!ready ? (
          <div className="space-y-3 text-sm text-zinc-300">
            <p>
              Ngăn tủ này cần ghép đúng trình tự thời gian từ tập hồ sơ bệnh viện cũ và 3 mẩu giấy ký ức:
            </p>
            <div className="space-y-2 rounded border border-white/10 bg-black/50 p-3 text-xs">
              <div className={hospitalRead ? 'text-emerald-400' : 'text-amber-300'}>
                {hospitalRead ? '✓ Đã đọc Tập Hồ Sơ Bệnh Viện Cũ' : '• Chưa đọc Tập Hồ Sơ Bệnh Viện Cũ'}
              </div>
              <div className={slipsCount === 3 ? 'text-emerald-400' : 'text-amber-300'}>
                {slipsCount === 3
                  ? '✓ Đã thu thập đủ 3/3 mẩu giấy ký ức'
                  : `• Đã tìm thấy ${slipsCount}/3 mẩu giấy ký ức`}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded border border-white/20 bg-white/10 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/20"
            >
              Tiếp Tục Tìm Trong Phòng
            </button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-zinc-300">
              Đối chiếu với tập hồ sơ bệnh viện, hãy sắp xếp 3 mẩu giấy theo đúng trình tự thời gian từ lúc hạnh phúc đến khi bi kịch ập xuống:
            </p>

            {/* Timeline Slots */}
            <div className="mb-3 space-y-2 rounded border border-white/10 bg-black/50 p-3">
              {[0, 1, 2].map((slot) => {
                const sid = timeline[slot];
                const def = SLIP_DEFS.find((s) => s.id === sid);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      if (sid !== undefined) setTimeline((p) => p.filter((x) => x !== sid));
                    }}
                    className="flex w-full items-center justify-between rounded border border-white/15 bg-white/[0.03] px-3 py-2 text-left text-xs"
                  >
                    <span className="font-mono uppercase text-amber-400">Mốc {slot + 1}</span>
                    <span className="ml-3 flex-1 text-zinc-200">
                      {def ? def.text : '— Chưa chọn —'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Slip Buttons */}
            <div className="mb-4 space-y-2">
              {SLIP_DEFS.map((slip) => {
                const idx = timeline.indexOf(slip.id);
                const selected = idx !== -1;
                return (
                  <button
                    key={slip.id}
                    type="button"
                    onClick={() => toggleSlip(slip.id)}
                    className={`w-full rounded border p-2.5 text-left transition ${
                      selected
                        ? 'border-amber-400/70 bg-amber-950/35 text-amber-100'
                        : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{slip.text}</span>
                      <span className="text-amber-300">{selected ? `#${idx + 1}` : 'Chọn'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="mb-3 rounded border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-300">
                Trình tự sự thật chưa khớp. Hãy nhớ lại: lời hứa ban đầu, rồi đến tin vui gia đình, sau cùng mới là biến cố khiến mọi thứ đổi thay.
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setTimeline([]);
                  setError(false);
                }}
                className="rounded border border-white/15 bg-white/5 px-3 py-2 text-xs text-zinc-300 hover:bg-white/10"
              >
                Xếp lại
              </button>
              <button
                type="button"
                disabled={timeline.length !== 3}
                onClick={handleConfirm}
                className="rounded bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-40"
              >
                Mở Ngăn Tủ
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface ShotgunWorkbenchModalProps {
  pieces: [boolean, boolean, boolean, boolean];
  placedMask: [boolean, boolean, boolean, boolean];
  onPlacePiece: (slotIndex: number) => void;
  onClaimShotgun: () => void;
  onClose: () => void;
}

const PIECE_NAMES = [
  'Mảnh 1 · Nòng Súng',
  'Mảnh 2 · Thân Khóa Nòng',
  'Mảnh 3 · Báng Gỗ',
  'Mảnh 4 · Ống Bơm',
];

export const ShotgunWorkbenchModal: React.FC<ShotgunWorkbenchModalProps> = ({
  pieces,
  placedMask,
  onPlacePiece,
  onClaimShotgun,
  onClose,
}) => {
  const collectedCount = pieces.filter(Boolean).length;
  const allPlaced = placedMask.every(Boolean);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-lg border border-amber-800/60 bg-[#0d0c10] p-5 sm:p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-amber-400/80">
              Bàn Lắp Ráp Trên Gác Mái
            </p>
            <h2 className="mt-1 font-serif text-xl sm:text-2xl text-[#f3f0e8]">
              Lắp Ráp Khẩu Shotgun
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-sm text-zinc-300">
          {collectedCount < 4
            ? `Bạn mới tìm được ${collectedCount}/4 mảnh súng. Hãy chạm từng vị trí để kiểm tra tiến độ lắp ráp.`
            : allPlaced
              ? 'Tất cả bộ phận đã khớp hoàn chỉnh cùng 1 viên đạn duy nhất nằm bên cạnh.'
              : 'Đã đủ 4 mảnh! Hãy đặt từng mảnh lên bàn để lắp ráp hoàn chỉnh.'}
        </p>

        <div className="mb-4 space-y-2">
          {PIECE_NAMES.map((label, idx) => {
            const hasPiece = pieces[idx];
            const isPlaced = placedMask[idx];
            return (
              <div
                key={label}
                className={`flex items-center justify-between rounded border px-3.5 py-2.5 text-sm ${
                  isPlaced
                    ? 'border-emerald-600/60 bg-emerald-950/35 text-emerald-100'
                    : hasPiece
                      ? 'border-amber-600/50 bg-amber-950/25 text-amber-100'
                      : 'border-white/10 bg-black/45 text-zinc-500'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {hasPiece ? (
                    <Check className={`h-4 w-4 ${isPlaced ? 'text-emerald-400' : 'text-amber-400'}`} />
                  ) : (
                    <Lock className="h-4 w-4 text-zinc-600" />
                  )}
                  <span>{label}</span>
                </div>
                {isPlaced ? (
                  <span className="text-xs font-semibold text-emerald-400">Đã gắn</span>
                ) : hasPiece ? (
                  <button
                    type="button"
                    onClick={() => onPlacePiece(idx)}
                    className="rounded bg-amber-700 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-600"
                  >
                    Đặt lên bàn
                  </button>
                ) : (
                  <span className="text-xs">Chưa tìm thấy</span>
                )}
              </div>
            );
          })}
        </div>

        {allPlaced ? (
          <div className="space-y-3 rounded border border-red-800/50 bg-red-950/25 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
              <ShieldAlert className="h-4 w-4 text-red-400" />
              Đạn Còn Lại: 1 / 1
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              “Bạn chỉ có một cơ hội. Hãy lựa chọn thật cẩn thận.”
            </p>
            <button
              type="button"
              onClick={onClaimShotgun}
              className="w-full rounded bg-red-800 py-2.5 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-red-700"
            >
              Nhặt Shotgun & 1 Viên Đạn
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded border border-white/15 bg-white/5 py-2.5 text-xs font-semibold uppercase tracking-widest text-zinc-200 hover:bg-white/10"
          >
            Rời Bàn Lắp Ráp
          </button>
        )}
      </div>
    </div>
  );
};
