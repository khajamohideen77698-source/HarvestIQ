import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  MapPin,
  RefreshCw,
  Sprout,
  Thermometer,
  Wind,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { ActiveTab, FarmerProfile, LanguageCode, WeatherState } from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { APP_IMAGES } from '../data/assets';
import { ReadAloudButton } from './ReadAloudButton';

interface HomeDashboardProps {
  t: TranslationBundle;
  lang: LanguageCode;
  farmer: FarmerProfile | null;
  weather: WeatherState;
  onRefreshWeather: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenAuth: () => void;
  completedStages: number[];
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
}

const STAGE_DESTINATIONS: (ActiveTab | 'auth')[] = [
  'home',
  'auth',
  'home',
  'home',
  'crops',
  'disease',
  'soil',
  'disease',
  'soil',
  'library',
];

export function HomeDashboard({
  t,
  lang,
  farmer,
  weather,
  onRefreshWeather,
  onNavigate,
  onOpenAuth,
  completedStages,
  activeSpeechId,
  onChangeActiveSpeech,
}: HomeDashboardProps) {
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const greetingText = farmer
    ? t.home.greetingNamed
        .replace('{name}', farmer.name)
        .replace('{size}', String(farmer.farmSizeAcres))
        .replace('{village}', farmer.village)
    : t.home.greetingGuest;

  const speechSummary = `${t.home.heroTitle}. ${greetingText}. ${t.home.weatherCardTitle}: ${weather.regionName}, ${weather.temperatureC} °C, ${t.home.humidity} ${weather.humidityPercent}%, ${t.home.windSpeed} ${weather.windSpeedKmh} km/h.`;

  const featureCards: {
    id: ActiveTab;
    title: string;
    desc: string;
    icon: typeof Leaf;
  }[] = [
    { id: 'disease', title: t.home.cardDiseaseTitle, desc: t.home.cardDiseaseDesc, icon: Leaf },
    { id: 'crops', title: t.home.cardCropsTitle, desc: t.home.cardCropsDesc, icon: Sprout },
    { id: 'soil', title: t.home.cardSoilTitle, desc: t.home.cardSoilDesc, icon: FlaskConical },
    { id: 'library', title: t.home.cardLibraryTitle, desc: t.home.cardLibraryDesc, icon: BookOpen },
  ];

  const activeStage = t.home.workflowStages[selectedStageIdx];
  const activeStageDest = STAGE_DESTINATIONS[selectedStageIdx];

  return (
    <div className="space-y-8">
      {/* Hero + Live Weather Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Banner */}
        <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#DCE1DA] min-h-[340px] flex flex-col justify-end bg-[#1D3526]">
          {!heroImgFailed ? (
            <img
              src={APP_IMAGES.heroFarm}
              alt="Lush sunlit Indian farmland with rice paddies and misty hills"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#14532D] via-[#1B4332] to-[#0D2818]"
              aria-hidden="true"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0D1E14]/90 via-[#0D1E14]/55 to-[#0D1E14]/20"
            aria-hidden="true"
          />

          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#D8F3DC] tracking-wide">
                {t.home.heroEyebrow}
                <span className="mx-2 opacity-60" aria-hidden="true">·</span>
                {t.brandTagline}
              </p>
              <ReadAloudButton
                id="hero-summary"
                activeSpeechId={activeSpeechId}
                onChangeActiveSpeech={onChangeActiveSpeech}
                text={speechSummary}
                lang={lang}
                t={t}
                compact
              />
            </div>

            <div className="space-y-2.5 max-w-2xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-[1.15] text-balance">
                {t.home.heroTitle}
              </h1>
              <p className="text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-xl">
                {t.home.heroSubtitle}
              </p>
            </div>

            <p className="text-xs sm:text-sm font-medium text-[#E9F7EC] pt-1">
              {greetingText}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('disease')}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <Leaf className="w-4 h-4" />
                <span>{t.home.ctaDisease}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('crops')}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-white/95 hover:bg-white text-[#142119] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{t.home.ctaCrops}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Farm Weather Card */}
        <aside className="lg:col-span-4 bg-white border border-[#E3E6E0] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#142119]">
                  {t.home.weatherCardTitle}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4C5B52]">
                  <MapPin className="w-3.5 h-3.5 text-[#166534] shrink-0" />
                  <span className="truncate">{weather.regionName}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onRefreshWeather}
                disabled={weather.status === 'requesting'}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE1DA] text-xs font-medium text-[#142119] hover:bg-[#F7F8F6] cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {weather.status === 'requesting' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#166534]" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 text-[#166534]" />
                )}
                <span>{t.home.refreshWeather}</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 pb-4 border-b border-[#EEF1EC]">
              <div>
                <div className="font-mono tabular-nums text-4xl font-semibold text-[#142119]">
                  {weather.temperatureC}°C
                </div>
                <div className="text-sm text-[#4C5B52] mt-1">
                  {t.weatherConditions[weather.conditionKey]}
                </div>
              </div>
              <CloudSun className="w-11 h-11 text-[#C26D0E]" aria-hidden="true" />
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-[#4C5B52]">
                  <Droplets className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>{t.home.humidity}</span>
                </dt>
                <dd className="font-mono tabular-nums text-lg font-semibold text-[#142119]">
                  {weather.humidityPercent}%
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-[#4C5B52]">
                  <Wind className="w-3.5 h-3.5 text-[#4C5B52]" />
                  <span>{t.home.windSpeed}</span>
                </dt>
                <dd className="font-mono tabular-nums text-lg font-semibold text-[#142119]">
                  {weather.windSpeedKmh} <span className="text-xs font-normal text-[#4C5B52]">km/h</span>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-[#4C5B52]">
                  <Thermometer className="w-3.5 h-3.5 text-[#C26D0E]" />
                  <span>{t.home.temperature}</span>
                </dt>
                <dd className="font-mono tabular-nums text-lg font-semibold text-[#142119]">
                  {weather.temperatureC}°C
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 text-xs text-[#4C5B52]">
                  <Droplets className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>{t.home.rainfall}</span>
                </dt>
                <dd className="font-mono tabular-nums text-lg font-semibold text-[#142119]">
                  {weather.rainfallMm} <span className="text-xs font-normal text-[#4C5B52]">mm</span>
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-xs text-[#166534] bg-[#ECFDF3] border border-[#BBF7D0]/80 rounded-lg px-3 py-2.5">
            {t.home.syncedNotice}
          </p>
        </aside>
      </section>

      {/* Quick-Launch Core Modules */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#142119]">
            {t.home.quickLaunchTitle}
          </h2>
          <p className="text-sm text-[#4C5B52]">{t.home.quickLaunchSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group text-left bg-white border border-[#E3E6E0] hover:border-[#166534]/60 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#ECFDF3] text-[#166534] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#142119] group-hover:text-[#166534] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#4C5B52] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                  <span>{t.home.openModule}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive 10-Stage Proposed Block Diagram */}
      <section className="bg-white border border-[#E3E6E0] rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#142119]">
              {t.home.workflowTitle}
            </h2>
            <p className="text-sm text-[#4C5B52]">{t.home.workflowSubtitle}</p>
          </div>
          <div className="font-mono tabular-nums text-xs text-[#4C5B52]">
            {completedStages.length}/10
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {t.home.workflowStages.map((stage, idx) => {
            const isSelected = selectedStageIdx === idx;
            const isDone = completedStages.includes(idx + 1);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedStageIdx(idx)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40 ${
                  isSelected
                    ? 'border-[#166534] bg-[#ECFDF3] text-[#142119]'
                    : isDone
                    ? 'border-[#BBF7D0] bg-[#F7FCF9] text-[#142119] hover:border-[#166534]/50'
                    : 'border-[#E3E6E0] bg-[#FAFBFA] text-[#4C5B52] hover:border-[#BFC8BE] hover:text-[#142119]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-[#166534]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="text-xs font-semibold leading-snug line-clamp-2">
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#EEF1EC]">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-medium text-[#166534]">
              {t.home.stageLabel} {selectedStageIdx + 1} · {activeStage.title}
            </div>
            <p className="text-sm text-[#4C5B52] leading-relaxed">{activeStage.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (activeStageDest === 'auth') {
                onOpenAuth();
              } else {
                onNavigate(activeStageDest);
              }
            }}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.home.workflowGoTo}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
