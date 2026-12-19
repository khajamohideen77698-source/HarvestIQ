import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Droplets, FlaskConical, Thermometer, Sprout } from 'lucide-react';
import { LanguageCode, SoilInputs } from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { CROPS_DATA, getCropDisplayName, scoreCrops } from '../data/crops';
import { ReadAloudButton } from './ReadAloudButton';

interface SoilWeatherAnalysisProps {
  t: TranslationBundle;
  lang: LanguageCode;
  inputs: SoilInputs;
  targetCropId: string;
  onChangeTargetCrop: (id: string) => void;
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
}

export function SoilWeatherAnalysis({
  t,
  lang,
  inputs,
  targetCropId,
  onChangeTargetCrop,
  activeSpeechId,
  onChangeActiveSpeech,
}: SoilWeatherAnalysisProps) {
  const targetCrop = useMemo(
    () => CROPS_DATA.find((c) => c.id === targetCropId) || CROPS_DATA[0],
    [targetCropId]
  );

  const fitScore = useMemo(() => {
    const match = scoreCrops(inputs).find((r) => r.crop.id === targetCrop.id);
    return match ? match.score : 70;
  }, [inputs, targetCrop.id]);

  // pH status + lime/gypsum advice
  const phStatus =
    inputs.ph < 5.8 ? 'acidic' : inputs.ph > 7.6 ? 'alkaline' : 'optimal';
  const phLabel =
    phStatus === 'acidic'
      ? t.soilAnalysis.phAcidic
      : phStatus === 'alkaline'
      ? t.soilAnalysis.phAlkaline
      : t.soilAnalysis.phOptimal;
  const phAdvice =
    phStatus === 'acidic'
      ? t.soilAnalysis.limeAdvice
      : phStatus === 'alkaline'
      ? t.soilAnalysis.gypsumAdvice
      : t.soilAnalysis.phBalancedAdvice;

  // Temperature fit
  const tempStatus =
    inputs.temperature < targetCrop.tempRange[0]
      ? t.soilAnalysis.tempCool
      : inputs.temperature > targetCrop.tempRange[1]
      ? t.soilAnalysis.tempHot
      : t.soilAnalysis.tempOptimal;

  // Rainfall fit
  const rainStatus =
    inputs.rainfall < targetCrop.rainfallRange[0]
      ? t.soilAnalysis.rainLow
      : inputs.rainfall > targetCrop.rainfallRange[1]
      ? t.soilAnalysis.rainHigh
      : t.soilAnalysis.rainOptimal;

  const fitLabel =
    fitScore >= 80
      ? t.soilAnalysis.fitExcellent
      : fitScore >= 65
      ? t.soilAnalysis.fitGood
      : t.soilAnalysis.fitModerate;

  const chartData = [
    {
      nutrient: 'N',
      yourSoil: inputs.n,
      optimalTarget: targetCrop.npk.n,
    },
    {
      nutrient: 'P',
      yourSoil: inputs.p,
      optimalTarget: targetCrop.npk.p,
    },
    {
      nutrient: 'K',
      yourSoil: inputs.k,
      optimalTarget: targetCrop.npk.k,
    },
  ];

  const nDelta = inputs.n - targetCrop.npk.n;
  const pDelta = inputs.p - targetCrop.npk.p;
  const kDelta = inputs.k - targetCrop.npk.k;

  const deltaLabel = (diff: number) => {
    if (diff < -10) return `${t.soilAnalysis.deficitLabel}: ${Math.abs(diff)} kg/ha`;
    if (diff > 15) return `${t.soilAnalysis.surplusLabel}: +${diff} kg/ha`;
    return t.soilAnalysis.onTargetLabel;
  };

  const nAdvice =
    nDelta < -10
      ? t.soilAnalysis.nitrogenShort
      : nDelta > 15
      ? t.soilAnalysis.nitrogenHigh
      : t.soilAnalysis.nitrogenGood;

  const pAdvice =
    pDelta < -10 ? t.soilAnalysis.phosphorusShort : t.soilAnalysis.phosphorusGood;

  const kAdvice =
    kDelta < -10 ? t.soilAnalysis.potassiumShort : t.soilAnalysis.potassiumGood;

  const speechText = `${getCropDisplayName(targetCrop, lang)}. ${t.soilAnalysis.kpiPhTitle}: ${inputs.ph.toFixed(1)}, ${phLabel}. ${phAdvice} ${nAdvice} ${pAdvice} ${kAdvice} ${targetCrop.irrigationTip[lang]}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142119]">
            {t.soilAnalysis.title}
          </h1>
          <p className="text-sm text-[#4C5B52] max-w-2xl">{t.soilAnalysis.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4C5B52]">
            <span className="hidden sm:inline">{t.soilAnalysis.selectTargetCrop}:</span>
            <select
              value={targetCropId}
              onChange={(e) => onChangeTargetCrop(e.target.value)}
              className="h-[38px] px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm font-medium text-[#142119] focus:outline-none focus:border-[#166534] cursor-pointer"
            >
              {CROPS_DATA.map((c) => (
                <option key={c.id} value={c.id}>
                  {getCropDisplayName(c, lang)}
                </option>
              ))}
            </select>
          </label>

          <ReadAloudButton
            id="soil-report"
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={onChangeActiveSpeech}
            text={speechText}
            lang={lang}
            t={t}
          />
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E3E6E0] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#4C5B52]">
            <span>{t.soilAnalysis.kpiPhTitle}</span>
            <FlaskConical className="w-4 h-4 text-[#166534]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-[#142119]">
              {inputs.ph.toFixed(1)}
            </span>
            <span
              className={`text-xs font-semibold ${
                phStatus === 'optimal' ? 'text-[#16A34A]' : 'text-[#C26D0E]'
              }`}
            >
              {phLabel}
            </span>
          </div>
          <p className="text-xs text-[#4C5B52] leading-relaxed">{phAdvice}</p>
        </div>

        <div className="bg-white border border-[#E3E6E0] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#4C5B52]">
            <span>{t.soilAnalysis.kpiTempTitle}</span>
            <Thermometer className="w-4 h-4 text-[#C26D0E]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#142119]">
            {inputs.temperature}°C
          </div>
          <p className="text-xs text-[#4C5B52] leading-relaxed">
            {tempStatus} · {targetCrop.tempRange[0]}–{targetCrop.tempRange[1]}°C
          </p>
        </div>

        <div className="bg-white border border-[#E3E6E0] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#4C5B52]">
            <span>{t.soilAnalysis.kpiRainTitle}</span>
            <Droplets className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-[#142119]">
            {inputs.rainfall} <span className="text-sm font-normal text-[#4C5B52]">mm</span>
          </div>
          <p className="text-xs text-[#4C5B52] leading-relaxed">
            {rainStatus} · {targetCrop.rainfallRange[0]}–{targetCrop.rainfallRange[1]} mm
          </p>
        </div>

        <div className="bg-white border border-[#E3E6E0] rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#4C5B52]">
            <span>{t.soilAnalysis.kpiFitTitle}</span>
            <Sprout className="w-4 h-4 text-[#166534]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-bold text-[#166534]">
              {fitScore}%
            </span>
            <span className="text-xs font-semibold text-[#142119]">{fitLabel}</span>
          </div>
          <p className="text-xs text-[#4C5B52] leading-relaxed">
            {t.soils[inputs.soilType]} · {getCropDisplayName(targetCrop, lang)}
          </p>
        </div>
      </section>

      {/* Chart + Actionable Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Grouped NPK Bar Chart */}
        <section className="lg:col-span-7 bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#142119]">
              {t.soilAnalysis.chartTitle}
            </h2>
            <p className="text-xs text-[#4C5B52]">{t.soilAnalysis.chartSubtitle}</p>
          </div>

          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EAE4" vertical={false} />
                <XAxis
                  dataKey="nutrient"
                  tick={{ fill: '#142119', fontSize: 13, fontWeight: 600 }}
                  axisLine={{ stroke: '#DCE1DA' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#4C5B52', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F4F7F3' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE1DA',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar
                  dataKey="yourSoil"
                  name={t.soilAnalysis.yourSoil}
                  fill="#166534"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                />
                <Bar
                  dataKey="optimalTarget"
                  name={t.soilAnalysis.optimalTarget}
                  fill="#94BFA2"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={52}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#EEF1EC] text-xs">
            <div>
              <div className="font-semibold text-[#142119]">{t.cropsRec.nitrogen}</div>
              <div className="font-mono tabular-nums text-[#4C5B52]">{deltaLabel(nDelta)}</div>
            </div>
            <div>
              <div className="font-semibold text-[#142119]">{t.cropsRec.phosphorus}</div>
              <div className="font-mono tabular-nums text-[#4C5B52]">{deltaLabel(pDelta)}</div>
            </div>
            <div>
              <div className="font-semibold text-[#142119]">{t.cropsRec.potassium}</div>
              <div className="font-mono tabular-nums text-[#4C5B52]">{deltaLabel(kDelta)}</div>
            </div>
          </div>
        </section>

        {/* Fertilizer & Irrigation Guidance */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex-1 bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#142119]">
              {t.soilAnalysis.fertilizerPlanTitle}
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#4C5B52] leading-relaxed">
              <li className="pb-2.5 border-b border-[#EEF1EC]">
                <span className="font-semibold text-[#142119]">{t.cropsRec.nitrogen}: </span>
                {nAdvice}
              </li>
              <li className="pb-2.5 border-b border-[#EEF1EC]">
                <span className="font-semibold text-[#142119]">{t.cropsRec.phosphorus}: </span>
                {pAdvice}
              </li>
              <li>
                <span className="font-semibold text-[#142119]">{t.cropsRec.potassium}: </span>
                {kAdvice}
              </li>
            </ul>
          </div>

          <div className="bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 space-y-2.5">
            <h2 className="font-display text-base font-bold text-[#142119]">
              {t.soilAnalysis.irrigationPlanTitle}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#4C5B52] leading-relaxed">
              {targetCrop.irrigationTip[lang]}
            </p>
            <p className="text-xs text-[#166534] pt-1">
              {targetCrop.fertilizerTip[lang]}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
