import { useMemo } from 'react';
import { ArrowRight, RotateCcw, MapPin } from 'lucide-react';
import {
  LanguageCode,
  RegionalPreset,
  SeasonId,
  SoilInputs,
  SoilTypeId,
} from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { getCropDisplayName, scoreCrops } from '../data/crops';
import { REGIONAL_PRESETS } from '../utils/geoWeather';
import { ReadAloudButton } from './ReadAloudButton';

const SOIL_IDS: SoilTypeId[] = [
  'alluvial',
  'black_cotton',
  'red_loamy',
  'laterite',
  'sandy_loam',
  'clay',
];

const SEASON_IDS: SeasonId[] = ['kharif', 'rabi', 'zaid', 'year_round'];

interface CropRecommendationProps {
  t: TranslationBundle;
  lang: LanguageCode;
  inputs: SoilInputs;
  onChangeInputs: (next: SoilInputs) => void;
  onResetDefaults: () => void;
  isLiveTempSynced: boolean;
  onApplyPreset: (preset: RegionalPreset) => void;
  onCompareInSoil: (cropId: string) => void;
  onOpenLibraryCrop: (cropId: string) => void;
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
}

export function CropRecommendation({
  t,
  lang,
  inputs,
  onChangeInputs,
  onResetDefaults,
  isLiveTempSynced,
  onApplyPreset,
  onCompareInSoil,
  onOpenLibraryCrop,
  activeSpeechId,
  onChangeActiveSpeech,
}: CropRecommendationProps) {
  const ranked = useMemo(() => scoreCrops(inputs).slice(0, 8), [inputs]);

  const speechText = useMemo(() => {
    const top3 = ranked
      .slice(0, 3)
      .map((r, i) => `${i + 1}. ${getCropDisplayName(r.crop, lang)} (${r.score}%)`)
      .join(', ');
    return `${t.cropsRec.topMatchesTitle}: ${top3}. ${t.cropsRec.soilType}: ${t.soils[inputs.soilType]}. ${t.cropsRec.season}: ${t.seasons[inputs.season]}.`;
  }, [ranked, lang, inputs.soilType, inputs.season, t]);

  const sliders: {
    key: 'n' | 'p' | 'k' | 'ph' | 'temperature' | 'rainfall';
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
    synced?: boolean;
  }[] = [
    { key: 'n', label: t.cropsRec.nitrogen, min: 0, max: 240, step: 5, unit: ' kg/ha' },
    { key: 'p', label: t.cropsRec.phosphorus, min: 0, max: 140, step: 5, unit: ' kg/ha' },
    { key: 'k', label: t.cropsRec.potassium, min: 0, max: 260, step: 5, unit: ' kg/ha' },
    { key: 'ph', label: t.cropsRec.soilPh, min: 4.5, max: 9.0, step: 0.1, unit: '' },
    {
      key: 'temperature',
      label: t.cropsRec.temperature,
      min: 10,
      max: 44,
      step: 1,
      unit: '°C',
      synced: isLiveTempSynced,
    },
    { key: 'rainfall', label: t.cropsRec.rainfall, min: 20, max: 280, step: 5, unit: ' mm' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142119]">
            {t.cropsRec.title}
          </h1>
          <p className="text-sm text-[#4C5B52] max-w-2xl">{t.cropsRec.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <ReadAloudButton
            id="crop-rec-summary"
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={onChangeActiveSpeech}
            text={speechText}
            lang={lang}
            t={t}
          />
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 h-[38px] px-3 rounded-lg border border-[#DCE1DA] bg-white hover:bg-[#F7F8F6] text-xs font-medium text-[#142119] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#4C5B52]" />
            <span>{t.cropsRec.resetDefaults}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <section className="lg:col-span-5 bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Soil & Season */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                {t.cropsRec.soilType}
              </label>
              <select
                value={inputs.soilType}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, soilType: e.target.value as SoilTypeId })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] cursor-pointer"
              >
                {SOIL_IDS.map((id) => (
                  <option key={id} value={id}>
                    {t.soils[id]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                {t.cropsRec.season}
              </label>
              <select
                value={inputs.season}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, season: e.target.value as SeasonId })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] cursor-pointer"
              >
                {SEASON_IDS.map((id) => (
                  <option key={id} value={id}>
                    {t.seasons[id]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Regional Weather Presets */}
          <div className="space-y-2 pt-2 border-t border-[#EEF1EC]">
            <div className="text-xs font-semibold text-[#142119]">
              {t.cropsRec.regionalPresets}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REGIONAL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE1DA] bg-[#FAFBFA] hover:bg-[#ECFDF3] hover:border-[#166534]/50 hover:text-[#166534] text-xs font-medium text-[#4C5B52] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {preset.name[lang]} · {preset.temperature}°C
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4 pt-2 border-t border-[#EEF1EC]">
            <div className="text-xs font-semibold text-[#142119]">
              {t.cropsRec.slidersTitle}
            </div>
            {sliders.map((s) => (
              <div key={s.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`slider-${s.key}`} className="font-medium text-[#142119] inline-flex items-center gap-1.5">
                    <span>{s.label}</span>
                    {s.synced && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#166534]">
                        <MapPin className="w-3 h-3" />
                        {t.cropsRec.liveSyncedTag}
                      </span>
                    )}
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#166534]">
                    {s.key === 'ph' ? inputs[s.key].toFixed(1) : inputs[s.key]}
                    {s.unit}
                  </span>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={inputs[s.key]}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, [s.key]: Number(e.target.value) })
                  }
                  className="agri-slider"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Ranked Crop Results */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#142119]">
              {t.cropsRec.topMatchesTitle}
            </h2>
            <span className="text-xs text-[#4C5B52]">
              {t.soils[inputs.soilType]} · {t.seasons[inputs.season]}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ranked.map(({ crop, score }) => {
              const barColor =
                score >= 82 ? 'bg-[#16A34A]' : score >= 68 ? 'bg-[#D97706]' : 'bg-[#64748B]';
              return (
                <article
                  key={crop.id}
                  className="bg-white border border-[#E3E6E0] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-[#4C5B52]">
                          {t.categories[crop.category]}
                        </div>
                        <h3 className="font-display text-base font-bold text-[#142119] truncate">
                          {getCropDisplayName(crop, lang)}
                        </h3>
                        <div className="text-[11px] italic text-[#637067]">
                          {crop.scientificName}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono tabular-nums text-xl font-bold text-[#166534]">
                          {score}%
                        </div>
                        <div className="text-[11px] text-[#4C5B52]">{t.cropsRec.matchScore}</div>
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#EEF1EC] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>

                    <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs pt-1">
                      <div>
                        <dt className="text-[#4C5B52]">{t.cropsRec.duration}</dt>
                        <dd className="font-mono tabular-nums font-semibold text-[#142119]">
                          {crop.durationDays}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4C5B52]">{t.cropsRec.waterNeed}</dt>
                        <dd className="font-semibold text-[#142119]">
                          {t.waterLevels[crop.waterNeed]}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4C5B52]">{t.cropsRec.phRange}</dt>
                        <dd className="font-mono tabular-nums font-semibold text-[#142119]">
                          {crop.phRange[0]}–{crop.phRange[1]}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4C5B52]">{t.cropsRec.expectedYield}</dt>
                        <dd className="font-mono tabular-nums font-semibold text-[#142119]">
                          {crop.yieldPerAcre}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#EEF1EC]">
                    <button
                      type="button"
                      onClick={() => onCompareInSoil(crop.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 h-9 px-3 rounded-lg bg-[#ECFDF3] hover:bg-[#D1FAE5] text-[#166534] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.cropsRec.analyzeInSoil}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLibraryCrop(crop.id)}
                      className="h-9 px-3 rounded-lg border border-[#DCE1DA] bg-white hover:bg-[#F7F8F6] text-[#142119] text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      {t.cropsRec.openCareSheet}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
