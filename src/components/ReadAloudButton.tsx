import { Volume2, Square } from 'lucide-react';
import { LanguageCode } from '../types/agri';
import { TranslationBundle } from '../data/translations';
import { isSpeechSupported, speakGuidance, stopSpeaking } from '../utils/speech';

interface ReadAloudButtonProps {
  id: string;
  activeSpeechId: string | null;
  onChangeActiveSpeech: (id: string | null) => void;
  text: string;
  lang: LanguageCode;
  t: TranslationBundle;
  compact?: boolean;
}

export function ReadAloudButton({
  id,
  activeSpeechId,
  onChangeActiveSpeech,
  text,
  lang,
  t,
  compact = false,
}: ReadAloudButtonProps) {
  const isPlaying = activeSpeechId === id;

  const handleToggle = () => {
    if (isPlaying) {
      stopSpeaking();
      onChangeActiveSpeech(null);
      return;
    }

    if (!isSpeechSupported()) {
      return;
    }

    onChangeActiveSpeech(id);
    speakGuidance(text, lang, () => {
      onChangeActiveSpeech(null);
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={!isSpeechSupported()}
      title={!isSpeechSupported() ? t.readAloud.unsupported : undefined}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]/40 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2 min-h-[38px]'
      } ${
        isPlaying
          ? 'border-[#166534] bg-[#166534] text-white'
          : 'border-[#DCE1DA] bg-white text-[#142119] hover:border-[#166534]/50 hover:bg-[#F1F6F2]'
      }`}
    >
      {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
      <span>{isPlaying ? t.readAloud.stop : t.readAloud.listen}</span>
    </button>
  );
}
