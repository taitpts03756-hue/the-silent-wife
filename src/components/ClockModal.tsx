import React, { useState } from 'react';
import { Clock, RotateCw, X } from 'lucide-react';

interface ClockModalProps {
  onSolve: () => void;
  onClose: () => void;
}

export const ClockModal: React.FC<ClockModalProps> = ({ onSolve, onClose }) => {
  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(35);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hourAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30;
  const minuteAngle = (minute / 60) * 360;

  const handleConfirm = () => {
    if (hour === 12 && minute === 0) {
      onSolve();
    } else {
      setErrorMsg('Kim đồng hồ vẫn chưa dừng đúng thời điểm. Hãy đọc lại mảnh giấy phía sau đồng hồ.');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#151211] border border-[#3a3028] rounded-xl p-5 sm:p-6 text-[#ede5d8] shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#d4a36a]" />
            <h2 className="font-display text-2xl font-semibold">Đồng Hồ Treo Tường</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#9e9488] hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
            aria-label="Đóng đồng hồ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs italic text-[#c7b9a5] bg-[#1e1916] border border-[#322922] rounded-lg px-3.5 py-2.5 mb-5">
          Mảnh giấy phía sau đồng hồ: “Thời gian của chúng ta đã dừng lại đúng khoảnh khắc cả khu phố chìm trong bóng tối.” — Hãy tìm bản tin đêm mất điện trong ngôi nhà để biết giờ chính xác.
        </p>

        {/* Visual SVG Clock Face */}
        <div className="flex justify-center mb-5">
          <svg viewBox="0 0 200 200" className="w-44 h-44">
            <circle cx="100" cy="100" r="92" fill="#e9dec9" stroke="#3a2618" strokeWidth="8" />
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, idx) => {
              const rad = ((idx / 12) * Math.PI * 2) - Math.PI / 2;
              const x = 100 + Math.cos(rad) * 72;
              const y = 100 + Math.sin(rad) * 72;
              return (
                <text
                  key={n}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#1f1610"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="serif"
                >
                  {n}
                </text>
              );
            })}
            {/* Hour Hand */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="52"
              stroke="#1f1610"
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 100 100)`}
            />
            {/* Minute Hand */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="34"
              stroke="#7c1d22"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle} 100 100)`}
            />
            <circle cx="100" cy="100" r="5" fill="#2a1d14" />
          </svg>
        </div>

        <div className="text-center font-mono-num text-lg font-semibold mb-4 text-[#f5efe8]">
          {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setHour((h) => (h % 12) + 1);
            }}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-[#221d1b] hover:bg-[#2d2623] border border-white/10 rounded-lg text-xs font-medium cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Xoay Kim Giờ (+1h)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setMinute((m) => (m + 5) % 60);
            }}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-[#221d1b] hover:bg-[#2d2623] border border-white/10 rounded-lg text-xs font-medium cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Xoay Kim Phút (+5p)</span>
          </button>
        </div>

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
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#8e141b] hover:bg-[#a91922] rounded-lg cursor-pointer"
          >
            Xác Nhận Thời Gian
          </button>
        </div>
      </div>
    </div>
  );
};
