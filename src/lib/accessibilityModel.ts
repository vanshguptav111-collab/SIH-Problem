export type TerrainType = 'landslide_prone' | 'hilly' | 'plain';

export interface AccessibilityInput {
  terrainType: TerrainType;
  forecastRainfallMm: number;
  unresolvedIncidents: number;
  daysSinceLastIncident: number;
}

export interface ContributingFactors {
  rainfall_factor: number;
  terrain_factor: number;
  incident_factor: number;
  formula: string;
}

export interface AccessibilityResult {
  score: number; // 0 to 100 (Higher is safer/more accessible)
  riskScore: number; // 100 - score (Higher is more dangerous)
  status: 'safe' | 'caution' | 'critical';
  color: string;
  contributing_factors: ContributingFactors;
}

export interface RoadSegmentModel {
  id: string;
  name: string;
  region: string;
  terrainType: TerrainType;
  coordinates: [number, number][];
  forecastRainfallMm: number;
  unresolvedIncidents: number;
  daysSinceLastIncident: number;
  computedScore?: number;
  contributingFactors?: ContributingFactors;
  lastComputedAt?: string;
}

/**
 * Exact accessibility scoring model from https://nerve-gules.vercel.app/
 * Formula: Accessibility Score = 100 - (rainfall_factor * 0.4 + terrain_factor * 0.3 + incident_factor * 0.3)
 */
export function calculateAccessibilityScore(input: AccessibilityInput): AccessibilityResult {
  const { terrainType, forecastRainfallMm, unresolvedIncidents, daysSinceLastIncident } = input;

  // 1. Rainfall Factor (0-100)
  const rainfallFactor = Math.min(100, (forecastRainfallMm / 100) * 100);

  // 2. Terrain Hazard Factor (landslide_prone: 80, hilly: 45, plain: 10)
  const terrainWeights: Record<TerrainType, number> = {
    landslide_prone: 80,
    hilly: 45,
    plain: 10,
  };
  const terrainFactor = terrainWeights[terrainType] ?? 45;

  // 3. Incident History & Unresolved Incidents Factor (0-100)
  const incidentFactor = Math.min(100, unresolvedIncidents * 20 + Math.max(0, 30 - daysSinceLastIncident));

  // 4. Composite Accessibility Score (0-100)
  const penalty = rainfallFactor * 0.4 + terrainFactor * 0.3 + incidentFactor * 0.3;
  const rawScore = Math.round(100 - penalty);
  const score = Math.max(0, Math.min(100, rawScore));
  const riskScore = 100 - score;

  // Status and Color thresholds
  let status: AccessibilityResult['status'] = 'safe';
  let color = '#10b981'; // Green (>= 70)

  if (score < 40) {
    status = 'critical';
    color = '#ef4444'; // Red (< 40)
  } else if (score < 70) {
    status = 'caution';
    color = '#f59e0b'; // Amber (40 - 69)
  }

  return {
    score,
    riskScore,
    status,
    color,
    contributing_factors: {
      rainfall_factor: Math.round(rainfallFactor),
      terrain_factor: terrainFactor,
      incident_factor: Math.round(incidentFactor),
      formula: '100 - (rainfall * 0.4 + terrain * 0.3 + incident * 0.3)',
    },
  };
}

// Initial Road Segments dataset with realistic NER corridors
export const INITIAL_ROAD_SEGMENTS: RoadSegmentModel[] = [
  {
    id: 'seg-01',
    name: 'Guwahati – Nongpoh – Shillong Corridor (NH-40)',
    region: 'Assam / Meghalaya',
    terrainType: 'hilly',
    coordinates: [
      [26.1445, 91.7362],
      [25.9000, 91.8800],
      [25.7500, 91.8900],
      [25.5788, 91.8933],
    ],
    forecastRainfallMm: 35,
    unresolvedIncidents: 0,
    daysSinceLastIncident: 14,
  },
  {
    id: 'seg-02',
    name: 'Shillong – Jowai Arterial Highway (NH-6)',
    region: 'Meghalaya East',
    terrainType: 'landslide_prone',
    coordinates: [
      [25.5788, 91.8933],
      [25.5000, 92.0500],
      [25.4400, 92.2000],
    ],
    forecastRainfallMm: 75,
    unresolvedIncidents: 2,
    daysSinceLastIncident: 1,
  },
  {
    id: 'seg-03',
    name: 'Shillong – Sohra (Cherrapunji) Scenic Pass',
    region: 'Meghalaya Khasi Hills',
    terrainType: 'landslide_prone',
    coordinates: [
      [25.5788, 91.8933],
      [25.4500, 91.7800],
      [25.2800, 91.7200],
    ],
    forecastRainfallMm: 85,
    unresolvedIncidents: 3,
    daysSinceLastIncident: 0,
  },
  {
    id: 'seg-04',
    name: 'Jowai – Silchar Mountain Valley (NH-6 Sonapur)',
    region: 'Meghalaya / Assam',
    terrainType: 'landslide_prone',
    coordinates: [
      [25.4400, 92.2000],
      [25.3200, 92.3500],
      [24.8333, 92.7789],
    ],
    forecastRainfallMm: 90,
    unresolvedIncidents: 4,
    daysSinceLastIncident: 0,
  },
  {
    id: 'seg-05',
    name: 'Guwahati – Nagaon – Lumding (Plains Express)',
    region: 'Central Assam',
    terrainType: 'plain',
    coordinates: [
      [26.1445, 91.7362],
      [26.3500, 92.6800],
      [25.7500, 93.1800],
    ],
    forecastRainfallMm: 20,
    unresolvedIncidents: 0,
    daysSinceLastIncident: 28,
  },
];
