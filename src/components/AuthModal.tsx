import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  MapPin,
  X,
  Loader2,
  LogOut,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import { FarmerProfile } from '../types/agri';
import { TranslationBundle } from '../data/translations';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmer: FarmerProfile | null;
  onSaveFarmer: (profile: FarmerProfile) => void;
  onLogout: () => void;
  detectedVillage: string;
  onUseGps: () => Promise<string | null>;
  onTriggerSmsToast: (code: string, phone: string) => void;
  t: TranslationBundle;
}

export function AuthModal({
  isOpen,
  onClose,
  farmer,
  onSaveFarmer,
  onLogout,
  detectedVillage,
  onUseGps,
  onTriggerSmsToast,
  t,
}: AuthModalProps) {
  const [step, setStep] = useState<'profile' | 'form' | 'otp'>('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [farmSize, setFarmSize] = useState('2.5');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [gpsLoading, setGpsLoading] = useState(false);

  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    if (farmer) {
      setName(farmer.name);
      setPhone(farmer.phone);
      setVillage(farmer.village);
      setFarmSize(String(farmer.farmSizeAcres));
      setStep('profile');
    } else {
      setVillage((prev) => prev || detectedVillage || '');
      setStep('form');
    }
    setErrors({});
    setOtpError('');
    setOtpInput('');
  }, [isOpen, farmer, detectedVillage]);

  useEffect(() => {
    if (!detectedVillage || village.trim().length > 0) return;
    setVillage(detectedVillage);
  }, [detectedVillage, village]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setTimeout(() => setResendTimer((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendTimer]);

  if (!isOpen) return null;

  const isPhoneValid = INDIAN_MOBILE_REGEX.test(phone);
  const showPhoneInlineError = phone.length > 0 && !isPhoneValid;

  const handlePhoneChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleGpsFill = async () => {
    setGpsLoading(true);
    const found = await onUseGps();
    if (found) {
      setVillage(found);
      setErrors((prev) => ({ ...prev, village: '' }));
    }
    setGpsLoading(false);
  };

  const generateAndSendOtp = () => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setOtpInput('');
    setOtpError('');
    setResendTimer(25);
    onTriggerSmsToast(code, phone);
  };

  const handleSubmitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (name.trim().length < 2) nextErrors.name = t.auth.nameError;
    if (!INDIAN_MOBILE_REGEX.test(phone)) nextErrors.phone = t.auth.mobileError;
    if (village.trim().length < 2) nextErrors.village = t.auth.villageError;

    const sizeNum = Number(farmSize);
    if (!Number.isFinite(sizeNum) || sizeNum <= 0) nextErrors.farmSize = t.auth.farmSizeError;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    generateAndSendOtp();
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      setOtpError(t.auth.otpInvalid);
      return;
    }

    onSaveFarmer({
      name: name.trim(),
      phone,
      village: village.trim(),
      farmSizeAcres: Number(farmSize),
      registeredAt: new Date().toISOString(),
      verified: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142119]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E3E6E0] rounded-xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[#EEF1EC]">
          <div>
            <h2 id="auth-modal-title" className="font-display text-lg font-bold text-[#142119]">
              {step === 'profile' ? t.auth.titleProfile : t.auth.titleRegister}
            </h2>
            {step !== 'profile' && (
              <p className="text-xs text-[#4C5B52] mt-1">
                {step === 'form' ? t.auth.subtitleStep1 : t.auth.subtitleStep2}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.auth.close}
            className="p-1.5 rounded-lg text-[#4C5B52] hover:bg-[#F1F4EF] hover:text-[#142119] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {step === 'profile' && farmer && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-[#ECFDF3] border border-[#BBF7D0]">
                <ShieldCheck className="w-8 h-8 text-[#166534] shrink-0" />
                <div>
                  <div className="text-base font-semibold text-[#142119]">{farmer.name}</div>
                  <div className="text-xs font-medium text-[#166534]">{t.auth.verifiedFarmer}</div>
                </div>
              </div>

              <dl className="divide-y divide-[#EEF1EC] text-sm border border-[#E3E6E0] rounded-lg">
                <div className="flex justify-between px-4 py-3">
                  <dt className="text-[#4C5B52]">{t.auth.profileMobile}</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#142119]">
                    +91 {farmer.phone}
                  </dd>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <dt className="text-[#4C5B52]">{t.auth.profileVillage}</dt>
                  <dd className="font-medium text-[#142119] text-right">{farmer.village}</dd>
                </div>
                <div className="flex justify-between px-4 py-3">
                  <dt className="text-[#4C5B52]">{t.auth.profileFarmSize}</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#142119]">
                    {farmer.farmSizeAcres} {t.auth.acresUnit}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-[#DCE1DA] bg-white text-sm font-medium text-[#142119] hover:bg-[#F7F8F6] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{t.auth.updateProfile}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.auth.logout}</span>
                </button>
              </div>
            </div>
          )}

          {step === 'form' && (
            <form onSubmit={handleSubmitStep1} noValidate className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                  {t.auth.farmerName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder={t.auth.farmerNamePlaceholder}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              {/* +91 Phone with live 0/10 validation */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#142119]">
                    {t.auth.mobileNumber}
                  </label>
                  <span
                    className={`font-mono tabular-nums text-xs font-medium ${
                      isPhoneValid
                        ? 'text-[#16A34A]'
                        : showPhoneInlineError && phone.length === 10
                        ? 'text-[#B91C1C]'
                        : 'text-[#4C5B52]'
                    }`}
                  >
                    {phone.length}/10 {t.auth.digitsCount}
                  </span>
                </div>
                <div className="relative flex items-center">
                  <span className="inline-flex items-center justify-center h-10 px-3 rounded-l-lg border border-r-0 border-[#DCE1DA] bg-[#F7F8F6] font-mono text-sm font-medium text-[#4C5B52]">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="9876543210"
                    className={`w-full h-10 pl-3 pr-9 rounded-r-lg border bg-white font-mono tabular-nums text-sm text-[#142119] focus:outline-none focus:ring-2 ${
                      isPhoneValid
                        ? 'border-[#16A34A] focus:ring-[#16A34A]/20'
                        : errors.phone || showPhoneInlineError
                        ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                        : 'border-[#DCE1DA] focus:border-[#166534] focus:ring-[#166534]/20'
                    }`}
                  />
                  {isPhoneValid && (
                    <CheckCircle2
                      className="absolute right-2.5 w-4 h-4 text-[#16A34A]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {isPhoneValid ? (
                  <p className="mt-1 text-xs text-[#166534] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.auth.mobileValid}</span>
                  </p>
                ) : errors.phone || (phone.length > 0 && !/^[6-9]/.test(phone)) || (phone.length === 10 && !isPhoneValid) ? (
                  <p className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.phone || t.auth.mobileError}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-[#4C5B52]">{t.auth.mobileHint}</p>
                )}
              </div>

              {/* Village / District with GPS auto-fill */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#142119]">
                    {t.auth.village}
                  </label>
                  <button
                    type="button"
                    onClick={handleGpsFill}
                    disabled={gpsLoading}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] hover:underline cursor-pointer disabled:opacity-60"
                  >
                    {gpsLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    <span>{t.auth.useGps}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => {
                    setVillage(e.target.value);
                    if (errors.village) setErrors((p) => ({ ...p, village: '' }));
                  }}
                  placeholder={t.auth.villagePlaceholder}
                  className="w-full h-10 px-3 rounded-lg border border-[#DCE1DA] bg-white text-sm text-[#142119] focus:outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
                />
                {errors.village && (
                  <p className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.village}</span>
                  </p>
                )}
              </div>

              {/* Farm Size */}
              <div>
                <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                  {t.auth.farmSize}
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    value={farmSize}
                    onChange={(e) => {
                      setFarmSize(e.target.value);
                      if (errors.farmSize) setErrors((p) => ({ ...p, farmSize: '' }));
                    }}
                    className="w-full h-10 pl-3 pr-16 rounded-lg border border-[#DCE1DA] bg-white font-mono tabular-nums text-sm text-[#142119] focus:outline-none focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
                  />
                  <span className="absolute right-3 text-xs text-[#4C5B52]">{t.auth.acresUnit}</span>
                </div>
                {errors.farmSize && (
                  <p className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.farmSize}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.auth.sendOtp}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-xs text-[#4C5B52]">
                {t.auth.otpSentTo}{' '}
                <span className="font-mono font-semibold text-[#142119]">{phone}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#142119] mb-1.5">
                  {t.auth.enterOtp}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  value={otpInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setOtpInput(digits);
                    if (otpError) setOtpError('');
                  }}
                  placeholder="• • • •"
                  className="w-full h-12 px-4 rounded-lg border border-[#DCE1DA] bg-[#F7F8F6] text-center font-mono tabular-nums text-2xl tracking-[0.45em] font-semibold text-[#142119] focus:outline-none focus:bg-white focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20"
                />
                {otpError && (
                  <p className="mt-1.5 text-xs text-[#B91C1C] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{otpError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.auth.verifyLogin}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="font-medium text-[#4C5B52] hover:text-[#142119] hover:underline cursor-pointer"
                >
                  {t.auth.editDetails}
                </button>
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={generateAndSendOtp}
                  className="font-semibold text-[#166534] hover:underline disabled:text-[#4C5B52]/60 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resendTimer > 0 ? `${t.auth.resendIn} ${resendTimer}s` : t.auth.resendOtp}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
