import { Moon, Sun, Sunrise, Sunset } from 'lucide-react';

interface RightTimeControlProps {
  timeHour: number;
  onChangeTime: (hour: number) => void;
  isNight: boolean;
}

function formatHourThai(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

function getPeriodLabel(hour: number): string {
  if (hour >= 5.5 && hour < 8.5) return 'ยามเช้า';
  if (hour >= 8.5 && hour < 16.5) return 'กลางวัน';
  if (hour >= 16.5 && hour < 19.0) return 'ยามเย็น';
  return 'กลางคืน (เปิดไฟอาคารและถนน)';
}

export function RightTimeControl({ timeHour, onChangeTime, isNight }: RightTimeControlProps) {
  const surfaceClass = isNight
    ? 'bg-slate-900/94 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-800 border-slate-200';

  const presets = [
    { label: 'เช้า', hour: 7.5, icon: Sunrise },
    { label: 'กลางวัน', hour: 12.0, icon: Sun },
    { label: 'เย็น', hour: 17.75, icon: Sunset },
    { label: 'กลางคืน', hour: 21.0, icon: Moon },
  ];

  return (
    <aside
      aria-label="แถบปรับเวลากลางวันและกลางคืน"
      className={`fixed right-3 top-18 z-20 w-56 rounded-xl border shadow-xl p-3.5 pointer-events-auto transition-colors duration-200 ${surfaceClass}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isNight ? (
            <Moon className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <span className="font-display text-xs font-semibold">ช่วงเวลา</span>
        </div>
        <span className="text-xs font-semibold tabular-nums">{formatHourThai(timeHour)}</span>
      </div>

      <p className={`text-[11px] mb-3 ${isNight ? 'text-amber-300' : 'text-slate-500'}`}>
        {getPeriodLabel(timeHour)}
      </p>

      {/* Time-of-Day Range Slider */}
      <div className="mb-3">
        <input
          type="range"
          min={0}
          max={24}
          step={0.25}
          value={timeHour}
          onChange={(e) => onChangeTime(parseFloat(e.target.value))}
          aria-label="ปรับเวลากลางวัน-กลางคืน"
          className="w-full accent-amber-500 cursor-pointer"
        />
        <div
          className={`flex justify-between text-[10px] tabular-nums mt-0.5 ${
            isNight ? 'text-slate-400' : 'text-slate-400'
          }`}
        >
          <span>00:00</span>
          <span>12:00</span>
          <span>24:00</span>
        </div>
      </div>

      {/* Quick Time Presets */}
      <div className="grid grid-cols-2 gap-1.5">
        {presets.map((p) => {
          const Icon = p.icon;
          const active = Math.abs(timeHour - p.hour) < 0.8;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => onChangeTime(p.hour)}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                active
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : isNight
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
