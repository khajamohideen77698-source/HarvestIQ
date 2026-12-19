import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Upload,
  Loader2,
  Leaf,
  Trash2,
  Info,
} from 'lucide-react';
import {
  DiseaseReport,
  LanguageCode,
  PixelAnalysis,
  SymptomId,
} from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { CROPS_DATA, getCropDisplayName } from '../data/crops';
import { APP_IMAGES } from '../data/assets';
import { analyzeLeafPixels, buildLocalLeafDiagnosis } from '../utils/leafAnalyzer';
import { ReadAloudButton } from './ReadAloudButton';

interface DiseaseDetectionProps {
  t: TranslationBundle;
  lang: LanguageCode;
  onAnalysisComplete: () => void;
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
}

const SYMPTOM_IDS: SymptomId[] = [
  'yellowing',
  'brown_spots',
  'white_powder',
  'wilting',
  'rust_pustules',
  'curling_leaves',
  'scorched_edges',
  'healthy_check',
];

async function imageUrlToDataUrl(url: string): Promise<{ dataUrl: string; mimeType: string }> {
  const res = await fetch(url);
  const blob = await res.blob();
  const mimeType = blob.type || 'image/jpeg';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve({ dataUrl: String(reader.result), mimeType });
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function DiseaseDetection({
  t,
  lang,
  onAnalysisComplete,
  activeSpeechId,
  onChangeActiveSpeech,
}: DiseaseDetectionProps) {
  const [selectedCropId, setSelectedCropId] = useState('tomato');
  const [customCrop, setCustomCrop] = useState('');
  const [symptoms, setSymptoms] = useState<SymptomId[]>(['brown_spots']);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pixels, setPixels] = useState<PixelAnalysis | null>(null);
  const [report, setReport] = useState<DiseaseReport | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const sampleLeaves = [
    { id: 'healthy', label: t.disease.sampleHealthy, src: APP_IMAGES.leafHealthy, presetSymptoms: ['healthy_check'] as SymptomId[] },
    { id: 'blight', label: t.disease.sampleBlight, src: APP_IMAGES.leafBlight, presetSymptoms: ['brown_spots', 'yellowing'] as SymptomId[] },
    { id: 'rust', label: t.disease.sampleRust, src: APP_IMAGES.leafRust, presetSymptoms: ['rust_pustules', 'yellowing'] as SymptomId[] },
    { id: 'mildew', label: t.disease.sampleMildew, src: APP_IMAGES.leafMildew, presetSymptoms: ['white_powder', 'scorched_edges'] as SymptomId[] },
  ];

  const toggleSymptom = (id: SymptomId) => {
    setSymptoms((prev) => {
      if (id === 'healthy_check') {
        return prev.includes(id) ? [] : ['healthy_check'];
      }
      const withoutHealthy = prev.filter((s) => s !== 'healthy_check');
      return withoutHealthy.includes(id)
        ? withoutHealthy.filter((s) => s !== id)
        : [...withoutHealthy, id];
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setReport(null);
    setPixels(null);
    setImageMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onloadend = () => setImageSrc(String(reader.result));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectSample = (sample: (typeof sampleLeaves)[number]) => {
    setErrorMsg('');
    setReport(null);
    setPixels(null);
    setImageSrc(sample.src);
    setImageMime('image/jpeg');
    setSymptoms(sample.presetSymptoms);
  };

  const handleAnalyze = async () => {
    if (!imageSrc) {
      setErrorMsg(t.disease.uploadRequired);
      return;
    }

    setErrorMsg('');
    setAnalyzing(true);

    try {
      const pixelStats = await analyzeLeafPixels(imageSrc);
      setPixels(pixelStats);

      const cropObj = CROPS_DATA.find((c) => c.id === selectedCropId);
      const cropLabel = customCrop.trim() || (cropObj ? getCropDisplayName(cropObj, lang) : 'Crop');
      const symptomLabels = symptoms.map((s) => t.symptoms[s]);

      let payloadDataUrl = imageSrc;
      let mime = imageMime;
      if (!imageSrc.startsWith('data:')) {
        const converted = await imageUrlToDataUrl(imageSrc);
        payloadDataUrl = converted.dataUrl;
        mime = converted.mimeType;
      }

      try {
        const res = await fetch('/api/analyze-leaf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: payloadDataUrl,
            mimeType: mime,
            cropName: cropLabel,
            symptoms: symptomLabels,
            language: lang,
            pixelStats,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.result?.conditionName) {
            setReport({
              conditionName: data.result.conditionName,
              riskLevel: data.result.riskLevel || 'moderate',
              confidencePercent: Math.round(Number(data.result.confidencePercent) || 82),
              likelyCause: data.result.likelyCause || '',
              organicTreatment: Array.isArray(data.result.organicTreatment) ? data.result.organicTreatment : [],
              chemicalTreatment: Array.isArray(data.result.chemicalTreatment) ? data.result.chemicalTreatment : [],
              preventionTips: Array.isArray(data.result.preventionTips) ? data.result.preventionTips : [],
              source: 'gemini',
            });
            onAnalysisComplete();
            setAnalyzing(false);
            return;
          }
        }
      } catch {
        // Handled cleanly below with transparent notice
      }

      const fallbackReport = buildLocalLeafDiagnosis(
        pixelStats,
        symptoms,
        lang,
        t.disease.aiFallbackNotice
      );
      setReport(fallbackReport);
      onAnalysisComplete();
    } finally {
      setAnalyzing(false);
    }
  };

  const riskBadgeStyle =
    report?.riskLevel === 'high'
      ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
      : report?.riskLevel === 'moderate'
      ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
      : 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]';

  const riskLabel =
    report?.riskLevel === 'high'
      ? t.disease.riskHigh
      : report?.riskLevel === 'moderate'
      ? t.disease.riskModerate
      : t.disease.riskLow;

  const speechText = report
    ? `${report.conditionName}. ${t.disease.riskLabel}: ${riskLabel}. ${t.disease.likelyCause}: ${report.likelyCause}. ${t.disease.organicTreatment}: ${report.organicTreatment.join(' ')}. ${t.disease.preventionTips}: ${report.preventionTips.join(' ')}`
    : '';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142119]">
          {t.disease.title}
        </h1>
        <p className="text-sm text-[#4C5B52] max-w-2xl">{t.disease.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Controls */}
        <section className="lg:col-span-5 bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Crop Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                {t.disease.selectCrop}
              </label>
              <select
                value={selectedCropId}
                onChange={(e) => setSelectedCropId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20 cursor-pointer"
              >
                {CROPS_DATA.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {getCropDisplayName(crop, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                {t.disease.customCrop}
              </label>
              <input
                type="text"
                value={customCrop}
                onChange={(e) => setCustomCrop(e.target.value)}
                placeholder={t.disease.customCropPlaceholder}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
              />
            </div>
          </div>

          {/* Symptoms */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#142119]">
              {t.disease.observedSymptoms}
            </div>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_IDS.map((symId) => {
                const active = symptoms.includes(symId);
                return (
                  <button
                    key={symId}
                    type="button"
                    onClick={() => toggleSymptom(symId)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#166534] bg-[#ECFDF3] text-[#166534]'
                        : 'border-[#DCE1DA] bg-white text-[#4C5B52] hover:border-[#166534]/40 hover:text-[#142119]'
                    }`}
                  >
                    {t.symptoms[symId]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upload / Camera */}
          <div className="space-y-2.5 pt-2 border-t border-[#EEF1EC]">
            <div className="text-xs font-semibold text-[#142119]">
              {t.disease.uploadTitle}
            </div>
            <p className="text-xs text-[#4C5B52]">{t.disease.uploadHint}</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white hover:bg-[#F7F8F6] text-xs font-semibold text-[#142119] cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#166534]" />
                <span>{t.disease.choosePhoto}</span>
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white hover:bg-[#F7F8F6] text-xs font-semibold text-[#142119] cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#166534]" />
                <span>{t.disease.takePhoto}</span>
              </button>
            </div>
          </div>

          {/* Quick-Test Sample Leaves */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#142119]">
              {t.disease.sampleLeavesTitle}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
              {sampleLeaves.map((sample) => {
                const isSelected = imageSrc === sample.src;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`group rounded-lg border overflow-hidden text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#166534] ring-2 ring-[#166534]/20'
                        : 'border-[#DCE1DA] hover:border-[#166534]/50'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#EEF1EC] overflow-hidden">
                      <img
                        src={sample.src}
                        alt={sample.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                      />
                    </div>
                    <div className="px-2.5 py-1.5 text-xs font-medium text-[#142119] bg-white truncate">
                      {sample.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {analyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Leaf className="w-4 h-4" />
              )}
              <span>{analyzing ? t.disease.analyzing : t.disease.analyzeBtn}</span>
            </button>
            {imageSrc && (
              <button
                type="button"
                onClick={() => {
                  setImageSrc(null);
                  setPixels(null);
                  setReport(null);
                  setErrorMsg('');
                }}
                aria-label={t.disease.clearPhoto}
                className="inline-flex items-center justify-center h-11 w-11 rounded-lg border border-[#DCE1DA] bg-white hover:bg-[#FEF2F2] hover:text-[#B91C1C] hover:border-[#FECACA] text-[#4C5B52] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Right: Preview & Diagnostic Report */}
        <section className="lg:col-span-7 bg-white border border-[#E3E6E0] rounded-2xl p-5 sm:p-6 space-y-5 min-h-[460px]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF1EC] pb-3">
            <h2 className="font-display text-lg font-bold text-[#142119]">
              {t.disease.resultTitle}
            </h2>
            {report && (
              <ReadAloudButton
                id="disease-report"
                activeSpeechId={activeSpeechId}
                onChangeActiveSpeech={onChangeActiveSpeech}
                text={speechText}
                lang={lang}
                t={t}
              />
            )}
          </div>

          {imageSrc ? (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#E3E6E0] bg-[#EEF1EC]">
                <img
                  src={imageSrc}
                  alt="Selected leaf specimen for diagnosis"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <div className="text-xs font-semibold text-[#142119]">
                  {t.disease.leafAreaTitle}
                </div>
                {pixels ? (
                  <>
                    {/* Stacked Percentage Bar */}
                    <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#EEF1EC]">
                      <div
                        className="bg-[#16A34A] transition-all duration-300"
                        style={{ width: `${pixels.green}%` }}
                      />
                      <div
                        className="bg-[#D97706] transition-all duration-300"
                        style={{ width: `${pixels.yellow}%` }}
                      />
                      <div
                        className="bg-[#92400E] transition-all duration-300"
                        style={{ width: `${pixels.brown}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div>
                        <div className="font-mono tabular-nums text-xl font-semibold text-[#166534]">
                          {pixels.green}%
                        </div>
                        <div className="text-xs text-[#4C5B52]">{t.disease.greenHealthy}</div>
                      </div>
                      <div>
                        <div className="font-mono tabular-nums text-xl font-semibold text-[#B45309]">
                          {pixels.yellow}%
                        </div>
                        <div className="text-xs text-[#4C5B52]">{t.disease.yellowStress}</div>
                      </div>
                      <div>
                        <div className="font-mono tabular-nums text-xl font-semibold text-[#78350F]">
                          {pixels.brown}%
                        </div>
                        <div className="text-xs text-[#4C5B52]">{t.disease.brownNecrotic}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#4C5B52]">
                    {t.disease.emptyResultDesc}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#F0F4F1] text-[#166534] flex items-center justify-center mx-auto">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[#142119]">
                {t.disease.emptyResultTitle}
              </h3>
              <p className="text-sm text-[#4C5B52] max-w-sm mx-auto">
                {t.disease.emptyResultDesc}
              </p>
            </div>
          )}

          {report && (
            <div className="space-y-5 pt-4 border-t border-[#EEF1EC]">
              {report.notice && (
                <div className="flex items-start gap-2 rounded-lg bg-[#F4F6F3] border border-[#DCE1DA] px-3.5 py-2.5 text-xs text-[#4C5B52]">
                  <Info className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                  <span>{report.notice}</span>
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-[#4C5B52]">
                    {report.source === 'gemini' ? t.disease.sourceGemini : t.disease.sourceLocal}
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.disease.confidenceLabel}: {report.confidencePercent}%
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#142119]">
                    {report.conditionName}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${riskBadgeStyle}`}
                >
                  {report.riskLevel === 'high' ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : report.riskLevel === 'moderate' ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{riskLabel}</span>
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#142119]">
                  {t.disease.likelyCause}
                </div>
                <p className="text-sm text-[#4C5B52] leading-relaxed">{report.likelyCause}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-xl bg-[#F4FAF6] border border-[#CBEAD5] space-y-2">
                  <h4 className="text-xs font-bold text-[#14532D]">
                    {t.disease.organicTreatment}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#223328] list-disc pl-4">
                    {report.organicTreatment.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E7DFCE] space-y-2">
                  <h4 className="text-xs font-bold text-[#78350F]">
                    {t.disease.chemicalTreatment}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#3B2E1E] list-disc pl-4">
                    {report.chemicalTreatment.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <h4 className="text-xs font-bold text-[#142119]">
                  {t.disease.preventionTips}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#4C5B52] list-disc pl-4">
                  {report.preventionTips.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
