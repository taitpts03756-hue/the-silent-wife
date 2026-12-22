import React, { useEffect, useRef } from 'react';
import { LogOut, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface EndingModalProps {
  type: 'caught' | 'epilogue' | 'true_ending' | 'game_over' | 'escape_ending' | 'escape_game_over';
  elapsedSeconds: number;
  cluesFoundCount: number;
  soundMuted?: boolean;
  onToggleMute?: () => void;
  onRestart: () => void;
  onExitToTitle?: () => void;
}

const ScratchedFamilyPhoto: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 540;
    const H = 370;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Dark aged desk/void backdrop
    ctx.fillStyle = '#070606';
    ctx.fillRect(0, 0, W, H);

    // Main Vintage Family Photograph Frame (slightly tilted)
    ctx.save();
    ctx.translate(W / 2 - 28, H / 2);
    ctx.rotate(-0.025);

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(-182, -148, 368, 296);

    // Aged cream photo paper border
    const paperGrad = ctx.createLinearGradient(-185, -152, 185, 152);
    paperGrad.addColorStop(0, '#dfd4be');
    paperGrad.addColorStop(0.55, '#cbbca2');
    paperGrad.addColorStop(1, '#b6a58a');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(-185, -152, 370, 304);

    // Photo inner image area (warm sepia portrait)
    const innerGrad = ctx.createLinearGradient(0, -134, 0, 114);
    innerGrad.addColorStop(0, '#4f4236');
    innerGrad.addColorStop(0.55, '#3b3027');
    innerGrad.addColorStop(1, '#261e18');
    ctx.fillStyle = innerGrad;
    ctx.fillRect(-167, -134, 334, 248);

    // Soft window / background glow inside old photo
    const bgGlow = ctx.createRadialGradient(0, -30, 15, 0, -20, 165);
    bgGlow.addColorStop(0, 'rgba(222, 198, 164, 0.25)');
    bgGlow.addColorStop(1, 'rgba(30, 22, 18, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(-167, -134, 334, 248);

    // --- HUSBAND (Left) ---
    // Suit / shoulders
    ctx.fillStyle = '#1b1817';
    ctx.beginPath();
    ctx.moveTo(-125, 114);
    ctx.quadraticCurveTo(-124, 14, -76, 12);
    ctx.quadraticCurveTo(-22, 14, -18, 114);
    ctx.closePath();
    ctx.fill();

    // White shirt collar
    ctx.fillStyle = '#d4c9b8';
    ctx.beginPath();
    ctx.moveTo(-88, 13);
    ctx.lineTo(-74, 42);
    ctx.lineTo(-60, 13);
    ctx.closePath();
    ctx.fill();

    // Neck & head base (before ink scratch)
    ctx.fillStyle = '#cab79f';
    ctx.fillRect(-83, -12, 18, 28);
    ctx.beginPath();
    ctx.ellipse(-74, -42, 29, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- WIFE (Right, smiling warmly) ---
    // Light vintage dress
    ctx.fillStyle = '#dfd5c3';
    ctx.beginPath();
    ctx.moveTo(8, 114);
    ctx.quadraticCurveTo(16, 22, 62, 18);
    ctx.quadraticCurveTo(114, 22, 122, 114);
    ctx.closePath();
    ctx.fill();

    // Wife neck & head
    ctx.fillStyle = '#d8c5ae';
    ctx.fillRect(54, -4, 16, 26);
    // Hair back
    ctx.fillStyle = '#201815';
    ctx.beginPath();
    ctx.ellipse(62, -32, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#decbb4';
    ctx.beginPath();
    ctx.ellipse(61, -30, 25, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bangs / hair part
    ctx.fillStyle = '#201815';
    ctx.beginPath();
    ctx.arc(61, -46, 26, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    // Gentle eyes & warm smile
    ctx.fillStyle = '#2a201b';
    ctx.beginPath();
    ctx.arc(52, -31, 2.3, 0, Math.PI * 2);
    ctx.arc(70, -31, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b3e36';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(61, -21, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // --- VIOLENT BLACK INK SCRIBBLES OBLITERATING HUSBAND'S FACE ---
    ctx.save();
    ctx.strokeStyle = '#070607';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const scribbles: [number, number, number, number, number][] = [
      [-105, -72, -40, -10, 8],
      [-42, -74, -106, -12, 9],
      [-98, -60, -46, -54, 7],
      [-104, -36, -42, -32, 10],
      [-96, -18, -48, -22, 8],
      [-86, -82, -62, -6, 7],
      [-60, -80, -88, -8, 8],
      [-102, -48, -44, -44, 11],
    ];
    for (const [x1, y1, x2, y2, w] of scribbles) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + 6, (y1 + y2) / 2 - 7, x2, y2);
      ctx.stroke();
    }

    // Dense jagged ink loops across the face
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const ang = i * 0.95;
      const rx = 26 + (i % 3) * 7;
      const ry = 31 + (i % 2) * 8;
      const px = -74 + Math.cos(ang) * rx * 0.9;
      const py = -42 + Math.sin(ang) * ry * 0.9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Ink bleed / dark blotch center
    const inkBlob = ctx.createRadialGradient(-74, -42, 8, -74, -42, 42);
    inkBlob.addColorStop(0, 'rgba(6, 5, 6, 0.96)');
    inkBlob.addColorStop(0.65, 'rgba(10, 8, 9, 0.86)');
    inkBlob.addColorStop(1, 'rgba(10, 8, 9, 0)');
    ctx.fillStyle = inkBlob;
    ctx.beginPath();
    ctx.arc(-74, -42, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Aging photo dust / creases
    ctx.strokeStyle = 'rgba(235, 224, 205, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-165, -40);
    ctx.lineTo(165, 24);
    ctx.moveTo(40, -134);
    ctx.lineTo(14, 112);
    ctx.stroke();

    // Handwritten caption on bottom margin of family photo
    ctx.fillStyle = '#382c23';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Gia đình nhỏ của chúng ta', -20, 136);
    ctx.restore();

    // --- BABY ULTRASOUND FILM TUCKED AT LOWER RIGHT ---
    ctx.save();
    ctx.translate(W / 2 + 128, H / 2 + 54);
    ctx.rotate(0.11);

    // Ultrasound film shadow
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(-72, -58, 152, 126);

    // Dark film frame
    ctx.fillStyle = '#15181c';
    ctx.fillRect(-75, -62, 150, 124);
    ctx.strokeStyle = '#3e4650';
    ctx.lineWidth = 2;
    ctx.strokeRect(-75, -62, 150, 124);

    // Ultrasound fan cone
    const usGrad = ctx.createRadialGradient(0, -40, 8, 0, 8, 76);
    usGrad.addColorStop(0, 'rgba(198, 212, 224, 0.28)');
    usGrad.addColorStop(0.7, 'rgba(110, 124, 138, 0.18)');
    usGrad.addColorStop(1, 'rgba(15, 18, 22, 0.95)');
    ctx.fillStyle = usGrad;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(-56, 36);
    ctx.quadraticCurveTo(0, 50, 56, 36);
    ctx.closePath();
    ctx.fill();

    // Faint curled baby fetus silhouette inside ultrasound
    ctx.fillStyle = 'rgba(225, 232, 238, 0.78)';
    ctx.beginPath();
    ctx.arc(-6, -2, 11, 0, Math.PI * 2); // baby head
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, 12, 14, 10, 0.4, 0, Math.PI * 2); // baby body
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 228, 236, 0.6)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(14, 20, 8, 0.2, 2.4);
    ctx.stroke();

    // Ultrasound medical label
    ctx.fillStyle = '#aeb9c4';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SIÊU ÂM THAI · 16W', -64, -46);
    ctx.fillStyle = '#8b97a4';
    ctx.font = '8px monospace';
    ctx.fillText('NGƯỜI VỢ', -64, 52);

    // Silver paperclip pinning ultrasound to family photo
    ctx.strokeStyle = '#9aa3ad';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-58, -68, 12, 26, 6);
    ctx.stroke();

    ctx.restore();
  }, []);

  return (
    <div className="relative w-full max-w-[540px] mx-auto rounded-xl overflow-hidden border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.95)] bg-[#070606]">
      <canvas ref={canvasRef} className="w-full h-auto block" />
    </div>
  );
};

export const EndingModal: React.FC<EndingModalProps> = ({
  type,
  elapsedSeconds,
  cluesFoundCount,
  soundMuted = false,
  onToggleMute,
  onRestart,
  onExitToTitle,
}) => {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = Math.floor(elapsedSeconds % 60);
  const timeText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const authorCredit = (
    <>
      {onToggleMute && (
        <button
          type="button"
          onClick={onToggleMute}
          className="fixed top-4 right-4 z-[52] min-w-[40px] min-h-[40px] p-2 bg-[#0e0c0f]/90 hover:bg-[#1a161b] border border-white/15 rounded-lg text-[#e7e2dd] transition-colors cursor-pointer flex items-center justify-center shadow-lg"
          aria-label={soundMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          title={soundMuted ? 'Bật âm thanh [M]' : 'Tắt âm thanh [M]'}
        >
          {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      )}
      <div className="fixed bottom-3 right-4 z-[51] pointer-events-none select-none text-xs font-medium tracking-[0.06em] text-[#cfc6be]/75">
        Tác giả: Trần Tài
      </div>
    </>
  );

  if (type === 'escape_ending') {
    return (
      <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center bg-black p-6">
        {authorCredit}
        <div className="w-full max-w-xl rounded-xl p-8 border bg-[#0f1014] border-[#8aa4c4]/30 text-[#eef1f6] shadow-2xl">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9ec0e6] mb-2">
            ENDING UNLOCKED · ESCAPE ENDING
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-4 text-white [text-wrap:balance]">
            PHÁT ĐẠN CUỐI CÙNG
          </h2>
          <p className="text-sm leading-relaxed text-[#cfd6e0] mb-4">
            Ánh đèn pha xé toạc màn sương đêm trước sân. Qua kính chiếu hậu, căn nhà tối đen dần lùi xa — chỉ còn bóng dáng cô ấy đứng lặng lẽ bên khung cửa chính nhìn theo.
          </p>
          <p className="text-sm italic text-[#d8e3f0] bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-6">
            “Anh đã thoát khỏi căn nhà... nhưng liệu anh có thực sự thoát khỏi những ký ức đó?”
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-[#9fa8b4]">
            <div>
              Thời gian: <span className="font-mono-num text-white ml-1">{timeText}</span>
              <span aria-hidden="true" className="mx-2 text-white/25">·</span>
              Manh mối: <span className="font-mono-num text-white ml-1">{cluesFoundCount}/8</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2c4460] hover:bg-[#38577a] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại</span>
              </button>
              {onExitToTitle && (
                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Thoát</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'escape_game_over') {
    return (
      <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center bg-black p-6">
        {authorCredit}
        <div className="w-full max-w-lg text-center px-6 py-10 border border-red-900/45 bg-[#080304] rounded-xl shadow-2xl">
          <h2 className="font-display text-5xl md:text-6xl font-bold tracking-[0.16em] text-red-600 mb-3">
            GAME OVER
          </h2>
          <p className="text-sm md:text-base font-semibold tracking-[0.22em] text-[#ecd5d5] mb-6">
            -KHÔNG THỂ RỜI XA-
          </p>
          <p className="text-xs leading-relaxed text-[#ab9c9a] max-w-md mx-auto mb-7">
            “ANH KHÔNG ĐƯỢC PHÉP RỜI BỎ EM!!!” — Bạn đã không kịp rời khỏi căn nhà trước khi cô ấy tỉnh lại. Mọi lối ra đều khép lại vĩnh viễn trong bóng tối đỏ thẫm.
          </p>

          <div className="flex items-center justify-center gap-6 py-3.5 mb-7 border-y border-white/10 text-xs text-[#9c918e]">
            <div>
              Thời gian: <span className="font-mono-num text-[#efe8e2] ml-1">{timeText}</span>
            </div>
            <span aria-hidden="true" className="text-white/20">·</span>
            <div>
              Manh mối: <span className="font-mono-num text-[#efe8e2] ml-1">{cluesFoundCount}/8</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wider text-white bg-[#8e141b] hover:bg-[#aa1922] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>CHƠI LẠI</span>
            </button>
            {onExitToTitle && (
              <button
                type="button"
                onClick={onExitToTitle}
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wider text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>THOÁT GAME</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'game_over') {
    return (
      <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center bg-black p-6">
        {authorCredit}
        <div className="w-full max-w-lg text-center px-6 py-10 border border-red-900/40 bg-[#070405] rounded-xl shadow-2xl">
          <h2 className="font-display text-5xl md:text-6xl font-bold tracking-[0.16em] text-red-600 mb-3">
            GAME OVER
          </h2>
          <p className="text-sm md:text-base font-semibold tracking-[0.22em] text-[#e7d6d6] mb-6">
            -NGƯỜI VỢ ĐIÊN HOÀN TOÀN-
          </p>
          <p className="text-xs leading-relaxed text-[#a69a98] max-w-md mx-auto mb-7">
            Cánh cửa tầng hầm đã khóa chặt từ bên ngoài. Giữa ánh đèn mờ đung đưa chỉ còn những bí mật bị chôn vùi và tiếng cười khẽ vọng lại sau lớp cửa gỗ.
          </p>

          <div className="flex items-center justify-center gap-6 py-3.5 mb-7 border-y border-white/10 text-xs text-[#9c918e]">
            <div>
              Thời gian: <span className="font-mono-num text-[#efe8e2] ml-1">{timeText}</span>
            </div>
            <span aria-hidden="true" className="text-white/20">·</span>
            <div>
              Manh mối: <span className="font-mono-num text-[#efe8e2] ml-1">{cluesFoundCount}/8</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wider text-white bg-[#8e141b] hover:bg-[#aa1922] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>CHƠI LẠI</span>
            </button>
            {onExitToTitle && (
              <button
                type="button"
                onClick={onExitToTitle}
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-wider text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>THOÁT GAME</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'true_ending') {
    return (
      <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-6 bg-gradient-to-b from-[#171412]/96 via-[#0d0c0b]/96 to-black">
        {authorCredit}
        <div className="w-full max-w-xl rounded-xl p-8 border bg-[#161411] border-[#d4a36a]/35 text-[#f2ece2] shadow-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[#e6c990] mb-2">
            TRUE ENDING
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mb-4 [text-wrap:balance]">
            Người Vợ Được Cứu
          </h2>
          <p className="text-sm leading-relaxed text-[#d9d0c5] mb-4">
            Khi giọt thuốc giải phát huy tác dụng, chiếc váy đỏ thẫm dần phai đi và trở lại sắc trắng tinh khôi ngày cưới.
            Hai người ôm lấy nhau thật chặt giữa căn phòng ấm áp — cơn ác mộng tan biến, căn nhà trở lại bình thường.
          </p>
          <p className="text-sm italic text-[#f3dfb8] bg-white/[0.03] border border-[#d4a36a]/20 rounded-lg px-4 py-3 mb-6">
            “Anh về rồi... em đợi anh lâu lắm.”
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-[#b9afa4]">
            <div>
              Thời gian: <span className="font-mono-num text-white ml-1">{timeText}</span>
              <span aria-hidden="true" className="mx-2 text-white/25">·</span>
              Manh mối: <span className="font-mono-num text-white ml-1">{cluesFoundCount}/8</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#8f6a32] hover:bg-[#a67c3c] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại</span>
              </button>
              {onExitToTitle && (
                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Thoát</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'epilogue') {
    return (
      <div className="fixed inset-0 z-50 pointer-events-auto overflow-y-auto bg-black flex items-center justify-center p-4 sm:p-8">
        {authorCredit}
        <div className="w-full max-w-2xl flex flex-col items-center gap-5 my-auto">
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.24em] text-red-400/90 mb-1.5">
              BAD ENDING – KÝ ỨC BỊ ĐÁNH CẮP
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#f5efe8] [text-wrap:balance]">
              Phần Quá Khứ Bị Lãng Quên
            </h2>
          </div>

          <ScratchedFamilyPhoto />

          <div className="w-full bg-[#0e0b0c]/95 border border-red-500/25 rounded-xl p-5 sm:p-6 text-[#e7ded6] shadow-2xl">
            <p className="text-xs sm:text-sm italic text-[#eeb1b4] mb-3 text-center">
              “Em đã chờ anh trở về... nhưng anh chẳng bao giờ nhớ em nữa.”
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-[#cfc6be] mb-4">
              Bức ảnh gia đình cũ cùng tấm hình siêu âm em bé nằm lặng lẽ trong bóng tối — nhưng khuôn mặt người chồng đã bị xóa nát bằng những nét mực đen. Bạn ngỡ mình đang đi tìm thuốc giải cho người vợ hóa điên, mà không hay biết người tự xóa bỏ quá khứ lại chính là mình.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3.5 border-t border-white/10 text-xs text-[#b5aba2]">
              <div>
                Thời gian: <span className="font-mono-num text-white ml-1">{timeText}</span>
                <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                Manh mối: <span className="font-mono-num text-white ml-1">{cluesFoundCount}/8</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#8e141b] hover:bg-[#a91922] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Chơi Lại Tìm Sự Thật</span>
                </button>
                {onExitToTitle && (
                  <button
                    type="button"
                    onClick={onExitToTitle}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Thoát</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-6">
      {authorCredit}
      <div className="w-full max-w-lg rounded-xl p-8 border bg-[#160b0d] border-red-600/30 text-[#f0eae3]">
        <p className="text-xs uppercase tracking-[0.16em] mb-2 text-red-400">
          Váy Cưới Nhuốm Máu
        </p>
        <h2 className="font-display text-4xl font-semibold mb-4 [text-wrap:balance]">
          Bạn Đã Bị Bắt Trong Đêm
        </h2>
        <p className="text-sm leading-relaxed text-[#cfc6be] mb-6">
          Tiếng cười hòa cùng tiếng bước chân dừng hẳn ngay sau lưng bạn. Trong khoảnh khắc cuối cùng, bạn chỉ kịp nhìn thấy chiếc váy cưới đỏ thẫm rực lên giữa bóng tối.
        </p>
        <div className="flex items-center gap-6 py-4 mb-6 border-y border-white/10 text-xs text-[#b8afa7]">
          <div>
            Thời gian sinh tồn:{' '}
            <span className="font-mono-num text-[#f5efe8] font-semibold ml-1">{timeText}</span>
          </div>
          <span aria-hidden="true" className="text-white/20">·</span>
          <div>
            Manh mối tìm được:{' '}
            <span className="font-mono-num text-[#f5efe8] font-semibold ml-1">{cluesFoundCount}/8</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer bg-[#8e141b] hover:bg-[#a91922]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chơi Lại Từ Đầu</span>
          </button>
          {onExitToTitle && (
            <button
              type="button"
              onClick={onExitToTitle}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#dcd4cc] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Thoát</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
