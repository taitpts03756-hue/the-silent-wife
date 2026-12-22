import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Power, X, Zap } from 'lucide-react';

export interface GeneratorModalProps {
  powerOutageActive: boolean;
  onWireConnect: () => void;
  onWrongWire: () => void;
  onStartGenerator: () => void;
  onClose: () => void;
}

interface WireDef {
  id: 'red' | 'blue' | 'yellow' | 'green' | 'white';
  label: string;
  color: string;
  glow: string;
  targetSlot: number; // 1..5
}

const WIRES: WireDef[] = [
  { id: 'red', label: 'Đỏ', color: '#ef4444', glow: 'rgba(239,68,68,0.55)', targetSlot: 1 },
  { id: 'blue', label: 'Xanh dương', color: '#3b82f6', glow: 'rgba(59,130,246,0.55)', targetSlot: 2 },
  { id: 'yellow', label: 'Vàng', color: '#eab308', glow: 'rgba(234,179,8,0.55)', targetSlot: 3 },
  { id: 'green', label: 'Xanh lá', color: '#22c55e', glow: 'rgba(34,197,94,0.55)', targetSlot: 4 },
  { id: 'white', label: 'Trắng', color: '#f1f5f9', glow: 'rgba(241,245,249,0.55)', targetSlot: 5 },
];

const SLOTS = [1, 2, 3, 4, 5];

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  powerOutageActive,
  onWireConnect,
  onWrongWire,
  onStartGenerator,
  onClose,
}) => {
  const displayWires = useMemo(() => {
    // Fixed scrambled display order so players actively match colors to slots 1..5
    return [WIRES[2], WIRES[4], WIRES[0], WIRES[3], WIRES[1]];
  }, []);

  const [selectedWireId, setSelectedWireId] = useState<WireDef['id'] | null>(null);
  const [connected, setConnected] = useState<Partial<Record<number, WireDef['id']>>>(() => {
    if (!powerOutageActive) {
      return { 1: 'red', 2: 'blue', 3: 'yellow', 4: 'green', 5: 'white' };
    }
    return {};
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sparking, setSparking] = useState(false);
  const [leverPulled, setLeverPulled] = useState(!powerOutageActive);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const connectedWireIds = useMemo(() => new Set(Object.values(connected)), [connected]);
  const allConnected = Object.keys(connected).length === 5;

  const handleSelectWire = (wire: WireDef) => {
    if (!powerOutageActive || leverPulled) return;
    if (connectedWireIds.has(wire.id)) return;
    setErrorMsg(null);
    setStatusMsg(`Đã chọn dây ${wire.label} — chạm vào đầu nối đúng bên phải.`);
    setSelectedWireId((prev) => (prev === wire.id ? null : wire.id));
  };

  const handleSelectSlot = (slotNum: number) => {
    if (!powerOutageActive || leverPulled) return;
    if (connected[slotNum]) return;
    if (!selectedWireId) {
      setStatusMsg('Hãy chọn một sợi dây màu bên trái trước!');
      return;
    }

    const wire = WIRES.find((w) => w.id === selectedWireId);
    if (!wire) return;

    if (wire.targetSlot === slotNum) {
      const next = { ...connected, [slotNum]: wire.id };
      setConnected(next);
      setSelectedWireId(null);
      setErrorMsg(null);
      onWireConnect();
      if (Object.keys(next).length === 5) {
        setStatusMsg('Đã nối đủ 5/5 đường điện chính xác! Hãy gạt cần khởi động máy phát.');
      } else {
        setStatusMsg(`Đã kết nối chính xác dây ${wire.label} vào Số ${slotNum}.`);
      }
    } else {
      setSparking(true);
      setErrorMsg(`Chập điện! Dây ${wire.label} không thuộc vị trí Số ${slotNum}.`);
      setStatusMsg(null);
      setSelectedWireId(null);
      onWrongWire();
      window.setTimeout(() => setSparking(false), 420);
    }
  };

  const handlePullLever = () => {
    if (!allConnected || !powerOutageActive || leverPulled) return;
    setLeverPulled(true);
    setErrorMsg(null);
    setStatusMsg('Máy phát điện đang khởi động... Nguồn điện đã trở lại!');
    onStartGenerator();
  };

  const wireIndexMap = useMemo(() => {
    const map: Record<string, number> = {};
    displayWires.forEach((w, idx) => {
      map[w.id] = idx;
    });
    return map;
  }, [displayWires]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 px-3 py-4">
      <div
        className={`relative w-[min(640px,96vw)] max-h-[94vh] overflow-y-auto rounded-2xl border bg-[#111316]/96 p-4 sm:p-6 shadow-2xl transition-transform ${
          sparking
            ? 'border-amber-400 shadow-[0_0_32px_rgba(245,158,11,0.45)] translate-x-[2px]'
            : 'border-zinc-600/60'
        }`}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                !powerOutageActive || leverPulled
                  ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                  : 'border-red-500/60 bg-red-950/60 text-red-300'
              }`}
            >
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#f2ece4]">
                Bảng Điều Khiển Máy Phát Điện
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400">
                Sân vườn · Cạnh nhà kho cũ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                !powerOutageActive || leverPulled
                  ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-200'
                  : 'border-red-500/50 bg-red-950/60 text-red-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  !powerOutageActive || leverPulled ? 'bg-emerald-400' : 'bg-red-500'
                }`}
              />
              {!powerOutageActive || leverPulled ? 'Đang chạy' : 'Ngắt điện'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng máy phát điện"
              className="p-2 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-zinc-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Panel Inscription */}
        <div className="mt-3 rounded-lg border border-amber-500/25 bg-[#1b1711]/90 px-3.5 py-2.5 text-center">
          <p className="text-xs sm:text-[13px] italic text-amber-100/95">
            “Chỉ khi cả 5 đường điện được kết nối chính xác, nguồn điện mới được khôi phục.”
          </p>
        </div>

        {/* Wiring Guide Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] text-zinc-300 bg-black/35 rounded-lg border border-white/5 px-2.5 py-2">
          <span className="text-zinc-500 font-medium mr-1">Sơ đồ:</span>
          {WIRES.map((w) => (
            <span
              key={w.id}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5"
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/40"
                style={{ backgroundColor: w.color }}
              />
              <span>{w.label}</span>
              <span className="text-zinc-500">→</span>
              <span className="font-mono-num font-bold text-amber-200">Số {w.targetSlot}</span>
            </span>
          ))}
        </div>

        {/* Interactive Wire Patchboard */}
        <div className="relative mt-4 rounded-xl border border-zinc-700/70 bg-[#0b0d10] p-3 sm:p-4">
          <div className="grid grid-cols-[1fr_72px_1fr] sm:grid-cols-[1fr_110px_1fr] items-stretch gap-2">
            {/* Left column: Detached colored wires */}
            <div className="flex flex-col justify-between gap-2.5">
              {displayWires.map((wire) => {
                const isUsed = connectedWireIds.has(wire.id);
                const isSelected = selectedWireId === wire.id;
                return (
                  <button
                    key={wire.id}
                    type="button"
                    disabled={isUsed || !powerOutageActive || leverPulled}
                    onClick={() => handleSelectWire(wire)}
                    className={`relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer disabled:cursor-default ${
                      isUsed
                        ? 'border-emerald-500/35 bg-emerald-950/20 text-zinc-400'
                        : isSelected
                          ? 'border-amber-300 bg-white/[0.1] text-white shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                          : 'border-white/12 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full border border-black/50 shrink-0"
                        style={{
                          backgroundColor: wire.color,
                          boxShadow: isSelected || isUsed ? `0 0 10px ${wire.glow}` : undefined,
                        }}
                      />
                      <span className="text-xs sm:text-[13px] font-semibold truncate">
                        Dây {wire.label}
                      </span>
                    </div>
                    <span
                      className="w-3 h-3 rounded-full border-2 shrink-0"
                      style={{
                        borderColor: wire.color,
                        backgroundColor: isUsed || isSelected ? wire.color : '#18181b',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Center SVG cables drawn between connected wires and slots */}
            <div className="relative min-h-[248px] flex items-center justify-center">
              <svg
                viewBox="0 0 100 250"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {Object.entries(connected).map(([slotKey, wireId]) => {
                  if (!wireId) return null;
                  const slotNum = Number(slotKey);
                  const wIdx = wireIndexMap[wireId] ?? 0;
                  const sIdx = slotNum - 1;
                  const wire = WIRES.find((w) => w.id === wireId);
                  if (!wire) return null;
                  const y1 = 25 + wIdx * 50;
                  const y2 = 25 + sIdx * 50;
                  return (
                    <g key={wireId}>
                      <path
                        d={`M 0 ${y1} C 42 ${y1}, 58 ${y2}, 100 ${y2}`}
                        fill="none"
                        stroke="rgba(0,0,0,0.65)"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M 0 ${y1} C 42 ${y1}, 58 ${y2}, 100 ${y2}`}
                        fill="none"
                        stroke={wire.color}
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}
              </svg>
              {sparking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <Zap className="w-10 h-10 text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.95)] animate-ping" />
                </div>
              )}
            </div>

            {/* Right column: Numbered terminals 1..5 */}
            <div className="flex flex-col justify-between gap-2.5">
              {SLOTS.map((slotNum) => {
                const wireId = connected[slotNum];
                const connectedWire = wireId ? WIRES.find((w) => w.id === wireId) : null;
                return (
                  <button
                    key={slotNum}
                    type="button"
                    disabled={Boolean(connectedWire) || !powerOutageActive || leverPulled}
                    onClick={() => handleSelectSlot(slotNum)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border transition-all cursor-pointer disabled:cursor-default ${
                      connectedWire
                        ? 'border-emerald-500/45 bg-emerald-950/30 text-emerald-100'
                        : selectedWireId
                          ? 'border-amber-400/55 bg-amber-950/20 hover:bg-amber-950/35 text-zinc-100'
                          : 'border-white/12 bg-white/[0.04] hover:bg-white/[0.07] text-zinc-200'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 shrink-0"
                      style={{
                        borderColor: connectedWire ? connectedWire.color : '#71717a',
                        backgroundColor: connectedWire ? connectedWire.color : '#18181b',
                      }}
                    />
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono-num text-xs sm:text-[13px] font-bold">
                        Số {slotNum}
                      </span>
                      {connectedWire && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status / Error Banner */}
        <div className="mt-3 min-h-[36px] flex items-center justify-center text-center">
          {errorMsg ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-red-500/55 bg-red-950/65 px-3.5 py-2 text-xs text-red-100">
              <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          ) : statusMsg ? (
            <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/40 px-3.5 py-2 text-xs text-emerald-100">
              {statusMsg}
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              {!powerOutageActive
                ? 'Nguồn điện trong căn nhà đang hoạt động bình thường.'
                : `Đã kết nối ${Object.keys(connected).length}/5 dây điện. Chạm dây màu bên trái rồi chạm đúng Số bên phải.`}
            </p>
          )}
        </div>

        {/* Lever Action Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="text-xs text-zinc-400">
            Tiến độ nối dây:{' '}
            <span className="font-mono-num font-bold text-[#f2ca7e]">
              {Object.keys(connected).length}/5
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-white/12 bg-white/[0.04] hover:bg-white/[0.09] text-xs font-medium text-zinc-200 cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              disabled={!allConnected || !powerOutageActive || leverPulled}
              onClick={handlePullLever}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                !powerOutageActive || leverPulled
                  ? 'border-emerald-500/50 bg-emerald-900/50 text-emerald-200'
                  : allConnected
                    ? 'border-emerald-400 bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.45)]'
                    : 'border-white/10 bg-zinc-800/70 text-zinc-500'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>
                {!powerOutageActive || leverPulled
                  ? 'Đã khởi động máy phát'
                  : 'Gạt cần khởi động máy'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
