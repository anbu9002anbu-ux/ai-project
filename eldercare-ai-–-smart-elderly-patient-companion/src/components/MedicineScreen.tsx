import {
  BellRing,
  Check,
  Clock,
  Home,
  Pill,
  Plus,
  ShieldCheck,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { DayPeriod, Medicine, MedicineStatus } from '../types.ts';

interface MedicineScreenProps {
  medicines: Medicine[];
  showEnglish: boolean;
  onGoHome: () => void;
  onUpdateStatus: (id: string, status: MedicineStatus) => Promise<void>;
  onAddMedicine: (med: {
    name: string;
    dosage: string;
    time: string;
    period: DayPeriod;
    withFood: 'before' | 'after';
    notes?: string;
  }) => Promise<void>;
  onDeleteMedicine: (id: string) => Promise<void>;
  onSpeakMedicine: (med: Medicine) => void;
  onTestReminder: (med: Medicine) => void;
}

const PERIOD_LABELS: Record<DayPeriod, { ta: string; en: string }> = {
  morning: { ta: 'காலை (Morning)', en: 'Morning' },
  afternoon: { ta: 'மதியம் (Afternoon)', en: 'Afternoon' },
  night: { ta: 'இரவு (Night)', en: 'Night' },
};

export function MedicineScreen({
  medicines,
  showEnglish,
  onGoHome,
  onUpdateStatus,
  onAddMedicine,
  onDeleteMedicine,
  onSpeakMedicine,
  onTestReminder,
}: MedicineScreenProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('1 மாத்திரை (மருத்துவர் பரிந்துரை)');
  const [time, setTime] = useState('08:30');
  const [period, setPeriod] = useState<DayPeriod>('morning');
  const [withFood, setWithFood] = useState<'before' | 'after'>('after');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePeriodPreset = (p: DayPeriod) => {
    setPeriod(p);
    if (p === 'morning') setTime('08:30');
    if (p === 'afternoon') setTime('13:30');
    if (p === 'night') setTime('21:00');
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) {
      setFormError('மாத்திரை பெயர் மற்றும் மருத்துவர் சொன்ன அளவை உள்ளிடவும்.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await onAddMedicine({
        name: name.trim(),
        dosage: dosage.trim(),
        time,
        period,
        withFood,
        notes: notes.trim() || undefined,
      });
      setName('');
      setNotes('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'சேமிக்க முடியவில்லை.');
    } finally {
      setSaving(false);
    }
  };

  const nextDueMed = medicines.find((m) => m.status === 'pending') || medicines[0];

  return (
    <div className="space-y-8">
      {/* Prominent Home Button & Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[64px] px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xl font-extrabold inline-flex items-center gap-3 transition-colors cursor-pointer"
        >
          <Home className="w-7 h-7" />
          <span>முகப்பு {showEnglish ? '(Home)' : ''}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {nextDueMed && (
            <button
              type="button"
              onClick={() => onTestReminder(nextDueMed)}
              className="min-h-[64px] px-5 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-700 text-amber-950 text-lg font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BellRing className="w-6 h-6" />
              <span>நினைவூட்டல் சோதிக்க</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="min-h-[64px] px-6 py-3 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white text-lg font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-7 h-7" />
            <span>{showAddForm ? 'மூடு' : 'புதிய மாத்திரை சேர்க்க'}</span>
          </button>
        </div>
      </div>

      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          தினசரி மாத்திரை அட்டவணை
        </h1>
        {showEnglish && (
          <p className="text-lg font-semibold text-slate-600 mt-1">
            Daily Medicine Schedule & Reminders
          </p>
        )}
      </div>

      {/* Strict Medical Safety Notice */}
      <div className="bg-teal-50 border-2 border-teal-700 rounded-2xl p-5 flex items-start gap-4">
        <ShieldCheck className="w-8 h-8 text-teal-800 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-lg sm:text-xl font-bold text-teal-950">
            மருத்துவர் பரிந்துரைத்த அளவை மட்டுமே பதிவு செய்யவும். இந்த செயலி மாத்திரை அளவை மாற்றாது அல்லது பரிந்துரைக்காது.
          </p>
          {showEnglish && (
            <p className="text-sm font-semibold text-teal-800">
              Safety Note: Enter only your doctor-prescribed dosage. This app never recommends or changes medicine dosages.
            </p>
          )}
        </div>
      </div>

      {/* Add Medicine Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border-3 border-teal-700 rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <h2 className="text-2xl font-extrabold text-slate-900">
            புதிய மாத்திரை விவரம் சேர்க்கவும்
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-bold text-slate-900 mb-2">
                மாத்திரை பெயர் (Medicine Name)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="எ.கா: BP மாத்திரை / Metformin"
                className="w-full min-h-[60px] px-4 py-3 rounded-2xl border-2 border-slate-300 text-xl font-semibold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-lg font-bold text-slate-900 mb-2">
                மருத்துவர் சொன்ன அளவு (Prescribed Dosage)
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="எ.கா: 1 மாத்திரை (500 mg)"
                className="w-full min-h-[60px] px-4 py-3 rounded-2xl border-2 border-slate-300 text-xl font-semibold text-slate-900"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-lg font-bold text-slate-900 mb-2">
                வேளை (Time of Day)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['morning', 'afternoon', 'night'] as DayPeriod[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePeriodPreset(p)}
                    className={`min-h-[56px] px-3 py-2 rounded-xl text-base font-extrabold border-2 transition-colors cursor-pointer ${
                      period === p
                        ? 'bg-teal-800 border-teal-900 text-white'
                        : 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {p === 'morning' ? 'காலை' : p === 'afternoon' ? 'மதியம்' : 'இரவு'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-lg font-bold text-slate-900 mb-2">
                நேரம் (Time)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[56px] px-4 py-2 rounded-xl border-2 border-slate-300 text-xl font-mono font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-lg font-bold text-slate-900 mb-2">
                உணவு முறை (Food Timing)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithFood('before')}
                  className={`min-h-[56px] px-3 py-2 rounded-xl text-base font-extrabold border-2 transition-colors cursor-pointer ${
                    withFood === 'before'
                      ? 'bg-teal-800 border-teal-900 text-white'
                      : 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  சாப்பாட்டிற்கு முன்
                </button>
                <button
                  type="button"
                  onClick={() => setWithFood('after')}
                  className={`min-h-[56px] px-3 py-2 rounded-xl text-base font-extrabold border-2 transition-colors cursor-pointer ${
                    withFood === 'after'
                      ? 'bg-teal-800 border-teal-900 text-white'
                      : 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  சாப்பாட்டிற்கு பின்
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-lg font-bold text-slate-900 mb-2">
              குறிப்பு (விரும்பினால் / Optional Note)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="எ.கா: வெதுவெதுப்பான தண்ணீருடன் எடுக்கவும்"
              className="w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 border-slate-300 text-lg font-medium text-slate-900"
            />
          </div>

          {formError && <p className="text-lg font-bold text-rose-700">{formError}</p>}

          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[68px] px-8 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xl font-extrabold transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'சேமிக்கிறது...' : 'மாத்திரையை சேமிக்கவும்'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[68px] px-8 py-4 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xl font-bold transition-colors cursor-pointer"
            >
              ரத்து செய்
            </button>
          </div>
        </form>
      )}

      {/* Daily Schedule Grouped by Period */}
      {(['morning', 'afternoon', 'night'] as DayPeriod[]).map((periodKey) => {
        const items = medicines.filter((m) => m.period === periodKey);
        if (items.length === 0) return null;

        return (
          <section key={periodKey} className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 border-b-2 border-slate-200 pb-2">
              {PERIOD_LABELS[periodKey].ta}
            </h2>

            <div className="space-y-4">
              {items.map((med) => {
                const isTaken = med.status === 'taken';
                const isMissed = med.status === 'missed';

                return (
                  <article
                    key={med.id}
                    className={`rounded-3xl p-6 border-3 transition-colors ${
                      isTaken
                        ? 'bg-emerald-50 border-emerald-700'
                        : isMissed
                        ? 'bg-rose-50 border-rose-700'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <Pill className="w-7 h-7 text-teal-800 shrink-0" />
                          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                            {med.name}
                          </h3>
                        </div>

                        <p className="text-xl font-bold text-teal-900">
                          {med.dosage}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-lg font-semibold text-slate-700">
                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-bold text-slate-900">
                            <Clock className="w-5 h-5" />
                            {med.time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {med.withFood === 'before' ? 'சாப்பாட்டிற்கு முன்' : 'சாப்பாட்டிற்கு பின்'}
                          </span>
                          {med.notes && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{med.notes}</span>
                            </>
                          )}
                        </div>

                        {/* Clear non-hue status label */}
                        <div className="pt-1">
                          {isTaken && (
                            <span className="inline-flex items-center gap-2 text-lg font-extrabold text-emerald-900">
                              <Check className="w-6 h-6 stroke-[3]" />
                              நிலை: எடுத்துக்கொண்டார் {showEnglish ? '(Taken)' : ''}
                            </span>
                          )}
                          {isMissed && (
                            <span className="inline-flex items-center gap-2 text-lg font-extrabold text-rose-900">
                              <X className="w-6 h-6 stroke-[3]" />
                              நிலை: தவறவிடப்பட்டது {showEnglish ? '(Missed)' : ''}
                            </span>
                          )}
                          {!isTaken && !isMissed && (
                            <span className="inline-flex items-center gap-2 text-lg font-bold text-slate-700">
                              <Clock className="w-5 h-5" />
                              நிலை: இன்னும் எடுக்கவில்லை {showEnglish ? '(Pending)' : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Large Accessible Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSpeakMedicine(med)}
                          aria-label={`Read ${med.name} aloud`}
                          className="min-h-[68px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-400 text-slate-900 text-lg font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-6 h-6" />
                          <span>கேளுங்கள்</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateStatus(med.id, 'taken')}
                          className={`min-h-[68px] px-6 py-3 rounded-2xl text-xl font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            isTaken
                              ? 'bg-emerald-800 text-white ring-4 ring-emerald-300'
                              : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          }`}
                        >
                          <Check className="w-7 h-7 stroke-[3]" />
                          <span>எடுத்தேன்</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateStatus(med.id, 'missed')}
                          className={`min-h-[68px] px-6 py-3 rounded-2xl text-xl font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            isMissed
                              ? 'bg-amber-800 text-white ring-4 ring-amber-300'
                              : 'bg-amber-700 hover:bg-amber-800 text-white'
                          }`}
                        >
                          <X className="w-7 h-7 stroke-[3]" />
                          <span>தவறவிட்டேன்</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteMedicine(med.id)}
                          aria-label={`Remove ${med.name}`}
                          className="min-h-[68px] min-w-[64px] px-4 py-3 rounded-2xl bg-white hover:bg-rose-50 border-2 border-slate-300 hover:border-rose-600 text-slate-700 hover:text-rose-800 inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
