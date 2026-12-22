import React, { useState } from 'react';
import { FileText, HeartCrack, Mail, Newspaper, Camera, AlertCircle } from 'lucide-react';

interface CabinetSecretsModalProps {
  onClose: () => void;
}

interface SecretItem {
  id: string;
  title: string;
  tag: string;
  icon: React.ReactNode;
  body: string;
  caption: string;
  visualType: 'photos' | 'hospital' | 'letter' | 'crash' | 'newspaper';
}

const SECRET_ITEMS: SecretItem[] = [
  {
    id: 'photos',
    title: 'Những Bức Ảnh Gia Đình Cũ',
    tag: 'Kỷ vật 1/5',
    icon: <Camera className="w-4 h-4" />,
    caption: 'Mặt sau ảnh ghi: “Ngày chúng ta sắp đón thành viên mới...”',
    body: 'Trong xấp ảnh cũ ố vàng là hình ảnh hai vợ chồng đứng trước hiên nhà cũ, tay cô ấy đặt nhẹ lên bụng bầu còn bạn thì đang cười rạng rỡ.\n\nNụ cười dịu dàng trên gương mặt cô ấy hoàn toàn khác với dáng vẻ u uất bây giờ.',
    visualType: 'photos',
  },
  {
    id: 'hospital',
    title: 'Tờ Giấy Bệnh Viện',
    tag: 'Kỷ vật 2/5',
    icon: <HeartCrack className="w-4 h-4" />,
    caption: 'Bệnh Viện Phụ Sản · Dấu mộc đỏ đã phai',
    body: 'HỒ SƠ CẤP CỨU & SẢN KHOA\nSản phụ: Người vợ\nChẩn đoán: Chấn thương nặng sau tai nạn giao thông. Thai nhi 16 tuần ngừng tim thai — không thể giữ được con.\n\nGhi chú bác sĩ: “Chồng bệnh nhân chấn thương vùng đầu, có dấu hiệu mất trí nhớ phân ly sau cú sốc tâm lý.”',
    visualType: 'hospital',
  },
  {
    id: 'letter',
    title: 'Bức Thư Chưa Từng Được Gửi',
    tag: 'Kỷ vật 3/5',
    icon: <Mail className="w-4 h-4" />,
    caption: 'Phong bì đã dán kín, nét mực nhòe đi vì nước mắt',
    body: '“Gửi anh,\nTừ ngày rời bệnh viện về nhà, anh không còn nhớ gì về vụ tai nạn hay đứa con của chúng ta nữa.\n\nMỗi lần em nhắc đến chiếc nôi hay bộ váy nhỏ, anh lại nhìn em bằng ánh mắt sợ hãi như thể em là một kẻ xa lạ điên loạn. Em không dám đưa bức thư này cho anh... chỉ sợ anh sẽ rời xa em thêm một lần nữa.”',
    visualType: 'letter',
  },
  {
    id: 'crash',
    title: 'Tấm Ảnh Bên Chiếc Xe Tai Nạn',
    tag: 'Kỷ vật 4/5',
    icon: <AlertCircle className="w-4 h-4" />,
    caption: 'Ảnh chụp hiện trường đêm mưa · Góc dưới có tên bạn',
    body: 'Một tấm ảnh rửa vội đã nhàu nát góc.\n\nTrong làn mưa đêm trắng xóa, chiếc xe hơi của gia đình bị tông bẹp rúm phần đầu vào dải phân cách. Đứng ngay bên cánh cửa xe mở toang là chính bạn — ánh mắt thất thần, trán rớm máu, tay vẫn siết chặt chiếc nhẫn cưới.',
    visualType: 'crash',
  },
  {
    id: 'newspaper',
    title: 'Mẩu Báo Cắt Về Vụ Tai Nạn',
    tag: 'Kỷ vật 5/5',
    icon: <Newspaper className="w-4 h-4" />,
    caption: 'Mục Tin Xã Hội · Được cắt giữ cẩn thận trong tủ',
    body: '“TAI NẠN THƯƠNG TÂM ĐÊM MƯA LỚN\nChiếc xe chở đôi vợ chồng trẻ mất lái trên đường về nhà khiến cả hai nhập viện khẩn cấp. Người chồng may mắn giữ được tính mạng nhưng rơi vào hội chứng quên ký ức hậu chấn thương; riêng người vợ đau đớn mất đi đứa con đầu lòng.”',
    visualType: 'newspaper',
  },
];

const SecretVisualPreview: React.FC<{ type: SecretItem['visualType'] }> = ({ type }) => {
  if (type === 'crash') {
    return (
      <svg viewBox="0 0 320 140" className="w-full h-36 rounded-lg border border-white/10 bg-[#0d0e11]">
        <defs>
          <linearGradient id="rainNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121720" />
            <stop offset="100%" stopColor="#07080a" />
          </linearGradient>
        </defs>
        <rect width="320" height="140" fill="url(#rainNight)" />
        <rect x="0" y="106" width="320" height="34" fill="#17191d" />
        {/* Damaged car silhouette */}
        <path d="M55 106 L72 80 L132 76 L168 92 L182 106 Z" fill="#2b2f38" stroke="#525a68" strokeWidth="1.5" />
        <polygon points="154,86 184,96 178,108 148,104" fill="#1b1e24" />
        <circle cx="84" cy="108" r="13" fill="#101216" stroke="#4b515c" strokeWidth="3" />
        <circle cx="152" cy="109" r="12" fill="#101216" stroke="#4b515c" strokeWidth="3" />
        {/* Player silhouette standing beside wrecked car */}
        <circle cx="222" cy="64" r="9" fill="#c9bfb6" />
        <path d="M210 76 L234 76 L238 114 L206 114 Z" fill="#1c2029" />
        {/* Headlight glow + rain */}
        <polygon points="175,96 250,82 250,115" fill="rgba(246, 217, 146, 0.14)" />
        <line x1="25" y1="12" x2="15" y2="52" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <line x1="95" y1="8" x2="84" y2="48" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <line x1="265" y1="15" x2="254" y2="55" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <line x1="295" y1="35" x2="284" y2="75" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
      </svg>
    );
  }

  if (type === 'hospital') {
    return (
      <div className="w-full h-36 rounded-lg border border-[#bcae96]/30 bg-[#dfd3bc] text-[#2b241d] p-3 flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#8b2626]/40 pb-1.5">
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#7a1c1c]">
            BỆNH VIỆN PHỤ SẢN · HỒ SƠ KHẨN
          </span>
          <span className="text-[10px] font-mono-num text-[#5c5042]">#0914-B</span>
        </div>
        <div className="text-[11px] space-y-1 font-serif">
          <div>Bệnh nhân: <span className="font-semibold">Người vợ</span></div>
          <div>Kết luận: <span className="text-[#881818] font-semibold">Mất thai nhi do chấn thương tai nạn</span></div>
        </div>
        <div className="self-end px-2.5 py-0.5 border-2 border-[#9e1c22]/75 text-[#9e1c22] text-[10px] font-bold tracking-widest -rotate-6">
          ĐÃ XÁC NHẬN
        </div>
      </div>
    );
  }

  if (type === 'newspaper') {
    return (
      <div className="w-full h-36 rounded-lg border border-white/15 bg-[#9e9689] text-[#1a1816] p-3 flex flex-col justify-between font-serif">
        <div className="border-b-2 border-[#26221e] pb-1 flex items-center justify-between">
          <span className="text-xs font-bold tracking-widest uppercase">NHẬT BÁO ĐÔ THỊ</span>
          <span className="text-[10px]">TIN ĐẶC BIỆT</span>
        </div>
        <p className="text-sm font-bold leading-snug">
          TAI NẠN TRONG ĐÊM MƯA: NGƯỜI VỢ MẤT CON, NGƯỜI CHỒNG MẤT TRÍ NHỚ
        </p>
        <div className="grid grid-cols-2 gap-2 text-[9px] leading-tight text-[#2b2723]">
          <span>Cú va chạm mạnh khiến sản phụ không giữ được thai nhi...</span>
          <span>Nạn nhân nam sống sót nhưng tự xóa bỏ phần ký ức đau buồn...</span>
        </div>
      </div>
    );
  }

  if (type === 'letter') {
    return (
      <div className="w-full h-36 rounded-lg border border-[#a89070]/35 bg-[#e6dac4] text-[#35281c] p-3.5 flex flex-col justify-between font-serif relative">
        <div className="flex items-center justify-between text-[10px] text-[#725f49]">
          <span>Thư chưa gửi</span>
          <span className="text-[#8c1f24] font-semibold">Không có địa chỉ nhận</span>
        </div>
        <p className="text-xs italic leading-relaxed">
          “Sao anh cứ nhìn em như thể em là người xa lạ... Em chỉ muốn anh nhớ lại ngày hôm đó...”
        </p>
        <div className="flex justify-end">
          <div className="w-7 h-7 rounded-full bg-[#871b22] border border-[#5c1116] flex items-center justify-center text-[9px] text-[#f2d8c9]">
            Vợ
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-36 rounded-lg border border-[#b49c79]/35 bg-[#241c17] p-3 flex items-center justify-center gap-4">
      <div className="w-24 h-28 bg-[#d7cbb7] p-1.5 -rotate-3 shadow-md flex flex-col">
        <div className="flex-1 bg-[#3a3028] flex items-end justify-center gap-2 pb-1.5">
          <div className="w-5 h-12 rounded-t-full bg-[#1f1c1b]" />
          <div className="w-5 h-11 rounded-t-full bg-[#e6dfd3]" />
        </div>
        <span className="text-[8px] text-center text-[#3a3028] pt-1 font-serif">Kỷ niệm cũ</span>
      </div>
      <div className="w-24 h-28 bg-[#dfd4c1] p-1.5 rotate-3 shadow-md flex flex-col">
        <div className="flex-1 bg-[#46382d] flex items-end justify-center gap-2 pb-1.5">
          <div className="w-5 h-12 rounded-t-full bg-[#25211f]" />
          <div className="w-5 h-11 rounded-t-full bg-[#eee6d8]" />
        </div>
        <span className="text-[8px] text-center text-[#3a3028] pt-1 font-serif">Trước biến cố</span>
      </div>
    </div>
  );
};

export const CabinetSecretsModal: React.FC<CabinetSecretsModalProps> = ({ onClose }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [visited, setVisited] = useState<Record<number, boolean>>({ 0: true });

  const current = SECRET_ITEMS[selectedIdx];
  const visitedCount = Object.keys(visited).length;

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    setVisited((prev) => ({ ...prev, [idx]: true }));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-4">
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-[#151110] border border-[#5a4134]/55 rounded-xl p-5 sm:p-7 text-[#efe6da] shadow-2xl">
        <div className="mb-4 pb-3 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#d69f7e] mb-1">
            Bên Trong Chiếc Tủ Gỗ Cũ
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#f8f0e6]">
            Những Mảnh Ký Ức Bị Giấu Kín
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5">
          <div className="md:col-span-5 space-y-1.5">
            {SECRET_ITEMS.map((item, idx) => {
              const active = idx === selectedIdx;
              const seen = Boolean(visited[idx]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center gap-2.5 cursor-pointer ${
                    active
                      ? 'bg-[#2c1d1b] border-[#d49675]/60 text-[#fbf3e9]'
                      : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/10 text-[#cfc4b9]'
                  }`}
                >
                  <span className={active ? 'text-[#eab28e]' : 'text-[#9e9186]'}>{item.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{item.title}</div>
                    <div className="text-[10px] text-[#9b8e84]">
                      {item.tag} {seen ? '· Đã xem' : ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 bg-[#1d1715] border border-white/10 rounded-xl p-4 flex flex-col gap-3">
            <SecretVisualPreview type={current.visualType} />
            <div>
              <div className="text-[11px] text-[#d6a37d] mb-1">{current.caption}</div>
              <div className="text-xs sm:text-sm leading-relaxed text-[#e5dbd0] whitespace-pre-line">
                {current.body}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-red-950/25 border border-red-500/25 rounded-lg px-4 py-3 mb-5 flex items-start gap-2.5">
          <FileText className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-[#ecd6d2]">
            Bạn bàng hoàng nhận ra tất cả những gì mình đang trốn chạy... chính là <span className="font-semibold text-white">một phần quá khứ mà bạn đã tự lãng quên</span> sau vụ tai nạn năm ấy.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <span className="text-xs text-[#a5998e]">
            Đã kiểm tra {visitedCount}/5 kỷ vật trong tủ
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#8e141b] hover:bg-[#aa1922] rounded-lg transition-colors cursor-pointer"
          >
            Nhìn Lại Phía Sau
          </button>
        </div>
      </div>
    </div>
  );
};
