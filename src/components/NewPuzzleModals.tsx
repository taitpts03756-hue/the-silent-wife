import React, { useState } from 'react';
import { Calendar, Check, FileWarning, Heart, Image as ImageIcon, RotateCcw, Sparkles, X } from 'lucide-react';

interface TornPaperModalProps {
  scrapsFound: [boolean, boolean, boolean];
  onSolve: () => void;
  onClose: () => void;
}

interface ScrapDef {
  id: number;
  location: string;
  fragmentText: string;
  digitHint: string;
}

const SCRAPS: ScrapDef[] = [
  {
    id: 1,
    location: 'Phòng Ăn (Tầng 1)',
    fragmentText: '...bình gốm vỡ, còn lại nét mực viết vội:',
    digitHint: 'Nét cong phía trên',
  },
  {
    id: 0,
    location: 'Dưới Bình Gốm · Phòng Khách',
    fragmentText: '“Kỷ niệm vỡ đôi, nhưng mái ấm bắt đầu từ...”',
    digitHint: 'Nửa câu mở đầu',
  },
  {
    id: 2,
    location: 'Thư Viện Gia Đình (Tầng 1)',
    fragmentText: '...CHỮ SỐ THỨ HAI CỦA KÉT SẮT LÀ [ 2 ].',
    digitHint: 'Đuôi chữ & con số',
  },
];

const CORRECT_SCRAP_ORDER = [0, 1, 2];

export const TornPaperModal: React.FC<TornPaperModalProps> = ({
  scrapsFound,
  onSolve,
  onClose,
}) => {
  const [order, setOrder] = useState<number[]>([]);
  const [error, setError] = useState(false);

  const count = scrapsFound.filter(Boolean).length;
  const allCollected = count === 3;

  const toggleScrap = (id: number) => {
    setError(false);
    if (order.includes(id)) {
      setOrder((prev) => prev.filter((x) => x !== id));
    } else if (order.length < 3) {
      setOrder((prev) => [...prev, id]);
    }
  };

  const handleConfirm = () => {
    if (order.length !== 3) return;
    if (CORRECT_SCRAP_ORDER.every((v, idx) => order[idx] === v)) {
      onSolve();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-xl border border-[#423429] bg-[#141110] p-5 sm:p-6 text-[#ede5d8] shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#d4a36a]">
              Giải Mã · Ghép Mảnh Giấy
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold mt-0.5">
              Bức Thư Bị Xé Làm Ba
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9e9488] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!allCollected ? (
          <div className="space-y-3 text-sm text-[#d2c8bc]">
            <p>
              Một mảnh giấy dưới đáy bình gốm chỉ là một phần của câu. Hãy tìm đủ 3 mảnh giấy rách quanh Tầng 1 để ghép lại:
            </p>
            <div className="space-y-2 rounded-lg border border-white/10 bg-black/45 p-3 text-xs">
              <div className={scrapsFound[0] ? 'text-emerald-400' : 'text-amber-300'}>
                {scrapsFound[0] ? '✓ Mảnh #1: Đã tìm thấy dưới Bình Gốm Phòng Khách' : '• Mảnh #1: Chưa tìm thấy (Lục tìm quanh Tầng 1)'}
              </div>
              <div className={scrapsFound[1] ? 'text-emerald-400' : 'text-amber-300'}>
                {scrapsFound[1] ? '✓ Mảnh #2: Đã tìm thấy trong Phòng Ăn' : '• Mảnh #2: Chưa tìm thấy (Lục tìm quanh Tầng 1)'}
              </div>
              <div className={scrapsFound[2] ? 'text-emerald-400' : 'text-amber-300'}>
                {scrapsFound[2] ? '✓ Mảnh #3: Đã tìm thấy trong Thư Viện Gia Đình' : '• Mảnh #3: Chưa tìm thấy (Lục tìm quanh Tầng 1)'}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-[#27201c] hover:bg-[#352b25] border border-white/15 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              Tiếp Tục Tìm ({count}/3 mảnh)
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-[#cfc5b9] mb-4">
              Bạn đã nhặt đủ 3 mảnh giấy! Hãy ghép chúng theo đúng thứ tự từ trái sang phải để đọc trọn vẹn câu văn và chữ số bị xé:
            </p>

            {/* Assembly Tray */}
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-black/45 p-2.5 mb-4">
              {[0, 1, 2].map((slotIdx) => {
                const sid = order[slotIdx];
                const sc = SCRAPS.find((s) => s.id === sid);
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => {
                      if (sid !== undefined) toggleScrap(sid);
                    }}
                    className={`min-h-[76px] rounded border p-2 text-left text-[11px] transition-colors ${
                      sc
                        ? 'border-[#d4a36a]/70 bg-[#271e17] text-[#f5ece0]'
                        : 'border-dashed border-white/15 bg-white/[0.02] text-[#837970]'
                    }`}
                  >
                    <div className="font-mono-num text-[10px] text-[#c99a61]">
                      Vị trí {slotIdx + 1}
                    </div>
                    <div className="mt-1 font-medium leading-snug">
                      {sc ? sc.fragmentText : 'Chưa đặt'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Scrap Choices */}
            <div className="space-y-2 mb-4">
              {SCRAPS.map((scrap) => {
                const idx = order.indexOf(scrap.id);
                const selected = idx !== -1;
                return (
                  <button
                    key={scrap.id}
                    type="button"
                    onClick={() => toggleScrap(scrap.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-amber-400/70 bg-amber-950/30 text-amber-100'
                        : 'border-white/12 bg-white/[0.04] text-[#e1d8cc] hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#d4a36a]">
                      <span>{scrap.location}</span>
                      <span>{selected ? `Đã đặt #${idx + 1}` : 'Chạm để ghép'}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium italic">
                      {scrap.fragmentText}
                    </p>
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="mb-3 rounded-lg border border-red-700/50 bg-red-950/40 px-3 py-2 text-xs text-red-200 flex items-center gap-2">
                <FileWarning className="w-4 h-4 shrink-0" />
                <span>Mép giấy xé chưa khớp nhau. Hãy đọc trình tự từ câu mở đầu → dấu hai chấm → kết thúc.</span>
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setOrder([]);
                  setError(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#cfc5ba] hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ghép lại</span>
              </button>
              <button
                type="button"
                disabled={order.length !== 3}
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 rounded-lg bg-[#8e141b] hover:bg-[#a91922] disabled:opacity-40 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Khớp Mảnh Giấy</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface CalendarRiddleModalProps {
  onSolve: () => void;
  onClose: () => void;
}

export const CalendarRiddleModal: React.FC<CalendarRiddleModalProps> = ({
  onSolve,
  onClose,
}) => {
  const [pickedDigit, setPickedDigit] = useState<string>('');
  const [error, setError] = useState(false);

  const handleConfirm = () => {
    if (pickedDigit === '1') {
      onSolve();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-xl border border-[#423429] bg-[#141110] p-5 sm:p-6 text-[#ede5d8] shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#d4a36a]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#d4a36a]">
                Ngăn Kéo Tủ Bếp · Tầng 1
              </p>
              <h2 className="font-display text-xl font-semibold">
                Cuốn Lịch Ngày Cưới
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9e9488] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <blockquote className="rounded-lg border-l-2 border-[#b9444a] bg-[#1c1614] px-3.5 py-3 text-xs sm:text-sm italic text-[#e5d8c8] mb-4 leading-relaxed">
          “Chỉ có <strong className="text-[#f4ce87] not-italic">MỘT</strong> ngày duy nhất khiến trái tim anh ngừng đập vì hạnh phúc... Nhìn vào tờ lịch tháng 10 trên tủ lạnh, chữ số hàng đơn vị của ngày 21 (21/10) chính là con số thứ tư của két sắt.”
        </blockquote>

        <p className="text-xs text-[#b5aba0] mb-3">
          Chọn con số tương ứng với mật mã thứ 4 từ câu đố cuốn lịch:
        </p>

        <div className="grid grid-cols-5 gap-2 mb-4">
          {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setError(false);
                setPickedDigit(d);
              }}
              className={`rounded-lg border py-2.5 font-mono-num text-base font-bold transition-colors cursor-pointer ${
                pickedDigit === d
                  ? 'border-[#d4a36a] bg-[#362619] text-[#ffe1a6]'
                  : 'border-white/12 bg-white/[0.04] text-[#dfd5c9] hover:bg-white/[0.1]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-3 rounded border border-red-700/50 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            Chưa đúng. Hãy đọc lại gợi ý về “chỉ có một ngày duy nhất” và chữ số cuối của ngày 21.
          </p>
        )}

        <button
          type="button"
          disabled={!pickedDigit}
          onClick={handleConfirm}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#8e141b] hover:bg-[#a91922] disabled:opacity-40 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Xác Nhận Con Số</span>
        </button>
      </div>
    </div>
  );
};

interface PhotoOrderModalProps {
  onSolve: () => void;
  onClose: () => void;
}

interface PhotoCard {
  id: string;
  title: string;
  caption: string;
}

const PHOTO_CARDS: PhotoCard[] = [
  { id: 'rain', title: 'Ảnh #3 · Khúc Cua Đêm Bão', caption: 'Ánh đèn pha trắng lóa dưới cơn mưa xối xả.' },
  { id: 'wedding', title: 'Ảnh #1 · Lễ Cưới Váy Trắng', caption: 'Nụ cười rạng rỡ dưới ánh nến phòng tiệc.' },
  { id: 'crib', title: 'Ảnh #4 · Chiếc Nôi Trống', caption: 'Căn phòng trẻ em lạnh lẽo và hai trái tim tan vỡ.' },
  { id: 'ultrasound', title: 'Ảnh #2 · Tờ Giấy Siêu Âm', caption: 'Hai vợ chồng ôm nhau khóc vì niềm vui sắp có con.' },
];

const CORRECT_PHOTO_ORDER = ['wedding', 'ultrasound', 'rain', 'crib'];

export const PhotoOrderModal: React.FC<PhotoOrderModalProps> = ({
  onSolve,
  onClose,
}) => {
  const [order, setOrder] = useState<string[]>([]);
  const [error, setError] = useState(false);

  const togglePhoto = (id: string) => {
    setError(false);
    if (order.includes(id)) {
      setOrder((prev) => prev.filter((x) => x !== id));
    } else if (order.length < 4) {
      setOrder((prev) => [...prev, id]);
    }
  };

  const handleConfirm = () => {
    if (order.length !== 4) return;
    if (CORRECT_PHOTO_ORDER.every((id, i) => order[i] === id)) {
      onSolve();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-xl border border-[#423429] bg-[#141110] p-5 sm:p-6 text-[#ede5d8] shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#e68686]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#e68686]">
                Gương Mờ Phòng Tắm · Tầng 1
              </p>
              <h2 className="font-display text-xl font-semibold">
                Sắp Xếp 4 Bức Ảnh Ký Ức
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9e9488] hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#cfc5b9] mb-4 leading-relaxed">
          Lớp hơi nước tan đi để lộ <span className="inline-flex items-center gap-1 text-red-400 font-semibold"><Heart className="w-3.5 h-3.5 fill-red-500" /> 2 trái tim son đỏ</span> cùng 4 bức ảnh kỷ niệm dán quanh viền gương. Hãy xếp chúng theo đúng trình tự thời gian để mở khóa chữ số thứ 5:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg border border-white/10 bg-black/45 p-2.5 mb-4">
          {[0, 1, 2, 3].map((slotIdx) => {
            const pid = order[slotIdx];
            const card = PHOTO_CARDS.find((p) => p.id === pid);
            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => {
                  if (pid) togglePhoto(pid);
                }}
                className={`min-h-[68px] rounded border p-2 text-left text-[11px] ${
                  card
                    ? 'border-red-400/60 bg-red-950/25 text-red-100'
                    : 'border-dashed border-white/15 bg-white/[0.02] text-[#837970]'
                }`}
              >
                <div className="font-mono-num text-[10px] text-red-300">Khung {slotIdx + 1}</div>
                <div className="mt-1 font-semibold leading-tight">
                  {card ? card.title.split('·')[1] : 'Trống'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 mb-4">
          {PHOTO_CARDS.map((card) => {
            const idx = order.indexOf(card.id);
            const selected = idx !== -1;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => togglePhoto(card.id)}
                className={`w-full rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  selected
                    ? 'border-red-400/75 bg-red-950/35 text-red-100'
                    : 'border-white/12 bg-white/[0.04] text-[#e1d8cc] hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{card.title}</span>
                  <span className="text-red-300">{selected ? `#${idx + 1}` : 'Chọn'}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#aca095]">{card.caption}</p>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded border border-red-700/50 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            Thứ tự bức ảnh chưa khớp với diễn biến cuộc đời hai vợ chồng.
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOrder([]);
              setError(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#cfc5ba] hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xếp lại</span>
          </button>
          <button
            type="button"
            disabled={order.length !== 4}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#8e141b] hover:bg-[#a91922] disabled:opacity-40 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Xác Nhận Trình Tự</span>
          </button>
        </div>
      </div>
    </div>
  );
};
