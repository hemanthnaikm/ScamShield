'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Shield,
  Search,
  QrCode,
  AlertOctagon,
  CheckCircle2,
  AlertTriangle,
  MessageSquarePlus,
  Newspaper,
  Globe,
  Star,
  ExternalLink,
} from 'lucide-react';
import { LANGUAGES, LangCode } from '@/lib/translations';
import { ScanAnalysisResult } from '@/lib/analyzer';
import { CyberAdvisoryItem } from '@/lib/i4cThreats';
import QrScannerModal from '@/components/QrScannerModal';
import WarningModal from '@/components/WarningModal';

interface UserReviewItem {
  id: string;
  target: string;
  rating: number;
  comment: string;
  date: string;
}

function ScamShieldApp() {
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<LangCode>('en');
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Analysis & Interactive Score State
  const [result, setResult] = useState<ScanAnalysisResult | null>(null);
  const [qaAnswers, setQaAnswers] = useState<Record<string, boolean>>({});
  const [showWarningPopup, setShowWarningPopup] = useState(false);

  // Community Reviews State
  const [reviews, setReviews] = useState<UserReviewItem[]>([
    {
      id: 'rev-1',
      target: 'rto-echallan-pay.apk',
      rating: 1,
      comment: 'Fake traffic fine APK sent on WhatsApp. Tried to read my SMS OTPs!',
      date: '2 hours ago',
    },
    {
      id: 'rev-2',
      target: 'amazon.in',
      rating: 5,
      comment: 'Official shopping portal, verified SSL and genuine seller.',
      date: '1 day ago',
    },
  ]);
  const [newRating, setNewRating] = useState(2);
  const [newComment, setNewComment] = useState('');

  // Live I4C / Cybercrime News Feed
  const [advisories, setAdvisories] = useState<CyberAdvisoryItem[]>([]);

  useEffect(() => {
    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => {
        if (data.advisories) setAdvisories(data.advisories);
      })
      .catch(() => {});
  }, []);

  const runScan = useCallback(async (targetToScan: string) => {
    if (!targetToScan.trim()) return;
    setLoading(true);
    setQaAnswers({});
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: targetToScan }),
      });
      const data: ScanAnalysisResult = await res.json();
      setResult(data);
      if (data.riskLevel !== 'SAFE') {
        setShowWarningPopup(true);
      }
    } catch {
      alert('Error scanning URL. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-scan if opened with ?url=... (Used by Chrome Extension / Deep Links)
  useEffect(() => {
    const queryUrl = searchParams.get('url');
    if (queryUrl) {
      setInputUrl(queryUrl);
      runScan(queryUrl);
    }
  }, [searchParams, runScan]);

  // Calculate Final Score combining Base Technical Score + Q&A Answers + User Reviews
  const calculateFinalScore = () => {
    if (!result) return 0;
    let score = result.baseScore;

    // Deduct points for Q&A "Yes" red flags
    for (const q of result.questions) {
      if (qaAnswers[q.id]) {
        score -= q.riskWeight;
      }
    }

    // Factor in matching community reviews
    const matchingReviews = reviews.filter(
      (r) =>
        r.target.toLowerCase().includes(result.domain.toLowerCase()) ||
        result.target.toLowerCase().includes(r.target.toLowerCase())
    );
    if (matchingReviews.length > 0) {
      const avgRating =
        matchingReviews.reduce((acc, r) => acc + r.rating, 0) / matchingReviews.length;
      if (avgRating <= 2) score -= 15;
      else if (avgRating >= 4.5) score += 5;
    }

    return Math.max(0, Math.min(100, score));
  };

  const finalScore = calculateFinalScore();
  const finalRiskLevel: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS' =
    finalScore < 45 ? 'DANGEROUS' : finalScore < 75 ? 'SUSPICIOUS' : 'SAFE';

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result || !newComment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        target: result.domain,
        rating: newRating,
        comment: newComment.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setNewComment('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                Scam<span className="text-indigo-600">Shield</span>
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                I4C-Aligned Fake Website & App Detector
              </p>
            </div>
          </div>

          {/* Regional Language Selector */}
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-500" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {/* Hero Scanner Box */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              Real-Time Threat Intelligence + Regional Alerts
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900 md:text-3xl">
              Verify Any Website, App Link, or QR Code Before You Trust It
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Paste a suspicious link or scan a QR code. ScamShield checks I4C cybercrime patterns,
              domain age, brand clones, and community reports.
            </p>

            {/* Input + Buttons */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runScan(inputUrl)}
                placeholder="Paste URL or APK name (e.g., http://rto-echallan-pay.apk)"
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:outline-none"
              />
              <button
                onClick={() => runScan(inputUrl)}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Search className="h-4 w-4" />
                {loading ? 'Scanning...' : 'Check Genuinity'}
              </button>
              <button
                onClick={() => setShowQr(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 hover:bg-slate-100"
              >
                <QrCode className="h-4 w-4 text-indigo-600" />
                Scan QR
              </button>
            </div>

            {/* Quick Demo Test Links for Hackathon Presentation */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-semibold">Quick Test Samples:</span>
              <button
                onClick={() => {
                  const u = 'http://parivahan-rto-echallan.apk';
                  setInputUrl(u);
                  runScan(u);
                }}
                className="rounded-md bg-red-50 px-2 py-1 font-medium text-red-700 hover:bg-red-100"
              >
                Fake RTO APK
              </button>
              <button
                onClick={() => {
                  const u = 'https://amaz0n-mega-sale-90.xyz';
                  setInputUrl(u);
                  runScan(u);
                }}
                className="rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-800 hover:bg-amber-100"
              >
                Fake Shopping Clone
              </button>
              <button
                onClick={() => {
                  const u = 'https://amazon.in';
                  setInputUrl(u);
                  runScan(u);
                }}
                className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700 hover:bg-emerald-100"
              >
                Official Amazon.in
              </button>
            </div>
          </div>
        </section>

        {/* Scan Results + Dynamic Q&A + Community Reviews */}
        {result && (
          <section className="grid gap-6 lg:grid-cols-3">
            {/* Left Column: Genuinity Score & Technical Flags */}
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Analyzed Target ({result.category})
                    </span>
                    <h3 className="text-lg font-extrabold break-all text-slate-900">
                      {result.domain}
                    </h3>
                  </div>

                  {/* Score Badge */}
                  <div
                    className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 ${
                      finalRiskLevel === 'DANGEROUS'
                        ? 'bg-red-100 text-red-800'
                        : finalRiskLevel === 'SUSPICIOUS'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {finalRiskLevel === 'DANGEROUS' ? (
                      <AlertOctagon className="h-7 w-7 text-red-600" />
                    ) : finalRiskLevel === 'SUSPICIOUS' ? (
                      <AlertTriangle className="h-7 w-7 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                    )}
                    <div>
                      <div className="text-2xl font-black leading-none">{finalScore}/100</div>
                      <div className="text-xs font-bold">{finalRiskLevel}</div>
                    </div>
                  </div>
                </div>

                {/* Trigger Regional Pop-Up Manually Anytime */}
                {finalRiskLevel !== 'SAFE' && (
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-red-50 px-4 py-3">
                    <span className="text-xs font-bold text-red-800">
                      Regional Warning Screen Ready ({LANGUAGES.find((l) => l.code === lang)?.label})
                    </span>
                    <button
                      onClick={() => setShowWarningPopup(true)}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                    >
                      Open Warning Overlay
                    </button>
                  </div>
                )}

                {/* Technical & I4C Findings */}
                <div className="mt-5">
                  <h4 className="text-sm font-bold text-slate-800">
                    Forensic & I4C Intelligence Findings
                  </h4>
                  <ul className="mt-2.5 space-y-2">
                    {result.flags.map((flag, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2.5 text-sm text-slate-700"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Dynamic Context-Aware Q&A */}
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h4 className="text-sm font-bold text-slate-900">
                    Help ScamShield Verify (Answer Quick Context Questions)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Your answers dynamically adjust the genuinity score in real time.
                  </p>

                  <div className="mt-3 space-y-3">
                    {result.questions.map((q) => (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
                      >
                        <span className="text-sm font-medium text-slate-800">{q.question}</span>
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => setQaAnswers((prev) => ({ ...prev, [q.id]: true }))}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                              qaAnswers[q.id] === true
                                ? 'bg-red-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setQaAnswers((prev) => ({ ...prev, [q.id]: false }))}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                              qaAnswers[q.id] === false
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Community Reviews & Ratings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Community Reviews</h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                User ratings directly impact the website&apos;s trust score.
              </p>

              {/* Submit Review Form */}
              <form onSubmit={handleAddReview} className="mt-4 space-y-3 border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Trust Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewRating(star)}
                        className={`p-1 ${star <= newRating ? 'text-amber-500' : 'text-slate-300'}`}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={`Share your experience with ${result.domain}...`}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-indigo-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Submit Review & Update Score
                </button>
              </form>

              {/* Recent Community Reports */}
              <div className="mt-4 space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{rev.target}</span>
                      <span className="text-[11px] font-semibold text-amber-600">
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(5 - rev.rating)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
                    <span className="mt-1 block text-[10px] text-slate-400">{rev.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Real-Time I4C & Indian Cybercrime Advisories Feed */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-red-600" />
              <h3 className="text-lg font-extrabold text-slate-900">
                Real-Time I4C & Indian Cybercrime Alerts
              </h3>
            </div>
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700">
              Live Threat Feed
            </span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {advisories.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{item.source}</span>
                  </div>
                  <h4 className="mt-2 text-sm font-bold text-slate-900">{item.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.summary}</p>
                </div>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
                >
                  View Official Advisory <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Modals */}
      {showQr && (
        <QrScannerModal
          onScanSuccess={(decoded) => {
            setShowQr(false);
            setInputUrl(decoded);
            runScan(decoded);
          }}
          onClose={() => setShowQr(false)}
        />
      )}

      {result && (
        <WarningModal
          isOpen={showWarningPopup}
          target={result.target}
          score={finalScore}
          riskLevel={finalRiskLevel}
          flags={result.flags}
          lang={lang}
          onLeave={() => {
            setShowWarningPopup(false);
            setResult(null);
            setInputUrl('');
          }}
          onProceed={() => setShowWarningPopup(false)}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading ScamShield...</div>}>
      <ScamShieldApp />
    </Suspense>
  );
}
