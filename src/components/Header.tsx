import { useState } from 'react';
import { Globe, MapPin, Menu, Sprout, User, X, Loader2 } from 'lucide-react';
import { ActiveTab, FarmerProfile, LanguageCode, LocationStatus } from '../types/agri';
import { LANGUAGES, TranslationBundle } from '../data/translations';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  t: TranslationBundle;
  farmer: FarmerProfile | null;
  onOpenAuth: () => void;
  locationStatus: LocationStatus;
  onDetectLocation: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  lang,
  onChangeLang,
  t,
  farmer,
  onOpenAuth,
  locationStatus,
  onDetectLocation,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'disease', label: t.nav.disease },
    { id: 'crops', label: t.nav.crops },
    { id: 'soil', label: t.nav.soil },
    { id: 'library', label: t.nav.library },
  ];

  const handleNav = (id: ActiveTab) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3E6E0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40 rounded-md"
        >
          <Sprout className="w-5 h-5 text-[#166534] shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight text-[#142119]">
            HarvestIQ AI
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4C5B52]">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40 rounded-sm ${
                  active ? 'text-[#142119] font-semibold' : 'hover:text-[#142119]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#166534]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop Utility Controls */}
        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          {/* 6-language switcher */}
          <label className="inline-flex items-center gap-1.5 border border-[#DCE1DA] bg-[#F7F8F6] rounded-lg px-2.5 h-9 text-xs font-medium text-[#142119] focus-within:ring-2 focus-within:ring-[#166534]/40">
            <Globe className="w-3.5 h-3.5 text-[#166534] shrink-0" aria-hidden="true" />
            <span className="sr-only">{t.header.language}</span>
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              aria-label={t.header.language}
              className="bg-transparent text-xs font-medium text-[#142119] focus:outline-none cursor-pointer pr-1"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          {/* Detect Location button */}
          <button
            type="button"
            onClick={onDetectLocation}
            disabled={locationStatus === 'requesting'}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DCE1DA] bg-white text-xs font-medium text-[#142119] hover:bg-[#F1F6F2] hover:border-[#166534]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40"
          >
            {locationStatus === 'requesting' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#166534]" />
            ) : (
              <MapPin
                className={`w-3.5 h-3.5 ${
                  locationStatus === 'granted' ? 'text-[#16A34A]' : 'text-[#166534]'
                }`}
              />
            )}
            <span>
              {locationStatus === 'requesting' ? t.header.locating : t.header.detectLocation}
            </span>
          </button>

          {/* Primary Farmer Login / Profile CTA */}
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/50 focus-visible:ring-offset-1"
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[120px]">
              {farmer ? farmer.name : t.header.loginRegister}
            </span>
          </button>
        </div>

        {/* Mobile quick controls */}
        <div className="flex sm:hidden items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1 border border-[#DCE1DA] bg-[#F7F8F6] rounded-lg px-2 h-9 text-xs font-medium text-[#142119]">
            <Globe className="w-3.5 h-3.5 text-[#166534] shrink-0" aria-hidden="true" />
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              aria-label={t.header.language}
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={t.header.menu}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCE1DA] bg-white text-[#142119] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E3E6E0] bg-white px-4 py-3 space-y-3">
          <nav className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium text-left whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#ECFDF3] text-[#166534] font-semibold'
                      : 'text-[#4C5B52] hover:bg-[#F7F8F6] hover:text-[#142119]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex sm:hidden items-center gap-2 pt-2 border-t border-[#EEF1EC]">
            <button
              type="button"
              onClick={() => {
                onDetectLocation();
                setMobileMenuOpen(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-xs font-medium text-[#142119]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#166534]" />
              <span>{t.header.detectLocation}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAuth();
                setMobileMenuOpen(false);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-[#166534] text-white text-xs font-semibold"
            >
              <User className="w-3.5 h-3.5" />
              <span className="truncate">{farmer ? farmer.name : t.header.loginRegister}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
