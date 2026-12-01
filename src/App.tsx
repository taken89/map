import { useCallback, useMemo, useRef, useState } from 'react';
import { Compass, Eye, EyeOff, School } from 'lucide-react';
import { CAMPUS_BUILDINGS } from './data/campusBuildings';
import { BuildingDetailCard } from './components/BuildingDetailCard';
import { LeftDirectoryPanel } from './components/LeftDirectoryPanel';
import { RightTimeControl } from './components/RightTimeControl';
import { SchoolMapViewport } from './components/SchoolMapViewport';
import { CampusSceneManager } from './three/CampusSceneManager';
import { BuildingEntry } from './types/campus';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [timeHour, setTimeHour] = useState(10.5);
  const sceneManagerRef = useRef<CampusSceneManager | null>(null);

  const isNight = timeHour < 6.0 || timeHour >= 18.25;

  const selectedBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === selectedId) ?? null,
    [selectedId]
  );

  const handleSelectById = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id) {
      const target = CAMPUS_BUILDINGS.find((b) => b.id === id);
      if (target) {
        sceneManagerRef.current?.focusBuilding(target);
      }
    }
  }, []);

  const handleSelectBuilding = useCallback((building: BuildingEntry) => {
    setSelectedId(building.id);
    sceneManagerRef.current?.focusBuilding(building);
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelectedId(null);
    sceneManagerRef.current?.resetOverview();
  }, []);

  const handleStepBuilding = useCallback(
    (delta: number) => {
      if (!selectedId) {
        const first = CAMPUS_BUILDINGS[0];
        handleSelectBuilding(first);
        return;
      }
      const idx = CAMPUS_BUILDINGS.findIndex((b) => b.id === selectedId);
      const nextIdx = (idx + delta + CAMPUS_BUILDINGS.length) % CAMPUS_BUILDINGS.length;
      handleSelectBuilding(CAMPUS_BUILDINGS[nextIdx]);
    },
    [selectedId, handleSelectBuilding]
  );

  const headerSurface = isNight
    ? 'bg-slate-900/94 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-sky-200">
      {/* Full-viewport Interactive 3D Map */}
      <SchoolMapViewport
        selectedId={selectedId}
        hoveredId={hoveredId}
        showLabels={showLabels}
        timeHour={timeHour}
        isNight={isNight}
        onSelectBuilding={handleSelectById}
        onHoverBuilding={setHoveredId}
        onManagerReady={(m) => {
          sceneManagerRef.current = m;
        }}
      />

      {/* Top Bar */}
      <header
        className={`fixed top-3 left-3 right-3 z-20 flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl border shadow-lg pointer-events-auto transition-colors duration-200 ${headerSurface}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <School className="w-5 h-5 text-amber-500 shrink-0" />
          <h1 className="font-display text-sm sm:text-base font-bold truncate whitespace-nowrap">
            โรงเรียนศรีสังวาลย์เชียงใหม่
          </h1>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs opacity-75 whitespace-nowrap">
          <span>ลากหมุน 360°</span>
          <span aria-hidden="true">·</span>
          <span>เลื่อนเมาส์เพื่อซูม</span>
          <span aria-hidden="true">·</span>
          <span>คลิกป้ายชื่อหรืออาคารเพื่อเข้าชม</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLabels((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              isNight
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            {showLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showLabels ? 'ซ่อนป้ายชื่อ' : 'แสดงป้ายชื่อ'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetOverview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>มุมมองรวม</span>
          </button>
        </div>
      </header>

      {/* Left Building Directory Menu */}
      <LeftDirectoryPanel
        selectedId={selectedId}
        isNight={isNight}
        onSelectBuilding={handleSelectBuilding}
      />

      {/* Right Day/Night Time Control */}
      <RightTimeControl timeHour={timeHour} onChangeTime={setTimeHour} isNight={isNight} />

      {/* Selected Building Detail Card */}
      {selectedBuilding && (
        <BuildingDetailCard
          building={selectedBuilding}
          isNight={isNight}
          onPrev={() => handleStepBuilding(-1)}
          onNext={() => handleStepBuilding(1)}
          onResetOverview={handleResetOverview}
          onClose={() => setSelectedId(null)}
        />
      )}
    </main>
  );
}
