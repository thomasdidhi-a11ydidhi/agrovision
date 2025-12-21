export interface CropRecommendation {
  name: string;
  reason: string;
  plantingSeason: string;
  waterRequirement: 'Low' | 'Medium' | 'High';
  difficulty: 'Easy' | 'Moderate' | 'Expert';
  estimatedYield: string;
  cultivationSteps: string[];
}

export interface AnalysisResult {
  soilDetected: boolean;
  detectionContext: 'soil' | 'human' | 'indoor_concrete' | 'other';
  soilType: string;
  soilCondition: string;
  climateContext: string;
  recommendations: CropRecommendation[];
}

export enum AppState {
  IDLE = 'IDLE',
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface LocationData {
  latitude: number;
  longitude: number;
}