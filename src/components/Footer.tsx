import { TranslationBundle } from '../data/translations';

interface FooterProps {
  t: TranslationBundle;
}

export function Footer({ t }: FooterProps) {
  return (
    <footer className="mt-14 border-t border-[#E3E6E0] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-[#142119]">
              {t.footer.developedFor}
            </div>
            <p className="text-xs text-[#4C5B52]">{t.footer.collegeNote}</p>
          </div>
          <div className="text-xs text-[#4C5B52] md:text-right space-y-1">
            <div>
              <span className="font-semibold text-[#142119]">{t.footer.guideLabel}:</span> Dr K B Raja
              <span className="mx-2 text-[#C4CBC3]" aria-hidden="true">·</span>
              <span className="font-semibold text-[#142119]">{t.footer.hodLabel}:</span> Dr Mamatha B
            </div>
            <div>
              <span className="font-semibold text-[#142119]">{t.footer.teamLabel}:</span>{' '}
              Mohammed Zakir Hussain &amp; Khaja Mohideen B
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
