import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import { BuildingEntry } from '../types/campus';

interface BuildingDetailCardProps {
  building: BuildingEntry;
  isNight: boolean;
  onPrev: () => void;
  onNext: () => void;
  onResetOverview: () => void;
  onClose: () => void;
}

export function BuildingDetailCard({
  building,
  isNight,
  onPrev,
  onNext,
  onResetOverview,
  onClose,
}: BuildingDetailCardProps) {
  const surfaceClass = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-800 border-slate-200';

  return (
    <div
      role="region"
      aria-label={`ข้อมูลสถานที่ ${building.name}`}
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(540px,92vw)] rounded-xl border shadow-2xl p-4 pointer-events-auto transition-colors duration-200 ${surfaceClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`text-xs font-medium mb-1 flex items-center gap-1.5 ${
              isNight ? 'text-amber-300' : 'text-amber-700'
            }`}
          >
            <span>{building.zoneLabel}</span>
            <span aria-hidden="true">·</span>
            <span>โรงเรียนศรีสังวาลย์เชียงใหม่</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-semibold leading-snug">
            {building.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`p-1.5 rounded-lg cursor-pointer shrink-0 transition-colors ${
            isNight ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
          }`}
          aria-label="ปิดรายละเอียด"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p
        className={`text-xs sm:text-sm leading-relaxed mt-2 ${
          isNight ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        {building.description}
      </p>

      <div
        className={`flex items-center justify-between gap-2 mt-3.5 pt-3 border-t ${
          isNight ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              isNight
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>ก่อนหน้า</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              isNight
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span>ถัดไป</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onResetOverview}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>กลับสู่มุมมองรวม</span>
        </button>
      </div>
    </div>
  );
}
