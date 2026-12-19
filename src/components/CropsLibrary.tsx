import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, X, ArrowRight } from 'lucide-react';
import { CropCategory, LanguageCode } from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { CROPS_DATA, getCropDisplayName } from '../data/crops';
import { ReadAloudButton } from './ReadAloudButton';

const CATEGORY_IDS: CropCategory[] = [
  'all',
  'cereals',
  'pulses',
  'vegetables',
  'fruits',
  'cash_crops',
  'oilseeds_spices',
];

interface CropsLibraryProps {
  t: TranslationBundle;
  lang: LanguageCode;
  focusedCropId: string | null;
  onClearFocusedCrop: () => void;
  onUseInSoil: (cropId: string) => void;
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
}

export function CropsLibrary({
  t,
  lang,
  focusedCropId,
  onClearFocusedCrop,
  onUseInSoil,
  activeSpeechId,
  onChangeActiveSpeech,
}: CropsLibraryProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CropCategory>('all');
  const [expandedId, setExpandedId] = useState<string | null>(focusedCropId || 'rice');

  useEffect(() => {
    if (focusedCropId) {
      setCategory('all');
      setSearch('');
      setExpandedId(focusedCropId);
      onClearFocusedCrop();
    }
  }, [focusedCropId, onClearFocusedCrop]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CROPS_DATA.filter((crop) => {
      if (category !== 'all' && crop.category !== category) return false;
      if (!q) return true;
      const matchesAnyLang = Object.values(crop.name).some((n) => n.toLowerCase().includes(q));
      return (
        matchesAnyLang ||
        crop.scientificName.toLowerCase().includes(q) ||
        t.categories[crop.category].toLowerCase().includes(q)
      );
    });
  }, [search, category, t.categories]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142119]">
          {t.library.title}
        </h1>
        <p className="text-sm text-[#4C5B52] max-w-2xl">{t.library.subtitle}</p>
      </div>

      {/* Search + Category Filter Bar */}
      <div className="bg-white border border-[#E3E6E0] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#637067] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="w-full h-10 pl-9 pr-9 rounded-lg border border-[#DCE1DA] bg-[#F7F8F6] text-sm text-[#142119] focus:outline-none focus:bg-white focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={t.library.clearFilters}
                className="p-1 rounded text-[#637067] hover:text-[#142119] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="font-mono tabular-nums text-xs text-[#4C5B52] whitespace-nowrap shrink-0">
            {filtered.length} {t.library.resultsCount}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORY_IDS.map((catId) => {
            const active = category === catId;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => setCategory(catId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#166534] text-white'
                    : 'bg-[#F0F4F1] text-[#4C5B52] hover:bg-[#E2EBE4] hover:text-[#142119]'
                }`}
              >
                {t.categories[catId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E3E6E0] rounded-2xl py-16 px-6 text-center space-y-3">
          <h3 className="font-display text-base font-bold text-[#142119]">
            {t.library.emptyTitle}
          </h3>
          <p className="text-sm text-[#4C5B52]">{t.library.emptyDesc}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
            }}
            className="h-9 px-4 rounded-lg bg-[#166534] text-white text-xs font-semibold cursor-pointer"
          >
            {t.library.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filtered.map((crop) => {
            const isExpanded = expandedId === crop.id;
            const cropName = getCropDisplayName(crop, lang);
            const speechText = `${cropName}. ${crop.sowingTip[lang]} ${crop.fertilizerTip[lang]} ${crop.irrigationTip[lang]} ${t.library.diseaseLabel}: ${crop.commonDisease[lang]}. ${crop.diseaseRemedy[lang]}`;

            return (
              <article
                key={crop.id}
                className={`bg-white border rounded-xl overflow-hidden transition-colors ${
                  isExpanded ? 'border-[#166534]/60' : 'border-[#E3E6E0]'
                }`}
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-[#4C5B52]">
                        {t.categories[crop.category]}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{crop.scientificName}</span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#142119] mt-0.5">
                        {cropName}
                      </h2>
                    </div>
                    <ReadAloudButton
                      id={`lib-${crop.id}`}
                      activeSpeechId={activeSpeechId}
                      onChangeActiveSpeech={onChangeActiveSpeech}
                      text={speechText}
                      lang={lang}
                      t={t}
                      compact
                    />
                  </div>

                  <dl className="grid grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <dt className="text-[#4C5B52]">{t.cropsRec.duration}</dt>
                      <dd className="font-mono tabular-nums font-semibold text-[#142119]">
                        {crop.durationDays}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4C5B52]">{t.cropsRec.phRange}</dt>
                      <dd className="font-mono tabular-nums font-semibold text-[#142119]">
                        {crop.phRange[0]}–{crop.phRange[1]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4C5B52]">{t.cropsRec.waterNeed}</dt>
                      <dd className="font-semibold text-[#142119]">
                        {t.waterLevels[crop.waterNeed]}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EEF1EC]">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : crop.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
                    >
                      <span>{isExpanded ? t.library.hideDetails : t.library.viewDetails}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onUseInSoil(crop.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4C5B52] hover:text-[#142119] cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.library.useInSoilBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-[#EEF1EC] bg-[#FAFBFA] space-y-3 text-xs sm:text-[13px]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-[#EEF1EC]">
                      <div>
                        <div className="font-semibold text-[#142119]">{t.library.soilsLabel}</div>
                        <div className="text-[#4C5B52]">
                          {crop.soils.map((s) => t.soils[s]).join(', ')}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-[#142119]">{t.library.seasonsLabel}</div>
                        <div className="text-[#4C5B52]">
                          {crop.seasons.map((s) => t.seasons[s]).join(', ')}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-[#142119]">{t.library.npkLabel}</div>
                        <div className="font-mono tabular-nums text-[#4C5B52]">
                          {crop.npk.n} : {crop.npk.p} : {crop.npk.k}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-[#142119]">{t.cropsRec.expectedYield}</div>
                        <div className="font-mono tabular-nums text-[#4C5B52]">
                          {crop.yieldPerAcre}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-[#142119]">{t.library.sowingLabel}</div>
                      <p className="text-[#4C5B52] mt-0.5">{crop.sowingTip[lang]}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#142119]">{t.library.fertilizerLabel}</div>
                      <p className="text-[#4C5B52] mt-0.5">{crop.fertilizerTip[lang]}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#142119]">{t.library.irrigationLabel}</div>
                      <p className="text-[#4C5B52] mt-0.5">{crop.irrigationTip[lang]}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-white border border-[#E3E6E0] space-y-1">
                      <div className="font-semibold text-[#142119]">
                        {t.library.diseaseLabel}:{' '}
                        <span className="font-normal text-[#B45309]">
                          {crop.commonDisease[lang]}
                        </span>
                      </div>
                      <p className="text-[#4C5B52]">
                        <span className="font-semibold text-[#142119]">{t.library.remedyLabel}: </span>
                        {crop.diseaseRemedy[lang]}
                      </p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#142119]">{t.library.harvestLabel}</div>
                      <p className="text-[#4C5B52] mt-0.5">{crop.harvestTip[lang]}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
