import { MapPin, AlertTriangle, CheckCircle2, X, Loader2 } from 'lucide-react';
import { LanguageCode, RegionalPreset, WeatherState } from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { REGIONAL_PRESETS } from '../utils/geoWeather';

interface LocationBannerProps {
  weather: WeatherState;
  lang: LanguageCode;
  t: TranslationBundle;
  dismissed: boolean;
  onDismiss: () => void;
  onDetectLocation: () => void;
  onSelectPreset: (preset: RegionalPreset) => void;
}

export function LocationBanner({
  weather,
  lang,
  t,
  dismissed,
  onDismiss,
  onDetectLocation,
  onSelectPreset,
}: LocationBannerProps) {
  if (dismissed && weather.status === 'idle') return null;

  const isDeniedOrError = weather.status === 'denied' || weather.status === 'error';
  const isGranted = weather.status === 'granted';
  const isManual = weather.status === 'manual';

  if (dismissed && (isGranted || isManual)) return null;

  return (
    <div
      className={`border-b text-xs ${
        isDeniedOrError
          ? 'bg-[#FFF7ED] border-[#FED7AA] text-[#7C2D12]'
          : isGranted
          ? 'bg-[#ECFDF3] border-[#BBF7D0] text-[#14532D]'
          : 'bg-[#F0F4F1] border-[#DCE1DA] text-[#223328]'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {isDeniedOrError ? (
            <AlertTriangle className="w-3.5 h-3.5 text-[#C26D0E] shrink-0" aria-hidden="true" />
          ) : isGranted ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-[#166534] shrink-0" aria-hidden="true" />
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-semibold">
              {isDeniedOrError
                ? t.locationBanner.deniedBadge
                : isGranted
                ? t.locationBanner.grantedBadge
                : isManual
                ? t.locationBanner.manualBadge
                : t.locationBanner.promptTitle}
            </span>
            <span aria-hidden="true" className="opacity-50 hidden sm:inline">·</span>
            <span className="opacity-90 truncate max-w-[520px]">
              {isDeniedOrError
                ? t.locationBanner.deniedDesc
                : isGranted || isManual
                ? `${weather.regionName} · ${weather.temperatureC}°C${
                    weather.isOfflineFallback ? ` · ${t.locationBanner.offlineNote}` : ''
                  }`
                : t.locationBanner.promptDesc}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label={t.locationBanner.chooseRegion}
            value=""
            onChange={(e) => {
              const found = REGIONAL_PRESETS.find((p) => p.id === e.target.value);
              if (found) onSelectPreset(found);
            }}
            className="h-7 px-2 rounded-md border border-black/15 bg-white text-[11px] font-medium text-[#142119] focus:outline-none focus:ring-2 focus:ring-[#166534]/40 cursor-pointer"
          >
            <option value="">{t.locationBanner.manualBtn}</option>
            {REGIONAL_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name[lang]} ({p.temperature}°C)
              </option>
            ))}
          </select>

          {!isGranted && (
            <button
              type="button"
              onClick={onDetectLocation}
              disabled={weather.status === 'requesting'}
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#166534] hover:bg-[#14532D] text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {weather.status === 'requesting' && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>{t.locationBanner.allowBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.locationBanner.dismiss}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
