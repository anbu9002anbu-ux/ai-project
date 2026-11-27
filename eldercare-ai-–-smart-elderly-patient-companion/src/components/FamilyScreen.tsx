import {
  AlertTriangle,
  Check,
  Copy,
  FileText,
  HeartHandshake,
  Home,
  Phone,
  Send,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { FamilyUpdate, Medicine, PatientProfile, VitalRecord } from '../types.ts';

interface FamilyScreenProps {
  profile: PatientProfile;
  medicines: Medicine[];
  vitals: VitalRecord[];
  familyUpdates: FamilyUpdate[];
  showEnglish: boolean;
  onGoHome: () => void;
  onSendCheckin: () => Promise<void>;
  onTriggerSos: () => Promise<void>;
  onSpeakText: (text: string) => void;
}

interface FamilySummaryReport {
  summaryTa: string;
  summaryEn: string;
  nextActionTa: string;
}

export function FamilyScreen({
  profile,
  medicines,
  vitals,
  familyUpdates,
  showEnglish,
  onGoHome,
  onSendCheckin,
  onTriggerSos,
  onSpeakText,
}: FamilyScreenProps) {
  const [avatarError, setAvatarError] = useState(false);
  const [sendingCheckin, setSendingCheckin] = useState(false);
  const [report, setReport] = useState<FamilySummaryReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState('');
  const [copied, setCopied] = useState(false);

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const missedCount = medicines.filter((m) => m.status === 'missed').length;
  const latestVital = vitals[vitals.length - 1];

  const handleCheckin = async () => {
    setSendingCheckin(true);
    try {
      await onSendCheckin();
    } finally {
      setSendingCheckin(false);
    }
  };

  const handleGenerateReport = async () => {
    setLoadingReport(true);
    setReportError('');
    try {
      const res = await fetch('/api/ai/family-summary', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'அறிக்கை உருவாக்க முடியவில்லை.');
      }
      setReport(data as FamilySummaryReport);
      onSpeakText(`${data.summaryTa} ${data.nextActionTa}`);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'அறிக்கை உருவாக்க முடியவில்லை.');
    } finally {
      setLoadingReport(false);
    }
  };

  const handleCopyReport = async () => {
    if (!report) return;
    const text = `ElderCare AI · ${profile.nameEn}\n\n${report.summaryTa}\n\n${report.summaryEn}\n\n${report.nextActionTa}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback not critical
    }
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString('ta-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="space-y-8">
      {/* Prominent Home Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[64px] px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xl font-extrabold inline-flex items-center gap-3 transition-colors cursor-pointer"
        >
          <Home className="w-7 h-7" />
          <span>முகப்பு {showEnglish ? '(Home)' : ''}</span>
        </button>

        <button
          type="button"
          onClick={handleGenerateReport}
          disabled={loadingReport}
          className="min-h-[64px] px-6 py-3 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white text-lg font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <FileText className="w-6 h-6" />
          <span>{loadingReport ? 'தயாராகிறது...' : 'குடும்ப அறிக்கை உருவாக்கு'}</span>
        </button>
      </div>

      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          குடும்பத் தகவல் & பராமரிப்பு
        </h1>
        {showEnglish && (
          <p className="text-lg font-semibold text-slate-600 mt-1">
            Family Caregiver Updates & Check-in Portal
          </p>
        )}
      </div>

      {/* Caregiver Contact & 1-Tap Actions */}
      <section className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {!avatarError ? (
              <img
                src="/src/assets/images/avatar_family_member_1795720881380.jpg"
                alt={profile.caregiverNameEn}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-emerald-700 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-emerald-100 border-2 border-emerald-700 flex items-center justify-center text-3xl font-extrabold text-emerald-900 shrink-0">
                பி
              </div>
            )}
            <div className="space-y-1">
              <p className="text-base font-bold text-emerald-800">
                முதன்மை குடும்பப் பராமரிப்பாளர்
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {profile.caregiverNameTa}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-lg font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Phone className="w-5 h-5" />
                  {profile.caregiverPhone}
                </span>
                <span aria-hidden="true">·</span>
                <span>மருத்துவர்: {profile.doctorNameTa}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-lg font-bold text-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-600">இன்றைய மாத்திரை</p>
              <p className="text-2xl font-extrabold text-emerald-800 font-mono tabular-nums">
                {takenCount}/{medicines.length} எடுத்தது · {missedCount} தவறியது
              </p>
            </div>
            {latestVital && (
              <div className="pl-4 border-l-2 border-slate-200">
                <p className="text-sm font-semibold text-slate-600">கடைசி அளவு</p>
                <p className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {latestVital.systolic}/{latestVital.diastolic} · {latestVital.sugarLevel}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={handleCheckin}
            disabled={sendingCheckin}
            className="min-h-[80px] px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xl font-extrabold flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Send className="w-7 h-7" />
            <span>
              {sendingCheckin
                ? 'அனுப்புகிறது...'
                : 'நான் நலமாக இருக்கிறேன் – தகவல் அனுப்பு'}
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerSos}
            className="min-h-[80px] px-6 py-4 rounded-2xl bg-rose-700 hover:bg-rose-800 text-white text-xl font-extrabold flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-7 h-7" />
            <span>அவசர உதவி தேவை (SOS Alert)</span>
          </button>
        </div>
      </section>

      {/* AI Family Report */}
      {(report || reportError) && (
        <section className="bg-teal-50 border-2 border-teal-700 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-extrabold text-teal-950">
              குடும்பப் பராமரிப்பு சுருக்க அறிக்கை
            </h2>
            {report && (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSpeakText(`${report.summaryTa} ${report.nextActionTa}`)}
                  className="min-h-[52px] px-4 py-2 rounded-xl bg-white border-2 border-teal-700 text-teal-950 text-base font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>கேளுங்கள்</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="min-h-[52px] px-4 py-2 rounded-xl bg-teal-800 text-white text-base font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  <span>{copied ? 'நகலெடுக்கப்பட்டது' : 'நகலெடு (Copy)'}</span>
                </button>
              </div>
            )}
          </div>

          {reportError ? (
            <p className="text-lg font-bold text-rose-700">{reportError}</p>
          ) : report ? (
            <div className="space-y-3">
              <p className="text-xl font-bold text-slate-900 leading-relaxed">
                {report.summaryTa}
              </p>
              <p className="text-lg font-semibold text-teal-900">
                அடுத்த செயல்: {report.nextActionTa}
              </p>
              <p className="text-base font-medium text-slate-700 border-t border-teal-200 pt-3">
                English Summary: {report.summaryEn}
              </p>
            </div>
          ) : null}
        </section>
      )}

      {/* Chronological Activity Log */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <HeartHandshake className="w-7 h-7 text-teal-800" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            சமீபத்திய குடும்பத் தகவல்கள்
          </h2>
        </div>

        <div className="bg-white border-2 border-slate-200 rounded-3xl divide-y-2 divide-slate-100">
          {familyUpdates.map((item) => (
            <div
              key={item.id}
              className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                item.urgent ? 'bg-rose-50' : ''
              }`}
            >
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-600">
                  {formatTime(item.timestamp)}
                  {item.urgent && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="text-rose-800 font-extrabold">அவசர கவனம் தேவை</span>
                    </>
                  )}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {item.titleTa}
                </h3>
                <p className="text-lg font-semibold text-slate-700">{item.detailTa}</p>
                {showEnglish && (
                  <p className="text-sm font-medium text-slate-500">
                    {item.titleEn} · {item.detailEn}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSpeakText(`${item.titleTa}. ${item.detailTa}`)}
                className="min-h-[52px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-900 text-base font-bold inline-flex items-center gap-2 self-start sm:self-center cursor-pointer shrink-0"
              >
                <Volume2 className="w-5 h-5" />
                <span>கேளுங்கள்</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
