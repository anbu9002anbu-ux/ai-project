import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ElderCareData,
  FamilyUpdate,
  Medicine,
  MedicineStatus,
  VitalRecord,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'eldercare-db.json');

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function createInitialData(): ElderCareData {
  const now = new Date();
  const daysAgo = (days: number, hour: number, minute = 0): string => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  return {
    profile: {
      nameTa: 'திரு. சுந்தரம்',
      nameEn: 'Mr. Sundaram',
      age: 72,
      caregiverNameTa: 'பிரியா (மகள்)',
      caregiverNameEn: 'Priya (Daughter)',
      caregiverRelationTa: 'மகள்',
      caregiverPhone: '+91 98401 23456',
      doctorNameTa: 'டாக்டர் அருண் குமார்',
    },
    medicines: [
      {
        id: 'med-1',
        name: 'Metformin (சர்க்கரை மாத்திரை)',
        dosage: '500 mg · 1 மாத்திரை (மருத்துவர் பரிந்துரை)',
        time: '08:00',
        period: 'morning',
        withFood: 'after',
        status: 'taken',
        lastUpdatedAt: daysAgo(0, 8, 12),
        notes: 'காலை உணவிற்குப் பிறகு',
      },
      {
        id: 'med-2',
        name: 'Amlodipine (BP மாத்திரை)',
        dosage: '5 mg · 1 மாத்திரை (மருத்துவர் பரிந்துரை)',
        time: '08:30',
        period: 'morning',
        withFood: 'after',
        status: 'pending',
        notes: 'ரத்த அழுத்த மாத்திரை',
      },
      {
        id: 'med-3',
        name: 'Vitamin D3 + Calcium',
        dosage: '1 மாத்திரை (மருத்துவர் பரிந்துரை)',
        time: '13:30',
        period: 'afternoon',
        withFood: 'after',
        status: 'pending',
        notes: 'மதிய உணவிற்குப் பிறகு',
      },
      {
        id: 'med-4',
        name: 'Atorvastatin (இரவு மாத்திரை)',
        dosage: '10 mg · 1 மாத்திரை (மருத்துவர் பரிந்துரை)',
        time: '21:00',
        period: 'night',
        withFood: 'after',
        status: 'pending',
        notes: 'தூங்கும் முன்',
      },
    ],
    vitals: [
      {
        id: 'vit-7',
        recordedAt: daysAgo(6, 9, 0),
        systolic: 134,
        diastolic: 84,
        sugarLevel: 142,
        sugarTiming: 'after_meal',
        temperature: 98.4,
        pulse: 74,
      },
      {
        id: 'vit-6',
        recordedAt: daysAgo(5, 9, 15),
        systolic: 130,
        diastolic: 82,
        sugarLevel: 136,
        sugarTiming: 'after_meal',
        temperature: 98.5,
        pulse: 72,
      },
      {
        id: 'vit-5',
        recordedAt: daysAgo(4, 8, 45),
        systolic: 128,
        diastolic: 80,
        sugarLevel: 118,
        sugarTiming: 'fasting',
        temperature: 98.6,
        pulse: 73,
      },
      {
        id: 'vit-4',
        recordedAt: daysAgo(3, 9, 30),
        systolic: 132,
        diastolic: 82,
        sugarLevel: 138,
        sugarTiming: 'after_meal',
        temperature: 98.4,
        pulse: 75,
      },
      {
        id: 'vit-3',
        recordedAt: daysAgo(2, 9, 0),
        systolic: 126,
        diastolic: 78,
        sugarLevel: 124,
        sugarTiming: 'fasting',
        temperature: 98.3,
        pulse: 71,
      },
      {
        id: 'vit-2',
        recordedAt: daysAgo(1, 9, 10),
        systolic: 128,
        diastolic: 80,
        sugarLevel: 132,
        sugarTiming: 'after_meal',
        temperature: 98.5,
        pulse: 72,
      },
      {
        id: 'vit-1',
        recordedAt: daysAgo(0, 8, 30),
        systolic: 125,
        diastolic: 79,
        sugarLevel: 122,
        sugarTiming: 'fasting',
        temperature: 98.4,
        pulse: 72,
        note: 'காலை நடைப்பயிற்சிக்குப் பிறகு நன்றாக உணர்கிறேன்',
      },
    ],
    familyUpdates: [
      {
        id: 'upd-1',
        timestamp: daysAgo(0, 8, 30),
        type: 'vital_logged',
        titleTa: 'காலை உடல் நல அளவுகள் பதிவானது',
        titleEn: 'Morning vitals recorded',
        detailTa: 'BP: 125/79 · சர்க்கரை: 122 mg/dL · உடல் சூடு: 98.4°F',
        detailEn: 'BP: 125/79 · Sugar: 122 mg/dL · Temp: 98.4°F',
      },
      {
        id: 'upd-2',
        timestamp: daysAgo(0, 8, 12),
        type: 'medicine_taken',
        titleTa: 'காலை சர்க்கரை மாத்திரை எடுத்துக்கொண்டார்',
        titleEn: 'Morning Metformin marked as taken',
        detailTa: 'Metformin (500 mg) · காலை 08:12 மணிக்கு எடுக்கப்பட்டது',
        detailEn: 'Metformin (500 mg) · Taken at 08:12 AM',
      },
    ],
  };
}

function readDb(): ElderCareData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as ElderCareData;
  } catch {
    return createInitialData();
  }
}

function writeDb(data: ElderCareData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

function appendFamilyUpdate(
  db: ElderCareData,
  update: Omit<FamilyUpdate, 'id' | 'timestamp'>
): FamilyUpdate {
  const newUpdate: FamilyUpdate = {
    ...update,
    id: `upd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  db.familyUpdates = [newUpdate, ...db.familyUpdates].slice(0, 40);
  return newUpdate;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health-check', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/data', (_req: Request, res: Response) => {
    const data = readDb();
    res.json(data);
  });

  app.post('/api/medicines', (req: Request, res: Response) => {
    const body = req.body as Partial<Medicine>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const dosage = typeof body.dosage === 'string' ? body.dosage.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '09:00';
    const period =
      body.period === 'morning' || body.period === 'afternoon' || body.period === 'night'
        ? body.period
        : 'morning';
    const withFood = body.withFood === 'before' ? 'before' : 'after';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    if (!name || !dosage) {
      res.status(400).json({ error: 'மாத்திரை பெயர் மற்றும் அளவை உள்ளிடவும் (Medicine name and prescribed dosage are required).' });
      return;
    }

    const db = readDb();
    const newMed: Medicine = {
      id: `med-${Date.now()}`,
      name,
      dosage,
      time,
      period,
      withFood,
      status: 'pending',
      notes: notes || undefined,
    };

    db.medicines = [...db.medicines, newMed].sort((a, b) => a.time.localeCompare(b.time));
    appendFamilyUpdate(db, {
      type: 'checkin',
      titleTa: `புதிய மாத்திரை சேர்க்கப்பட்டது: ${name}`,
      titleEn: `New medicine added: ${name}`,
      detailTa: `அளவு: ${dosage} · நேரம்: ${time}`,
      detailEn: `Dosage: ${dosage} · Time: ${time}`,
    });
    writeDb(db);
    res.status(201).json(db);
  });

  app.patch('/api/medicines/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body as { status?: MedicineStatus };

    if (status !== 'taken' && status !== 'missed' && status !== 'pending') {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    const db = readDb();
    const med = db.medicines.find((m) => m.id === id);
    if (!med) {
      res.status(404).json({ error: 'Medicine not found.' });
      return;
    }

    med.status = status;
    med.lastUpdatedAt = new Date().toISOString();

    if (status === 'taken') {
      appendFamilyUpdate(db, {
        type: 'medicine_taken',
        titleTa: `${med.name} எடுத்துக்கொண்டார்`,
        titleEn: `${med.name} marked as taken`,
        detailTa: `அளவு: ${med.dosage}`,
        detailEn: `Prescribed dosage: ${med.dosage}`,
      });
    } else if (status === 'missed') {
      appendFamilyUpdate(db, {
        type: 'medicine_missed',
        titleTa: `${med.name} தவறவிடப்பட்டது`,
        titleEn: `${med.name} marked as missed`,
        detailTa: `நேரம்: ${med.time} · குடும்ப கவனம் தேவை`,
        detailEn: `Scheduled: ${med.time} · Family follow-up suggested`,
        urgent: true,
      });
    }

    writeDb(db);
    res.json(db);
  });

  app.delete('/api/medicines/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = readDb();
    db.medicines = db.medicines.filter((m) => m.id !== id);
    writeDb(db);
    res.json(db);
  });

  app.post('/api/vitals', (req: Request, res: Response) => {
    const body = req.body as Partial<VitalRecord>;
    const systolic = typeof body.systolic === 'number' && body.systolic > 0 ? body.systolic : undefined;
    const diastolic = typeof body.diastolic === 'number' && body.diastolic > 0 ? body.diastolic : undefined;
    const sugarLevel = typeof body.sugarLevel === 'number' && body.sugarLevel > 0 ? body.sugarLevel : undefined;
    const temperature = typeof body.temperature === 'number' && body.temperature > 0 ? body.temperature : undefined;
    const pulse = typeof body.pulse === 'number' && body.pulse > 0 ? body.pulse : undefined;

    if (!systolic && !sugarLevel && !temperature && !pulse) {
      res.status(400).json({ error: 'குறைந்தது ஒரு அளவை உள்ளிடவும் (Please enter at least one vital measurement).' });
      return;
    }

    const db = readDb();
    const record: VitalRecord = {
      id: `vit-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      systolic,
      diastolic,
      sugarLevel,
      sugarTiming: body.sugarTiming === 'fasting' ? 'fasting' : 'after_meal',
      temperature,
      pulse,
      note: typeof body.note === 'string' && body.note.trim() ? body.note.trim() : undefined,
    };

    db.vitals = [...db.vitals, record];

    const partsTa: string[] = [];
    const partsEn: string[] = [];
    if (systolic && diastolic) {
      partsTa.push(`BP: ${systolic}/${diastolic}`);
      partsEn.push(`BP: ${systolic}/${diastolic}`);
    }
    if (sugarLevel) {
      partsTa.push(`சர்க்கரை: ${sugarLevel} mg/dL`);
      partsEn.push(`Sugar: ${sugarLevel} mg/dL`);
    }
    if (temperature) {
      partsTa.push(`உடல் சூடு: ${temperature}°F`);
      partsEn.push(`Temp: ${temperature}°F`);
    }

    const isHighAlert =
      (systolic && systolic >= 150) ||
      (sugarLevel && sugarLevel >= 220) ||
      (temperature && temperature >= 100.4);

    appendFamilyUpdate(db, {
      type: 'vital_logged',
      titleTa: isHighAlert
        ? 'புதிய உடல் நல அளவுகள் (கவனம் தேவை)'
        : 'புதிய உடல் நல அளவுகள் பதிவானது',
      titleEn: isHighAlert ? 'New vitals logged (Needs attention)' : 'New vitals logged',
      detailTa: partsTa.join(' · '),
      detailEn: partsEn.join(' · '),
      urgent: Boolean(isHighAlert),
    });

    writeDb(db);
    res.status(201).json(db);
  });

  app.post('/api/family-alerts', (req: Request, res: Response) => {
    const body = req.body as {
      type?: 'checkin' | 'sos';
      messageTa?: string;
      messageEn?: string;
    };
    const isSos = body.type === 'sos';
    const db = readDb();

    appendFamilyUpdate(db, {
      type: isSos ? 'sos' : 'checkin',
      titleTa: isSos
        ? 'அவசர உதவி அழைப்பு (SOS) அனுப்பப்பட்டது!'
        : body.messageTa || 'நான் நலமாக இருக்கிறேன் என்று குடும்பத்திற்கு தகவல் அனுப்பப்பட்டது',
      titleEn: isSos
        ? 'Emergency SOS alert sent to family!'
        : body.messageEn || 'Check-in update sent to family',
      detailTa: isSos
        ? `${db.profile.caregiverNameTa}-க்கு உடனடி அவசர தகவல் அனுப்பப்பட்டது`
        : `${db.profile.caregiverNameTa} இந்த தகவலைப் பார்க்க முடியும்`,
      detailEn: isSos
        ? `Urgent notification dispatched to ${db.profile.caregiverNameEn}`
        : `Shared with ${db.profile.caregiverNameEn}`,
      urgent: isSos,
    });

    writeDb(db);
    res.status(201).json(db);
  });

  app.post('/api/ai/explain-health', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const db = readDb();
      const { latestVital } = req.body as { latestVital?: VitalRecord };
      const recentVitals = db.vitals.slice(-7);
      const target = latestVital || recentVitals[recentVitals.length - 1];

      if (!target) {
        res.status(400).json({ error: 'No health records available to explain.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Explain these health measurements for a 72-year-old Tamil-speaking elder (${db.profile.nameEn}).
Latest record: ${JSON.stringify(target)}
Recent 7-day trend: ${JSON.stringify(recentVitals)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are a kind, gentle Tamil healthcare companion speaking to a 72-year-old grandparent.
RULES:
1. Use VERY SIMPLE, warm, everyday spoken Tamil (நடைமுறை தமிழ்) — avoid complicated medical English or stiff literary words.
2. Explain blood pressure (ரத்த அழுத்தம்), blood sugar (சர்க்கரை அளவு), and temperature (உடல் சூடு) clearly so an elder understands whether things look calm and steady, or need gentle attention.
3. NEVER recommend, prescribe, or change any medicine or dosage. Always say "மருத்துவர் சொன்ன அளவுப்படியே மாத்திரை எடுங்கள்" or advise checking with their doctor if values are high or low.
4. Keep sentences short, reassuring, and easy to hear read aloud.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              statusLevel: {
                type: Type.STRING,
                enum: ['normal', 'attention', 'urgent'],
              },
              headlineTa: {
                type: Type.STRING,
                description: 'Short 4-7 word simple Tamil headline.',
              },
              explanationTa: {
                type: Type.STRING,
                description: '2-3 short, warm sentences in everyday Tamil explaining the BP, sugar, and temperature.',
              },
              adviceTa: {
                type: Type.STRING,
                description: '1-2 gentle lifestyle or doctor-consultation tips in simple Tamil without changing any medication.',
              },
              summaryEn: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence English summary for family caregivers.',
              },
            },
            required: ['statusLevel', 'headlineTa', 'explanationTa', 'adviceTa', 'summaryEn'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to explain health measurements.';
      console.error('Error in /api/ai/explain-health:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/voice-command', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const db = readDb();
      const { transcript } = req.body as { transcript?: string };

      if (!transcript || !transcript.trim()) {
        res.status(400).json({ error: 'Voice text is empty.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `User spoke: "${transcript.trim()}"
Current patient medicines today: ${JSON.stringify(db.medicines.map((m) => ({ id: m.id, name: m.name, time: m.time, period: m.period, status: m.status, dosage: m.dosage })))}
Latest vitals: ${JSON.stringify(db.vitals[db.vitals.length - 1] ?? null)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are ElderCare AI, a gentle Tamil voice assistant for an elderly patient (${db.profile.nameTa}).
Understand what the user wants from their Tamil, Tanglish, or English voice command and choose the best intent:
- navigate_medicines: user asks to open/see medicines or pills.
- navigate_vitals: user asks to record or view BP, sugar, fever/temperature, or health charts.
- navigate_family: user asks about family updates or caregiver screen.
- navigate_home: user asks to go back home.
- mark_medicine_taken: user says they took/ate a medicine (e.g., "மாத்திரை சாப்பிட்டேன்", "BP tablet taken", "காலை மாத்திரை எடுத்தேன்"). Provide medicineQuery matching name or period.
- mark_medicine_missed: user says they missed/skipped a medicine.
- read_schedule: user asks what medicines are scheduled today or next.
- explain_vitals: user asks how their BP, sugar, or health is today.
- send_family_alert: user asks to message/call/inform family or daughter.
- general_help: any friendly greeting, wellness question, or general question.

RULES:
- spokenReplyTa MUST be warm, polite, simple everyday Tamil (2-3 short sentences max) suitable for reading aloud to a senior citizen.
- NEVER recommend or change medicine dosages. If asked about dosage changes, gently tell them to ask ${db.profile.doctorNameTa}.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: {
                type: Type.STRING,
                enum: [
                  'navigate_medicines',
                  'navigate_vitals',
                  'navigate_family',
                  'navigate_home',
                  'mark_medicine_taken',
                  'mark_medicine_missed',
                  'read_schedule',
                  'explain_vitals',
                  'send_family_alert',
                  'general_help',
                ],
              },
              medicineQuery: {
                type: Type.STRING,
                description: 'Optional medicine keyword or period (morning, afternoon, night, BP, sugar) if marking taken/missed.',
              },
              spokenReplyTa: {
                type: Type.STRING,
                description: 'Warm, clear everyday Tamil reply to speak aloud.',
              },
              spokenReplyEn: {
                type: Type.STRING,
                description: 'Clear English translation of the reply.',
              },
            },
            required: ['intent', 'spokenReplyTa', 'spokenReplyEn'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process voice command.';
      console.error('Error in /api/ai/voice-command:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { audioBase64, mimeType } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!audioBase64) {
        res.status(400).json({ error: 'Audio data is required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || 'audio/webm',
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe this elderly patient voice message accurately. It is most likely in Tamil (or Tamil mixed with English health words like BP or sugar). Return only the clean transcription text.',
            },
          ],
        },
      });

      res.json({ transcript: (response.text ?? '').trim() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Audio transcription failed.';
      console.error('Error in /api/ai/transcribe:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { text } = req.body as { text?: string };

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Text is required for speech.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style: 'Warm, calm, slow and very clear healthcare companion speaking gently to an elderly listener in Tamil.',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'No audio returned from TTS model.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed.';
      console.error('Error in /api/ai/tts:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/family-summary', async (_req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const db = readDb();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a concise daily & weekly care summary for the family caregiver (${db.profile.caregiverNameEn}) of ${db.profile.nameEn} (${db.profile.age} yrs).
Medicines today: ${JSON.stringify(db.medicines)}
Vitals history: ${JSON.stringify(db.vitals.slice(-7))}
Recent updates: ${JSON.stringify(db.familyUpdates.slice(0, 8))}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Write a clear, comforting status update for family caregivers in both Tamil and English. Do not prescribe or change medicine dosages.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryTa: { type: Type.STRING },
              summaryEn: { type: Type.STRING },
              nextActionTa: { type: Type.STRING },
            },
            required: ['summaryTa', 'summaryEn', 'nextActionTa'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate family summary.';
      console.error('Error in /api/ai/family-summary:', err);
      res.status(500).json({ error: message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ElderCare AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
