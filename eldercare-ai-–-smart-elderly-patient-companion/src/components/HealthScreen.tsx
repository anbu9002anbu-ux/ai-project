import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Home,
  Minus,
  Plus,
  Thermometer,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { HealthExplanationResponse, VitalRecord } from '../types.ts';
import { HealthCharts } from './HealthCharts.tsx';

interface HealthScreenProps {
  vitals: VitalRecord[];
  showEnglish: boolean;
  explanation: HealthExplanationResponse | null;
  explaining: boolean;
  explainError: string;
  onGoHome: () => void;
  onSaveVital: (vital: Omit<VitalRecord, 'id' | 'recordedAt'>) => Promise<void>;
  onExplainLatest: (vital?: VitalRecord) => Promise<void>;
  onSpeakText: (text: string) => void;
}

export function HealthScreen({
  vitals,
  showEnglish,
  explanation,
  explaining,
  explainError,
  onGoHome,
  onSaveVital,
  onExplainLatest,
  onSpeakText,
}: HealthScreenProps) {
  const [systolic, setSystolic] = useState(125);
  const [diastolic, setDiastolic] = useState(80);
  const [sugarLevel, setSugarLevel] = useState(130);
  const [sugarTiming, setSugarTiming] = useState<'fasting' | 'after_meal'>('after_meal');
  const [temperature, setTemperature] = useState(98.4);
  const [pulse, setPulse] = useState(74);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [rangeView, setRangeView] = useState<'daily' | 'weekly'>('weekly');

  const todayKey = new Date().toDateString();
  const filteredVitals =
    rangeView === 'daily'
      ? vitals.filter((v) => new Date(v.recordedAt).toDateString() === todayKey)
      : vitals.slice(-7);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await onSaveVital({
        systolic,
        diastolic,
        sugarLevel,
        sugarTiming,
        temperature: Number(temperature.toFixed(1)),
        pulse,
        note: note.trim() || undefined,
      });
      setNote('');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'பதிவு செய்ய முடியவில்லை.');
    } finally {
      setSaving(false);
    }
  };

  const formatRecordTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('ta-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Home Button */}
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
          onClick={() => onExplainLatest()}
          disabled={explaining || vitals.length === 0}
          className="min-h-[64px] px-6 py-3 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white text-lg font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <Volume2 className="w-6 h-6" />
          <span>{explaining ? 'விளக்கம் தயாராகிறது...' : 'தமிழில் விளக்கம் கேளுங்கள்'}</span>
        </button>
      </div>

      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          உடல் நலப் பதிவு & விளக்கம்
        </h1>
        {showEnglish && (
          <p className="text-lg font-semibold text-slate-600 mt-1">
            Blood Pressure, Sugar & Temperature Tracker
          </p>
        )}
      </div>

      {/* AI Simple Tamil Explanation Card */}
      <section className="bg-white border-3 border-teal-700 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {explanation?.statusLevel === 'urgent' ? (
              <AlertCircle className="w-9 h-9 text-rose-700 shrink-0" />
            ) : explanation?.statusLevel === 'attention' ? (
              <AlertCircle className="w-9 h-9 text-amber-700 shrink-0" />
            ) : (
              <CheckCircle2 className="w-9 h-9 text-emerald-700 shrink-0" />
            )}
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {explanation ? explanation.headlineTa : 'உடல் நலத் தகவல் (எளிய தமிழில்)'}
              </h2>
              {showEnglish && (
                <p className="text-sm font-semibold text-slate-600">
                  Simple Tamil Health Summary
                </p>
              )}
            </div>
          </div>

          {explanation && (
            <button
              type="button"
              onClick={() =>
                onSpeakText(
                  `${explanation.headlineTa}. ${explanation.explanationTa} ${explanation.adviceTa}`
                )
              }
              className="min-h-[60px] px-6 py-3 rounded-2xl bg-teal-100 hover:bg-teal-200 border-2 border-teal-700 text-teal-950 text-lg font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Volume2 className="w-6 h-6" />
              <span>சத்தமாகக் கேளுங்கள்</span>
            </button>
          )}
        </div>

        {explaining && (
          <p className="text-xl font-bold text-teal-800">
            உங்கள் உடல் நல அளவுகளை எளிய தமிழில் தயாரிக்கிறேன்...
          </p>
        )}

        {explainError && (
          <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 text-lg font-bold text-rose-900">
            {explainError}
          </div>
        )}

        {!explaining && !explainError && explanation && (
          <div className="space-y-3">
            <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
              {explanation.explanationTa}
            </p>
            <p className="text-lg sm:text-xl font-semibold text-teal-900 bg-teal-50 border border-teal-200 rounded-2xl p-4">
              {explanation.adviceTa}
            </p>
            {showEnglish && (
              <p className="text-base font-medium text-slate-600 pt-1">
                Family Note: {explanation.summaryEn}
              </p>
            )}
          </div>
        )}

        {!explaining && !explainError && !explanation && (
          <p className="text-lg font-semibold text-slate-700">
            புதிய அளவை சேமித்தாலோ அல்லது மேலே உள்ள “தமிழில் விளக்கம் கேளுங்கள்” பொத்தானை அழுத்தினாலோ உங்கள் BP மற்றும் சர்க்கரை அளவுகளை எளிய தமிழில் விளக்குவேன்.
          </p>
        )}
      </section>

      {/* Big Friendly Measurement Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border-2 border-slate-300 rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          புதிய அளவு பதிவு செய்யுங்கள்
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Blood Pressure */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <HeartPulse className="w-7 h-7 text-teal-800" />
              <span>ரத்த அழுத்தம் (BP)</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">
                  மேல் (Systolic)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease systolic BP"
                    onClick={() => setSystolic((v) => Math.max(70, v - 2))}
                    className="w-12 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <Minus className="w-6 h-6" />
                  </button>
                  <input
                    type="number"
                    value={systolic}
                    onChange={(e) => setSystolic(Number(e.target.value) || 0)}
                    className="w-full min-h-[56px] text-center text-2xl font-mono font-extrabold text-slate-900 bg-white border-2 border-slate-300 rounded-xl tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="Increase systolic BP"
                    onClick={() => setSystolic((v) => Math.min(240, v + 2))}
                    className="w-12 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-base font-bold text-slate-700 mb-2">
                  கீழ் (Diastolic)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease diastolic BP"
                    onClick={() => setDiastolic((v) => Math.max(40, v - 2))}
                    className="w-12 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <Minus className="w-6 h-6" />
                  </button>
                  <input
                    type="number"
                    value={diastolic}
                    onChange={(e) => setDiastolic(Number(e.target.value) || 0)}
                    className="w-full min-h-[56px] text-center text-2xl font-mono font-extrabold text-slate-900 bg-white border-2 border-slate-300 rounded-xl tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="Increase diastolic BP"
                    onClick={() => setDiastolic((v) => Math.min(140, v + 2))}
                    className="w-12 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Blood Sugar */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Droplets className="w-7 h-7 text-sky-800" />
              <span>சர்க்கரை அளவு (Blood Sugar mg/dL)</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease blood sugar"
                onClick={() => setSugarLevel((v) => Math.max(40, v - 5))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Minus className="w-6 h-6" />
              </button>
              <input
                type="number"
                value={sugarLevel}
                onChange={(e) => setSugarLevel(Number(e.target.value) || 0)}
                className="w-full min-h-[56px] text-center text-2xl font-mono font-extrabold text-slate-900 bg-white border-2 border-slate-300 rounded-xl tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase blood sugar"
                onClick={() => setSugarLevel((v) => Math.min(450, v + 5))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSugarTiming('fasting')}
                className={`min-h-[52px] px-4 py-2 rounded-xl text-base font-extrabold border-2 transition-colors cursor-pointer ${
                  sugarTiming === 'fasting'
                    ? 'bg-teal-800 border-teal-900 text-white'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                வெறும் வயிறு (Fasting)
              </button>
              <button
                type="button"
                onClick={() => setSugarTiming('after_meal')}
                className={`min-h-[52px] px-4 py-2 rounded-xl text-base font-extrabold border-2 transition-colors cursor-pointer ${
                  sugarTiming === 'after_meal'
                    ? 'bg-teal-800 border-teal-900 text-white'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                சாப்பிட்ட பின்
              </button>
            </div>
          </div>

          {/* Body Temperature */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Thermometer className="w-7 h-7 text-amber-700" />
              <span>உடல் சூடு (°F Temperature)</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease temperature"
                onClick={() => setTemperature((v) => Math.max(95, Number((v - 0.2).toFixed(1))))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Minus className="w-6 h-6" />
              </button>
              <input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value) || 98.4)}
                className="w-full min-h-[56px] text-center text-2xl font-mono font-extrabold text-slate-900 bg-white border-2 border-slate-300 rounded-xl tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase temperature"
                onClick={() => setTemperature((v) => Math.min(106, Number((v + 0.2).toFixed(1))))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Pulse & Note */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
              <Activity className="w-7 h-7 text-emerald-800" />
              <span>நாடித்துடிப்பு (Pulse bpm) & குறிப்பு</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease pulse"
                onClick={() => setPulse((v) => Math.max(40, v - 2))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Minus className="w-6 h-6" />
              </button>
              <input
                type="number"
                value={pulse}
                onChange={(e) => setPulse(Number(e.target.value) || 72)}
                className="w-full min-h-[56px] text-center text-2xl font-mono font-extrabold text-slate-900 bg-white border-2 border-slate-300 rounded-xl tabular-nums"
              />
              <button
                type="button"
                aria-label="Increase pulse"
                onClick={() => setPulse((v) => Math.min(160, v + 2))}
                className="w-14 h-14 rounded-xl bg-white border-2 border-slate-400 flex items-center justify-center text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="குறிப்பு (எ.கா: நன்றாக உணர்கிறேன்)"
              className="w-full min-h-[52px] px-4 py-2 rounded-xl border-2 border-slate-300 bg-white text-lg font-medium text-slate-900"
            />
          </div>
        </div>

        {saveError && <p className="text-lg font-bold text-rose-700">{saveError}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto min-h-[72px] px-10 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-2xl font-extrabold transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? 'சேமிக்கிறது...' : 'அளவை சேமிக்கவும் & தமிழ் விளக்கம் பெறவும்'}
        </button>
      </form>

      {/* Daily / Weekly Filter & Charts */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            உடல் நலப் பதிவுகள் & வரைபடம்
          </h2>

          <div className="flex items-center gap-2 p-1.5 bg-slate-200 rounded-2xl">
            <button
              type="button"
              onClick={() => setRangeView('daily')}
              className={`min-h-[52px] px-6 py-2 rounded-xl text-lg font-extrabold transition-colors cursor-pointer ${
                rangeView === 'daily'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              இன்று {showEnglish ? '(Daily)' : ''}
            </button>
            <button
              type="button"
              onClick={() => setRangeView('weekly')}
              className={`min-h-[52px] px-6 py-2 rounded-xl text-lg font-extrabold transition-colors cursor-pointer ${
                rangeView === 'weekly'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              இந்த வாரம் {showEnglish ? '(Weekly)' : ''}
            </button>
          </div>
        </div>

        <HealthCharts vitals={vitals} showEnglish={showEnglish} />

        {/* Simple High-Contrast Measurement List */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl divide-y-2 divide-slate-100">
          {filteredVitals.length === 0 ? (
            <div className="p-8 text-center text-xl font-bold text-slate-600">
              இன்று இன்னும் அளவுகள் பதிவு செய்யப்படவில்லை. மேலே உள்ள படிவத்தில் சேர்க்கவும்.
            </div>
          ) : (
            [...filteredVitals].reverse().map((v) => (
              <div
                key={v.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-base font-bold text-slate-600">
                    {formatRecordTime(v.recordedAt)}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                    {v.systolic && v.diastolic && (
                      <span>
                        BP: {v.systolic}/{v.diastolic}
                      </span>
                    )}
                    {v.sugarLevel && (
                      <span>
                        சர்க்கரை: {v.sugarLevel} mg/dL (
                        {v.sugarTiming === 'fasting' ? 'வெறும் வயிறு' : 'சாப்பிட்ட பின்'})
                      </span>
                    )}
                    {v.temperature && <span>சூடு: {v.temperature}°F</span>}
                    {v.pulse && <span>துடிப்பு: {v.pulse}</span>}
                  </div>
                  {v.note && <p className="text-lg font-semibold text-teal-900">{v.note}</p>}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      `உங்கள் பதிவு: ரத்த அழுத்தம் ${v.systolic ?? ''} கீழ் ${v.diastolic ?? ''}, சர்க்கரை அளவு ${v.sugarLevel ?? ''}, உடல் சூடு ${v.temperature ?? ''} டிகிரி.`
                    )
                  }
                  className="min-h-[56px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-900 text-lg font-bold inline-flex items-center gap-2 self-start lg:self-center cursor-pointer shrink-0"
                >
                  <Volume2 className="w-6 h-6" />
                  <span>கேளுங்கள்</span>
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
