import { BellRing, Check, Clock, Volume2, X } from 'lucide-react';
import type { Medicine } from '../types.ts';

interface ReminderModalProps {
  medicine: Medicine | null;
  showEnglish: boolean;
  onTaken: (id: string) => void;
  onMissed: (id: string) => void;
  onSnooze: () => void;
  onSpeakAgain: (med: Medicine) => void;
}

export function ReminderModal({
  medicine,
  showEnglish,
  onTaken,
  onMissed,
  onSnooze,
  onSpeakAgain,
}: ReminderModalProps) {
  if (!medicine) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
    >
      <div className="w-full max-w-xl bg-white border-4 border-teal-700 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3 text-teal-800">
            <div className="w-14 h-14 rounded-2xl bg-teal-100 flex items-center justify-center shrink-0">
              <BellRing className="w-8 h-8 text-teal-800" />
            </div>
            <div>
              <h2 id="reminder-modal-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                மாத்திரை நேரம்!
              </h2>
              {showEnglish && (
                <p className="text-base font-semibold text-slate-600">
                  Medicine Reminder
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSpeakAgain(medicine)}
            className="min-h-[56px] px-4 py-3 rounded-2xl bg-teal-50 border-2 border-teal-700 text-teal-900 font-bold text-base flex items-center gap-2 hover:bg-teal-100 transition-colors cursor-pointer"
          >
            <Volume2 className="w-6 h-6" />
            <span>கேளுங்கள்</span>
          </button>
        </div>

        <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 mb-6">
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            {medicine.name}
          </p>
          <p className="text-xl font-bold text-teal-800 mb-2">
            {medicine.dosage}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-lg font-semibold text-slate-700">
            <span className="flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="w-5 h-5" />
              {medicine.time}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {medicine.withFood === 'before' ? 'சாப்பாட்டிற்கு முன்' : 'சாப்பாட்டிற்கு பின்'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <button
            type="button"
            onClick={() => onTaken(medicine.id)}
            className="min-h-[76px] px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xl font-extrabold flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <Check className="w-8 h-8 stroke-[3]" />
            <span>எடுத்தேன் {showEnglish ? '(Taken)' : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => onMissed(medicine.id)}
            className="min-h-[76px] px-6 py-4 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white text-xl font-extrabold flex items-center justify-center gap-3 transition-colors cursor-pointer"
          >
            <X className="w-8 h-8 stroke-[3]" />
            <span>தவறவிட்டேன் {showEnglish ? '(Missed)' : ''}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onSnooze}
          className="w-full min-h-[60px] px-6 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-lg font-bold transition-colors cursor-pointer"
        >
          பிறகு நினைவூட்டு (10 நிமிடம் கழித்து)
        </button>
      </div>
    </div>
  );
}
