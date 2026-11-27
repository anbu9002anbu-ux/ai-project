import React, {useRef, useState} from 'react';
import {Eraser, ShieldAlert, ShieldCheck, Search} from 'lucide-react';
import {PoliceShieldEmblem} from './components/PoliceShieldEmblem';
import {VerdictCard} from './components/VerdictCard';
import {
  analyzeChatMessage,
  SAMPLE_BLACKMAIL_CHAT,
  SAMPLE_NORMAL_CHAT,
  type ScanResult,
} from './utils/blackmailDetector';

const SIGNAL_EXAMPLES = [
  {
    title: 'Media Leak Threats',
    keywords: 'photo poduven, video poduven, leak pannuven',
    description:
      'Detects direct threats to publish, forward, or leak private photos and videos.',
    sample:
      'Un photo ellam enkitta iruku, naan solra mathiri kekkalana photo poduven.',
  },
  {
    title: 'Financial Extortion',
    keywords: 'panam kudu, money kudu, transfer ultimatum',
    description:
      'Flags ransom demands requesting immediate cash, UPI, or bank transfers under coercion.',
    sample:
      'Urgent ah 15,000 panam kudu, illana un number ellarkum anupiduven.',
  },
  {
    title: 'Viral & Public Shaming',
    keywords: 'viral aakiduven, family kitta anupuven',
    description:
      'Catches intimidation aimed at damaging reputation across social media or family groups.',
    sample:
      'Iniku evening kulla reply pannalana ella group layum viral aakiduven.',
  },
];

const RESPONSE_STEPS = [
  {
    step: '01. Do Not Pay',
    detail:
      'Never transfer money or comply with ransom demands. Paying rarely stops extortion and often triggers further demands.',
  },
  {
    step: '02. Preserve Evidence',
    detail:
      'Take uncropped screenshots showing the sender profile, phone number, timestamps, and complete chat messages.',
  },
  {
    step: '03. Report to 1930',
    detail:
      'Block the sender after saving proof and file an immediate complaint via Cyber Crime Helpline 1930 or cybercrime.gov.in.',
  },
];

export default function App() {
  const [chatText, setChatText] = useState<string>('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCheck = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    const trimmed = chatText.trim();
    if (!trimmed) {
      setValidationError(
        'Paste a chat message or load a sample chat before clicking CHECK.'
      );
      setResult(null);
      textareaRef.current?.focus();
      return;
    }

    setValidationError('');
    setResult(analyzeChatMessage(trimmed));
  };

  const handleLoadSample = (sample: string) => {
    setChatText(sample);
    setValidationError('');
    setResult(analyzeChatMessage(sample));
  };

  const handleClear = () => {
    setChatText('');
    setResult(null);
    setValidationError('');
    textareaRef.current?.focus();
  };

  const handleResetNav = () => {
    handleClear();
    document.getElementById('scanner')?.scrollIntoView({behavior: 'smooth'});
  };

  const charCount = chatText.length;
  const wordCount = chatText.trim() ? chatText.trim().split(/\s+/).length : 0;

  return (
    <div className="min-h-screen flex flex-col text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070e1d]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          <a
            href="#scanner"
            className="font-display text-2xl font-extrabold tracking-wider text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          >
            BLACKMAIL SHIELD
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#scanner"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Scanner
            </a>
            <a
              href="#signals"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Threat Signals
            </a>
            <a
              href="#response"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Emergency Help
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetNav}
              className="rounded-lg border border-blue-500/40 bg-blue-950/60 px-4 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900/70 hover:border-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Reset Scan
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Police Shield Hero & Primary Scanner Workspace */}
        <section id="scanner" className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-12 sm:pt-10 sm:pb-16">
          {/* Police Shield Crest Header */}
          <div className="relative overflow-hidden rounded-xl border border-blue-900/60 bg-gradient-to-r from-[#0b1832] via-[#102347] to-[#230b16] p-6 sm:p-8 mb-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-blue-400 to-red-600" />
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <PoliceShieldEmblem
                variant={
                  result?.status === 'DANGER'
                    ? 'danger'
                    : result?.status === 'SAFE'
                    ? 'safe'
                    : 'standby'
                }
                size="md"
              />
              <div className="text-center sm:text-left">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-wide text-white text-balance">
                  BLACKMAIL SHIELD
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                  Paste any suspicious chat below to scan instantly for extortion, ransom
                  demands, and non-consensual photo or viral threats.
                </p>
              </div>
            </div>
          </div>

          {/* 2-Column Equal-Height Scanner Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Column: Chat Input Console */}
            <form
              onSubmit={handleCheck}
              className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-blue-900/60 bg-[#0d1b35] p-6 sm:p-8"
            >
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                  <div>
                    <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                      Chat Message Inspector
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Load a sample chat or paste your conversation text below
                    </p>
                  </div>

                  {/* Sample Chat Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleLoadSample(SAMPLE_BLACKMAIL_CHAT)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/60 bg-red-950/70 px-3.5 py-2 text-xs font-semibold text-red-100 hover:bg-red-900/80 hover:border-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-red-400 shrink-0" />
                      <span>Blackmail Chat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLoadSample(SAMPLE_NORMAL_CHAT)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/50 bg-blue-950/70 px-3.5 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900/80 hover:border-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Normal Chat</span>
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="chat-input"
                    className="block text-sm font-medium text-slate-200 mb-2"
                  >
                    Paste chat text
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="chat-input"
                    rows={8}
                    value={chatText}
                    onChange={(e) => {
                      setChatText(e.target.value);
                      if (validationError) {
                        setValidationError('');
                      }
                    }}
                    placeholder="Paste the chat here... e.g. 'panam kudu illana photo poduven, viral aakiduven'"
                    className="w-full rounded-lg border border-slate-700 bg-[#070f21] px-4 py-3.5 text-sm sm:text-base leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/35 resize-y min-h-[210px]"
                  />
                  {validationError && (
                    <p role="alert" className="mt-2 text-xs font-medium text-red-400">
                      {validationError}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
                  <span>{charCount} chars</span>
                  <span aria-hidden="true">·</span>
                  <span>{wordCount} words</span>
                  {chatText.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex items-center gap-1 font-sans text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                        <span>Clear</span>
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-8 py-3 text-base font-display font-bold tracking-wider text-white shadow-md shadow-red-950/60 hover:bg-red-500 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1b35]"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span>CHECK</span>
                </button>
              </div>
            </form>

            {/* Right Column: Police Shield Verdict Card */}
            <div className="lg:col-span-5">
              <VerdictCard result={result} />
            </div>
          </div>
        </section>

        {/* Threat Signals Reference Section */}
        <section
          id="signals"
          className="border-t border-slate-800/80 bg-[#091327]/70 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white">
                Extortion Patterns Monitored
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                BLACKMAIL SHIELD screens messages for common Tamil, Tanglish, and English
                extortion phrases used in online harassment and sextortion attempts.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 border-y border-slate-800">
              {SIGNAL_EXAMPLES.map((item) => (
                <div
                  key={item.title}
                  className="py-6 md:py-8 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 font-mono text-xs text-red-400">
                      {item.keywords}
                    </p>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        handleLoadSample(item.sample);
                        document
                          .getElementById('scanner')
                          ?.scrollIntoView({behavior: 'smooth'});
                      }}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300 underline underline-offset-4 cursor-pointer"
                    >
                      Test this pattern
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Emergency Response Guide */}
        <section id="response" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white">
              Immediate Response Protocol
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
              {RESPONSE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="border-t border-blue-900/70 pt-5"
                >
                  <h3 className="text-base font-semibold text-white">
                    {item.step}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#060c1a] py-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-400">
          <span className="font-display text-sm font-bold tracking-wider text-slate-200">
            BLACKMAIL SHIELD
          </span>
          <span>
            All chat checks run locally in your browser. No messages are stored or uploaded.
          </span>
        </div>
      </footer>
    </div>
  );
}
