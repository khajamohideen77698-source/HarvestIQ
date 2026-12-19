export type LanguageCode = 'en' | 'kn' | 'hi' | 'ta' | 'te' | 'mr';

export type ActiveTab = 'home' | 'disease' | 'crops' | 'soil' | 'library';

export type SoilTypeId =
  | 'alluvial'
  | 'black_cotton'
  | 'red_loamy'
  | 'laterite'
  | 'sandy_loam'
  | 'clay';

export type SeasonId = 'kharif' | 'rabi' | 'zaid' | 'year_round';

export type CropCategory =
  | 'all'
  | 'cereals'
  | 'pulses'
  | 'vegetables'
  | 'fruits'
  | 'cash_crops'
  | 'oilseeds_spices';

export type SymptomId =
  | 'yellowing'
  | 'brown_spots'
  | 'white_powder'
  | 'wilting'
  | 'rust_pustules'
  | 'curling_leaves'
  | 'scorched_edges'
  | 'healthy_check';

export type LocalizedText = Record<LanguageCode, string>;

export interface FarmerProfile {
  name: string;
  phone: string;
  village: string;
  farmSizeAcres: number;
  registeredAt: string;
  verified: boolean;
}

export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'manual' | 'error';

export interface WeatherState {
  status: LocationStatus;
  regionName: string;
  latitude: number | null;
  longitude: number | null;
  temperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  rainfallMm: number;
  conditionKey: 'clear' | 'partly_cloudy' | 'cloudy' | 'rain' | 'drizzle' | 'storm' | 'fog';
  updatedAt: string | null;
  isOfflineFallback?: boolean;
}

export interface SoilInputs {
  soilType: SoilTypeId;
  season: SeasonId;
  n: number;
  p: number;
  k: number;
  ph: number;
  temperature: number;
  rainfall: number;
}

export interface CropInfo {
  id: string;
  category: Exclude<CropCategory, 'all'>;
  name: LocalizedText;
  scientificName: string;
  soils: SoilTypeId[];
  seasons: SeasonId[];
  npk: { n: number; p: number; k: number };
  phRange: [number, number];
  tempRange: [number, number];
  rainfallRange: [number, number];
  durationDays: string;
  waterNeed: 'low' | 'moderate' | 'high';
  yieldPerAcre: string;
  sowingTip: LocalizedText;
  fertilizerTip: LocalizedText;
  irrigationTip: LocalizedText;
  commonDisease: LocalizedText;
  diseaseRemedy: LocalizedText;
  harvestTip: LocalizedText;
}

export interface PixelAnalysis {
  green: number;
  yellow: number;
  brown: number;
  analyzedPixels: number;
}

export interface DiseaseReport {
  conditionName: string;
  riskLevel: 'low' | 'moderate' | 'high';
  confidencePercent: number;
  likelyCause: string;
  organicTreatment: string[];
  chemicalTreatment: string[];
  preventionTips: string[];
  source: 'gemini' | 'local';
  notice?: string;
}

export interface RegionalPreset {
  id: string;
  name: LocalizedText;
  state: string;
  lat: number;
  lon: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  soilType: SoilTypeId;
  season: SeasonId;
}
