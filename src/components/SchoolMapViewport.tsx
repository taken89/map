import { useEffect, useRef } from 'react';
import { CAMPUS_BUILDINGS } from '../data/campusBuildings';
import { CampusSceneManager } from '../three/CampusSceneManager';
import { BuildingEntry, ProjectedLabel } from '../types/campus';

interface SchoolMapViewportProps {
  selectedId: string | null;
  hoveredId: string | null;
  showLabels: boolean;
  timeHour: number;
  isNight: boolean;
  onSelectBuilding: (id: string | null) => void;
  onHoverBuilding: (id: string | null) => void;
  onManagerReady: (manager: CampusSceneManager) => void;
}

export function SchoolMapViewport({
  selectedId,
  hoveredId,
  showLabels,
  timeHour,
  isNight,
  onSelectBuilding,
  onHoverBuilding,
  onManagerReady,
}: SchoolMapViewportProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<CampusSceneManager | null>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const callbacksRef = useRef({ onSelectBuilding, onHoverBuilding, onManagerReady });
  callbacksRef.current = { onSelectBuilding, onHoverBuilding, onManagerReady };

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const handleLabelsUpdate = (labels: ProjectedLabel[]) => {
      const show = showLabelsRef.current;
      const activeId = selectedIdRef.current;
      for (const item of labels) {
        const el = labelRefs.current.get(item.id);
        if (!el) continue;

        if (!show || !item.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        // Slight distance fade for very distant labels so foreground stays readable,
        // while always keeping the selected building label crystal clear.
        const isSelected = item.id === activeId;
        const opacity = isSelected ? 1 : item.distance > 185 ? 0.65 : 0.96;

        el.style.opacity = String(opacity);
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${item.scale.toFixed(3)})`;
        el.style.zIndex = isSelected ? '30' : String(Math.max(1, Math.round(300 - item.distance)));
      }
    };

    const manager = new CampusSceneManager(
      mount,
      {
        onSelectBuilding: (id) => callbacksRef.current.onSelectBuilding(id),
        onHoverBuilding: (id) => callbacksRef.current.onHoverBuilding(id),
        onLabelsUpdate: handleLabelsUpdate,
      },
      timeHour
    );

    managerRef.current = manager;
    callbacksRef.current.onManagerReady(manager);

    return () => {
      manager.dispose();
      managerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    managerRef.current?.setTimeHour(timeHour);
  }, [timeHour]);

  const handleLabelClick = (building: BuildingEntry) => {
    onSelectBuilding(building.id);
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Isolated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="w-full h-full"
        aria-label="แผนที่โรงเรียนศรีสังวาลย์เชียงใหม่ 3 มิติ"
      />

      {/* Projected 3D Floating Thai Building Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {CAMPUS_BUILDINGS.map((b) => {
          const isSelected = selectedId === b.id;
          const isHovered = hoveredId === b.id;

          return (
            <button
              key={b.id}
              type="button"
              ref={(el) => {
                if (el) labelRefs.current.set(b.id, el);
                else labelRefs.current.delete(b.id);
              }}
              onClick={() => handleLabelClick(b)}
              onMouseEnter={() => onHoverBuilding(b.id)}
              onMouseLeave={() => onHoverBuilding(null)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className={`absolute top-0 left-0 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 shadow-md border cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold shadow-lg'
                  : isHovered
                    ? 'bg-sky-600 text-white border-sky-300'
                    : isNight
                      ? 'bg-slate-900/92 text-slate-100 border-slate-600 hover:bg-slate-800'
                      : 'bg-white/95 text-slate-800 border-slate-300 hover:bg-amber-50'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: isSelected ? '#0f172a' : b.accentHex }}
                  aria-hidden="true"
                />
                <span>{b.shortName}</span>
              </span>
              {/* Subtle pointer stem */}
              <span
                aria-hidden="true"
                className={`block mx-auto w-0 h-0 border-x-4 border-x-transparent border-t-5 -mb-2 mt-0.5 ${
                  isSelected
                    ? 'border-t-amber-500'
                    : isHovered
                      ? 'border-t-sky-600'
                      : isNight
                        ? 'border-t-slate-900'
                        : 'border-t-white'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
