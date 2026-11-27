import React from 'react';
import {AlertTriangle, CheckCircle2, PhoneCall, Shield} from 'lucide-react';
import type {ScanResult} from '../utils/blackmailDetector';
import {PoliceShieldEmblem} from './PoliceShieldEmblem';

interface VerdictCardProps {
  result: ScanResult | null;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({result}) => {
  if (!result) {
    return (
      <section
        aria-label="Scan verdict standby"
        className="flex h-full flex-col justify-between rounded-xl border border-slate-700/60 bg-[#0d1b35] p-6 sm:p-8"
      >
        <div>
          <div className="h-1 w-full rounded-full bg-gradient-to-r from-blue-600 via-slate-400 to-red-600 mb-6" />
          <div className="flex flex-col items-center text-center py-6">
            <PoliceShieldEmblem variant="standby" size="lg" />
            <p className="mt-5 text-xs font-medium tracking-wider text-slate-400 uppercase">
              Police Shield Scanner
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-wide text-slate-100">
              Awaiting Chat Inspection
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              Paste a suspicious message on the left or load one of the sample chats, then click{' '}
              <span className="font-semibold text-white">CHECK</span> to verify risk.
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-700/60 pt-4 text-xs text-slate-400 flex items-center justify-between gap-4">
          <span className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-400 shrink-0" />
            <span>Local browser check</span>
          </span>
          <span className="font-mono tabular-nums text-slate-400">0 / 100</span>
        </div>
      </section>
    );
  }

  if (result.status === 'DANGER') {
    return (
      <section
        aria-live="polite"
        aria-label="Danger Blackmail Verdict"
        className="flex h-full flex-col justify-between rounded-xl border-2 border-red-500 bg-gradient-to-b from-[#3d0a10] via-[#2a070c] to-[#1a0509] p-6 sm:p-8 shadow-lg shadow-red-950/50 transition-all duration-200"
      >
        <div>
          <div className="flex items-center justify-between gap-4 border-b border-red-400/30 pb-4">
            <div className="flex items-center gap-2 text-red-200">
              <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
              <span className="text-xs font-semibold tracking-wider uppercase">
                Threat Alert
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-red-200/80">
              Checked {result.checkedAt}
            </span>
          </div>

          <div className="mt-6 flex flex-col items-center text-center">
            <PoliceShieldEmblem variant="danger" size="lg" />

            <p className="mt-5 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
              Score {result.score}/100
            </p>

            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-wide text-red-400">
              {result.label}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-red-100">
              {result.summary}
            </p>
          </div>

          <div className="mt-6 border-t border-red-400/25 pt-4">
            <h3 className="text-xs font-semibold tracking-wider text-red-200 uppercase">
              Flagged Trigger Phrases ({result.matchedSignals.length})
            </h3>
            <ul className="mt-3 divide-y divide-red-400/20">
              {result.matchedSignals.map((signal, index) => (
                <li
                  key={`${signal.phrase}-${index}`}
                  className="flex items-center justify-between gap-4 py-2 text-sm"
                >
                  <span className="font-mono font-semibold text-white">
                    &ldquo;{signal.phrase}&rdquo;
                  </span>
                  <span className="text-xs text-red-200 shrink-0">
                    {signal.category}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-red-400/25 pt-4 flex items-start gap-3 text-xs leading-relaxed text-red-100">
          <PhoneCall className="h-4 w-4 text-red-300 shrink-0 mt-0.5" />
          <p>
            Do not pay or negotiate. Save uncropped screenshots and report immediately to Cyber
            Crime Helpline <span className="font-mono font-bold text-white">1930</span>.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-live="polite"
      aria-label="Safe Chat Verdict"
      className="flex h-full flex-col justify-between rounded-xl border-2 border-emerald-500 bg-gradient-to-b from-[#073624] via-[#05291b] to-[#041d13] p-6 sm:p-8 shadow-lg shadow-emerald-950/40 transition-all duration-200"
    >
      <div>
        <div className="flex items-center justify-between gap-4 border-b border-emerald-400/30 pb-4">
          <div className="flex items-center gap-2 text-emerald-200">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold tracking-wider uppercase">
              Clearance Verified
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-emerald-200/80">
            Checked {result.checkedAt}
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center text-center">
          <PoliceShieldEmblem variant="safe" size="lg" />

          <p className="mt-5 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
            Score {result.score}/100
          </p>

          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tracking-wide text-emerald-400">
            {result.label}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-emerald-100">
            {result.summary}
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-emerald-400/25 pt-4 flex items-center justify-between gap-4 text-xs text-emerald-100">
        <span>Status: Normal Conversation</span>
        <span className="font-mono tabular-nums text-emerald-300">0 Threats Found</span>
      </div>
    </section>
  );
};
