export type CampusZoneId = 'front' | 'center' | 'left' | 'right';

export interface CampusZoneInfo {
  id: CampusZoneId;
  label: string;
  accentColor: string;
}

export interface BuildingEntry {
  id: string;
  name: string;
  shortName: string;
  zone: CampusZoneId;
  zoneLabel: string;
  description: string;
  position: [number, number, number];
  labelHeight: number;
  cameraOffset: [number, number, number];
  targetOffset?: [number, number, number];
  accentHex: string;
}

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  scale: number;
  distance: number;
}
