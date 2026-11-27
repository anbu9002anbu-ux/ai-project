import { Volume2, VolumeX, Languages, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FamilyScreen } from './components/FamilyScreen.tsx';
import { HealthScreen } from './components/HealthScreen.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { MedicineScreen } from './components/MedicineScreen.tsx';
import { ReminderModal } from './components/ReminderModal.tsx';
import type {
  DayPeriod,
  ElderCareData,
  HealthExplanationResponse,
  Medicine,
  MedicineStatus,
  ScreenId,
  VitalRecord,
  VoiceCommandResult,
} from './types.ts';
import {
  blobToBase64,
  getBrowserSpeechRecognition,
  speakTamil,
  stopAllSpeech,
  type SpeechRecognitionLike,
} from './utils/voice.ts';

export default function App() {
  const [data, setData] = useState<ElderCareData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [screen, setScreen] = useState<ScreenId>('home');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [spokenCaption, setSpokenCaption] = useState('');
  const [toastBanner, setToastBanner] = useState<{
    type: 'success' | 'urgent';
    textTa: string;
  } | null>(null);

  // Voice assistant state
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceReplyTa, setVoiceReplyTa] = useState('');
  const [voiceReplyEn, setVoiceReplyEn] = useState('');
  const [voiceError, setVoiceError] = useState('');

  // Health AI explanation state
  const [explanation, setExplanation] = useState<HealthExplanationResponse | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');

  // Reminder modal state
  const [activeReminder, setActiveReminder] = useState<Medicine | null>(null);
  const snoozedIdsRef = useRef<Record<string, number>>({});

  // Recording refs
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const announce = useCallback(
    (text: string, useAiTts = false) => {
      speakTamil(text, {
        enabled: voiceEnabled,
        useAiTts,
        onCaption: (caption) => setSpokenCaption(caption),
      });
    },
    [voiceEnabled]
  );

  const showToast = useCallback((type: 'success' | 'urgent', textTa: string) => {
    setToastBanner({ type, textTa });
    setTimeout(() => {
      setToastBanner((prev) => (prev?.textTa === textTa ? null : prev));
    }, 6000);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoadError('');
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error('தகவல்களைப் பெற முடியவில்லை.');
      const json = (await res.json()) as ElderCareData;
      setData(json);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'சர்வர் இணைப்பில் சிக்கல் உள்ளது.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Scheduled medicine reminder check every 20 seconds
  useEffect(() => {
    if (!data || activeReminder) return;

    const checkSchedule = () => {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      for (const med of data.medicines) {
        if (med.status !== 'pending') continue;
        const snoozeUntil = snoozedIdsRef.current[med.id];
        if (snoozeUntil && Date.now() < snoozeUntil) continue;

        const [hh, mm] = med.time.split(':').map(Number);
        if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
        const medMinutes = hh * 60 + mm;

        if (Math.abs(nowMinutes - medMinutes) <= 5) {
          setActiveReminder(med);
          snoozedIdsRef.current[med.id] = Date.now() + 10 * 60 * 1000;
          announce(
            `வணக்கம் ${data.profile.nameTa}, உங்கள் ${med.name} மாத்திரை நேரம் ஆகிவிட்டது. ${med.dosage}.`,
            true
          );
          break;
        }
      }
    };

    checkSchedule();
    const timer = setInterval(checkSchedule, 20000);
    return () => clearInterval(timer);
  }, [data, activeReminder, announce]);

  const handleNavigate = (nextScreen: ScreenId) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const navMessages: Record<ScreenId, string> = {
      home: 'முகப்பு பக்கம்.',
      medicines: 'மாத்திரை நினைவூட்டல் பக்கம் திறக்கப்பட்டது.',
      health: 'உடல் நலப் பதிவு பக்கம் திறக்கப்பட்டது.',
      family: 'குடும்பத் தகவல் பக்கம் திறக்கப்பட்டது.',
    };
    announce(navMessages[nextScreen]);
  };

  const handleUpdateMedicineStatus = async (id: string, status: MedicineStatus) => {
    const res = await fetch(`/api/medicines/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const updated = await res.json();
    if (!res.ok) throw new Error(updated.error || 'மாற்றம் செய்ய முடியவில்லை.');
    setData(updated as ElderCareData);

    const med = (updated as ElderCareData).medicines.find((m) => m.id === id);
    if (status === 'taken') {
      const msg = `மிக நன்று! ${med?.name ?? 'மாத்திரை'} எடுத்துக்கொண்டதாக பதிவு செய்யப்பட்டது.`;
      showToast('success', msg);
      announce(msg);
    } else if (status === 'missed') {
      const msg = `${med?.name ?? 'மாத்திரை'} தவறவிட்டதாக பதிவு செய்யப்பட்டது. குடும்பத்திற்கும் தகவல் அனுப்பப்பட்டது.`;
      showToast('urgent', msg);
      announce(msg);
    }

    if (activeReminder?.id === id) {
      setActiveReminder(null);
    }
  };

  const handleAddMedicine = async (med: {
    name: string;
    dosage: string;
    time: string;
    period: DayPeriod;
    withFood: 'before' | 'after';
    notes?: string;
  }) => {
    const res = await fetch('/api/medicines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(med),
    });
    const updated = await res.json();
    if (!res.ok) throw new Error(updated.error || 'சேமிக்க முடியவில்லை.');
    setData(updated as ElderCareData);
    const msg = `${med.name} புதிய மாத்திரை சேர்க்கப்பட்டது.`;
    showToast('success', msg);
    announce(msg);
  };

  const handleDeleteMedicine = async (id: string) => {
    const res = await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
    const updated = await res.json();
    if (res.ok) {
      setData(updated as ElderCareData);
      announce('மாத்திரை பட்டியலிலிருந்து நீக்கப்பட்டது.');
    }
  };

  const handleExplainHealth = useCallback(
    async (latestVital?: VitalRecord) => {
      setExplaining(true);
      setExplainError('');
      try {
        const res = await fetch('/api/ai/explain-health', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ latestVital }),
        });
        const result = await res.json();
        if (!res.ok) {
          throw new Error(
            result.error || 'தமிழ் விளக்கத்தை பெற முடியவில்லை.'
          );
        }
        const parsed = result as HealthExplanationResponse;
        setExplanation(parsed);
        announce(`${parsed.headlineTa}. ${parsed.explanationTa} ${parsed.adviceTa}`, true);
      } catch (err) {
        setExplainError(
          err instanceof Error ? err.message : 'தமிழ் விளக்கத்தை பெற முடியவில்லை.'
        );
      } finally {
        setExplaining(false);
      }
    },
    [announce]
  );

  const handleSaveVital = async (vital: Omit<VitalRecord, 'id' | 'recordedAt'>) => {
    const res = await fetch('/api/vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vital),
    });
    const updated = await res.json();
    if (!res.ok) throw new Error(updated.error || 'அளவை சேமிக்க முடியவில்லை.');
    const nextData = updated as ElderCareData;
    setData(nextData);
    showToast('success', 'உடல் நல அளவுகள் சேமிக்கப்பட்டன!');
    const latest = nextData.vitals[nextData.vitals.length - 1];
    await handleExplainHealth(latest);
  };

  const handleSendCheckin = async () => {
    const res = await fetch('/api/family-alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'checkin' }),
    });
    const updated = await res.json();
    if (res.ok) {
      setData(updated as ElderCareData);
      const msg = 'நான் நலமாக இருக்கிறேன் என்ற தகவல் உங்கள் குடும்பத்திற்கு அனுப்பப்பட்டது.';
      showToast('success', msg);
      announce(msg, true);
    }
  };

  const handleTriggerSos = async () => {
    const res = await fetch('/api/family-alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'sos' }),
    });
    const updated = await res.json();
    if (res.ok) {
      setData(updated as ElderCareData);
      const msg =
        'கவலைப்படாதீர்கள்! உங்கள் குடும்பத்திற்கு உடனடி அவசர உதவி தகவல் அனுப்பப்பட்டுவிட்டது.';
      showToast('urgent', msg);
      announce(msg, true);
    }
  };

  const processVoiceText = async (transcript: string) => {
    setVoiceTranscript(transcript);
    setVoiceError('');
    setIsProcessingVoice(true);

    try {
      const res = await fetch('/api/ai/voice-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'உங்கள் குரலை புரிந்துகொள்ள முடியவில்லை.');
      }

      const cmd = result as VoiceCommandResult;
      setVoiceReplyTa(cmd.spokenReplyTa);
      setVoiceReplyEn(cmd.spokenReplyEn);
      announce(cmd.spokenReplyTa, true);

      // Execute actionable intents automatically
      if (cmd.intent === 'navigate_medicines') {
        setScreen('medicines');
      } else if (cmd.intent === 'navigate_vitals') {
        setScreen('health');
      } else if (cmd.intent === 'navigate_family') {
        setScreen('family');
      } else if (cmd.intent === 'navigate_home') {
        setScreen('home');
      } else if (cmd.intent === 'send_family_alert') {
        await handleSendCheckin();
      } else if (
        (cmd.intent === 'mark_medicine_taken' || cmd.intent === 'mark_medicine_missed') &&
        data
      ) {
        const q = (cmd.medicineQuery || '').toLowerCase();
        const targetMed =
          data.medicines.find(
            (m) =>
              m.status === 'pending' &&
              (m.name.toLowerCase().includes(q) || m.period.toLowerCase().includes(q))
          ) || data.medicines.find((m) => m.status === 'pending');

        if (targetMed) {
          await handleUpdateMedicineStatus(
            targetMed.id,
            cmd.intent === 'mark_medicine_taken' ? 'taken' : 'missed'
          );
        }
      } else if (cmd.intent === 'explain_vitals') {
        setScreen('health');
        await handleExplainHealth();
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'குரல் உதவியில் சிக்கல் ஏற்பட்டது.';
      setVoiceError(msg);
      announce(msg);
    } finally {
      setIsProcessingVoice(false);
    }
  };

  const startMediaRecorderFallback = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsListening(false);
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;

        setIsProcessingVoice(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const trRes = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType: blob.type || 'audio/webm' }),
          });
          const trJson = await trRes.json();
          if (!trRes.ok || !trJson.transcript) {
            throw new Error(trJson.error || 'குரல் பதிவைப் புரிந்துகொள்ள முடியவில்லை.');
          }
          await processVoiceText(trJson.transcript);
        } catch (err) {
          setVoiceError(
            err instanceof Error ? err.message : 'குரல் பதிவில் சிக்கல் ஏற்பட்டது.'
          );
          setIsProcessingVoice(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsListening(true);
    } catch {
      setVoiceError(
        'மைக்ரோஃபோன் அனுமதி கிடைக்கவில்லை. கீழே உள்ள கேள்வி பொத்தான்களைத் தட்டலாம்.'
      );
      setIsListening(false);
    }
  };

  const handleStartVoice = () => {
    stopAllSpeech();
    setVoiceError('');

    const RecognitionCtor = getBrowserSpeechRecognition();
    if (RecognitionCtor) {
      try {
        const recognition = new RecognitionCtor();
        recognition.lang = 'ta-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          setIsListening(false);
          if (transcript.trim()) {
            processVoiceText(transcript.trim());
          }
        };

        recognition.onerror = (event) => {
          setIsListening(false);
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setVoiceError(
              'மைக்ரோஃபோன் அனுமதி தேவை. கீழே உள்ள கேள்வி பொத்தான்களையும் பயன்படுத்தலாம்.'
            );
          } else {
            // Try Gemini audio transcription fallback if speech recognition fails
            startMediaRecorderFallback();
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
        return;
      } catch {
        // Fallback to MediaRecorder
      }
    }

    startMediaRecorderFallback();
  };

  const handleStopVoice = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  const handleToggleVoiceGuide = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (!next) {
      stopAllSpeech();
      setSpokenCaption('குரல் வழிகாட்டி நிறுத்தப்பட்டது.');
    } else {
      speakTamil('குரல் வழிகாட்டி இயக்கப்பட்டது.', {
        enabled: true,
        onCaption: (c) => setSpokenCaption(c),
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6F9F8]">
        <div className="text-center space-y-3">
          <p className="text-3xl font-extrabold text-teal-900">ElderCare AI</p>
          <p className="text-xl font-bold text-slate-700">தகவல்கள் தயாராகின்றன...</p>
        </div>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6F9F8]">
        <div className="max-w-lg bg-white border-2 border-rose-300 rounded-3xl p-8 text-center space-y-5">
          <p className="text-2xl font-extrabold text-rose-800">
            {loadError || 'தகவல்களை ஏற்ற முடியவில்லை.'}
          </p>
          <button
            type="button"
            onClick={fetchData}
            className="min-h-[64px] px-8 py-3 rounded-2xl bg-teal-800 text-white text-xl font-extrabold cursor-pointer"
          >
            மீண்டும் முயற்சிக்கவும்
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9F8] text-slate-900">
      {/* Clean 3-Zone Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="text-2xl font-extrabold tracking-tight text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ElderCare AI
          </button>

          {/* Zone 2: Concise Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-lg font-bold text-slate-700">
            {(
              [
                { id: 'home', label: 'முகப்பு' },
                { id: 'medicines', label: 'மாத்திரைகள்' },
                { id: 'health', label: 'உடல் நலம்' },
                { id: 'family', label: 'குடும்பம்' },
              ] as { id: ScreenId; label: string }[]
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => handleNavigate(nav.id)}
                className={`py-2 whitespace-nowrap shrink-0 border-b-4 transition-colors cursor-pointer ${
                  screen === nav.id
                    ? 'border-teal-800 text-teal-950 font-extrabold'
                    : 'border-transparent hover:text-slate-950'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Voice Guide Toggle */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleToggleVoiceGuide}
              className={`min-h-[52px] px-4 sm:px-5 py-2 rounded-2xl text-base sm:text-lg font-extrabold inline-flex items-center gap-2 border-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                voiceEnabled
                  ? 'bg-teal-800 border-teal-900 text-white hover:bg-teal-900'
                  : 'bg-slate-100 border-slate-400 text-slate-900 hover:bg-slate-200'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
              <span>{voiceEnabled ? 'குரல்: இயக்கம்' : 'குரல்: நிறுத்தம்'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Accessible Toolbar: Spoken Caption & Language Clarity Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-3">
          <div className="flex items-center gap-2.5 text-base font-bold text-teal-900 min-w-0">
            <Volume2 className="w-5 h-5 shrink-0" />
            <p className="truncate">
              {spokenCaption || 'ஒவ்வொரு செயலிலும் எளிய தமிழ் குரல் வழிகாட்டி கிடைக்கும்.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            className="min-h-[44px] px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-extrabold inline-flex items-center gap-2 self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            <span>{showEnglish ? 'தமிழ் + English' : 'தமிழ் மட்டும்'}</span>
          </button>
        </div>

        {/* High-Contrast Notification Toast */}
        {toastBanner && (
          <div
            role="status"
            className={`rounded-2xl p-5 border-2 flex items-center gap-4 text-lg sm:text-xl font-extrabold ${
              toastBanner.type === 'urgent'
                ? 'bg-rose-50 border-rose-700 text-rose-950'
                : 'bg-emerald-50 border-emerald-700 text-emerald-950'
            }`}
          >
            {toastBanner.type === 'urgent' ? (
              <AlertTriangle className="w-7 h-7 text-rose-700 shrink-0" />
            ) : (
              <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0" />
            )}
            <span>{toastBanner.textTa}</span>
          </div>
        )}

        {/* Active Screen */}
        {screen === 'home' && (
          <HomeScreen
            profile={data.profile}
            medicines={data.medicines}
            vitals={data.vitals}
            showEnglish={showEnglish}
            isListening={isListening}
            isProcessingVoice={isProcessingVoice}
            voiceTranscript={voiceTranscript}
            voiceReplyTa={voiceReplyTa}
            voiceReplyEn={voiceReplyEn}
            voiceError={voiceError}
            onStartVoice={handleStartVoice}
            onStopVoice={handleStopVoice}
            onSubmitVoiceText={processVoiceText}
            onReplayReply={() => announce(voiceReplyTa, true)}
            onNavigate={handleNavigate}
            onTriggerSos={handleTriggerSos}
          />
        )}

        {screen === 'medicines' && (
          <MedicineScreen
            medicines={data.medicines}
            showEnglish={showEnglish}
            onGoHome={() => handleNavigate('home')}
            onUpdateStatus={handleUpdateMedicineStatus}
            onAddMedicine={handleAddMedicine}
            onDeleteMedicine={handleDeleteMedicine}
            onSpeakMedicine={(med) =>
              announce(
                `${med.name}. அளவு ${med.dosage}. நேரம் ${med.time}. ${
                  med.withFood === 'before' ? 'சாப்பாட்டிற்கு முன்' : 'சாப்பாட்டிற்கு பின்'
                }.`,
                true
              )
            }
            onTestReminder={(med) => {
              setActiveReminder(med);
              announce(
                `வணக்கம் ${data.profile.nameTa}, உங்கள் ${med.name} மாத்திரை நேரம் ஆகிவிட்டது. ${med.dosage}.`,
                true
              );
            }}
          />
        )}

        {screen === 'health' && (
          <HealthScreen
            vitals={data.vitals}
            showEnglish={showEnglish}
            explanation={explanation}
            explaining={explaining}
            explainError={explainError}
            onGoHome={() => handleNavigate('home')}
            onSaveVital={handleSaveVital}
            onExplainLatest={handleExplainHealth}
            onSpeakText={(txt) => announce(txt, true)}
          />
        )}

        {screen === 'family' && (
          <FamilyScreen
            profile={data.profile}
            medicines={data.medicines}
            vitals={data.vitals}
            familyUpdates={data.familyUpdates}
            showEnglish={showEnglish}
            onGoHome={() => handleNavigate('home')}
            onSendCheckin={handleSendCheckin}
            onTriggerSos={handleTriggerSos}
            onSpeakText={(txt) => announce(txt, true)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-sm font-semibold text-slate-600">
          <span>ElderCare AI · மூத்தோர் நலத் துணை</span>
          <span>
            மருத்துவர் ஆலோசனைக்குப் பிறகே மாத்திரை அளவுகளை மாற்ற வேண்டும்
          </span>
        </div>
      </footer>

      {/* Active Medicine Reminder Modal */}
      <ReminderModal
        medicine={activeReminder}
        showEnglish={showEnglish}
        onTaken={(id) => handleUpdateMedicineStatus(id, 'taken')}
        onMissed={(id) => handleUpdateMedicineStatus(id, 'missed')}
        onSnooze={() => {
          if (activeReminder) {
            snoozedIdsRef.current[activeReminder.id] = Date.now() + 10 * 60 * 1000;
          }
          setActiveReminder(null);
          announce('சரி, 10 நிமிடம் கழித்து மீண்டும் நினைவூட்டுகிறேன்.');
        }}
        onSpeakAgain={(med) =>
          announce(
            `வணக்கம் ${data.profile.nameTa}, உங்கள் ${med.name} மாத்திரை நேரம் ஆகிவிட்டது. ${med.dosage}.`,
            true
          )
        }
      />
    </div>
  );
}
