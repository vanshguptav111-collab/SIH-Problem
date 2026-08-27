export type Language = 'en' | 'hi' | 'as' | 'bn' | 'mn';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface HazardZone {
  id: string;
  name: string;
  type: 'landslide' | 'flood' | 'cloudburst' | 'blockage' | 'avalanche';
  severity: RiskLevel;
  riskScore: number; // 0 - 100
  coordinates: [number, number]; // [lat, lng]
  radius: number; // in meters for map circle
  affectedHighway: string;
  activeStatus: 'active' | 'monitoring' | 'cleared';
  description: {
    en: string;
    hi: string;
    as: string;
    bn: string;
    mn: string;
  };
  metrics: {
    rainfallMmPerHr: number;
    slopeGradientDeg: number;
    soilMoisturePct: number;
    seismicActivity: number;
  };
  lastUpdated: string;
}

export type VehicleType = 'medical' | 'rations' | 'rescue' | 'oxygen' | 'drone';
export type VehicleStatus = 'in_transit' | 'delayed' | 'rerouted' | 'delivered' | 'sos';

export interface Waypoint {
  name: string;
  coordinates: [number, number];
}

export interface Vehicle {
  id: string;
  callsign: string;
  type: VehicleType;
  driverName: string;
  driverPhone: string;
  status: VehicleStatus;
  currentLocation: [number, number];
  origin: string;
  destination: string;
  originCoords: [number, number];
  destCoords: [number, number];
  routePath: [number, number][];
  currentPathIndex: number;
  speedKmH: number;
  fuelPct: number;
  batteryPct?: number;
  cargoTempC?: number; // For cold-chain medical payload
  payloadDescription: string;
  payloadWeightKg: number;
  priorityLevel: 'P1 - Critical' | 'P2 - High' | 'P3 - Moderate';
  satelliteSignalDb: number; // e.g. -85 dBm
  etaMinutes: number;
  distRemainingKm: number;
}

export type PriorityLevel = 'P1' | 'P2' | 'P3' | 'P4';

export interface SupplyItem {
  id: string;
  facilityName: string;
  location: string;
  coordinates: [number, number];
  itemCategory: 'oxygen' | 'trauma_kit' | 'water' | 'food' | 'generator' | 'medicine';
  itemName: {
    en: string;
    hi: string;
    as: string;
    bn: string;
    mn: string;
  };
  currentStock: number;
  minimumThreshold: number;
  unit: string;
  depletionRatePerHour: number;
  hoursUntilDepleted: number;
  priority: PriorityLevel;
  status: 'critical_shortage' | 'warning' | 'adequate' | 'dispatched';
  assignedConvoyId?: string;
}

export interface FieldReport {
  id: string;
  timestamp: number;
  reporterName: string;
  reporterPhone: string;
  incidentType: 'landslide' | 'bridge_damage' | 'flash_flood' | 'supply_shortage' | 'road_blocked' | 'stranded_civilians';
  severity: PriorityLevel;
  coordinates: [number, number];
  locationName: string;
  description: string;
  photoUrl?: string; // base64 or object URL
  hasVoiceMemo?: boolean;
  voiceMemoDurationSec?: number;
  syncStatus: 'synced' | 'pending' | 'failed';
  localCreatedTime: string;
}

export interface RouteOption {
  id: string;
  name: string;
  source: string;
  destination: string;
  distanceKm: number;
  estDurationMins: number;
  riskScore: number;
  riskLevel: RiskLevel;
  path: [number, number][];
  hazardsOnRoute: string[];
  isRecommended: boolean;
}
