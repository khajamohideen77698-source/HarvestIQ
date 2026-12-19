import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, X, CheckCircle2 } from 'lucide-react';
import {
  ActiveTab,
  FarmerProfile,
  LanguageCode,
  RegionalPreset,
  SoilInputs,
  WeatherState,
} from './types/agri';
import { TRANSLATIONS } from './data/translations';
import {
  fetchLiveWeather,
  REGIONAL_PRESETS,
  requestBrowserLocation,
  reverseGeocode,
  weatherFromPreset,
} from './utils/geoWeather';
import { stopSpeaking } from './utils/speech';
import { Header } from './components/Header';
import { LocationBanner } from './components/LocationBanner';
import { HomeDashboard } from './components/HomeDashboard';
import { DiseaseDetection } from './components/DiseaseDetection';
import { CropRecommendation } from './components/CropRecommendation';
import { SoilWeatherAnalysis } from './components/SoilWeatherAnalysis';
import { CropsLibrary } from './components/CropsLibrary';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';

const FARMER_STORAGE_KEY = 'harvestiq_farmer_profile_v1';
const LANG_STORAGE_KEY = 'harvestiq_lang_v1';

const DEFAULT_SOIL_INPUTS: SoilInputs = {
  soilType: 'red_loamy',
  season: 'kharif',
  n: 80,
  p: 45,
  k: 45,
  ph: 6.4,
  temperature: 27,
  rainfall: 120,
};

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [targetSoilCropId, setTargetSoilCropId] = useState('rice');
  const [focusedLibraryCropId, setFocusedLibraryCropId] = useState<string | null>(null);

  const [farmer, setFarmer] = useState<FarmerProfile | null>(() => {
    try {
      const raw = localStorage.getItem(FARMER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FarmerProfile) : null;
    } catch {
      return null;
    }
  });

  const [weather, setWeather] = useState<WeatherState>(() => ({
    ...weatherFromPreset(REGIONAL_PRESETS[0], lang),
    status: 'idle',
  }));

  const [soilInputs, setSoilInputs] = useState<SoilInputs>(DEFAULT_SOIL_INPUTS);
  const [completedStages, setCompletedStages] = useState<number[]>([1, 3, 4]);
  const [smsToast, setSmsToast] = useState<{ code: string; phone: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const t = TRANSLATIONS[lang];

  const markStages = useCallback((ids: number[]) => {
    setCompletedStages((prev) => Array.from(new Set([...prev, ...ids])).sort((a, b) => a - b));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    stopSpeaking();
    setActiveSpeechId(null);
  }, [lang]);

  useEffect(() => {
    if (farmer) {
      markStages([2]);
    }
  }, [farmer, markStages]);

  useEffect(() => {
    if (!smsToast) return;
    const id = window.setTimeout(() => setSmsToast(null), 12000);
    return () => window.clearTimeout(id);
  }, [smsToast]);

  useEffect(() => {
    if (!savedNotice) return;
    const id = window.setTimeout(() => setSavedNotice(false), 4000);
    return () => window.clearTimeout(id);
  }, [savedNotice]);

  const handleDetectLocation = useCallback(async (): Promise<string | null> => {
    setBannerDismissed(false);
    setWeather((prev) => ({ ...prev, status: 'requesting' }));

    try {
      const { lat, lon } = await requestBrowserLocation();
      const [regionName, live] = await Promise.all([
        reverseGeocode(lat, lon, lang),
        fetchLiveWeather(lat, lon),
      ]);

      setWeather({
        status: 'granted',
        regionName,
        latitude: lat,
        longitude: lon,
        ...live,
        updatedAt: new Date().toISOString(),
      });

      setSoilInputs((prev) => ({
        ...prev,
        temperature: Math.min(44, Math.max(10, live.temperatureC)),
      }));
      markStages([7]);
      return regionName;
    } catch (err: unknown) {
      const isDenied =
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: number }).code === 1;
      setWeather((prev) => ({
        ...prev,
        status: isDenied ? 'denied' : 'error',
      }));
      return null;
    }
  }, [lang, markStages]);

  const handleSelectPreset = useCallback(
    (preset: RegionalPreset) => {
      const nextWeather = weatherFromPreset(preset, lang);
      setWeather(nextWeather);
      setSoilInputs((prev) => ({
        ...prev,
        soilType: preset.soilType,
        season: preset.season,
        temperature: preset.temperature,
        rainfall: preset.rainfall,
      }));
      markStages([5, 7]);
    },
    [lang, markStages]
  );

  const handleNavigate = useCallback(
    (tab: ActiveTab) => {
      setActiveTab(tab);
      stopSpeaking();
      setActiveSpeechId(null);
      if (tab === 'crops') markStages([5]);
      if (tab === 'disease') markStages([6]);
      if (tab === 'soil') markStages([7, 9]);
      if (tab === 'library') markStages([10]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [markStages]
  );

  const handleSaveFarmer = useCallback(
    (profile: FarmerProfile) => {
      setFarmer(profile);
      try {
        localStorage.setItem(FARMER_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // ignore
      }
      setSmsToast(null);
      setSavedNotice(true);
      markStages([2]);
    },
    [markStages]
  );

  const handleLogout = useCallback(() => {
    setFarmer(null);
    try {
      localStorage.removeItem(FARMER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleCompareInSoil = useCallback(
    (cropId: string) => {
      setTargetSoilCropId(cropId);
      handleNavigate('soil');
    },
    [handleNavigate]
  );

  const handleOpenLibraryCrop = useCallback(
    (cropId: string) => {
      setFocusedLibraryCropId(cropId);
      handleNavigate('library');
    },
    [handleNavigate]
  );

  const isLiveTempSynced = weather.status === 'granted' || weather.status === 'manual';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#142119]">
      {/* Top Location Permission Banner */}
      <LocationBanner
        weather={weather}
        lang={lang}
        t={t}
        dismissed={bannerDismissed}
        onDismiss={() => setBannerDismissed(true)}
        onDetectLocation={handleDetectLocation}
        onSelectPreset={handleSelectPreset}
      />

      {/* Sticky Navigation Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        farmer={farmer}
        onOpenAuth={() => setAuthModalOpen(true)}
        locationStatus={weather.status}
        onDetectLocation={handleDetectLocation}
      />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeDashboard
            t={t}
            lang={lang}
            farmer={farmer}
            weather={weather}
            onRefreshWeather={handleDetectLocation}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthModalOpen(true)}
            completedStages={completedStages}
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={setActiveSpeechId}
          />
        )}

        {activeTab === 'disease' && (
          <DiseaseDetection
            t={t}
            lang={lang}
            onAnalysisComplete={() => markStages([6, 8, 9, 10])}
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={setActiveSpeechId}
          />
        )}

        {activeTab === 'crops' && (
          <CropRecommendation
            t={t}
            lang={lang}
            inputs={soilInputs}
            onChangeInputs={(next) => {
              setSoilInputs(next);
              markStages([5, 8]);
            }}
            onResetDefaults={() =>
              setSoilInputs({
                ...DEFAULT_SOIL_INPUTS,
                temperature: isLiveTempSynced ? weather.temperatureC : DEFAULT_SOIL_INPUTS.temperature,
              })
            }
            isLiveTempSynced={isLiveTempSynced}
            onApplyPreset={handleSelectPreset}
            onCompareInSoil={handleCompareInSoil}
            onOpenLibraryCrop={handleOpenLibraryCrop}
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={setActiveSpeechId}
          />
        )}

        {activeTab === 'soil' && (
          <SoilWeatherAnalysis
            t={t}
            lang={lang}
            inputs={soilInputs}
            targetCropId={targetSoilCropId}
            onChangeTargetCrop={setTargetSoilCropId}
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={setActiveSpeechId}
          />
        )}

        {activeTab === 'library' && (
          <CropsLibrary
            t={t}
            lang={lang}
            focusedCropId={focusedLibraryCropId}
            onClearFocusedCrop={() => setFocusedLibraryCropId(null)}
            onUseInSoil={handleCompareInSoil}
            activeSpeechId={activeSpeechId}
            onChangeActiveSpeech={setActiveSpeechId}
          />
        )}
      </main>

      <Footer t={t} />

      {/* 2-Step Registration & Login Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        farmer={farmer}
        onSaveFarmer={handleSaveFarmer}
        onLogout={handleLogout}
        detectedVillage={weather.status === 'granted' || weather.status === 'manual' ? weather.regionName : ''}
        onUseGps={handleDetectLocation}
        onTriggerSmsToast={(code, phone) => setSmsToast({ code, phone })}
        t={t}
      />

      {/* Simulated SMS OTP Notification Toast */}
      {smsToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-[60] w-[calc(100vw-2rem)] max-w-sm bg-[#142119] text-white border border-[#2C4234] rounded-xl shadow-2xl p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <MessageSquare className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#D8F3DC]">
                  {t.auth.smsToastTitle}
                </div>
                <p className="text-xs text-white/90">
                  {t.auth.smsToastBody}{' '}
                  <span className="font-mono tabular-nums text-base font-bold text-[#4ADE80] tracking-wider">
                    {smsToast.code}
                  </span>
                </p>
                <div className="font-mono tabular-nums text-[11px] text-white/60">
                  +91 {smsToast.phone}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSmsToast(null)}
              aria-label={t.auth.close}
              className="p-1 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Saved Profile Confirmation Toast */}
      {savedNotice && (
        <div
          role="status"
          className="fixed bottom-5 right-4 z-50 bg-[#166534] text-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 text-xs font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t.auth.savedSuccess}</span>
        </div>
      )}
    </div>
  );
}
