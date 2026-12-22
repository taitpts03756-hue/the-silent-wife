import React, { useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';

interface SafeModalProps {
  knownDigits: (string | null)[];
  portraitUnlocked: boolean;
  onSubmit: (code: string) => boolean;
  onClose: () => void;
}

export const SafeModal: React.FC<SafeModalProps> = ({
  knownDigits,
  portraitUnlocked,
  onSubmit,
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
      setErrorMsg('Hãy nhập đủ 8 chữ số từ các manh mối trong nhà và sân vườn.');
      return;
    }
    const ok = onSubmit(input);
    if (!ok) {
      setErrorMsg('Sai mật mã! Tiếng bíp lớn vừa phát ra có thể khiến người vợ nghi ngờ.');
      setInput('');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setErrorMsg(null);
        setInput((prev) => (prev.length < 8 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setErrorMsg(null);
        setInput((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && input.length === 8) {
        const ok = onSubmit(input);
        if (!ok) {
          setErrorMsg('Sai mật mã! Tiếng bíp lớn vừa phát ra có thể khiến người vợ nghi ngờ.');
          setInput('');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [input, onSubmit]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#141316] border border-white/15 rounded-xl p-5 sm:p-6 text-[#ede8e2] shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#d4a36a]" />
            <h2 className="font-display text-2xl font-semibold">Két Sắt Thuốc Giải</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#9b938c] hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
            aria-label="Đóng két sắt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#a9a098] mb-2">
          Manh mối đã giải ({knownDigits.filter(Boolean).length}/8):{' '}
          <span className="font-mono-num text-[#e6d5b8] font-semibold">
            {knownDigits.map((d) => d ?? '?').join(' ')}
          </span>
        </p>
        {portraitUnlocked && (
          <p className="text-xs text-[#f6d992] mb-3">
            Mật mã sau Bức Tranh Vợ Chồng: <span className="font-mono-num font-bold">11072008</span>
          </p>
        )}

        {/* 8 Display slots */}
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
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#157347] hover:bg-[#198754] rounded-lg transition-colors cursor-pointer"
          >
            Mở Két Sắt
          </button>
        </div>
      </div>
    </div>
  );
};
