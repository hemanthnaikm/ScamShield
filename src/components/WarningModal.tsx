'use client';

import { ShieldAlert, Volume2, LogOut, ExternalLink, AlertTriangle } from 'lucide-react';
import { LangCode, LANGUAGES, TRANSLATIONS } from '@/lib/translations';

interface WarningModalProps {
  isOpen: boolean;
  target: string;
  score: number;
  riskLevel: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';
  flags: string[];
  lang: LangCode;
  onLeave: () => void;
  onProceed: () => void;
}

export default function WarningModal({
  isOpen,
  target,
  score,
  riskLevel,
  flags,
  lang,
  onLeave,
  onProceed,
}: WarningModalProps) {
  if (!isOpen || riskLevel === 'SAFE') return null;

  const t = TRANSLATIONS[lang];
  const isDanger = riskLevel === 'DANGEROUS';

  const speakWarning = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const textToSpeak = `${t.warningTitle}. ${isDanger ? t.dangerSubtitle : t.suspiciousSubtitle} ${t.doNotEnter}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const langObj = LANGUAGES.find((l) => l.code === lang);
    if (langObj) utterance.lang = langObj.speechCode;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div
        className={`w-full max-w-lg overflow-hidden rounded-2xl border-2 bg-white shadow-2xl ${
          isDanger ? 'border-red-600' : 'border-amber-500'
        }`}
      >
        {/* Header Banner */}
        <div
          className={`flex items-center justify-between px-6 py-4 text-white ${
            isDanger ? 'bg-red-600' : 'bg-amber-600'
          }`}
        >
          <div className="flex items-center gap-3">
            {isDanger ? <ShieldAlert className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
            <div>
              <h2 className="text-lg font-extrabold tracking-wide">{t.warningTitle}</h2>
              <p className="text-xs opacity-90">Genuinity Score: {score}/100 ({riskLevel})</p>
            </div>
          </div>
          <button
            onClick={speakWarning}
            className="flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/30"
          >
            <Volume2 className="h-4 w-4" />
            {t.listenAlertBtn}
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <div className="rounded-lg bg-slate-100 p-3 font-mono text-xs break-all text-slate-800">
            Target: <span className="font-bold">{target}</span>
          </div>

          <p className={`text-base font-bold ${isDanger ? 'text-red-700' : 'text-amber-800'}`}>
            {isDanger ? t.dangerSubtitle : t.suspiciousSubtitle}
          </p>

          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-900">
            {t.doNotEnter}
          </div>

          {/* Detected Red Flags */}
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Why ScamShield Flagged This:
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {flags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={onLeave}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700"
            >
              <LogOut className="h-4 w-4" />
              {t.leaveSiteBtn}
            </button>

            <div className="flex gap-2">
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {t.reportNcrpBtn}
              </a>
              <button
                onClick={onProceed}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
              >
                {t.proceedAnywayBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
