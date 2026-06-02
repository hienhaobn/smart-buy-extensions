import React from 'react';
import { History, TrendingDown, Smartphone } from 'lucide-react';

export const FeatureGrid: React.FC = () => {
  return (
    <section className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
      <div className="p-6 rounded-2xl glass-card flex flex-col gap-3 transition-all duration-300 hover:border-violet-500/20">
        <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
          <History className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold font-display text-white">Tra cứu lịch sử giá</h3>
        <p className="text-slate-400 text-sm leading-relaxed">
          Xem lịch sử biến đổi giá từ 30 ngày đến 1 năm. Lột trần chiêu trò nâng giá rồi treo tag giảm giá ảo trong các đợt siêu sale.
        </p>
      </div>

      <div className="p-6 rounded-2xl glass-card flex flex-col gap-3 transition-all duration-300 hover:border-emerald-500/20">
        <div className="w-12 h-12 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <TrendingDown className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold font-display text-white">So sánh liên sàn tức thì</h3>
        <p className="text-slate-400 text-sm leading-relaxed">
          Một lần nhập, tìm kiếm đồng thời trên Shopee, Tiki, Lazada và Amazon. Tự động đề xuất sàn đang có giá thấp nhất cùng ưu đãi.
        </p>
      </div>

      <div className="p-6 rounded-2xl glass-card flex flex-col gap-3 transition-all duration-300 hover:border-blue-500/20">
        <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
          <Smartphone className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold font-display text-white">PWA & Chrome Extension</h3>
        <p className="text-slate-400 text-sm leading-relaxed">
          Cài đặt làm app (PWA) siêu nhẹ trên điện thoại hoặc cài đặt Extension. Chỉ cần bôi đen bất kỳ giá nào trên web để kiểm tra trực tiếp.
        </p>
      </div>
    </section>
  );
};
