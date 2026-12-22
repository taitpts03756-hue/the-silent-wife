import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';

interface WordBoxModalProps {
  hasDiary: boolean;
  onSolve: () => void;
  onClose: () => void;
}

export const WordBoxModal: React.FC<WordBoxModalProps> = ({
  hasDiary,
  onSolve,
  onClose,
}) => {
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const normalize = (s: string) =>
    s
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/Đ/g, 'D');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalize(answer);
    if (norm === 'EMPTY' || norm === 'TRONG RONG' || norm === 'TRONG KHONG') {
      onSolve();
    } else {
      setErrorMsg('Không đúng... Hãy suy nghĩ về thứ còn sót lại khi tất cả biến mất.');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#151214] border border-[#3a3028] rounded-xl p-5 sm:p-6 text-[#ede5d8] shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#d4a36a]" />
            <h2 className="font-display text-2xl font-semibold">Chiếc Hộp Khóa Bí Mật</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#9e9488] hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
            aria-label="Đóng hộp khóa"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#1e1917] border border-[#322922] rounded-lg p-4 mb-4 text-xs leading-relaxed text-[#dfd5c5]">
          {hasDiary ? (
            <>
              <p className="font-semibold text-[#ecc977] mb-1.5">LỜI NHẮN CUỐI CÙNG TRONG NHẬT KÝ:</p>
              <p className="italic">
                “Hai chúng ta từng có những ngày hạnh phúc. Một người đã ra đi. Hai trái tim từng chung một mái nhà. Không còn ai ở bên cạnh.”
              </p>
              <p className="mt-2 font-medium text-[#f6efe2]">
                “Khi tất cả đã biến mất, thứ còn lại là gì?”
              </p>
              <p className="mt-1 text-[#a89882]">Gợi ý: Đáp án bằng tiếng Anh (5 chữ cái) hoặc tiếng Việt.</p>
            </>
          ) : (
            <p className="text-[#c8b9a5]">
              Chiếc hộp yêu cầu một mật khẩu bằng chữ. Hãy tìm chiếc chìa khóa trong phòng để mở ngăn bàn và đọc cuốn nhật ký trước!
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setErrorMsg(null);
            }}
            placeholder="Nhập mật mã bằng chữ..."
            autoFocus
            className="w-full px-4 py-3 mb-3 bg-[#0c0b0d] border border-white/15 rounded-lg text-sm font-mono-num uppercase tracking-wider text-[#f5efe8] placeholder:text-[#6f6760] placeholder:normal-case focus:outline-none focus:border-[#d4a36a]"
          />

          {errorMsg && <p className="text-xs text-[#ef6c6c] mb-3">{errorMsg}</p>}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[#b5ada5] hover:text-white cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#8e141b] hover:bg-[#a91922] rounded-lg cursor-pointer"
            >
              Mở Khóa Hộp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
