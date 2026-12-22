import React, { useEffect, useState } from 'react';
import { Delete, Frame, Sparkles, X } from 'lucide-react';

interface PortraitModalProps {
  unlocked: boolean;
  knownDigits: (string | null)[];
  onSubmitCode: (code: string) => boolean;
  onClose: () => void;
}

export const PortraitModal: React.FC<PortraitModalProps> = ({
  unlocked,
  knownDigits,
  onSubmitCode,
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pressDigit = (d: string) => {
    setErrorMsg(null);
    if (input.length < 8) {
      setInput((prev) => prev + d);
    }
  };

  const handleConfirm = () => {
    if (input.length < 8) {
      setErrorMsg('Hãy nhập đủ 8 chữ số vào khóa ẩn phía sau bức tranh.');
      return;
    }
    const ok = onSubmitCode(input);
    if (!ok) {
      setErrorMsg('Không khớp... Hãy thử dãy 8 số tìm được từ ngôi nhà và sân vườn.');
      setInput('');
    }
  };

  useEffect(() => {
    if (unlocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setErrorMsg(null);
        setInput((prev) => (prev.length < 8 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setErrorMsg(null);
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && input.length === 8) {
        const ok = onSubmitCode(input);
        if (!ok) {
          setErrorMsg('Không khớp... Hãy thử dãy 8 số tìm được từ ngôi nhà và sân vườn.');
          setInput('');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [unlocked, input, onSubmitCode]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#151214] border border-[#3c3028] rounded-xl p-5 sm:p-6 text-[#ede8e2] shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <Frame className="w-4 h-4 text-[#d4a36a]" />
            <h2 className="font-display text-2xl font-semibold">Bức Tranh Vợ Chồng</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#9b938c] hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
            aria-label="Đóng bức tranh"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {unlocked ? (
          <div className="space-y-4">
            <div className="bg-[#1c1714] border border-[#5c462e] rounded-lg p-4 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs text-[#ecc977] mb-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Mật Mã Ẩn &amp; Bức Thư Phía Sau Khung Tranh Đã Rơi Ra</span>
              </div>
              <p className="text-xs text-[#cfc4b4] leading-relaxed mb-3">
                Tấm gỗ sau khung tranh trượt mở, làm rơi ra mảnh mật mã khắc bằng dao bạc cùng một bức thư viết tay đã ố vàng:
              </p>
              <div className="inline-block px-5 py-2.5 bg-[#0e0b0a] border border-[#d4a36a]/50 rounded-lg font-mono-num text-2xl sm:text-3xl font-bold tracking-[0.18em] text-[#f6d992]">
                11072008
              </div>
              <p className="text-[11px] text-[#a89b8c] mt-2">
                Ngày hai vợ chồng dọn về tổ ấm (11/07/2008). Hãy đem mật mã <span className="font-mono-num text-[#f6d992] font-semibold">11072008</span> nhập vào két sắt ở Phòng Làm Việc (Tầng 2).
              </p>
            </div>

            <div className="bg-[#1f1914] border border-[#4d3c2d] rounded-lg p-4 max-h-[42vh] overflow-y-auto text-xs text-[#e6dacb] leading-relaxed space-y-2.5">
              <p className="font-display text-base italic font-semibold text-[#f3d8ae]">
                Gửi anh, người em yêu nhất.
              </p>
              <p>Anh còn nhớ ngày đầu tiên hai vợ chồng dọn về ngôi nhà này không?</p>
              <p>
                Em vẫn nhớ nụ cười của anh, nhớ những buổi chiều chúng ta cùng đi dạo, những lần anh nắm tay em và hứa rằng sẽ ở bên em dù có chuyện gì xảy ra.
              </p>
              <p>Em đã từng nghĩ mình là người phụ nữ may mắn nhất thế gian.</p>
              <p>
                Rồi chúng ta biết tin có một sinh linh bé nhỏ đang lớn lên trong em. Em đã hạnh phúc đến mức không thể ngủ được. Em tưởng tượng về căn phòng nhỏ, những món đồ chơi và cả ngày con gọi anh là bố.
              </p>
              <p>Em đã nghĩ gia đình mình sẽ thật trọn vẹn.</p>
              <p>Nhưng rồi ngày hôm ấy đến...</p>
              <p className="text-[#f1b6b6]">Bác sĩ nói rằng chúng ta không thể giữ được con nữa... Và em đã tự tay chôn cất con dưới nấm mồ nhỏ ngoài sân vườn.</p>
              <p>
                Em vẫn nhớ cảm giác lạnh buốt khi nghe những lời đó. Em đã khóc rất nhiều, nhưng điều khiến em đau lòng nhất là nhìn thấy anh cũng cố gắng tỏ ra mạnh mẽ để an ủi em.
              </p>
              <p>Từ ngày đó, căn nhà này không còn giống như trước nữa.</p>
              <p>
                Em vẫn nghe thấy tiếng cười của con trong những giấc mơ. Em vẫn tưởng tượng anh đang bế con trên tay. Em biết tất cả chỉ là tưởng tượng, nhưng em không thể ngừng nhớ.
              </p>
              <p>Em xin lỗi vì đã khiến anh phải chịu đựng cùng em.</p>
              <p>
                Em chỉ muốn được trở lại những ngày tháng hạnh phúc ấy. Được mặc chiếc váy cưới trắng, được nắm tay anh và được tin rằng chúng ta sẽ có một gia đình nhỏ.
              </p>
              <p>Nếu một ngày nào đó em không còn là chính mình, xin anh hãy nhớ rằng...</p>
              <p className="pt-1 font-medium text-[#f5dec0]">
                Em đã yêu anh bằng tất cả những gì em có.
                <br />
                Mãi mãi là vợ của anh.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#7c1d22] hover:bg-[#96232a] rounded-lg cursor-pointer"
              >
                Tiếp Tục
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#b7aba0] leading-relaxed mb-3">
              Phía sau khung tranh cưới có một ổ khóa 8 số bí mật ẩn dưới lớp vải lót. Nếu bạn đã giải được dãy 8 số trong ngôi nhà và sân vườn, hãy thử nhập vào đây.
            </p>
            <p className="text-xs text-[#9c9187] mb-3">
              Manh mối đã tìm ({knownDigits.filter(Boolean).length}/8):{' '}
              <span className="font-mono-num text-[#e6d5b8] font-semibold">
                {knownDigits.map((d) => d ?? '?').join(' ')}
              </span>
            </p>

            <div className="grid grid-cols-8 gap-1.5 mb-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <div
                  key={idx}
                  className="h-11 sm:h-12 flex items-center justify-center bg-[#0c0b0d] border border-white/15 rounded-lg font-mono-num text-base sm:text-xl font-semibold text-[#f3ede2]"
                >
                  {input[idx] ?? '·'}
                </div>
              ))}
            </div>

            {errorMsg && <p className="text-xs text-[#ef6c6c] mb-3">{errorMsg}</p>}

            <div className="grid grid-cols-3 gap-2.5 mb-5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => pressDigit(d)}
                  className="h-11 bg-[#1e1c21] hover:bg-[#2a272e] border border-white/10 rounded-lg font-mono-num text-base font-medium transition-colors cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setErrorMsg(null);
                }}
                className="h-11 bg-[#1e1c21] hover:bg-[#2a272e] border border-white/10 rounded-lg text-xs text-[#c7bfb7] cursor-pointer"
              >
                Xóa hết
              </button>
              <button
                type="button"
                onClick={() => pressDigit('0')}
                className="h-11 bg-[#1e1c21] hover:bg-[#2a272e] border border-white/10 rounded-lg font-mono-num text-base font-medium cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setInput((p) => p.slice(0, -1))}
                className="h-11 flex items-center justify-center bg-[#1e1c21] hover:bg-[#2a272e] border border-white/10 rounded-lg text-[#c7bfb7] cursor-pointer"
                aria-label="Xóa một số"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#b5ada5] hover:text-white cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#8f6a32] hover:bg-[#a67c3c] rounded-lg transition-colors cursor-pointer"
              >
                Mở Sau Bức Tranh
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
