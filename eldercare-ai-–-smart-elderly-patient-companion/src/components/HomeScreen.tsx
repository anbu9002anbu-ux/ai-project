import {
  Activity,
  AlertTriangle,
  HeartHandshake,
  Mic,
  MicOff,
  Pill,
  Send,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { Medicine, PatientProfile, ScreenId, VitalRecord } from '../types.ts';

interface HomeScreenProps {
  profile: PatientProfile;
  medicines: Medicine[];
  vitals: VitalRecord[];
  showEnglish: boolean;
  isListening: boolean;
  isProcessingVoice: boolean;
  voiceTranscript: string;
  voiceReplyTa: string;
  voiceReplyEn: string;
  voiceError: string;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onSubmitVoiceText: (text: string) => void;
  onReplayReply: () => void;
  onNavigate: (screen: ScreenId) => void;
  onTriggerSos: () => void;
}

export function HomeScreen({
  profile,
  medicines,
  vitals,
  showEnglish,
  isListening,
  isProcessingVoice,
  voiceTranscript,
  voiceReplyTa,
  voiceReplyEn,
  voiceError,
  onStartVoice,
  onStopVoice,
  onSubmitVoiceText,
  onReplayReply,
  onNavigate,
  onTriggerSos,
}: HomeScreenProps) {
  const [typedQuery, setTypedQuery] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const nextPendingMed = medicines.find((m) => m.status === 'pending');
  const latestVital = vitals[vitals.length - 1];

  const todayStr = new Date().toLocaleDateString('ta-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const quickVoicePrompts = [
    { labelTa: 'இன்று என் மாத்திரை என்ன?', labelEn: "Today's pills?" },
    { labelTa: 'என் BP, சர்க்கரை சரியா?', labelEn: 'Check BP & Sugar' },
    { labelTa: 'காலை மாத்திரை சாப்பிட்டேன்', labelEn: 'Took morning pill' },
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedQuery.trim()) return;
    onSubmitVoiceText(typedQuery.trim());
    setTypedQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Elder Greeting & Snapshot */}
      <section className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {!avatarError ? (
            <img
              src="/src/assets/images/avatar_elder_patient_1795720881199.jpg"
              alt={profile.nameEn}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-teal-700 shrink-0"
            />
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-teal-100 border-2 border-teal-700 flex items-center justify-center text-3xl font-extrabold text-teal-900 shrink-0">
              சு
            </div>
          )}
          <div>
            <p className="text-base sm:text-lg font-semibold text-teal-800">
              {todayStr}
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              வணக்கம், {profile.nameTa}!
            </h1>
            {showEnglish && (
              <p className="text-base font-medium text-slate-600 mt-1">
                Hello {profile.nameEn} · {profile.age} Years
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-lg font-bold text-slate-800 border-t md:border-t-0 pt-4 md:pt-0 border-slate-200 w-full md:w-auto">
          <div>
            <p className="text-sm font-semibold text-slate-600">இன்றைய மாத்திரை</p>
            <p className="text-2xl font-extrabold text-teal-800 font-mono tabular-nums">
              {takenCount} / {medicines.length} எடுத்தது
            </p>
          </div>
          {latestVital?.systolic && latestVital?.diastolic && (
            <div className="pl-6 border-l-2 border-slate-200">
              <p className="text-sm font-semibold text-slate-600">கடைசி BP</p>
              <p className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                {latestVital.systolic}/{latestVital.diastolic}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* HERO ANCHOR: Giant Home Microphone Assistant */}
      <section className="bg-teal-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
              தமிழில் பேசி உதவி பெறுங்கள்
            </h2>
            <p className="text-lg sm:text-xl text-teal-100 font-medium mt-2">
              {showEnglish
                ? 'Tap the big microphone button and speak in Tamil · "மாத்திரை நேரம் என்ன?"'
                : 'கீழே உள்ள மைக்ரோஃபோன் பொத்தானைத் தட்டிப் பேசுங்கள்'}
            </p>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={isListening ? onStopVoice : onStartVoice}
              disabled={isProcessingVoice}
              className={`w-48 h-48 sm:w-52 sm:h-52 rounded-full flex flex-col items-center justify-center gap-3 font-extrabold text-xl sm:text-2xl border-4 transition-transform active:scale-95 cursor-pointer shadow-xl ${
                isListening
                  ? 'bg-rose-600 border-white text-white'
                  : 'bg-white border-teal-200 text-teal-950 hover:bg-teal-50'
              } disabled:opacity-70`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-16 h-16 stroke-[2.5]" />
                  <span>நிறுத்த தட்டவும்</span>
                </>
              ) : (
                <>
                  <Mic className="w-16 h-16 stroke-[2.5] text-teal-800" />
                  <span>{isProcessingVoice ? 'கேட்கிறேன்...' : 'பேசுங்கள்'}</span>
                </>
              )}
            </button>
          </div>

          {/* 1-Tap Quick Voice Prompts */}
          <div className="space-y-3">
            <p className="text-base font-semibold text-teal-100">
              அல்லது இவற்றில் ஒன்றைத் தட்டுங்கள்:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {quickVoicePrompts.map((item) => (
                <button
                  key={item.labelTa}
                  type="button"
                  disabled={isProcessingVoice}
                  onClick={() => onSubmitVoiceText(item.labelTa)}
                  className="min-h-[56px] px-5 py-3 rounded-2xl bg-teal-800 hover:bg-teal-700 border-2 border-teal-600 text-white text-lg font-bold transition-colors cursor-pointer"
                >
                  {item.labelTa}
                  {showEnglish && (
                    <span className="block text-xs font-medium text-teal-200">
                      {item.labelEn}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Simple optional typed input */}
          <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="text"
              value={typedQuery}
              onChange={(e) => setTypedQuery(e.target.value)}
              placeholder="தமிழில் அல்லது ஆங்கிலத்தில் கேள்வி எழுதலாம்..."
              aria-label="Ask ElderCare AI"
              className="flex-1 min-h-[60px] px-5 py-3 rounded-2xl bg-white text-slate-900 text-lg font-semibold placeholder:text-slate-500 border-2 border-teal-300"
            />
            <button
              type="submit"
              disabled={isProcessingVoice || !typedQuery.trim()}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-lg font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-6 h-6" />
              <span>கேள்</span>
            </button>
          </form>

          {/* Voice Response Box */}
          {(voiceTranscript || voiceReplyTa || voiceError) && (
            <div className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 text-left space-y-3 border-2 border-teal-200">
              {voiceTranscript && (
                <p className="text-base font-semibold text-slate-600">
                  நீங்கள் கேட்டது: <span className="text-slate-900">“{voiceTranscript}”</span>
                </p>
              )}
              {voiceError ? (
                <p className="text-lg font-bold text-rose-700">{voiceError}</p>
              ) : (
                <>
                  <p className="text-xl sm:text-2xl font-extrabold text-teal-900 leading-relaxed">
                    {voiceReplyTa}
                  </p>
                  {showEnglish && voiceReplyEn && (
                    <p className="text-base font-medium text-slate-600">
                      {voiceReplyEn}
                    </p>
                  )}
                  {voiceReplyTa && (
                    <button
                      type="button"
                      onClick={onReplayReply}
                      className="min-h-[52px] px-5 py-2.5 rounded-xl bg-teal-100 hover:bg-teal-200 text-teal-950 text-lg font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-6 h-6" />
                      <span>மீண்டும் கேளுங்கள் {showEnglish ? '(Replay Voice)' : ''}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 4 Extra-Large Navigation Tiles */}
      <section aria-label="Primary actions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('medicines')}
            className="min-h-[140px] bg-white hover:bg-teal-50 border-3 border-slate-300 hover:border-teal-700 rounded-3xl p-6 sm:p-7 text-left flex items-center gap-5 transition-colors cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl bg-teal-100 text-teal-900 flex items-center justify-center shrink-0">
              <Pill className="w-11 h-11" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                மாத்திரை நினைவூட்டல்
              </h3>
              {showEnglish && (
                <p className="text-base font-bold text-teal-800">
                  Daily Medicine Schedule
                </p>
              )}
              <p className="text-lg font-semibold text-slate-700">
                {nextPendingMed
                  ? `அடுத்தது: ${nextPendingMed.name} · ${nextPendingMed.time}`
                  : 'இன்றைய அனைத்து மாத்திரைகளும் முடிந்தன'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('health')}
            className="min-h-[140px] bg-white hover:bg-sky-50 border-3 border-slate-300 hover:border-sky-700 rounded-3xl p-6 sm:p-7 text-left flex items-center gap-5 transition-colors cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl bg-sky-100 text-sky-900 flex items-center justify-center shrink-0">
              <Activity className="w-11 h-11" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                உடல் நலப் பதிவு
              </h3>
              {showEnglish && (
                <p className="text-base font-bold text-sky-800">
                  BP, Sugar & Health Charts
                </p>
              )}
              <p className="text-lg font-semibold text-slate-700 font-mono tabular-nums">
                {latestVital
                  ? `BP: ${latestVital.systolic ?? '-'}/${latestVital.diastolic ?? '-'} · சர்க்கரை: ${latestVital.sugarLevel ?? '-'}`
                  : 'புதிய அளவுகளை பதிவு செய்யுங்கள்'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('family')}
            className="min-h-[140px] bg-white hover:bg-emerald-50 border-3 border-slate-300 hover:border-emerald-700 rounded-3xl p-6 sm:p-7 text-left flex items-center gap-5 transition-colors cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-11 h-11" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                குடும்பத் தகவல்
              </h3>
              {showEnglish && (
                <p className="text-base font-bold text-emerald-800">
                  Family Caregiver Updates
                </p>
              )}
              <p className="text-lg font-semibold text-slate-700">
                {profile.caregiverNameTa} · உடனடி தகவல் அனுப்ப
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onTriggerSos}
            className="min-h-[140px] bg-rose-700 hover:bg-rose-800 border-3 border-rose-900 rounded-3xl p-6 sm:p-7 text-left flex items-center gap-5 text-white transition-colors cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl bg-rose-900 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-11 h-11" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                அவசர உதவி (SOS)
              </h3>
              {showEnglish && (
                <p className="text-base font-bold text-rose-100">
                  Alert Family Immediately
                </p>
              )}
              <p className="text-lg font-semibold text-rose-100">
                குடும்பத்திற்கு உடனடி அவசர அழைப்பு அனுப்ப தட்டவும்
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
