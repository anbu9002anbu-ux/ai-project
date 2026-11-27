import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GuardianLogo } from "./components/GuardianLogo";
import type { AnalysisResult, ExamplePreset, FraudSignInfo } from "./types";

const SAFE_REPLY_TEXT =
  "I will not share OTP or click any link. I have reported this.";

const EXAMPLE_PRESETS: ExamplePreset[] = [
  {
    id: "fraud",
    label: "Fraud Example",
    message:
      "Your UPI account will be blocked today. Click link to verify KYC and get 5000 cashback. Share OTP",
    tone: "danger",
  },
  {
    id: "qr-fraud",
    label: "QR Fraud Example",
    message: "Scan this QR to receive 10000 cashback in your GPay",
    tone: "warning",
  },
  {
    id: "safe",
    label: "Safe Example",
    message: "Hi, I sent you 200 for lunch on GPay. Please check.",
    tone: "safe",
  },
];

const SIX_FRAUD_SIGNS: FraudSignInfo[] = [
  {
    number: "01",
    title: "OTP Ask Pannurathu",
    tanglishSummary: "Bank, GPay, PhonePe yaarum OTP, UPI PIN, or CVV kekka maatanga.",
  },
  {
    number: "02",
    title: "Cashback, Prize, Lottery, KYC Update",
    tanglishSummary: "Free prize, lottery win, or urgent KYC update nu vantha athu 100% trap.",
  },
  {
    number: "03",
    title: "Account Blocked / Suspended",
    tanglishSummary: "Innaikke account block aagum nu bayam kaati avasara paduthuvanga.",
  },
  {
    number: "04",
    title: "Link Click Panna Solrathu",
    tanglishSummary: "Unknown link click panna unga details-um kasum thiruduvanga.",
  },
  {
    number: "05",
    title: "QR Scan Panni Kasu Vaanga Solrathu",
    tanglishSummary: "Kasu vaanga QR scan panna thevai illa! QR la kasu pogum, varathu.",
  },
  {
    number: "06",
    title: "Bank Manager Pola Pesurathu",
    tanglishSummary: "Fake-aa Bank Manager, RBI, or Customer Care pola nadichu pesuvanga.",
  },
];

const FOUR_SAFE_STEPS = [
  "OTP Share Pannaathe!",
  "Link Ah Click Pannaathe!",
  "Kasu Vaanga QR Scan Pannaathe! QR la kasu pogum, varathu!",
  "Bank App la Report Pannu!",
];

export default function App() {
  const [message, setMessage] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setError("First oru UPI message, SMS, link, or QR text paste pannunga!");
      textareaRef.current?.focus();
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setCopied(false);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || "Check panna mudiyala. Thirumba try pannunga.");
        setResult(null);
        return;
      }

      setResult(data as AnalysisResult);

      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 100);
    } catch {
      setError("Network error. Internet connection check panni thirumba try pannunga.");
      setResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectExample = (preset: ExamplePreset) => {
    setMessage(preset.message);
    setError(null);
    setResult(null);
    setCopied(false);
    textareaRef.current?.focus();
  };

  const handleClearAndReset = () => {
    setMessage("");
    setResult(null);
    setError(null);
    setCopied(false);
    textareaRef.current?.focus();
  };

  const handleCopySafeReply = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(SAFE_REPLY_TEXT);
      } else {
        const helper = document.createElement("textarea");
        helper.value = SAFE_REPLY_TEXT;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.focus();
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Copy panna mudiyala. Manual-aa select panni copy pannikonga.");
    }
  };

  const scrollToChecker = () => {
    document.getElementById("checker")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => textareaRef.current?.focus(), 200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050907] text-[#F2F6F3]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#183125] bg-[#050907]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] rounded-lg"
          >
            <GuardianLogo className="w-8 h-8 shrink-0" />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F5D061]">
              UPI GUARDIAN AI
            </span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A9BEB2]"
          >
            <a
              href="#checker"
              className="hover:text-[#F5D061] transition-colors whitespace-nowrap shrink-0"
            >
              Message Checker
            </a>
            <a
              href="#fraud-signs"
              className="hover:text-[#F5D061] transition-colors whitespace-nowrap shrink-0"
            >
              6 Fraud Signs
            </a>
            <a
              href="#safe-steps"
              className="hover:text-[#F5D061] transition-colors whitespace-nowrap shrink-0"
            >
              4 Safe Steps
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={scrollToChecker}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#122B20] hover:bg-[#193B2C] border border-[#D4AF37]/40 text-xs sm:text-sm font-semibold text-[#F5D061] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
            >
              Check Message
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Hero Header */}
        <section className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center gap-5 pb-7 border-b border-[#14291F]">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0B1C14] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
            <GuardianLogo className="w-12 h-12 sm:w-14 sm:h-14" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm font-medium text-[#A9BEB2]">
              UPI GUARDIAN AI <span aria-hidden="true">·</span> Your Money Bodyguard
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5D061] text-balance leading-tight">
              Kasu Anuppurathukku Munnadi, Oru Nimisham Check Pannu!
            </h1>
            <p className="text-sm sm:text-base text-[#C2D4CA] max-w-2xl leading-relaxed">
              Students, parents &amp; family safety shield. Paste any SMS, WhatsApp forward, payment
              link, or QR request to spot scams in simple Tamil Tanglish.
            </p>
          </div>
        </section>

        {/* Responsive 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Checker + Result + 4-Step Solution */}
          <div id="checker" className="lg:col-span-7 space-y-6">
            {/* Input Panel */}
            <section className="rounded-2xl bg-[#0B1712] border border-[#1B382A] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <label
                  htmlFor="upi-message-input"
                  className="text-sm sm:text-base font-semibold text-[#F2F6F3]"
                >
                  Message / Link / QR Text Paste Pannunga
                </label>

                {message.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAndReset}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium text-[#A9BEB2] hover:text-[#F5D061] hover:bg-[#12261D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear
                  </button>
                )}
              </div>

              <textarea
                id="upi-message-input"
                ref={textareaRef}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                rows={5}
                placeholder="Paste any UPI message, SMS, WhatsApp message, link, or QR request here... (e.g., Your UPI account will be blocked today...)"
                className="w-full min-h-[152px] rounded-xl bg-[#050A07] border border-[#234736] focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 px-4 py-3.5 text-base text-[#F2F6F3] placeholder:text-[#667D71] leading-relaxed resize-y transition-colors"
              />

              {/* Big Primary CTA */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full min-h-[54px] px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E5BF4A] via-[#D4AF37] to-[#C29724] hover:from-[#F2CE5B] hover:to-[#D4AF37] active:scale-[0.99] disabled:opacity-65 disabled:cursor-not-allowed text-[#050907] font-display font-extrabold text-base sm:text-lg tracking-tight flex items-center justify-center gap-2.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D061]"
                >
                  {isAnalyzing ? (
                    <>
                      <span
                        className="w-5 h-5 border-2 border-[#050907]/30 border-t-[#050907] rounded-full animate-spin"
                        aria-hidden="true"
                      />
                      <span>Checking Message...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>CHECK NOW - Fraud Ah?</span>
                    </>
                  )}
                </button>
              </div>

              {/* 3 Example Buttons */}
              <div className="mt-5 pt-4 border-t border-[#162E22]">
                <p className="text-xs font-medium text-[#92AAA0] mb-2.5">
                  Test Examples (Click to fill &amp; test):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {EXAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectExample(preset)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        preset.tone === "danger"
                          ? "bg-[#1A0D0F] hover:bg-[#271216] border-[#7F1D1D]/70 text-[#FCA5A5]"
                          : preset.tone === "warning"
                            ? "bg-[#191408] hover:bg-[#261E0B] border-[#B45309]/70 text-[#FCD34D]"
                            : "bg-[#091E15] hover:bg-[#0E2C1F] border-[#059669]/60 text-[#6EE7B7]"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#240B0E] border border-[#EF4444]/60 p-4 sm:p-5 flex items-start gap-3"
              >
                <AlertTriangle
                  className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-base font-medium text-[#FECACA]">{error}</p>
              </div>
            )}

            {/* Result & Solution Section */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  ref={resultSectionRef}
                  key={result.isFraud ? "fraud-result" : "safe-result"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* RED BOX OR GREEN BOX */}
                  {result.isFraud ? (
                    <section
                      aria-live="polite"
                      className="rounded-2xl bg-[#22090C] border-2 border-[#EF4444] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-[#450A0A] border border-[#EF4444]/60 flex items-center justify-center shrink-0">
                            <ShieldAlert
                              className="w-6 h-6 text-[#FCA5A5]"
                              aria-hidden="true"
                            />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#FCA5A5]">
                              AI Verdict · High Risk
                            </p>
                            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#FFFFFF] tracking-tight">
                              DANGER{" "}
                              <span className="font-mono-tabular text-[#FCA5A5]">
                                {result.riskScore}/100
                              </span>{" "}
                              FRAUD ALERT!
                            </h2>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#340D12] border border-[#EF4444]/40 p-4 space-y-2">
                        <p className="text-xs font-semibold text-[#FECACA]">
                          Reason (Simple Tanglish):
                        </p>
                        <p className="text-base sm:text-lg font-bold text-[#FFFFFF] leading-snug">
                          {result.reasonTanglish}
                        </p>
                        {result.detailsTanglish && (
                          <p className="text-sm text-[#FECACA]/90 leading-relaxed">
                            {result.detailsTanglish}
                          </p>
                        )}
                      </div>

                      {result.fraudTypes.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-[#FCA5A5]">
                            Detected Fraud Type:
                          </p>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {result.fraudTypes.map((type) => (
                              <li
                                key={type}
                                className="rounded-lg bg-[#340D12] border border-[#F87171]/35 px-3 py-2 text-xs sm:text-sm font-semibold text-[#FEE2E2] flex items-center gap-2"
                              >
                                <AlertTriangle
                                  className="w-4 h-4 text-[#F87171] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{type}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </section>
                  ) : (
                    <section
                      aria-live="polite"
                      className="rounded-2xl bg-[#072217] border-2 border-[#10B981] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#064E3B] border border-[#34D399]/50 flex items-center justify-center shrink-0">
                          <ShieldCheck
                            className="w-6 h-6 text-[#6EE7B7]"
                            aria-hidden="true"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#A7F3D0]">
                            AI Verdict · Low Risk
                          </p>
                          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#FFFFFF] tracking-tight">
                            SAFE{" "}
                            <span className="font-mono-tabular text-[#6EE7B7]">
                              {result.riskScore}/100
                            </span>{" "}
                            - Safe to proceed.
                          </h2>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0A2F20] border border-[#10B981]/35 p-4 space-y-2">
                        <p className="text-base sm:text-lg font-bold text-[#ECFDF5] leading-snug">
                          {result.reasonTanglish}
                        </p>
                        {result.detailsTanglish && (
                          <p className="text-sm text-[#A7F3D0] leading-relaxed">
                            {result.detailsTanglish}
                          </p>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Solution Section - After Result */}
                  <section
                    id="safe-steps"
                    className="rounded-2xl bg-[#0B1712] border border-[#D4AF37]/45 p-5 sm:p-6 space-y-5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#D4AF37]">
                        Action Guide · Protect Your Account
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5D061] mt-0.5">
                        ENNA PANNANUM? - 4 Steps
                      </h3>
                    </div>

                    <ol className="space-y-2.5">
                      {FOUR_SAFE_STEPS.map((step, index) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 rounded-xl bg-[#060D0A] border border-[#193528] px-4 py-3"
                        >
                          <span className="font-mono-tabular text-sm font-bold text-[#D4AF37] shrink-0 mt-0.5">
                            {index + 1}.
                          </span>
                          <span className="text-sm sm:text-base font-semibold text-[#F2F6F3] leading-snug">
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>

                    {/* 2 Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleCopySafeReply}
                        className="min-h-[48px] px-4 py-3 rounded-xl bg-[#132E22] hover:bg-[#193D2D] border border-[#D4AF37]/50 text-sm font-bold text-[#F5D061] flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-[#6EE7B7] shrink-0" aria-hidden="true" />
                            <span className="text-[#6EE7B7]">Copied Safe Reply!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Copy Safe Reply</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleClearAndReset}
                        className="min-h-[48px] px-4 py-3 rounded-xl bg-[#070E0B] hover:bg-[#102019] border border-[#244837] text-sm font-bold text-[#E2ECE6] flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Check Another Message</span>
                      </button>
                    </div>
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: 6 Fraud Signs + 4 Safe Steps Reference */}
          <aside className="lg:col-span-5 space-y-6">
            <section
              id="fraud-signs"
              className="rounded-2xl bg-[#0B1712] border border-[#1B382A] p-5 sm:p-6 space-y-4"
            >
              <div>
                <p className="text-xs font-medium text-[#92AAA0]">
                  Red Flag Radar <span aria-hidden="true">·</span> 6 Scam Traps
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F5D061] mt-0.5">
                  6 Fraud Signs We Check
                </h2>
              </div>

              <ul className="divide-y divide-[#162E22]">
                {SIX_FRAUD_SIGNS.map((sign) => (
                  <li key={sign.number} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3">
                      <span className="font-mono-tabular text-xs font-bold text-[#D4AF37] pt-1 shrink-0">
                        {sign.number}.
                      </span>
                      <div className="space-y-0.5">
                        <h3 className="text-sm font-bold text-[#F2F6F3] leading-snug">
                          {sign.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#A9BEB2] leading-relaxed">
                          {sign.tanglishSummary}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Quick 4-Step Guide (always visible in sidebar when no result yet) */}
            {!result && (
              <section
                id="safe-steps"
                className="rounded-2xl bg-[#08120E] border border-[#D4AF37]/30 p-5 sm:p-6 space-y-3.5"
              >
                <div>
                  <p className="text-xs font-medium text-[#D4AF37]">
                    Golden Rules <span aria-hidden="true">·</span> Always Remember
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#F2F6F3] mt-0.5">
                    ENNA PANNANUM? - 4 Steps
                  </h2>
                </div>
                <ol className="space-y-2">
                  {FOUR_SAFE_STEPS.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-sm text-[#C2D4CA] leading-snug"
                    >
                      <span className="font-mono-tabular text-xs font-bold text-[#D4AF37] pt-0.5 shrink-0">
                        {index + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#152B20] bg-[#040806] py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <GuardianLogo className="w-5 h-5 shrink-0" />
            <span className="text-sm font-semibold text-[#F5D061]">
              UPI GUARDIAN AI
            </span>
          </div>
          <p className="text-sm font-medium text-[#A9BEB2]">
            Made to Protect Your Money
          </p>
        </div>
      </footer>
    </div>
  );
}
