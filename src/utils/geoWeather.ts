import { LanguageCode, RegionalPreset, WeatherState } from '../types/agri';

export const REGIONAL_PRESETS: RegionalPreset[] = [
  {
    id: 'mandya',
    name: {
      en: 'Mandya',
      kn: 'ಮಂಡ್ಯ',
      hi: 'मांड्या',
      ta: 'மண்டியா',
      te: 'మాండ్య',
      mr: 'मांड्या',
    },
    state: 'Karnataka',
    lat: 12.5218,
    lon: 76.8951,
    temperature: 27,
    humidity: 66,
    windSpeed: 11,
    rainfall: 145,
    soilType: 'red_loamy',
    season: 'kharif',
  },
  {
    id: 'bengaluru',
    name: {
      en: 'Bengaluru Rural',
      kn: 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
      hi: 'बेंगलुरु ग्रामीण',
      ta: 'பெங்களூரு ஊரகம்',
      te: 'బెంగళూరు రూరల్',
      mr: 'बेंगळुरू ग्रामीण',
    },
    state: 'Karnataka',
    lat: 12.9716,
    lon: 77.5946,
    temperature: 24,
    humidity: 61,
    windSpeed: 12,
    rainfall: 110,
    soilType: 'red_loamy',
    season: 'kharif',
  },
  {
    id: 'dharwad',
    name: {
      en: 'Dharwad',
      kn: 'ಧಾರವಾಡ',
      hi: 'धारवाड़',
      ta: 'தார்வாட்',
      te: 'ధార్వాడ్',
      mr: 'धारवाड',
    },
    state: 'Karnataka',
    lat: 15.4589,
    lon: 75.0078,
    temperature: 26,
    humidity: 58,
    windSpeed: 14,
    rainfall: 95,
    soilType: 'black_cotton',
    season: 'kharif',
  },
  {
    id: 'nashik',
    name: {
      en: 'Nashik',
      kn: 'ನಾಸಿಕ್',
      hi: 'नासिक',
      ta: 'நாசிக்',
      te: 'నాసిక్',
      mr: 'नाशिक',
    },
    state: 'Maharashtra',
    lat: 19.9975,
    lon: 73.7898,
    temperature: 28,
    humidity: 52,
    windSpeed: 13,
    rainfall: 85,
    soilType: 'black_cotton',
    season: 'rabi',
  },
  {
    id: 'ludhiana',
    name: {
      en: 'Ludhiana',
      kn: 'ಲುಧಿಯಾನ',
      hi: 'लुधियाना',
      ta: 'லூதியானா',
      te: 'లూధియానా',
      mr: 'लुधियाना',
    },
    state: 'Punjab',
    lat: 30.901,
    lon: 75.8573,
    temperature: 21,
    humidity: 48,
    windSpeed: 9,
    rainfall: 65,
    soilType: 'alluvial',
    season: 'rabi',
  },
  {
    id: 'thanjavur',
    name: {
      en: 'Thanjavur',
      kn: 'ತಂಜಾವೂರು',
      hi: 'तंजावुर',
      ta: 'தஞ்சாவூர்',
      te: 'తంజావూరు',
      mr: 'तंजावूर',
    },
    state: 'Tamil Nadu',
    lat: 10.787,
    lon: 79.1378,
    temperature: 31,
    humidity: 74,
    windSpeed: 15,
    rainfall: 185,
    soilType: 'alluvial',
    season: 'kharif',
  },
  {
    id: 'guntur',
    name: {
      en: 'Guntur',
      kn: 'ಗುಂಟೂರು',
      hi: 'गुंटूर',
      ta: 'குண்டூர்',
      te: 'గుంటూరు',
      mr: 'गुंटूर',
    },
    state: 'Andhra Pradesh',
    lat: 16.3067,
    lon: 80.4365,
    temperature: 32,
    humidity: 68,
    windSpeed: 12,
    rainfall: 130,
    soilType: 'black_cotton',
    season: 'kharif',
  },
];

export function mapWmoCodeToCondition(code: number): WeatherState['conditionKey'] {
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'partly_cloudy';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95) return 'storm';
  return 'partly_cloudy';
}

function findNearestPreset(lat: number, lon: number): RegionalPreset {
  let best = REGIONAL_PRESETS[0];
  let bestDist = Infinity;
  for (const preset of REGIONAL_PRESETS) {
    const dLat = lat - preset.lat;
    const dLon = lon - preset.lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < bestDist) {
      bestDist = dist;
      best = preset;
    }
  }
  return best;
}

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export async function reverseGeocode(lat: number, lon: number, lang: LanguageCode): Promise<string> {
  try {
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${lang}`
    );
    if (res.ok) {
      const data = await res.json();
      const locality = data.locality || data.city || data.principalSubdivision;
      const state = data.principalSubdivision;
      if (locality && state && locality !== state) {
        return `${locality}, ${state}`;
      }
      if (locality) return String(locality);
    }
  } catch {
    // Graceful fallback below
  }

  try {
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=${lang}`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const village = addr.village || addr.town || addr.city || addr.county || addr.state_district;
      const state = addr.state;
      if (village && state) return `${village}, ${state}`;
      if (village) return String(village);
    }
  } catch {
    // Fallback to nearest Indian agricultural district
  }

  const nearest = findNearestPreset(lat, lon);
  return `${nearest.name[lang]}, ${nearest.state}`;
}

export async function fetchLiveWeather(lat: number, lon: number): Promise<Pick<
  WeatherState,
  'temperatureC' | 'humidityPercent' | 'windSpeedKmh' | 'rainfallMm' | 'conditionKey' | 'isOfflineFallback'
>> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=precipitation_sum&timezone=auto&forecast_days=1`;
    const res = await fetchWithTimeout(url);
    if (res.ok) {
      const data = await res.json();
      const current = data.current || {};
      const dailyRain = Array.isArray(data.daily?.precipitation_sum) ? data.daily.precipitation_sum[0] : 0;
      const temp = typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m) : 27;
      const humidity = typeof current.relative_humidity_2m === 'number' ? Math.round(current.relative_humidity_2m) : 64;
      const wind = typeof current.wind_speed_10m === 'number' ? Math.round(current.wind_speed_10m) : 12;
      const rain = typeof current.precipitation === 'number' && current.precipitation > 0
        ? Math.round(current.precipitation * 10) / 10
        : Math.round((Number(dailyRain) || 0) * 10) / 10;
      const conditionKey = mapWmoCodeToCondition(Number(current.weather_code) || 0);

      return {
        temperatureC: temp,
        humidityPercent: humidity,
        windSpeedKmh: wind,
        rainfallMm: rain,
        conditionKey,
        isOfflineFallback: false,
      };
    }
  } catch {
    // Offline fallback using nearest preset climatology
  }

  const nearest = findNearestPreset(lat, lon);
  return {
    temperatureC: nearest.temperature,
    humidityPercent: nearest.humidity,
    windSpeedKmh: nearest.windSpeed,
    rainfallMm: Math.round((nearest.rainfall / 30) * 10) / 10,
    conditionKey: 'partly_cloudy',
    isOfflineFallback: true,
  };
}

export function requestBrowserLocation(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 }
    );
  });
}

export function weatherFromPreset(preset: RegionalPreset, lang: LanguageCode): WeatherState {
  return {
    status: 'manual',
    regionName: `${preset.name[lang]}, ${preset.state}`,
    latitude: preset.lat,
    longitude: preset.lon,
    temperatureC: preset.temperature,
    humidityPercent: preset.humidity,
    windSpeedKmh: preset.windSpeed,
    rainfallMm: Math.round((preset.rainfall / 30) * 10) / 10,
    conditionKey: 'partly_cloudy',
    updatedAt: new Date().toISOString(),
    isOfflineFallback: false,
  };
}
