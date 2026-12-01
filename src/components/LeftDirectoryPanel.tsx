import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Search, X } from 'lucide-react';
import { CAMPUS_BUILDINGS, CAMPUS_ZONES } from '../data/campusBuildings';
import { BuildingEntry, CampusZoneId } from '../types/campus';

interface LeftDirectoryPanelProps {
  selectedId: string | null;
  isNight: boolean;
  onSelectBuilding: (building: BuildingEntry) => void;
}

export function LeftDirectoryPanel({
  selectedId,
  isNight,
  onSelectBuilding,
}: LeftDirectoryPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeZone, setActiveZone] = useState<CampusZoneId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filteredBuildings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAMPUS_BUILDINGS.filter((b) => {
      const matchZone = activeZone === 'all' || b.zone === activeZone;
      const matchQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q) ||
        b.zoneLabel.toLowerCase().includes(q);
      return matchZone && matchQuery;
    });
  }, [activeZone, query]);

  const groupedByZone = useMemo(() => {
    return CAMPUS_ZONES.map((z) => ({
      zone: z,
      items: filteredBuildings.filter((b) => b.zone === z.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredBuildings]);

  const surfaceClass = isNight
    ? 'bg-slate-900/94 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-800 border-slate-200';

  if (collapsed) {
    return (
      <div className="fixed left-3 top-18 z-20 pointer-events-auto">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border shadow-lg text-sm font-medium cursor-pointer transition-transform hover:scale-[1.02] ${surfaceClass}`}
          aria-label="เปิดรายชื่ออาคาร"
        >
          <MapPin className="w-4 h-4 text-amber-500" />
          <span className="whitespace-nowrap">รายชื่ออาคาร ({CAMPUS_BUILDINGS.length})</span>
          <ChevronRight className="w-4 h-4 opacity-70" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="เมนูเลือกอาคารในโรงเรียน"
      className={`fixed left-3 top-18 bottom-4 w-72 sm:w-80 z-20 flex flex-col rounded-xl border shadow-xl pointer-events-auto transition-colors duration-200 ${surfaceClass}`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-3.5 py-3 border-b ${
          isNight ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
          <h2 className="font-display text-sm font-semibold truncate">
            สถานที่และอาคาร ({CAMPUS_BUILDINGS.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
            isNight ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
          }`}
          title="พับเมนู"
          aria-label="พับเมนูด้านซ้าย"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="relative">
          <Search
            className={`w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 ${
              isNight ? 'text-slate-400' : 'text-slate-400'
            }`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่ออาคาร หรือสถานที่..."
            className={`w-full pl-8 pr-8 py-1.5 text-xs rounded-lg border outline-none transition-colors ${
              isNight
                ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400 focus:border-amber-400'
                : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="ล้างคำค้นหา"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Zone Filter Buttons */}
      <div className="px-3 pb-2 flex items-center gap-1 overflow-x-auto campus-scroll">
        <button
          type="button"
          onClick={() => setActiveZone('all')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeZone === 'all'
              ? 'bg-amber-500 text-slate-950 font-semibold'
              : isNight
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          ทั้งหมด
        </button>
        {CAMPUS_ZONES.map((z) => {
          const shortZone =
            z.id === 'front'
              ? 'ด้านหน้า'
              : z.id === 'center'
                ? 'โซนกลาง'
                : z.id === 'left'
                  ? 'โซนซ้าย'
                  : 'โซนขวา';
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZone(z.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeZone === z.id
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : isNight
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {shortZone}
            </button>
          );
        })}
      </div>

      {/* Scrollable Building List */}
      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-3 campus-scroll">
        {groupedByZone.length === 0 ? (
          <div className="text-center py-8 text-xs opacity-70">ไม่พบสถานที่ที่ตรงกับคำค้นหา</div>
        ) : (
          groupedByZone.map(({ zone, items }) => (
            <div key={zone.id}>
              <div
                className={`px-2 py-1 text-[11px] font-semibold tracking-wide flex items-center justify-between ${
                  isNight ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                <span>{zone.label}</span>
                <span className="tabular-nums">{items.length}</span>
              </div>
              <div className="space-y-1 mt-0.5">
                {items.map((b) => {
                  const isActive = selectedId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBuilding(b)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                          : isNight
                            ? 'hover:bg-slate-800 text-slate-200'
                            : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: isActive ? '#0f172a' : b.accentHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
