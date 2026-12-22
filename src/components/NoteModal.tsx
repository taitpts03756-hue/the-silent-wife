import React from 'react';
import { KeyRound, X } from 'lucide-react';
import { ReadableNote } from '../game/types';

interface NoteModalProps {
  note: ReadableNote;
  onClose: () => void;
}

export const NoteModal: React.FC<NoteModalProps> = ({ note, onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4">
      <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#161312] border border-[#3a3028] rounded-xl p-5 sm:p-7 text-[#ebe3d5] shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs text-[#a89882] mb-1">{note.subtitle}</p>
            <h2 className="font-display text-2xl font-semibold text-[#f6efe2]">
              {note.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#a89882] hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#1e1916] border border-[#322922] rounded-lg p-5 mb-5 whitespace-pre-line text-sm leading-relaxed text-[#dfd5c5]">
          {note.body}
        </div>

        {note.extraTag && (
          <div className="flex items-center gap-2 text-xs text-[#ecc977] mb-4">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>{note.extraTag}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/10">
          {note.highlightDigit ? (
            <span className="text-xs text-[#e6c990] font-semibold">
              Chữ số tìm được: <span className="font-mono-num text-base ml-1">{note.highlightDigit}</span>
            </span>
          ) : (
            <span className="text-xs text-[#9e9488]">Hãy ghi nhớ chi tiết này.</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#7c1d22] hover:bg-[#96232a] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Tiếp Tục
          </button>
        </div>
      </div>
    </div>
  );
};
